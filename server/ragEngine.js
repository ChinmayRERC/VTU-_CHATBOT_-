import fs from 'node:fs';
import path from 'node:path';
import { generateSyllabusChunks } from './vtuSyllabus.js';
import { BUILTIN_VTU_STUDY_GUIDES } from './vtuStudyGuides.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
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

/**
 * Tokenize text into normalized alphanumeric terms for BM25
 */
export function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#_-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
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
        this.embeddingCache = JSON.parse(fs.readFileSync(EMBED_CACHE_PATH, 'utf-8'));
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
    const userChunks = [];

    for (const doc of this.customDocs) {
      for (const ch of doc.chunks || []) {
        userChunks.push({
          ...ch,
          docId: doc.id,
          sourceType: 'user_upload',
          sourceName: doc.filename,
          semester: doc.semester,
          subjectCode: doc.subjectCode,
          subjectTitle: doc.subjectTitle,
          uploadedAt: doc.uploadedAt
        });
      }
    }

    this.chunks = [...syllabusChunks, ...guideChunks, ...userChunks].map((chunk) => {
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
          // Slice very long paragraph
          let start = 0;
          while (start < para.length) {
            result.push(para.slice(start, start + chunkSize).trim());
            start += chunkSize - overlap;
          }
          current = '';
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
   * Add a user-uploaded document (PDF / Notes / Question Bank) to the local knowledge base
   */
  addCustomDocument({ filename, text, semester, subjectCode, subjectTitle }) {
    const rawChunks = this.chunkDocumentText(text);
    const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const docRecord = {
      id: docId,
      filename,
      semester: semester ? Number(semester) : null,
      subjectCode: subjectCode || 'ALL',
      subjectTitle: subjectTitle || 'General VTU CSE Notes',
      uploadedAt: new Date().toISOString(),
      charCount: text.length,
      chunkCount: rawChunks.length,
      chunks: rawChunks.map((chunkText, idx) => ({
        id: `${docId}_chunk_${idx + 1}`,
        chunkIndex: idx + 1,
        moduleNumber: null,
        moduleTitle: `Section ${idx + 1}`,
        text: chunkText
      }))
    };

    this.customDocs.push(docRecord);
    this.saveCustomDocs();
    this.rebuildIndex();
    return docRecord;
  }

  deleteCustomDocument(docId) {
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
        headers: { 'Content-Type': 'application/json' },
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
        for (const item of candidates) {
          const chunkId = item.chunk.id;
          let chunkVec = this.embeddingCache[chunkId];
          if (!chunkVec) {
            chunkVec = await this.getEmbeddingVector(
              `${item.chunk.subjectCode || ''} ${item.chunk.subjectTitle || ''}: ${item.chunk.text}`,
              lmStudioBaseUrl,
              embeddingModel
            );
            if (chunkVec) {
              this.embeddingCache[chunkId] = chunkVec;
              cacheUpdated = true;
            }
          }
          if (chunkVec) {
            const sim = cosineSimilarity(queryVec, chunkVec);
            item.semanticScore = sim;
            item.totalScore += sim * 10.0;
          }
        }
        if (cacheUpdated) {
          this.saveEmbeddingCache();
        }
        candidates.sort((a, b) => b.totalScore - a.totalScore);
      }
    }

    return candidates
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
        score: Number(item.totalScore.toFixed(2))
      }));
  }
}
