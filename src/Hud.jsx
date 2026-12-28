import React from 'react';
import { level, levelStart, streak, dayOf } from './game.js';
import { game, view } from './state.js';
import { vault, listOf, semOf } from './vault.js';
import { starSum, starMax } from './stars.js';
import { go, open } from './travel.js';
import { openSettings } from './Settings.jsx';
import { plural } from './lib.js';
import { Icon } from './Icon.jsx';

export default function Hud() {
  const g = game.use(), { semesters } = vault.use(), { id, page } = view.use();
  const n = level(g.xp), from = levelStart(n), to = levelStart(n + 1), days = streak(g.days), sem = semOf(id);
  const week = Array.from({ length: 14 }, (_, i) => dayOf(Date.now() - (13 - i) * 86400000));
  const top = Math.max(60, ...week.map((d) => g.days[d] || 0));
  return (
    <>
      <header id="hud">
        <p className="brand"><img src="/logo.svg" alt="" width="38" height="38" /><span>VTU CSE Vault</span></p>
        <div className="fingers" role="group" aria-label="Choose a semester">
          {semesters.map((s) => <button key={s.semester} type="button" data-board={s.semester} aria-label={`Semester ${s.semester}`} aria-pressed={page !== 'files' && s.semester === sem} onClick={() => open(s.semester)}>{s.semester}</button>)}
        </div>
        <button type="button" id="streak" className={`chip ${dayOf() in g.days ? '' : 'cold'}`} popovertarget="me" aria-label={`Streak: ${plural(days, 'day')}. Show my progress`}><Icon name="flame" /><b>{days}</b></button>
        <button type="button" id="level" className="chip" popovertarget="me" style={{ '--p': (g.xp - from) / (to - from) }} aria-label={`Level ${n}, ${g.xp} XP. Show my progress and settings`}><b>Level {n}</b><i aria-hidden="true" /></button>
        <button type="button" id="files" className="chip" aria-label="Papers and notes" title="Papers and notes" aria-pressed={page === 'files'} onClick={() => go({ id, page: 'files' })}><Icon name="pdf" /><span>Papers and notes</span></button>
      </header>
      <div id="me" popover="auto" role="dialog" aria-label="My progress">
        <h2>Level {n}</h2>
        <p className="fine">{g.xp} XP. {to - g.xp} more to level {n + 1}.</p>
        <div className="chart" role="img" aria-label={`XP over the last 14 days, ${g.days[dayOf()] || 0} today`}>
          {week.map((d) => <i key={d} title={`${d}: ${g.days[d] || 0} XP`} className={d in g.days ? 'on' : ''} style={{ '--v': (g.days[d] || 0) / top }} />)}
        </div>
        <p className="fine">XP over the last 14 days</p>
        <ul className="totals">
          <li><Icon name="lamp" />{starSum(listOf(sem))} of {starMax(listOf(sem))} lights on in semester {sem}</li>
          <li><Icon name="flame" />{days ? `${plural(days, 'day')} in a row` : 'Study today to start a streak'}</li>
        </ul>
        <button type="button" className="key alt" onClick={() => { document.getElementById('me').hidePopover(); openSettings(); }}><Icon name="gear" />Settings</button>
      </div>
    </>
  );
}
