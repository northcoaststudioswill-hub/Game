// Input: Xbox-layout controllers and touch screens ONLY. Keyboard and mouse are
// deliberately unsupported: key presses and mouse clicks are swallowed and
// reported (onKbm) so the game can tell the player to grab a controller.
// Every action keeps a press timestamp so gameplay can buffer inputs. The pad
// also produces UI navigation events (D-pad / stick with key-repeat, A, B)
// and drives rumble.
import { clamp } from './util.js';

const ACTIONS = ['jump', 'trick', 'grab', 'grind', 'manual', 'sprint', 'form1', 'form2', 'form3', 'form4', 'form5', 'formNext', 'formPrev', 'foot', 'pause', 'build', 'rotL', 'rotR', 'confirm', 'back', 'camReset', 'special', 'focus'];

// Xbox standard mapping (W3C "standard" gamepad layout)
const BASE_PAD = { 6: 'manual', 7: 'sprint', 4: 'formPrev', 5: 'formNext', 9: 'pause', 8: 'build', 12: 'form1', 15: 'form2', 14: 'form3', 13: 'foot', 10: 'camReset', 11: 'focus' };
// Face-button layouts. "classic" follows old-school skate games: grab on B, grind on Y.
// "skater" is the default: a full old-school skate-game feel on top of the classic face buttons. Hold A to
// crouch and let go to ollie (longer hold, higher pop), flick the stick up-down for a manual (down-up for a
// nose manual), LB/RB spin in the air, RT reverts a vert landing. The others keep press-to-ollie.
export const PAD_LAYOUTS = {
  skater: { name: 'Skater (default: hold A and let go to ollie, flick manuals, bumper spins)', face: { 0: 'jump', 2: 'trick', 1: 'grab', 3: 'grind' }, swap: false, feel: true },
  standard: { name: 'Standard', face: { 0: 'jump', 2: 'trick', 3: 'grab', 1: 'grind' }, swap: false },
  classic: { name: 'Classic skate (B grab · Y grind)', face: { 0: 'jump', 2: 'trick', 1: 'grab', 3: 'grind' }, swap: false },
  southpaw: { name: 'Southpaw (sticks swapped)', face: { 0: 'jump', 2: 'trick', 3: 'grab', 1: 'grind' }, swap: true },
};
let PADMAP = { ...BASE_PAD, ...PAD_LAYOUTS.standard.face };
// UI navigation from the pad
const PAD_UI = { 12: 'up', 13: 'down', 14: 'left', 15: 'right', 0: 'ok', 1: 'back', 9: 'start', 4: 'tabL', 5: 'tabR' };
const REPEAT_DELAY = 0.36, REPEAT_RATE = 0.1;

// Radial deadzone with a rescaled live zone, so small stick drift never moves
// Kip and the full range is still reachable.
function radial(x, y, dz) {
  const m = Math.hypot(x, y);
  if (m < dz) return [0, 0, 0];
  const n = Math.min(1, (m - dz) / (1 - dz));
  return [x / m * n, y / m * n, n];
}

export class Input {
  constructor(dom) {
    this.dom = dom;
    this.held = {}; this.pressT = {}; this.releaseT = {}; this.consumed = {}; this.holdLen = {}; this.relUsed = {};
    for (const a of ACTIONS) { this.held[a] = false; this.pressT[a] = -99; this.releaseT[a] = -99; }
    this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 };
    this.trigL = 0; this.trigR = 0; // analog triggers 0..1
    this.time = 0; this.lastDt = 0;
    // What can this machine do? Phones/tablets start in touch mode; everything
    // else waits for a controller.
    const coarse = matchMedia?.('(pointer: coarse)').matches, fine = matchMedia?.('(any-pointer: fine)').matches;
    this.touchCapable = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
    this.touchFirst = this.touchCapable && (coarse || !fine);
    this.device = this.touchFirst ? 'touch' : 'pad';
    this.kbmListeners = []; this._lastPointer = '';
    this.skill = { x: 0, y: 0 };
    this.touch = { stick: null, look: null, stickV: { x: 0, y: 0 }, lookD: { x: 0, y: 0 } };
    this.padPrev = {};
    this.padIndex = -1; this.padName = '';
    this.listeners = []; this.uiListeners = []; this.deviceListeners = []; this.padListeners = [];
    // tunables (from settings)
    this.deadzone = 0.16; this.lookSpeed = 1; this.sprintToggle = false; this.rumbleScale = 1; this.lookAccel = true;
    this._lookHeld = 0; this._navHeld = { dir: null, t: 0, next: 0 };
    this._rumbleEnd = 0; this._rumbleStrength = 0;

