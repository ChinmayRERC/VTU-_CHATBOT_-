import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { VTU_CSE_2022_SYLLABUS, getAllSubjects } from './vtuSyllabus.js';
import { OfflineRagEngine } from './ragEngine.js';
import { ocrPdf, renderPage } from './ocr.js';
import { VTU_DIAGRAMS } from './vtuDiagrams.js';
import { buildGuide, listSubjects, loadPapers, CODE_RE, SUBJECT_TITLES } from './predictor.js';
import { cleanVault } from './cleanVault.mjs';
import { figurePath } from './figures.js';
import { askNvidia, NVIDIA_MODEL } from './nvidia.js';

const app = express();
const PORT = process.env.PORT || 3456;
const DEFAULT_LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://localhost:1234/v1';

// Local-only: reject requests from other websites (CORS is not enough: simple requests still arrive)
// and DNS-rebinding hosts. Only loopback pages may call this API.
const LOOPBACK_HOST = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/;
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const originHost = origin ? origin.replace(/^https?:\/\//, '') : '';
  if (!LOOPBACK_HOST.test(req.headers.host || '') || (origin && !LOOPBACK_HOST.test(originHost))) {
    return res.status(403).json({ error: 'Forbidden: this API only serves localhost pages' });
  }
  next();
});
app.use(express.json({ limit: '25mb' }));

// Initialize Offline RAG Engine
const ragEngine = new OfflineRagEngine();
const vaultFix = cleanVault(ragEngine);
if (vaultFix) console.log(`🧹 PDF Vault: removed ${vaultFix.removed} duplicate uploads, organized ${vaultFix.organized} documents, added ${vaultFix.added} VTU model papers`);

// Scanned-PDF OCR jobs. In memory only: a server restart cancels them.
const ocrJobs = new Map();

// Configure Multer in-memory storage for local file ingestion (PDF, TXT, MD)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB max
});

/**
 * Dynamically parse PDF buffer using pdf-parse (imported lazily to avoid test file issue)
 */
async function extractPdfText(buffer) {
  try {
    const pdfParseModule = await import('pdf-parse/lib/pdf-parse.js');
    const pdfParse = pdfParseModule.default || pdfParseModule;
    // "[Page n]" before each page's text, like OCR output, so a question can be shown from its page
    const data = await pdfParse(buffer, {
      pagerender: async (page) => {
        const content = await page.getTextContent();
        let text = '';
        let lastY;
        for (const item of content.items) {
          text += lastY === undefined || lastY === item.transform[5] ? item.str : `\n${item.str}`;
          lastY = item.transform[5];
        }
        return `[Page ${page.pageNumber}]\n${text}`;
      }
    });
    return { text: data.text || '', pages: data.numpages || 1 };
  } catch (err) {
    console.error('PDF parse error:', err.message);
    throw new Error(`Could not extract text from PDF: ${err.message}`);
  }
}

