// Keyboard, mouse and touch. Owner: Doyle.
import { G } from './state.js';
import * as paint from './paint.js';
const keys = new Set(), buf = {};
const KEY = { Space: 'dodge', KeyJ: 'light', KeyK: 'heavy', KeyR: 'flask', KeyE: 'use', KeyQ: 'lock', KeyB: 'build', KeyI: 'panel', Tab: 'panel', Escape: 'back' };
const I = G.input = { mx: 0, my: 0, ax: 1, ay: 0, sx: 0, sy: 0, useHeld: 0, sprint: false, touch: false, mouseMoved: false, stick: null };
const press = n => { buf[n] = performance.now(); };
// True once per press, buffered for `ms` so a press during recovery still comes out.
export function take(n, ms = 220) { const t = buf[n]; if (t && performance.now() - t < ms) { buf[n] = 0; return true; } return false; }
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
let knob, ring;
function drawStick() { if (!ring) return; const s = I.stick; ring.style.opacity = s ? 1 : 0; if (s) { ring.style.transform = `translate(${s.x - 56}px,${s.y - 56}px)`; knob.style.transform = `translate(${s.dx * 40}px,${s.dy * 40}px)`; } }
function showTouch() {
  I.touch = true; const T = document.getElementById('touch'); if (T.childElementCount) return;
  const st = document.createElement('style');
  st.textContent = `#touch .r{position:absolute;left:0;top:0;width:112px;height:112px;border-radius:50%;border:2px solid #2b1f4a88;background:#efe6d233;opacity:0}#touch .k{position:absolute;left:32px;top:32px;width:44px;height:44px;border-radius:50%;background:#2b1f4aaa}
#touch button{position:absolute;pointer-events:auto;touch-action:none;border-radius:50%;border:2px solid #efe6d2;background:#2b1f4acc;color:#efe6d2;font:700 14px "Saira Condensed","Arial Narrow",sans-serif;padding:0}#touch button.on{background:#d8412f}`;
  T.append(st); ring = document.createElement('div'); ring.className = 'r'; knob = document.createElement('div'); knob.className = 'k'; ring.append(knob); T.append(ring);
  const B = [['light', 'Cut', 18, 92, 78], ['heavy', 'Heavy', 104, 66, 62], ['dodge', 'Dodge', 28, 180, 66], ['use', 'Use', 106, 142, 54], ['flask', 'Drink', 172, 32, 50], ['build', 'Build', 172, 96, 50]];
  for (const [n, label, r, b, s] of B) { const el = document.createElement('button'); el.textContent = label; el.dataset.act = n; el.style.cssText = `right:calc(${r}px + env(safe-area-inset-right));bottom:calc(${b - 20}px + env(safe-area-inset-bottom));width:${s}px;height:${s}px`;
    el.addEventListener('pointerdown', e => { e.preventDefault(); press(n); hold[n] = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch {} });
    const u = () => { hold[n] = false; el.classList.remove('on'); }; el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); T.append(el); }
}
export function updateInput(dt) {
  let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  if (I.stick) { x = I.stick.dx; y = I.stick.dy; if (Math.hypot(x, y) < 0.18) x = y = 0; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y;
  I.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || (I.stick && l > 0.97 && !G.enemies.some(e => e.aggro));
  I.useHeld = hold.use ? I.useHeld + dt : 0;
  const w = paint.unproject(I.sx, I.sy); I.ax = w[0] ?? w.x; I.ay = w[1] ?? w.y;
}
export const clearInput = () => { for (const k in buf) buf[k] = 0; };
