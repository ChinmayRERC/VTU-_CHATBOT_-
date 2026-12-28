// Chats, kept in this browser under the same key and in the same shape as before, so old ones open.
import { store, readSaved, writeSaved } from './store.js';
import { game, play, settings, onNvidia, view, desk, setDesk, say, NO_ROOM } from './state.js';
import { vault, find, listOf, semOf } from './vault.js';
import { LESSON_XP, earn } from './game.js';
import { cheer } from './reward.js';
import { clip, NOT_RUNNING } from './lib.js';

const KEY = 'vtu_cse_chat_sessions_v1';
const saved = readSaved(KEY, []);
export const chats = store(Array.isArray(saved) ? saved : []);
export const live = store(null); // the one answer being written: { chat, msg, stop, started }

/* ---------- saving: an answer changes many times a second, so save at most every 0.8 seconds ---------- */
let timer = null;
function save() {
  clearTimeout(timer); timer = null;
  if (!writeSaved(KEY, chats.get())) say(NO_ROOM);
}
function change(list) { chats.set(list); timer ??= setTimeout(save, 800); }
addEventListener('pagehide', () => { if (timer) save(); });

/* ---------- which chat belongs where ---------- */
/** A subject code, a semester number, or 'ALL'. Older chats do not say, so their first question decides. */
export function placeOf(c) {
  if (c.place !== undefined) return c.place;
  const meta = c.messages.find((m) => m.role === 'user' && m.meta)?.meta || {};
  if (find(meta.subjectCode)) return meta.subjectCode;
  return listOf(Number(meta.semester)).length ? Number(meta.semester) : 'ALL';
}
export const latest = (place) => chats.get().find((c) => c.messages.length && placeOf(c) === place);
export const chatOf = (id) => chats.get().find((c) => c.id === id);
export const asText = (c) => `${c.title}\n\n${c.messages.map((m) => `${m.role === 'user' ? 'Question' : 'Answer'}:\n${m.content || m.error || 'Not finished.'}`).join('\n\n')}`;
export function removeChat(id) {
  if (live.get()?.chat === id) stop();
  change(chats.get().filter((c) => c.id !== id));
  if (desk.get().id === id) setDesk({ id: null });
}
const edit = (id, f) => change(chats.get().map((c) => (c.id === id ? f(c) : c)));
const patch = (chat, msg, f) => edit(chat, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === msg ? { ...m, ...f(m) } : m)) }));

/* ---------- asking ---------- */
export const stop = () => live.get()?.stop.abort();
/** What you press starts its own chat: a lesson, a topic, a past question. */
export function ask(text, { title, module, lesson, place = view.get().id } = {}) {
  return put(text, { title, module, lesson, place, chat: null });
}
/** What you type goes on with the open chat. */
export function send(text) {
  const c = chatOf(desk.get().id);
  return put(text, { place: c ? placeOf(c) : view.get().id, module: c?.module, chat: c });
}
/** Asks the last question again in place of its failed answer */
export function retry(c) {
  const q = c.messages.findLast((m) => m.role === 'user');
  edit(c.id, (x) => ({ ...x, messages: x.messages.slice(0, x.messages.findIndex((m) => m.id === q.id)) }));
  return put(q.content, { place: placeOf(c), module: c.module, lesson: q.lesson, chat: c });
}
function put(content, { title, module, lesson, place, chat }) {
  content = content.trim();
  if (!content) return undefined;
  if (live.get()) return say('Wait for this answer to finish, or press Stop.');
  if (vault.get().busy) return say('A model is being loaded. Ask again in a moment.');
  say('');
  const now = Date.now(), at = new Date(now).toISOString(), mode = game.get().mode, s = settings.get();
  const scope = { semester: place === 'ALL' ? 'ALL' : semOf(place), subjectCode: typeof place === 'string' ? place : 'ALL', moduleNumber: module ?? 'ALL' };
  const question = { id: `msg_${now}_user`, role: 'user', content, timestamp: at, meta: { ...scope, examMode: mode }, ...(lesson && { lesson: true }) };
  const reply = { id: `msg_${now + 1}_ai`, role: 'assistant', content: '', reasoning: '', sources: [], model: onNvidia(s) ? s.nvidiaModel : s.chatModel || vault.get().lm.defaultChatModel, timestamp: at, error: null };
  const id = chat?.id ?? `session_${now}`;
  const was = chatOf(id) ?? { id, title: clip(title || content.replace(/\s+/g, ' '), 70), createdAt: at, place, ...(module && { module }), messages: [] };
  const asked = [...was.messages, question];
  live.set({ chat: id, msg: reply.id, stop: new AbortController(), started: now });
  change([{ ...was, messages: [...asked, reply] }, ...chats.get().filter((c) => c.id !== id)]); // the chat in use comes first
  setDesk({ open: true, id });
  return answer(id, reply.id, question, asked, scope, place);
}

