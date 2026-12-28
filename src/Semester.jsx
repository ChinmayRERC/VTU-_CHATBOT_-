import React, { useState } from 'react';
import { GOAL_XP, dayOf, goals } from './game.js';
import { game, settings, setDesk } from './state.js';
import { vault, listOf, short, elective, hasPapers, trouble, loadStatus } from './vault.js';
import { starSum, nextUp } from './stars.js';
import { ask, chats } from './chats.js';
import { open } from './travel.js';
import { startRound } from './Round.jsx';
import { look } from './look.js';
import { plural } from './lib.js';
import { Icon } from './Icon.jsx';

export function SemesterStart({ sem }) {
  game.use();
  const v = vault.use(), s = settings.use(), talks = chats.use((list) => list.some((c) => c.messages.length));
  const list = listOf(sem), up = nextUp(sem);
  const choices = list.filter(elective).length, why = trouble(v, s);
  if (!up) return null;
  return (
    <>
      <h1 className="big">Semester {sem}</h1>
      <button type="button" className="key go" onClick={() => open(up.s.code, up.i)}>
        <Icon name="play" /><span><small>{starSum([up.s]) ? 'Carry on with' : 'Start with'} {short(up.s)}</small>{up.s.modules[up.i].title}</span>
      </button>
      {list.some((x) => x.sampleQuestions?.length || hasPapers(x.code)) && <button type="button" className="key alt" onClick={() => startRound(sem)}><Icon name="bolt" /><span>Start a blackout<small>Five past questions bring the lights back</small></span></button>}
      {why && <p className="fine">{why} <button type="button" className="link" onClick={loadStatus}>Check again</button></p>}
      <p className="fine">
        {choices > 1 && `The outlined towers are electives. Take one of the ${choices}. `}
        <button type="button" className="link" onClick={() => ask(`Make a weekly study plan for my VTU semester ${sem} exams.`, { title: 'My weekly study plan' })}>Plan my week</button>{', '}
        <button type="button" className="link" onClick={() => ask('How should I write a 10-mark answer in a VTU semester exam to get full marks?', { title: 'How to score full marks' })}>see how to score</button>
        {talks && <> or <button type="button" className="link" onClick={() => setDesk({ open: true })}>open your chats</button></>}.
      </p>
    </>
  );
}

export function SemesterExtra() {
  const today = game.use((g) => g.today), semesters = vault.use((v) => v.semesters);
  const [search, setSearch] = useState('');
  return (
    <>
      <div className="find" role="search">
        <Icon name="search" />
        <input type="search" aria-label="Find a subject, module or topic" placeholder="Find a subject, module or topic" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setSearch('')} />
      </div>
      {search.trim().length > 1 ? <Found words={search} semesters={semesters} /> : <Goals today={today} />}
    </>
  );
}

function Goals({ today }) {
  const t = today?.day === dayOf() ? today : { done: [] };
  return (
    <section className="goals" aria-labelledby="today">
      <h2 id="today">Today</h2>
      <ul>
        {goals().map((goal) => {
          const n = t.done.includes(goal.key) ? goal.goal : Math.min(t[goal.key] || 0, goal.goal);
          return (
            <li key={goal.key} className={n >= goal.goal ? 'done' : ''}>
              <span>{goal.text}</span><i className="cells" aria-hidden="true">{Array.from({ length: goal.goal }, (_, k) => <b key={k} className={k < n ? 'on' : ''} />)}</i><small>{n >= goal.goal ? `Done, +${GOAL_XP} XP` : goal.goal > 1 ? `${n} of ${goal.goal}` : `+${GOAL_XP} XP`}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const MOST = 30;
/** Every word must be there. Subjects come first, then modules, then topics. */
function Found({ words, semesters }) {
  const need = words.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (text) => need.every((w) => text.toLowerCase().includes(w));
  const hits = [[], [], []];
  for (const { semester, subjects } of semesters) {
    for (const s of subjects) {
      const where = `${s.code}, semester ${semester}`;
      if (has(`${s.code} ${s.title}`)) hits[0].push({ s, title: short(s), where });
      s.modules.forEach((m, i) => {
        if (has(m.title)) hits[1].push({ s, i, title: m.title, where: `Module ${m.number} of ${short(s)}, semester ${semester}` });
        for (const t of m.topics) if (has(t)) hits[2].push({ s, i, title: t, where: `${m.title}, module ${m.number} of ${short(s)}` });
      });
    }
  }
  const all = hits.flat();
  return (
    <section aria-label="Search results">
      <p className="fine" role="status">{all.length ? `${plural(all.length, 'match').replace('matchs', 'matches')}${all.length > MOST ? `, the first ${MOST} are shown` : ''}` : `Nothing in the syllabus matches "${words.trim()}". Try one shorter word.`}</p>
      <ul className="hits">
        {all.slice(0, MOST).map((h, n) => {
          const [sign, hue] = look(h.s.code);
          return <li key={n}><button type="button" onClick={() => open(h.s.code, h.i)}><span className="sign" style={{ '--h': hue }}>{sign}</span><span><b>{h.title}</b><small>{h.where}</small></span></button></li>;
        })}
      </ul>
    </section>
  );
}
