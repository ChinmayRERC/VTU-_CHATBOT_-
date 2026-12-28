/**
 * Exam Predictor: reads past VTU papers stored in the PDF Vault, finds questions that repeat,
 * and builds external (SEE) and internal (IA) study guides.
 *
 * VTU 2022 scheme SEE: 10 questions x 20 marks, Q1-Q2 = Module 1, Q3-Q4 = Module 2 ... Q9-Q10 = Module 5,
 * answer one full question per module. So every past question's module comes from its number.
 * Everything here is counting and text similarity: no model is asked, so nothing is invented.
 */

export const SUBJECT_TITLES = {
  BCS501: 'Software Engineering & Project Management',
  BCS502: 'Computer Networks',
  BCS503: 'Theory of Computation',
  BCS508: 'Environmental Studies and E-Waste Management',
  BCS515A: 'Computer Graphics',
  BCS515B: 'Artificial Intelligence',
  BCS515C: 'Unix System Programming',
  BCS515D: 'Distributed Systems',
  BAI515A: 'Computer Vision'
};

export const CODE_RE = /\bB[A-Z]{2,3}\d{3}[A-Z]?\b/;
const CODE_RE_G = /\bB[A-Z]{2,3}\d{3}[A-Z]?\b/g;

const FILLER = new Set(
  ('explain describe discuss define definition what which why when where how is are was were the a an with neat ' +
    'diagram diagrams labelled labeled example examples briefly brief detail details detailed in of and or its their ' +
    'for to write short note notes illustrate elucidate demonstrate list give does do you on following various different ' +
    'suitable help using use between contrast mention about each any all that this these those by from as be can it ' +
    'concept concepts term terms also along shown given show showing importance significance i ii iii iv v vi vii viii marks')
    .split(' ')
);

/** Words that carry the topic, cut to a 6-letter stem so "principles"/"principle" match. */
function stems(text) {
  return [
    ...new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9 ]+/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !FILLER.has(w))
        .map((w) => w.slice(0, 6))
    )
  ];
}

/** 4-letter shingles of the squashed text: survives OCR that lost the spaces ("Inanecosystem..."). */
function shingles(text) {
  const s = text.toLowerCase().replace(/[^a-z]/g, '');
  const out = new Set();
  for (let i = 0; i + 4 <= s.length; i++) out.add(s.slice(i, i + 4));
  return out;
}

function overlap(a, b) {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n;
}

export function similarity(x, y) {
  const a = new Set(x.stems);
  const b = new Set(y.stems);
  let word = 0;
  if (a.size && b.size) {
    const common = overlap(a, b);
    const dice = (2 * common) / (a.size + b.size);
    // "Explain SCRUM" inside "Explain SCRUM and XP" counts, but only for questions with 2+ topic words
    const contain = Math.min(a.size, b.size) >= 3 ? common / Math.min(a.size, b.size) : 0;
    word = Math.max(dice, 0.85 * contain);
  }
  const ca = x.shingles;
  const cb = y.shingles;
  let chr = 0;
  if (ca.size && cb.size) {
    const common = overlap(ca, cb);
    // Containment also catches OCR text that lost its spaces against the clean wording
    chr = Math.max((2 * common) / (ca.size + cb.size), Math.min(ca.size, cb.size) >= 20 ? 0.8 * (common / Math.min(ca.size, cb.size)) : 0);
  }
  return Math.max(word, chr);
}

export const SAME = 0.65;

// ---------- paper metadata ----------

/** "Dec 2024/Jan 2025" -> order 2025.0, "Jun/Jul 2025" -> 2025.5; null when unknown. */
export function paperSession(text, filename) {
  const t = `${text.slice(0, 1500)}`;
  let m = t.match(/Dec(?:ember)?[\s.\-]*(\d{4})?\s*\/?\s*Jan(?:uary)?[\s.\-]*(\d{4})/i);
  if (m) return { label: `Dec ${m[1] || +m[2] - 1}/Jan ${m[2]}`, order: +m[2] };
  m = t.match(/June?[\s.\-\/]*July?[\s.\-\/,]*(\d{4})/i);
  if (m) return { label: `Jun/Jul ${m[1]}`, order: +m[1] + 0.5 };
  const f = filename || '';
  m = f.match(/dec[\s\-_]*(?:\d{4})?[\s\-_\/]*jan[\s\-_]*(\d{4})/i) || f.match(/\bjan[\s\-_]*(\d{4})/i);
  if (m) return { label: `Dec ${+m[1] - 1}/Jan ${m[1]}`, order: +m[1] };
  m = f.match(/june?[\s\-_]*july?[\s\-_]*(\d{4})/i);
  if (m) return { label: `Jun/Jul ${m[1]}`, order: +m[1] + 0.5 };
  return null;
}

