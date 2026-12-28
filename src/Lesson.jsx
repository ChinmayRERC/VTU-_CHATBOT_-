import React, { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { game, play, settings, onNvidia, view, desk, setDesk, notice } from './state.js';
import { vault, find, nameOf } from './vault.js';
import { chats, live, chatOf, placeOf, asText, removeChat, retry, send, stop } from './chats.js';
import { open } from './travel.js';
import { startRound } from './Round.jsx';
import { openSettings } from './Settings.jsx';
import { withMaths } from './maths.js';
import { calm, plural } from './lib.js';
import { Icon, Remove } from './Icon.jsx';
import MermaidDiagram, { renderMermaidBlocks } from './Mermaid.jsx';

// Model output and uploaded notes are untrusted. Pictures and styles are dropped too, because they could load something from the internet.
const SAFE = { USE_PROFILES: { html: true }, FORBID_TAGS: ['img', 'picture', 'source', 'video', 'audio', 'style', 'form', 'input', 'button', 'select', 'textarea'], FORBID_ATTR: ['style', 'background'] };
DOMPurify.addHook('afterSanitizeAttributes', (n) => { if (n.tagName === 'A') { n.target = '_blank'; n.rel = 'noreferrer'; } }); // a link must not replace the app
const toHtml = (text, writing) => withMaths(text, (t) => DOMPurify.sanitize(marked.parse(t, { gfm: true, breaks: true }), SAFE).replaceAll('<pre>', '<pre tabindex="0">'), writing); // wide code scrolls, so the keyboard must reach it

// memo: a new piece of text redraws only the answer being written, not the whole chat
const Markdown = memo(function Markdown({ text, writing }) {
  const ref = useRef(null);
  useLayoutEffect(() => renderMermaidBlocks(ref.current), [text]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: toHtml(text, writing) }} />;
});

export default function Lesson() {
  const { open: shown, id } = desk.use();
  const chat = chats.use(() => chatOf(id));
  const here = view.use((v) => v.id);
  const place = chat ? placeOf(chat) : here;
  return (
    <section id="desk" aria-label="Lessons and answers">
      <header>
        <button type="button" id="tomap" className="key alt small" onClick={() => { setDesk({ open: false }); document.getElementById('map').focus({ preventScroll: true }); }}><Icon name="prev" />City</button>
        <h2>{chat ? chat.title : nameOf(place)}</h2>
        <button type="button" className="chip" popovertarget="chats"><Icon name="chat" />Chats</button>
      </header>
      {shown && <Thread key={id || 'new'} chat={chat} place={place} />}
      <Chats />
    </section>
  );
}

/* ---------- the open chat ---------- */
function Thread({ chat, place }) {
  const box = useRef(null);
  const now = live.use(), mine = now?.chat === chat?.id && now;
  const past = vault.use((v) => v.past[place]);
  const list = chat?.messages || [], question = list.findLast((m) => m.role === 'user')?.id;

  // The question stays at the top while its answer grows below it, so the last answer gets the rest of the height
  useLayoutEffect(() => {
    const el = box.current;
    const asked = [...el.querySelectorAll('.you')].at(-1);
    let anchor = null, held = -1; // held: where the correction last put the page, so that it does not count as the reader scrolling
    const topOf = (n) => n.getBoundingClientRect().top - el.getBoundingClientRect().top;
    const fit = () => {
      el.querySelectorAll('.tutor').forEach((n) => { n.style.minHeight = ''; });
      const reply = asked?.nextElementSibling;
      if (reply) reply.style.minHeight = `${Math.max(0, el.clientHeight - asked.offsetHeight - 82)}px`;
    };
    const onScroll = () => {
      if (Math.abs(el.scrollTop - held) < 2) return;
      const n = el.scrollTop > 0 && [...el.querySelectorAll('#thread > *, .tutor > div > *')].findLast((x) => topOf(x) <= 4);
      anchor = n ? { n, part: -topOf(n) / (n.offsetHeight || 1) } : null;
    };
    fit();
    if (asked) el.scrollTo({ top: asked.offsetTop - 14, behavior: mine && !calm() ? 'smooth' : 'auto' });
    el.addEventListener('scrollend', onScroll);
    // Turning the screen keeps the line that was being read at the top
    const watch = new ResizeObserver(() => {
      fit();
      if (anchor?.n.isConnected) { el.scrollTop += topOf(anchor.n) + anchor.part * anchor.n.offsetHeight; held = el.scrollTop; }
    });
    watch.observe(el);
    return () => { watch.disconnect(); el.removeEventListener('scrollend', onScroll); };
  }, [chat?.id, question]);

  return (
    <div id="scroll" ref={box} tabIndex={-1}>
      <div id="thread">
        {!list.length && <div className="empty"><h3>Ask about {nameOf(place)}</h3><p className="fine">Type a question below. Choose beside it how the answer should be written.</p></div>}
        {list.map((m, i) => {
          if (m.role === 'user') return <Question key={m.id} m={m} place={place} />;
          const last = i === list.length - 1, lesson = list[i - 1]?.lesson, module = list[i - 1]?.meta?.moduleNumber;
          const next = last && lesson && !mine && m.content && !m.error && !m.stopped && find(place) && past?.some((q) => q.module === module);
          return (
            <Answer key={m.id} m={m} writing={mine && now.msg === m.id ? now.started : 0} onRetry={last && !now ? () => retry(chat) : null}>
              {next && <button type="button" className="key next" onClick={() => startRound(place, module)}><Icon name="play" />Try its past questions</button>}
            </Answer>
          );
        })}
      </div>
    </div>
  );
}

