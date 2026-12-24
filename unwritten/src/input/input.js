// Unified input: keyboard + mouse, Xbox-style gamepads and touch all feed one
// action state that the rest of the game reads. Edge-triggered actions
// (jumpPressed, attackPressed...) are true for exactly one update.

// Sticks are read as a whole (radially): a dead zone at the centre, the edge reached a little before the rim
// (worn sticks and diagonals rarely read a full 1), and the direction kept as it is, so a slight push on a
// diagonal is not snapped to an axis.
export const STICK = { moveDead: 0.14, lookDead: 0.12, outer: 0.94 };
const _st = [0, 0];
/** Radial dead zone: (x, y) to a vector whose length runs 0..1 from the dead zone to `outer`. Returns a shared array. */
export function radial(x, y, dead, outer = STICK.outer) {
  const m = Math.hypot(x, y);
  if (m <= dead) { _st[0] = 0; _st[1] = 0; return _st; }
  const k = Math.min(1, (m - dead) / (outer - dead)) / m;
  _st[0] = x * k; _st[1] = y * k; return _st;
}
/** The look stick's response: fine near the centre for aiming, quick at the rim; held hard over for a moment
 *  it speeds up a little more (turnBoost, 0..1), so a full turn round does not drag. Radians per second. */
export function lookRate(x, y, boost = 0) {
  const m = Math.hypot(x, y); if (m < 1e-6) { _st[0] = 0; _st[1] = 0; return _st; }
  const r = Math.pow(m, 1.7) / m;
  _st[0] = x * r * 3.1 * (1 + 0.45 * boost); _st[1] = y * r * 2.2;
  return _st;
}

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.settings = { mouseSensitivity: 1, stickSensitivity: 1, touchSensitivity: 1, invertY: false };
    // public action state
    this.moveX = 0; this.moveY = 0;           // +x = right, +y = forward
    this.lookX = 0; this.lookY = 0;           // radians this frame (yaw, pitch)
    this.zoom = 0;                            // metres this frame (+ = further)
    this.jumpHeld = false; this.sprintHeld = false;
    this.jumpPressed = this.dodgePressed = this.crouchPressed = this.attackPressed = this.interactPressed = this.walkTogglePressed = this.wavePressed = this.armPressed = false;
    this.menuPressed = false;
    this.choicePressed = 0; this.choiceMode = false;   // dialogue choices: 1-4 (keys), A/X/Y/B while choosing
    this.lastDevice = 'keyboard';             // 'keyboard' | 'gamepad' | 'touch'
    this.locked = false;

    this.keys = new Set();
    this._pressed = new Set();                // edge events collected between updates
    this._mouseDX = 0; this._mouseDY = 0; this._wheel = 0;
    this._padPrev = [];
    this.touch = { moveX: 0, moveY: 0, lookDX: 0, lookDY: 0, zoom: 0, sprint: false, jumpHeld: false };
    this.enabled = true;

    const press = (a) => this._pressed.add(a);
    addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.repeat) { if (this._gameKey(e.code)) e.preventDefault(); return; }
      this.keys.add(e.code); this.lastDevice = 'keyboard';
      switch (e.code) {
        case 'Space': press('jump'); break;
        case 'KeyQ': case 'AltLeft': press('dodge'); break;
        case 'KeyC': press('crouch'); break;
        case 'KeyE': case 'KeyF': press('interact'); break;
        case 'KeyJ': case 'Enter': press('attack'); break;
        case 'KeyK': press('heavy'); break;
        case 'KeyX': press('walk'); break;
        case 'KeyR': press('wave'); break;
        case 'KeyG': press('arm'); break;
        case 'KeyT': press('write'); break;
        case 'KeyV': press('plumb'); break;
        case 'Escape': press('menu'); break;
        case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4': case 'Numpad1': case 'Numpad2': case 'Numpad3': case 'Numpad4': press('choice' + e.code.slice(-1)); break;
      }
      if (this._gameKey(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this._mid = this._lmb = this._rmb = false; });

    // a tap also sends a made-up mousedown afterwards (iOS): ignore those, they are not a mouse
    this._touchT = -1e9;
    addEventListener('touchstart', () => { this._touchT = performance.now(); this.lastDevice = 'touch'; }, { passive: true, capture: true });
    canvas.addEventListener('mousedown', (e) => {
      if (!this.enabled || performance.now() - this._touchT < 1000) return;
      this.lastDevice = 'keyboard';
      if (!this.locked) { this.requestLock(); if (e.button !== 0) return; if (this._lockSupported) return; }
      if (e.button === 0) { press(this._rmb && this.rayOn ? 'fire' : 'attack'); this._lmb = true; }
      else if (e.button === 2) this._rmb = true;                    // held: aim (gameplay/aim.js)
      else if (e.button === 1) { this._mid = true; e.preventDefault(); }
    });
    addEventListener('mouseup', (e) => { if (e.button === 1) this._mid = false; if (e.button === 0) this._lmb = false; if (e.button === 2) this._rmb = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this._lockSupported = 'pointerLockElement' in document && !matchMedia('(pointer: coarse)').matches;
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; });
    // fallback when pointer lock is unavailable: drag to look
    this._drag = false;
    canvas.addEventListener('mousedown', (e) => { if (!this.locked) this._drag = true; });
    addEventListener('mouseup', () => { this._drag = false; });
    addEventListener('mousemove', (e) => {
      if (this.locked || this._drag) { this._mouseDX += e.movementX || 0; this._mouseDY += e.movementY || 0; }
    });
    canvas.addEventListener('wheel', (e) => { this._wheel += Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) / 120; e.preventDefault(); }, { passive: false });
  }

  _gameKey(code) { return /^(Space|Arrow|Key[WASDQECFJKXRGTZV]|Shift|Alt|Tab|Digit[1-4])/.test(code); }

  requestLock() {
    if (!this._lockSupported || this.locked) return;
    try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not allowed */ }
  }
  releaseLock() { if (document.pointerLockElement) document.exitPointerLock(); }

  /** Called by touch UI buttons. */
  /** A pulse of the controller's motors (strong: low rumble, weak: high buzz, 0..1), while a pad is in use. */
  rumble(strong, weak, ms) {
    if (this.rumbleOn === false || this.lastDevice !== 'gamepad' || !navigator.getGamepads) return;
    for (const pad of navigator.getGamepads()) {
      const v = pad && pad.connected && pad.vibrationActuator;
      if (v && v.playEffect) { try { v.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }).catch(() => {}); } catch (e) { /* not supported */ } }
    }
    this.lastRumble = { strong, weak, ms };
  }
  pressAction(a) { this._pressed.add(a); this.lastDevice = 'touch'; }

  update(dt) {
    const k = this.keys, P = this._pressed, s = this.settings;
    let mx = 0, my = 0, lx = 0, ly = 0, zoom = 0;
    let aim = false, fire = false, sprint = false, jumpHeld = false, focus = false, held = false, heavyHeld = false, iHeld = false;

    // keyboard + mouse
    if (k.has('KeyW') || k.has('ArrowUp')) my += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) my -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) mx += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
    const kl = Math.hypot(mx, my); if (kl > 1) { mx /= kl; my /= kl; }
    sprint = k.has('ShiftLeft') || k.has('ShiftRight');
    jumpHeld = k.has('Space');
    aim = !!this._rmb; fire = aim && !!this._lmb; held = k.has('KeyJ') || k.has('Enter') || (!!this._lmb && !(aim && this.rayOn)); heavyHeld = k.has('KeyK'); iHeld = k.has('KeyE') || k.has('KeyF');
    focus = k.has('KeyZ') || this._mid;                      // Focus: hold Z or the middle mouse button
    lx -= this._mouseDX * 0.0023 * s.mouseSensitivity;
    ly += this._mouseDY * 0.0023 * s.mouseSensitivity;
    zoom += this._wheel * 0.7;
    this._mouseDX = this._mouseDY = this._wheel = 0;

    // gamepad (standard mapping)
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad || !pad.connected || pad.mapping !== 'standard' && pad.axes.length < 4) continue;
      let [ax, ay] = radial(pad.axes[0], pad.axes[1], STICK.moveDead);
      let [rx, ry] = radial(pad.axes[2], pad.axes[3], STICK.lookDead);
      const b = (i) => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));
      const prev = this._padPrev[pad.index] || [];
      const edge = (i) => b(i) && !prev[i];
      if (Math.hypot(ax, ay) > 0 || Math.hypot(rx, ry) > 0 || pad.buttons.some((x) => x.pressed)) this.lastDevice = 'gamepad';
      if (Math.hypot(ax, ay) > Math.hypot(mx, my)) { mx = ax; my = -ay; }
      // held hard over sideways for a moment: the turn picks up speed (and drops back at once when let go)
      const hard = Math.abs(rx) > 0.9;
      this._turnHold = hard ? (this._turnHold || 0) + dt : 0;
      const [yr, pr] = lookRate(rx, ry, Math.min(1, Math.max(0, (this._turnHold - 0.3) / 0.35)));
      lx -= yr * dt * s.stickSensitivity;
      ly += pr * dt * s.stickSensitivity;
      if (this.choiceMode) {                // choosing: the face buttons answer instead
        if (edge(0)) P.add('choice1'); if (edge(2)) P.add('choice2'); if (edge(3)) P.add('choice3'); if (edge(1)) P.add('choice4');
      } else {
        if (edge(0)) P.add('jump');           // A
        if (edge(1)) P.add('dodge');          // B
        if (edge(2) || (edge(5) && !this.plumbOn)) P.add('attack');   // X / RB
        if (edge(5) && this.plumbOn) P.add('plumb');   // RB, once the plumb is his: throw it, call it (gameplay/plumb.js)
        if (edge(7)) P.add(b(6) && this.rayOn ? 'fire' : 'heavy');   // RT: the heavy (hold to charge); aiming (LT held), the ray
        if (edge(3)) P.add('interact');       // Y
      }
      if (edge(11)) P.add('crouch');        // right stick click
      if (edge(9)) P.add('menu');           // Start
      if (edge(8) || edge(14)) P.add('wave'); // Back / d-pad left
      if (edge(15)) P.add('arm');           // d-pad right
      sprint = sprint || b(10) || b(4);                      // left stick click / LB
      focus = focus || b(6); aim = aim || b(6);              // LT: aim, and Focus (lock on) with a foe near
      if (!this.choiceMode) { held = held || b(2) || (b(5) && !this.plumbOn); fire = fire || (b(7) && b(6)); heavyHeld = heavyHeld || (b(7) && !(b(6) && this.rayOn)); iHeld = iHeld || b(3); }
      jumpHeld = jumpHeld || b(0);
      if (b(12)) zoom += (b(4) ? 3 : -3) * dt;           // d-pad up: zoom in; with LB held, out
      if (edge(13)) P.add('write');         // d-pad down: the writing hand
      this._padPrev[pad.index] = pad.buttons.map((x) => x.pressed || x.value > 0.5);
    }

    // touch
    const t = this.touch;
    if (Math.hypot(t.moveX, t.moveY) > Math.hypot(mx, my)) { mx = t.moveX; my = t.moveY; this.lastDevice = 'touch'; }
    lx -= t.lookDX * 0.0052 * s.touchSensitivity; ly += t.lookDY * 0.0052 * s.touchSensitivity;
    zoom += t.zoom; t.lookDX = t.lookDY = t.zoom = 0;
    sprint = sprint || t.sprint; jumpHeld = jumpHeld || t.jumpHeld; focus = focus || !!t.focus; held = held || !!t.attackHeld; iHeld = iHeld || !!t.interactHeld;

    // scripted input (automated playtests): { moveX, moveY, lookX, lookY, sprint, jumpHeld, press: [] }
    if (this.sim) {
      const m = this.sim;
      mx = m.moveX || 0; my = m.moveY || 0; lx += m.lookX || 0; ly += m.lookY || 0; sprint = !!m.sprint; jumpHeld = !!m.jumpHeld; focus = !!m.focus; aim = !!m.aim; fire = !!m.fireHeld; held = !!m.attackHeld; heavyHeld = !!m.heavyHeld; iHeld = !!m.interactHeld;
      if (m.press) { for (const a of m.press) P.add(a); m.press = null; }
    }
    if (!this.enabled) { mx = my = lx = ly = zoom = 0; sprint = jumpHeld = focus = held = heavyHeld = iHeld = aim = fire = false; }
    this.moveX = mx; this.moveY = my;
    this.lookX = lx; this.lookY = s.invertY ? -ly : ly; this.zoom = zoom;
    this.sprintHeld = sprint; this.jumpHeld = jumpHeld; this.focusHeld = focus; this.aimHeld = aim; this.fireHeld = fire; this.attackHeld = held; this.heavyHeld = heavyHeld; this.interactHeld = iHeld;
    const en = this.enabled;
    this.jumpPressed = en && P.has('jump'); this.dodgePressed = en && P.has('dodge'); this.crouchPressed = en && P.has('crouch');
    this.attackPressed = en && P.has('attack'); this.heavyPressed = en && P.has('heavy'); this.interactPressed = en && P.has('interact'); this.walkTogglePressed = en && P.has('walk');
    this.wavePressed = en && P.has('wave'); this.armPressed = en && P.has('arm'); this.writePressed = en && P.has('write'); this.plumbPressed = en && P.has('plumb'); this.firePressed = en && P.has('fire');
    this.menuPressed = P.has('menu');
    this.choicePressed = 0; for (let i = 1; i <= 4; i++) if (P.has('choice' + i)) this.choicePressed = i;
    P.clear();
  }
}
