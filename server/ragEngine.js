import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSyllabusChunks } from './vtuSyllabus.js';
import { BUILTIN_VTU_STUDY_GUIDES } from './vtuStudyGuides.js';
import { VTU_DIAGRAMS } from './vtuDiagrams.js';
import { organizeDocument, splitByModules } from './autoOrganize.js';
import { extractFigures, saveFigures, deleteFigures, figuresForPages, selectFigures, FIGURE_VERSION } from './figures.js';

// Resolved from this file, not the cwd, so starting the server elsewhere can't create an empty vault
const DATA_DIR = fileURLToPath(new URL('../data', import.meta.url));
const CUSTOM_DOCS_PATH = path.join(DATA_DIR, 'custom_documents.json');
const EMBED_CACHE_PATH = path.join(DATA_DIR, 'embeddings_cache.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'by',
  'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
  'on', 'off', 'over', 'under', 'again', 'further', 'once', 'here', 'there',
  'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'can',
  'will', 'just', 'should', 'now', 'what', 'is', 'are', 'was', 'were', 'be',
  'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'explain', 'define',
  'write', 'discuss', 'describe', 'give', 'list', 'state', 'show', 'find', 'how',
  'why', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'of', 'as'
]);

// Words that describe the request ("draw a neat diagram") rather than the topic. They must not
// match every figure whose caption happens to contain "diagram".
const FIGURE_STOPWORDS = new Set(['diagram', 'draw', 'sketch', 'illustrate', 'neat', 'figure', 'fig', 'block']);

/**
 * Tokenize text into normalized alphanumeric terms for BM25
 */
export function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#_-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    // light plural stemming so "deadlocks" matches "deadlock"
    .map((t) => (t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t));
}