async function answer(chat, msg, question, asked, scope, place) {
  const s = settings.get(), { signal } = live.get().stop;
  const body = {
    messages: asked.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content })), ...scope, examMode: question.meta.examMode,
    lmStudioBaseUrl: s.url, model: s.chatModel, chatProvider: s.provider, ...(onNvidia(s) && { nvidiaKey: s.nvidiaKey, nvidiaModel: s.nvidiaModel }),
    embeddingModel: s.embedModel, maxTokens: Number(s.maxTokens) || 3072, useSemanticEmbeddings: s.useEmbeddings,
  };
  // Tokens arrive faster than the screen can draw: gather them into about 12 updates a second
  const pending = { content: '', reasoning: '' };
  let drawing = null, error = null, stopped = false, whole = false;
  const flush = () => {
    clearTimeout(drawing); drawing = null;
    const { content, reasoning } = pending;
    if (!content && !reasoning) return;
    pending.content = pending.reasoning = '';
    patch(chat, msg, (m) => ({ content: m.content + content, reasoning: (m.reasoning || '') + reasoning }));
  };
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal }).catch((e) => { throw e.name === 'AbortError' ? e : new Error(NOT_RUNNING); });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `The Vault answered with HTTP ${r.status}.`);
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read().catch((e) => { throw e.name === 'AbortError' ? e : new Error('The answer was cut off, because the Vault app stopped.'); });
      if (done) break;
      buffer += value;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') { whole = true; continue; }
        const v = JSON.parse(data);
        if (v.type === 'token' || v.type === 'reasoning') {
          pending[v.type === 'token' ? 'content' : 'reasoning'] += v.text;
          drawing ??= setTimeout(flush, 80);
        } else if (v.type === 'status') patch(chat, msg, () => ({ statusText: v.text.replace('…', '') }));
        else if (v.type === 'sources') patch(chat, msg, (m) => ({ sources: v.sources || [], model: v.model || m.model }));
        else if (v.type === 'error') error = v.error;
      }
    }
    if (!whole && !error) error = 'The answer was cut off.';
  } catch (e) {
    if (e.name === 'AbortError') stopped = true; else error = e.message;
  }
  flush();
  if (!error && !stopped && !chatOf(chat)?.messages.find((m) => m.id === msg)?.content) error = 'The model sent an empty answer. Try again.';
  patch(chat, msg, () => ({ error, ...(stopped && { stopped }) }));
  live.set(null);
  save();
  // A lesson counts only when its answer is whole
  if (!question.lesson || error || stopped || game.get().read[place]?.includes(scope.moduleNumber)) return;
  cheer(play((g) => {
    (g.read[place] ||= []).push(scope.moduleNumber);
    g.last[semOf(place)] = place;
    return earn(g, { xp: LESSON_XP, learned: 1 });
  }), document.querySelector('[data-desk=open] #thread .tutor:last-child .after') || document.getElementById('level'));
}