const lmHeaders = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${process.env.LM_API_TOKEN || 'lm-studio'}`
};
const lmRoot = (base) => base.replace(/\/v1$/, '');

/** Only loopback LM Studio URLs are accepted, so a request can't point this server at other hosts. */
function lmBase(input) {
  const raw = String(input || DEFAULT_LM_STUDIO_URL).replace(/\/+$/, '');
  try {
    const u = new URL(raw);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
    return /^https?:$/.test(u.protocol) && (local || raw === DEFAULT_LM_STUDIO_URL.replace(/\/+$/, '')) ? raw : null;
  } catch {
    return null;
  }
}

// Used only when LM Studio doesn't report a vision capability flag
const VISION_NAME = /gemma-?[34]|\bvl\b|-vl|vision|llava|ocr|pixtral|minicpm-v/i;

/**
 * Every model LM Studio knows about, with loaded state. Uses the v1 REST API (0.4+);
 * older versions fall back to the OpenAI-style list, which cannot load/unload.
 */
async function listLmModels(base) {
  try {
    const r = await fetch(`${lmRoot(base)}/api/v1/models`, { headers: lmHeaders, signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const { models = [] } = await r.json();
      return {
        rest: true,
        models: models
          .filter((m) => m.type === 'llm' || m.type === 'embedding')
          .map((m) => ({
            id: m.key,
            name: m.display_name || m.key,
            type: m.type,
            vision: m.type === 'llm' && (m.capabilities ? !!m.capabilities.vision : VISION_NAME.test(m.key)),
            sizeBytes: m.size_bytes || null,
            quantization: m.quantization?.name || null,
            contextLength: m.max_context_length || null,
            instances: (m.loaded_instances || []).map((i) => i.id),
            loaded: (m.loaded_instances || []).length > 0
          }))
      };
    }
  } catch {
    // fall through to the OpenAI-style list
  }
  const r = await fetch(`${base}/models`, { headers: lmHeaders, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const { data = [] } = await r.json();
  return {
    rest: false,
    models: data.map((m) => ({
      id: m.id,
      name: m.id,
      type: /embed/i.test(m.id) ? 'embedding' : 'llm',
      vision: !/embed/i.test(m.id) && VISION_NAME.test(m.id),
      instances: [],
      loaded: true
    }))
  };
}

async function lmPost(base, action, body, timeoutMs = 60000) {
  const r = await fetch(`${lmRoot(base)}/api/v1/models/${action}`, {
    method: 'POST',
    headers: lmHeaders,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = data?.error;
    throw new Error((typeof e === 'string' ? e : e?.message) || `LM Studio HTTP ${r.status}`);
  }
  return data;
}

/**
 * Probe local LM Studio / llama.cpp server: connection, all downloaded models and which are loaded
 */
async function checkLmStudioStatus(baseUrl = DEFAULT_LM_STUDIO_URL) {
  const cleanUrl = baseUrl.replace(/\/+$/, '');
  try {
    const { rest, models } = await listLmModels(cleanUrl);
    const chat = models.filter((m) => m.type === 'llm');
    const emb = models.filter((m) => m.type === 'embedding');
    // Prefer a model that is already in memory so the first answer doesn't wait for a load
    const pick = (list) => (list.find((m) => m.loaded) || list[0])?.id || null;
    return {
      connected: true,
      baseUrl: cleanUrl,
      canManage: rest,
      modelList: models,
      models: models.map((m) => m.id),
      chatModels: chat.map((m) => m.id),
      embeddingModels: emb.map((m) => m.id),
      defaultChatModel: pick(chat) || 'openai/gpt-oss-20b',
      defaultEmbeddingModel: pick(emb)
    };
  } catch (err) {
    return {
      connected: false,
      baseUrl: cleanUrl,
      error:
        err.message === 'HTTP 401'
          ? 'LM Studio requires an API token: set the LM_API_TOKEN env var and restart the server'
          : err.message || 'LM Studio server not reachable',
      modelList: [],
      models: [],
      chatModels: [],
      embeddingModels: []
    };
  }
}

/**
 * Load `target` after freeing RAM/VRAM: unloads the other loaded models of its type, or with
 * `exclusive` every other loaded model (any type). Without `exclusive` it is a no-op if already loaded.
 */
async function ensureLoaded(base, models, target, { exclusive = false } = {}) {
  if (target.loaded && !exclusive) return;
  for (const m of models) {
    if (m.id !== target.id && m.loaded && (exclusive || m.type === target.type)) {
      for (const id of m.instances) await lmPost(base, 'unload', { instance_id: id });
    }
  }
  if (!target.loaded) await lmPost(base, 'load', { model: target.id }, 300000);
}

const httpError = (status, message) => Object.assign(new Error(message), { status });

// Original PDFs, kept so questions and textbook figures can be shown exactly as printed
const PDF_DIR = fileURLToPath(new URL('../data/pdfs/', import.meta.url));
const pdfPath = (docId) => path.join(PDF_DIR, `${docId}.pdf`);
function keepPdf(docId, buffer) {
  try {
    fs.mkdirSync(PDF_DIR, { recursive: true });
    fs.writeFileSync(pdfPath(docId), buffer);
  } catch (err) {
    console.error('Could not keep the PDF:', err.message); // the text is indexed either way
  }
}

/** Metadata sent back to the UI after an upload, including what was detected automatically */
const publicDocument = (d) => ({
  id: d.id,
  filename: d.filename,
  semester: d.semester,
  subjectCode: d.subjectCode,
  subjectTitle: d.subjectTitle,
  docType: d.docType,
  paperType: d.paperType,
  session: d.session,
  mcq: d.mcq,
  modules: d.modules,
  autoDetected: d.autoDetected,
  figureCount: (d.figures || []).length,
  chunkCount: d.chunkCount,
  charCount: d.charCount,
  uploadedAt: d.uploadedAt
});

/** The subject code in a file name (BCS501-June-July2025.pdf) beats the one picked in the form */
function subjectFromFilename(filename, meta) {
  const code = (filename.toUpperCase().match(CODE_RE) || [])[0];
  return code ? { ...meta, subjectCode: code, subjectTitle: SUBJECT_TITLES[code] || meta.subjectTitle, semester: Number(code.match(/\d/)[0]) } : meta;
}
// Cloud jobs never touch LM Studio, so they don't block chat or model switching
const activeOcrJobs = () => [...ocrJobs.values()].filter((j) => !j.cloud && (j.status === 'queued' || j.status === 'running'));

// The key is sent to this URL, so only NVIDIA hosts (https) or a local NIM container are allowed
function cloudOcrUrl(input) {
  try {
    const u = new URL(input);
    const nvidia = u.protocol === 'https:' && /(^|\.)nvidia\.com$/.test(u.hostname);
    const local = u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
    return nvidia || local ? u.href : null;
  } catch {
    return null;
  }
}
const forgetOcrJobLater = (job) => setTimeout(() => ocrJobs.delete(job.id), 10 * 60 * 1000).unref();
const publicJob = ({ id, filename, model, status, total, done, skipped, error, chunkCount }) => ({
  id, filename, model, status, total, done, skipped, error, chunkCount
});

/**
 * Queue a scanned (image-only) PDF to be read by a local vision model, one PDF at a time, in the
 * background. Returns as soon as it is queued; progress is polled via GET /api/ocr.
 */
async function enqueueOcrJob({ buffer, filename, meta, baseUrl, ocrModel, cloudUrl, cloudKey, cloudModel }) {
  let cloud = null;
  let base = null;
  let model = 'NVIDIA Nemotron OCR';
  if (cloudUrl) {
    const url = cloudOcrUrl(cloudUrl);
    if (!url) throw httpError(400, 'Cloud OCR endpoint must be an https://...nvidia.com URL (or a localhost NIM). Check Settings > Cloud OCR.');
    cloud = { url, key: cloudKey || '', model: cloudModel || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning' };
  } else {
    base = lmBase(baseUrl);
    if (!base) throw httpError(400, 'Only localhost LM Studio URLs are allowed');
    const status = await checkLmStudioStatus(base);
    if (!status.connected) {
      throw httpError(400, `This PDF is a scan (no text layer), so it needs a vision model, but LM Studio is not reachable (${status.error}). Start the Local Server and retry.`);
    }
    const llms = status.modelList.filter((m) => m.type === 'llm');
    const target =
      llms.find((m) => m.id === ocrModel) ||
      // Auto: OCR specialists (olmOCR...) beat general vision models, then prefer one already loaded
      llms
        .filter((m) => m.vision)
        .sort((a, b) => /ocr/i.test(b.id) - /ocr/i.test(a.id) || b.loaded - a.loaded)[0];
    if (!target) {
      throw httpError(400, 'This PDF is a scan, and no vision model was found in LM Studio. Download one (for example Gemma 4 E4B or olmOCR 2) and pick it under Settings > OCR model.');
    }
    model = target.id;
  }
  if (cloud) model = cloud.model;

  const job = {
    id: `ocr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    filename,
    model,
    status: 'queued',
    total: 0,
    done: 0,
    skipped: 0,
    error: null,
    abort: new AbortController(),
    buffer, // held in memory until the job runs; released afterwards
    meta,
    base,
    cloud // {url, key}: held in memory only, dropped when the job ends
  };
  ocrJobs.set(job.id, job);
  pumpOcrQueue();
  return job;
}

