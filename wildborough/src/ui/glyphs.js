// Button glyphs per input source. UI text uses tokens like [act], [tool], [swap]; fmt() swaps them for the
// right key for that player's device: coloured Xbox buttons on a controller, keycaps on a keyboard, on-screen labels on touch.
const PAD = { act: 'X', jump: 'A', tool: 'Y', back: 'B', menu: '☰', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', view: 'View', up: 'D-pad ↑', down: 'D-pad ↓', left: 'D-pad ←', right: 'D-pad →', move: 'L-stick', look: 'R-stick', run: 'B', ls: 'L-stick click' };
const KB1 = { act: 'E', jump: 'Space', tool: 'F', back: 'Esc', menu: 'Tab', lb: '1', rb: '2', lt: 'S', rt: 'W', view: 'M', up: '↑', down: '↓', left: '←', right: '→', move: 'WASD', look: 'Mouse drag · Q R', run: 'Shift', ls: 'Shift' };
const KB2 = { act: 'H', jump: 'N', tool: 'Y', back: 'B', menu: 'P', lb: '7', rb: '8', lt: 'K', rt: 'I', view: 'M', up: 'Num 8', down: 'Num 5', left: 'Num 4', right: 'Num 6', move: 'IJKL', look: 'U O', run: 'R-Shift', ls: 'R-Shift' };
const TOUCH = { act: 'X', jump: 'A', tool: 'Y', back: 'B', menu: '☰', lb: '⟳', rb: '⟳', lt: 'Brake', rt: 'Gas', view: '', up: '', down: '☺', left: '☺', right: '☺', move: 'left thumb', look: 'right drag', run: 'push the stick fully', ls: '' };
const FACE = { A: 'a', B: 'b', X: 'x', Y: 'y' };
export function kind(src) { return !src ? 'pad' : src.startsWith('pad') ? 'pad' : src === 'kb1' ? 'kb1' : src === 'kb2' ? 'kb2' : 'touch'; }
function table(src) { const k = kind(src); return k === 'pad' ? PAD : k === 'kb1' ? KB1 : k === 'kb2' ? KB2 : TOUCH; }
export function label(src, b) { return table(src)[b] ?? b; }
export function glyph(src, b) {
  if (b === 'swap') { const t = table(src); return kind(src) === 'touch' ? glyph(src, 'lb') : `${glyph(src, 'lb')}${glyph(src, 'rb')}`; }
  const l = label(src, b); if (!l) return '';
  const k = kind(src), face = (k === 'pad' || k === 'touch') && FACE[l];
  return `<b class="gl ${face ? 'gl-face gl-' + face : k === 'pad' ? 'gl-pad' : 'gl-key'}">${l}</b>`;
}
/** Replace [token] with glyphs for this source. Unknown tokens are left alone. */
export function fmt(src, text) {
  if (!text || text.indexOf('[') < 0) return text;
  return String(text).replace(/\[(act|jump|tool|back|menu|lb|rb|lt|rt|view|up|down|left|right|move|look|run|swap)\]/g, (_, b) => glyph(src, b));
}
/** A controls cheat-sheet for one source: [[action, token], ...]. */
export const CONTROLS = [
  ['Move', 'move'], ['Camera', 'look'], ['Jump · hold in the air to glide', 'jump'], ['Interact · talk · enter', 'act'], ['Use equipment', 'tool'], ['Swap equipment', 'swap'],
  ['Run', 'run'], ['Device (map, journal, build…)', 'menu'], ['Back / close', 'back'], ['Wave · cheer', 'left'], ['Whistle for companion', 'up'], ['Emotes: dance, sit, high five', 'down'],
  ['Drive: gas · brake', 'rt'], ['Split screen: dynamic / always', 'view'],
];