/**
 * Cosine similarity between two numeric vectors
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export class OfflineRagEngine {
  constructor() {
    this.chunks = [];
    this.customDocs = [];
    this.embeddingCache = {};
    this.idf = new Map();
    this.avgDocLen = 1;
    this.loadFromDisk();
  }

  loadFromDisk() {
    try {
      if (fs.existsSync(CUSTOM_DOCS_PATH)) {
        this.customDocs = JSON.parse(fs.readFileSync(CUSTOM_DOCS_PATH, 'utf-8'));
      }
    } catch (err) {
      console.error('Failed to load custom_documents.json:', err.message);
      this.customDocs = [];
    }

    try {
      if (fs.existsSync(EMBED_CACHE_PATH)) {
        // Keys are "model::chunkId". Older un-prefixed entries have an unknown model, so they are dropped.
        const saved = JSON.parse(fs.readFileSync(EMBED_CACHE_PATH, 'utf-8'));
        this.embeddingCache = Object.fromEntries(Object.entries(saved).filter(([k]) => k.includes('::')));
      }
    } catch {
      this.embeddingCache = {};
    }

    this.rebuildIndex();
  }

  saveCustomDocs() {
    fs.writeFileSync(CUSTOM_DOCS_PATH, JSON.stringify(this.customDocs, null, 2), 'utf-8');
  }

  saveEmbeddingCache() {
    try {
      fs.writeFileSync(EMBED_CACHE_PATH, JSON.stringify(this.embeddingCache), 'utf-8');
    } catch (err) {
      console.error('Failed to save embedding cache:', err.message);
    }
  }

  rebuildIndex() {
    const syllabusChunks = generateSyllabusChunks();
    const guideChunks = BUILTIN_VTU_STUDY_GUIDES;
    // Exam diagrams: the tutor retrieves them for "with a neat diagram" questions and the chat shows them drawn
    const diagramChunks = VTU_DIAGRAMS.map((d) => ({
      id: `diagram_${d.id}`,
      diagramId: d.id,
      sourceType: 'diagram',
      sourceName: `Exam diagram: ${d.title}`,
      semester: Number(d.code.match(/\d/)[0]),
      subjectCode: d.code,
      moduleNumber: d.module,
      moduleTitle: d.title,
      text: `VTU exam diagram for ${d.code} Module ${d.module}: ${d.title} (follows ${d.source}). Asked as: ${d.keywords}. What to draw and label: ${d.notes}\nMermaid diagram:\n\`\`\`mermaid\n${d.mermaid}\n\`\`\``
    }));
    const userChunks = [];

    for (const doc of this.customDocs) {
      // Which PDF page each chunk starts on, from the "[Page n]" markers OCR and text extraction add
      let page = 1;
      const kindLabel =
        doc.docType === 'question_paper'
          ? doc.paperType === 'model'
            ? 'VTU model paper'
            : doc.mcq
              ? 'MCQ paper'
              : 'Question paper'
          : doc.docType === 'textbook'
            ? 'Textbook'
            : doc.docType === 'syllabus'
              ? 'Syllabus'
              : doc.docType === 'notes'
                ? 'Notes'
                : '';
      // The source label tells the AI what it is reading: paper, textbook, notes, which session
      const sourceName = [
        doc.filename,
        doc.session?.label,
        kindLabel
      ].filter(Boolean).join(' · ');
      for (const ch of doc.chunks || []) {
        const first = ch.text.match(/^\s*\[Page (\d+)\]/);
        const chunkPage = first ? +first[1] : page;
        const marks = [...ch.text.matchAll(/\[Page (\d+)\]/g)];
        const chunkPageEnd = marks.length ? +marks[marks.length - 1][1] : chunkPage;
        if (marks.length) page = +marks.pop()[1];
        userChunks.push({
          ...ch,
          page: chunkPage,
          pageEnd: chunkPageEnd,
          figures: figuresForPages(doc.figures, chunkPage, chunkPageEnd),
          docId: doc.id,
          sourceType: 'user_upload',
          sourceName,
          semester: doc.semester,
          subjectCode: doc.subjectCode,
          subjectTitle: doc.subjectTitle,
          docType: doc.docType,
          paperType: doc.paperType,
          uploadedAt: doc.uploadedAt
        });
      }
    }

    this.chunks = [...syllabusChunks, ...guideChunks, ...diagramChunks, ...userChunks].map((chunk) => {
      const tokens = tokenize(
        `${chunk.subjectCode || ''} ${chunk.subjectTitle || ''} ${chunk.moduleTitle || ''} ${chunk.text || ''}`
      );
      const termFreq = new Map();
      for (const tok of tokens) {
        termFreq.set(tok, (termFreq.get(tok) || 0) + 1);
      }
      return {
        ...chunk,
        tokens,
        termFreq,
        docLen: tokens.length || 1
      };
    });

    // Compute BM25 IDF and avgDocLen
    const N = this.chunks.length || 1;
    let totalLen = 0;
    const docFreq = new Map();

    for (const chunk of this.chunks) {
      totalLen += chunk.docLen;
      const seen = new Set(chunk.tokens);
      for (const tok of seen) {
        docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
      }
    }

    this.avgDocLen = totalLen / N;
    this.idf.clear();
    for (const [term, df] of docFreq.entries()) {
      const idfScore = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      this.idf.set(term, idfScore);
    }
  }

  /**
   * Split uploaded text (from PDF, Markdown, or TXT) into overlapping chunks for RAG
   */
  chunkDocumentText(rawText, chunkSize = 900, overlap = 180) {
    const cleaned = rawText
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!cleaned) return [];

    const paragraphs = cleaned.split(/\n\n+/);
    const result = [];
    let current = '';

    for (const para of paragraphs) {
      if ((current + '\n\n' + para).length <= chunkSize) {
        current = current ? `${current}\n\n${para}` : para;
      } else {
        if (current) {
          result.push(current.trim());
        }
        if (para.length > chunkSize) {
          // Pack whole lines so table rows and code keep their line breaks; a line longer than a
          // chunk is split at sentence ends. PDF text often has no blank lines, so never cut mid-word.
          let buf = '';
          const pieces = para
            .split('\n')
            .flatMap((line) => (line.length > chunkSize ? line.split(/(?<=[.!?])\s+/) : [line]));
          for (const piece of pieces) {
            if (buf && buf.length + piece.length + 1 > chunkSize) {
              result.push(buf.trim());
              buf = '';
            }
            buf = buf ? `${buf}\n${piece}` : piece;
            // shortcut: a single sentence longer than a chunk is hard-sliced
            while (buf.length > chunkSize) {
              result.push(buf.slice(0, chunkSize).trim());
              buf = buf.slice(chunkSize - overlap);
            }
          }
          current = buf;
        } else {
          current = para;
        }
      }
    }

    if (current.trim()) {
      result.push(current.trim());
    }

    return result;
  }

  /**
   * Split one document at its module headings, then chunk each module separately, so every chunk
   * belongs to exactly one module (needed for module boosts and module-wise listing).
   */
  chunkByModules(rawText) {
    const sections = splitByModules(rawText);
    const hasHeadings = sections.some((s) => s.module);
    const pieces = [];
    for (const sec of sections) {
      for (const text of this.chunkDocumentText(sec.text)) {
        pieces.push({ text, moduleNumber: sec.module, moduleTitle: sec.title });
      }
    }
    return { pieces, hasHeadings };
  }

  /**
   * Add a user-uploaded document (PDF / Notes / Question Bank) to the local knowledge base.
   * The document is organized automatically: subject, semester, type, exam session and module
   * are read from the file name and the text, so an upload never has to be tagged by hand.
   */
  addCustomDocument({ filename, text, semester, subjectCode, subjectTitle, pdfBuffer }) {
    const meta = organizeDocument({ filename, text, semester, subjectCode, subjectTitle });
    const { pieces, hasHeadings } = this.chunkByModules(text);
    // A whole-module textbook named "...-module-1-textbook.pdf" has no headings inside
    const fallbackModule = !hasHeadings && meta.modules.length === 1 ? meta.modules[0] : null;
    const rawChunks = pieces.map((p) => {
      const moduleNumber = p.moduleNumber ?? fallbackModule;
      return {
        text: p.text,
        moduleNumber,
        moduleTitle: p.moduleTitle || (moduleNumber ? `Module ${moduleNumber}` : null)
      };
    });
    const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    // Printed figures, kept as exact page crops so a diagram question can show the real diagram.
    // Question papers are excluded: their whole page is already shown with the question.
    let figures = [];
    if (pdfBuffer && meta.docType !== 'question_paper') {
      try {
        figures = saveFigures(docId, extractFigures(pdfBuffer));
      } catch (err) {
        console.error(`Could not extract figures from ${filename}:`, err.message);
      }
    }

    const docRecord = {
      id: docId,
      filename,
      semester: meta.semester,
      subjectCode: meta.subjectCode,
      subjectTitle: meta.subjectTitle,
      docType: meta.docType,
      paperType: meta.paperType,
      session: meta.session,
      mcq: meta.mcq,
      modules: meta.modules,
      figures,
      figureVersion: FIGURE_VERSION,
      autoDetected: meta.autoDetected,
      layoutVersion: 2,
      uploadedAt: new Date().toISOString(),
      charCount: text.length,
      chunkCount: rawChunks.length,
      chunks: rawChunks.map((c, idx) => ({
        id: `${docId}_chunk_${idx + 1}`,
        chunkIndex: idx + 1,
        moduleNumber: c.moduleNumber,
        moduleTitle: c.moduleTitle || `Section ${idx + 1}`,
        text: c.text
      }))
    };

    this.customDocs.push(docRecord);
    this.saveCustomDocs();
    this.rebuildIndex();
    return docRecord;
  }

  /**
   * Re-chunk and re-organize a document indexed before module-aware chunking existed.
   * Cached embeddings of its old chunks are dropped because chunk ids are reused.
   */
  rechunkDocument(doc) {
    const text = (doc.chunks || []).map((c) => c.text).join('\n');
    const meta = organizeDocument({ filename: doc.filename, text, semester: doc.semester, subjectCode: doc.subjectCode, subjectTitle: doc.subjectTitle });
    const { pieces, hasHeadings } = this.chunkByModules(text);
    const fallbackModule = !hasHeadings && meta.modules.length === 1 ? meta.modules[0] : null;
    doc.chunks = pieces.map((p, idx) => {
      const moduleNumber = p.moduleNumber ?? fallbackModule;
      return {
        id: `${doc.id}_chunk_${idx + 1}`,
        chunkIndex: idx + 1,
        moduleNumber,
        moduleTitle: p.moduleTitle || (moduleNumber ? `Module ${moduleNumber}` : `Section ${idx + 1}`),
        text: p.text
      };
    });
    Object.assign(doc, meta, { layoutVersion: 2, chunkCount: doc.chunks.length });

    let dropped = 0;
    for (const key of Object.keys(this.embeddingCache)) {
      if (key.slice(key.indexOf('::') + 2).startsWith(`${doc.id}_chunk_`)) {
        delete this.embeddingCache[key];
        dropped++;
      }
    }
    return dropped;
  }

  deleteCustomDocument(docId) {
    deleteFigures(docId);
    const before = this.customDocs.length;
    this.customDocs = this.customDocs.filter((d) => d.id !== docId);
    if (this.customDocs.length !== before) {
      this.saveCustomDocs();
      this.rebuildIndex();
      return true;
    }
    return false;
  }

  getCustomDocuments() {
    return this.customDocs.map(({ chunks, ...meta }) => meta);
  }

  /**
   * Request local embedding vector from LM Studio / llama.cpp if embedding model is available
   */
  async getEmbeddingVector(text, lmStudioBaseUrl, embeddingModel) {
    if (!embeddingModel || !lmStudioBaseUrl) return null;
    try {
      const response = await fetch(`${lmStudioBaseUrl.replace(/\/+$/, '')}/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.LM_API_TOKEN || 'lm-studio'}`
        },
        body: JSON.stringify({
          model: embeddingModel,
          input: text.slice(0, 2000)
        }),
        signal: AbortSignal.timeout(4000)
      });
      if (!response.ok) return null;
      const data = await response.json();
      return data?.data?.[0]?.embedding || null;
    } catch {
      return null;
    }
  }

  /**
   * Hybrid Search: Combines BM25 Lexical Scoring + Subject/Semester Metadata Boosting
   * + Optional Local Embedding Cosine Reranking via LM Studio (`text-embedding-nomic-embed-text-v1.5`)
   */
  async retrieveRelevantChunks({
    query,
    semester = null,
    subjectCode = null,
    moduleNumber = null,
    topK = 6,
    lmStudioBaseUrl = null,
    embeddingModel = null
  }) {
    const queryTokens = tokenize(query);
    const k1 = 1.5;
    const b = 0.75;

    // 1. Score all chunks with BM25 + VTU Metadata Boost
    const scored = this.chunks.map((chunk) => {
      let bm25 = 0;

      for (const qTok of queryTokens) {
        const tf = chunk.termFreq.get(qTok) || 0;
        if (tf > 0) {
          const idf = this.idf.get(qTok) || 0.5;
          const numerator = tf * (k1 + 1);
          const denominator = tf + k1 * (1 - b + b * (chunk.docLen / this.avgDocLen));
          bm25 += idf * (numerator / denominator);
        }
      }

      // Boost exact subject code or semester filters
      let metadataBoost = 0;
      if (subjectCode && subjectCode !== 'ALL') {
        if (chunk.subjectCode === subjectCode) {
          metadataBoost += 6.0;
        } else {
          // Slightly penalize unrelated subjects when a specific subject is active
          metadataBoost -= 2.5;
        }
      }
      if (semester && semester !== 'ALL') {
        if (Number(chunk.semester) === Number(semester)) {
          metadataBoost += 2.5;
        }
      }
      if (moduleNumber && moduleNumber !== 'ALL') {
        if (Number(chunk.moduleNumber) === Number(moduleNumber)) {
          metadataBoost += 3.5;
        }
      }

      // If user explicitly mentions a subject code like BCS303 or BCS401 in the query text
      const upperQuery = query.toUpperCase();
      if (chunk.subjectCode && upperQuery.includes(chunk.subjectCode.toUpperCase())) {
        metadataBoost += 8.0;
      }

      // Slight boost to user-uploaded notes and built-in exam notes when they match query terms
      if (bm25 > 0 && chunk.sourceType === 'user_upload') {
        metadataBoost += 2.0;
      } else if (bm25 > 0 && chunk.sourceType === 'builtin_notes') {
        metadataBoost += 1.5;
      }

      // A chunk whose printed figure caption names the asked-about topic is exactly the page
      // that should be shown when the question says "with a neat diagram"
      if (chunk.figures?.length) {
        let captionHits = 0;
        for (const f of chunk.figures) {
          const capWords = new Set((f.caption || '').toLowerCase().match(/[a-z0-9]{3,}/g) || []);
          for (const t of queryTokens) if (!FIGURE_STOPWORDS.has(t) && capWords.has(t)) captionHits++;
        }
        if (captionHits) metadataBoost += Math.min(12, captionHits * 6);
      }

      return {
        chunk,
        bm25Score: bm25,
        totalScore: bm25 + metadataBoost
      };
    });

    scored.sort((a, b) => b.totalScore - a.totalScore);
    const candidates = scored.slice(0, Math.max(topK * 2, 12));

    // 2. Optional Dense Semantic Reranking using LM Studio's local embedding model
    if (lmStudioBaseUrl && embeddingModel) {
      const queryVec = await this.getEmbeddingVector(query, lmStudioBaseUrl, embeddingModel);
      if (queryVec) {
        let cacheUpdated = false;
        // Embed uncached candidates in parallel; cache is per embedding model so vectors never mix
        await Promise.all(
          candidates.map(async (item) => {
            const key = `${embeddingModel}::${item.chunk.id}`;
            let chunkVec = this.embeddingCache[key];
            if (!chunkVec) {
              chunkVec = await this.getEmbeddingVector(
                `${item.chunk.subjectCode || ''} ${item.chunk.subjectTitle || ''}: ${item.chunk.text}`,
                lmStudioBaseUrl,
                embeddingModel
              );
              if (chunkVec) {
                this.embeddingCache[key] = chunkVec;
                cacheUpdated = true;
              }
            }
            if (chunkVec) {
              const sim = cosineSimilarity(queryVec, chunkVec);
              item.semanticScore = sim;
              item.totalScore += sim * 10.0;
            }
          })
        );
        if (cacheUpdated) {
          this.saveEmbeddingCache();
        }
        candidates.sort((a, b) => b.totalScore - a.totalScore);
      }
    }

    const sources = candidates
      .filter((c) => c.totalScore > 0 || (subjectCode && c.chunk.subjectCode === subjectCode))
      .slice(0, topK)
      .map((item) => ({
        id: item.chunk.id,
        sourceType: item.chunk.sourceType,
        sourceName: item.chunk.sourceName,
        semester: item.chunk.semester,
        subjectCode: item.chunk.subjectCode,
        subjectTitle: item.chunk.subjectTitle,
        moduleNumber: item.chunk.moduleNumber,
        moduleTitle: item.chunk.moduleTitle,
        text: item.chunk.text,
        docId: item.chunk.docId,
        page: item.chunk.page,
        pageEnd: item.chunk.pageEnd,
        figures: selectFigures(item.chunk.figures, query, { limit: 2, context: item.chunk.text }),
        diagramId: item.chunk.diagramId,
        score: Number(item.totalScore.toFixed(2))
      }));

    // "Explain X with a neat diagram" often retrieves the question paper that asks it (the wording
    // matches best), not the textbook page that prints X. In that case look up a figure whose
    // caption names X and attach it to the answer, so the real diagram is still shown.
    const wantsDiagram = /\b(diagram|draw|sketch|illustrate|figure|architecture|model|flowchart|block)\b/i.test(query || '');
    if (wantsDiagram && sources.length && !sources.some((s) => s.figures.length)) {
      const queryWords = new Set(queryTokens.filter((t) => !FIGURE_STOPWORDS.has(t)));
      let best = null;
      for (const doc of this.customDocs) {
        if (subjectCode && subjectCode !== 'ALL' && doc.subjectCode !== subjectCode) continue;
        for (const f of doc.figures || []) {
          const capWords = new Set((f.caption || '').toLowerCase().match(/[a-z0-9]{3,}/g) || []);
          const hits = [...queryWords].filter((w) => capWords.has(w)).length;
          if (hits && (!best || hits > best.hits)) {
            best = { hits, figure: { ...f, docId: doc.id, sourceName: doc.filename } };
          }
        }
      }
      if (best) sources[0].figures = [best.figure];
    }

    return sources;
  }
}