// One worker, first in first out: the vision model and the GPU handle a single PDF at a time.
// shortcut: the queue lives in memory, so a server restart drops waiting PDFs. Persist it if that hurts.
let ocrWorking = false;
async function pumpOcrQueue() {
  if (ocrWorking) return;
  ocrWorking = true;
  try {
    let job;
    while ((job = [...ocrJobs.values()].find((j) => j.status === 'queued'))) await runOcrJob(job);
  } finally {
    ocrWorking = false;
  }
}

/** Read one queued job to the end (or until cancelled) and index the text. Never throws. */
async function runOcrJob(job) {
  job.status = 'running';
  try {
    if (!job.cloud) {
      // Fresh list: the previous job changed which models are loaded
      const { models } = await listLmModels(job.base);
      const target = models.find((m) => m.id === job.model);
      if (!target) throw new Error(`${job.model} is no longer available in LM Studio.`);
      // Only the OCR model stays in memory while PDFs are read; chat reloads its own models afterwards
      await ensureLoaded(job.base, models, target, { exclusive: true });
    }
    const { text } = await ocrPdf(job.buffer, {
      base: job.base,
      model: job.model,
      headers: lmHeaders,
      signal: job.abort.signal,
      cloud: job.cloud,
      onProgress: (p) => Object.assign(job, p)
    });
    const cancelled = job.abort.signal.aborted;
    if (text.replace(/\s/g, '').length < 20) {
      if (!cancelled) throw new Error('The vision model returned no readable text. Check the OCR model in Settings.');
      job.status = 'cancelled';
    } else {
      // On cancel, keep the pages already read instead of throwing the work away
      const doc = ragEngine.addCustomDocument({
        filename: cancelled ? `${job.filename} (partial: ${job.done}/${job.total} pages)` : job.filename,
        text,
        pdfBuffer: job.buffer,
        ...job.meta
      });
      job.chunkCount = doc.chunkCount;
      keepPdf(doc.id, job.buffer);
      job.status = cancelled ? 'cancelled' : 'done';
    }
  } catch (err) {
    console.error('OCR job failed:', err);
    job.status = 'failed';
    job.error = err.message;
  }
  job.buffer = null;
  job.cloud = null;
  forgetOcrJobLater(job);
}

/**
 * Build the VTU B.E./B.Tech CSE System Prompt tailored to the selected Answer Mode,
 * Active Subject/Module, and Retrieved Offline RAG Context.
 */
