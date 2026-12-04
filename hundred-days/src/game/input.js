/**
 * One input model for keyboard + mouse, gamepad and touch.
 *
 * Each frame the game reads:
 *   move   {x, y}  -1..1, y forward (left stick, WASD, touch joystick)
 *   look   {x, y}  camera orbit delta in radians (mouse drag, right stick, touch drag)
 *   zoom           camera distance delta (wheel, pinch, triggers)
 *   run            held (Shift, B / right trigger, touch toggle)
 *   pressed        Set of one-frame actions: interact, cancel, menu, fast, choice1..4, up, down
 * and calls endFrame() afterwards.
 */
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
    this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';
    this.pads = {};
    this._keyboard();
    this._mouse();
    this._touch(ui);
  }

  _keyboard() {
    const map = { KeyE: 'interact', Enter: 'interact', Space: 'interact', Escape: 'cancel', KeyQ: 'cancel', KeyM: 'menu', Tab: 'menu', Digit1: 'choice1', Digit2: 'choice2', Digit3: 'choice3', Digit4: 'choice4', Digit5: 'choice5', Digit6: 'choice6', Digit7: 'choice7', KeyJ: 'journal', ArrowUp: 'up', ArrowDown: 'down' };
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

  poll() {
    // keyboard
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    let run = k.has('ShiftLeft') || k.has('ShiftRight');
    this.fastHeld = k.has('KeyT');
    if (this.touchMove) { x = this.touchMove.x; y = this.touchMove.y; }
    // gamepads
    for (const gp of navigator.getGamepads?.() || []) {
      if (!gp) continue;
      const dz = (v) => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
      const lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
      if (lx || ly) { x = lx; y = -ly; this.mode = 'pad'; }
      this.look.x -= rx * 0.045; this.look.y += ry * 0.035;
      const btn = (i) => gp.buttons[i]?.pressed;
      const prev = this.pads[gp.index] || [];
      const edge = (i, name) => { if (btn(i) && !prev[i]) { this.pressed.add(name); this.mode = 'pad'; } };
      edge(0, 'interact'); edge(1, 'cancel'); edge(9, 'menu'); edge(8, 'journal'); edge(12, 'up'); edge(13, 'down'); edge(3, 'fast');
      run = run || btn(10) || (gp.buttons[7]?.value || 0) > 0.4;
      if (btn(3)) this.fastHeld = true;
      if (btn(4)) this.zoom += 0.06; if (btn(5)) this.zoom -= 0.06;
      this.pads[gp.index] = gp.buttons.map((b) => b.pressed);
    }
    this.move.x = x; this.move.y = y;
    this.run = run || this.runToggle;
  }

  endFrame() { this.look.x = 0; this.look.y = 0; this.zoom = 0; this.pressed.clear(); }
}
