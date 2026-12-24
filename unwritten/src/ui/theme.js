// The interface's design language, shared by every panel.
//
// It borrows from the two visual languages of the game. From Sedimentary Reality: rules drawn as
// thin stacked strata (three hairlines, fading), warm umber ground, ivory type. From Contour
// Anatomy: line-drawn icons with an amber core, and amber reserved for what is alive or chosen.
// Type is a book serif for everything read, small caps with wide tracking for labels, and a plain
// sans only inside key glyphs. Corners are nearly square; panels are dark glass with a hairline.

export const CSS = `
:root {
  --uw-ink: #140f0b; --uw-ink-rgb: 20,15,11;
  --uw-umber: rgba(28,20,14,0.78); --uw-umber-soft: rgba(28,20,14,0.52);
  --uw-ivory: #f4e8cf; --uw-ivory-dim: rgba(244,232,207,0.62); --uw-ivory-faint: rgba(244,232,207,0.22);
  --uw-amber: #f2c56b; --uw-amber-hot: #ffe2a3; --uw-amber-line: rgba(242,197,107,0.38); --uw-amber-wash: rgba(242,197,107,0.14);
  --uw-serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
  --uw-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --uw-safe-t: max(14px, env(safe-area-inset-top)); --uw-safe-b: max(14px, env(safe-area-inset-bottom));
  --uw-safe-l: max(14px, env(safe-area-inset-left)); --uw-safe-r: max(14px, env(safe-area-inset-right));
  --uw-ease: cubic-bezier(.2,.7,.2,1);
}
.uw-panel { position: relative; background: linear-gradient(180deg, rgba(34,25,18,0.84), rgba(22,16,12,0.78)); border: 1px solid var(--uw-amber-line);
  box-shadow: 0 18px 50px -20px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,236,200,0.05); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border-radius: 3px; color: var(--uw-ivory); }
.uw-panel::before, .uw-panel::after { content: ''; position: absolute; left: 10px; right: 10px; height: 5px; pointer-events: none;
  background: linear-gradient(var(--uw-amber-line), var(--uw-amber-line)) 0 0 / 100% 1px no-repeat,
              linear-gradient(rgba(242,197,107,0.2), rgba(242,197,107,0.2)) 8% 2px / 84% 1px no-repeat,
              linear-gradient(rgba(242,197,107,0.09), rgba(242,197,107,0.09)) 18% 4px / 64% 1px no-repeat; }
.uw-panel::before { top: -7px; } .uw-panel::after { bottom: -7px; transform: scaleY(-1); }
.uw-label { font: 600 10.5px/1 var(--uw-sans); letter-spacing: 0.28em; text-transform: uppercase; color: var(--uw-amber); }
.uw-strata { height: 7px; width: 100%; background:
  linear-gradient(90deg, transparent, var(--uw-amber) 30%, var(--uw-amber) 70%, transparent) 0 0 / 100% 1px no-repeat,
  linear-gradient(90deg, transparent 12%, rgba(242,197,107,0.45) 40%, rgba(242,197,107,0.45) 60%, transparent 88%) 0 3px / 100% 1px no-repeat,
  linear-gradient(90deg, transparent 26%, rgba(242,197,107,0.2) 45%, rgba(242,197,107,0.2) 55%, transparent 74%) 0 6px / 100% 1px no-repeat; }
.uw-kc { flex: none; min-width: 24px; height: 24px; padding: 0 6px; border-radius: 4px; border: 1px solid var(--uw-amber-line); background: rgba(242,197,107,0.08);
  color: var(--uw-amber-hot); display: inline-flex; align-items: center; justify-content: center; font: 600 11.5px/1 var(--uw-sans); letter-spacing: 0.02em; box-shadow: inset 0 -2px 0 rgba(242,197,107,0.14); }
.uw-kc.round { border-radius: 50%; padding: 0; width: 24px; }
.uw-kc svg { width: 13px; height: 13px; }
.uw-btn { pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; cursor: pointer; user-select: none; -webkit-user-select: none;
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 46px; padding: 0 16px; border: 0; border-left: 2px solid transparent; background: transparent;
  color: var(--uw-ivory); font: 400 17px/1.2 var(--uw-serif); letter-spacing: 0.04em; text-align: left; transition: background .18s, border-color .18s, color .18s, padding .25s var(--uw-ease); }
.uw-btn:hover, .uw-btn.focus { background: linear-gradient(90deg, var(--uw-amber-wash), transparent 85%); border-left-color: var(--uw-amber); color: var(--uw-amber-hot); padding-left: 20px; }
.uw-btn[disabled] { opacity: 0.35; pointer-events: none; }
.uw-btn small { margin-left: auto; font: italic 400 13px/1 var(--uw-serif); color: var(--uw-ivory-dim); letter-spacing: 0; }
.uw-scroll { overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(242,197,107,0.3) transparent; }
.uw-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--uw-amber); box-shadow: 0 0 0 3px rgba(242,197,107,0.18); }
@keyframes uw-breathe { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
@keyframes uw-rise { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .uw-btn { transition: none } }
`;

