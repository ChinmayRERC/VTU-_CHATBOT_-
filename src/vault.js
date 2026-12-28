// What the Vault's own server on this Mac knows: syllabus, papers, files, scans being read, and models.
import { store } from './store.js';
import { settings, setSetting, onNvidia, ocrFields } from './state.js';
import { api, post, NOT_RUNNING } from './lib.js';

export const vault = store({
  semesters: [], failed: '', // the syllabus
  papers: [], sources: [], past: {}, // subjects with readable past papers, papers that can be downloaded, questions by subject
  docs: [], chunks: 0, jobs: [],
  lm: { connected: false, modelList: [] }, checked: false, busy: '', modelError: '',
});

/* ---------- looking things up ---------- */
export const listOf = (sem) => vault.get().semesters.find((s) => s.semester === sem)?.subjects || [];
export const find = (code) => vault.get().semesters.flatMap((s) => s.subjects).find((s) => s.code === code);
export const semOf = (id) => (typeof id === 'number' ? id : vault.get().semesters.find((s) => s.subjects.some((x) => x.code === id))?.semester ?? Number(id.match(/\d/)?.[0] || 0));
export const short = (s) => s.title.replace(/\s*\([^()]*\)$/, '');
export const nameOf = (id) => {
  if (typeof id === 'number') return `Semester ${id}`;
  const s = find(id) || vault.get().papers.find((p) => p.code === id);
  return s ? short(s) : id === 'ALL' ? 'All semesters' : id;
};
export const hasPapers = (code) => vault.get().papers.some((p) => p.code === code);
export const elective = (s) => /^PEC/.test(s.category);
export const askedIn = (q) => (!q.seenIn ? 'sample question' : q.seenIn.length > 1 ? `asked in ${q.seenIn.length} papers` : `asked in ${q.seenIn[0]}`);

/** Why the tutor cannot answer right now, or '' */
export function trouble(v = vault.get(), s = settings.get()) {
  if (!v.checked) return '';
  if (onNvidia(s)) return s.nvidiaKey.trim() ? '' : 'NVIDIA is chosen but has no key. Add one in settings, or switch back to LM Studio.';
  return v.lm.connected ? '' : 'LM Studio is off, so the tutor cannot answer yet. Open LM Studio and start its local server. The city and blackouts still work.';
}

/* ---------- loading ---------- */
export async function load() {
  try {
    vault.patch({ semesters: (await api('/api/syllabus')).semesters, failed: '' });
  } catch (e) {
    return vault.patch({ failed: e.message });
  }
  await Promise.all([loadFiles(), loadStatus(), followScans()]);
}
export async function loadFiles() {
  try {
    const [d, p, s] = await Promise.all([api('/api/documents'), api('/api/predict'), api('/api/predict/sources')]);
    vault.patch({ docs: d.documents, chunks: d.totalChunks, papers: p.subjects, sources: s.papers, past: {} });
  } catch { /* the status line says what is wrong */ }
}
export async function loadStatus() {
  try {
    const { lmStudio: lm } = await api(`/api/status?baseUrl=${encodeURIComponent(settings.get().url)}`);
    takeModels(lm);
  } catch {
    vault.patch({ lm: { connected: false, modelList: [], error: NOT_RUNNING }, checked: true });
  }
}
function takeModels(lm) {
  const s = settings.get(), chat = lm.chatModels || [], embed = lm.embeddingModels || [];
  if (lm.connected) { // a saved choice is kept only while that model is still on this Mac
    if (chat.length && !chat.includes(s.chatModel)) setSetting('chatModel', lm.defaultChatModel);
    if (s.embedModel && !embed.includes(s.embedModel)) setSetting('embedModel', '');
    if (s.ocrModel && !chat.includes(s.ocrModel)) setSetting('ocrModel', '');
  }
  vault.patch({ lm: { modelList: [], ...lm }, checked: true });
}
/** Load or unload a model in LM Studio. A loaded model also becomes the chosen one. */
export async function manageModel(action, model) {
  vault.patch({ busy: model.id, modelError: '' });
  try {
    takeModels(await post(`/api/models/${action}`, { baseUrl: settings.get().url, model: model.id }));
    if (action === 'load') setSetting(model.type === 'embedding' ? 'embedModel' : 'chatModel', model.id);
  } catch (e) {
    vault.patch({ modelError: e.message });
  }
  vault.patch({ busy: '' });
}

/* ---------- past questions ---------- */
export async function questionsFor(s) {
  if (!hasPapers(s.code)) return (s.sampleQuestions || []).map((text) => ({ text, marks: 10 }));
  const known = vault.get().past[s.code];
  if (known) return known;
  const list = Object.values((await api(`/api/predict/${s.code}`)).tiers).flat()
    .filter((q) => q.module && !/\bUSN\b|answer all|answer any/i.test(q.text)) // the paper's own heading, read as a question
    .map(({ text, module, marks, seenIn, images }) => ({ text, module, marks, seenIn, images }));
  vault.patch({ past: { ...vault.get().past, [s.code]: list } });
  return list;
}

/* ---------- scanned PDFs are read in the background: ask how far they are only while one is waiting ---------- */
let timer, finished = 0;
export const reading = (j) => j.status === 'running' || j.status === 'queued';
export async function followScans() {
  clearTimeout(timer);
  let jobs;
  try { ({ jobs } = await api('/api/ocr')); } catch { return; }
  vault.patch({ jobs });
  const n = jobs.filter((j) => j.status === 'done' || j.status === 'cancelled').length;
  if (n !== finished) { finished = n; loadFiles(); } // each PDF appears as soon as it is read
  if (jobs.some(reading)) timer = setTimeout(followScans, 2000);
}
export async function stopScan(id) { await api(`/api/ocr/${id}`, { method: 'DELETE' }).catch(() => {}); followScans(); }

/* ---------- adding and removing files ---------- */
/** where: { semester, subjectCode } or empty strings, when the server reads both from the file itself */
export function upload(file, where) {
  const s = find(where.subjectCode);
  const form = new FormData();
  form.append('file', file);
  const fields = { semester: where.semester, subjectCode: where.subjectCode || 'ALL', subjectTitle: s?.title || 'VTU CSE Custom Note', ...ocrFields() };
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return api('/api/documents/upload', { method: 'POST', body: form });
}
export function saveNote(title, rawText, where) {
  return post('/api/documents/upload', { title: title.trim() || `${where.subjectCode || 'VTU'}_Notes.txt`, rawText, semester: where.semester, subjectCode: where.subjectCode || 'ALL', subjectTitle: find(where.subjectCode)?.title || 'VTU CSE Custom Note' });
}
export const download = (p) => post('/api/documents/import-url', { url: p.url, subjectCode: p.code, session: p.session, ...ocrFields() });
export async function removeFile(id) { await api(`/api/documents/${id}`, { method: 'DELETE' }); await loadFiles(); }
