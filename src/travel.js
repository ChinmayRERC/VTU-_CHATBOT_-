// Moving around. The city does the showing: towers rise and sink, and the camera flies. The words beside it slide in.
import { flushSync } from 'react-dom';
import { view, play, say, setDesk } from './state.js';
import { find, semOf } from './vault.js';
import { latest } from './chats.js';
import { sound } from './reward.js';
import { calm } from './lib.js';

/** to: { id, page }. Resolves to true when the page has changed. */
export async function go(to) {
  const was = view.get(), next = { page: 'map', pick: null, ...to }, map = document.getElementById('map');
  if (was.id === next.id && was.page === next.page) return true;
  flushSync(() => { setDesk({ open: false, id: latest(next.id)?.id ?? null }); say(''); });
  flushSync(() => view.set(next));
  if (typeof next.id === 'number' || find(next.id)) play((g) => { g.current = next.id; });
  map.scrollTop = 0;
  const side = Math.sign(semOf(next.id) - semOf(was.id)) || (typeof next.id === 'string' ? 1 : -1);
  if (!calm()) {
    map.querySelectorAll('.start, .extra, .page').forEach((n) => {
      n.getAnimations().forEach((a) => a.cancel()); // a quick second press must not leave the page faded out
      n.animate([{ opacity: 0, transform: n.className === 'page' ? 'translateY(40px)' : `translateX(${side * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
  }
  if (document.activeElement === document.body) map.focus({ preventScroll: true }); // the button that was pressed has gone
  return true;
}
/** Opens a semester or a subject, with one of its modules (by position) already chosen */
export async function open(id, module) {
  if (await go({ id }) && module !== undefined) pick(module, true);
}
export function pick(i, keep) {
  const v = view.get(), next = v.pick === i && !keep ? null : i;
  if (next !== null) sound('tap');
  view.set({ ...v, pick: next });
}