    // Xbox console Edge: hand the controller to the page, not to the mouse-cursor emulation.
    try { if ('gamepadInputEmulation' in navigator) navigator.gamepadInputEmulation = 'gamepad'; } catch (_) { /* read-only elsewhere */ }

    // ---- keyboard & mouse: not supported. Swallow them and say so. ----
    addEventListener('keydown', (e) => {
      if (['F11', 'F12', 'F5'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; // leave browser shortcuts alone
      e.preventDefault();
      if (!e.repeat) this._kbm('keyboard');
    }, true);
    // A finger on the glass in the last moment always wins: mobile browsers fire compatibility
    // mouse events after a tap, and iOS Safari can even label a tap's click as pointerType "mouse".
    this._touchT = -1e9;
    const touchedRecently = () => performance.now() - this._touchT < 1500;
    for (const ev of ['touchstart', 'touchend']) addEventListener(ev, () => { this._touchT = performance.now(); }, { capture: true, passive: true });
    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') this._touchT = performance.now();
      this._lastPointer = touchedRecently() ? 'touch' : e.pointerType;
      if (this._lastPointer === 'mouse') { e.preventDefault(); this._kbm('mouse'); }
    }, true);
    addEventListener('mousedown', (e) => { if (!touchedRecently() && this._lastPointer === 'mouse') e.preventDefault(); }, true);
    // trusted mouse clicks never reach the UI (the controller navigator clicks programmatically)
    addEventListener('click', (e) => {
      if (!e.isTrusted || touchedRecently()) return;
      if (e.pointerType === 'mouse' || (!e.pointerType && this._lastPointer === 'mouse')) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    addEventListener('wheel', (e) => { e.preventDefault(); }, { passive: false, capture: true });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    // any finger on the glass switches to touch controls
    addEventListener('touchstart', () => this.setDevice('touch'), { capture: true, passive: true });
    addEventListener('gamepadconnected', (e) => {
      if (this.padIndex < 0 || this.padIndex === e.gamepad.index) { const fresh = this.padIndex < 0; this.padIndex = e.gamepad.index; this.padName = e.gamepad.id; if (fresh) this._swallowHeld(e.gamepad); }
      this.setDevice('pad');
      for (const l of this.padListeners) l(true, e.gamepad);
    });
    addEventListener('gamepaddisconnected', (e) => {
      if (e.gamepad.index !== this.padIndex) return;
      this.padIndex = -1; this.padPrev = {};
      for (const a of ACTIONS) if (this.held[a]) this._release(a, true);
      for (const l of this.padListeners) l(false, e.gamepad);
    });
  }
  // Accessibility: with sprintToggle on, a press of RT latches push/sprint on and the next press turns
  // it off; letting go of the trigger does nothing. Resets (pause, layout change, unplug) force it off.
  _press(a) { if (a === 'sprint' && this.sprintToggle && this.held.sprint) { this._release(a, true); return; } if (!this.held[a]) { if (a === 'sprint') this.sprintGap = this.time - (this.releaseT.sprint ?? -99); /* how long RT had been left alone (js/player.js meantTransfer) */ this.held[a] = true; this.pressT[a] = this.time; this.consumed[a] = false; for (const l of this.listeners) l(a); } }
  _release(a, force = false) { if (a === 'sprint' && this.sprintToggle && !force) return; if (this.held[a]) { this.held[a] = false; this.releaseT[a] = this.time; this.holdLen[a] = this.time - this.pressT[a]; this.relUsed[a] = force; } }
  // Buffered release (the skater ollie fires on letting go): true once per release within the window.
  takeRelease(a, window = 0.12) { if (this.relUsed[a] || this.held[a] || this.time - this.releaseT[a] > window + this.lastDt + 1e-6) return false; this.relUsed[a] = true; return true; }
  _ui(u, repeat = false) { for (const l of this.uiListeners) l(u, repeat); }
  _kbm(kind) { const now = performance.now(); if (now - (this._kbmT || 0) < 400) return; this._kbmT = now; for (const l of this.kbmListeners) l(kind); }
  onKbm(fn) { this.kbmListeners.push(fn); }
  onPress(fn) { this.listeners.push(fn); }
  onUI(fn) { this.uiListeners.push(fn); }
  onDevice(fn) { this.deviceListeners.push(fn); }
  onPad(fn) { this.padListeners.push(fn); }
  setDevice(d) { if (d === this.device) return; this.device = d; for (const l of this.deviceListeners) l(d); }
  get padConnected() { return this.padIndex >= 0; }
  get padMapping() { const g = this.padIndex >= 0 && navigator.getGamepads ? navigator.getGamepads()[this.padIndex] : null; return g ? g.mapping : ''; }
  setLayout(name) {
    const L = PAD_LAYOUTS[name] || PAD_LAYOUTS.standard;
    for (const a of ACTIONS) if (this.held[a]) this._release(a, true);
    PADMAP = { ...BASE_PAD, ...L.face }; this.swapSticks = L.swap; this.layout = name; this.feel = !!L.feel;
    return Object.fromEntries(Object.entries(L.face).map(([i, a]) => [a, +i]));
  }

  // Buffered press: true if pressed within `window` seconds and not yet consumed.
  pressed(a, window = 0) {
    if (this.consumed[a]) return false;
    // a press counts for the frame it arrived in plus the buffer window
    return this.pressT[a] > -99 && this.time - this.pressT[a] <= window + this.lastDt + 1e-6;
  }
  consume(a) { this.consumed[a] = true; }
  take(a, window = 0.12) { if (this.pressed(a, window)) { this.consume(a); return true; } return false; }
  heldFor(a) { return this.held[a] ? this.time - this.pressT[a] : 0; }
  // Drop every buffered press (used when leaving menus so "A to resume" never jumps).
  // Buttons still held (e.g. B used to close the pause menu) must be pressed again to act.
  clearPresses() { for (const a of ACTIONS) { this.consumed[a] = true; this.held[a] = false; } }

  // Dual-motor rumble. weak = high-frequency buzz, strong = low thump. Never
  // cuts short a stronger effect that is still playing.
  rumble(weak, strong, ms = 120) {
    if (this.rumbleScale <= 0 || this.padIndex < 0 || this.device !== 'pad') return;
    const gp = navigator.getGamepads?.()[this.padIndex];
    if (!gp) return;
    const s = Math.max(weak, strong);
    const now = performance.now();
    if (now < this._rumbleEnd && s < this._rumbleStrength) return;
    this._rumbleEnd = now + ms; this._rumbleStrength = s;
    const k = this.rumbleScale;
    try {
      if (gp.vibrationActuator?.playEffect) {
        gp.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: clamp(weak * k, 0, 1), strongMagnitude: clamp(strong * k, 0, 1) }).catch(() => {});
      } else if (gp.hapticActuators?.[0]?.pulse) {
        gp.hapticActuators[0].pulse(clamp(s * k, 0, 1), ms);
      }
    } catch (_) { /* no haptics */ }
  }

  bindTouch(root) {
    const stickEl = root.querySelector('#stick'), knob = root.querySelector('#knob');
    const T = this.touch;
    const pos = (t) => ({ x: t.clientX, y: t.clientY });
    root.addEventListener('touchstart', (e) => {
      this.setDevice('touch');
      for (const t of e.changedTouches) {
        const btn = t.target.closest?.('[data-act]');
        if (btn) { const a = btn.dataset.act; this._press(a); btn.classList.add('on'); btn._tid = t.identifier; continue; }
        // landscape: left 42% is the stick zone; portrait: the lower-left of the controls deck
        const portrait = innerHeight > innerWidth * 1.1;
        const inStick = portrait ? t.clientX < innerWidth * 0.5 && t.clientY > innerHeight * 0.55 : t.clientX < innerWidth * 0.42;
        if (inStick && !T.stick) {
          T.stick = { id: t.identifier, o: pos(t) };
          stickEl.style.left = (t.clientX - 60) + 'px'; stickEl.style.top = (t.clientY - 60) + 'px'; stickEl.classList.add('on');
        } else if (!T.look) T.look = { id: t.identifier, p: pos(t), s: pos(t) }; // s: where the thumb landed (the hoops skill stick reads the drag from there)
      }
      e.preventDefault();
    }, { passive: false });
    root.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (T.stick && t.identifier === T.stick.id) {
          const dx = t.clientX - T.stick.o.x, dy = t.clientY - T.stick.o.y;
          const len = Math.hypot(dx, dy), m = Math.min(len, 55) / (len || 1);
          T.stickV.x = dx * m / 55; T.stickV.y = dy * m / 55;
          knob.style.transform = `translate(${dx * m}px,${dy * m}px)`;
        } else if (T.look && t.identifier === T.look.id) {
          T.lookD.x += t.clientX - T.look.p.x; T.lookD.y += t.clientY - T.look.p.y; T.look.p = pos(t);
        }
      }
      e.preventDefault();
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) {
        if (T.stick && t.identifier === T.stick.id) { T.stick = null; T.stickV.x = T.stickV.y = 0; knob.style.transform = ''; stickEl.classList.remove('on'); }
        if (T.look && t.identifier === T.look.id) T.look = null;
        root.querySelectorAll('[data-act]').forEach((b) => { if (b._tid === t.identifier) { this._release(b.dataset.act); b.classList.remove('on'); b._tid = null; } });
      }
    };
    root.addEventListener('touchend', end); root.addEventListener('touchcancel', end);
  }

  // The press that wakes a controller (browsers hide pads until one) only wakes it: it must not also
  // jump, pick a menu item or skip dialogue. Buttons already down count as seen until released.
  _swallowHeld(gp) { gp.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.5) this.padPrev[gp.index + ':' + i] = true; }); }
  _pollPad(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = this.padIndex >= 0 ? pads[this.padIndex] : null;
    if (!gp || !gp.connected) {
      gp = null;
      // some browsers never fire gamepadconnected until a button is pressed: adopt the first live pad
      for (const p of pads) if (p && p.connected && p.buttons.some((b) => b.pressed)) { gp = p; this.padIndex = p.index; this.padName = p.id; this._swallowHeld(p); for (const l of this.padListeners) l(true, p); break; }
    }
    if (!gp) return null;
    const L = this.swapSticks ? 2 : 0, Rr = this.swapSticks ? 0 : 2;
    const [mx, my, mm] = radial(gp.axes[L] || 0, gp.axes[L + 1] || 0, this.deadzone);
    const [rx, ry, rm] = radial(gp.axes[Rr] || 0, gp.axes[Rr + 1] || 0, this.deadzone);
    const btn = (i) => gp.buttons[i] || { pressed: false, value: 0 };
    this.trigL = btn(6).value || (btn(6).pressed ? 1 : 0);
    this.trigR = btn(7).value || (btn(7).pressed ? 1 : 0);
    let used = mm > 0 || rm > 0;
    gp.buttons.forEach((b, i) => {
      const thr = (i === 6 || i === 7) ? 0.35 : 0.5;
      const on = b.pressed || b.value > thr;
      const key = gp.index + ':' + i;
      const was = this.padPrev[key];
      if (on && !was) {
        used = true;
        const a = PADMAP[i]; if (a) this._press(a);
        const u = PAD_UI[i]; if (u) { this._ui(u); if (u === 'up' || u === 'down' || u === 'left' || u === 'right') this._navHeld = { dir: u, t: 0, next: REPEAT_DELAY, btn: true }; }
      }
      if (!on && was) { const a = PADMAP[i]; if (a) this._release(a); if (this._navHeld.btn && PAD_UI[i] === this._navHeld.dir) this._navHeld = { dir: null, t: 0, next: 0 }; }
      this.padPrev[key] = on;
    });
    // left stick also navigates menus, with key-repeat
    const sx = gp.axes[L] || 0, sy = gp.axes[L + 1] || 0;
    const sdir = Math.hypot(sx, sy) < 0.55 ? null : Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? 'right' : 'left') : (sy > 0 ? 'down' : 'up');
    const N = this._navHeld;
    if (!N.btn) {
      if (sdir !== N.dir) { this._navHeld = { dir: sdir, t: 0, next: REPEAT_DELAY }; if (sdir) this._ui(sdir); }
    }
    if (this._navHeld.dir) {
      const H = this._navHeld; H.t += dt;
      if (H.t >= H.next) { H.next += REPEAT_RATE; this._ui(H.dir, true); }
    }
    if (used) this.setDevice('pad');
    // camera: response curve for fine aim, plus acceleration when held at full tilt
    let lx = 0, ly = 0;
    if (rm > 0) {
      const curve = Math.pow(rm, 1.8) / rm;
      this._lookHeld = rm > 0.92 ? this._lookHeld + dt : 0;
      const accel = this.lookAccel ? 1 + Math.min(0.45, Math.max(0, this._lookHeld - 0.3) * 1.2) : 1;
      lx = rx * curve * 2.5 * accel * this.lookSpeed * dt;
      ly = ry * curve * 1.7 * this.lookSpeed * dt;
    } else this._lookHeld = 0;
    return { mx, my, lx, ly, rx: rm > 0 ? rx : 0, ry: rm > 0 ? ry : 0 };
  }

  update(dt) {
    this.time += dt; this.lastDt = dt;
    let mx = 0, my = 0, lx = 0, ly = 0, sx = 0, sy = 0;
    // gamepad
    const p = this._pollPad(dt);
    if (p) {
      if (p.mx || p.my) { mx = p.mx; my = p.my; }
      lx += p.lx; ly += p.ly; sx = p.rx; sy = p.ry;
    } else { this.trigL = this.trigR = 0; }
    // touch
    if (this.touch.stick) { mx = this.touch.stickV.x; my = this.touch.stickV.y; }
    lx += this.touch.lookD.x * 0.006; ly += this.touch.lookD.y * 0.005; this.touch.lookD.x = this.touch.lookD.y = 0;
    const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    this.move.x = mx; this.move.y = my;
    this.look.x = lx; this.look.y = clamp(ly, -1, 1);
    // the skill stick: the right stick's raw tilt (or, on a phone, the right-side drag from where the thumb landed)
    const L = this.touch.look; if (L && !(sx || sy)) { const dx = (L.p.x - L.s.x) / 55, dy = (L.p.y - L.s.y) / 55, l = Math.hypot(dx, dy); sx = l > 1 ? dx / l : dx; sy = l > 1 ? dy / l : dy; }
    this.skill.x = sx; this.skill.y = sy;
  }
}
