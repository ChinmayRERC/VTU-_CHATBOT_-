import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { examTime, xpFor, earn } from './game.js';
import { store } from './store.js';
import { play, settings, onNvidia, say } from './state.js';
import { find, listOf, semOf, nameOf, elective, questionsFor, askedIn } from './vault.js';
import { starSum } from './stars.js';
import { City } from './city.js';
import { towersOf } from './City.jsx';
import { ask } from './chats.js';
import { cheer, newsOf, sound } from './reward.js';
import { calm, clip, plural, tidy } from './lib.js';
import { Icon } from './Icon.jsx';

/* ---------- a blackout: five exam questions against VTU's clock, marked by the student. Marks bring the lights back ---------- */
const PARTS = { right: 1, half: 0.5, wrong: 0 };
const NAMES = { right: 'Full marks', half: 'Half marks', wrong: 'Missed it' };
const round = store(null); // { id, name, module, at, xp, qs, news }
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(([, x]) => x);
const show = (r) => { const q = r.qs[r.at]; return q && !q.shown ? { ...r, qs: r.qs.with(r.at, { ...q, shown: Date.now() }) } : r; }; // the clock starts when a question appears

export async function startRound(id, module) {
  const s = find(id), list = listOf(id);
  const from = s ? [s] : list.some((x) => starSum([x])) ? list.filter((x) => starSum([x])) : list.filter((x) => !elective(x)); // a semester asks what has been started
  let all;
  try { all = (await Promise.all(from.map(async (x) => (await questionsFor(x)).map((q) => ({ ...q, code: x.code }))))).flat().filter((q) => !module || q.module === module); } catch (e) { return say(e.message); }
  if (!all.length) return say('There are no past questions for this yet. Add question papers on Papers and notes.');
  const hot = shuffle(all.filter((q) => q.seenIn?.length > 1)), cold = shuffle(all.filter((q) => !(q.seenIn?.length > 1)));
  say('');
  return round.set(show({ id, module, name: module ? s.modules.find((m) => m.number === module).title : nameOf(id), at: 0, xp: 0, news: [], qs: shuffle([...hot.splice(0, 3), ...cold, ...hot].slice(0, 5)) })); // up to three that VTU has repeated
}

function settle(result) {
  const r = round.get(), q = r.qs[r.at], part = PARTS[result], seconds = (Date.now() - q.shown) / 1000;
  const { got, xp, combo } = play((g) => {
    g.combo = part === 1 ? g.combo + 1 : 0;
    const won = xpFor(q.marks, part, seconds, g.combo);
    (g.attempts[q.code] ||= []).push({ module: q.module, part, marks: q.marks });
    g.last[semOf(q.code)] = q.code;
    return { xp: won, combo: g.combo, got: earn(g, { xp: won, full: +(part === 1), pace: +(part === 1 && seconds <= examTime(q.marks)), repeated: +(q.seenIn?.length > 1), combo: g.combo }) };
  });
  sound(part ? 'right' : 'wrong');
  flushSync(() => round.set({ ...r, xp: r.xp + xp, qs: r.qs.with(r.at, { ...q, result, seconds, xp, combo, news: newsOf(got) }) }));
  cheer(got, document.querySelector('#arena .verdict'));
}
function onward() {
  const r = round.get(), next = show({ ...r, at: r.at + 1 });
  if (!next.qs[next.at]) {
    const got = play((g) => earn(g, { rounds: 1 }));
    sound('up');
    flushSync(() => round.set({ ...next, news: newsOf(got) }));
    cheer(got, document.querySelector('#arena .result h3'));
  } else round.set(next);
}
const leave = () => round.set(null);

export default function Round() {
  const r = round.use(), box = useRef(null);
  useLayoutEffect(() => {
    if (r && !box.current.open) box.current.showModal();
    else if (!r && box.current.open) box.current.close();
  }, [!r]);
  const q = r?.qs[r.at];
  return (
    <dialog id="round" ref={box} aria-labelledby="roundname" data-board={r ? semOf(r.id) : undefined} onCancel={(e) => { e.preventDefault(); leave(); }}>
      {r && (
        <>
          <header>
            <button type="button" className="chip round" aria-label="Leave the blackout" onClick={leave}><Icon name="close" /></button>
            <h2 id="roundname">Blackout: {r.name}</h2>
            <ol id="pips">
              {r.qs.map((x, i) => (
                <li key={i} className={`${x.result === 'half' ? 'right' : x.result || ''} ${i === r.at ? 'now' : ''}`}>
                  <span className="spoken">Question {i + 1}: {x.result ? NAMES[x.result] : 'to do'}</span>
                  <span aria-hidden="true">{x.result === 'half' ? '½' : x.result ? <Icon name={x.result === 'right' ? 'done' : 'close'} /> : i + 1}</span>
                </li>
              ))}
            </ol>
            <p id="roundxp">{r.xp} XP</p>
            {q && !q.result && <Clock key={r.at} q={q} />}
          </header>
          <Lights r={r} />
          <div id="arena">{q ? <Card key={r.at} r={r} q={q} /> : <Result r={r} />}</div>
        </>
      )}
    </dialog>
  );
}

