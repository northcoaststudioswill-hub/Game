// Owner: Fitzgerald. Thumb controls: hazard-plate keys with drawn icons, and a stick that appears under the thumb.
// Shapes and icon strokes are from Vance's target (style/target.src.html, key() and ICN).
import { G } from './state.js';
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2, INK = '#241a44';
const ICON = {
  light: 'M8 40 28 20M25 13l9 9 8-4-4 8-8-3M34 10l4-6M42 16l6-3M8 40l-3 4', heavy: 'M10 42 26 26M20 14 38 32 46 22 30 6zM12 10l5 4M8 20l7 1',
  dodge: 'M30 10a5 5 0 1 0 .1 0M28 18 18 28l10 6-4 12M24 22l12 4M4 18h9M2 28h9M4 38h9', flask: 'M20 6h12v7H20zM17 13h18v32H17zM17 27c6-5 12 5 18 0M26 18v4',
  use: 'M16 28V13a4 4 0 0 1 8 0v11M24 24a4 4 0 0 1 8 0v3M32 27a4 4 0 0 1 8 0v8c0 7-4 11-11 11s-11-4-15-11l-4-7c2-3 5-2 6 0',
  build: 'M8 12 38 6 44 32 14 38zM23 9l6 26M11 25 41 19M14 38l-4 9M44 32l2 9',
};
// name, label, right, bottom, radius, plate, icon stroke
const KEYS = [
  ['light', 'Cut', 60, 88, 43, '#d8382f', '#fff4e2'], ['heavy', 'Heavy cut', 145, 58, 32, '#eec04a', INK], ['dodge', 'Dodge', 139, 136, 32, '#f3ead6', INK],
  ['use', 'Use', 54, 180, 29, '#f3ead6', INK], ['flask', 'Coolant shot', 122, 210, 26, '#57ddd2', INK],
];
const make = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
const oct = (r, dx = 0, dy = 0) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * TAU; return `${(50 + dx + Math.cos(a) * r).toFixed(1)},${(50 + dy + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
/** One key, drawn. Also used by the HUD for the tool plate. */
export function plateKey(icon, fill, stroke, parent) {
  const s = make('svg', { viewBox: '0 0 106 108', 'aria-hidden': 'true' }, parent);
  make('polygon', { points: oct(49, 4, 6), fill: '#1e103666' }, s); const g = make('g', { class: 'cap' }, s);
  make('polygon', { points: oct(48), fill, stroke: INK, 'stroke-width': 3.4 }, g); make('polygon', { points: oct(41), fill: 'none', stroke, 'stroke-opacity': 0.4, 'stroke-width': 1.6 }, g);
  make('path', { d: ICON[icon], transform: 'translate(19 20) scale(1.19)', fill: 'none', stroke, 'stroke-width': 4.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); return s;
}
let ring, knob, build, root;
export function buildTouch(root0, { press, hold }) {
  root = root0; const st = document.createElement('style');
  st.textContent = `#touch button{position:absolute;pointer-events:auto;touch-action:none;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent}#touch svg{display:block;width:100%;height:100%;overflow:visible}
#touch button.on .cap{transform:translate(3px,5px)}#touch .stick{position:absolute;left:0;top:0;width:132px;height:132px;opacity:.72;transition:opacity .15s}#touch .stick.held{opacity:1}
#touch .bld{transition:opacity .2s}#touch .bld.off{opacity:0;pointer-events:none}`;
  root.append(st);
  ring = make('svg', { viewBox: '0 0 132 132', class: 'stick', 'aria-hidden': 'true' }, root);
  make('circle', { cx: 66, cy: 66, r: 58, fill: '#f3ead680', stroke: INK, 'stroke-width': 2.4 }, ring);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 54 : 44; make('line', { x1: 66 + Math.cos(a) * 50, y1: 66 + Math.sin(a) * 50, x2: 66 + Math.cos(a) * r, y2: 66 + Math.sin(a) * r, stroke: INK, 'stroke-width': 2.4 }, ring); }
  knob = make('g', {}, ring); make('circle', { cx: 69, cy: 71, r: 25, fill: '#1e103666' }, knob); make('circle', { cx: 66, cy: 66, r: 25, fill: INK }, knob); make('circle', { cx: 66, cy: 66, r: 17, fill: 'none', stroke: '#2fd6cb', 'stroke-width': 3 }, knob);
  const key = (n, label, r, fill, stroke) => {
    const b = document.createElement('button'); b.setAttribute('aria-label', label); b.dataset.act = n; b.style.width = b.style.height = r * 2.12 + 'px'; plateKey(n, fill, stroke, b);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(n); hold[n] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
    const up = () => { hold[n] = false; b.classList.remove('on'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); root.append(b); return b;
  };
  for (const [n, label, x, y, r, fill, stroke] of KEYS) { const b = key(n, label, r, fill, stroke); b.style.right = `calc(${x - r}px + env(safe-area-inset-right))`; b.style.bottom = `calc(${y - r - 14}px + env(safe-area-inset-bottom))`; }
  build = key('build', 'Build', 25, '#f3ead6', INK); build.className = 'bld'; build.style.right = 'calc(10px + env(safe-area-inset-right))'; build.style.top = 'calc(124px + env(safe-area-inset-top))';
  addEventListener('resize', () => drawTouchStick(null)); drawTouchStick(null);
}
export function drawTouchStick(s) {
  if (!ring) return; ring.classList.toggle('held', !!s);
  const x = s ? s.x : 80, y = s ? s.y : innerHeight - 104; ring.style.transform = `translate(${x - 66}px,${y - 66}px)`; knob.setAttribute('transform', s ? `translate(${s.dx * 38} ${s.dy * 38})` : '');
}
/** Building is for quiet moments: the key leaves when something is hunting you. */
export function calmTouch(calm) { if (build && build._c !== calm) { build._c = calm; build.classList.toggle('off', !calm); } }
