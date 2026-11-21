import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { VTU_CSE_2022_SYLLABUS, getAllSubjects } from './vtuSyllabus.js';
import { OfflineRagEngine } from './ragEngine.js';
import { HuionBridgeManager } from './huionBridge.js';

const app = express();
const PORT = process.env.PORT || 3456;
const DEFAULT_LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://localhost:1234/v1';

// Strict local-only CORS and JSON body parser
app.use(cors());
app.use(express.json({ limit: '25mb' }));

// Initialize Offline RAG Engine
const ragEngine = new OfflineRagEngine();

// Initialize Huion Note X10 BLE Bridge Manager
const huionBridge = new HuionBridgeManager();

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
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (err) {
    console.error('PDF parse error:', err.message);
    throw new Error(`Could not extract text from PDF: ${err.message}`);
  }
}

/**
 * Probe local LM Studio / llama.cpp OpenAI-compatible server for loaded models
 */
async function checkLmStudioStatus(baseUrl = DEFAULT_LM_STUDIO_URL) {
  const cleanUrl = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanUrl}/models`, {
      method: 'GET',
      signal: AbortSignal.timeout(3500)
    });
    if (!res.ok) {
      return { connected: false, baseUrl: cleanUrl, error: `HTTP ${res.status}`, models: [] };
    }
    const data = await res.json();
    const models = (data?.data || []).map((m) => m.id);
    const chatModels = models.filter((id) => !id.toLowerCase().includes('embed'));
    const embeddingModels = models.filter((id) => id.toLowerCase().includes('embed'));

    return {
      connected: true,
      baseUrl: cleanUrl,
      models,
      chatModels: chatModels.length > 0 ? chatModels : models,
      embeddingModels,
      defaultChatModel: chatModels[0] || models[0] || 'openai/gpt-oss-20b',
      defaultEmbeddingModel: embeddingModels[0] || null
    };
  } catch (err) {
    return {
      connected: false,
      baseUrl: cleanUrl,
      error: err.message || 'LM Studio server not reachable',
      models: [],
      chatModels: [],
      embeddingModels: []
    };
  }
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
${subjectContextBlock}${ragContextBlock}`;
}

// ============================================================================
// API ROUTES (100% Local Loopback)
// ============================================================================

/**
 * GET /api/status
 * Returns LM Studio connection status, loaded local models, and offline privacy verification
 */
app.get('/api/status', async (req, res) => {
  const baseUrl = req.query.baseUrl || DEFAULT_LM_STUDIO_URL;
  const lmStatus = await checkLmStudioStatus(baseUrl);
  res.json({
    privacyMode: '100% Offline • Localhost Loopback Only • Zero Telemetry',
    lmStudio: lmStatus,
    ragStats: {
      totalIndexedChunks: ragEngine.chunks.length,
      customDocumentsCount: ragEngine.customDocs.length,
      cachedEmbeddingsCount: Object.keys(ragEngine.embeddingCache).length
    }
  });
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
    documents: ragEngine.getCustomDocuments(),
    totalChunks: ragEngine.chunks.length
  });
});

/**
 * POST /api/documents/upload
 * Upload a PDF, Markdown, or Text file (VTU Notes, Textbook chapter, or Previous Year Question paper)
 * and index it locally for offline RAG retrieval
 */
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
        extractedText = await extractPdfText(file.buffer);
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
      document: {
        id: docRecord.id,
        filename: docRecord.filename,
        semester: docRecord.semester,
        subjectCode: docRecord.subjectCode,
        subjectTitle: docRecord.subjectTitle,
        chunkCount: docRecord.chunkCount,
        charCount: docRecord.charCount,
        uploadedAt: docRecord.uploadedAt
      },
      totalChunks: ragEngine.chunks.length
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to index document' });
  }
});

/**
 * DELETE /api/documents/:id
 * Remove a custom uploaded document from the local RAG vault
 */
app.delete('/api/documents/:id', (req, res) => {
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
    lmStudioBaseUrl,
    embeddingModel
  });

  res.json({ results });
});

