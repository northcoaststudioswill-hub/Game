// Button glyphs: every on-screen control hint renders for the device the
// player is actually holding (Xbox pad, keyboard or touch) and swaps live.
// Text can carry tokens like "{jump}" which become glyphs.

const PAD = {
  jump: ['a', 'A'], trick: ['x', 'X'], grab: ['y', 'Y'], grind: ['b', 'B'],
  manual: ['trig', 'LT'], sprint: ['trig', 'RT'], formPrev: ['bump', 'LB'], formNext: ['bump', 'RB'],
  form1: ['dp', '▲'], form2: ['dp', '▶'], form3: ['dp', '◀'], foot: ['dp', '▼'],
  pause: ['sys', '☰'], build: ['sys', '⧉'], camReset: ['stick', 'R3'], move: ['stick', 'LS'], look: ['stick', 'RS'],
  rotL: ['bump', 'LB'], rotR: ['bump', 'RB'], confirm: ['a', 'A'], back: ['b', 'B'], ok: ['a', 'A'], dpad: ['dp', '✚'],
};
const KB = {
  jump: 'Space', trick: 'J', grab: 'E', grind: 'L', manual: 'I', sprint: 'Shift', formPrev: 'Q', formNext: 'R',
  form1: '1', form2: '2', form3: '3', foot: 'F', pause: 'Esc', build: 'B', camReset: 'C', move: 'WASD', look: 'Mouse',
  rotL: 'Z', rotR: 'X', confirm: 'Enter', back: 'Esc', ok: 'Enter', dpad: '↑↓',
};
const TOUCH = {
  jump: 'JUMP', trick: 'TRICK', grab: 'GRAB', grind: 'GRIND', manual: 'MANUAL', sprint: 'PUSH', formPrev: '◀', formNext: '▶',
  form1: '1', form2: '2', form3: '3', foot: 'F', pause: 'II', build: 'BUILD', camReset: '⟲', move: 'stick', look: 'drag',
  rotL: 'TRICK', rotR: 'MANUAL', confirm: 'tap', back: '×', ok: 'tap', dpad: 'tap',
};

let device = 'keyboard';
// face buttons follow the chosen controller layout
const FACE = ['a', 'b', 'x', 'y'];
export function setPadFaces(map) { for (const [a, i] of Object.entries(map)) PAD[a] = [FACE[i], FACE[i].toUpperCase()]; }
export function setPadSticks(swap) { PAD.move = ['stick', swap ? 'RS' : 'LS']; PAD.look = ['stick', swap ? 'LS' : 'RS']; }
export function setGlyphDevice(d) { device = d; }
export function glyphDevice() { return device; }

export function glyph(action, dev = device) {
  if (dev === 'pad') {
    const g = PAD[action]; if (!g) return '';
    return `<span class="gp gp-${g[0]} gp-${g[1].toLowerCase()}">${g[1]}</span>`;
  }
  if (dev === 'touch') return `<kbd class="tk">${TOUCH[action] || action}</kbd>`;
  return `<kbd>${KB[action] || action}</kbd>`;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Escape text, then turn {action} tokens into glyphs.
export function rich(text, dev = device) { return esc(text).replace(/\{(\w+)\}/g, (_, a) => glyph(a, dev)); }
