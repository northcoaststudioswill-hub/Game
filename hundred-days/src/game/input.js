/**
 * One input model for keyboard + mouse, gamepad and touch.
 *
 * Each frame the game reads:
 *   move   {x, y}  -1..1, y forward (left stick, WASD, touch joystick)
 *   look   {x, y}  camera orbit delta in radians (mouse drag, right stick, touch drag)
 *   zoom           camera distance delta (wheel, pinch, triggers)
 *   run            held (Shift, B / right trigger, touch toggle)
 *   pressed        Set of one-frame actions: interact, cancel, menu, journal, fast, choice1..7,
 *                  up / down / left / right (UI navigation, with key-repeat on sticks and d-pad),
 *                  tabL / tabR (LB / RB, [ ]: sections of a book or a menu), info (d-pad up, I: show the HUD)
 *   leap           B on her feet, C: jump, climb, vault, slide (move/mover.js); B still leaves whatever is open
 *   altL / altR    d-pad left / right, R: the next thing the button could do here
 *   scroll         UI scroll delta (right stick while a panel is open)
 * and calls endFrame() afterwards.
 *
 * Buttons the post takes (courier.js, trade/):
 *   whistle        d-pad down, G: calls people over. The only one out on the plaza
 *   at the sorting table only: LB / RB, [ ] order · X, J the bench · Y, T Tamsin · B, Esc done
 *
 * Gamepads use the browser's "standard" mapping, which is what Xbox controllers report on every
 * desktop browser:
 *   left stick move · right stick camera · RT or left-stick click run · LB / RB zoom
 *   A interact / choose · B leave / back · X journal · Y (hold) hurry time · View journal · Menu menu
 *   d-pad / left stick navigate menus and answers
 * Sticks use a radial dead zone with a response curve, and the camera turns at a fixed rate in
 * radians per second, so it feels the same at any frame rate. Rumble goes through the controller's
 * vibrationActuator where the browser supports it.
 */
const SETTINGS_KEY = 'lhd-pad';
export class Input {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.keys = new Set();
    this.move = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.zoom = 0;
    this.run = false;
    this.runToggle = false;
    this.pressed = new Set();
    this.fastHeld = false;
    this.interactHeld = false; // A / E / Space / Enter / the touch action button, held
    this.touchHold = false;
    this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';
    this.pads = {};
    this.scroll = 0;
    this.nav = { dir: null, t: 0 };
    this.settings = { invertY: false, sensitivity: 1, rumble: true };
    try { Object.assign(this.settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch (e) { /* */ }
    this.onPad = null; // (event: 'connected' | 'disconnected', name) => void
    addEventListener('gamepadconnected', (e) => { this.mode = 'pad'; this.onPad?.('connected', e.gamepad.id); });
    addEventListener('gamepaddisconnected', (e) => this.onPad?.('disconnected', e.gamepad.id));
    this._keyboard();
    this._mouse();
    this._touch(ui);
  }

  _keyboard() {
    const map = { ArrowLeft: 'left', ArrowRight: 'right', KeyE: 'interact', Enter: 'interact', Space: 'interact', Escape: 'cancel', KeyQ: 'cancel', KeyM: 'menu', Tab: 'menu', Digit1: 'choice1', Digit2: 'choice2', Digit3: 'choice3', Digit4: 'choice4', Digit5: 'choice5', Digit6: 'choice6', Digit7: 'choice7', KeyJ: 'journal', KeyR: 'altR', KeyI: 'info', KeyC: 'leap', BracketLeft: 'tabL', BracketRight: 'tabR', PageUp: 'tabL', PageDown: 'tabR', NumpadEnter: 'interact', KeyH: 'guide', KeyG: 'whistle', KeyF: 'fullscreen', ArrowUp: 'up', ArrowDown: 'down' };
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input,select,textarea')) return;
      if (!e.repeat && map[e.code]) this.pressed.add(map[e.code]);
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code);
      this.mode = 'keyboard';
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
  }

  _mouse() {
    let drag = null;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      drag = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !drag) return;
      this.look.x -= (e.clientX - drag.x) * 0.006; this.look.y += (e.clientY - drag.y) * 0.005;
      drag = { x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') drag = null; });
    this.canvas.addEventListener('wheel', (e) => { this.zoom += e.deltaY * 0.004; e.preventDefault(); }, { passive: false });
  }