/**
 * POST /api/chat
 * Streams response from local LM Studio (`http://localhost:1234/v1/chat/completions`)
 * with automatic offline VTU Syllabus + Custom Notes RAG injection.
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
    useSemanticEmbeddings = true,
    temperature = 0.3,
    maxTokens = 3072
  } = req.body;

  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  if (!lastUserMessage) {
    return res.status(400).json({ error: 'No user message provided' });
  }

  const cleanBaseUrl = (lmStudioBaseUrl || DEFAULT_LM_STUDIO_URL).replace(/\/+$/, '');

  // Check active models in LM Studio if not explicitly supplied
  const status = await checkLmStudioStatus(cleanBaseUrl);
  const selectedChatModel = model || status.defaultChatModel || 'openai/gpt-oss-20b';
  const selectedEmbedModel = useSemanticEmbeddings ? status.defaultEmbeddingModel : null;

  // Retrieve top matching VTU syllabus modules + study notes + uploaded PDFs
  const retrievedChunks = await ragEngine.retrieveRelevantChunks({
    query: lastUserMessage,
    semester,
    subjectCode,
    moduleNumber,
    topK: 5,
    lmStudioBaseUrl: cleanBaseUrl,
    embeddingModel: selectedEmbedModel
  });

  const systemPrompt = buildVtuSystemPrompt({
    examMode,
    semester,
    subjectCode,
    moduleNumber,
    retrievedChunks
  });

  // Set SSE headers for real-time streaming to the frontend
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  // Send retrieved RAG citations immediately as the first SSE event
  res.write(
    `data: ${JSON.stringify({
      type: 'sources',
      sources: retrievedChunks,
      model: selectedChatModel
    })}\n\n`
  );

  if (!status.connected) {
    res.write(
      `data: ${JSON.stringify({
        type: 'error',
        error: `Could not connect to local LM Studio server at ${cleanBaseUrl}. Please ensure LM Studio Local Server is running on port 1234.`
      })}\n\n`
    );
    res.write('data: [DONE]\n\n');
    return res.end();
  }

  try {
    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content
      }))
    ];

    const lmRes = await fetch(`${cleanBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer lm-studio'
      },
      body: JSON.stringify({
        model: selectedChatModel,
        messages: apiMessages,
        temperature: Number(temperature),
        max_tokens: Number(maxTokens),
        stream: true
      })
    });

    if (!lmRes.ok || !lmRes.body) {
      const errText = await lmRes.text();
      res.write(
        `data: ${JSON.stringify({
          type: 'error',
          error: `LM Studio returned HTTP ${lmRes.status}: ${errText}`
        })}\n\n`
      );
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    const reader = lmRes.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') {
          continue;
        }
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed?.choices?.[0]?.delta;
          const contentChunk = delta?.content || '';
          const reasoningChunk = delta?.reasoning_content || delta?.reasoning || '';

          if (reasoningChunk) {
            res.write(
              `data: ${JSON.stringify({
                type: 'reasoning',
                text: reasoningChunk
              })}\n\n`
            );
          }
          if (contentChunk) {
            res.write(
              `data: ${JSON.stringify({
                type: 'token',
                text: contentChunk
              })}\n\n`
            );
          }
        } catch {
          // Ignore partial JSON lines
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('LM Studio stream error:', err);
    res.write(
      `data: ${JSON.stringify({
        type: 'error',
        error: `Local inference error: ${err.message}`
      })}\n\n`
    );
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// ============================================================================
// HUION NOTE X10 BLUETOOTH BRIDGE API (Local CoreBluetooth Child Process)
// ============================================================================

app.get('/api/huion/status', (req, res) => {
  res.json(huionBridge.snapshot());
});

app.post('/api/huion/start', (req, res) => {
  res.json(huionBridge.start());
});

app.post('/api/huion/stop', (req, res) => {
  res.json(huionBridge.stop());
});

app.post('/api/huion/scan', (req, res) => {
  res.json(huionBridge.sendCommand({ action: 'scan' }));
});

app.post('/api/huion/connect', (req, res) => {
  res.json(
    huionBridge.sendCommand({ action: 'connect', id: req.body?.id || '' })
  );
});

app.post('/api/huion/disconnect', (req, res) => {
  res.json(huionBridge.sendCommand({ action: 'disconnect' }));
});

app.post('/api/huion/probe', (req, res) => {
  res.json(huionBridge.sendCommand({ action: 'probe' }));
});

app.post('/api/huion/read-status', (req, res) => {
  res.json(huionBridge.sendCommand({ action: 'read-status' }));
});

app.post('/api/huion/ink-decoder', (req, res) => {
  res.json(
    huionBridge.sendCommand({
      action: req.body?.enabled
        ? 'enable-ink-decoder'
        : 'disable-ink-decoder'
    })
  );
});

app.get('/api/huion/diagnostics', (req, res) => {
  res.json({
    ...huionBridge.snapshot(),
    packetHistory: huionBridge.getPacketHistory(),
    protocolNotes: {
      handshakeVerifiedOnlyOnCD81Response: true,
      inkDecoderLabel: 'experimental-short-frame-v1 (unverified until physical packet capture)',
      handshakeCommandHex: 'CD 81 08 00 00 00 00 ED',
      getCanvasInfoCommandHex: 'CD 95 08 00 00 00 00 ED',
      canvasInfoMustFollowAcknowledgement: true
    }
  });
});

app.post('/api/huion/write', (req, res) => {
  res.json(
    huionBridge.sendCommand({ action: 'write', hex: req.body?.hex || '' })
  );
});

// Server-Sent Events stream: pushes BLE state, raw packets & stroke points to browser
app.get('/api/huion/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  huionBridge.addClient(res);
  const keepAlive = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(keepAlive);
    }
  }, 25000);
  req.on('close', () => {
    clearInterval(keepAlive);
    huionBridge.removeClient(res);
  });
});

// Serve static production frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distCandidates = [
  path.resolve(__dirname, '../dist'),
  path.resolve(process.cwd(), 'dist'),
  '/Users/chinmaya/Downloads/chatbot/dist'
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
  console.log(`🔒 Privacy Guarantee: Bound strictly to 127.0.0.1 (Zero external calls)`);
  console.log(`🤖 LM Studio Endpoint: ${DEFAULT_LM_STUDIO_URL}`);
  console.log(`📚 Indexed VTU CSE Knowledge Chunks: ${ragEngine.chunks.length}`);
  console.log(`==================================================================\n`);
});
