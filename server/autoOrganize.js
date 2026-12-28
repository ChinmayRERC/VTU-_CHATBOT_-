/**
 * Automatic vault organization: works out what an upload is, without asking the user.
 *
 * Every document gets a subject, semester, type (question paper / textbook / notes / syllabus),
 * exam session and the modules it covers. Question papers also get model/exam and MCQ flags.
 * The subject code from the file name wins, then the code printed in the paper itself, then the
 * value the form sent. Text is split at "Module N" headings so each chunk carries its module.
 */

import { CODE_RE, SUBJECT_TITLES, paperSession, paperKind, isMcqPaper } from './predictor.js';
import { getAllSubjects } from './vtuSyllabus.js';

const SUBJECTS = getAllSubjects();
const SUBJECT_BY_CODE = new Map(SUBJECTS.map((s) => [s.code, s]));
const TITLES = { ...SUBJECT_TITLES, ...Object.fromEntries(SUBJECTS.map((s) => [s.code, s.title])) };

const CODE_RE_G = new RegExp(CODE_RE.source, 'g');

// A module heading: at the start of a line, possibly inside a table row ("| Module - 1 | M | L | C |")
const MODULE_RE = /(?:^|\n)[ \t|*#>-]*(?:module|unit)[ \t]*[-–—:.)]?[ \t]*([1-8])\b[ \t]*[-–—:.)]?[ \t]*([^\n|]{0,90})/gi;

const cleanTitle = (s) =>
  (s || '')
    .replace(/[*#|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[-–—:. ]+|[-–—:. ]+$/g, '')
    .trim()
    .slice(0, 80);

/** The subject code as typed in a file name (BCS501-June-July2025.pdf), if any */
export function codeFromFilename(filename) {
  return (String(filename || '').toUpperCase().match(CODE_RE) || [])[0] || null;
}

/**
 * The subject code printed inside the document. Only the first pages are scanned, because a
 * textbook body mentions many course codes it is not about. A known VTU code wins over a random
 * matching string.
 */
export function codeFromText(text) {
  const head = String(text || '').slice(0, 6000);
  const found = [...head.matchAll(CODE_RE_G)].map((m) => m[0]);
  return found.find((c) => SUBJECT_BY_CODE.has(c)) || found[0] || null;
}

/**
 * Common names and short forms students actually put in a file name: "SEPM Module 1.pdf",
 * "DBMS notes", "TOC question paper". The code is resolved through the syllabus title.
 */
const KNOWN_ALIASES = {
  SEPM: 'BCS501',
  'SE&PM': 'BCS501',
  'SOFTWARE ENGINEERING': 'BCS501',
  'SOFTWARE ENGINEERING AND PROJECT MANAGEMENT': 'BCS501',
  'SOFTWARE ENGINEERING & PROJECT MANAGEMENT': 'BCS501',
  'SOFTWARE PROJECT': 'BCS501',
  'PROJECT MANAGEMENT': 'BCS501',
  'REQUIREMENTS ENGINEERING': 'BCS501',
  'SOFTWARE QUALITY': 'BCS501',
  'QUALITY MANAGEMENT': 'BCS501',
  'AGILE SOFTWARE': 'BCS501',
  DBMS: 'BCS403',
  'DATABASE MANAGEMENT': 'BCS403',
  ADA: 'BCS401',
  'ANALYSIS AND DESIGN OF ALGORITHMS': 'BCS401',
  'ANALYSIS & DESIGN OF ALGORITHMS': 'BCS401',
  DDCO: 'BCS302',
  'DIGITAL DESIGN': 'BCS302',
  OS: 'BCS303',
  'OPERATING SYSTEMS': 'BCS303',
  DSA: 'BCS304',
  'DATA STRUCTURES': 'BCS304',
  TOC: 'BCS503',
  'THEORY OF COMPUTATION': 'BCS503',
  CN: 'BCS502',
  'COMPUTER NETWORKS': 'BCS502',
  'COMPUTER GRAPHICS': 'BCS515A',
  'MACHINE LEARNING': 'BCS602',
  'DEEP LEARNING': 'BCS703',
  'CLOUD COMPUTING': 'BCS601',
  'COMPILER DESIGN': 'BCS613A',
  'CRYPTOGRAPHY AND NETWORK SECURITY': 'BCS701',
  'WEB TECHNOLOGY': 'BCS504',
  'UNIX SYSTEM PROGRAMMING': 'BCS515C',
  'DISTRIBUTED SYSTEMS': 'BCS515D',
  'ARTIFICIAL INTELLIGENCE': 'BCS515B',
  MICROCONTROLLERS: 'BCS402',
  'DISCRETE MATHEMATICAL STRUCTURES': 'BCS405A',
  'RESEARCH METHODOLOGY': 'BRMK557'
};

// Longest phrase first so "software engineering and project management" wins over its short forms
const ALIASES = Object.entries(KNOWN_ALIASES)
  .concat(
    SUBJECTS.map((s) => [s.title.replace(/\s*\(.*?\)\s*/g, '').trim().toUpperCase(), s.code])
  )
  .filter(([name]) => name.length >= 3)
  .sort((a, b) => b[0].length - a[0].length);

/** The subject named in the file name or the opening text, when no course code is printed */
export function codeFromLabel(filename, text) {
  const hay = `${String(filename || '')}\n${String(text || '').slice(0, 3000)}`.toUpperCase();
  for (const [name, code] of ALIASES) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    if (new RegExp(`(?<![A-Z0-9])${escaped}(?![A-Z0-9])`).test(hay)) return code;
  }
  return null;
}

/** Semester 5 from BCS501, 1 from BMATS101; otherwise a "Semester N" mention; otherwise null */
export function semesterFor(code, text, filename) {
  if (code) {
    const d = code.match(/\d/);
    if (d) return Number(d[0]);
  }
  const joined = `${filename || ''}\n${String(text || '').slice(0, 2000)}`;
  const m = joined.match(/\bsem(?:ester)?[-_ ]?([1-8])\b/i);
  return m ? Number(m[1]) : null;
}

/** Every "Module N" heading in the text, in order, with the text that follows it */
export function splitByModules(text) {
  const raw = String(text || '');
  const matches = [...raw.matchAll(MODULE_RE)];
  if (!matches.length) return [{ module: null, title: null, text: raw }];

  const sections = [];
  const first = matches[0];
  const firstStart = first.index + (first[0].startsWith('\n') ? 1 : 0);
  if (firstStart > 0) sections.push({ module: null, title: null, text: raw.slice(0, firstStart) });
  matches.forEach((m, i) => {
    const start = m.index + (m[0].startsWith('\n') ? 1 : 0);
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const module = Number(m[1]);
    // Keep the heading line in the section so the text still reads naturally
    sections.push({ module, title: cleanTitle(m[2]) || `Module ${module}`, text: raw.slice(start, end) });
  });
  return sections;
}

/** Module named in the file name ("BCS501-module-1-textbook.pdf"), if the text has no headings */
function moduleFromFilename(filename) {
  const m = String(filename || '').match(/(?:module|mod|unit)[-_ ]?([1-8])\b/i);
  return m ? Number(m[1]) : null;
}

/** Unique module numbers present in a document */
export function modulesIn(text, filename) {
  const set = new Set();
  for (const s of splitByModules(text)) if (s.module) set.add(s.module);
  const fromName = moduleFromFilename(filename);
  if (!set.size && fromName) set.add(fromName);
  return [...set].sort((a, b) => a - b);
}

const QP_SIGNALS = [
  /model\s*question\s*paper/i,
  /\bUSN\b/,
  /B\.?\s*E\.?\s*(?:\/|&)?\s*B\.?\s*Tech\.?\s*Degree\s*Examination/i,
  /semester\s*end\s*examination/i,
  /(?:time|duration)\s*[:\-]\s*3\s*(?:hrs?|hours)/i,
  /max(?:imum)?\.?\s*marks/i,
  /\bmarks\s*[:\-]\s*100\b/i,
  /answer\s+(?:any\s+)?five\s+(?:full\s+)?questions/i,
  /\bL\s*[1-6]\b\s+C?\s*O\s*-?\s*0?\d\b/i
];

/**
 * What kind of document is this?
 *   question_paper | textbook | notes | syllabus | other
 * Uses the file name first (a name is a deliberate label), then the text itself.
 */
export function detectDocType({ filename = '', text = '' }) {
  const f = String(filename).toLowerCase();
  const head = String(text).slice(0, 8000);
  const score = QP_SIGNALS.reduce((n, re) => n + (re.test(head) ? 1 : 0), 0);
  const mcq = isMcqPaper(String(text));

  const nameSays =
    /question\s*(paper|bank)|pyq|previous\s*year|model\s*(question\s*)?(paper|set)|\bpaper\b/i.test(f) ? 'question_paper'
      : /text\s*book|\bbook\b|prescribed|reference\s*book/i.test(f) ? 'textbook'
        : /syllabus/i.test(f) ? 'syllabus'
          : /notes?|lab\s*manual|handout/i.test(f) ? 'notes'
            : null;

  // An explicit file name ("...-textbook.pdf", "...-syllabus.pdf") is a deliberate label, so it
  // beats exam words that a textbook or syllabus may also print (marks tables, "SEE")
  if (nameSays === 'textbook' || nameSays === 'syllabus') return nameSays;
  // "SEPM - Module 4.pdf" is study material even when it contains marks tables or SEE wording
  const moduleFile = /(?:^|[^a-z])(?:module|unit)[-_ ]?\d/i.test(f);
  if (moduleFile && !mcq && !/question\s*paper|pyq|previous\s*year|model\s*paper/i.test(f)) {
    return String(text).length > 80000 ? 'textbook' : 'notes';
  }
  if (nameSays === 'question_paper' || mcq || score >= 2) return 'question_paper';
  if (/syllabus/i.test(head) && score === 0 && String(text).length < 60000) return 'syllabus';
  if (nameSays) return nameSays;
  // A long document with chapter/section numbering and no exam furniture is a textbook
  if (String(text).length > 80000 && /(?:^|\n)\s*(?:chapter|section)\s+\d/i.test(head)) return 'textbook';
  return 'notes';
}

/**
 * Full automatic organization for one upload. Values from the document itself win; the form's
 * values are the fallback, so an upload can never be left untagged.
 */
export function organizeDocument({ filename = '', text = '', semester, subjectCode, subjectTitle } = {}) {
  const fromName = codeFromFilename(filename);
  const fromText = fromName ? null : codeFromText(text);
  const formCode = subjectCode && subjectCode !== 'ALL' && CODE_RE.test(subjectCode) ? subjectCode : null;
  // "SEPM Module 1.pdf" / "DBMS notes" name the subject in words, not in a course code
  const fromLabel = fromName || fromText ? null : codeFromLabel(filename, text);
  const code = fromName || fromText || fromLabel || formCode;

  const docType = detectDocType({ filename, text });
  const isPaper = docType === 'question_paper';
  const session = paperSession(String(text), filename);
  const paperType = isPaper ? paperKind(String(text), filename) : null;
  const sem = semesterFor(code, text, filename) ?? (Number(semester) || null);
  const subject = code && SUBJECT_BY_CODE.get(code);

  return {
    semester: sem,
    subjectCode: code || 'ALL',
    subjectTitle: TITLES[code] || subject?.title || subjectTitle || 'General VTU CSE Notes',
    docType,
    paperType,
    session: session || null,
    mcq: isPaper && isMcqPaper(String(text)),
    modules: modulesIn(String(text), filename),
    autoDetected: {
      subject: fromName ? 'filename' : fromText ? 'content' : fromLabel ? 'title' : formCode ? 'form' : null,
      type: isPaper ? 'content' : docType !== 'notes' ? 'content' : null
    }
  };
}

/**
 * Tag already-stored chunks that were indexed before module tagging existed, without re-splitting
 * their text. A heading near the top of a chunk starts a new module; otherwise the previous
 * module continues.
 */
export function assignModuleTags(chunks = []) {
  let current = null;
  let title = null;
  return chunks.map((c) => {
    const matches = [...String(c.text || '').matchAll(MODULE_RE)];
    if (matches.length) {
      const pick = matches.find((m) => m.index < 200) || matches[matches.length - 1];
      current = Number(pick[1]);
      title = cleanTitle(pick[2]) || `Module ${current}`;
    }
    return { ...c, moduleNumber: current ?? c.moduleNumber ?? null, moduleTitle: current ? title : c.moduleTitle };
  });
}
