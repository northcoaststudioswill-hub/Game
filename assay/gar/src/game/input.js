// Keyboard, mouse, gamepad and touch, all reduced to one intent: a move vector, the buttons pressed this
// frame, and the buttons held.
//
// Six buttons, as in the old game's canon: strike, kick, jump, dodge, guard, hook. Everything else is a
// hold or a pair: hold strike for the heavy (or ELEVEN on a full reserve), hold kick for the boot, and
// with guard held, strike / kick / jump / hook are the Wide Cut, the headbutt or throw, Breach, and the roar.
// Canon pad: X strike, Y kick, A jump, B dodge, RB guard, LB hook. Canon keyboard: E C F X V Q.
import * as THREE from 'three';

export const BUTTONS = ['strike', 'kick', 'jump', 'dodge', 'guard', 'hook'];
const KEYS = {
  KeyE: 'strike', KeyC: 'kick', KeyF: 'jump', KeyX: 'dodge', KeyV: 'guard', KeyQ: 'hook',
  // the right hand, for those who keep it there
  KeyJ: 'strike', KeyK: 'kick', KeyL: 'jump', Space: 'dodge', KeyI: 'guard', ShiftLeft: 'guard', ShiftRight: 'guard', KeyH: 'hook',
  Enter: 'confirm', Escape: 'pause', KeyP: 'pause', Tab: 'controls',
};
const PAD = { 2: 'strike', 3: 'kick', 0: 'jump', 1: 'dodge', 5: 'guard', 4: 'hook', 7: 'guard', 6: 'hook', 8: 'controls', 9: 'pause' };
// what a long press becomes, and when (ms)
const HOLDS = { strike: [['eleven', 330], ['launch', 550]], kick: [['boot', 260]] };

