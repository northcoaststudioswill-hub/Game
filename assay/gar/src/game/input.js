// Keyboard, mouse, gamepad and touch, all reduced to one intent: a move vector and pressed moves.
import * as THREE from 'three';

export const ACTIONS = ['chain', 'heavy', 'kick', 'ram', 'hook', 'breach', 'dodge', 'parry'];
const KEYS = { KeyJ: 'chain', KeyK: 'heavy', KeyL: 'kick', KeyU: 'ram', KeyH: 'hook', KeyQ: 'breach', KeyE: 'eleven', Space: 'dodge', KeyI: 'parry', ShiftLeft: 'parry', Enter: 'confirm', Escape: 'pause', KeyP: 'pause' };
const PAD = { 2: 'chain', 3: 'heavy', 1: 'kick', 5: 'ram', 6: 'hook', 7: 'breach', 0: 'dodge', 4: 'parry', 9: 'pause' };

export class Input {
  constructor(el) {
    this.keys = new Set(); this.pressed = new Set(); this.move = new THREE.Vector2();
    this.mode = 'keyboard'; this.padPrev = [];
    addEventListener('keydown', (e) => {
      if (e.repeat) return; this.mode = 'keyboard';
      this.keys.add(e.code); const a = KEYS[e.code]; if (a) { this.pressed.add(a); e.preventDefault(); }
      if (a === 'chain') this.holdStart('key');
      if (e.code === 'Space') e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); if (KEYS[e.code] === 'chain') this.holdEnd('key'); });
    el.addEventListener('mousedown', (e) => { if (e.pointerType === 'touch') return; this.mode = 'keyboard'; this.pressed.add(e.button === 2 ? 'heavy' : 'chain'); if (e.button !== 2) this.holdStart('mouse'); });
    addEventListener('mouseup', () => this.holdEnd('mouse'));
    this.held = null;
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    this.touch = null;
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) this.buildTouch();
  }
  // the cut held down (for ELEVEN): fires once, a third of a second in
  holdStart(src) { this.held = { src, at: performance.now(), fired: false }; }
  holdEnd(src) { if (this.held && this.held.src === src) this.held = null; }
  buildTouch() {
    const css = document.createElement('style');
    css.textContent = `
      #tstick{position:fixed;left:0;bottom:0;width:45vw;height:60vh;touch-action:none;z-index:20}
      #tknob{position:fixed;width:120px;height:120px;margin:-60px 0 0 -60px;border:1px solid rgba(232,224,204,.35);border-radius:50%;pointer-events:none;display:none;z-index:21}
      #tknob i{position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:rgba(232,224,204,.35)}
      #tbtns{position:fixed;right:14px;bottom:14px;width:236px;height:236px;z-index:21;touch-action:none}
      #tbtns b{position:absolute;display:grid;place-items:center;border:1px solid rgba(232,224,204,.55);background:rgba(24,22,19,.45);color:#efe6cf;font:600 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;border-radius:50%;user-select:none;-webkit-user-select:none}
      #tbtns b.on{background:rgba(210,163,74,.6)}`;
    document.head.appendChild(css);
    const st = document.createElement('div'); st.id = 'tstick'; document.body.appendChild(st);
    const kn = document.createElement('div'); kn.id = 'tknob'; kn.innerHTML = '<i></i>'; document.body.appendChild(kn);
    const B = document.createElement('div'); B.id = 'tbtns'; document.body.appendChild(B);
    const btns = [['chain', 'CUT', 150, 150, 78], ['heavy', 'WIDE', 70, 158, 58], ['dodge', 'DASH', 158, 66, 62], ['kick', 'BOOT', 4, 170, 54], ['hook', 'HOOK', 104, 14, 52], ['ram', 'RAM', 80, 80, 54], ['parry', 'PARRY', 176, 2, 52], ['breach', 'BREACH', 8, 96, 56]];
    for (const [a, label, x, y, s] of btns) {
      const b = document.createElement('b'); b.textContent = label; Object.assign(b.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px' });
      b.addEventListener('touchstart', (e) => { e.preventDefault(); this.mode = 'touch'; this.pressed.add(a); b.classList.add('on'); if (a === 'chain') this.holdStart('touch'); }, { passive: false });
      const up = () => { b.classList.remove('on'); if (a === 'chain') this.holdEnd('touch'); };
      b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
      B.appendChild(b);
    }
    this.touch = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
    st.addEventListener('touchstart', (e) => { e.preventDefault(); const t = e.changedTouches[0]; this.mode = 'touch'; Object.assign(this.touch, { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 }); kn.style.display = 'block'; kn.style.left = t.clientX + 'px'; kn.style.top = t.clientY + 'px'; }, { passive: false });
    st.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === this.touch.id) { const dx = t.clientX - this.touch.ox, dy = t.clientY - this.touch.oy, l = Math.hypot(dx, dy), m = Math.min(1, l / 55); this.touch.x = dx / (l || 1) * m; this.touch.y = dy / (l || 1) * m; kn.firstChild.style.transform = `translate(${this.touch.x * 38}px,${this.touch.y * 38}px)`; } }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) if (t.identifier === this.touch.id) { this.touch.id = null; this.touch.x = this.touch.y = 0; kn.style.display = 'none'; kn.firstChild.style.transform = ''; } };
    st.addEventListener('touchend', end); st.addEventListener('touchcancel', end);
    this.touchEls = [st, kn, B];
  }
  showTouch(v) { this.touchEls?.forEach(e => (e.style.visibility = v ? 'visible' : 'hidden')); }
  poll() {
    // keyboard
    const k = this.keys; let x = 0, y = 0;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1; if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1; if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    this.move.set(x, y); if (this.move.lengthSq() > 1) this.move.normalize();
    if (this.touch && this.touch.id !== null) this.move.set(this.touch.x, this.touch.y);
    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (Math.hypot(ax, ay) > 0.18) { this.move.set(ax, ay); this.mode = 'pad'; }
      p.buttons.forEach((b, i) => { const was = this.padPrev[i]; if (b.pressed && !was && PAD[i]) { this.pressed.add(PAD[i]); this.mode = 'pad'; if (PAD[i] === 'chain') this.holdStart('pad'); } if (!b.pressed && was && PAD[i] === 'chain') this.holdEnd('pad'); this.padPrev[i] = b.pressed; });
      break;
    }
    if (this.held && !this.held.fired && performance.now() - this.held.at > 330) { this.held.fired = true; this.pressed.add('eleven'); }
    const out = this.pressed; this.pressed = new Set();
    return out;
  }
}