let injected = false;
/** Inject the shared styles once, then any module's own. */
export function style(css) {
  if (!injected) { injected = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  if (css) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
}

/** Line icons on a 24 grid: drawn like the character, with strokes not fills. */
const P = {
  plumb: '<path d="M12 3 v7"/><path d="M9 10 h6 l-0.6 4 L12 21 L9.6 14 Z"/><path d="M9.4 12.4 h5.2"/>',
  strike: '<path d="M5 19 L15 9"/><path d="M12 5 l7 7"/><path d="M15 9 l4 -4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  fire: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  jump: '<path d="M6 13 l6 -6 l6 6"/><path d="M8 18 l4 -4 l4 4"/>',
  dodge: '<path d="M4 15c3-6 9-8 15-6"/><path d="M16 5l3 4-4 3"/><path d="M5 19h6" opacity=".6"/>',
  crouch: '<path d="M6 7 l6 6 l6 -6"/><path d="M5 18h14"/>',
  reach: '<path d="M8 13V6.5a1.5 1.5 0 013 0V12"/><path d="M11 11V5a1.5 1.5 0 013 0v6"/><path d="M14 11V6.5a1.5 1.5 0 013 0V14c0 4-2.5 6-5.5 6S7 18.5 5.6 16l-1.4-2.6a1.5 1.5 0 012.5-1.6L8 13"/>',
  wave: '<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-2"/><path d="M2 17c2.5-3 5-3 7.5 0" opacity=".5"/>',
  focus: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2"/>',
  ray: '<path d="M3 15h8l2-3h5"/><path d="M13 12l2-3h4"/><path d="M18 12h3M19 9h2" opacity=".6"/><rect x="5" y="15" width="4" height="4" rx="1"/>',
  write: '<path d="M4 19l3-1 11-11-2-2L5 16z"/><path d="M14 7l2 2"/><path d="M4 21h9M15 21h5" opacity=".6"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  journal: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/><path d="M9 8h6M9 11h4" opacity=".6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M14 6l-6 6 6 6"/>',
  sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/>',
  look: '<circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>',
  touch: '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
};
export function icon(name, size = 24) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

/** Gamepad face buttons as glyphs (Xbox layout). */
export const PAD_GLYPH = { A: 'A', B: 'B', X: 'X', Y: 'Y', Start: '☰', Back: '⧉', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', L3: 'L3', R3: 'R3' };

/** A key glyph for a device: keyboard key, gamepad button or a touch dot. */
export function keycap(device, k) {
  if (device === 'touch') return '<span class="uw-kc round"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="currentColor"/></svg></span>';
  return `<span class="uw-kc${device === 'gamepad' && k.length === 1 ? ' round' : ''}">${k}</span>`;
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * A first note drawn as it would be cut into stone: three strata lines and the notes on them,
 * joined by a contour. Empty notes (the Silent One) draw the strata and a ring with nothing in it.
 */
export function noteGlyph(notes, colour = '#f2c56b', w = 120, h = 40, asChord = null) {
  const lines = [0.3, 0.55, 0.8].map((f, i) => `<path d="M2 ${h * f} H${w - 2}" stroke="rgba(242,197,107,${0.32 - i * 0.08})" stroke-width="1"/>`).join('');
  if (!notes || !notes.length) return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${lines}<circle cx="${w / 2}" cy="${h * 0.55}" r="6" fill="none" stroke="${colour}" stroke-width="1.2" stroke-dasharray="2 3"/></svg>`;
  const chord = asChord ?? notes.length > 3, n = notes.length;
  const pts = notes.map((v, i) => [chord ? w / 2 + (i - (n - 1) / 2) * 4 : 16 + (i * (w - 32)) / Math.max(1, n - 1), h * (0.86 - v * 0.1)]);
  const curve = chord ? '' : `<path d="M${pts.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="${colour}" stroke-width="1" opacity="0.55"/>`;
  const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${chord ? 3.4 : 4}" fill="${colour}"/><circle cx="${x}" cy="${y}" r="${chord ? 6 : 7.5}" fill="none" stroke="${colour}" stroke-width="0.8" opacity="0.5"/>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${lines}${curve}${dots}</svg>`;
}
