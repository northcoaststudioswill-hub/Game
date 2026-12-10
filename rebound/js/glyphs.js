// Button glyphs: every on-screen control hint renders for the device the
// player is actually holding (Xbox controller or touch) and swaps live.
// Text can carry tokens like "{jump}" which become glyphs.

const PAD = {
  jump: ['a', 'A'], trick: ['x', 'X'], grab: ['y', 'Y'], grind: ['b', 'B'],
  manual: ['trig', 'LT'], sprint: ['trig', 'RT'], formPrev: ['bump', 'LB'], formNext: ['bump', 'RB'],
  form1: ['dp', '▲'], form2: ['dp', '▶'], form3: ['dp', '◀'], foot: ['dp', '▼'], form4: ['dp', '▼'], form5: ['bump', 'RB'],
  pause: ['sys', '☰'], build: ['sys', '⧉'], camReset: ['stick', 'L3'], focus: ['stick', 'R3'], move: ['stick', 'LS'], look: ['stick', 'RS'],
  rotL: ['bump', 'LB'], rotR: ['bump', 'RB'], confirm: ['a', 'A'], back: ['b', 'B'], ok: ['a', 'A'], dpad: ['dp', '✚'],
};
// Touch: chips that look like the on-screen buttons they refer to.
const TOUCH = {
  jump: ['a', 'JUMP'], trick: ['x', 'TRICK'], grab: ['y', 'GRAB'], grind: ['b', 'GRIND'], manual: ['n', 'MANUAL'], sprint: ['n', 'PUSH'],
  formPrev: ['n', '◀'], formNext: ['n', '▶'], form1: ['f', '1'], form2: ['f', '2'], form3: ['f', '3'], form4: ['f', 'S'], form5: ['f', 'C'], foot: ['f', 'F'],
  pause: ['n', 'II'], build: ['n', 'BUILD'], camReset: ['n', '⟲'], move: ['s', 'left thumb'], look: ['s', 'right-side drag'],
  special: ['n', 'SPECIAL'], focus: ['n', 'FOCUS'],
  rotL: ['n', '⟲'], rotR: ['n', '⟳'], confirm: ['n', 'tap'], back: ['n', '×'], ok: ['n', 'tap'], dpad: ['n', 'tap'],
};

let device = 'pad';
// the skater controls (hold-and-release ollie, flick manuals, bumper spins) are on: texts explain those
let skaterFeel = false;
export function setFeel(on) { skaterFeel = !!on; }
export function feel() { return skaterFeel; }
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
  const t = TOUCH[action]; if (!t) return '';
  return `<span class="tk tk-${t[0]}">${t[1]}</span>`;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Escape text, then turn {action} tokens into glyphs.
export function rich(text, dev = device) { return esc(text).replace(/\{(\w+)\}/g, (_, a) => glyph(a, dev)); }