export function paperKind(text, filename) {
  return /model\s*(question)?\s*paper|model\s*set/i.test(`${filename} ${text.slice(0, 400)}`) ? 'model' : 'exam';
}

export function isMcqPaper(text) {
  // Word boundaries matter: "fromRequirement" contains the letters "omr"
  const s = String(text).slice(0, 2500).toLowerCase();
  return /\bomr\b|fifty\s+questions|each\s+question\s+carries\s+one\s+mark/.test(s);
}

// ---------- question extraction ----------

/** Descriptive paper -> [{q, part, module, marks, level, co, text}] */
export function extractQuestions(raw) {
  // Page markers survive as tokens so each question knows which page it is on
  let t = raw
    .replace(/\[Page (\d+)\]/gi, ' \u27e6P$1\u27e7 ')
    .replace(/:?-{3,}:?/g, ' ')
    .replace(/[|*#]/g, ' ')
    .replace(/\s+/g, ' ');
  const start = t.search(/Module\s*[-–]?\s*(1|I)\b|\bQ\s*\.?\s*0?1\s*[.)]?\s*a\b/i);
  if (start > 0) t = t.slice(start);

  // Every VTU sub-question ends with its marks and Bloom's level: exam papers print
  // "<marks> L<n> CO<n>", VTU model papers "L<n> CO<n> <marks>" or "L<n> <co> <marks>"
  const tail = /\b(\d{1,2})\s*(?:Marks)?\s*\)?\s+C?L\s*([1-6])\b\s*(?:C\s*[O0]\s*-?\s*0?(\d))?|\bC?L\s*([1-6])\s+(?:C\s*O\s*)?(\d)\s+(\d{1,2})\b/gi;
  const out = [];
  const seen = new Set();
  let prev = 0;
  let q = 0;
  let part = '';
  let module = 1;
  let page = 1;
  let m;
  while ((m = tail.exec(t))) {
    const marks = +(m[1] ?? m[6]);
    const level = m[2] ?? m[4];
    const co = m[3] ?? m[5];
    if (!(marks >= 1 && marks <= 20)) continue;
    let block = t.slice(prev, m.index);
    prev = tail.lastIndex;
    const qPage = page;
    const pageMarks = [...block.matchAll(/\u27e6P(\d+)\u27e7/g)];
    if (pageMarks.length) page = +pageMarks.pop()[1];
    block = block.replace(/\u27e6P\d+\u27e7/g, ' ');
    const mod = [...block.matchAll(/Module\s*[-–]?\s*(\d)/gi)].pop();
    if (mod) module = +mod[1];
    block = block
      .replace(/Module\s*[-–]?\s*\d/gi, ' ')
      .replace(/\bOR\b/g, ' ')
      .replace(/\b(M L C|Marks|BL|CO|COs|RBT)\b/g, ' ');
    // "Q.3", "Q 03", or a bare "3 a." at the start of the block (VTU model paper tables)
    const qm = [...block.matchAll(/\bQ\s*\.?\s*(0?\d{1,2})\b\s*[.)]?/gi)].pop() || block.match(/^\s*(10|0?[1-9])\s+(?=[a-d]\s*[.)]?\s)/);
    let newQ = false;
    if (qm && +qm[1] >= 1 && +qm[1] <= 10) {
      newQ = +qm[1] !== q;
      q = +qm[1];
      block = block.slice(0, qm.index) + ' ' + block.slice(qm.index + qm[0].length);
    }
    const pm = block.match(/^\s*([a-d])\s*[.)]\s/i) || block.match(/\s([a-d])\s*[.)]\s/i);
    if (pm && pm.index < 12) {
      part = pm[1].toLowerCase();
      block = block.slice(0, pm.index) + ' ' + block.slice(pm.index + pm[0].length);
      if (part === 'a' && !qm) q++;
    } else {
      part = newQ ? 'a' : String.fromCharCode((part || '`').charCodeAt(0) + 1);
    }
    const text = block
      .replace(/\b\d\s+of\s+\d\b|Page\s*\d+\s*of\s*\d+/gi, ' ')
      .replace(/\[(?!\d)[^\]]{0,40}\]/g, ' ')
      .replace(/\bQ\s*\.?\s*[0-9IO]{1,2}(?=[a-d]?\b)[a-d]?\s*\.?|\bFig\.?\s*(?=[A-Z])/g, ' ')
      .replace(CODE_RE_G, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text.length < 12 || !q) continue;
    const key = `${q}${part}`;
    if (seen.has(key)) continue; // OCR loops can repeat a page
    seen.add(key);
    out.push({
      q,
      part,
      module: q <= 10 ? Math.ceil(q / 2) : module,
      marks,
      level: `L${level}`,
      co: co ? `CO${co}` : null,
      page: pageMarks.length && block.trim().length < 40 ? page : qPage,
      text
    });
  }
  return out;
}

