// Unified input: Gamepad API (Xbox layout), two keyboard profiles and a touch overlay.
// Every source produces the same logical state, so a player never cares what device they hold.
import { clamp } from '../core/util.js';

export const BUTTONS = ['jump', 'act', 'tool', 'back', 'menu', 'view', 'lb', 'rb', 'lt', 'rt', 'up', 'down', 'left', 'right', 'run', 'ls', 'rs'];
// Xbox standard mapping → logical
const PAD_MAP = { 0: 'jump', 1: 'back', 2: 'act', 3: 'tool', 4: 'lb', 5: 'rb', 6: 'lt', 7: 'rt', 8: 'view', 9: 'menu', 10: 'ls', 11: 'rs', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const KB = {
  kb1: { move: ['KeyW', 'KeyS', 'KeyA', 'KeyD'], look: ['KeyQ', 'KeyE', 'KeyR', 'KeyF'], jump: ['Space'], act: ['KeyE'], tool: ['KeyF'], back: ['Escape', 'Backspace'], menu: ['Tab'], view: ['KeyM'], lb: ['Digit1'], rb: ['Digit2'], run: ['ShiftLeft'], up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], rt: [], lt: ['KeyC'], ls: ['KeyZ'], rs: ['KeyX'] },
  kb2: { move: ['KeyI', 'KeyK', 'KeyJ', 'KeyL'], look: ['KeyU', 'KeyO', null, null], jump: ['KeyN'], act: ['KeyH'], tool: ['KeyY'], back: ['KeyB'], menu: ['KeyP'], view: [], lb: ['Digit7'], rb: ['Digit8'], run: ['ShiftRight'], up: ['Numpad8'], down: ['Numpad5'], left: ['Numpad4'], right: ['Numpad6'], rt: [], lt: ['KeyG'], ls: [], rs: [] },
};
// kb1 uses Q/E to rotate the camera, so the interact key E would clash: interact on kb1 is E, camera on Q/R... keep simple:
KB.kb1.look = ['KeyQ', 'KeyR', null, null]; KB.kb1.act = ['KeyE', 'Enter'];
const DEFAULT_KB1 = JSON.parse(JSON.stringify(KB.kb1));
/** Keyboard player 1's rebindable actions: [id, name]. moveX / lookX ids address one slot of the move and look lists. */
export const REBIND = [
  ['moveF', 'Move forward · gas'], ['moveB', 'Move back · brake'], ['moveL', 'Move left'], ['moveR', 'Move right'],
  ['jump', 'Jump · glide'], ['act', 'Interact · talk'], ['tool', 'Use equipment'], ['lb', 'Previous equipment'], ['rb', 'Next equipment'],
  ['run', 'Run'], ['menu', 'Device'], ['lookL', 'Turn camera left'], ['lookR', 'Turn camera right'],
  ['left', 'Wave'], ['right', 'Cheer'], ['up', 'Whistle'], ['down', 'Emotes · photo · build mode'], ['view', 'Split screen mode'],
];
const SLOT = { moveF: ['move', 0], moveB: ['move', 1], moveL: ['move', 2], moveR: ['move', 3], lookL: ['look', 0], lookR: ['look', 1] };
/** The key code an action is on for keyboard player 1. */
export function kb1Code(id) { const s = SLOT[id]; return s ? KB.kb1[s[0]][s[1]] : (KB.kb1[id] || [])[0]; }
function setCode(id, code) { const s = SLOT[id]; if (s) KB.kb1[s[0]][s[1]] = code; else KB.kb1[id] = [code, ...(DEFAULT_KB1[id] || []).slice(1).filter((c) => c !== code)]; }
/** Apply saved bindings {id: code} over the defaults. */
export function applyKb1(map) {
  for (const k of Object.keys(KB.kb1)) KB.kb1[k] = JSON.parse(JSON.stringify(DEFAULT_KB1[k]));
  for (const [id, code] of Object.entries(map || {})) if (REBIND.some((r) => r[0] === id)) setCode(id, code);
  // a secondary key (Enter for interact, Backspace for back) steps aside if it became another action's key
  const primary = new Set(REBIND.map(([id]) => kb1Code(id)));
  for (const k of Object.keys(KB.kb1)) if (k !== 'move' && k !== 'look' && Array.isArray(KB.kb1[k]) && KB.kb1[k].length > 1) KB.kb1[k] = [KB.kb1[k][0], ...KB.kb1[k].slice(1).filter((c) => !primary.has(c))];
}
/** Bind one action; if another action had that key they swap. Returns the swapped action id or null. Mutates map. */
export function bindKb1(map, id, code) {
  const other = REBIND.find(([o]) => o !== id && kb1Code(o) === code);
  const mine = kb1Code(id);
  map[id] = code; if (other) map[other[0]] = mine;
  applyKb1(map); return other ? other[0] : null;
}
const NAMED = { Space: 'Space', Enter: 'Enter', Tab: 'Tab', Escape: 'Esc', Backspace: '⌫', ShiftLeft: 'Shift', ShiftRight: 'R-Shift', ControlLeft: 'Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'Alt', AltRight: 'R-Alt',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: '\'', Comma: ',', Period: '.', Slash: '/', Backslash: '\\' };
export function keyLabel(code) {
  if (!code) return '—';
  if (NAMED[code]) return NAMED[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return code;
}

function emptyState() { const s = { mx: 0, my: 0, lx: 0, ly: 0, gas: 0, brake: 0, held: {}, pressed: {}, released: {}, active: false, analog: false }; for (const b of BUTTONS) { s.held[b] = false; s.pressed[b] = false; } return s; }

export class Input {
  constructor(canvas) {
    this.keys = new Set(); this.sources = {}; this.mouse = { dx: 0, dy: 0, down: false };
    this.touch = { enabled: false, stick: { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look: { id: null, x: 0, y: 0 }, buttons: {}, dx: 0, dy: 0 };
    for (const k of ['kb1', 'kb2', 'touch', 'pad0', 'pad1', 'pad2', 'pad3']) this.sources[k] = emptyState();
    addEventListener('keydown', (e) => { if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return; if (this.capture) { e.preventDefault(); const cb = this.capture; this.capture = null; cb(e.code); return; } this.keys.add(e.code); if (!e.repeat) this.lastKb = performance.now(); if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    this.canvas = canvas; this.mouseSens = 1; this.lastKb = 0;
    canvas.addEventListener('mousedown', (e) => {
      if (e.pointerType === 'touch') return; this.mouse.down = true; this.lastKb = performance.now();
      // desktop: a click on the view captures the mouse so it steers the camera (Esc releases it)
      if (this.wantPointer && this.wantPointer() && !document.pointerLockElement && canvas.requestPointerLock) { try { const r = canvas.requestPointerLock(); r && r.catch && r.catch(() => {}); } catch (err) { /* not allowed here */ } }
    });
    addEventListener('mouseup', () => (this.mouse.down = false));
    addEventListener('mousemove', (e) => { if (this.mouse.down || document.pointerLockElement) { this.mouse.dx += e.movementX; this.mouse.dy += e.movementY; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.mouseMoved = true; } });
    this.padConnected = new Set();
    addEventListener('gamepadconnected', (e) => { this.padConnected.add(e.gamepad.index); this.onPad && this.onPad('connected', e.gamepad.index); });
    addEventListener('gamepaddisconnected', (e) => { this.padConnected.delete(e.gamepad.index); this.onPad && this.onPad('disconnected', e.gamepad.index); });
    this.vibrations = {};
  }
  poll(dt) {
    // keyboards
    for (const id of ['kb1', 'kb2']) {
      const m = KB[id], s = this.sources[id], prev = { ...s.held };
      const k = (codes) => codes.some((c) => c && this.keys.has(c));
      s.mx = (k([m.move[3]]) ? 1 : 0) - (k([m.move[2]]) ? 1 : 0); s.my = (k([m.move[0]]) ? 1 : 0) - (k([m.move[1]]) ? 1 : 0);
      if (s.mx && s.my) { s.mx *= 0.7071; s.my *= 0.7071; }
      s.lx = (k([m.look[1]]) ? 1 : 0) - (k([m.look[0]]) ? 1 : 0); s.ly = 0;
      if (id === 'kb1') { const ms = 0.12 * this.mouseSens; s.lx += this.mouse.dx * ms; s.ly += this.mouse.dy * ms; this.mouse.dx = 0; this.mouse.dy = 0; s.mouseLook = true; }
      for (const b of BUTTONS) s.held[b] = k(m[b] || []);
      s.gas = s.my > 0 ? 1 : 0; s.brake = s.my < 0 ? 1 : 0;
      s.held.rt = s.gas > 0; s.held.lt = s.held.lt || s.brake > 0;
      this.edges(s, prev);
      s.analog = false;
    }
    // gamepads
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < 4; i++) {
      const gp = pads[i], s = this.sources['pad' + i], prev = { ...s.held };
      if (!gp || !gp.connected) { for (const b of BUTTONS) s.held[b] = false; this.edges(s, prev); s.connected = false; continue; }
      s.connected = true; s.id = gp.id;
      const dz = (x, y, d = 0.18) => { const m = Math.hypot(x, y); if (m < d) return [0, 0]; const k = Math.min(1, (m - d) / (1 - d)) / m; return [x * k, y * k]; };
      const [mx, my] = dz(gp.axes[0] || 0, gp.axes[1] || 0), [lx, ly] = dz(gp.axes[2] || 0, gp.axes[3] || 0, 0.15);
      s.mx = mx; s.my = -my; s.lx = lx * 2.4; s.ly = ly * 1.6;
      for (const [bi, name] of Object.entries(PAD_MAP)) { const b = gp.buttons[bi]; s.held[name] = !!b && (b.pressed || b.value > 0.5); }
      s.gas = gp.buttons[7] ? gp.buttons[7].value : 0; s.brake = gp.buttons[6] ? gp.buttons[6].value : 0;
      s.held.run = s.held.ls || s.held.back;
      this.edges(s, prev); s.analog = true;
      if (Object.values(s.pressed).some(Boolean)) s.lastUse = performance.now();
    }
    // touch
    const t = this.touch, s = this.sources.touch, prev = { ...s.held };
    if (t.enabled) {
      const st = t.stick; let mx = 0, my = 0;
      if (st.id !== null) { const dx = st.x - st.ox, dy = st.y - st.oy, R = 46; const m = Math.hypot(dx, dy); const k = Math.min(1, m / R) / (m || 1); mx = dx * k; my = -dy * k; }
      s.mx = mx; s.my = my; s.lx = t.dx * 0.25; s.ly = t.dy * 0.25; t.dx = 0; t.dy = 0;
      for (const b of BUTTONS) s.held[b] = !!t.buttons[b] || !!(t.latch && t.latch[b]);
      t.latch = {};
      s.gas = t.buttons.rt ? 1 : 0; s.brake = t.buttons.lt ? 1 : 0;
      s.held.run = Math.hypot(mx, my) > 0.95;
      this.edges(s, prev); s.analog = true;
    }
  }
  edges(s, prev) { for (const b of BUTTONS) { s.pressed[b] = s.held[b] && !prev[b]; s.released[b] = !s.held[b] && prev[b]; } }
  state(id) { return this.sources[id] || emptyState(); }
  /** Which unassigned source just pressed "join" (A / Space / Enter / tap)? */
  kbUsedSince(t) { return this.lastKb > t; }
  releasePointer() { if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) { /* ignore */ } }
  joinPress(assigned) {
    for (const [id, s] of Object.entries(this.sources)) {
      if (assigned.has(id)) continue;
      if (s.pressed.jump || s.pressed.menu || (id.startsWith('kb') && s.pressed.act)) return id;
    }
    return null;
  }
  rumble(id, strength = 0.4, ms = 120) {
    if (!id || !id.startsWith('pad') || this.rumbleOff) return;
    const gp = navigator.getGamepads()[+id.slice(3)];
    try { gp && gp.vibrationActuator && gp.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.6 }); } catch (e) { /* unsupported */ }
  }
}

