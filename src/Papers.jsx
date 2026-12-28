import React, { useState } from 'react';
import { settings, view } from './state.js';
import { vault, find, semOf, nameOf, hasPapers, reading, upload, saveNote, download, removeFile, stopScan, loadFiles, followScans } from './vault.js';
import { go } from './travel.js';
import { look } from './look.js';
import { plural } from './lib.js';
import { Icon, Remove } from './Icon.jsx';

const KINDS = { question_paper: 'Question paper', textbook: 'Textbook', notes: 'Notes', syllabus: 'Syllabus', other: 'Other file' };
const ORDER = Object.keys(KINDS);
const kindOf = (d) => (d.paperType === 'model' ? 'VTU model paper' : KINDS[d.docType] || KINDS.other);
const about = (d) => [kindOf(d), d.session?.label, d.modules?.length > 0 && (d.modules.length === 1 ? `module ${d.modules[0]}` : `modules ${d.modules.join(', ')}`)].filter(Boolean).join(', ');
const filed = (d) => `${d.filename}: ${d.semester ? `semester ${d.semester}, ` : ''}${d.subjectCode && d.subjectCode !== 'ALL' ? `${d.subjectCode}, ` : ''}${about(d).toLowerCase()}`;

export default function Papers() {
  const v = vault.use(), cloud = settings.use((s) => s.cloudOcrUrl.trim());
  const [adding, setAdding] = useState(''); // which panel is open: 'files', 'note' or 'get'
  const [where, setWhere] = useState({ semester: '', subjectCode: '' });
  const [work, setWork] = useState(''); // what is being done right now
  const [news, setNews] = useState({ good: [], bad: [] });
  const missing = v.sources.filter((p) => !p.have);

  /** Runs one step for each item. Text is ready at once, scanned PDFs join the reading queue. */
  async function each(items, name, step) {
    const good = [], bad = [];
    let scans = 0;
    setNews({ good: [], bad: [] });
    for (const [i, x] of items.entries()) {
      setWork(`${name(x)}${items.length > 1 ? `, ${i + 1} of ${items.length}` : ''}`);
      try { const r = await step(x); if (r.ocr) scans++; else good.push(`Added ${filed(r.document)}`); } catch (e) { bad.push(`${x.name || x.session || 'Note'}: ${e.message}`); }
    }
    if (scans) good.push(`${plural(scans, 'scanned PDF')} will be read one after another in the background. You can keep using the app.`);
    setWork(''); setNews({ good, bad });
    if (scans) followScans();
    await loadFiles();
    return !bad.length;
  }
  const addFiles = (e) => { const list = [...e.target.files]; e.target.value = ''; if (list.length) each(list, (f) => `Reading ${f.name}`, (f) => upload(f, where)); };
  const addNote = async (e) => {
    e.preventDefault();
    const form = e.currentTarget, { title, text } = Object.fromEntries(new FormData(form));
    if (text.trim() && await each([{ name: title || 'Note' }], () => 'Saving the note', () => saveNote(title, text, where))) form.reset();
  };
  const get = (list) => each(list, (p) => `Downloading ${p.code} ${p.session}`, download);

  // Filed by semester, then subject, then question papers before textbooks and notes
  const docs = [...v.docs].sort((a, b) => (a.semester ?? 99) - (b.semester ?? 99) || String(a.subjectCode || 'ALL').localeCompare(String(b.subjectCode || 'ALL')) || ORDER.indexOf(a.docType) - ORDER.indexOf(b.docType) || (a.session?.order || 0) - (b.session?.order || 0) || a.filename.localeCompare(b.filename));
  const groups = Object.entries(Object.groupBy(docs, (d) => `${d.semester || ''}|${d.subjectCode || 'ALL'}`));
  const tab = (id, icon, name) => <button type="button" className={`key ${adding === id ? '' : 'alt'}`} aria-expanded={adding === id} onClick={() => setAdding(adding === id ? '' : id)}><Icon name={icon} />{name}</button>;
  const back = () => { const { id } = view.get(); go({ id: typeof id === 'number' || find(id) ? id : semOf(id) }); };

  return (
    <div className="page">
      <div className="title">
        <button type="button" className="chip round" aria-label="Back to the city" onClick={back}><Icon name="prev" /></button>
        <h1>Papers and notes</h1>
      </div>
      <p className="fine">{v.docs.length ? `${plural(v.docs.length, 'file')} in your Vault.` : 'Your Vault has no files yet.'} The tutor searches them, the syllabus and the built-in guides before it answers: {plural(v.chunks, 'passage')} in all.</p>
      <div className="row">{tab('files', 'upload', 'Add files')}{tab('note', 'pen', 'Paste a note')}{missing.length > 0 && tab('get', 'download', `Get ${plural(missing.length, 'missing paper')}`)}</div>

      {(adding === 'files' || adding === 'note') && (
        <section className="panel" aria-label={adding === 'files' ? 'Add files' : 'Paste a note'}>
          {adding === 'files' ? (
            <>
              <label className="drop"><Icon name="upload" /><b>{work || 'Choose files, or drop them here'}</b><span className="fine">PDF, text or Markdown, up to 50 MB each</span><input type="file" accept=".pdf,.txt,.md" multiple disabled={!!work} onChange={addFiles} aria-label="Choose files" /></label>
              <p className="fine">Files are read on this Mac. {cloud ? `Scanned pages are sent to ${cloud}, because cloud OCR is on in settings.` : !v.lm.connected ? 'Scanned PDFs also need LM Studio with a model that can read images.' : 'Scanned PDFs are read by your image model in LM Studio.'}</p>
            </>
          ) : (
            <form onSubmit={addNote} className="stack">
              <label className="ask">Name<input name="title" placeholder="BCS303 module 3 deadlocks" /></label>
              <label className="ask">Text<textarea name="text" rows={6} required placeholder="Lecture notes, formulas or past questions" /></label>
              <button className="key" disabled={!!work}>Save the note</button>
            </form>
          )}
          <details>
            <summary>{where.subjectCode || where.semester ? `File under ${where.subjectCode ? nameOf(where.subjectCode) : `semester ${where.semester}`}` : 'Filed by itself. Choose a place instead'}</summary>
            <p className="fine">The subject, semester, session and modules are read from the file. Choose here only if it has no course code.</p>
            <div className="row">
              <label className="ask">Semester<select value={where.semester} onChange={(e) => setWhere({ semester: e.target.value, subjectCode: '' })}><option value="">Find it in the file</option>{v.semesters.map((s) => <option key={s.semester} value={s.semester}>Semester {s.semester}</option>)}</select></label>
              <label className="ask">Subject<select value={where.subjectCode} onChange={(e) => setWhere(e.target.value ? { subjectCode: e.target.value, semester: String(semOf(e.target.value)) } : { semester: '', subjectCode: '' })}><option value="">Find it in the file</option>{v.semesters.filter((s) => !where.semester || +where.semester === s.semester).flatMap((s) => s.subjects).map((s) => <option key={s.code} value={s.code}>{s.code}, {s.title}</option>)}</select></label>
            </div>
          </details>
        </section>
      )}
      {adding === 'get' && missing.length > 0 && (
        <section className="panel" aria-label="Missing papers">
          <p className="fine">These papers are on VTU's site, vtucircle or Google Drive. Pressing a button downloads them to this Mac.</p>
          <ul className="missing">
            {Object.entries(Object.groupBy(missing, (p) => p.code)).map(([code, list]) => (
              <li key={code}><span><b>{nameOf(code)}</b><small>{code}: {list.map((p) => p.session).join(', ')}</small></span><button type="button" className="key alt small" disabled={!!work} onClick={() => get(list)}><Icon name="download" />Download {list.length}</button></li>
            ))}
          </ul>
        </section>
      )}

      <div role="status">
        {work && adding !== 'files' && <p className="wait">{work}</p>}
        {news.good.length > 0 && <ul className="told">{news.good.map((t) => <li key={t}>{t}</li>)}</ul>}
      </div>
      {news.bad.length > 0 && <div className="problem" role="alert">{news.bad.map((t) => <p key={t}>{t}</p>)}</div>}
      {v.jobs.length > 0 && <Scans jobs={v.jobs} />}

      {groups.map(([key, list]) => {
        const [sem, code] = key.split('|'), known = code !== 'ALL';
        return (
          <section key={key}>
            <h2 className="filed">{known && <span className="sign" style={{ '--h': look(code)[1] }}>{look(code)[0]}</span>}<span>{known ? nameOf(code) === code ? list[0].subjectTitle || code : nameOf(code) : list[0].subjectTitle || 'General'}<small>{sem ? `Semester ${sem}` : 'No semester'}{known && `, ${code}`}, {plural(list.length, 'file')}</small></span>{hasPapers(code) && <button type="button" className="key alt small" onClick={() => go({ id: code, page: 'predict' })}><Icon name="target" />Exam predictor</button>}</h2>
            <ul className="files">
              {list.map((d) => (
                <li key={d.id}><strong>{d.filename}</strong><small>{about(d)}</small><small>{plural(d.chunkCount, 'passage')}, {Math.max(1, Math.round(d.charCount / 1024))} KB of text{d.autoDetected?.subject === 'content' && ', subject found in the text'}</small><Remove label={`Delete ${d.filename}`} question="Delete this file?" onRemove={() => removeFile(d.id).catch((e) => setNews({ good: [], bad: [`${d.filename}: ${e.message}`] }))} /></li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Scans({ jobs }) {
  const waiting = jobs.filter((j) => j.status === 'queued');
  const how = (j) => ({
    queued: `Waiting, number ${waiting.indexOf(j) + 1} in the queue`,
    running: `Reading page ${Math.min(j.done + 1, j.total || 1)} of ${j.total || '…'} with ${j.model}${j.skipped ? `, ${j.skipped} skipped` : ''}`,
    done: `Read. ${plural(j.chunkCount || 0, 'passage')} added${j.skipped ? `, ${plural(j.skipped, 'page')} could not be read` : ''}`,
    cancelled: j.chunkCount ? `Stopped. The ${plural(j.done, 'page')} read so far ${j.done === 1 ? 'was' : 'were'} kept` : 'Stopped before any page was read',
    failed: j.error,
  }[j.status]);
  return (
    <section>
      <h2>Scanned PDFs</h2>
      <ul className="files">
        {jobs.map((j) => (
          <li key={j.id} className={j.status === 'failed' ? 'failed' : ''}><strong>{j.filename}</strong><small>{how(j)}</small>{j.status === 'running' && <progress max={j.total || 1} value={j.total ? j.done : 0} aria-label={`Pages read of ${j.filename}`} />}{reading(j) && <button type="button" className="link" onClick={() => stopScan(j.id)}>Cancel</button>}</li>
        ))}
      </ul>
    </section>
  );
}
