// okafor. One intent object for keyboard, mouse and touch. Presses are timestamped so the player can buffer them.
import { G } from './state.js';
export const input = { mx: 0, mz: 0, aim: null, touch: false, heavyHold: 0, used: new Set() };
const keys = new Set(), queue = []; let clock = 0; // game-side clock: a slow frame must not eat a press
export const press = a => { queue.push({ a, at: clock }); input.used.add(a); if (queue.length > 6) queue.shift(); };
// newest press of any of these actions within the window (ms), consumed
export function take(names, windowMs = 250) {
  const now = clock * 1000;
  for (let i = queue.length - 1; i >= 0; i--) {
    if (now - queue[i].at * 1000 > windowMs) { queue.splice(0, i + 1); return null; }
    if (names.includes(queue[i].a)) { const a = queue[i].a; queue.splice(0, i + 1); return a; }
  }
  return null;
}
export const clearInput = () => { queue.length = 0; keys.clear(); stick.id = null; input.mx = input.mz = 0; };
export const held = code => keys.has(code);
const KEY = { Space: 'roll', KeyJ: 'light', KeyK: 'heavy', KeyE: 'use', KeyF: 'use', KeyQ: 'lock', Tab: 'lock', KeyR: 'flask', KeyB: 'build' };
const stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
export const stickState = stick;
let view, mouse = { x: 0, y: 0, seen: false };

export function initInput(v) {
  view = v;
  const cv = document.getElementById('view');
  addEventListener('keydown', e => {
    if (e.repeat || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    keys.add(e.code); input.touch = false;
    if (KEY[e.code]) { press(KEY[e.code]); if (G.mode !== 'title') e.preventDefault(); }
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', clearInput);
  addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
      mouse = { x: e.clientX, y: e.clientY, seen: true }; input.touch = false;
      press(e.button === 2 ? 'heavy' : e.button === 1 ? 'lock' : 'light'); return;
    }
    input.touch = true; mouse.seen = false;
    if (e.clientX < innerWidth * .55 && stick.id === null) Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
    try { cv.setPointerCapture(e.pointerId); } catch {}
  });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY, seen: true }; return; }
    if (e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = Math.hypot(dx, dy), R = 52;
    if (d > R) { stick.x += dx * (1 - R / d); stick.y += dy * (1 - R / d); dx *= R / d; dy *= R / d; }
    stick.dx = dx / R; stick.dy = dy / R;
  });
  const up = e => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
export function updateInput(real = .016) {
  clock += real;
  let x = 0, z = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x--; if (keys.has('KeyD') || keys.has('ArrowRight')) x++;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z--; if (keys.has('KeyS') || keys.has('ArrowDown')) z++;
  if (stick.id !== null) { x = stick.dx; z = stick.dy; if (Math.hypot(x, z) < .18) x = z = 0; }
  const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; }
  input.mx = x; input.mz = z;
  input.aim = mouse.seen && !input.touch ? view.groundAt(mouse.x, mouse.y) : null;
}