/** MCQ paper (1-credit courses) -> [{q, text}] stems only */
export function extractMcq(raw) {
  const out = [];
  const seen = new Set();
  let page = 1;
  for (const line of raw.split('\n')) {
    const pm = line.match(/^\[Page (\d+)\]/);
    if (pm) page = +pm[1];
    const m = line.match(/^\s*(\d{1,2})\s*[.)]\s*(.{8,})$/);
    if (!m || +m[1] > 60 || seen.has(+m[1])) continue;
    const stem = m[2].split(/\s\(?a\)\s?|\(a\)/i)[0].trim();
    if (stem.length < 8) continue;
    seen.add(+m[1]);
    out.push({ q: +m[1], part: '', module: null, marks: 1, level: null, co: null, page, text: stem });
  }
  return out;
}

// ---------- the guide ----------

function docText(doc) {
  return doc.text ?? (doc.chunks || []).map((c) => c.text).join('\n');
}

export function docCode(doc) {
  return (doc.filename.toUpperCase().match(CODE_RE) || [])[0] || doc.subjectCode;
}

/** Split a file holding several model papers at each "Model Question Paper" heading */
function splitPapers(text) {
  const starts = [...text.matchAll(/Model\s*Question\s*Paper/gi)].map((m) => m.index);
  if (starts.length < 2) return [text];
  const parts = starts.map((s, i) => text.slice(i === 0 ? 0 : s, starts[i + 1] ?? text.length));
  // Keep the split only if every part is a real paper, not a repeated page header
  return parts.every((p) => p.length > 600) ? parts : [text];
}

/** Parse every stored paper of one subject; drops duplicate uploads of the same paper. */
export function loadPapers(docs, code) {
  const papers = [];
  for (const doc of docs) {
    if (docCode(doc) !== code) continue;
    const all = docText(doc);
    const parts = paperKind(all, doc.filename) === 'model' ? splitPapers(all) : [all];
    parts.forEach((text, i) => {
    const pdf = /\.pdf$/i.test(doc.filename);
    const mcq = isMcqPaper(text) || /mcq paper/i.test(text.slice(0, 400));
    const questions = mcq ? extractMcq(text) : extractQuestions(text);
    if (!questions.length) return;
    const kind = paperKind(all, doc.filename);
    const session = kind === 'exam' ? paperSession(text, doc.filename) : null;
    questions.forEach((x) => Object.assign(x, { stems: stems(x.text), shingles: shingles(x.text) }));
    const label = (session?.label || doc.filename.replace(/\.(pdf|txt)$/i, '')) + (parts.length > 1 ? ` (paper ${i + 1})` : '');
    papers.push({ id: parts.length > 1 ? `${doc.id}#${i + 1}` : doc.id, docId: doc.id, pdf, filename: doc.filename, kind, mcq, session, questions, label });
    });
  }
  // Same paper uploaded twice (or a re-upload after a better OCR): keep the copy with more questions
  // An official PDF beats a hand-typed copy unless the copy read clearly more questions
  const quality = (p) => p.questions.length + (p.pdf ? 2.5 : 0);
  papers.sort((a, b) => quality(b) - quality(a));
  const kept = [];
  for (const p of papers) {
    const dup = kept.find((k) => {
      if (k.kind !== p.kind) return false;
      // One exam session has one paper: a second copy (re-upload, better OCR) is the same paper
      if (k.session && p.session) return k.session.label === p.session.label;
      const matched = p.questions.filter((x) => k.questions.some((y) => similarity(x, y) >= 0.8)).length;
      return matched / p.questions.length > 0.7;
    });
    if (dup) (dup.duplicates ||= []).push(p.filename);
    else kept.push(p);
  }
  return kept.sort((a, b) => (a.kind === b.kind ? (a.session?.order ?? 0) - (b.session?.order ?? 0) : a.kind === 'exam' ? -1 : 1));
}

