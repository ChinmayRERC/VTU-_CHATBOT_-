// Vault cleanup, run at every server start (safe to repeat): drops exact duplicate uploads, organizes
// every stored document automatically (subject, semester, type, session, module tags), and adds the
// official VTU model papers in data/vtu-model-papers. Backs up custom_documents.json before the first
// change of the day.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { CODE_RE, SUBJECT_TITLES } from './predictor.js';
import { organizeDocument, assignModuleTags } from './autoOrganize.js';
import { extractFigures, saveFigures, deleteFigures, FIGURE_VERSION } from './figures.js';

const DATA = new URL('../data/', import.meta.url);

const docText = (d) => d.text ?? (d.chunks || []).map((c) => c.text).join('\n');
const sessionLabel = (s) => (s && typeof s === 'object' ? s.label : s) ?? null;

function organizeDoc(d) {
  const meta = organizeDocument({
    filename: d.filename,
    text: docText(d),
    semester: d.semester,
    subjectCode: d.subjectCode,
    subjectTitle: d.subjectTitle
  });
  const changed =
    meta.semester !== d.semester ||
    meta.subjectCode !== d.subjectCode ||
    meta.subjectTitle !== d.subjectTitle ||
    meta.docType !== d.docType ||
    meta.paperType !== d.paperType ||
    sessionLabel(meta.session) !== sessionLabel(d.session) ||
    Boolean(meta.mcq) !== Boolean(d.mcq) ||
    JSON.stringify(meta.modules) !== JSON.stringify(d.modules || []);
  if (changed) {
    Object.assign(d, meta);
  } else {
    d.session ??= meta.session;
    d.modules ??= meta.modules;
    d.autoDetected ??= meta.autoDetected;
  }

  const tagged = assignModuleTags(d.chunks || []);
  const retagged = tagged.some((c, i) => c.moduleNumber !== (d.chunks[i] || {}).moduleNumber);
  if (retagged) d.chunks = tagged;
  d.chunkCount = (d.chunks || []).length;
  return changed || retagged;
}

export function cleanVault(engine) {
  const docsFile = new URL('custom_documents.json', DATA);
  const seen = new Set();
  const docs = engine.customDocs.filter((d) => {
    const h = crypto.createHash('sha1').update(d.chunks.map((c) => c.text).join('\n')).digest('hex');
    if (seen.has(h)) return false;
    seen.add(h);
    return true;
  });
  const removed = engine.customDocs.length - docs.length;

  let organized = 0;
  let rechunked = 0;
  for (const d of docs) {
    if ((d.layoutVersion ?? 1) < 2) {
      // Chunks made before module-aware splitting are rebuilt in one pass
      rechunked += engine.rechunkDocument(d) ? 1 : 0;
      organized++;
    } else if (organizeDoc(d)) {
      // Old hand-made entries without the new fields count as organized once they are filled
      organized++;
    }
  }
  if (rechunked) engine.saveEmbeddingCache();

  // Documents indexed before figure extraction was added: read their stored PDF once and keep the
  // printed diagrams, so a diagram question can show the real figure without uploading again.
  for (const d of docs) {
    if (d.figures !== undefined && d.figureVersion === FIGURE_VERSION) continue;
    const pdf = new URL(`pdfs/${d.id}.pdf`, DATA);
    if (d.docType !== 'question_paper' && fs.existsSync(pdf)) {
      try {
        deleteFigures(d.id);
        d.figures = saveFigures(d.id, extractFigures(fs.readFileSync(pdf)));
      } catch (err) {
        console.error(`Could not extract figures from ${d.filename}:`, err.message);
        d.figures = [];
      }
      organized++;
    } else {
      d.figures = [];
    }
    d.figureVersion = FIGURE_VERSION;
  }

  const dir = new URL('vtu-model-papers/', DATA);
  const missing = (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []).filter((f) => f.endsWith('.txt') && !docs.some((d) => d.filename === f));
  if (!removed && !organized && !missing.length) return null;

  const backup = new URL(`custom_documents.backup-${new Date().toISOString().slice(0, 10)}.json`, DATA);
  if (fs.existsSync(docsFile) && !fs.existsSync(backup)) fs.copyFileSync(docsFile, backup);
  engine.customDocs = docs;
  engine.saveCustomDocs();
  for (const f of missing) {
    const code = f.match(CODE_RE)[0];
    engine.addCustomDocument({ filename: f, text: fs.readFileSync(new URL(f, dir), 'utf-8'), semester: Number(code.match(/\d/)[0]), subjectCode: code, subjectTitle: SUBJECT_TITLES[code] });
  }
  engine.rebuildIndex();
  return { removed, organized, added: missing.length };
}
