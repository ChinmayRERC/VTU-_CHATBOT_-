export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const plural = (n, word) => `${n.toLocaleString('en-IN')} ${word}${n === 1 ? '' : 's'}`;
export const tidy = (x) => String(Math.round(x * 10) / 10);
export const clip = (text, n) => (text.length > n ? `${text.slice(0, n).trimEnd()}…` : text);
export const NOT_RUNNING = 'The Vault app is not running. Open it again, then retry.';
export async function api(path, options) {
  const r = await fetch(path, options).catch((e) => { throw e.name === 'AbortError' ? e : new Error(NOT_RUNNING); });
  const j = await r.json().catch(() => ({ error: r.status === 502 || r.status === 500 ? NOT_RUNNING : `The Vault answered with HTTP ${r.status}.` }));
  if (!r.ok) throw new Error(j.error || `The Vault answered with HTTP ${r.status}.`);
  return j;
}
export const post = (path, body) => api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
