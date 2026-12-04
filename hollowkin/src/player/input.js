// Unified input: keyboard + mouse, Xbox-style gamepad, and touch. Produces abstract actions so
// gameplay never asks which device is in use.
export const DEFAULT_BINDINGS = {
  forward: ['KeyW', 'ArrowUp'], back: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'], interact: ['KeyE'], swap: ['KeyQ'], manage: ['Tab', 'KeyM'],
  designate: ['KeyF'], build: ['KeyB'], menu: ['Escape'], perf: ['F3', 'Backquote'], commune: ['KeyC'], secreteKey: ['KeyR'],
  chronicle: ['KeyJ'], pause: ['KeyP'], speed: ['Period'], help: ['KeyH'],
};

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.bindings = JSON.parse(JSON.stringify(DEFAULT_BINDINGS));
    this.keys = new Set();
    this.pressed = new Set();   // actions pressed this frame
    this.mouse = { dx: 0, dy: 0, x: 0, y: 0, buttons: 0, wheel: 0, clicked: [false, false, false], locked: false, nx: 0, ny: 0 };
    this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 }; this.zoom = 0;
    this.held = { dig: false, secrete: false, interact: false, sprint: false };
    // phones and tablets start in touch mode, so the first tips name the touch controls
    this.device = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';
    this.sensitivity = 1; this.invertY = false;
    this.touch = { active: false, stick: null, lookId: null, lastLook: null, buttons: {}, pinch: null };
    // menu navigation from a controller: edges for D-pad / left stick (with key-repeat), A, B, LB, RB
    this.nav = new Set(); this.navHold = { dir: null, t: 0 };
    this.padPrev = []; this.panAcc = { x: 0, y: 0 }; this.pan = { x: 0, y: 0 };
    this.enabled = true;
    this.bind();
  }
  bind() {
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Tab' || e.code === 'F3' || e.code === 'Space') e.preventDefault();
      if (!this.keys.has(e.code)) for (const [a, ks] of Object.entries(this.bindings)) if (ks.includes(e.code)) this.pressed.add(a);
      this.keys.add(e.code); this.device = 'keyboard';
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('gamepadconnected', (e) => { this.device = 'gamepad'; this.padConnected = e.gamepad.id || 'Controller'; });
    addEventListener('blur', () => { this.keys.clear(); this.mouse.buttons = 0; });
    this.canvas.addEventListener('mousedown', (e) => { this.mouse.buttons |= 1 << e.button; this.mouse.clicked[e.button] = true; this.device = 'keyboard'; });
    addEventListener('mouseup', (e) => { this.mouse.buttons &= ~(1 << e.button); });
    addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      this.mouse.nx = (e.clientX / innerWidth) * 2 - 1; this.mouse.ny = -(e.clientY / innerHeight) * 2 + 1;
      if (this.mouse.locked || (this.mouse.buttons & 6) || (this.dragLook && (this.mouse.buttons & 1))) { this.mouse.dx += e.movementX; this.mouse.dy += e.movementY; }
    });
    this.canvas.addEventListener('wheel', (e) => { this.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.mouse.locked = document.pointerLockElement === this.canvas; });
    // touch: left half = movement stick, right half = look; buttons are DOM elements registered by the HUD
    this.canvas.addEventListener('touchstart', (e) => this.onTouch(e, 'start'), { passive: false });
    this.canvas.addEventListener('touchmove', (e) => this.onTouch(e, 'move'), { passive: false });
    this.canvas.addEventListener('touchend', (e) => this.onTouch(e, 'end'), { passive: false });
    this.canvas.addEventListener('touchcancel', (e) => this.onTouch(e, 'end'), { passive: false });
  }
  onTouch(e, kind) {
    e.preventDefault();
    this.device = 'touch'; this.touch.active = true;
    for (const t of e.changedTouches) {
      if (kind === 'start') {
        if (t.clientX < innerWidth * 0.42 && !this.touch.stick && !this.touchManage) this.touch.stick = { id: t.identifier, ox: t.clientX, oy: t.clientY, x: t.clientX, y: t.clientY };
        else if (this.touch.lookId == null) { this.touch.lookId = t.identifier; this.touch.lastLook = { x: t.clientX, y: t.clientY, t0: performance.now(), sx: t.clientX, sy: t.clientY }; }
        else if (!this.touch.pinch) { this.touch.pinch = { id: t.identifier, d: 0 }; this.touch.lastLook.t0 = -1e9; }
      } else if (kind === 'move') {
        if (this.touch.stick && t.identifier === this.touch.stick.id) { this.touch.stick.x = t.clientX; this.touch.stick.y = t.clientY; }
        else if (t.identifier === this.touch.lookId) {
          // with two fingers down the gesture is pinch/pan, not look
          if (!this.touch.pinch) { this.mouse.dx += (t.clientX - this.touch.lastLook.x) * 1.6; this.mouse.dy += (t.clientY - this.touch.lastLook.y) * 1.6; }
          this.touch.lastLook.x = t.clientX; this.touch.lastLook.y = t.clientY;
        }
      } else {
        if (this.touch.stick && t.identifier === this.touch.stick.id) this.touch.stick = null;
        if (t.identifier === this.touch.lookId) {
          const L = this.touch.lastLook;
          // a short tap on the right side counts as a click (used by the management view)
          if (performance.now() - L.t0 < 260 && Math.hypot(t.clientX - L.sx, t.clientY - L.sy) < 12) { this.mouse.clicked[0] = true; this.mouse.x = t.clientX; this.mouse.y = t.clientY; this.mouse.nx = (t.clientX / innerWidth) * 2 - 1; this.mouse.ny = -(t.clientY / innerHeight) * 2 + 1; }
          this.touch.lookId = null;
        }
        if (this.touch.pinch && t.identifier === this.touch.pinch.id) this.touch.pinch = null;
        if (e.touches.length < 2) this.touch.pinch = null;
      }
    }
    // two fingers: spread to zoom, drag the midpoint to pan
    if (kind === 'move' && this.touch.pinch && e.touches.length >= 2) {
      const a = e.touches[0], b = e.touches[1];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
      const P = this.touch.pinch;
      if (P.d) this.zoomAcc = (this.zoomAcc || 0) + (P.d - d) * 0.02;
      if (P.mx != null) { this.panAcc.x += mx - P.mx; this.panAcc.y += my - P.my; }
      P.d = d; P.mx = mx; P.my = my;
    }
  }
  // HUD touch buttons call these
  touchButton(name, down) { this.touch.buttons[name] = down; if (down) this.pressed.add(name); this.device = 'touch'; }

  is(action) { return (this.bindings[action] || []).some((k) => this.keys.has(k)); }
  poll() {
    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null; for (const p of pads) if (p && p.connected) { gp = p; break; }
    let gx = 0, gy = 0, lx = 0, ly = 0, gpDig = false, gpSec = false, gpSprint = false;
    if (gp) {
      const dz = (v) => (Math.abs(v) < 0.15 ? 0 : (v - Math.sign(v) * 0.15) / 0.85);
      gx = dz(gp.axes[0] || 0); gy = dz(gp.axes[1] || 0); lx = dz(gp.axes[2] || 0); ly = dz(gp.axes[3] || 0);
      const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4));
      const edge = (i, action) => { if (b(i) && !this.padPrev[i]) this.pressed.add(action); };
      // Xbox layout: A0 B1 X2 Y3 LB4 RB5 LT6 RT7 View8 Menu9 LS10 RS11 Dpad 12-15
      edge(0, 'interact'); edge(1, 'back'); edge(2, 'commune'); edge(3, 'swap'); edge(4, 'build'); edge(5, 'designate');
      edge(8, 'manage'); edge(9, 'menu'); edge(12, 'zoomIn'); edge(13, 'zoomOut'); edge(14, 'prevTool'); edge(15, 'nextTool');
      gpDig = b(7); gpSec = b(6); gpSprint = b(10);
      if (b(0)) this.held.interactPad = true; else this.held.interactPad = false;
      // navigation: buttons by edge, directions by edge then repeat while held
      if (b(0) && !this.padPrev[0]) this.nav.add('accept');
      if (b(1) && !this.padPrev[1]) this.nav.add('cancel');
      if (b(4) && !this.padPrev[4]) this.nav.add('tabPrev');
      if (b(5) && !this.padPrev[5]) this.nav.add('tabNext');
      const sx = gp.axes[0] || 0, sy = gp.axes[1] || 0;
      const dir = b(12) || sy < -0.6 ? 'up' : b(13) || sy > 0.6 ? 'down' : b(14) || sx < -0.6 ? 'left' : b(15) || sx > 0.6 ? 'right' : null;
      const H = this.navHold, now = performance.now() / 1000;
      if (dir !== H.dir) { H.dir = dir; if (dir) { this.nav.add(dir); H.t = now + 0.38; } }
      else if (dir && now > H.t) { this.nav.add(dir); H.t = now + 0.11; }
      this.gp = gp;
      for (let i = 0; i < gp.buttons.length; i++) this.padPrev[i] = b(i);
      if (Math.abs(gx) + Math.abs(gy) + Math.abs(lx) + Math.abs(ly) > 0.1 || gp.buttons.some((x) => x.pressed)) this.device = 'gamepad';
      this.gamepadName = gp.id;
    }
    let mx = (this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0);
    let my = (this.is('forward') ? 1 : 0) - (this.is('back') ? 1 : 0);
    if (this.touch.stick) {
      const s = this.touch.stick, R = 55;
      mx = Math.max(-1, Math.min(1, (s.x - s.ox) / R)); my = Math.max(-1, Math.min(1, -(s.y - s.oy) / R));
    }
    mx += gx; my -= gy;
    const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
    this.move.x = mx; this.move.y = my;
    const sens = this.sensitivity * (this.invertY ? -1 : 1);
    this.look.x = this.mouse.dx * 0.0025 * this.sensitivity + lx * 0.045 * this.sensitivity;
    this.look.y = this.mouse.dy * 0.0025 * sens + ly * 0.035 * sens;
    this.mouse.dx = 0; this.mouse.dy = 0;
    this.zoom = this.mouse.wheel + (this.zoomAcc || 0) + (this.pressed.has('zoomIn') ? -2 : 0) + (this.pressed.has('zoomOut') ? 2 : 0);
    this.mouse.wheel = 0; this.zoomAcc = 0;
    this.pan.x = this.panAcc.x; this.pan.y = this.panAcc.y; this.panAcc.x = this.panAcc.y = 0;
    const tb = this.touch.buttons;
    this.held.dig = !!(this.mouse.buttons & 1) && this.mouse.locked || gpDig || !!tb.dig;
    this.held.secrete = (!!(this.mouse.buttons & 2) && this.mouse.locked) || gpSec || !!tb.secrete || this.is('secreteKey');
    this.held.interact = this.is('interact') || !!this.held.interactPad || !!tb.interact;
    this.held.sprint = this.is('sprint') || gpSprint || (this.device === 'touch' && Math.hypot(mx, my) > 0.95);
  }
  consume(action) { if (this.pressed.has(action)) { this.pressed.delete(action); return true; } return false; }
  clicked(btn = 0) { const c = this.mouse.clicked[btn]; this.mouse.clicked[btn] = false; return c; }
  // a short rumble on controllers that support it (Xbox pads in Chromium-based browsers)
  rumble(strong = 0.4, weak = 0.4, ms = 80) {
    const a = this.gp && this.gp.vibrationActuator; if (!a || this.device !== 'gamepad' || this.rumbleOff) return;
    try { a.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }); } catch (e) { /* unsupported */ }
  }
  endFrame() { this.nav.clear(); this.pressed.clear(); this.mouse.clicked = [false, false, false]; }
  lock() { if (this.device !== 'touch' && this.canvas.requestPointerLock) { try { const r = this.canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ } } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
}
