// Sounds, flying XP and news. Plain DOM, because these pass over the screen and leave nothing behind.
import { game, play } from './state.js';
import { GOAL_XP } from './game.js';
import { calm, wait } from './lib.js';

const $ = (id) => document.getElementById(id);
let audio;
const TUNES = { right: [660, 880], wrong: [240, 190], up: [523, 659, 784, 1047], tap: [420] };
export function sound(name) {
  if (game.get().quiet) return;
  audio ||= new AudioContext();
  TUNES[name].forEach((hz, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.09;
    o.type = 'triangle'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.23);
  });
}

const playing = () => !!$('round')?.open;
function fly(xp, from) { // the XP travels from what earned it to the counter
  if (!xp || !from || calm()) return;
  const a = from.getBoundingClientRect(), b = $(playing() ? 'roundxp' : 'level').getBoundingClientRect();
  const n = Object.assign(document.createElement('span'), { className: 'fly', textContent: `+${xp} XP` });
  n.style.left = `${Math.max(8, a.left)}px`; n.style.top = `${a.top}px`;
  (playing() ? $('round') : document.body).append(n);
  n.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'translateY(-14px) scale(1.15)', offset: 0.25 }, { opacity: 1, transform: 'translateY(-14px)', offset: 0.45 }, { opacity: 0, transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(.5)` }], { duration: 1100, easing: 'cubic-bezier(.4, 0, .2, 1)' });
  setTimeout(() => n.remove(), 1090);
}

const toasts = [];
export function toast(text) { toasts.push(text); if (toasts.length === 1) nextToast(); }
async function nextToast() {
  while (playing()) await wait(500); // nothing may cover a question while the clock runs
  const box = $('toast');
  box.textContent = toasts[0];
  box.hidePopover(); box.showPopover(); // shown again so that it is above an open dialog
  await wait(2800);
  toasts.shift();
  if (toasts.length) nextToast(); else box.hidePopover();
}

export const newsOf = (got) => [...got.won.map((g) => `Daily goal done: ${g.text}. +${GOAL_XP} XP`), ...(got.level ? [`You reached level ${got.level}`] : [])];
/** Celebrates what `earn` returned. A round shows its own news inside the verdict strip, so `from` is all it needs. */
export function cheer(got, from) {
  const inRound = !!from?.closest('#round');
  if (inRound || !playing()) {
    fly(got.xp, from);
    if (from && !calm()) from.animate(got.xp ? [{ transform: 'scale(.85)' }, { transform: 'scale(1.04)' }, { transform: 'none' }] : [0, -8, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: 'ease-out' });
  }
  if (got.level) setTimeout(() => sound('up'), 350);
  if (!inRound) newsOf(got).forEach(toast);
}
export const setQuiet = (quiet) => { play((g) => { g.quiet = quiet; }); sound('right'); };
