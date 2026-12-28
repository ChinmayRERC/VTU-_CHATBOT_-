// The city on the screen: the canvas, plus a real button for every tower and floor, so the keyboard and screen readers can use it too.
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { City } from './city.js';
import { game, view } from './state.js';
import { vault, find, listOf, short, elective } from './vault.js';
import { STARS, maxOf, starsOf, starSum, doneOf, nextUp, openIn } from './stars.js';
import { open, pick } from './travel.js';
import { look } from './look.js';
import { calm } from './lib.js';

export const COLUMN = 440; // the text column of a wide window
export const towersOf = (sem, next = true) => {
  const up = next && nextUp(sem)?.s;
  return listOf(sem).map((s, i) => ({ id: s.code, sign: look(s.code)[0], hue: look(s.code)[1], shape: i * 3 + sem, credits: s.credits, most: maxOf(s), lit: s.modules.map((m) => starsOf(s, m.number) / maxOf(s)), ghost: elective(s) && !starSum([s]), next: s === up }));
};

export default function CityView({ sem, focus }) {
  game.use(); vault.use((v) => v.papers);
  const chosen = view.use((v) => v.pick);
  const host = useRef(null), canvas = useRef(null), city = useRef(null), fit = useRef(null);
  const list = listOf(sem), s = focus && find(focus);

  useLayoutEffect(() => {
    const c = city.current = new City(canvas.current, (spots, me) => {
      for (const { id, floor, x, y, show } of spots) {
        const n = host.current?.querySelector(floor === undefined ? `.tag[data-id="${CSS.escape(id)}"]` : `.floor[data-i="${floor}"]`);
        if (!n) continue;
        n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        n.style.opacity = Math.min(1, show).toFixed(2);
      }
      host.current?.style.setProperty('--cell', `${Math.round(Math.min(me.cell - 8, 210))}px`);
      host.current?.style.setProperty('--names', `${Math.round(Math.min(me.w - me.namesAt - 10, 330))}px`);
    });
    fit.current = () => {
      const pane = document.getElementById('map'), box = host.current;
      if (!box || !pane.clientWidth || !c.towers.length) return;
      const wide = pane.clientWidth >= 900 && pane.clientHeight >= 480, stay = c.towers.filter((t) => !t.leaving), f = stay.find((t) => t.id === c.focus);
      const w = box.clientWidth, h = wide ? pane.clientHeight : c.measure(w, stay.length, (f || { lit: { length: Math.max(...stay.map((t) => t.lit.length)) } }).lit.length, !!f);
      box.style.height = `${h}px`;
      c.resize(w, h, wide ? COLUMN : 0, wide);
    };
    const watch = new ResizeObserver(() => fit.current());
    watch.observe(document.getElementById('map')); watch.observe(host.current);
    return () => { watch.disconnect(); c.destroy(); };
  }, []);

  useLayoutEffect(() => {
    city.current.set({ towers: towersOf(sem), focus: focus || null, pick: chosen, numeral: String(sem) });
    fit.current();
  });
  useEffect(() => { // on a narrow screen the chosen floor moves up, above its card
    const c = city.current, pane = document.getElementById('map');
    if (focus && chosen !== null && !c.wide) pane.scrollTo({ top: host.current.offsetTop + c.ay.to - chosen * c.row - pane.clientHeight * 0.24, behavior: calm() ? 'auto' : 'smooth' });
  }, [focus, chosen]);

  // Drag to spin the board. A press without a drag opens the tower or floor under it.
  const grip = useRef(null);
  const spot = (e) => { const r = canvas.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e) => { if (e.button) return; grip.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, last: e.clientX, speed: 0, moved: false }; };
  const move = (e) => {
    const g = grip.current, c = city.current;
    if (!g) {
      const hit = c.at(...spot(e));
      canvas.current.style.cursor = hit && (hit.floor !== null || !focus) ? 'pointer' : 'grab';
      c.point(hit?.id ?? null);
      if (e.pointerType === 'mouse') c.lean(e.clientX / innerWidth - 0.5);
      return;
    }
    if (!g.moved && Math.abs(e.clientX - g.x) > 6) { g.moved = true; canvas.current.setPointerCapture(e.pointerId); canvas.current.style.cursor = 'grabbing'; }
    if (!g.moved) return;
    g.speed = (e.clientX - g.last) / Math.max(1, e.timeStamp - g.at) * 1000; g.last = e.clientX; g.at = e.timeStamp;
    c.drag(e.clientX - g.x);
  };
  const up = (e) => {
    const g = grip.current, c = city.current;
    grip.current = null;
    if (!g) return;
    if (g.moved) { c.drop(e.timeStamp - g.at > 80 ? 0 : g.speed); return; }
    const hit = e.type === 'pointerup' && c.at(...spot(e));
    if (!hit) return;
    if (focus) { if (hit.floor !== null) pick(hit.floor); } else open(hit.id);
  };

  return (
    <div className={`city ${focus ? 'inside' : ''}`} ref={host}>
      <canvas ref={canvas} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => city.current.point(null)} />
      {!focus && list.map((x) => (
        <button key={x.code} type="button" className="tag" data-id={x.code} data-now={x === nextUp(sem)?.s || undefined} onClick={() => open(x.code)} onFocus={() => city.current.point(x.code)} onBlur={() => city.current.point(null)}>
          <span><b>{short(x)}</b><small>{!elective(x) ? doneOf(x) : starSum([x]) ? `${doneOf(x)}, elective` : 'elective'}</small></span>
        </button>
      ))}
      {s && s.modules.map((m, i) => {
        const n = starsOf(s, m.number);
        return (
          <button key={m.number} type="button" className="floor" data-i={i} data-now={i === openIn(s) || undefined} aria-pressed={chosen === i} onClick={() => pick(i)}>
            <span className="number">{m.number}</span><span><b>{m.title}</b><small>{STARS[n]}</small></span>
          </button>
        );
      })}
    </div>
  );
}
