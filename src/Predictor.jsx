import React, { useEffect, useState } from 'react';
import { settings, setSetting } from './state.js';
import { vault, find, nameOf, loadFiles } from './vault.js';
import { ask } from './chats.js';
import { go } from './travel.js';
import { api, plural } from './lib.js';
import { writeSaved } from './store.js';
import { Icon } from './Icon.jsx';
import MermaidDiagram from './Mermaid.jsx';

const TIERS = [
  ['must', 'Must prepare', 'Asked in 3 or more exams, or in 2 exams and the VTU model paper'],
  ['repeated', 'Repeated', 'Asked in 2 papers'],
  ['likely', 'From the VTU model paper', 'In the official model paper, not yet in an exam'],
  ['once', 'Asked once', 'Seen in a single exam'],
];
const IA_PLANS = [
  ['1-2|3-5', 'Test 1: modules 1 and 2. Test 2: 3 to 5'],
  ['1-2|3-4|5', 'Test 1: modules 1 and 2. Test 2: 3 and 4. Test 3: 5'],
  ['1-2|3-4|3-5', 'Test 1: modules 1 and 2. Test 2: 3 and 4. Test 3: 3 to 5'],
  ['1-2.5|2.5-5', 'Test 1: modules 1 to half of 3. Test 2: the rest'],
];
const VIEWS = [['tiers', 'Important questions'], ['modules', 'Module-wise'], ['external', 'External paper'], ['internal', 'Internal tests'], ['due', 'Not asked yet'], ['diagrams', 'Diagrams'], ['papers', 'All papers']];

const counted = (r) => `${plural(r.examCount, 'exam')}${r.modelCount ? ` and ${plural(r.modelCount, 'model paper')}` : ''}`;
const answer = (code, r, how = '') => ask(`Answer this VTU ${code} exam question the way a ${r.marks || 10}-mark answer should be written${how}:\n\n${r.text}`, { title: r.text, module: r.module || undefined, place: code });

/** The question exactly as printed: page images of the stored paper PDFs */
const Printed = ({ images }) => images?.length > 0 && (
  <div className="sheets">
    {images.slice(0, 4).map((im) => <figure key={`${im.docId}-${im.page}`}><a href={`/api/documents/${im.docId}/page/${im.page}`} target="_blank" rel="noreferrer"><img src={`/api/documents/${im.docId}/page/${im.page}`} alt={`${im.label}, page ${im.page}`} loading="lazy" /></a><figcaption>{im.label}, page {im.page}</figcaption></figure>)}
  </div>
);
const Drawing = ({ d }) => <figure className="drawn"><figcaption><b>{d.title}</b> Module {d.module}. Follows {d.source}.</figcaption><MermaidDiagram code={d.mermaid} /><p className="fine">{d.notes}</p></figure>;

/** Its content is made only once it is opened, because a subject can have a hundred questions */
function Fold({ name, children }) {
  const [open, setOpen] = useState(false);
  return <details onToggle={(e) => setOpen(e.currentTarget.open)}><summary>{name}</summary>{open && children()}</details>;
}

function Asked({ r, code, library }) {
  const diagram = r.diagramId && library?.find((d) => d.id === r.diagramId);
  return (
    <li className="asked">
      <p className="stem">{r.text}</p>
      <p className="meta"><b>{counted(r)}</b>{r.module && <span>Module {r.module}</span>}{r.marks > 1 && <span>{r.marks} marks</span>}{r.level && <span>Level {r.level}</span>}</p>
      <button type="button" className="key alt small" onClick={() => answer(code, r, ', with headings and a diagram description if needed')}><Icon name="chat" />Answer it</button>
      <Fold name="Where it was asked">{() => <><p className="fine">{r.seenIn.join(', ')}</p>{r.variants.length > 1 && <ul className="plainlist">{r.variants.map((v) => <li key={v}>{v}</li>)}</ul>}</>}</Fold>
      {r.images?.length > 0 && <Fold name={r.figure ? 'See its figure, as printed' : 'As printed'}>{() => <Printed images={r.images} />}</Fold>}
      {diagram && <Fold name="Diagram to draw">{() => <Drawing d={diagram} />}</Fold>}
    </li>
  );
}
const Questions = ({ items, code, library }) => (items?.length ? <ul className="questions">{items.map((r, i) => <Asked key={i + r.text} r={r} code={code} library={library} />)}</ul> : <p className="fine">Nothing here yet.</p>);

