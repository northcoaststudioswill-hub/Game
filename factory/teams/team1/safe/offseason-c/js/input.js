// Input for keyboard + mouse + touch. Owner: marchetti.
// Touch keys live in keys.js (okafor): they call press(act) and set input.hold.light and input.aim.
// Read `input` anywhere. Buttons are buffered: consume('light') is true once, up to 0.18 s after the press.
import { G } from './state.js';
import { isGun } from './items.js';
import { OPT } from './options.js';

export const input = { mx: 0, my: 0, lookX: 0, lookY: 0, sprint: false, aim: false, hold: { light: false }, device: 'keys',     // device: 'keys' | 'touch' | 'pad', the last one used
  pad: { on: false, lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0 }, sprintPad: false, play: null,                               // written by gamepad.js (okafor)
  rumble(strong, weak, ms) { if (OPT.rumble && input.device === 'pad') input.play?.(strong, weak, ms); } };
const BUFFER = 180, pressed = {}, keys = {};
let clock = 1000;                                // frame time, not wall time: a slow frame must not eat a press
const BUILD_MODE = { light: 'place', heavy: 'turn', lock: 'next', swap: 'next' };   // while a ghost piece is up
export const press = (a) => { pressed[G.building && BUILD_MODE[a] || a] = clock; };
export const consume = (a) => { const ok = pressed[a] && clock - pressed[a] < BUFFER; if (ok) pressed[a] = 0; return !!ok; };
export const clearInput = () => { for (const k in pressed) pressed[k] = 0; };

const KEY = { Space: 'dodge', KeyJ: 'light', KeyK: 'heavy', KeyQ: 'lock', KeyE: 'use', KeyR: 'heal', KeyB: 'build', KeyX: 'swap', KeyT: 'turn', Escape: 'menu' };   // Tab, I and 1-6 belong to hud.js
const stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 }, look = { id: null, x: 0, y: 0 };

let canvasRef = null, canLock = false, byClick = false, refused = 0, wasMode = 'title', modeAt = 0;
/** Ask for the mouse. Refusals are normal (sandbox, or just after Esc): the next click asks again and does nothing else. */
export function grabMouse() { if (G.touch || input.device !== 'keys' || !canvasRef || document.pointerLockElement === canvasRef) return; try { canvasRef.requestPointerLock()?.catch?.(() => {}); } catch { /* sandboxed */ } }

export function initInput(canvas) {
  addEventListener('keydown', (e) => {
    if (G.mode === 'title') return;
    if (e.code === 'Tab' || e.code === 'Space') e.preventDefault();
    if (!e.repeat && KEY[e.code]) press(KEY[e.code]);
    keys[e.code] = true; if (e.code === 'KeyJ') input.hold.light = true; input.device = 'keys';
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'KeyJ') input.hold.light = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; input.hold.light = input.aim = false; stick.id = look.id = null; stick.x = stick.y = 0; });
  addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      setTouch();
      if (e.clientX < innerWidth * 0.45 && stick.id === null) Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 });
      else if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
      return;
    }
    if (G.mode === 'play' && document.pointerLockElement !== canvas) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });   // no lock: dragging still looks around
  });
  // Esc frees the mouse before the page hears the key, so losing the lock in play IS the pause key.
  let had = false; canvasRef = canvas;
  document.addEventListener('pointerlockchange', () => {
    const now = document.pointerLockElement === canvas; if (now) { canLock = true; refused = 0; }
    if (had && !now) { input.hold.light = input.aim = false; if (G.mode === 'play' && !document.hidden && input.device === 'keys' && clock - modeAt > 250) press('menu'); } had = now;
  });
  document.addEventListener('pointerlockerror', () => { if (byClick && ++refused > 1) canLock = false; byClick = false; });   // two clicks refused in a row: drag to look instead
  // Mouse buttons come from mouse events: a second button held with the first sends no pointerdown, and aim plus fire is exactly that.
  let touched = -1e4; canvas.addEventListener('touchstart', () => { touched = performance.now(); }, { passive: true });
  canvas.addEventListener('mousedown', (e) => {
    if (performance.now() - touched < 900) return;                              // the browser's echo of a tap
    input.device = 'keys'; if (G.mode !== 'play') return;
    if (document.pointerLockElement !== canvas) {
      byClick = true; grabMouse();
      if (canLock) return;                                                       // coming back from a menu: this click only takes the mouse
    }
    if (e.button === 2) { input.aim = true; if (!isGun(G.player?.weapon)) press('heavy'); } else if (e.button === 1) { e.preventDefault(); press('lock'); }
    else { press('light'); input.hold.light = true; }
  });
  addEventListener('mouseup', (e) => { if (e.button === 2) input.aim = false; if (e.button === 0) input.hold.light = false; });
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

  if (matchMedia('(pointer:coarse)').matches) setTouch();
}
export function setTouch() { G.touch = true; input.device = 'touch'; document.body.classList.add('touch'); }

export function updateInput(dt = 0.016) {
  if (G.mode !== wasMode) { if (G.mode === 'play') { byClick = false; grabMouse(); } wasMode = G.mode; modeAt = clock; }   // every menu closes through here
  clock += Math.min(dt, 0.05) * 1000;
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  if (stick.id !== null) { x = stick.x; y = stick.y; }
  const p = input.pad; if (p.on && Math.hypot(p.lx, p.ly) > 0.01 && stick.id === null && !l) { x = p.lx; y = p.ly; }
  input.mx = x; input.my = y; input.lookX *= OPT.sens; input.lookY *= OPT.sens * (OPT.invert ? -1 : 1);
  input.sprint = !!(keys.ShiftLeft || keys.ShiftRight) || (stick.id !== null && Math.hypot(x, y) > 0.97) || (input.device === 'pad' && input.sprintPad);
}
export function endInput() { input.lookX = input.lookY = 0; }