function buildVtuSystemPrompt({
  examMode = '10mark',
  semester = 'ALL',
  subjectCode = 'ALL',
  moduleNumber = 'ALL',
  retrievedChunks = []
}) {
  const allSubjects = getAllSubjects();
  const activeSubject =
    subjectCode && subjectCode !== 'ALL'
      ? allSubjects.find((s) => s.code === subjectCode)
      : null;

  let modeInstruction = '';
  switch (examMode) {
    case '10mark':
      modeInstruction = `VTU 10-MARK / 8-MARK SEE EXAM ANSWER FORMAT:
- Begin with a clear **Subject & Module Header** (e.g., \`[Subject Code - Subject Title | Module X]\`).
- **1. Formal Definition & Core Concept**: Precise textbook definition suitable for VTU Semester End Examinations (SEE).
- **2. Architecture / Block Diagram / Flowchart**: Include a clean, well-labeled ASCII diagram, state transition table, or step-by-step workflow.
- **3. Detailed Explanation / Mathematical Derivation / Algorithm**: Use numbered points, key equations, or complete compilable code/pseudocode with complexity analysis.
- **4. Worked Example / Trace**: Provide a concrete numerical or trace example.
- **5. VTU Key Takeaways / Advantages & Applications**: Bullet points summarizing exam-scoring points.`;
      break;
    case 'short':
      modeInstruction = `VTU 2-MARK / 5-MARK CONCISE & VIVA FORMAT:
- Provide a crisp, direct definition (2-3 sentences).
- List 4-5 key bullet points, formula, or comparison table.
- Include 1 quick example or Viva-Voce tip.`;
      break;
    case 'code':
      modeInstruction = `VTU LAB & CODE / ALGORITHM IMPLEMENTATION FORMAT:
- State the problem, algorithm/mathematical formulation, and time/space complexity.
- Provide clean, well-commented, complete, and working code (C / Java / Python / SQL / Verilog / ARM Assembly / OpenMP / MPI as required by the VTU subject).
- Provide sample Input/Output and a dry-run trace.`;
      break;
    case 'numerical':
      modeInstruction = `VTU STEP-BY-STEP NUMERICAL & DERIVATION SOLVER FORMAT:
- State **Given Data** and **Formulae Used** clearly at the top.
- Show every intermediate calculation step clearly so the student earns full step-wise VTU marks.
- Highlight the **Final Answer** with proper units/verification.`;
      break;
    default:
      modeInstruction = `Provide a thorough, accurate, and well-structured VTU B.E./B.Tech CSE explanation aligned with the official VTU 2022 CBCS syllabus.`;
  }

  let subjectContextBlock = '';
  if (activeSubject) {
    const modulesSummary = activeSubject.modules
      .map(
        (m) =>
          `  - Module ${m.number} (${m.title}): ${m.topics.join(', ')}`
      )
      .join('\n');
    subjectContextBlock = `\nACTIVE VTU SUBJECT FILTER:
- Semester: ${activeSubject.semester}
- Course Code: ${activeSubject.code}
- Course Title: ${activeSubject.title} (${activeSubject.category}, ${activeSubject.credits} Credits)
${moduleNumber && moduleNumber !== 'ALL' ? `- Focused Module: Module ${moduleNumber}` : ''}
- Complete Official VTU 2022 Syllabus for ${activeSubject.code}:
${modulesSummary}\n`;
  } else if (semester && semester !== 'ALL') {
    const semObj = VTU_CSE_2022_SYLLABUS.semesters.find((s) => s.semester === Number(semester));
    if (semObj) {
      subjectContextBlock = `\nACTIVE VTU SEMESTER FILTER: Semester ${semObj.semester} (${semObj.title})
Subjects in this semester: ${semObj.subjects.map((s) => `${s.code} (${s.title})`).join(', ')}\n`;
    }
  }

  const ragContextBlock =
    retrievedChunks.length > 0
      ? `\nRETRIEVED OFFLINE VTU SYLLABUS & NOTES CONTEXT (Use and cite these relevant facts):
${retrievedChunks
  .map(
    (c, idx) =>
      `--- [Source ${idx + 1}: ${c.sourceName} | ${c.subjectCode || 'CSE'} ${
        c.moduleNumber ? `Module ${c.moduleNumber}` : ''
      }] ---\n${c.text}`
  )
  .join('\n\n')}\n`
      : '';

  return `You are "VTU CSE Vault AI", a 100% offline, personal, privacy-first AI Professor and Exam Tutor for Visvesvaraya Technological University (VTU), Belagavi — B.E./B.Tech Computer Science and Engineering (CSE) 2022 CBCS Scheme (Semesters 1 to 8).

CORE RULES:
1. Align every answer strictly with the official VTU 2022 Scheme CSE syllabus topics, standard VTU prescribed textbooks (e.g., Silberschatz/Galvin for OS, Horowitz/Sahni for DSA, Anany Levitin for ADA, Elmasri/Navathe for DBMS, Forouzan for CN, Hopcroft/Ullman for TOC, Tom Mitchell for ML, Aho/Ullman Dragon Book for Compilers, Stallings for Cryptography, Goodfellow for Deep Learning, Grewal for Engineering Mathematics), and VTU SEE marking schemes.
2. Always identify which VTU Subject Code (e.g., BCS303, BCS401, BCS502, BCS602, BCS701) and Module Number the question belongs to.
3. ${modeInstruction}
4. When RETRIEVED context is provided, base the answer on it and cite it as [Source n]. If it does not cover the question, say so in one line, then answer from standard VTU textbook knowledge. Never invent citations.
5. DIAGRAMS: when the question asks for a diagram ("with a neat diagram", draw, sketch, illustrate, architecture, model, automaton), include it as a \`\`\`mermaid code block. If a retrieved "Exam diagram" source matches, copy its Mermaid block exactly, because it follows the prescribed textbook figure. Otherwise draw one that follows the prescribed VTU textbook figure (same boxes, labels and arrow order) and keep labels short.
${subjectContextBlock}${ragContextBlock}`;
}

