// Maths in answers. Models write it as LaTeX between dollar signs: $\epsilon$. It is taken out before Markdown reads the text,
// because Markdown would break its _, * and |, and comes back as MathML, which Chrome draws by itself with a font of this Mac.
import katex from 'katex';

const FENCE = /(?<![^\n])[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?(?<fence>`{3,}|~{3,})[^]*?(?:\n[ \t>]*\k<fence>[`~]*|$)/; // also one that is still being written
const CODE = /(?<!`)(?<tick>`+)(?!`)(?:(?!\n[ \t]*\n)[^])*?(?<!`)\k<tick>(?!`)/;
const ESCAPED = /\\[\\$]/;
const BLOCK = /\$\$(?<two>(?:(?!\n[ \t]*\n|\$\$)[^])+)\$\$|\\\[(?<square>(?:(?!\n[ \t]*\n)[^])+?)\\\]|(?<env>\\begin\{(?<name>[a-zA-Z]+\*?)\}[^]+?\\end\{\k<name>\})/;
const INLINE = /\\\((?<round>[^\n]+?)\\\)|\$(?=\S)(?<one>(?:\\.|[^$\\\n])*?(?:\\.|[^\s$\\/:]))\$(?!\d)|\$[ \t]+(?<loose>(?=[^$\n]*\\[a-zA-Z])[^$\n]+?)[ \t]*\$(?!\d)/; // "$5 and $10" is money, and $HOME/$USER is a shell
const STRAY = /\$(?!\d)/;
const PIECES = new RegExp([FENCE, CODE, ESCAPED, BLOCK, INLINE, STRAY].map((r) => r.source).join('|'), 'g');
const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** LaTeX as models write it: with a bare % or _ where TeX wants \% and \_ */
const tidy = (tex) => tex.trim().replace(/(?<!\\)%/g, '\\%').replace(/\\\*/g, '*').replace(/\\(?:text|mathrm|textbf|textit|texttt)\{[^{}]*\}/g, (s) => s.replace(/(?<!\\)[_&#]/g, '\\$&').replace(/\^/g, '\\textasciicircum '));
const MONEY = /^\d[\d,.]*\s+[a-z]{2,}/; // "$5 or 10$"
const made = new Map(); // an answer that is being written is drawn again for every new word
// \epsilon is drawn as the curly letter of the automata books, because the other form looks like the sign for "is in"
export function toMath(tex, block = false) {
  const key = block + tex;
  if (!made.has(key)) {
    let html;
    try { html = katex.renderToString(tidy(tex), { output: 'mathml', displayMode: block, strict: 'ignore', throwOnError: true, macros: { '\\epsilon': '\\varepsilon' } }).replace(/<annotation[^]*?<\/annotation>/, ''); } catch { html = `<code>${escape(tex.trim())}</code>`; }
    made.set(key, block ? `<span class="formula">${html}</span>` : tex.length > 45 ? `<span class="formula long">${html}</span>` : html);
  }
  return made.get(key);
}
/** The same as plain letters, for places that cannot show MathML: "\epsilon" -> "ε" */
export const toLetters = (tex) => toMath(tex).replace(/<[^>]*>/g, '').replace(/&#x?\w+;|&\w+;/g, (e) => ({ '&lt;': '<', '&gt;': '>', '&amp;': '&' })[e] || '').replace(/[\u2061-\u2064\u200b]/g, '').trim();

/** Renders text through `draw` (Markdown to safe HTML), with its maths kept out of the way meanwhile. writing: hide a formula that is still coming in */
export function withMaths(text, draw, writing) {
  const found = [];
  const bare = text.replace(/[\uE000-\uE002]/g, '').replace(PIECES, (all, ...rest) => {
    const g = rest.at(-1), at = rest.at(-3), whole = rest.at(-2);
    const inline = g.round ?? g.one ?? g.loose, block = g.two ?? g.square ?? g.env;
    if ((inline === undefined && block === undefined) || MONEY.test(g.one)) return all === '$' ? '\uE002' : all;
    const alone = /(?:^|\n)[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?$/.test(whole.slice(Math.max(0, at - 40), at)) && /^[ \t]*[.,;]?[ \t]*(?:\n|$)/.test(whole.slice(at + all.length, at + all.length + 40));
    found.push([inline ?? block, block !== undefined && alone]);
    return `\uE000${found.length - 1}\uE001`;
  }).replace(writing ? /\uE002+(?:(?!\n[ \t]*\n)[^\uE002\\])*\\(?:(?!\n[ \t]*\n)[^\uE002])*$/ : /$^/, '').replace(/[^\n]*\uE002[^\n]*/g, (line) => line.replaceAll('\uE002', line.includes('\uE000') ? '' : '$')); // a dollar sign left over beside maths is a slip of the model
  return draw(bare).replace(/(<br>\s*)?\uE000(\d+)\uE001(\s*<br>)?/g, (_, before = '', n, after = '') => (found[n][1] ? toMath(...found[n]) : before + toMath(found[n][0]) + after));
}