/** On-screen touch controls for phones/tablets (single player). */
export function createTouchUI(input, ui) {
  const t = input.touch; t.enabled = true;
  const wrap = document.createElement('div'); wrap.className = 'touch'; ui.appendChild(wrap);
  wrap.innerHTML = `<div class="tstick"><div class="tknob"></div></div>
    <div class="tbtns">
      <button data-b="jump" class="tb tb-a">A<small>Jump</small></button>
      <button data-b="act" class="tb tb-x">X<small>Use</small></button>
      <button data-b="tool" class="tb tb-y">Y<small>Tool</small></button>
      <button data-b="back" class="tb tb-b">B<small>Run</small></button>
    </div>
    <div class="ttop"><button data-b="menu" class="tb tb-menu">☰</button><button data-b="rb" class="tb tb-sm">⟳</button><button data-b="down" class="tb tb-sm" title="Emote">☺</button></div>
    <div class="tdrive"><button data-b="lt" class="tb tb-brake">◀ Brake</button><button data-b="rt" class="tb tb-gas">Gas ▶</button></div>`;
  const stick = wrap.querySelector('.tstick'), knob = wrap.querySelector('.tknob');
  for (const b of wrap.querySelectorAll('[data-b]')) {
    const name = b.dataset.b;
    b.addEventListener('pointerdown', (e) => { t.buttons[name] = true; (t.latch || (t.latch = {}))[name] = true; e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.classList.add('on'); });
    const up = () => { t.buttons[name] = false; b.classList.remove('on'); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  }
  // the controls cover the touch player's own view (the whole screen, or their half of a split screen with a partner on
  // a controller), so a thumb on the partner's half doesn't steer you
  const api = { wrap, rect: null, setDriving(on) { wrap.classList.toggle('driving', on); } };
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || e.target.closest('.tb') || e.target.closest('.interactive')) return;
    const r = api.rect || { x: 0, y: 0, w: innerWidth, h: innerHeight };
    if (e.clientX < r.x || e.clientX > r.x + r.w || e.clientY < r.y || e.clientY > r.y + r.h) return;
    if (e.clientX < r.x + r.w * 0.45 && t.stick.id === null) { Object.assign(t.stick, { id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY }); stick.style.left = e.clientX - r.x - 60 + 'px'; stick.style.top = e.clientY - r.y - 60 + 'px'; stick.classList.add('on'); }
    else if (t.look.id === null) Object.assign(t.look, { id: e.pointerId, x: e.clientX, y: e.clientY });
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId === t.stick.id) { t.stick.x = e.clientX; t.stick.y = e.clientY; const dx = clamp(e.clientX - t.stick.ox, -46, 46), dy = clamp(e.clientY - t.stick.oy, -46, 46); knob.style.transform = `translate(${dx}px,${dy}px)`; }
    if (e.pointerId === t.look.id) { t.dx += e.clientX - t.look.x; t.dy += e.clientY - t.look.y; t.look.x = e.clientX; t.look.y = e.clientY; }
  });
  const end = (e) => { if (e.pointerId === t.stick.id) { t.stick.id = null; knob.style.transform = ''; stick.classList.remove('on'); } if (e.pointerId === t.look.id) t.look.id = null; };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  return api;
}