// ============================================================================
// API ROUTES (served on loopback only)
// ============================================================================

/**
 * GET /api/status
 * Returns LM Studio connection status, loaded local models, and offline privacy verification
 */
app.get('/api/status', async (req, res) => {
  const baseUrl = lmBase(req.query.baseUrl);
  const lmStatus = baseUrl
    ? await checkLmStudioStatus(baseUrl)
    : { connected: false, error: 'Only localhost LM Studio URLs are allowed', modelList: [], models: [], chatModels: [], embeddingModels: [] };
  res.json({
    privacyMode: 'Localhost Loopback Only • Zero Telemetry • Cloud only when you turn on NVIDIA',
    lmStudio: lmStatus,
    ragStats: {
      totalIndexedChunks: ragEngine.chunks.length,
      customDocumentsCount: ragEngine.customDocs.length,
      cachedEmbeddingsCount: Object.keys(ragEngine.embeddingCache).length
    }
  });
});

/**
 * POST /api/models/load | /api/models/unload  { baseUrl, model }
 * Switch any model downloaded in LM Studio (needs the v1 REST API, LM Studio 0.4+).
 * Loading frees the other loaded model of the same type first, so RAM/VRAM isn't doubled.
 */
app.post('/api/models/:action(load|unload)', async (req, res) => {
  const base = lmBase(req.body?.baseUrl);
  const { model } = req.body || {};
  if (!base || !model) return res.status(400).json({ error: 'A localhost baseUrl and a model are required' });
  if (activeOcrJobs().length) {
    return res.status(409).json({ error: 'Scanned PDFs are being read right now. Wait for the queue to finish or cancel the rest first.' });
  }
  try {
    const { rest, models } = await listLmModels(base);
    if (!rest) {
      return res.status(501).json({ error: 'Switching models needs LM Studio 0.4+. Load the model in the LM Studio app instead.' });
    }
    const target = models.find((m) => m.id === model);
    if (!target) return res.status(404).json({ error: `Model not found in LM Studio: ${model}` });
    if (req.params.action === 'unload') {
      for (const id of target.instances) await lmPost(base, 'unload', { instance_id: id });
    } else {
      await ensureLoaded(base, models, target);
    }
    res.json(await checkLmStudioStatus(base));
  } catch (err) {
    res.status(502).json({ error: err.message || 'LM Studio request failed' });
  }
});

/**
 * GET /api/syllabus
 * Returns full VTU B.E./B.Tech CSE 2022 Scheme syllabus across Semesters 1 to 8
 */
app.get('/api/syllabus', (req, res) => {
  res.json(VTU_CSE_2022_SYLLABUS);
});

/**
 * GET /api/documents
 * List user-uploaded PDFs / Notes / PYQs in the local RAG knowledge base
 */
app.get('/api/documents', (req, res) => {
  res.json({
    documents: ragEngine.getCustomDocuments().map(publicDocument),
    totalChunks: ragEngine.chunks.length
  });
});

/**
 * POST /api/documents/upload
 * Upload a PDF, Markdown, or Text file (VTU Notes, Textbook chapter, or Previous Year Question paper)
 * and index it locally for offline RAG retrieval
 */
/**
 * Index a PDF: text PDFs go straight into the vault, scans are queued for OCR.
 * Returns { document } or { ocr } (the queued job).
 */
async function ingestPdf(buffer, filename, meta, body) {
  meta = subjectFromFilename(filename, meta);
  const pdf = await extractPdfText(buffer);
  // shortcut: decided per file, so a PDF mixing text pages and scanned pages is only read as text
  if (pdf.text.replace(/\[Page \d+\]|\s/g, '').length < pdf.pages * 40) {
    const job = await enqueueOcrJob({
      buffer,
      filename,
      meta,
      baseUrl: body.lmStudioBaseUrl,
      ocrModel: body.ocrModel,
      cloudUrl: body.cloudOcrUrl,
      cloudKey: body.cloudOcrKey,
      cloudModel: body.cloudOcrModel
    });
    return { ocr: publicJob(job) };
  }
  const document = ragEngine.addCustomDocument({ filename, text: pdf.text, pdfBuffer: buffer, ...meta });
  keepPdf(document.id, buffer);
  return { document };
}

app.post('/api/documents/upload', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    const { semester, subjectCode, subjectTitle, rawText, title } = req.body;

    let extractedText = '';
    let filename = title || 'Custom VTU Note.txt';

    if (file) {
      filename = file.originalname;
      const ext = path.extname(filename).toLowerCase();
      if (ext === '.pdf' || file.mimetype === 'application/pdf') {
        const result = await ingestPdf(file.buffer, filename, { semester, subjectCode, subjectTitle }, req.body);
        if (result.ocr) return res.status(202).json({ success: true, ocr: result.ocr });
        const d = result.document;
        return res.json({
          success: true,
          document: publicDocument(d),
          totalChunks: ragEngine.chunks.length
        });
      } else {
        extractedText = file.buffer.toString('utf-8');
      }
    } else if (rawText) {
      extractedText = rawText;
    } else {
      return res.status(400).json({ error: 'Please provide a PDF/TXT/MD file or raw notes text.' });
    }

    if (!extractedText || extractedText.trim().length < 20) {
      return res.status(400).json({
        error: 'Could not extract readable text from the document (file may be empty or scanned image-only PDF).'
      });
    }

    const docRecord = ragEngine.addCustomDocument({
      filename,
      text: extractedText,
      semester,
      subjectCode,
      subjectTitle
    });

    res.json({
      success: true,
      document: publicDocument(docRecord),
      totalChunks: ragEngine.chunks.length
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(err.status || 500).json({ error: err.message || 'Failed to index document' });
  }
});

