// A module's stars are the lights on its floor: one for its lesson, a second for full marks on one of its past questions,
// and the whole floor after three. A subject without past papers has one for each module.
import { game } from './state.js';
import { listOf, find, hasPapers, elective } from './vault.js';

export const STARS = ['not started', 'learned', 'solved', 'mastered'];
export const maxOf = (s) => (hasPapers(s.code) ? 3 : 1);
const goalOf = (s) => (hasPapers(s.code) ? 2 : 1);
export const fullsOn = (s, n) => (game.get().attempts[s.code] || []).filter((a) => a.part === 1 && a.module === n).length;
export function starsOf(s, n) {
  const full = maxOf(s) > 1 ? fullsOn(s, n) : 0;
  return full >= 3 ? 3 : full ? 2 : game.get().read[s.code]?.includes(n) ? 1 : 0;
}
export const starSum = (list) => list.reduce((n, s) => n + s.modules.reduce((k, m) => k + starsOf(s, m.number), 0), 0);
export const starMax = (list) => list.reduce((n, s) => n + s.modules.length * maxOf(s), 0);
export const doneOf = (s) => `${s.modules.filter((m) => starsOf(s, m.number) >= goalOf(s)).length} of ${s.modules.length} ${maxOf(s) > 1 ? 'solved' : 'learned'}`;
export const openIn = (s) => s.modules.findIndex((m) => starsOf(s, m.number) < goalOf(s));
/** Carry on where the student last was, then go in order. Electives come up only once they are started. */
export function nextUp(sem) {
  const list = listOf(sem);
  const s = [find(game.get().last[sem]), ...list.filter((x) => !elective(x) || starSum([x]))].find((x) => x && openIn(x) >= 0) || list[0];
  return s && { s, i: Math.max(0, openIn(s)) };
}