  /** Left half: floating joystick. Right half: drag to orbit, pinch to zoom. */
  _touch(ui) {
    const stick = ui.stick, knob = ui.knob;
    let move = null; const looks = new Map(); let pinch = null;
    const R = 56;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      this.mode = 'touch';
      const r = this.canvas.getBoundingClientRect();
      if (!move && e.clientX - r.left < r.width * 0.45) {
        move = { id: e.pointerId, x: e.clientX, y: e.clientY };
        stick.style.left = e.clientX - r.left + 'px'; stick.style.top = e.clientY - r.top + 'px'; stick.classList.add('on');
        knob.style.transform = 'translate(-50%,-50%)';
      } else looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (looks.size === 2) { const [a, b] = [...looks.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') return;
      if (move && e.pointerId === move.id) {
        let dx = e.clientX - move.x, dy = e.clientY - move.y;
        const l = Math.hypot(dx, dy);
        if (l > R) { dx *= R / l; dy *= R / l; }
        this.touchMove = { x: dx / R, y: -dy / R };
        knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        return;
      }
      const p = looks.get(e.pointerId);
      if (!p) return;
      if (looks.size === 2 && pinch) {
        p.x = e.clientX; p.y = e.clientY;
        const [a, b] = [...looks.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        this.zoom += (pinch - d) * 0.02; pinch = d;
        return;
      }
      this.look.x -= (e.clientX - p.x) * 0.008; this.look.y += (e.clientY - p.y) * 0.006;
      p.x = e.clientX; p.y = e.clientY;
    });
    const end = (e) => {
      if (move && e.pointerId === move.id) { move = null; this.touchMove = null; stick.classList.remove('on'); }
      looks.delete(e.pointerId); if (looks.size < 2) pinch = null;
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch (e) { /* */ } }

  /** The first connected pad (for rumble and glyphs). */
  pad() { for (const gp of navigator.getGamepads?.() || []) if (gp && gp.connected) return gp; return null; }

  /** Rumble: strong (low motor) and weak (high motor) 0..1 for ms. */
  rumble(strong, weak, ms) {
    if (!this.settings.rumble || this.mode !== 'pad') return;
    const gp = this.pad();
    try { gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }); } catch (e) { /* */ }
  }

  poll(dt = 1 / 60) {
    // keyboard
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    let run = k.has('ShiftLeft') || k.has('ShiftRight');
    this.fastHeld = k.has('KeyT');
    this.interactHeld = !!this.touchHold || k.has('KeyE') || k.has('Enter') || k.has('Space');
    if (this.touchMove) { x = this.touchMove.x; y = this.touchMove.y; }
    // gamepads
    let navX = 0, navY = 0;
    for (const gp of navigator.getGamepads?.() || []) {
      if (!gp || !gp.connected) continue;
      // radial dead zone, rescaled, with a response curve for fine control near the centre
      const stick = (ax, ay, dead, curve) => {
        const m = Math.hypot(ax, ay);
        if (m < dead) return [0, 0];
        const k = Math.pow(Math.min(1, (m - dead) / (1 - dead)), curve) / m;
        return [ax * k, ay * k];
      };
      const [lx, ly] = stick(gp.axes[0] || 0, gp.axes[1] || 0, 0.16, 1.2);
      const [rx, ry] = stick(gp.axes[2] || 0, gp.axes[3] || 0, 0.14, 1.7);
      if (lx || ly) { x = lx; y = -ly; this.mode = 'pad'; }
      if (rx || ry) this.mode = 'pad';
      const sens = this.settings.sensitivity;
      this.look.x -= rx * 3.0 * sens * dt;
      this.look.y += ry * 2.0 * sens * dt * (this.settings.invertY ? -1 : 1);
      this.scroll += ry * 900 * dt;
      const btn = (i) => !!gp.buttons[i]?.pressed;
      const prev = this.pads[gp.index] || [];
      if (gp.buttons.some((b) => b.pressed)) this.mode = 'pad';
      const edge = (i, name) => { if (btn(i) && !prev[i]) { this.pressed.add(name); this.mode = 'pad'; } };
      edge(0, 'interact'); edge(1, 'cancel'); edge(1, 'leap'); edge(9, 'menu'); edge(8, 'journal'); edge(2, 'journal'); edge(12, 'info'); edge(13, 'whistle'); edge(4, 'tabL'); edge(5, 'tabR'); edge(14, 'altL'); edge(15, 'altR');
      // left-stick click toggles running, right trigger runs while held
      if (btn(10) && !prev[10]) this.runToggle = !this.runToggle;
      run = run || (gp.buttons[7]?.value || 0) > 0.35;
      if (btn(3)) this.fastHeld = true;
      if (btn(0)) this.interactHeld = true;
      if (btn(4)) this.zoom += 1.6 * dt; if (btn(5)) this.zoom -= 1.6 * dt;
      // navigation: d-pad, or the left stick pushed most of the way
      navX += (btn(15) ? 1 : 0) - (btn(14) ? 1 : 0); navY += (btn(12) ? 1 : 0) - (btn(13) ? 1 : 0);
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (Math.abs(ax) > 0.6 && Math.abs(ax) > Math.abs(ay)) navX += Math.sign(ax);
      if (Math.abs(ay) > 0.6 && Math.abs(ay) >= Math.abs(ax)) navY -= Math.sign(ay);
      this.pads[gp.index] = gp.buttons.map((b) => b.pressed);
    }
    // navigation with repeat: first step at once, then after 0.4 s every 0.13 s
    const dir = navY > 0 ? 'up' : navY < 0 ? 'down' : navX > 0 ? 'right' : navX < 0 ? 'left' : null;
    if (dir !== this.nav.dir) { this.nav.dir = dir; this.nav.t = 0.4; if (dir) this.pressed.add(dir); }
    else if (dir) { this.nav.t -= dt; if (this.nav.t <= 0) { this.nav.t = 0.13; this.pressed.add(dir); } }
    this.move.x = x; this.move.y = y;
    this.run = run || this.runToggle;
    document.body.classList.toggle('pad', this.mode === 'pad');
  }

  endFrame() { this.look.x = 0; this.look.y = 0; this.zoom = 0; this.scroll = 0; this.pressed.clear(); }
}