// Only these hosts can be fetched by the importer: the server downloads whatever URL it is given
const IMPORT_HOSTS = /^(drive\.google\.com|drive\.usercontent\.google\.com|docs\.google\.com|vtu\.ac\.in|vtucircle\.com)$/;
const MAX_IMPORT_BYTES = 30 * 1024 * 1024;

const importFilename = (code, session) => `${code}-${session.replace(/[ /]+/g, '-') || 'paper'}.pdf`;

async function downloadPdf(input) {
  let url;
  try {
    url = new URL(input);
  } catch {
    throw httpError(400, 'Not a valid URL');
  }
  if (url.protocol !== 'https:' || !IMPORT_HOSTS.test(url.hostname)) throw httpError(400, `Downloads are only allowed from VTU, vtucircle or Google Drive (got ${url.hostname})`);
  const drive = url.pathname.match(/\/file\/d\/([\w-]+)/);
  if (drive) url = new URL(`https://drive.usercontent.google.com/download?id=${drive[1]}&export=download&confirm=t`);
  const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(60000) });
  if (!IMPORT_HOSTS.test(new URL(r.url).hostname)) throw httpError(400, 'The link redirected to a site that is not allowed');
  if (!r.ok) throw httpError(502, `Download failed: HTTP ${r.status}`);
  if (Number(r.headers.get('content-length')) > MAX_IMPORT_BYTES) throw httpError(413, 'The file is larger than 30 MB');
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > MAX_IMPORT_BYTES) throw httpError(413, 'The file is larger than 30 MB');
  if (buf.subarray(0, 5).toString() !== '%PDF-') throw httpError(415, 'The link did not return a PDF (the file may be private or need a sign-in)');
  return buf;
}

/**
 * POST /api/documents/import-url  { url, subjectCode, session, ...OCR settings }
 * Download a question paper PDF and index it like an upload (scans go to the OCR queue)
 */
app.post('/api/documents/import-url', async (req, res) => {
  try {
    const code = String(req.body.subjectCode || '').toUpperCase();
    if (!CODE_RE.test(code)) return res.status(400).json({ error: 'A subject code such as BCS501 is required' });
    const session = String(req.body.session || '').replace(/[^\w /]/g, '').slice(0, 30);
    const buf = await downloadPdf(String(req.body.url || ''));
    const filename = importFilename(code, session);
    const meta = { semester: Number(code.match(/\d/)[0]), subjectCode: code, subjectTitle: SUBJECT_TITLES[code] || code };
    const result = await ingestPdf(buf, filename, meta, req.body);
    res.status(result.ocr ? 202 : 200).json({ success: true, ...(result.ocr ? { ocr: result.ocr } : { document: publicDocument(result.document) }) });
  } catch (err) {
    console.error('Import error:', err.message);
    res.status(err.status || 500).json({ error: err.message || 'Import failed' });
  }
});

/**
 * GET /api/predict            subjects that have readable question papers in the vault
 * GET /api/predict/sources    known online papers, marked with whether the vault already has them
 * GET /api/predict/:code?ia=  the exam guide for one subject
 */
app.get('/api/predict', (req, res) => {
  res.json({ subjects: listSubjects(ragEngine.customDocs) });
});

app.get('/api/predict/sources', (req, res) => {
  let list = [];
  try {
    list = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../data/paper-sources.json', import.meta.url)), 'utf-8')).papers;
  } catch {
    /* no manifest: nothing to offer */
  }
  const have = {};
  // A copy where OCR read under 12 sub-questions is worth downloading again
  for (const p of list) have[p.code] ||= loadPapers(ragEngine.customDocs, p.code).filter((x) => x.mcq || x.questions.length >= 12).map((x) => x.session?.label);
  const files = new Set(ragEngine.customDocs.map((d) => d.filename));
  res.json({
    papers: list.map((p) => ({ ...p, have: p.kind === 'model' ? files.has(importFilename(p.code, p.session)) : have[p.code].includes(p.session) }))
  });
});

app.get('/api/predict/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  if (!CODE_RE.test(code)) return res.status(400).json({ error: 'Invalid subject code' });
  const syllabusSubject = VTU_CSE_2022_SYLLABUS.semesters.flatMap((s) => s.subjects).find((s) => s.code === code) || null;
  const guide = buildGuide(ragEngine.customDocs, code, { syllabusSubject, iaPlan: String(req.query.ia || ''), diagrams: VTU_DIAGRAMS.filter((d) => d.code === code) });
  // Page images only for papers whose PDF is stored (older uploads kept only their text)
  const seen = new Set();
  for (const list of [...Object.values(guide.tiers), guide.diagramQuestions]) {
    for (const r of list) {
      if (seen.has(r)) continue;
      seen.add(r);
      r.images = r.images.filter((i) => fs.existsSync(pdfPath(i.docId)));
    }
  }
  res.json(guide);
});