/** The city during a blackout. Every mark earned lights a part of it. */
function Lights({ r }) {
  const canvas = useRef(null), city = useRef(null);
  useLayoutEffect(() => {
    const c = city.current = new City(canvas.current), box = canvas.current.parentNode;
    c.fixed = true;
    const watch = new ResizeObserver(() => c.resize(box.clientWidth, box.clientHeight));
    watch.observe(box);
    return () => { watch.disconnect(); c.destroy(); };
  }, []);
  const power = r.qs.reduce((n, q) => n + (q.result ? PARTS[q.result] : 0), 0) / r.qs.length;
  useLayoutEffect(() => {
    const all = towersOf(semOf(r.id), false).map((t) => ({ ...t, ghost: false }));
    city.current.set({ towers: typeof r.id === 'string' ? all.filter((t) => t.id === r.id) : all, power });
  }, [r.id, power]);
  return <div id="lights" role="img" aria-label={`${Math.round(power * 100)}% of the lights are on`}><canvas ref={canvas} /></div>;
}

function Clock({ q }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 500); return () => clearInterval(t); }, []);
  const all = examTime(q.marks), left = all - (Date.now() - q.shown) / 1000, t = Math.round(Math.abs(left));
  return <p id="clock" role="timer" title="The battery lasts as long as VTU allows for this question" className={left < 0 ? 'late' : ''} style={{ '--p': Math.max(0, left / all) }}>{left < 0 && '+'}{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</p>;
}

function Card({ r, q }) {
  const card = useRef(null), next = useRef(null);
  useLayoutEffect(() => {
    document.getElementById('arena').scrollTop = 0;
    card.current.focus({ preventScroll: true });
    if (!calm()) card.current.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  }, []);
  useEffect(() => { if (q.result) next.current.focus({ preventScroll: true }); }, [q.result]);
  const page = q.images?.[0];
  return (
    <div className={`question ${q.result || ''}`} ref={card} tabIndex={-1}>
      <p className="meta"><b>Question {r.at + 1}</b><span>{plural(q.marks, 'mark')}</span><span>{askedIn(q)}</span>{typeof r.id === 'number' && <span>{nameOf(q.code)}</span>}</p>
      <p className="stem">{q.text}</p>
      {page && <details><summary>See the printed page</summary><img loading="lazy" src={`/api/documents/${page.docId}/page/${page.page}`} alt={`Printed page: ${page.label}`} /></details>}
      {q.result ? (
        <div className="verdict">
          <strong>{NAMES[q.result]}</strong><span>{tidy(q.marks * PARTS[q.result])} of {plural(q.marks, 'mark')}</span>
          {q.xp > 0 && <span>+{q.xp} XP</span>}{q.combo > 1 && <span className="combo">{q.combo} in a row</span>}{q.news.map((t) => <span key={t} className="combo">{t}</span>)}
          <button type="button" className="key" id="onward" ref={next} onClick={onward}>{r.at + 1 < r.qs.length ? 'Next question' : 'See your result'}</button>
        </div>
      ) : (
        <>
          <p className="fine">{q.marks > 2 ? 'Write your answer on paper, as in the exam. Then mark it yourself.' : 'Say your answer, then mark it yourself.'}</p>
          <div className="row">
            <button type="button" className="key" onClick={() => settle('right')}>Full marks</button>
            {q.marks > 1 && <button type="button" className="key alt" onClick={() => settle('half')}>Half marks</button>}
            <button type="button" className="key alt" onClick={() => settle('wrong')}>Missed it</button>
          </div>
        </>
      )}
    </div>
  );
}

function Result({ r }) {
  const nvidia = settings.use(onNvidia), title = useRef(null);
  useLayoutEffect(() => { document.getElementById('arena').scrollTop = 0; title.current.focus({ preventScroll: true }); }, []);
  const got = r.qs.reduce((n, q) => n + q.marks * PARTS[q.result], 0), of = r.qs.reduce((n, q) => n + q.marks, 0);
  const missed = r.qs.filter((q) => q.result !== 'right');
  const review = () => {
    leave();
    ask(`I just answered a round of VTU exam questions and did not get full marks on these. For each, list the points that earn the marks. Keep it short.\n\n${missed.map((q, i) => `${i + 1}. ${q.text} (${plural(q.marks, 'mark')})`).join('\n')}`, { title: `What I missed: ${r.name}`, module: r.module, place: r.id });
  };
  return (
    <div className="result">
      <h3 ref={title} tabIndex={-1}>{tidy(got)} of {of} marks</h3>
      <p>{Math.round((r.qs.reduce((n, q) => n + PARTS[q.result], 0) / r.qs.length) * 100)}% of the lights are back on. {r.qs.filter((q) => q.seconds <= examTime(q.marks)).length} of {r.qs.length} inside the exam time. {r.xp} XP earned.</p>
      {r.news.length > 0 && <p className="row">{r.news.map((t) => <span key={t} className="combo">{t}</span>)}</p>}
      <ul>{r.qs.map((q, i) => <li key={i} className={q.result}><Icon name={q.result === 'right' ? 'done' : 'close'} /><span>{clip(q.text, 110)}</span><small>{tidy(q.marks * PARTS[q.result])}</small></li>)}</ul>
      <div className="row">
        {missed.length > 0 && <button type="button" className="key" onClick={review}><Icon name="chat" />Go over what I missed</button>}
        <button type="button" className={`key ${missed.length ? 'alt' : ''}`} onClick={() => startRound(r.id, r.module)}><Icon name="bolt" />Another blackout</button>
        <button type="button" className="key alt" onClick={leave}>Back to the city</button>
      </div>
      {missed.length > 0 && nvidia && <p>Chat goes to NVIDIA, so these questions will be sent there.</p>}
    </div>
  );
}