/** Words every question of a subject uses ("software", "unix") say nothing about the topic */
function dropCommonStems(papers) {
  const qs = papers.flatMap((p) => p.questions);
  const df = {};
  for (const x of qs) for (const w of x.stems) df[w] = (df[w] || 0) + 1;
  const limit = Math.max(3, qs.length * 0.12);
  for (const x of qs) {
    const kept = x.stems.filter((w) => df[w] <= limit);
    if (kept.length) x.stems = kept;
  }
}

const meanSim = (x, items) => items.reduce((n, y) => n + similarity(x, y), 0) / items.length;

function cluster(papers) {
  const clusters = [];
  for (const p of papers) {
    for (const x of p.questions) {
      // Average similarity to the whole group: one loose match can't chain unrelated questions
      let best = null;
      let bestSim = SAME;
      for (const c of clusters) {
        if (c.mcq !== p.mcq) continue;
        const s = meanSim(x, c.items);
        if (s >= bestSim) {
          bestSim = s;
          best = c;
        }
      }
      const item = { ...x, paper: p };
      if (best) best.items.push(item);
      else clusters.push({ mcq: p.mcq, items: [item] });
    }
  }
  // Greedy order can still split one question in two (an OCR copy without spaces started its own
  // group); merge two groups when they are, on average, as similar as one group's members
  for (let merged = true; merged; ) {
    merged = false;
    for (let i = 0; i < clusters.length && !merged; i++) {
      for (let j = i + 1; j < clusters.length && !merged; j++) {
        const a = clusters[i];
        const b = clusters[j];
        if (a.mcq !== b.mcq) continue;
        if (a.items.reduce((n, x) => n + meanSim(x, b.items), 0) / a.items.length < SAME) continue;
        a.items.push(...b.items);
        clusters.splice(j, 1);
        merged = true;
      }
    }
  }
  return clusters;
}

const mode = (arr) => {
  const n = {};
  let best = null;
  for (const v of arr) if (v != null && (n[v] = (n[v] || 0) + 1) > (n[best] || 0)) best = v;
  return best;
};

function summarise(c, examOrders) {
  const examPapers = new Set(c.items.filter((i) => i.paper.kind === 'exam').map((i) => i.paper.id));
  const modelPapers = new Set(c.items.filter((i) => i.paper.kind === 'model').map((i) => i.paper.id));
  const recent = examOrders.slice(-2);
  const inRecent = c.items.some((i) => i.paper.session && recent.includes(i.paper.session.order));
  // Wording shown to students: the latest real exam version, else the model paper's
  // Readable text first (OCR sometimes drops every space), then newest exam, then model paper
  const readable = (i) => (i.text.split(' ').length / i.text.length > 0.12 ? 1 : 0);
  const pick = [...c.items].sort(
    (a, b) =>
      readable(b) - readable(a) ||
      (b.paper.kind === 'exam') - (a.paper.kind === 'exam') ||
      (b.paper.session?.order ?? 0) - (a.paper.session?.order ?? 0)
  )[0];
  const marks = mode(c.items.map((i) => i.marks)) || 10;
  const score = examPapers.size * 3 + modelPapers.size * 1.5 + (inRecent ? 1 : 0) + (marks / 10) * 0.5;
  const tier =
    examPapers.size >= 3 || (examPapers.size >= 2 && modelPapers.size >= 1)
      ? 'must'
      : examPapers.size + modelPapers.size >= 2
        ? 'repeated'
        : modelPapers.size
          ? 'likely'
          : 'once';
  return {
    text: pick.text,
    module: mode(c.items.map((i) => i.module)),
    marks,
    level: mode(c.items.map((i) => i.level)),
    examCount: examPapers.size,
    modelCount: modelPapers.size,
    score: Math.round(score * 10) / 10,
    tier,
    seenIn: [...new Map(c.items.map((i) => [i.paper.id, `${i.paper.label} Q${i.q}${i.part}`])).values()],
    variants: [...new Set(c.items.map((i) => i.text))].slice(0, 4),
    // The question as printed: page images of the stored paper PDFs it appears in
    images: [...new Map(c.items.filter((i) => i.paper.pdf).map((i) => [`${i.paper.docId}:${i.page}`, { docId: i.paper.docId, page: i.page || 1, label: `${i.paper.label} Q${i.q}${i.part}` }])).values()],
    diagram: isDiagramQuestion(pick.text),
    figure: c.items.some((i) => FIGURE_RE.test(i.text))
  };
}

