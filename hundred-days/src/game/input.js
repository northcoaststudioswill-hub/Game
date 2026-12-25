/**
 * One input model for keyboard + mouse, gamepad and touch. What the hands can ask for has names (pad/actions.js); which
 * button or key that is, is the player's business (`bindings`) and nobody else's.
 *
 * Each frame the game reads:
 *   hit(action)    was it pressed this frame?         held(action)  is it down?      (either kind of device; aliases work)
 *   move, look     -1..1, y forward; camera orbit delta in radians. zoom, scroll: camera distance, page scroll
 *   run            held, or toggled
 *   pressed        Set of this frame's words. Out and about: interact, cancel, leap, menu, map, journal (today's tasks),
 *                  info, whistle, altL / altR, guide, fullscreen, choice1..9. In a menu: interact, cancel, alt1 (X, J), alt2 (Y, T),
 *                  tabL / tabR (LB / RB), menu, map, and up / down / left / right with key-repeat
 * and calls endFrame() afterwards.
 *
 * Prompts: glyph(action) is the drawn button or key for the device in use, as HTML; say('{act} Talk') does a whole line;
 * label(action) is its name in plain words; paint(...) draws it on a canvas. Never write a button into a text.
 *
 * where() says whose hands these are just now: 'city', 'fight' or 'menu'. In a menu A, B, X, Y, the bumpers, the d-pad and
 * the stick always mean the same, whatever has been changed, so nobody can be locked out. View and Menu held together for
 * three seconds put the buttons back, anywhere.
 */