/**
 * GET /api/documents/:id/page/:n   a stored PDF page as PNG (the question or figure as printed)
 * GET /api/diagrams?code=BCS501    the exam diagram library
 */
app.get('/api/documents/:id/page/:n', (req, res) => {
  const n = Number(req.params.n);
  if (!/^doc_\w+$/.test(req.params.id) || !Number.isInteger(n) || n < 1 || n > 2000) return res.status(400).end();
  const file = pdfPath(req.params.id);
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'The original PDF of this document is not stored. Upload it again to see its pages.' });
  try {
    const png = renderPage(fs.readFileSync(file), n);
    if (!png) return res.status(404).json({ error: 'No such page' });
    res.set('Cache-Control', 'private, max-age=86400').type('png').send(png);
  } catch (err) {
    res.status(500).json({ error: `Could not render the page: ${err.message}` });
  }
});

app.get('/api/documents/:id/figure/:figureId', (req, res) => {
  const file = figurePath(req.params.id, req.params.figureId);
  if (!file || !fs.existsSync(file)) return res.status(404).json({ error: 'No such figure' });
  res.set('Cache-Control', 'private, max-age=86400').type('png').sendFile(file);
});

app.get('/api/diagrams', (req, res) => {
  const code = String(req.query.code || '').toUpperCase();
  res.json({ diagrams: VTU_DIAGRAMS.filter((d) => !code || d.code === code) });
});

/**
 * DELETE /api/documents/:id
 * Remove a custom uploaded document from the local RAG vault
 */
app.delete('/api/documents/:id', (req, res) => {
  if (/^doc_\w+$/.test(req.params.id)) fs.rm(pdfPath(req.params.id), { force: true }, () => {});
  const deleted = ragEngine.deleteCustomDocument(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Document not found' });
  }
  res.json({
    success: true,
    documents: ragEngine.getCustomDocuments(),
    totalChunks: ragEngine.chunks.length
  });
});

/**
 * GET /api/ocr          progress of scanned-PDF reading jobs
 * DELETE /api/ocr/:id   cancel a queued job, or stop a running one (pages already read are still indexed)
 */
app.get('/api/ocr', (req, res) => {
  res.json({ jobs: [...ocrJobs.values()].map(publicJob) });
});

app.delete('/api/ocr/:id', (req, res) => {
  const job = ocrJobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'No such OCR job' });
  if (job.status === 'queued') {
    // Never started: nothing to keep
    job.status = 'cancelled';
    job.buffer = null;
    forgetOcrJobLater(job);
  } else {
    job.abort.abort();
  }
  res.json(publicJob(job));
});

/**
 * POST /api/rag/search
 * Test or inspect local RAG chunks for any VTU question
 */
app.post('/api/rag/search', async (req, res) => {
  const {
    query,
    semester = 'ALL',
    subjectCode = 'ALL',
    moduleNumber = 'ALL',
    topK = 5,
    lmStudioBaseUrl = DEFAULT_LM_STUDIO_URL,
    embeddingModel = null
  } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  const results = await ragEngine.retrieveRelevantChunks({
    query,
    semester,
    subjectCode,
    moduleNumber,
    topK,
    lmStudioBaseUrl: lmBase(lmStudioBaseUrl),
    embeddingModel
  });

  res.json({ results });
});

/**
 * POST /api/chat
 * Streams a response from local LM Studio (or NVIDIA, if picked in Settings) with offline VTU Syllabus + Custom Notes RAG injection.
 * SSE events: status, sources, reasoning, token, error, [DONE]
 */
