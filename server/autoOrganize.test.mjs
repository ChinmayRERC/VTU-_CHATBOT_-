// Self-check for automatic vault organization: node server/autoOrganize.test.mjs
import assert from 'node:assert/strict';
import { organizeDocument, splitByModules, assignModuleTags, codeFromText } from './autoOrganize.js';

const paper = `CBCS SCHEME
USN
BCS503
Fifth Semester B.E. Degree Examination, June/July 2025
Theory of Computation
Time: 3 hrs. Max. Marks: 100
Module - 1
Q.1 a. Explain DFA. 10 L2 CO1
Module - 2
Q.3 a. Explain regular expressions. 10 L1 CO2`;

// A scan with no subject code in its name is still filed correctly from its own header
const auto = organizeDocument({ filename: 'scan_0001.pdf', text: paper });
assert.equal(auto.subjectCode, 'BCS503');
assert.equal(auto.semester, 5);
assert.equal(auto.docType, 'question_paper');
assert.equal(auto.paperType, 'exam');
assert.equal(auto.session.label, 'Jun/Jul 2025');
assert.deepEqual(auto.modules, [1, 2]);
assert.equal(auto.autoDetected.subject, 'content');

// The file-name code wins over the printed code
assert.equal(organizeDocument({ filename: 'BCS501-June-July2025.pdf', text: paper }).subjectCode, 'BCS501');

// A form tag is only used when the document itself has no code
const notes = organizeDocument({ filename: 'notes.txt', text: 'Normalization and SQL joins. '.repeat(60), semester: 4, subjectCode: 'BCS403' });
assert.equal(notes.subjectCode, 'BCS403');
assert.equal(notes.semester, 4);
assert.equal(notes.docType, 'notes');

// Textbooks are recognized by name; a whole-module file gets its module from the name
const book = organizeDocument({ filename: 'BCS501-module-1-textbook.pdf', text: 'a textbook page without module headings' });
assert.equal(book.docType, 'textbook');
assert.deepEqual(book.modules, [1]);

// Text splits at each module heading, front matter stays untagged
assert.deepEqual(splitByModules(paper).map((s) => s.module), [null, 1, 2]);

// Old chunks get module tags without re-chunking
const tagged = assignModuleTags([
  { text: 'Module - 1\nQ.1 a. Explain DFA.' },
  { text: 'b. More of module 1.' },
  { text: 'Module - 2\nQ.3 a. Explain regular expressions.' }
]);
assert.deepEqual(tagged.map((c) => c.moduleNumber), [1, 1, 2]);

assert.equal(codeFromText('no code here'), null);
console.log('auto-organize self-check passed');