/** One module's pair of choice questions, laid out like the real VTU paper */
function PaperModule({ m, code }) {
  const half = (h) => (
    <div className="option">
      <b>Question {h.q}</b>
      {h.parts.length ? h.parts.map((p, i) => <div key={i} className="part"><span>{'ab'[i]}.</span><p>{p.text}<small>10 marks, {counted(p)}</small></p><button type="button" className="tool" aria-label={`Answer question ${h.q}${'ab'[i]}`} title="Answer it" onClick={() => answer(code, { ...p, marks: 10 })}><Icon name="chat" /></button></div>) : <p className="fine">No past questions for this module yet.</p>}
    </div>
  );
  return <section className="panel"><h3>Module {m.module}</h3>{half(m.first)}<p className="or">or</p>{half(m.second)}</section>;
}

export default function Predictor({ code }) {
  const { sources, docs } = vault.use(), ia = settings.use((s) => s.iaPlan);
  const [kind, setKind] = useState('tiers');
  const [guide, setGuide] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { writeSaved('vtu_predict_subject', code); }, [code]);
  useEffect(() => { // again when the files change
    let mine = true;
    setError('');
    api(`/api/predict/${encodeURIComponent(code)}?ia=${encodeURIComponent(ia)}`).then((g) => mine && setGuide(g), (e) => mine && setError(e.message));
    return () => { mine = false; };
  }, [code, ia, docs]);
  const missing = sources.filter((p) => p.code === code && !p.have), views = VIEWS.filter(([k]) => !guide?.mcq || k !== 'diagrams');
  const back = () => go(find(code) ? { id: code } : { id: code, page: 'files' });
  return (
    <div className="page">
      <div className="title">
        <button type="button" className="chip round" aria-label="Back" onClick={back}><Icon name="prev" /></button>
        <h1>Exam predictor</h1>
      </div>
      <p className="fine">{nameOf(code)}, {code}. {guide?.papers.length ? `Based on ${plural(guide.papers.length, 'paper')}: ${guide.papers.map((p) => (p.kind === 'model' ? `VTU model (${p.label})` : p.label)).join(', ')}.` : ''}</p>
      {error && <div className="problem"><p>{error}</p><button type="button" className="key small" onClick={loadFiles}><Icon name="again" />Try again</button></div>}
      {missing.length > 0 && <p className="fine">{plural(missing.length, 'more paper')} can be downloaded for this subject. <button type="button" className="link" onClick={() => go({ id: code, page: 'files' })}>Go to Papers and notes</button></p>}
      {!guide && !error && <p className="wait">Reading the papers</p>}
      {guide && (
        <>
          {guide.warnings.map((w) => <p key={w} className="hint">{w}</p>)}
          <div className="tabs" role="group" aria-label="Choose a view">{views.map(([k, name]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{name}</button>)}</div>
          <View kind={kind} guide={guide} code={code} ia={ia} />
          {guide.pattern && <Pattern p={guide.pattern} />}
          {guide.mcq && <p className="fine foot">This is a 1-credit subject with 50 one-mark questions in a 1-hour paper. The paper does not number questions by module, so each one is placed in the module whose topics it matches.</p>}
          <p className="fine foot">Predictions count repeats in past papers. VTU can always ask something new, so study whole modules and use this to choose what to revise first.</p>
        </>
      )}
    </div>
  );
}

function Pattern({ p }) {
  const facts = [['Exam papers', p.examPapers], ['Questions that repeat', `${p.repeatShare}%`], ['Split into a and b', `${p.twoPartShare}%`], ['Split into a, b and c', `${p.threePartShare}%`], ['Ask for a diagram', `${p.diagramShare}%`], ['Problems and programs', `${p.problemShare}%`]];
  return (
    <section>
      <h2>How this paper is set</h2>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="fine">Bloom's levels asked: {Object.entries(p.levels).map(([k, v]) => `${k} ${v}%`).join(', ')}. Every paper has 10 questions of 20 marks, 2 from each module. Answer one from each module.</p>
    </section>
  );
}

