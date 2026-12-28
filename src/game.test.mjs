// node --test src/game.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { xpFor, level, levelStart, streak, goals, earn, dayOf, examTime } from './game.js';

test('XP follows the marks, the clock and the run of full marks', () => {
  assert.equal(xpFor(10, 1, 100, 1), 25); // 20 for the marks, 5 for beating the clock
  assert.equal(xpFor(10, 1, examTime(10) + 1, 3), 30); // late, but the third in a row
  assert.equal(xpFor(10, 0.5, 100, 0), 10);
  assert.equal(xpFor(1, 0.5, 1, 0), 1);
  assert.equal(xpFor(10, 0, 1, 0), 0);
});
test('levels start where the previous one ends', () => {
  for (let n = 1; n < 30; n++) { assert.equal(level(levelStart(n)), n); assert.equal(level(levelStart(n + 1) - 1), n); }
});
test('a streak survives until a whole day is missed', () => {
  assert.equal(streak({ '2026-12-23': 5, '2026-12-24': 5 }, '2026-12-25'), 2);
  assert.equal(streak({ '2026-12-22': 5, '2026-12-23': 5 }, '2026-12-25'), 0);
  assert.equal(streak({ '2026-12-31': 5, '2027-01-01': 5 }, '2027-01-01'), 2);
});
test('a daily goal pays once', () => {
  const now = Date.now(), s = { xp: 0, days: {} }, g = goals(dayOf(now))[0];
  const first = earn(s, { [g.key]: g.goal }, now), again = earn(s, { [g.key]: g.goal }, now);
  assert.ok(first.won.some((x) => x.key === g.key));
  assert.ok(!again.won.some((x) => x.key === g.key));
});