// Questions that ask the student to draw, and questions that print a figure the student must read
const DIAGRAM_RE = /diagram|draw|sketch|\bneat\b|illustrat|architecture|flow ?chart|state space|transition (diagram|table)|\b(design|construct|convert|obtain)\b.*\b(dfa|nfa|pda|turing machine|automat)|parse tree|derivation tree|layout|life ?cycle|use ?case|pipeline|\bgrid\b|frame format|handshake/i;
const FIGURE_RE = /\bfig(ure)?\b|given (graph|figure|table|tree|circuit|network)|following (graph|figure|table|tree|network)|shown (below|in)|\bgrid image\b/i;
const isDiagramQuestion = (text) => DIAGRAM_RE.test(text);

// Words every diagram question uses: they cannot tell two diagrams apart
const GENERIC = new Set(
  stems('design diagram model process system example strings language accept transition construct convert explain neat software development engineering project management program programming develop write algorithm state space world automaton automata versus compare comparison protocol two three four five seven types phases following methods method format resolution name')
);

/** Match a question to the closest library diagram of its subject (or null) */
// Two-letter names matter for diagrams: XP, CD (CSMA/CD) vs CA (CSMA/CA), C program
const SHORT_STOP = new Set('of in is to an or be by as it on do if at we no so up'.split(' '));
const matchTokens = (text) => [
  ...stems(text).filter((w) => !GENERIC.has(w)),
  ...(text.toLowerCase().match(/\b[a-z]{2}\b/g) || []).filter((w) => !SHORT_STOP.has(w))
];

function matchDiagram(text, library, rarity) {
  const qs = new Set(matchTokens(text));
  let best = null;
  let bestScore = 0;
  let bestRare = false;
  // "Design a TM / PDA / DFA for L = ..." needs its own automaton, not the general model or an example
  const designs = /\b(design|construct|obtain|draw)\b/i.test(text);
  for (const d of library) {
    if (d.example && designs) continue;
    const title = new Set(matchTokens(d.title));
    const keys = stems(d.keywords).filter((w) => !GENERIC.has(w) && !title.has(w));
    const titleHits = [...title].filter((w) => qs.has(w));
    // The question must name the diagram's subject (a title word); title words count double
    const score = titleHits.length ? 2 * titleHits.length + keys.filter((w) => qs.has(w)).length : 0;
    if (score > bestScore) [best, bestScore, bestRare] = [d, score, titleHits.some(rarity)];
  }
  // One title word is enough only if it is rare in this subject ("extreme", "wumpus");
  // a common one ("tcp", "search", "file", "dfa") needs a second matching word
  return bestScore >= 3 || (bestScore === 2 && bestRare) ? best : null;
}