const Question = memo(function Question({ m, place }) {
  const code = m.meta?.subjectCode;
  return <div className="you">{m.content}{code && code !== 'ALL' && code !== place && <small>{nameOf(code)}</small>}</div>;
});

function Answer({ m, writing, onRetry, children }) {
  const broken = !writing && (m.error || m.stopped || !m.content);
  return (
    <div className="tutor">
      {m.reasoning && <details className="aside"><summary>How the model thought</summary><p className="plain">{m.reasoning}</p></details>}
      {m.content ? <Markdown text={m.content} writing={!!writing} /> : writing ? <Waiting text={m.statusText} since={writing} /> : null}
      {broken && (m.error ? (
        <div className="problem"><p>{m.content && 'The answer was cut off. '}{m.error}</p>{onRetry && <button type="button" className="key small" onClick={onRetry}><Icon name="again" />Try again</button>}</div>
      ) : (
        <p className="note">{m.stopped ? 'Stopped.' : 'This answer was not finished.'} {onRetry && <button type="button" className="link" onClick={onRetry}>Ask again</button>}</p>
      ))}
      {!writing && (
        <div className="after">
          {children}
          <Pictures sources={m.sources} />
          {m.sources?.length > 0 && (
            <details className="aside">
              <summary>{plural(m.sources.length, 'source')}</summary>
              <ol className="sources">
                {m.sources.map((x, i) => (
                  <li key={x.id || i}><details><summary>{x.sourceName}{x.page ? `, page ${x.page}` : ''}{x.moduleNumber ? `, module ${x.moduleNumber}` : ''}</summary><p className="plain">{x.text}</p>{x.score !== undefined && <p className="fine">{x.semester ? `Semester ${x.semester}. ` : ''}Match score {x.score}</p>}</details></li>
                ))}
              </ol>
            </details>
          )}
          {m.content && <p className="fine row"><Copy text={m.content} label="Copy answer" />{m.model && <span>Written by {m.model}</span>}</p>}
        </div>
      )}
    </div>
  );
}

function Waiting({ text, since }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, []);
  const s = Math.round((Date.now() - since) / 1000);
  return <p className="wait">{text || 'Thinking'}{s > 0 && ` (${s} s)`}</p>;
}

export function Copy({ text, label }) {
  const [done, setDone] = useState(false);
  const copy = () => navigator.clipboard.writeText(typeof text === 'function' ? text() : text).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); });
  return <button type="button" className="tool" aria-label={label} title={label} onClick={copy}><Icon name={done ? 'done' : 'copy'} />{done && <span role="status">Copied</span>}</button>;
}

const once = (list, key) => { const seen = new Set(); return list.filter((x) => !seen.has(key(x)) && seen.add(key(x))); };
// Older uploads kept only their text: hide the page instead of showing a broken picture
const Sheet = ({ src, caption }) => <figure><a href={src} target="_blank" rel="noreferrer"><img src={src} alt={caption} loading="lazy" onError={(e) => { e.currentTarget.closest('figure').hidden = true; }} /></a><figcaption>{caption}</figcaption></figure>;

/** Exam diagrams, textbook figures and printed pages behind an answer */
const Pictures = memo(function Pictures({ sources = [] }) {
  const diagrams = sources.filter((s) => s.diagramId).slice(0, 2).map((d) => ({ ...d, code: d.text.match(/```mermaid\n([\s\S]*?)```/)?.[1] })).filter((d) => d.code);
  const figures = once(sources.flatMap((s) => (s.figures || []).map((f) => ({ ...f, docId: s.docId, name: s.sourceName }))).filter((f) => f.docId && f.id), (f) => `${f.docId}:${f.id}`).slice(0, 3);
  const pages = once(sources.filter((s) => s.docId && s.page), (s) => `${s.docId}:${s.page}`).slice(0, 3);
  if (!diagrams.length && !figures.length && !pages.length) return null;
  const count = [[diagrams, 'diagram'], [figures, 'figure'], [pages, 'printed page']].filter(([l]) => l.length).map(([l, w]) => plural(l.length, w)).join(', ');
  return (
    <details className="aside">
      <summary>{count}</summary>
      {diagrams.map((d) => <figure key={d.id} className="drawn"><figcaption>{d.sourceName}</figcaption><MermaidDiagram code={d.code} /></figure>)}
      <div className="sheets">
        {figures.map((f) => <Sheet key={f.docId + f.id} src={`/api/documents/${f.docId}/figure/${f.id}`} caption={f.caption || `${f.name}, page ${f.page}`} />)}
        {pages.map((p) => <Sheet key={p.docId + p.page} src={`/api/documents/${p.docId}/page/${p.page}`} caption={`${p.sourceName}, page ${p.page}`} />)}
      </div>
    </details>
  );
});