export class Input {
  constructor(el) {
    this.keys = new Set(); this.pressed = new Set(); this.move = new THREE.Vector2();
    this.mode = 'keyboard'; this.padPrev = [];
    this.down = {};          // button -> Set of sources holding it
    this.holdAt = {};        // button -> { at, fired: Set }
    addEventListener('keydown', (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;   /* a name being typed is not a move */
      if (e.repeat) { if (KEYS[e.code]) e.preventDefault(); return; } this.mode = 'keyboard';
      this.keys.add(e.code); const a = KEYS[e.code]; if (a) { this.press(a, 'k' + e.code); e.preventDefault(); }
      if (e.code === 'Space') { this.pressed.add('confirm'); e.preventDefault(); }
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); const a = KEYS[e.code]; if (a) this.release(a, 'k' + e.code); });
    addEventListener('touchend', () => { this.touchAt = performance.now(); }, { passive: true, capture: true });
    el.addEventListener('mousedown', (e) => { if (performance.now() - (this.touchAt || -1e9) > 800) this.mode = 'keyboard'; this.press(e.button === 2 ? 'guard' : 'strike', 'm' + e.button); });
    addEventListener('mouseup', (e) => this.release(e.button === 2 ? 'guard' : 'strike', 'm' + e.button));
    addEventListener('blur', () => { this.down = {}; this.holdAt = {}; this.keys.clear(); });
    addEventListener('gamepaddisconnected', () => { for (const a in this.down) for (const s of [...this.down[a]]) if (s[0] === 'p') this.release(a, s); this.padPrev = []; });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    this.touch = null;
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) this.buildTouch();
  }
  press(a, src) {
    this.pressed.add(a);
    if (!BUTTONS.includes(a)) return;
    (this.down[a] ||= new Set()).add(src);
    if (HOLDS[a]) this.holdAt[a] = { at: performance.now(), fired: new Set() };
  }
  release(a, src) {
    const s = this.down[a]; if (!s) return; s.delete(src);
    if (!s.size) { delete this.holdAt[a]; this.pressed.add(a + 'Up'); }
  }
  held(a) { return !!this.down[a]?.size; }
  buildTouch() {
    const css = document.createElement('style');
    css.textContent = `
      #tstick{position:fixed;left:0;bottom:0;width:45vw;height:60vh;touch-action:none;z-index:20}
      #tknob{position:fixed;width:120px;height:120px;margin:-60px 0 0 -60px;border:1px solid rgba(232,224,204,.35);border-radius:50%;pointer-events:none;display:none;z-index:21}
      #tknob i{position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:rgba(232,224,204,.35)}
      #tbtns{position:fixed;right:14px;bottom:14px;width:236px;height:236px;z-index:21;touch-action:none}
      #tbtns b{position:absolute;display:grid;place-items:center;border:1px solid rgba(232,224,204,.55);background:rgba(24,22,19,.45);color:#efe6cf;font:600 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;border-radius:50%;user-select:none;-webkit-user-select:none}
      #tbtns b.on{background:rgba(210,163,74,.6)}
      #tpause{position:fixed;top:8px;right:calc(min(200px,28vw) + 38px);width:42px;height:42px;z-index:22;display:none;place-items:center;border:1px solid rgba(232,224,204,.55);border-radius:50%;background:rgba(24,22,19,.5);touch-action:none}
      #tpause i{width:4px;height:14px;background:#efe6cf;box-shadow:8px 0 #efe6cf;margin-left:-8px}
      #tbtns.one{pointer-events:none}#tbtns.one b{pointer-events:auto}#tbtns.one b:not(:first-child){display:none}`;
    document.head.appendChild(css);
    const st = document.createElement('div'); st.id = 'tstick'; document.body.appendChild(st);
    const kn = document.createElement('div'); kn.id = 'tknob'; kn.innerHTML = '<i></i>'; document.body.appendChild(kn);
    const B = document.createElement('div'); B.id = 'tbtns'; document.body.appendChild(B);
    const btns = [['strike', 'CUT', 150, 150, 78], ['kick', 'KICK', 70, 168, 60], ['jump', 'JUMP', 168, 74, 60], ['dodge', 'DASH', 92, 92, 58], ['guard', 'GUARD', 0, 108, 62], ['hook', 'HOOK', 104, 10, 56]];
    for (const [a, label, x, y, s] of btns) {
      const b = document.createElement('b'); b.textContent = label; Object.assign(b.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px' });
      b.addEventListener('touchstart', (e) => { e.preventDefault(); this.mode = 'touch'; this.press(a, 't' + a); b.classList.add('on'); }, { passive: false });
      const up = () => { b.classList.remove('on'); this.release(a, 't' + a); };
      b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
      B.appendChild(b);
    }
    this.touch = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
    st.addEventListener('touchstart', (e) => { e.preventDefault(); const t = e.changedTouches[0]; this.mode = 'touch'; Object.assign(this.touch, { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 }); kn.style.display = 'block'; kn.style.left = t.clientX + 'px'; kn.style.top = t.clientY + 'px'; }, { passive: false });
    st.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === this.touch.id) { const dx = t.clientX - this.touch.ox, dy = t.clientY - this.touch.oy, l = Math.hypot(dx, dy), m = Math.min(1, l / 55); this.touch.x = dx / (l || 1) * m; this.touch.y = dy / (l || 1) * m; kn.firstChild.style.transform = `translate(${this.touch.x * 38}px,${this.touch.y * 38}px)`; } }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) if (t.identifier === this.touch.id) { this.touch.id = null; this.touch.x = this.touch.y = 0; kn.style.display = 'none'; kn.firstChild.style.transform = ''; } };
    st.addEventListener('touchend', end); st.addEventListener('touchcancel', end);
    this.touchEls = [st, kn, B];
    // pause: a phone had no way to stop a fight, save and leave, or turn the sound down
    const P = this.pauseEl = document.createElement('div'); P.id = 'tpause'; P.innerHTML = '<i></i>'; P.setAttribute('role', 'button'); P.setAttribute('aria-label', 'Pause'); document.body.appendChild(P);
    P.addEventListener('touchstart', (e) => { e.preventDefault(); this.mode = 'touch'; this.press('pause', 'tp'); this.release('pause', 'tp'); }, { passive: false });
  }
  showPause(v) { if (this.pauseEl && v !== this.pauseOn) { this.pauseOn = v; this.pauseEl.style.display = v ? 'grid' : 'none'; } }
  showTouch(v, only) { this.touchEls?.forEach(e => (e.style.visibility = v ? 'visible' : 'hidden')); this.touchEls?.[2].classList.toggle('one', !!only); }   // only: the lobby, where CUT is the one button that does anything
  poll() {
    // keyboard
    const k = this.keys; let x = 0, y = 0;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1; if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1; if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    this.move.set(x, y); if (this.move.lengthSq() > 1) this.move.normalize();
    if (this.touch && this.touch.id !== null) this.move.set(this.touch.x, this.touch.y);
    // gamepad
    let pads = []; try { pads = (navigator.getGamepads && navigator.getGamepads()) || []; } catch {}
    for (const p of pads) {
      if (!p) continue;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (Math.hypot(ax, ay) > 0.18) { this.move.set(ax, ay); this.mode = 'pad'; }
      p.buttons.forEach((b, i) => {
        const was = this.padPrev[i], a = PAD[i];
        if (b.pressed && !was) { this.mode = 'pad'; if (a) this.press(a, 'p' + i); if (i === 0) this.pressed.add('confirm'); if (i === 1) this.pressed.add('back'); }
        if (!b.pressed && was && a) this.release(a, 'p' + i);
        this.padPrev[i] = b.pressed;
      });
      break;
    }
    // holds
    const now = performance.now();
    for (const a in this.holdAt) { const h = this.holdAt[a]; for (const [name, ms] of HOLDS[a]) if (!h.fired.has(name) && now - h.at > ms) { h.fired.add(name); this.pressed.add(name); } }
    const out = this.pressed; this.pressed = new Set();
    return out;
  }
}