/** MCQ papers have no Q-number modules: give each question the syllabus module whose topic words it shares most */
function mcqModules(papers, syllabusSubject) {
  const mods = (syllabusSubject?.modules || []).map((m) => {
    const text = `${m.title} ${m.topics.join(' ')}`;
    return { n: m.number, words: new Set(stems(text)), grams: shingles(text) };
  });
  if (!mods.length) return;
  for (const x of papers.flatMap((p) => p.questions)) {
    const ws = stems(x.text);
    let best = null;
    let bestHits = 0;
    for (const m of mods) {
      const hits = ws.filter((w) => m.words.has(w)).length;
      if (hits > bestHits) [best, bestHits] = [m.n, hits];
    }
    if (!best) {
      // OCR that lost every space ("Whichofthefollowing...") has no words: compare letters instead
      const g = shingles(x.text);
      let bestShare = 0.12;
      for (const m of mods) {
        const share = overlap(g, m.grams) / Math.max(1, g.size);
        if (share > bestShare) [best, bestShare] = [m.n, share];
      }
    }
    x.module = best;
  }
}

/** Syllabus topics never matched by any past question: "due" for this year */
function unaskedTopics(syllabusSubject, questions) {
  if (!syllabusSubject) return [];
  const out = [];
  for (const mod of syllabusSubject.modules || []) {
    for (const topicLine of mod.topics || []) {
      for (const topic of topicLine.replace(/^Self-study:\s*/i, '').split(/[,;:]/)) {
        const t = topic.replace(/[()]/g, ' ').trim();
        const ts = stems(t);
        if (ts.length < 2) continue;
        // Any module: the built-in syllabus' module order does not always match the real papers
        const asked = questions.some((q) => {
          const qs = stems(q.text);
          return ts.filter((w) => qs.includes(w)).length / ts.length >= 0.5;
        });
        if (!asked) out.push({ syllabusModule: mod.number, topic: t });
      }
    }
  }
  return out;
}

/** Two-question choice per module, like the real paper: Q(2m-1) a/b and OR Q(2m) a/b */
function paperFor(modules, ranked) {
  const out = [];
  for (const m of modules) {
    const [c1, c2, c3, c4] = ranked.filter((r) => r.module === m).slice(0, 4);
    out.push({
      module: m,
      first: { q: 2 * m - 1, parts: [c1, c4].filter(Boolean) },
      second: { q: 2 * m, parts: [c2, c3].filter(Boolean) }
    });
  }
  return out;
}

function patternOf(papers, ranked) {
  const exam = papers.filter((p) => p.kind === 'exam' && !p.mcq);
  const qs = exam.flatMap((p) => p.questions);
  if (!qs.length) return null;
  const byQ = {};
  for (const p of exam) for (const x of p.questions) (byQ[`${p.id}:${x.q}`] ||= []).push(x);
  const parts = Object.values(byQ).map((v) => v.length);
  const pct = (n) => Math.round((100 * n) / qs.length);
  const levels = {};
  for (const x of qs) levels[x.level] = (levels[x.level] || 0) + 1;
  const repeatedExam = ranked.filter((r) => r.examCount >= 2).reduce((n, r) => n + r.examCount, 0);
  return {
    examPapers: exam.length,
    subQuestions: qs.length,
    twoPartShare: Math.round((100 * parts.filter((n) => n === 2).length) / parts.length),
    threePartShare: Math.round((100 * parts.filter((n) => n >= 3).length) / parts.length),
    levels: Object.fromEntries(Object.entries(levels).sort().map(([k, v]) => [k, pct(v)])),
    diagramShare: pct(qs.filter((x) => /diagram|draw|sketch|illustrat/i.test(x.text)).length),
    problemShare: pct(qs.filter((x) => /\b(apply|solve|find|trace|prove|compute|calculate|program|algorithm|write a)\b/i.test(x.text)).length),
    repeatShare: pct(repeatedExam)
  };
}

const IA_PLANS = {
  '1-2|3-4|5': [[1, 2], [3, 4], [5]],
  '1-2|3-5': [[1, 2], [3, 4, 5]],
  '1-2|3-4|3-5': [[1, 2], [3, 4], [3, 4, 5]],
  '1-2.5|2.5-5': [[1, 2, 3], [3, 4, 5]]
};