/* ---------- every chat, behind one button ---------- */
function Chats() {
  const list = chats.use().filter((c) => c.messages.length), now = desk.use((d) => d.id), here = view.use((v) => v.id), semesters = vault.use((v) => v.semesters);
  const close = () => document.getElementById('chats').hidePopover();
  const show = async (c) => {
    const place = placeOf(c);
    close();
    if (place !== here && (typeof place === 'number' || find(place))) await open(place); // general chats open over the page you are on
    setDesk({ open: true, id: c.id });
  };
  const mine = semesters.length ? list.filter((c) => placeOf(c) === here) : [], others = list.filter((c) => !mine.includes(c));
  const row = (c) => (
    <li key={c.id} className={c.id === now ? 'on' : ''}>
      <button type="button" className="name" aria-current={c.id === now || undefined} onClick={() => show(c)}><b>{c.title}</b><small>{placeOf(c) === here ? '' : `${nameOf(placeOf(c))}, `}{new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, {plural(c.messages.filter((m) => m.role === 'user').length, 'question')}</small></button>
      <Copy text={() => asText(c)} label={`Copy the chat ${c.title}`} />
      <Remove label={`Delete the chat ${c.title}`} question="Delete it?" onRemove={() => removeChat(c.id)} />
    </li>
  );
  return (
    <div id="chats" popover="auto" role="dialog" aria-label="Chats">
      <button type="button" className="key small" onClick={() => { close(); setDesk({ open: true, id: null }); document.getElementById('input').focus(); }}><Icon name="plus" />New chat</button>
      {mine.length > 0 && <><h3>{nameOf(here)}</h3><ul>{mine.map(row)}</ul></>}
      {others.length > 0 && <><h3>{mine.length ? 'Other chats' : 'Your chats'}</h3><ul>{others.map(row)}</ul></>}
      {!list.length && <p className="fine">Your chats will be listed here.</p>}
    </div>
  );
}

/* ---------- the bar at the bottom ---------- */
const MODES = [
  ['10mark', '10 marks', 'Definition, diagram, steps and an example'],
  ['short', 'Short answer', 'For 2 or 5 marks and viva: a crisp definition and key points'],
  ['code', 'Lab code', 'A complete program with a trace'],
  ['numerical', 'Numerical', 'Formulas, then every step for full marks'],
];
export function Dock() {
  const [text, setText] = useState('');
  const input = useRef(null);
  const busy = live.use(), mode = game.use((g) => g.mode), message = notice.use(), nvidia = settings.use(onNvidia), page = view.use((v) => v.page), { open: shown, id } = desk.use();
  const here = view.use((v) => v.id), chat = chats.use(() => chatOf(id)), place = shown && chat ? placeOf(chat) : here;
  vault.use((v) => v.semesters);
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight + 4, 160)}px`;
  }, [text]);
  const submit = (e) => {
    e?.preventDefault();
    if (busy) return stop();
    if (!text.trim()) return chat && setDesk({ open: true });
    send(text);
    setText('');
    return undefined;
  };
  return (
    <div id="dock">
      <p id="status" role="status">{message}</p>
      <p className="spoken" role="status">{busy ? 'The tutor is writing an answer.' : ''}</p>
      {nvidia && <p id="cloud"><Icon name="cloud" />Chat goes to NVIDIA. <button type="button" className="link" onClick={openSettings}>Change</button></p>}
      {(page !== 'files' || shown) && (
        <form id="composer" onSubmit={submit}>
          <select id="mode" aria-label="Kind of answer" value={mode} title={MODES.find(([k]) => k === mode)?.[2]} onChange={(e) => play((g) => { g.mode = e.target.value; })}>{MODES.map(([k, name, what]) => <option key={k} value={k} title={what}>{name}</option>)}</select>
          <textarea
            id="input" ref={input} rows={1} aria-label={`Ask about ${nameOf(place)}`} placeholder={innerWidth < 480 ? 'Ask anything' : `Ask about ${nameOf(place)}`} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (!busy) submit(); } }}
          />
          <button id="send" className="key" aria-label={busy ? 'Stop' : 'Ask'} title={busy ? 'Stop' : 'Ask'}><Icon name={busy ? 'stop' : 'up'} /></button>
        </form>
      )}
    </div>
  );
}
