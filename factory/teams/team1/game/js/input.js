// Input for keyboard + mouse + touch. Owner: marchetti.
// Read `input` anywhere. Buttons are buffered: consume('light') is true once, up to 0.18 s after the press.
import { G } from './state.js';

export const input = { mx: 0, my: 0, lookX: 0, lookY: 0, sprint: false, device: 'keys' };
const BUFFER = 180, pressed = {}, keys = {};
const BUILD_MODE = { light: 'place', heavy: 'next', lock: 'next', swap: 'next', heal: 'prev' };   // while a ghost piece is up
export const press = (a) => { pressed[G.building && BUILD_MODE[a] || a] = performance.now(); };
export const consume = (a) => { const ok = pressed[a] && performance.now() - pressed[a] < BUFFER; if (ok) pressed[a] = 0; return !!ok; };
export const clearInput = () => { for (const k in pressed) pressed[k] = 0; };

const KEY = { Space: 'dodge', KeyJ: 'light', KeyK: 'heavy', KeyQ: 'lock', Tab: 'lock', KeyE: 'use', KeyR: 'heal', KeyB: 'build', KeyC: 'craft', KeyX: 'swap', Escape: 'menu' };
const stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 }, look = { id: null, x: 0, y: 0 };

// Touch marks are brush strokes, drawn as the motion they make. [action, spoken name, right, bottom, path, stroke width]
const MARKS = [
  ['light', 'Light attack', 20, 100, 'M12 52C26 46 44 30 54 10', 6],
  ['heavy', 'Heavy attack', 92, 40, 'M32 8V40M14 40L32 58L50 40', 8],
  ['dodge', 'Roll', 16, 20, 'M52 44A21 21 0 1 1 50 22M38 24L51 23L52 10', 5],
  ['lock', 'Lock on', 96, 120, 'M10 20V10H20M44 10H54V20M54 44V54H44M20 54H10V44M32 28V36', 5],
  ['use', 'Use', 24, 180, 'M14 34L28 34L28 14M28 34L50 34M50 34L50 52M20 52H56', 5],
  ['heal', 'Heal', 166, 22, 'M32 10C20 28 16 34 16 42A16 14 0 0 0 48 42C48 34 44 28 32 10', 5],
  ['build', 'Build', 170, 98, 'M16 50L40 26M30 12L52 34M44 20L36 12', 6],
  ['menu', 'Menu', 20, 262, 'M14 22H50M14 34H50M14 46H36', 4],
];

export function initInput(canvas) {
  addEventListener('keydown', (e) => {
    if (G.mode === 'title') return;
    if (e.code === 'Tab' || e.code === 'Space') e.preventDefault();
    if (!e.repeat && KEY[e.code]) press(KEY[e.code]);
    keys[e.code] = true; input.device = 'keys';
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; stick.id = look.id = null; stick.x = stick.y = 0; });
  addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      setTouch();
      if (e.clientX < innerWidth * 0.45 && stick.id === null) Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 });
      else if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
      return;
    }
    input.device = 'keys';
    if (G.mode !== 'play') return;
    if (document.pointerLockElement !== canvas) {     // if the lock is refused, dragging still looks around
      try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* sandboxed */ }
      Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
    }
    press(e.button === 2 || e.shiftKey ? 'heavy' : e.button === 1 ? 'lock' : 'light');
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId === stick.id) {
      const dx = e.clientX - stick.x0, dy = e.clientY - stick.y0, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 52);
      stick.x = dx / d * m; stick.y = -dy / d * m;
    } else if (document.pointerLockElement === canvas) {
      input.lookX += e.movementX; input.lookY += e.movementY;
    } else if (e.pointerId === look.id) {
      const k = e.pointerType === 'touch' ? 1.9 : 1;
      input.lookX += (e.clientX - look.x) * k; input.lookY += (e.clientY - look.y) * k;
      look.x = e.clientX; look.y = e.clientY;
    }
  });
  const up = (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; } if (e.pointerId === look.id) look.id = null; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  const T = document.getElementById('touch');
  for (const [act, name, r, b, d, w] of MARKS) {
    const el = document.createElement('button');
    el.className = 'tb'; el.dataset.act = act; el.setAttribute('aria-label', name);
    el.style.right = `calc(var(--r) + ${r - 16}px)`; el.style.bottom = `calc(var(--b) + ${b - 16}px)`;
    el.innerHTML = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="${w}"><path d="${d}"/></svg>`;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); setTouch(); press(act); });
    T.append(el);
  }
  if (matchMedia('(pointer:coarse)').matches) setTouch();
}
function setTouch() { G.touch = true; input.device = 'touch'; document.body.classList.add('touch'); }

export function updateInput() {
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  if (stick.id !== null) { x = stick.x; y = stick.y; }
  input.mx = x; input.my = y;
  input.sprint = !!(keys.ShiftLeft || keys.ShiftRight) || (stick.id !== null && Math.hypot(x, y) > 0.97);
}
export function endInput() { input.lookX = input.lookY = 0; }
