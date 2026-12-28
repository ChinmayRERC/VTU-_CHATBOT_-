import test from 'node:test'; import assert from 'node:assert/strict'; import { marked } from 'marked';
import { withMaths, toLetters, toMath } from './maths.js';
const html = (t) => withMaths(t, (s) => marked.parse(s, { gfm: true, breaks: true }));
const seen = (t) => html(t).replace(/<[^>]*>/g, '').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
test('symbols replace the code, and a stray dollar sign goes', () => {
  assert.equal(seen('$\\epsilon$-Transitions ($\\epsilon$-NFA)$'), 'ε-Transitions (ε-NFA)');
  assert.equal(seen('### 3. $\\epsilon$-Transitions ($\\epsilon$-NFA)$'), '3. ε-Transitions (ε-NFA)');
  assert.match(seen('**$g(n)$ (Past Cost):** cost of $n$th node'), /^g\(n\) \(Past Cost\): cost of nth node$/); assert.match(html('**$g(n)$ (Past Cost):** x'), /<strong><span/);
  assert.equal(seen('Fact $ \\rightarrow $ New, \\(a\\) and \\(b\\)'), 'Fact → New, a and b');
});
test('money, shells and code stay as they are', () => {
  for (const t of ['It costs $5 and $10.', 'Pay $5 or 10$', 'cd $HOME/$USER', 'echo $PATH:$HOME', 'only one $ here', 'awk prints $1, $2 and $NF']) assert.equal(seen(t), t);
  assert.equal(seen('`$x$` and `$HOME` with $y$'), '$x$ and $HOME with y'); assert.equal(seen('Cost \\$5 for $n$'), 'Cost $5 for n'); assert.equal(seen('$n$ items at $5'), 'n items at $5');
  assert.match(html('```sh\necho $A$ $$\n```\n$x$'), /<code class="language-sh">echo \$A\$ \$\$\n<\/code>/); assert.match(html('```sh\necho $A$'), /echo \$A\$/); assert.match(html('- a\n  ```c\n  "$x$"\n  ```'), /\$x\$/);
});
test('tables, blocks and lists hold together', () => {
  assert.equal(html('| a | b |\n|---|---|\n| $|V|$ | $x_1 * y_2 * z$ |').match(/<td>/g).length, 2);
  assert.match(html('Sum:\n$$\n\\sum_{i=1}^{n} i\n$$\nDone'), /Sum:<span class="formula"><span class="katex"><math[^>]*display="block"[^]*<\/span><\/span>Done/); assert.match(html('so $$x^2$$ holds'), /so <span class="katex"><math xmlns="[^"]*"><semantics>/);
  assert.match(html('1. a\n   $$x = 1$$\n2. b'), /<ol>[^]*formula[^]*<li>b/); assert.match(html('\\[ a \\]'), /formula/); assert.match(html('\\begin{align} a &= b \\\\ c &= d \\end{align}'), /<mtable/);
});
test('slips are repaired, and what cannot be read is shown as written', () => {
  assert.match(seen('$\\text{is_a}(x) \\ge 50%$'), /is_a\(x\) *≥ *50%/); assert.equal(html('$\\nosuch{x}$'), '<p><code>\\nosuch{x}</code></p>\n'); assert.match(html('$\\bad<img src=x onerror=a>$'), /&#60;img/); assert.doesNotMatch(toMath('\\href{javascript:alert(1)}{x}'), /href=/);
  assert.match(seen('$T \\text{ ^ } E$'), /T *\^ *E/); assert.equal(toLetters('q_0 \\to \\epsilon'), 'q0→ε');
});
test('a formula that is still being written waits until it is whole', () => {
  const w = (t) => withMaths(t, (s) => marked.parse(s), true).replace(/<[^>]*>/g, '').trim();
  assert.equal(w('An $\\epsilon$-NFA has $\\del'), 'An ε-NFA has'); assert.equal(w('So:\n\n$$\\hat{\\delta}(q,\nwa'), 'So:'); assert.equal(w('It costs $5 or $'), 'It costs $5 or $'); assert.equal(w('$\\epsilon$-NFA)'), 'ε-NFA)');
});
