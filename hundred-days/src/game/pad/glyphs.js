/**
 * Buttons and keys, drawn. `Glyphs.html(action)` gives a small picture as big as the words round it (`.gl`, 1.7em tall);
 * it carries data-glyph, and every one on the page is drawn again when the player swaps device or changes a button.
 * Inside a [data-device="pad"] or "keyboard" they are always that device's. An empty <i data-glyph="act"></i> in the page is filled in the same way.
 *
 * Besides the actions: stick, look, nav (d-pad), confirm, back, alt1, alt2, tabL, tabR (menus), and `b:4` for a certain button.
 */
import { ART } from './touch.js';
import { MENU, SHORT, BUTTONS, ALIAS } from './actions.js';

const CSS = `.gl { display: inline-flex; height: 1.7em; vertical-align: -.5em; font-style: normal; flex: none; } .gl svg { height: 100%; width: auto; display: block; overflow: visible; } .gl.hold svg { filter: drop-shadow(0 .14em 0 #c1934c); } [data-glyph]:empty { display: none; }`;
/* Letters as strokes, 9 by 12, so that they look the same on every machine. */
const L = { A: 'M0 12L4.7 0L9.4 12M1.7 7.9H7.7', B: 'M.6 0V12H5a3.2 3.2 0 0 0 0-6.4H.6M.6 0H4.4a2.8 2.8 0 0 1 0 5.6', X: 'M.4 0L9 12M9 0L.4 12', Y: 'M.3 0L4.7 5.8V12M9.1 0L4.7 5.8', L: 'M.8 0V12H7', R: 'M.8 12V0H4.6a3.3 3.3 0 0 1 0 6.6H.8M4.6 6.6L8 12', T: 'M0 0H8.6M4.3 0V12' };
export const WORDS_OF = (t, x, y, k, col, w) => word(t, x, y, k, col, w);
const word = (t, x, y, k, col, w = 2.4) => [...t].map((c, i) => `<path d="${L[c]}" transform="translate(${x + i * 11 * k} ${y}) scale(${k})" fill="none" stroke="${col}" stroke-width="${w / k}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const FACE = { A: ['#2c7a2a', '#1c5420'], B: ['#b52d22', '#7d1c16'], X: ['#2459ad', '#173c78'], Y: ['#8a6400', '#5e4300'] };
const RIM = '#0c0806', DARK = '#2b231d', PALE = '#fff6df', BRASS = '#f3d68f';
const svg = (w, body) => ({ w, svg: `<svg viewBox="0 0 ${w} 32" aria-hidden="true">${body}</svg>` });
const body = (d) => `<path d="${d}" fill="${DARK}" stroke="${RIM}" stroke-width="1.5"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.4" transform="translate(0 .3)"/>`;
const CROSS = 'M12 3.500h8a1.500 1.500 0 0 1 1.500 1.500v5.500h5.500a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500h-5.500v5.500a1.500 1.500 0 0 1-1.500 1.500h-8a1.500 1.500 0 0 1-1.500-1.500v-5.500h-5.500a1.500 1.500 0 0 1-1.500-1.500v-8a1.500 1.500 0 0 1 1.500-1.500h5.500v-5.500a1.500 1.500 0 0 1 1.500-1.500z';
const stick = (l, extra) => `<circle cx="16" cy="16" r="14.500" fill="#15100c" stroke="${RIM}" stroke-width="1.500"/><circle cx="16" cy="16" r="13.700" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.200"/><circle cx="16" cy="16" r="9.300" fill="${DARK}" stroke="#fff" stroke-opacity=".3"/>${word(l, 12.600, 11.200, 0.8, PALE, 2.200)}${extra || ''}`;
const ARROWS = [0, 90, 180, 270].map((a) => `<path d="M16 2.600l2.400 2.800h-4.800z" fill="${BRASS}" transform="rotate(${a} 16 16)"/>`).join('');
/** One button of the controller, by its place in the standard order. */
export function buttonArt(i) {
  const n = SHORT[i];
  if (i < 4) return svg(32, `<defs><radialGradient id="gl${n}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${FACE[n][0]}"/><stop offset="1" stop-color="${FACE[n][1]}"/></radialGradient></defs><circle cx="16" cy="16" r="14.500" fill="${FACE[n][0]}" stroke="${RIM}" stroke-width="1.500"/><circle cx="16" cy="16" r="13.500" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.500"/>${word(n, 11.300, 10, 1, '#fff', 2.700)}`);
  if (i < 6) return svg(42, body(i === 4 ? 'M13 5.500H37a3.500 3.500 0 0 1 3.500 3.500V23a3.500 3.500 0 0 1-3.500 3.500H5A3.500 3.500 0 0 1 1.500 23V17C1.500 10 6 5.500 13 5.500z' : 'M29 5.500H5a3.500 3.500 0 0 0-3.500 3.500V23a3.500 3.500 0 0 0 3.500 3.500H37a3.500 3.500 0 0 0 3.500-3.500V17C40.500 10 36 5.500 29 5.500z') + word(n, 11.500, 10.200, 0.98, PALE));
  if (i < 8) return svg(38, body(i === 6 ? 'M20 1.500h8.500a4 4 0 0 1 4 4V26.500a4 4 0 0 1-4 4H9.500a4 4 0 0 1-4-4V16C5.500 7 11 1.500 20 1.500z' : 'M18 1.500H9.500a4 4 0 0 0-4 4V26.500a4 4 0 0 0 4 4H28.500a4 4 0 0 0 4-4V16C32.500 7 27 1.500 18 1.500z') + word(n, 9.800, 11.500, 0.94, PALE));
  if (i === 8 || i === 9) return svg(32, `<circle cx="16" cy="16" r="14.500" fill="${DARK}" stroke="${RIM}" stroke-width="1.500"/><circle cx="16" cy="16" r="13.500" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.300"/>${i === 8 ? `<g fill="${DARK}" stroke="${PALE}" stroke-width="1.900"><rect x="9" y="9.500" width="10" height="8.500" rx="1"/><rect x="13" y="13.500" width="10" height="8.500" rx="1"/></g>` : `<path d="M9.500 11h13M9.500 16h13M9.500 21h13" stroke="${PALE}" stroke-width="2.300" stroke-linecap="round"/>`}`);
  if (i < 12) return svg(32, stick(i === 10 ? 'L' : 'R', `<path d="M10.500 1.200h11L16 7z" fill="${BRASS}" stroke="${RIM}"/>`));
  return svg(32, `${body(CROSS)}<g transform="rotate(${[0, 180, 270, 90][i - 12]} 16 16)"><path d="M12.300 4.500h7.400q.8 0 .8.800v6.200L16 14.500l-4.500-3V5.300q0-.8.800-.8z" fill="${BRASS}"/><path d="M16 6.500l2.500 3.200h-5z" fill="${DARK}"/></g>`);
}
const NAV = svg(32, `${body(CROSS)}${[0, 90, 180, 270].map((a) => `<path d="M16 5.500l2.800 3.600h-5.600z" fill="${BRASS}" transform="rotate(${a} 16 16)"/>`).join('')}`);
const STICKS = [svg(32, stick('L', ARROWS)), svg(32, stick('R', ARROWS))];
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function keycap(t) { const w = Math.max(30, Math.round(16 + [...t].reduce((s, c) => s + (/[MW@]/.test(c) ? 14 : /[il1.,'[\]]/.test(c) ? 6.5 : 10), 0))); return svg(w, `<rect x="1" y="2" width="${w - 2}" height="28.500" rx="5" fill="#b99d68" stroke="#6d4a1f" stroke-width="1.300"/><rect x="2.400" y="2.700" width="${w - 4.800}" height="23.800" rx="4" fill="#efe2c8"/><text x="${w / 2}" y="20.500" text-anchor="middle" font-family="Alegreya Sans, Avenir Next, Segoe UI, system-ui, sans-serif" font-weight="700" font-size="17" fill="#2a1d13">${esc(t)}</text>`); }
function mouse(k) { const lit = '#c0563f', d = 'M16 2.500a9 9 0 0 1 9 9v9a9 9 0 0 1-18 0v-9a9 9 0 0 1 9-9z'; return svg(32, `<path d="${d}" fill="#efe2c8" stroke="#6d4a1f" stroke-width="1.500"/>${k === 0 ? `<path d="M15.300 3.300v9.700H7.800v-1.500a8.200 8.200 0 0 1 7.500-8.200z" fill="${lit}"/>` : k === 2 ? `<path d="M16.700 3.300v9.700h7.500v-1.500a8.200 8.200 0 0 0-7.500-8.200z" fill="${lit}"/>` : ''}<path d="M7 13.500H25M16 3v10.500" stroke="#6d4a1f" stroke-width="1.300" fill="none"/><rect x="14.300" y="6" width="3.400" height="6" rx="1.700" fill="${k === 1 || k === 'wheel' ? lit : '#6d4a1f'}"/>${k === 'drag' ? '<path d="M3.500 17l-2.500 2 2.500 2M28.500 17l2.500 2-2.500 2" fill="none" stroke="#c1934c" stroke-width="1.800"/>' : ''}`); }

const KEYNAMES = { Escape: 'Esc', Space: 'Space', Enter: 'Enter', NumpadEnter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', Tab: 'Tab', CapsLock: 'Caps', Backspace: 'Back', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: '’', Comma: ',', Period: '.', Slash: '/', Backslash: '\\', IntlBackslash: '\\', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', PageUp: 'PgUp', PageDown: 'PgDn', Delete: 'Del', Mouse0: 'left button', Mouse1: 'middle button', Mouse2: 'right button', Mouse3: 'side button', Mouse4: 'side button' };
const MENU_KEY = { confirm: 'Enter', back: 'Escape', alt1: 'KeyJ', alt2: 'KeyT', tabL: 'BracketLeft', tabR: 'BracketRight', leave: 'Escape', spare: 'Digit1', wind: 'Digit2', still: 'Digit3', cancel: 'Escape' };
const TOUCH = { act: 'the hand', leap: 'Jump', strike: 'Strike', dodge: 'Dodge', guard: 'Guard', wheel: 'the ring of dots', next: 'the arrows', run: 'the stick, past its rim', confirm: 'a tap', back: '✕', leave: 'Jump', stick: 'your left thumb', look: 'your right thumb', info: 'the clock', satchel: 'the satchel', map: 'the satchel', tasks: 'the satchel', spare: 'Let be', wind: 'Wind', still: 'Still' };
/** The round buttons under the thumb, small, for the middle of a sentence. */
const thumb = (a) => ({ w: 32, svg: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.500" fill="#1a120d" stroke="#c1934c" stroke-width="2"/><g transform="translate(16 16) scale(.5)" fill="none" stroke="#f3d68f" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round">${ART[a].replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/class="f"/g, 'fill="#f3d68f" stroke="none"')}</g></svg>` });

export class Glyphs {
  constructor(input) {
    this.I = input; this.map = null; this.img = new Map(); const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    // the letters on their own keyboard, where the browser will say
    try { navigator.keyboard?.getLayoutMap?.().then((m) => { this.map = m; this.refresh(); }, () => {}); } catch (e) { /* */ }
  }
  keyName(c) { if (KEYNAMES[c] && !(this.map?.get(c) && /^(Back|Int|Br|Sem|Q|Com|Per|Sl|Min|Eq)/.test(c))) return KEYNAMES[c]; const m = this.map?.get(c); return m ? m.toUpperCase() : KEYNAMES[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '); }
  /** Which button that is now, or -1. */
  button(a) { if (a.startsWith('b:')) return +a.slice(2); if (a in MENU) return MENU[a]; return this.I.bindings.button(a === 'leave' ? 'leap' : a); }
  code(a) { if (a in MENU_KEY) return MENU_KEY[a]; const k = this.I.bindings.keys(a); return (a === 'prev' ? this.I.bindings.keys('next') : k)[0] || null; }
  art(a, mode = this.I.mode) {
    const swap = this.I.bindings.dev.swap;
    if (mode === 'pad' || a.startsWith('b:')) { if (a === 'stick' || a === 'look') return STICKS[(a === 'look') !== swap ? 1 : 0]; if (a === 'nav') return NAV; if (a === 'scroll') return STICKS[1]; const b = this.button(a); return b >= 0 ? buttonArt(b) : keycap('–'); }
    if (mode === 'touch') { const k = a === 'parry' ? 'guard' : a === 'leave' ? 'leap' : a; if (ART[k] || ART[ALIAS[k]]) return thumb(ART[k] ? k : ALIAS[k]); return keycap((TOUCH[a] || TOUCH[ALIAS[a]] || 'Tap').replace(/^(the|your|a) /, '')); }
    if (a === 'stick') return keycap(['fwd', 'left', 'bwd', 'right'].map((k) => this.keyName(this.I.bindings.keys(k)[0])).join('')); if (a === 'look') return mouse('drag'); if (a === 'scroll') return mouse('wheel'); if (a === 'nav') return keycap('↑ ↓');
    const c = this.code(a); return c?.startsWith('Mouse') ? mouse(+c.slice(5)) : keycap(c ? this.keyName(c) : '–');
  }
  /** Short words for it, for the middle of a sentence. */
  label(a, mode = this.I.mode) {
    const swap = this.I.bindings.dev.swap;
    if (mode === 'pad') { if (a === 'stick' || a === 'look') return `${(a === 'look') !== swap ? 'right' : 'left'} stick`; if (a === 'nav') return 'd-pad'; if (a === 'scroll') return 'right stick'; return SHORT[this.button(a)] || '–'; }
    if (mode === 'touch') return TOUCH[a] || TOUCH[ALIAS[a]] || 'the button';
    if (a === 'stick') return ['fwd', 'left', 'bwd', 'right'].map((k) => this.keyName(this.I.bindings.keys(k)[0])).join(''); if (a === 'look') return 'the mouse'; if (a === 'nav') return 'the arrows'; const c = this.code(a); return c ? this.keyName(c) : '–';
  }
  html(a, o = {}) { const g = this.art(a); return `<i class="gl${o.hold ? ' hold' : ''}" data-glyph="${a}" role="img" aria-label="${esc(this._aria(a))}">${g.svg}</i>`; }
  _aria(a, mode = this.I.mode) { if (mode === 'pad' && a !== 'stick' && a !== 'look' && a !== 'nav' && a !== 'scroll') return BUTTONS[this.button(a)] || ''; return this.label(a, mode); }
  /** {strike} in a line becomes its picture. */
  say(t) { return t.replace(/\{([a-z][\w:]*)\}/gi, (_, a) => this.html(a)); }
  /** {strike} in a line becomes its name. */
  plain(t) { return t.replace(/\{([a-z][\w:]*)\}/gi, (_, a) => this.label(a)); }
  /** Draw it on a canvas: the middle at x, y, as tall as h. Returns how wide it is. */
  paint(g, a, x, y, h) {
    const art = this.art(a), w = (h * art.w) / 32; let im = this.img.get(art.svg);
    if (!im) { im = new Image(); im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${art.w * 4}" height="128" `))}`; this.img.set(art.svg, im); }
    if (im.complete && im.naturalWidth) g.drawImage(im, x - w / 2, y - h / 2, w, h); return w;
  }
  refresh(root = document) { for (const e of root.querySelectorAll('[data-glyph]')) { const a = e.dataset.glyph; if (!a) continue; const m = e.closest('[data-device]')?.dataset.device, s = this.art(a, m).svg; if (e._gl !== s) { e._gl = s; e.innerHTML = s; e.classList.add('gl'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', this._aria(a, m)); } } for (const e of root.querySelectorAll('[data-glyph-name]')) e.textContent = this.label(e.dataset.glyphName); }
}
