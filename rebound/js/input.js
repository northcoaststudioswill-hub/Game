// Unified input: keyboard + mouse, Xbox-layout gamepads, and touch.
// Every action keeps a press timestamp so gameplay can buffer inputs.
import { clamp } from './util.js';

const ACTIONS = ['jump', 'trick', 'grab', 'grind', 'manual', 'sprint', 'form1', 'form2', 'form3', 'formNext', 'formPrev', 'foot', 'pause', 'build', 'rotL', 'rotR', 'confirm', 'back', 'camReset'];

const KEYMAP = {
  Space: 'jump', KeyJ: 'trick', KeyK: 'grab', KeyE: 'grab', KeyL: 'grind', KeyI: 'manual', ShiftLeft: 'sprint', ShiftRight: 'sprint',
  Digit1: 'form1', Digit2: 'form2', Digit3: 'form3', KeyQ: 'formPrev', KeyR: 'formNext', KeyF: 'foot', Digit0: 'foot',
  Escape: 'pause', KeyP: 'pause', KeyB: 'build', KeyZ: 'rotL', KeyX: 'rotR', Enter: 'confirm', Backspace: 'back', KeyC: 'camReset',
  KeyU: 'manual',
};
// Xbox standard mapping
const PADMAP = { 0: 'jump', 2: 'trick', 3: 'grab', 1: 'grind', 6: 'manual', 7: 'sprint', 4: 'formPrev', 5: 'formNext', 9: 'pause', 8: 'build', 12: 'form1', 15: 'form2', 14: 'form3', 13: 'foot', 10: 'camReset', 11: 'camReset' };

export class Input {
  constructor(dom) {
    this.dom = dom;
    this.held = {}; this.pressT = {}; this.releaseT = {}; this.consumed = {};
    for (const a of ACTIONS) { this.held[a] = false; this.pressT[a] = -99; this.releaseT[a] = -99; }
    this.keys = {};
    this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 };
    this.mouseDX = 0; this.mouseDY = 0;
    this.time = 0; this.lastDt = 0;
    this.device = 'keyboard';
    this.touch = { stick: null, look: null, stickV: { x: 0, y: 0 }, lookD: { x: 0, y: 0 } };
    this.padPrev = {};
    this.listeners = [];
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT')) return;
      this.keys[e.code] = true; this.device = 'keyboard';
      const a = KEYMAP[e.code];
      if (a) { if (!e.repeat) this._press(a); e.preventDefault(); }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      const a = KEYMAP[e.code];
      if (a) this._release(a);
    });
    addEventListener('blur', () => { this.keys = {}; for (const a of ACTIONS) this.held[a] = false; });
    // mouse look: drag or pointer lock
    this.dragging = false;
    dom.addEventListener('mousedown', (e) => { if (e.button === 0 || e.button === 2) { this.dragging = true; this.device = 'keyboard'; } });
    addEventListener('mouseup', () => { this.dragging = false; });
    addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === dom || this.dragging) { this.mouseDX += e.movementX; this.mouseDY += e.movementY; }
    });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener('dblclick', () => { try { dom.requestPointerLock?.(); } catch (_) { /* refused */ } });
  }
  _press(a) { if (!this.held[a]) { this.held[a] = true; this.pressT[a] = this.time; this.consumed[a] = false; for (const l of this.listeners) l(a); } }
  _release(a) { if (this.held[a]) { this.held[a] = false; this.releaseT[a] = this.time; } }
  onPress(fn) { this.listeners.push(fn); }

  // Buffered press: true if pressed within `window` seconds and not yet consumed.
  pressed(a, window = 0) {
    if (this.consumed[a]) return false;
    // a press counts for the frame it arrived in plus the buffer window
    return this.pressT[a] > -99 && this.time - this.pressT[a] <= window + this.lastDt + 1e-6;
  }
  consume(a) { this.consumed[a] = true; }
  take(a, window = 0.12) { if (this.pressed(a, window)) { this.consume(a); return true; } return false; }
  heldFor(a) { return this.held[a] ? this.time - this.pressT[a] : 0; }

  bindTouch(root) {
    const stickEl = root.querySelector('#stick'), knob = root.querySelector('#knob');
    const T = this.touch;
    const pos = (t) => ({ x: t.clientX, y: t.clientY });
    root.addEventListener('touchstart', (e) => {
      this.device = 'touch';
      for (const t of e.changedTouches) {
        const btn = t.target.closest?.('[data-act]');
        if (btn) { const a = btn.dataset.act; this._press(a); btn.classList.add('on'); btn._tid = t.identifier; continue; }
        if (t.clientX < innerWidth * 0.42 && !T.stick) {
          T.stick = { id: t.identifier, o: pos(t) };
          stickEl.style.left = (t.clientX - 60) + 'px'; stickEl.style.top = (t.clientY - 60) + 'px'; stickEl.classList.add('on');
        } else if (!T.look) T.look = { id: t.identifier, p: pos(t) };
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

  update(dt) {
    this.time += dt; this.lastDt = dt;
    // keyboard move
    let mx = 0, my = 0;
    const k = this.keys;
    if (k.KeyA || k.ArrowLeft) mx -= 1; if (k.KeyD || k.ArrowRight) mx += 1;
    if (k.KeyW || k.ArrowUp) my -= 1; if (k.KeyS || k.ArrowDown) my += 1;
    let lx = this.mouseDX * 0.0035, ly = this.mouseDY * 0.0035;
    this.mouseDX = this.mouseDY = 0;
    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const dz = (v) => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
      const ax = dz(gp.axes[0] || 0), ay = dz(gp.axes[1] || 0);
      if (ax || ay) { mx = ax; my = ay; this.device = 'pad'; }
      const rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
      lx += rx * 2.6 * dt; ly += ry * 1.8 * dt;
      gp.buttons.forEach((b, i) => {
        const a = PADMAP[i]; if (!a) return;
        const on = b.pressed || b.value > 0.5;
        const key = gp.index + ':' + i;
        if (on && !this.padPrev[key]) { this._press(a); this.device = 'pad'; }
        if (!on && this.padPrev[key]) this._release(a);
        this.padPrev[key] = on;
      });
      break;
    }
    // touch
    if (this.touch.stick) { mx = this.touch.stickV.x; my = this.touch.stickV.y; }
    lx += this.touch.lookD.x * 0.006; ly += this.touch.lookD.y * 0.005; this.touch.lookD.x = this.touch.lookD.y = 0;
    const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    this.move.x = mx; this.move.y = my;
    this.look.x = lx; this.look.y = clamp(ly, -1, 1);
  }
}
