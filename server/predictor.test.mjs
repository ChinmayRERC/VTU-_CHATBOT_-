// Self-check for the question parser and matcher: node server/predictor.test.mjs
import assert from 'node:assert/strict';
import { extractQuestions, extractMcq, paperSession, buildGuide } from './predictor.js';

const table = `Fifth Semester B.E. Degree Examination, Dec.2024/Jan.2025
| Module - 1 | M | L | C |
| Q.1 | a. | Explain software myths with examples. | 10 | L2 | CO1 |
| | b. | Explain the waterfall model with diagram. | 10 | L2 | CO1 |
| | OR | | | | |
| Q.2 | a. | Explain Boehm Spiral model with a neat diagram. | 10 | L2 | CO1 |
| | b. | Explain the five activities of a generic process framework. | 10 | L2 | CO1 |
Module - 2
Q.3 a. Explain the distinct tasks of requirement engineering. 8 L2 CO2
b. Illustrate the UML use case diagram for safe home system. 7 L3 CO2
c. Explain QFD. 5 L1 CO2`;
const qs = extractQuestions(table);
assert.deepEqual(qs.map((x) => `${x.q}${x.part}:${x.module}:${x.marks}:${x.level}`), ['1a:1:10:L2', '1b:1:10:L2', '2a:1:10:L2', '2b:1:10:L2', '3a:2:8:L2', '3b:2:7:L3', '3c:2:5:L1']);
assert.equal(qs[0].text, 'Explain software myths with examples.');

assert.deepEqual(paperSession(table, ''), { label: 'Dec 2024/Jan 2025', order: 2025 });
assert.deepEqual(paperSession('', 'BCS515C-June-July2026.pdf'), { label: 'Jun/Jul 2026', order: 2026.5 });

const mcq = extractMcq('1.Inan ecosystembiologicalcyclingof materialsis maintainedby\na)Producer b)Consumer\n2. World Environment day is on\na) June 5');
assert.equal(mcq.length, 2);

// The same question worded three ways (one with OCR spaces lost) is one repeated question
const other = { p1: 'COCOMO cost estimation', p2: 'contract management stages', p3: 'stakeholders of a project' };
const paper = (id, session, q) => ({ id, filename: `BCS501-${session}.pdf`, text: `Examination, ${session}\nQ.1 a. ${q} 10 L2 CO1\nb. Explain ${other[id]}. 10 L2 CO1` });
const g = buildGuide(
  [
    paper('p1', 'Dec.2024/Jan.2025', 'Explain Extreme Programming (XP) with a neat diagram.'),
    paper('p2', 'June/July 2025', 'Explain the extreme programming process with a neat diagram.'),
    paper('p3', 'Dec.2025/Jan.2026', 'ExplainExtremeProgrammingprocesswithaneatdiagram.')
  ],
  'BCS501'
);
assert.equal(g.tiers.must.length, 1);
assert.equal(g.tiers.must[0].examCount, 3);
assert.match(g.tiers.must[0].text, /extreme programming/i);
console.log('predictor self-check passed');
