// The rules of the game: XP, levels, streaks and daily goals. No screen code here, so all of it can be tested.
export const LESSON_XP = 20;
export const GOAL_XP = 30;

export const dayOf = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE'); // 2026-12-25, in local time
const dayNumber = (day) => Math.round(Date.parse(day) / 86400000); // dates without a time are read as UTC, so days are always 24 hours apart

export const level = (xp) => Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2);
export const levelStart = (n) => 50 * n * (n - 1); // 0, 100, 300, 600, 1000

export const examTime = (marks) => marks * 108; // seconds. A VTU semester exam gives 3 hours for 100 marks
// part: 1 for full marks, 0.5 for half, 0 for a miss. combo counts this answer too.
export function xpFor(marks, part, seconds, combo) {
  if (!part) return 0;
  return Math.max(1, Math.round(2 * marks * part)) + (part === 1 ? 5 * Math.min(combo - 1, 4) + (seconds <= examTime(marks) ? 5 : 0) : 0);
}

// Days in a row up to today. Today not being played yet does not break it.
export function streak(days, today = dayOf()) {
  const played = new Set(Object.keys(days).map(dayNumber));
  let d = dayNumber(today), n = 0;
  if (!played.has(d)) d--;
  while (played.has(d--)) n++;
  return n;
}

const GOALS = [
  { key: 'learned', goal: 1, text: 'Finish a new lesson' },
  { key: 'full', goal: 3, text: 'Get full marks 3 times' },
  { key: 'rounds', goal: 1, text: 'Finish a blackout' },
  { key: 'pace', goal: 2, text: 'Beat the exam clock twice' },
  { key: 'combo', goal: 3, text: 'Get full marks 3 in a row' },
  { key: 'repeated', goal: 2, text: 'Answer 2 repeated questions' },
];
export const goals = (day = dayOf()) => [0, 1, 3].map((i) => GOALS[(dayNumber(day) + i) % GOALS.length]);

// Adds a gain to the saved state. Returns what to celebrate.
export function earn(s, gain, now = Date.now()) {
  const day = dayOf(now);
  if (s.today?.day !== day) s.today = { day, done: [] };
  const t = s.today;
  for (const k of ['learned', 'full', 'rounds', 'pace', 'repeated']) t[k] = (t[k] || 0) + (gain[k] || 0);
  t.combo = Math.max(t.combo || 0, gain.combo || 0);
  const won = goals(day).filter((g) => !t.done.includes(g.key) && t[g.key] >= g.goal);
  t.done.push(...won.map((g) => g.key));
  const before = level(s.xp);
  const xp = (gain.xp || 0) + won.length * GOAL_XP;
  s.xp += xp;
  s.days[day] = (s.days[day] || 0) + xp;
  return { xp: gain.xp || 0, won, level: level(s.xp) > before ? level(s.xp) : 0 };
}
