import { useSyncExternalStore } from 'react';

/** A value that screens can follow. `use(pick)` redraws only when the picked part changes. */
export function store(value) {
  const watching = new Set();
  const follow = (f) => (watching.add(f), () => watching.delete(f));
  const self = {
    get: () => value,
    set(next) { value = next; watching.forEach((f) => f()); },
    patch: (part) => self.set({ ...value, ...part }),
    use: (pick = (v) => v) => useSyncExternalStore(follow, () => pick(value)),
  };
  return self;
}

export function readSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved) ?? fallback;
  } catch {
    return fallback;
  }
}
/** False when the browser has no room left */
export function writeSaved(key, value) {
  try { localStorage.setItem(key, typeof value === 'string' && key === 'vtu_lm_studio_url' ? value : JSON.stringify(value)); return true; } catch { return false; }
}
