// Keyboard, mouse and touch. Owner: Doyle.
import { G } from './state.js';
import * as paint from './paint.js';
import { buildTouch, drawTouchStick } from './touch.js';
const keys = new Set(), buf = {};
const KEY = { Space: 'dodge', KeyJ: 'light', KeyK: 'heavy', KeyR: 'flask', KeyE: 'use', KeyQ: 'lock', KeyB: 'build', KeyI: 'panel', Tab: 'panel', Escape: 'back' };
const I = G.input = { mx: 0, my: 0, ax: 1, ay: 0, sx: 0, sy: 0, useHeld: 0, sprint: false, touch: false, mouseMoved: false, stick: null };
let tick = 0;
const press = n => { buf[n] = performance.now(); at[n] = tick; }, at = {};
// True once per press, buffered for `ms` so a press during recovery still comes out.
export function take(n, ms = 220) { const t = buf[n]; if (t && (performance.now() - t < ms || tick - at[n] < 6)) { buf[n] = 0; return true; } return false; }
export const held = n => !!hold[n];
const hold = {};

export function initInput() {
  const c = document.getElementById('c');
  addEventListener('keydown', e => { if (e.target?.tagName === 'INPUT') return; if (e.code === 'Tab' || e.code === 'Space') e.preventDefault(); if (e.repeat) return; keys.add(e.code); const k = KEY[e.code]; if (k) { press(k); hold[k] = true; } });
  addEventListener('keyup', e => { keys.delete(e.code); const k = KEY[e.code]; if (k) hold[k] = false; });
  addEventListener('blur', () => { keys.clear(); for (const k in hold) hold[k] = false; });
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { I.sx = e.clientX; I.sy = e.clientY; I.mouseMoved = true; } else stickMove(e); });
  c.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { I.touch = false; I.sx = e.clientX; I.sy = e.clientY; const k = e.button === 2 ? 'heavy' : 'light'; press(k); hold[k] = true; }
    else { showTouch(); if (!I.stick) { I.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { c.setPointerCapture(e.pointerId); } catch {} drawStick(); } }
  });
  const up = e => { if (e.pointerType === 'mouse') hold.light = hold.heavy = false; else if (I.stick?.id === e.pointerId) { I.stick = null; drawStick(); } };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  if (matchMedia('(pointer:coarse)').matches) showTouch();
}
function stickMove(e) { const s = I.stick; if (!s || s.id !== e.pointerId) return; let dx = e.clientX - s.x, dy = e.clientY - s.y; const l = Math.hypot(dx, dy), m = 52; if (l > m) { dx *= m / l; dy *= m / l; } s.dx = dx / m; s.dy = dy / m; drawStick(); }
const drawStick = () => drawTouchStick(I.stick);
function showTouch() { I.touch = true; const T = document.getElementById('touch'); if (!T.childElementCount) buildTouch(T, { press, hold }); }
export function updateInput(dt) {
  tick++;
  let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  if (I.stick) { x = I.stick.dx; y = I.stick.dy; if (Math.hypot(x, y) < 0.18) x = y = 0; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y;
  I.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || (I.stick && l > 0.97 && !G.enemies.some(e => e.aggro));
  I.useHeld = hold.use ? I.useHeld + dt : 0;
  const w = paint.unproject(I.sx, I.sy); I.ax = w[0] ?? w.x; I.ay = w[1] ?? w.y;
}
export const clearInput = () => { for (const k in buf) buf[k] = 0; };
