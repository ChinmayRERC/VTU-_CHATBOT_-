import React, { useEffect } from 'react';
import { LESSON_XP } from './game.js';
import { game, view, setDesk, say } from './state.js';
import { vault, find, listOf, semOf, short, hasPapers, questionsFor, askedIn } from './vault.js';
import { maxOf, fullsOn, starsOf, starSum, starMax } from './stars.js';
import { ask, chats, latest } from './chats.js';
import { go, open, pick } from './travel.js';
import { startRound } from './Round.jsx';
import { plural } from './lib.js';
import { Icon } from './Icon.jsx';

export function SubjectStart({ code }) {
  game.use(); vault.use();
  const talks = chats.use(() => !!latest(code));
  const s = find(code), papers = hasPapers(code), sem = semOf(code);
  return (
    <>
      <button type="button" className="chip back" aria-label={`Back to semester ${sem}`} onClick={() => open(sem)}><Icon name="prev" />Semester {sem}</button>
      <h1>{short(s)}</h1>
      <p className="fine">{code}, {plural(s.credits, 'credit')}, {s.cieMarks} internal and {s.seeMarks} exam marks. {starSum([s])} of {plural(starMax([s]), 'light')} on. {papers ? '' : 'The Vault has no past papers for it yet.'}</p>
      <div className="row tools">
        {(papers || s.sampleQuestions?.length > 0) && <button type="button" className="key small" onClick={() => startRound(code)}><Icon name="bolt" />Start a blackout</button>}
        {papers && <button type="button" className="key alt small" onClick={() => go({ id: code, page: 'predict' })}><Icon name="target" />Exam predictor</button>}
        {talks && <button type="button" className="key alt small" onClick={() => setDesk({ open: true, id: latest(code).id })}><Icon name="chat" />Open your chat</button>}
      </div>
    </>
  );
}

export function SubjectExtra({ code }) {
  const s = find(code), list = listOf(semOf(code)), to = list[list.indexOf(s) + 1];
  return (
    <>
      {s.sampleQuestions?.length > 0 && (
        <details>
          <summary>{plural(s.sampleQuestions.length, 'sample exam question')}</summary>
          {s.sampleQuestions.map((q) => <button key={q} type="button" className="pastq" onClick={() => ask(q)}>{q}</button>)}
        </details>
      )}
      {to && <p className="fine">Next tower: <button type="button" className="link" onClick={() => open(to.code)}>{short(to)}</button></p>}
    </>
  );
}

/** The card for the chosen module, beside the tower, or over the bottom of a narrow screen */
export function Mission() {
  game.use();
  const { id, page, pick: i } = view.use(), past = vault.use((v) => v.past[id]);
  const s = page === 'map' && i !== null && find(id), papers = s && hasPapers(id);
  useEffect(() => { if (papers && !past) questionsFor(s).catch((e) => say(e.message)); }, [papers, past, id]);
  if (!s) return null;
  const m = s.modules[i], stars = starsOf(s, m.number), most = maxOf(s), about = `module ${m.number}, ${m.title}`, left = 3 - fullsOn(s, m.number);
  const qs = (past || []).filter((q) => q.module === m.number);
  return (
    <section id="mission" aria-label="Chosen module" key={i}>
      <div className="head">
        <h2>{m.title}</h2>
        <button type="button" className="chip round" aria-label="Close" onClick={() => pick(i)}><Icon name="close" /></button>
      </div>
      <div className="glowing"><span className="lamps" role="img" aria-label={`${stars} of ${plural(most, 'light')} on`}>{Array.from({ length: most }, (_, k) => <i key={k} className={k < stars ? 'on' : ''} />)}</span><p className="fine">{most === 1 ? (stars ? 'Learned. Read it again before the exam.' : 'Finish the lesson to switch on its light.') : ['Finish the lesson to switch on the first light.', 'Get full marks on a past question for the second light.', `Get full marks ${left} more time${left === 1 ? '' : 's'} to light the whole floor.`, 'Fully lit. Practise it now and then to keep it sharp.'][stars]}</p></div>
      <div className="row">
        <button type="button" className={`key ${stars ? 'alt' : ''}`} onClick={() => ask(`Teach me ${about}, for my VTU exam. Cover the points that earn marks.`, { title: `Lesson ${m.number}: ${m.title}`, module: m.number, lesson: true })}>
          <Icon name="book" />{stars ? 'Learn it again' : 'Learn it'}{!stars && <small>+{LESSON_XP} XP</small>}
        </button>
        {qs.length > 0 && <button type="button" className={`key ${stars ? '' : 'alt'}`} onClick={() => startRound(id, m.number)}><Icon name="play" />Practise it</button>}
      </div>
      <details>
        <summary>{plural(m.topics.length, 'topic')}</summary>
        {m.topics.map((t) => <button key={t} type="button" className="pastq" onClick={() => ask(`Explain this topic from ${about}, for my VTU exam:\n\n${t}`, { title: t, module: m.number })}>{t}</button>)}
      </details>
      {qs.length > 0 && (
        <details>
          <summary>{plural(qs.length, 'past exam question')}</summary>
          {qs.map((q) => <button key={q.text} type="button" className="pastq" onClick={() => ask(`Answer this VTU exam question for ${plural(q.marks, 'mark')}:\n\n${q.text}`, { title: q.text, module: m.number })}>{q.text}<small>{plural(q.marks, 'mark')}, {askedIn(q)}</small></button>)}
        </details>
      )}
    </section>
  );
}
