// What this browser remembers: game progress, settings, and where the student is.
import { store, readSaved, writeSaved } from './store.js';

/* ---------- the game ---------- */
const GAME = 'vtu_vault_game_v1';
export const game = store({ current: 5, mode: '10mark', quiet: false, combo: 0, xp: 0, days: {}, last: {}, attempts: {}, read: {}, ...readSaved(GAME, {}) });
/** Changes a copy of the game, saves it, and returns what `change` returns */
export function play(change) {
  const next = structuredClone(game.get());
  const out = change(next);
  game.set(next);
  if (!writeSaved(GAME, next)) say(NO_ROOM);
  return out;
}

/* ---------- settings, under the same names as before ---------- */
const SETTINGS = {
  url: ['vtu_lm_studio_url', 'http://localhost:1234/v1'],
  chatModel: ['vtu_chat_model', ''],
  embedModel: ['vtu_embed_model', ''], // '' = the loaded one
  useEmbeddings: ['vtu_use_embeddings', true],
  maxTokens: ['vtu_max_tokens', 3072],
  provider: ['vtu_chat_provider', 'lmstudio'], // or 'nvidia'
  nvidiaKey: ['vtu_nvidia_key', ''],
  nvidiaModel: ['vtu_nvidia_model', 'nvidia/nemotron-3-ultra-550b-a55b'],
  ocrModel: ['vtu_ocr_model', ''], // '' = a vision model
  cloudOcrUrl: ['vtu_cloud_ocr_url', ''], // '' = off: scans are read by LM Studio
  cloudOcrKey: ['vtu_cloud_ocr_key', ''],
  cloudOcrModel: ['vtu_cloud_ocr_model', 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning'],
  iaPlan: ['vtu_ia_plan', '1-2|3-5'],
};
export const settings = store(Object.fromEntries(Object.entries(SETTINGS).map(([name, [key, fallback]]) => [name, name === 'url' ? localStorage.getItem(key) || fallback : readSaved(key, fallback)])));
export function setSetting(name, value) {
  settings.patch({ [name]: value });
  writeSaved(SETTINGS[name][0], value);
}
export const onNvidia = (s = settings.get()) => s.provider === 'nvidia';
/** How scanned PDFs are read. Sent along with every upload and download. */
export function ocrFields(s = settings.get()) {
  return { lmStudioBaseUrl: s.url, ocrModel: s.ocrModel, ...(s.cloudOcrUrl.trim() && { cloudOcrUrl: s.cloudOcrUrl.trim(), cloudOcrKey: s.cloudOcrKey.trim(), cloudOcrModel: s.cloudOcrModel.trim() }) };
}

/* ---------- where the student is ---------- */
// id: a semester number or a subject code. page: 'map', 'files' or 'predict'. pick: the chosen module on a subject's map
export const view = store({ id: game.get().current, page: 'map', pick: null });
// The lesson beside or over the map. id: the open chat, or null for a new one
export const desk = store({ open: false, id: null });
export function setDesk(next) {
  if (next.open) document.body.dataset.desk = 'open'; else if (next.open === false) delete document.body.dataset.desk; // before React draws, because the lesson measures itself
  desk.patch(next);
}
export const notice = store('');
export const say = (text) => notice.set(text);
export const NO_ROOM = 'This browser has run out of space, so new messages are not being saved. Delete an old chat.';
