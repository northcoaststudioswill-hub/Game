/* UI: the smallest pieces. An element, a button as it looks in your hand, a slip of paper with that button on its stub. */
export const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; if (parent) parent.append(e); return e; };
export const html = (s, parent) => { const t = document.createElement('template'); t.innerHTML = s.trim(); const e = t.content.firstChild; if (parent) parent.append(e); return e; };
export const off = (e, on) => { if (e.classList.contains('hid') !== !!on) e.classList.toggle('hid', !!on); };
const P = (d, more = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${more}>${d}</svg>`, LINE = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const DRAWN = {
  'Left mouse': ['m', P('<path d="M12 2.6a6.6 6.6 0 0 0-6.6 6.6v5.6a6.6 6.6 0 0 0 13.2 0V9.2A6.6 6.6 0 0 0 12 2.6Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M11.2 2.6A6.6 6.6 0 0 0 5.4 9.2v1.6h5.8Z" fill="currentColor"/>')],
  'Right mouse': ['m', P('<path d="M12 2.6a6.6 6.6 0 0 0-6.6 6.6v5.6a6.6 6.6 0 0 0 13.2 0V9.2A6.6 6.6 0 0 0 12 2.6Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12.8 2.6a6.6 6.6 0 0 1 5.8 6.6v1.6h-5.8Z" fill="currentColor"/>')],
  Cross: ['r', P('<path d="m6 6 12 12M18 6 6 18"/>', LINE)], Circle: ['r', P('<circle cx="12" cy="12" r="7"/>', LINE)], Square: ['r', P('<path d="M6 6h12v12H6z"/>', LINE)], Triangle: ['r', P('<path d="M12 5 19.4 18H4.6z"/>', LINE)],
  View: ['r', P('<path d="M4.5 6.5h9v7h-9zM10.5 10.5h9v7h-9z"/>', LINE)], Menu: ['r', P('<path d="M5 7.4h14M5 12h14M5 16.6h14"/>', LINE)], Options: ['r', P('<path d="M5 7.4h14M5 12h14M5 16.6h14"/>', LINE)], Create: ['r', P('<path d="M7 5v5M12 3v6M17 5v5M5 13h14v6H5z"/>', LINE)], Minus: ['r', P('<path d="M5 12h14"/>', LINE)], Plus: ['r', P('<path d="M5 12h14M12 5v14"/>', LINE)]
};
/* how this action's button looks in the player's hand. Nothing on glass: there the slip itself is the button */
/* a slip that is held: a finger is a finger, and the mouse must not make the game think it is a phone */
export function press(input, b, act) { const go = (e, on) => { if (e.pointerType === 'touch') input.touch(act, on); else input.sim(act, on ? 1 : 0); b.classList.toggle('dn', on); }; b.onpointerdown = e => { e.preventDefault(); go(e, true); const up = q => { if (q.pointerId !== e.pointerId) return; removeEventListener('pointerup', up); removeEventListener('pointercancel', up); go(e, false); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); /* on the window: the slip is often gone by the time the finger lifts */ }; b.onpointerleave = e => go(e, false); }
export function key(input, act) {
  const n = input.label(act); if (!n) return null; const d = DRAWN[n], pad = input.device === 'pad', e = document.createElement('span'); e.className = 'key ' + (d ? 'k' + d[0] : pad ? /^[ABXY]$/.test(n) ? 'kr' : 'kb' : 'kc'); e.setAttribute('aria-label', n); if (d) e.innerHTML = d[1]; else e.textContent = n; return e;
}
/* a button somebody else has written as a word, drawn the way ours are */
export function dress(input, e) { const n = e.textContent, d = DRAWN[n]; if (e.hasAttribute('aria-label')) return; e.setAttribute('aria-label', n); if (d) { e.classList.add('k' + d[0]); e.innerHTML = d[1]; } else e.classList.add(input.device === 'pad' ? /^[ABXY]$/.test(n) ? 'kr' : 'kb' : 'kc'); }
/* a slip off the pad: the stub has the button, the rest says what it does. held: it inks over while it is held down */
export function slip(input, parent, act, words, run, { held = '', cls = '' } = {}) {
  const b = el('button', 'slip tk-slip ' + cls, parent), k = act && key(input, act); if (held !== false && held !== '') { b.classList.add('holds'); b.bar = el('i', 'ink', b); } if (k) { const s = el('span', 'stub', b); s.append(k); if (k.textContent.length > 3) b.classList.add('long'); } else b.classList.add('nostub'); el('span', 'tk-do', b, words);
  if (held) el('span', 'held', b, held); if (held !== '') press(input, b, act); else b.onclick = e => { e.stopPropagation(); run(); }; return b;
}