app.post('/api/chat', async (req, res) => {
  const {
    messages = [],
    semester = 'ALL',
    subjectCode = 'ALL',
    moduleNumber = 'ALL',
    examMode = '10mark',
    lmStudioBaseUrl = DEFAULT_LM_STUDIO_URL,
    model = '',
    chatProvider = 'lmstudio',
    nvidiaKey = '',
    nvidiaModel = '',
    embeddingModel = '',
    useSemanticEmbeddings = true,
    temperature = 0.3,
    maxTokens = 3072
  } = req.body;

  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  if (!lastUserMessage) {
    return res.status(400).json({ error: 'No user message provided' });
  }
  const cleanBaseUrl = lmBase(lmStudioBaseUrl);
  if (!cleanBaseUrl) {
    return res.status(400).json({ error: 'Only localhost LM Studio URLs are allowed' });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
  const fail = (error) => {
    send({ type: 'error', error });
    res.write('data: [DONE]\n\n');
    res.end();
  };
  // Stop pressed or tab closed: cancel the upstream generation too, so LM Studio stops computing
  const abort = new AbortController();
  res.on('close', () => abort.abort());

  const nvidia = chatProvider === 'nvidia';

  // OCR holds the vision model in memory; loading a chat model now would evict it mid-job
  const ocrActive = activeOcrJobs();
  if (ocrActive.length && !nvidia) {
    return fail(`Scanned PDFs are being read (${ocrActive.length} left in the queue) and are using the local model memory. Wait for the queue to finish, or cancel the rest in the PDF Vault tab, then ask again.`);
  }

  // With NVIDIA, LM Studio is optional: it only makes the search of your notes better
  if (!nvidia) send({ type: 'status', text: 'Checking LM Studio…' });
  const status = await checkLmStudioStatus(cleanBaseUrl);
  if (!status.connected && !nvidia) {
    return fail(
      `Could not connect to LM Studio at ${cleanBaseUrl} (${status.error}). Start the Local Server in LM Studio, then retry.`
    );
  }
  const selectedChatModel = nvidia ? String(nvidiaModel).trim() || NVIDIA_MODEL : model || status.defaultChatModel;
  const selectedEmbedModel =
    useSemanticEmbeddings && status.connected && !ocrActive.length ? embeddingModel || status.defaultEmbeddingModel : null;

  // OCR unloads every other model, so bring the embedding model back before searching
  const embedInfo = status.modelList.find((m) => m.id === selectedEmbedModel);
  if (status.canManage && embedInfo && !embedInfo.loaded) {
    send({ type: 'status', text: `Loading ${selectedEmbedModel}…` });
    try {
      await ensureLoaded(cleanBaseUrl, status.modelList, embedInfo);
    } catch {
      // search falls back to keyword-only ranking
    }
  }

  send({ type: 'status', text: 'Searching VTU notes…' });
  const retrievedChunks = await ragEngine.retrieveRelevantChunks({
    query: lastUserMessage,
    semester,
    subjectCode,
    moduleNumber,
    topK: 5,
    lmStudioBaseUrl: cleanBaseUrl,
    embeddingModel: selectedEmbedModel
  });
  send({ type: 'sources', sources: retrievedChunks, model: selectedChatModel });

  const systemPrompt = buildVtuSystemPrompt({ examMode, semester, subjectCode, moduleNumber, retrievedChunks });

  try {
    const info = status.modelList.find((m) => m.id === selectedChatModel);
    if (!nvidia && status.canManage && info && !info.loaded) {
      send({ type: 'status', text: `Loading ${selectedChatModel} (can take up to a minute)…` });
      await ensureLoaded(cleanBaseUrl, status.modelList, info);
    }
    send({ type: 'status', text: 'Thinking…' });

    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content }))
    ];

    const lmRes = nvidia
      ? await askNvidia({
          key: nvidiaKey,
          model: selectedChatModel,
          messages: apiMessages,
          temperature: Number(temperature),
          maxTokens: Number(maxTokens),
          signal: abort.signal
        })
      : await fetch(`${cleanBaseUrl}/chat/completions`, {
          method: 'POST',
          headers: lmHeaders,
          body: JSON.stringify({
            model: selectedChatModel,
            messages: apiMessages,
            temperature: Number(temperature),
            max_tokens: Number(maxTokens),
            stream: true
          }),
          signal: abort.signal
        });

    if (!lmRes.ok || !lmRes.body) {
      const errText = (await lmRes.text()).slice(0, 300);
      const hint = lmRes.status === 404 || /model/i.test(errText) ? ' The model may not be loaded: open Settings and load it.' : '';
      return fail(`LM Studio returned HTTP ${lmRes.status}: ${errText}${hint}`);
    }

    const reader = lmRes.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let truncated = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const data = JSON.parse(payload);
          if (data?.error) send({ type: 'error', error: `The model stopped with an error: ${String(data.error.message || data.error).slice(0, 300)}` });
          const choice = data?.choices?.[0];
          const reasoningChunk = choice?.delta?.reasoning_content || choice?.delta?.reasoning || '';
          const contentChunk = choice?.delta?.content || '';
          if (choice?.finish_reason === 'length') truncated = true;
          if (reasoningChunk) send({ type: 'reasoning', text: reasoningChunk });
          if (contentChunk) send({ type: 'token', text: contentChunk });
        } catch {
          // Ignore partial JSON lines
        }
      }
    }

    if (truncated) {
      send({
        type: 'error',
        error: 'The answer hit the Max tokens limit (reasoning models spend tokens on thinking). Raise Max tokens in Settings and retry.'
      });
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    if (abort.signal.aborted) return res.end();
    console.error('Chat stream error:', err.message);
    fail(nvidia ? err.message : `Local inference error: ${err.message}`);
  }
});

// Serve static production frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distCandidates = [
  path.resolve(__dirname, '../dist'),
  path.resolve(process.cwd(), 'dist')
];
const distPath = distCandidates.find((p) => fs.existsSync(p) && fs.existsSync(path.join(p, 'index.html')));
if (distPath) {
  console.log(`📦 Serving static frontend from: ${distPath}`);
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  console.warn('⚠️ Warning: No built dist/index.html found. Run npm run build.');
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`\n==================================================================`);
  console.log(`🛡️  VTU CSE Offline AI Server running at http://127.0.0.1:${PORT}`);
  console.log(`🔒 Privacy Guarantee: Bound strictly to 127.0.0.1 (NVIDIA is called only if you turn it on)`);
  console.log(`🤖 LM Studio Endpoint: ${DEFAULT_LM_STUDIO_URL}`);
  console.log(`📚 Indexed VTU CSE Knowledge Chunks: ${ragEngine.chunks.length}`);
  console.log(`==================================================================\n`);
});
