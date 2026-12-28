import React, { useEffect, useLayoutEffect } from 'react';
import { game, onNvidia, view } from './state.js';
import { vault, find, listOf, load, loadStatus, nameOf, semOf } from './vault.js';
import Hud from './Hud.jsx';
import CityView from './City.jsx';
import { SemesterStart, SemesterExtra } from './Semester.jsx';
import { SubjectStart, SubjectExtra, Mission } from './Subject.jsx';
import Lesson, { Dock } from './Lesson.jsx';
import Predictor from './Predictor.jsx';
import Papers from './Papers.jsx';
import Round from './Round.jsx';
import Settings from './Settings.jsx';

export default function App() {
  const { semesters, failed } = vault.use(), { id, page } = view.use();
  game.use();
  useEffect(() => {
    load().then(() => { const v = view.get(); if (vault.get().semesters.length && !find(v.id) && !listOf(v.id).length) view.set({ ...v, id: 5 }); });
    const again = () => { if (!document.hidden && vault.get().checked && !vault.get().lm.connected && !onNvidia()) loadStatus(); }; // LM Studio may have been started meanwhile
    document.addEventListener('visibilitychange', again);
    addEventListener('focus', again);
    return () => { document.removeEventListener('visibilitychange', again); removeEventListener('focus', again); };
  }, []);
  const ready = semesters.length > 0, map = page === 'map';
  useLayoutEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.board = semOf(id) || 5; // each semester is a circuit board of its own colour
    document.title = `${page === 'files' ? 'Papers and notes' : nameOf(id)}, VTU CSE Vault`;
  });
  const subject = typeof id === 'string' && find(id);
  return (
    <>
      <Hud />
      <main id="map" className={map ? 'board' : 'sheet'} tabIndex={-1}>
        {ready && (page === 'files' ? <Papers /> : page === 'predict' ? <Predictor key={id} code={id} /> : (subject || listOf(id).length > 0) && (
          <div className="world">
            <div className="start">{subject ? <SubjectStart key={id} code={id} /> : <SemesterStart key={id} sem={id} />}</div>
            <CityView sem={semOf(id)} focus={subject ? id : null} />
            <Mission />
            <div className="extra">{subject ? <SubjectExtra key={id} code={id} /> : <SemesterExtra key={id} />}</div>
          </div>
        ))}
        {!ready && failed && <div className="problem"><p>{failed}</p><button type="button" className="key small" onClick={load}>Try again</button></div>}
      </main>
      <Lesson />
      <Dock />
      <div id="toast" popover="manual" role="status" />
      <Settings />
      <Round />
    </>
  );
}