function View({ kind, guide, code, ia }) {
  const lib = guide.diagramLibrary;
  if (kind === 'tiers') return TIERS.map(([k, name, help]) => <section key={k}><h2>{name}</h2><p className="fine">{help}. {plural(guide.tiers[k].length, 'question')}.</p><Questions items={guide.tiers[k]} code={code} library={lib} /></section>);
  if (kind === 'modules') {
    return (
      <>
        {guide.byModule.map((m) => <section key={m.module}><h2>Module {m.module}</h2><Questions items={m.questions.slice(0, guide.mcq ? 15 : 10)} code={code} library={lib} /></section>)}
        {guide.unassigned?.length > 0 && <Fold name={`Not matched to a module (${guide.unassigned.length})`}>{() => <Questions items={guide.unassigned} code={code} />}</Fold>}
      </>
    );
  }
  if (kind === 'external') {
    return guide.mcq ? (
      <><p className="fine">The 10 most repeated questions of each module: 50 questions, like the real 1-hour paper.</p>{guide.mcqPaper.map((m) => <section key={m.module}><h2>Module {m.module}</h2><Questions items={m.questions} code={code} /></section>)}</>
    ) : (
      <><p className="fine">The most repeated questions of each module, arranged as a full semester exam: 100 marks, 3 hours. Answer one full question from each module.</p><div className="papersheet">{guide.external.map((m) => <PaperModule key={m.module} m={m} code={code} />)}</div></>
    );
  }
  if (kind === 'internal') {
    return (
      <>
        <label className="ask">How your college splits the modules<select value={ia} onChange={(e) => setSetting('iaPlan', e.target.value)}>{IA_PLANS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select></label>
        <p className="fine">Your college sets its internal papers, so these follow the style of the semester exam.</p>
        {guide.internal.map((t) => (
          <section key={t.name}>
            <h2>{t.name}, modules {t.modules.join(', ')}</h2>
            {t.paper && <div className="papersheet">{t.paper.map((m) => <PaperModule key={m.module} m={m} code={code} />)}</div>}
            <Fold name={`Top questions for ${t.name.toLowerCase()} (${t.top.length})`}>{() => <Questions items={t.top} code={code} library={lib} />}</Fold>
          </section>
        ))}
      </>
    );
  }
  if (kind === 'due') return <section><p className="fine">Topics from the official syllabus that no stored paper has asked yet. VTU has to cover the syllabus, so these are worth a revision.</p>{guide.due.length ? <ul className="plainlist">{guide.due.map((d) => <li key={d.topic}>{d.topic} <span className="fine">Module {d.syllabusModule}</span></li>)}</ul> : <p className="fine">Every topic has been asked, or the app has no syllabus for this subject.</p>}</section>;
  if (kind === 'papers') {
    return (
      <section>
        <p className="fine">Every question paper stored for {code}, oldest first. Papers are recognised from what is printed on them, so any file name works.</p>
        <ul className="files">{guide.papers.map((p) => <li key={p.filename + p.label}><strong>{p.session || p.label}</strong><small>{p.kind === 'model' ? 'VTU model paper' : p.mcq ? 'Multiple choice exam paper' : 'Exam paper'}, {plural(p.questions, 'question')}{p.modules?.length > 0 && `, modules ${p.modules.join(', ')}`}</small><small>{p.filename}</small>{p.duplicates?.length > 0 && <small>Also uploaded as {p.duplicates.join(', ')}</small>}</li>)}</ul>
      </section>
    );
  }
  const used = new Set(guide.diagramQuestions.map((r) => r.diagramId)), more = lib.filter((d) => !used.has(d.id));
  return (
    <section>
      <p className="fine">Questions that ask you to draw, or that print a figure you must read. The most repeated come first. Diagrams follow the figures in the prescribed VTU textbooks.</p>
      {!guide.diagramQuestions.length && <p className="fine">No diagram questions were found in the stored papers.</p>}
      <ul className="questions wide">
        {guide.diagramQuestions.map((r, i) => {
          const d = lib.find((x) => x.id === r.diagramId);
          return (
            <li key={i} className="asked">
              <p className="stem">{r.text}</p><p className="meta"><b>{counted(r)}</b>{r.module && <span>Module {r.module}</span>}</p>
              {d ? <Drawing d={d} /> : <button type="button" className="key alt small" onClick={() => ask(`Draw the diagram for this VTU ${code} exam question as a Mermaid diagram that follows the prescribed textbook figure, then explain each part briefly:\n\n${r.text}`, { title: `Diagram: ${r.text}`, module: r.module || undefined, place: code })}><Icon name="chat" />Ask the tutor to draw it</button>}
              {r.images?.length > 0 && <Fold name="As printed">{() => <Printed images={r.images} />}</Fold>}
            </li>
          );
        })}
      </ul>
      {more.length > 0 && <Fold name={`More diagrams to know (${more.length})`}>{() => <div className="questions wide">{more.map((d) => <div key={d.id} className="asked"><Drawing d={d} /></div>)}</div>}</Fold>}
    </section>
  );
}