export function buildGuide(docs, code, { syllabusSubject = null, iaPlan = '1-2|3-5', diagrams = [] } = {}) {
  const papers = loadPapers(docs, code);
  const mcq = papers.some((p) => p.mcq);
  if (mcq) mcqModules(papers, syllabusSubject);
  const examOrders = [...new Set(papers.filter((p) => p.session).map((p) => p.session.order))].sort();
  dropCommonStems(papers);
  const ranked = cluster(papers)
    .map((c) => summarise(c, examOrders))
    .sort((a, b) => b.score - a.score || (a.module ?? 0) - (b.module ?? 0));
  const allQs = papers.flatMap((p) => p.questions);
  const due = unaskedTopics(syllabusSubject, allQs);
  const df = {};
  for (const x of allQs) for (const w of new Set(matchTokens(x.text))) df[w] = (df[w] || 0) + 1;
  const rare = (w) => (df[w] || 0) <= Math.max(2, allQs.length * 0.08);
  for (const r of ranked) r.diagramId = r.diagram ? matchDiagram(r.text, diagrams, rare)?.id || null : null;
  const examCount = papers.filter((p) => p.kind === 'exam').length;
  const warnings = [];
  if (examCount < 3) warnings.push(`Only ${examCount} past exam paper${examCount === 1 ? '' : 's'} for ${code}: treat "repeated" as a weak signal. Upload more papers for a better guide.`);
  for (const p of papers) {
    if (p.questions.length < (p.mcq ? 30 : 12)) warnings.push(`${p.filename}: only ${p.questions.length} ${p.mcq ? 'questions' : 'sub-questions'} could be read. Re-upload it so OCR can read it again.`);
  }
  const plan = IA_PLANS[iaPlan] || IA_PLANS['1-2|3-5'];
  return {
    code,
    title: SUBJECT_TITLES[code] || syllabusSubject?.title || code,
    mcq,
    papers: papers.map((p) => ({
      filename: p.filename,
      label: p.label,
      kind: p.kind,
      mcq: p.mcq,
      session: p.session?.label || null,
      questions: p.questions.length,
      modules: [...new Set(p.questions.map((q) => q.module).filter(Boolean))].sort((a, b) => a - b),
      duplicates: p.duplicates || []
    })),
    warnings,
    pattern: mcq ? null : patternOf(papers, ranked),
    tiers: {
      must: ranked.filter((r) => r.tier === 'must'),
      repeated: ranked.filter((r) => r.tier === 'repeated'),
      likely: ranked.filter((r) => r.tier === 'likely'),
      once: ranked.filter((r) => r.tier === 'once')
    },
    byModule: [1, 2, 3, 4, 5].map((m) => ({ module: m, questions: ranked.filter((r) => r.module === m) })),
    due,
    // MCQ subjects: 10 most likely questions per module (the paper has 50 one-mark questions)
    external: mcq ? null : paperFor([1, 2, 3, 4, 5], ranked),
    mcqPaper: mcq ? [1, 2, 3, 4, 5].map((m) => ({ module: m, questions: ranked.filter((r) => r.module === m).slice(0, 10) })) : null,
    internal: plan.map((mods, i) => ({
      name: `Internal ${i + 1}`,
      modules: mods,
      paper: mcq ? null : paperFor(mods, ranked),
      top: mods.flatMap((m) => ranked.filter((r) => r.module === m).slice(0, mcq ? 10 : 6))
    })),
    // Diagram questions in rank order, each with its library diagram when one matches
    diagramQuestions: mcq ? [] : ranked.filter((r) => r.diagram || r.figure),
    unassigned: mcq ? ranked.filter((r) => !r.module) : [],
    diagramLibrary: diagrams.map(({ id, module, title, notes, mermaid, source }) => ({ id, module, title, notes, mermaid, source }))
  };
}

/** Subjects that have at least one readable question paper (notes and textbooks are skipped) */
export function listSubjects(docs) {
  const codes = [...new Set(docs.map(docCode).filter((c) => CODE_RE.test(c || '')))];
  return codes
    .map((code) => {
      const papers = loadPapers(docs, code).filter((p) => p.questions.length >= 5);
      return {
        code,
        title: SUBJECT_TITLES[code] || docs.find((d) => docCode(d) === code)?.subjectTitle || code,
        exam: papers.filter((p) => p.kind === 'exam').length,
        model: papers.filter((p) => p.kind === 'model').length,
        sessions: papers.filter((p) => p.session).map((p) => p.session.label)
      };
    })
    .filter((s) => s.exam + s.model > 0)
    .sort((a, b) => a.code.localeCompare(b.code));
}