import { Pads, shape } from './pad/device.js';
import { Bindings } from './pad/bindings.js';
import { Glyphs } from './pad/glyphs.js';
import { load, save, title } from './pad/store.js';
import { ALIAS, FIXED, MENU, MENU_KEYS, MENU_WORDS, WORDS } from './pad/actions.js';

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
    this.taps = new Set(); // actions that went down this frame
    this.fastHeld = false;
    this.interactHeld = false; // act, held (in a menu: A / E / Space / Enter), or the touch action button
    this.fingers = new Map(); // pointer -> the action its button is (pad/touch.js)
    this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';
    this.scroll = 0;
    this.nav = { dir: null, t: 0 };
    this.settings = load();
    this.bindings = new Bindings(this.settings);
    this.glyphs = new Glyphs(this);
    this.bindings.keyName = (c) => this.glyphs.keyName(c);
    this.bindings.on(() => this.glyphs.refresh());
    this.where = () => 'city';
    this.catch = null; // (kind: 'pad' | 'key', what) => true to keep it: whoever is listening for a button. .sticks, .nav: those still work meanwhile
    this.away = false; this.reset = 0; this.latch = { run: false, guard: false, act: false }; // what one press has set going, for hands that would sooner not hold (settings.once)
    this.state = null; // the controller in use, read this frame (pad/device.js)
    this.onPad = null; // (event: 'connected' | 'disconnected' | 'reset', name, used, how) => void
    this.pads = new Pads({ point: (gp) => this.bindings.for(gp)?.trigger ?? 0.3, taught: (gp) => this.bindings.for(gp)?.wiring, event: (ev, gp, used, how) => { if (ev === 'connected' && this.mode !== 'touch') this._mode('pad'); this.onPad?.(ev, title(gp), used, how); } });
    this._keyboard();
    this._mouse();
    this._touch(ui);
    addEventListener('blur', () => { this.away = true; this.letGo(); this.runToggle = false; }); addEventListener('focus', () => { this.away = false; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.letGo(); });
  }

  /* ------------------------------------------------------------ asking */

  hit(a) { return this.taps.has(ALIAS[a] || a); }
  held(a) {
    a = ALIAS[a] || a; if (this.latch[a] && this.settings.once[a] && this.where() !== 'menu') return true; for (const f of this.fingers.values()) if (f === a) return true; const w = this.where(); if (w === 'menu' || (this.settings.once[a] && this.mode !== 'touch' && this._once(a, w))) return false;
    const s = this.state; if (s && s.down[this.bindings.button(a)] && s.gp.index === this.pads.cur) return true;
    for (const c of this.keys) if ((this.bindings.key(c, w === 'fight') || FIXED[w][c]) === a) return true; return false;
  }
  /** Does one press do for this, here? The guard only is one in a fight. */
  _once(a, w) { return a === 'run' || (a === 'guard' && w === 'fight') || (a === 'act' && w === 'city'); }
  /** Pressed once: on. Again: off. A long press also ends when she walks, a run when she stands. */
  _latches(dt, w, menu) {
    const L = this.latch, S = this.settings.once; if (this.mode === 'touch' || !this.state && this.mode === 'pad') { L.run = L.guard = L.act = false; return; }
    if (this._at !== w) { this._at = w; L.guard = L.act = false; } for (const a in L) if (!S[a]) L[a] = false; else if (menu ? a === 'act' && this.pressed.has('interact') : this._once(a, w) && this.hit(a)) L[a] = !L[a];
    const far = Math.hypot(this.move.x, this.move.y) > 0.3; if (!menu && far) L.act = false; this.stood = far ? 0 : (this.stood || 0) + dt; if (this.stood > 0.5) L.run = false;
  }
  glyph(a, o) { return this.glyphs.html(a, o); }
  label(a) { return this.glyphs.label(a); }
  say(t) { return this.glyphs.say(t); }
  plain(t) { return this.glyphs.plain(t); }
  paint(g, a, x, y, h) { return this.glyphs.paint(g, a, x, y, h); }

  _mode(m) { if (this.mode === m) return; this.mode = m; document.body.classList.toggle('pad', m === 'pad'); this.onMode?.(m); this.glyphs.refresh(); }
  /** Nothing is down any more: the window has gone, or somebody else wants the hands. */
  letGo() { this.keys.clear(); this.fingers.clear(); this.latch.run = this.latch.guard = this.latch.act = false; this.touchMove = null; this.touchRun = false; }
  /** An action went down. */
  _tap(a) { this.taps.add(a); for (const w of WORDS[a] || []) this.pressed.add(w); }

  _keyboard() {
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input,select,textarea')) return;
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'Quote', 'Slash'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this._key(e.code);
      this.keys.add(e.code); this.away = false;
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
  }
  _key(c) {
    this._mode('keyboard'); if (this.catch?.('key', c)) return;
    const w = this.where(), menu = w === 'menu', a = this.bindings.key(c, w === 'fight'), d = /^(?:Digit|Numpad)([1-9])$/.exec(c);
    if (menu) { const m = MENU_KEYS[c]; if (m) this.pressed.add(m); else if (['map', 'satchel', 'tasks', 'fullscreen'].includes(a)) this._tap(a); }
    else {
      const act = a || FIXED[w][c]; if (act) this._tap(act);
      if (c === 'Escape') this.pressed.add(w === 'fight' ? 'menu' : 'cancel'); if (MENU_KEYS[c] && c.startsWith('Arrow')) this.pressed.add(MENU_KEYS[c]);
    }
    if (d && !a) this.pressed.add('choice' + d[1]);
  }

  _mouse() {
    let drag = null;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      drag = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
    });
    // the mouse's buttons are keys like any other: 'Mouse0' and so on
    this.canvas.addEventListener('mousedown', (e) => { const c = 'Mouse' + e.button; this.keys.add(c); if (this.mode !== 'touch') this._key(c); if (e.button > 1) e.preventDefault(); });
    addEventListener('mouseup', (e) => this.keys.delete('Mouse' + e.button));
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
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
    const R = 50; let run = false; // full tilt at R; past the rim she runs, until it comes well back in
    this.canvas.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // no click made up afterwards, no magnifier, no scrolling
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      this._mode('touch'); this.away = false;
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
        let dx = e.clientX - move.x, dy = e.clientY - move.y; const l = Math.hypot(dx, dy), far = R * 1.7;
        run = run ? l > R * 1.05 : l > R * 1.3; this.touchRun = run; stick.classList.toggle('run', run);
        if (l > far) { const k = 1 - far / l, q = this.canvas.getBoundingClientRect(); move.x += dx * k; move.y += dy * k; dx -= dx * k; dy -= dy * k; stick.style.left = move.x - q.left + 'px'; stick.style.top = move.y - q.top + 'px'; } // the stick comes along, so that turning back is always near
        const n = Math.max(1, Math.hypot(dx, dy) / R); this.touchMove = { x: dx / R / n, y: -dy / R / n };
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
      if (move && e.pointerId === move.id) { move = null; run = false; this.touchMove = null; this.touchRun = false; stick.classList.remove('on', 'run'); stick.style.left = stick.style.top = ''; knob.style.transform = ''; }
      looks.delete(e.pointerId); if (looks.size < 2) pinch = null;
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  saveSettings() { save(this.settings); }

  /** The controller in use, or the first there is. */
  pad() { return this.pads.pad; }

  /**
   * Rumble: strong (low motor) and weak (high motor) 0..1 for ms. kind: 'steps' | 'fights' | 'city' | 'ui', each with its own
   * strength in the settings. on: an action; if it sits on a trigger, that trigger shakes too, where the browser can.
   * A small one never cuts a big one short.
   */
  rumble(strong, weak, ms, kind = 'city', on = null) {
    const S = this.settings, k = S.vib[kind] ?? 1; if (!S.rumble || !k || this.mode !== 'pad' || this.away) return;
    const act = this.pad()?.vibrationActuator, now = performance.now(), p = Math.max(strong, weak) * k; if (!act?.playEffect || p < 0.02 || (now < (this._shook?.till || 0) && p < this._shook.p * 0.6)) return;
    this._shook = { till: now + ms, p }; const o = { duration: ms, strongMagnitude: Math.min(1, strong * k), weakMagnitude: Math.min(1, weak * k) }, b = on ? this.bindings.button(on) : -1, can = (e) => act.effects?.includes(e) || act.canPlayEffectType?.(e);
    try { (((b === 6 || b === 7) && can('trigger-rumble')) ? act.playEffect('trigger-rumble', { ...o, leftTrigger: b === 6 ? Math.min(1, p) : 0, rightTrigger: b === 7 ? Math.min(1, p) : 0 }) : act.playEffect('dual-rumble', o))?.catch?.(() => {}); } catch (e) { /* */ }
  }

  poll(dt = 1 / 60) {
    const w = this.where(), menu = w === 'menu', S = this.settings, B = this.bindings, key = (a) => B.keys(a).some((c) => this.keys.has(c)), k = this.keys;
    // keyboard
    let x = (key('right') || k.has('ArrowRight') ? 1 : 0) - (key('left') || k.has('ArrowLeft') ? 1 : 0);
    let y = (key('fwd') || k.has('ArrowUp') ? 1 : 0) - (key('bwd') || k.has('ArrowDown') ? 1 : 0);
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    if (this.touchMove) { x = this.touchMove.x; y = this.touchMove.y; }
    // controller
    let navX = 0, navY = 0; const s = (this.state = this.pads.read(dt, this.away)); if (s) B.take(s.gp);
    if (s) {
      const D = B.dev, tap = (i) => s.down[i] && !s.was[i], any = s.down.some((d, i) => d && !s.was[i]);
      const [ax, ay] = shape(s.axes[0], s.axes[1], D.left), [bx, by] = shape(s.axes[2], s.axes[3], D.right), far = Math.hypot(ax, ay) > 0.25 || Math.hypot(bx, by) > 0.25;
      if (any || (far && this.pads.cur === s.gp.index)) this._mode('pad');
      if (this.mode === 'pad') {
        const swap = D.swap && !menu, [lx, ly, rx, ry] = swap ? [bx, by, ax, ay] : [ax, ay, bx, by];
        if (!this.catch || this.catch.sticks) {
          if (lx || ly) { x = lx; y = -ly; }
          if (menu) this.scroll += by * 900 * dt;
          else { this.look.x -= rx * 3.0 * S.lookX * dt * (S.invertX ? -1 : 1); this.look.y += ry * 2.0 * S.lookY * dt * (S.invertY ? -1 : 1); }
        }
        for (let i = 0; i < 16; i++) if (tap(i)) {
          if (this.catch?.('pad', i)) continue; const a = B.action(i);
          if (menu) { if (MENU_WORDS[i]) this.pressed.add(MENU_WORDS[i]); else if ((i < 12) && (a === 'satchel' || a === 'map')) this._tap(a); } else this._tap(a);
        }
        // navigation: the d-pad, or the left stick pushed most of the way (the raw stick: no setting can take it away)
        if (!this.catch || this.catch.nav) {
          navX += (s.down[15] ? 1 : 0) - (s.down[14] ? 1 : 0); navY += (s.down[12] ? 1 : 0) - (s.down[13] ? 1 : 0); const qx = s.axes[0], qy = s.axes[1];
          if (Math.abs(qx) > 0.6 && Math.abs(qx) > Math.abs(qy)) navX += Math.sign(qx); if (Math.abs(qy) > 0.6 && Math.abs(qy) >= Math.abs(qx)) navY -= Math.sign(qy);
        }
        // the way back, wherever they are and whatever they've done
        this.reset = s.down[8] && s.down[9] ? this.reset + dt : 0; if (this.reset > 3 && this.reset - dt <= 3) { B.reset(); this.onPad?.('reset'); }
      }
    }
    // what is being held
    this._latches(dt, w, menu); if (this.hit('keep')) this.runToggle = !this.runToggle;
    this.fastHeld = !menu && key('hurry');
    this.interactHeld = menu ? this.latch.act || !S.once.act && (k.has('KeyE') || k.has('Enter') || k.has('Space') || !!(s && this.mode === 'pad' && s.down[MENU.confirm])) : this.held('act');
    if (w === 'city') { if (this.held('out')) this.zoom += 1.6 * dt; if (this.held('in')) this.zoom -= 1.6 * dt; }
    // navigation with repeat: first step at once, then after 0.4 s every 0.13 s
    const dir = navY > 0 ? 'up' : navY < 0 ? 'down' : navX > 0 ? 'right' : navX < 0 ? 'left' : null;
    if (dir !== this.nav.dir) { this.nav.dir = dir; this.nav.t = 0.4; if (dir) this.pressed.add(dir); }
    else if (dir) { this.nav.t -= dt; if (this.nav.t <= 0) { this.nav.t = 0.13; this.pressed.add(dir); } }
    this.move.x = x; this.move.y = y;
    this.run = this.held('run') || this.runToggle || !!this.touchRun;
  }

  endFrame() { this.look.x = 0; this.look.y = 0; this.zoom = 0; this.scroll = 0; this.pressed.clear(); this.taps.clear(); }
}
