// Touch controls: a floating move stick under the left thumb, look-drag and pinch-zoom everywhere
// else, and the actions in an arc around the right thumb (drawn in the interface's line language,
// theme.js). Strike is the anchor; jump, dodge and crouch sit one reach away; the wave and the ray
// arm a little further. Reach appears, lit, only when there is something to reach for. While a
// conversation asks for an answer the actions step back so the choices can take their place.

import { style, icon } from './theme.js';

const CSS = `
.tc { position: fixed; inset: 0; z-index: 6; pointer-events: none; color: var(--uw-ivory); }
.tc-stick { position: absolute; width: 128px; height: 128px; margin: -64px 0 0 -64px; border-radius: 50%; opacity: 0; transition: opacity .2s;
  background: radial-gradient(circle, rgba(22,16,12,0.06) 55%, rgba(22,16,12,0.28) 56%, rgba(22,16,12,0.28) 57%, transparent 58%); border: 1px solid rgba(244,232,207,0.4); }
.tc-stick::before { content: ''; position: absolute; inset: 14px; border-radius: 50%; border: 1px solid rgba(244,232,207,0.16); }
.tc-stick.on { opacity: 1; }
.tc-stick.sprint { border-color: var(--uw-amber); box-shadow: 0 0 0 6px rgba(242,197,107,0.14); }
.tc-nub { position: absolute; left: 50%; top: 50%; width: 50px; height: 50px; margin: -25px 0 0 -25px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, rgba(255,240,212,0.75), rgba(244,232,207,0.4)); border: 1px solid rgba(255,250,240,0.8); }
.tc-rest { position: absolute; left: calc(var(--uw-safe-l) + 34px); bottom: calc(var(--uw-safe-b) + 30px); width: 92px; height: 92px; border-radius: 50%; transition: opacity .3s;
  border: 1px solid rgba(244,232,207,0.22); }
.tc-rest::after { content: ''; position: absolute; left: 50%; top: 50%; width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; border: 1px solid rgba(244,232,207,0.22); }
.tc-btn { position: absolute; border-radius: 50%; display: flex; flex-direction: column; gap: 2px; align-items: center; justify-content: center; pointer-events: auto; touch-action: none; -webkit-tap-highlight-color: transparent;
  background: radial-gradient(circle at 50% 40%, rgba(40,29,20,0.5), rgba(18,13,9,0.55)); border: 1px solid rgba(244,232,207,0.42); box-shadow: inset 0 0 0 3px rgba(20,15,11,0.25), inset 0 0 0 4px rgba(244,232,207,0.08);
  transition: opacity .3s, transform .3s var(--uw-ease), background .12s, border-color .12s; }
.tc-btn b { font: 600 8px/1 var(--uw-sans); letter-spacing: 0.18em; text-transform: uppercase; opacity: 0.7; }
.tc-btn.down { background: radial-gradient(circle, rgba(242,197,107,0.55), rgba(242,197,107,0.25)); border-color: var(--uw-amber); color: var(--uw-ink); transform: scale(0.94); }
.tc-btn.hidden { opacity: 0; pointer-events: none; transform: scale(0.8); }
.tc-btn.glow { border-color: var(--uw-amber); color: var(--uw-amber-hot); box-shadow: 0 0 0 5px rgba(242,197,107,0.16), 0 0 18px rgba(242,197,107,0.35); animation: uw-breathe 1.8s ease-in-out infinite; }
.tc-btn.on { border-color: var(--uw-amber); color: var(--uw-amber-hot); }
.tc.talk .tc-btn, .tc.off .tc-btn { opacity: 0; pointer-events: none; transform: scale(0.85); }
.tc.talk .tc-btn, .tc.off .tc-btn, .tc-btn.hidden { animation: none; }
.tc.off .tc-rest, .tc.off .tc-stick { opacity: 0; }
`;

export class TouchControls {
  constructor(input, canvas) {
    this.input = input; this.canvas = canvas;
    style(CSS);
    const root = this.root = document.createElement('div'); root.className = 'tc'; document.body.appendChild(root);
    root.innerHTML = '<div class="tc-rest"></div><div class="tc-stick"><div class="tc-nub"></div></div>';
    this.stick = root.querySelector('.tc-stick'); this.nub = root.querySelector('.tc-nub'); this.rest = root.querySelector('.tc-rest');
    // positions on arcs around Strike's centre (from the right and bottom edges, in px)
    const C = { r: 66, b: 70 };
    const btn = (label, ic, size, ang, rad, down, up) => {
      const b = document.createElement('div'); b.className = 'tc-btn';
      b.innerHTML = icon(ic, Math.round(size * 0.36)) + (size >= 50 ? `<b>${label}</b>` : '');
      const a = ang * Math.PI / 180, x = C.r + Math.cos(a) * rad, y = C.b + Math.sin(a) * rad;   // 0° = left of Strike, 90° = above
      b.style.cssText = `width:${size}px;height:${size}px;right:calc(var(--uw-safe-r) + ${x - size / 2}px);bottom:calc(var(--uw-safe-b) + ${y - size / 2}px);`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (_) { /* */ } input.lastDevice = 'touch'; down(); });
      const end = (e) => { e.preventDefault(); b.classList.remove('down'); if (up) up(); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      root.appendChild(b); return b;
    };
    this.bAttack = btn('Strike', 'strike', 80, 0, 0, () => { input.pressAction('attack'); input.touch.attackHeld = true; }, () => { input.touch.attackHeld = false; });   // hold: the heavy
    this.bJump = btn('Jump', 'jump', 62, 0, 96, () => { input.pressAction('jump'); input.touch.jumpHeld = true; }, () => { input.touch.jumpHeld = false; });
    this.bDodge = btn('Dodge', 'dodge', 54, 42, 98, () => input.pressAction('dodge'));
    this.bCrouch = btn('Crouch', 'crouch', 48, 84, 92, () => input.pressAction('crouch'));
    this.bWave = btn('Wave', 'wave', 50, 18, 172, () => input.pressAction('wave'));
    this.bArm = btn('Ray', 'ray', 50, 54, 170, () => input.pressAction('arm'));
    this.bWrite = btn('Write', 'write', 50, 0, 178, () => input.pressAction('write'));
    this.bWrite.classList.add('hidden');
    this.bInteract = btn('Reach', 'reach', 62, 84, 160, () => { input.pressAction('interact'); input.touch.interactHeld = true; }, () => { input.touch.interactHeld = false; });   // held, with nothing to reach: a pose
    // Focus: hold to lock onto the nearest Draft (shown only with one about)
    this.bFocus = btn('Focus', 'focus', 46, 116, 64, () => { input.touch.focus = true; }, () => { input.touch.focus = false; });
    this.bFocus.classList.add('hidden');
    this.bInteract.classList.add('hidden', 'glow');
    this._armed = null;

    this.moveId = null; this.looks = new Map(); this.origin = { x: 0, y: 0 }; this.pinch = 0;
    const RAD = 58;
    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      input.lastDevice = 'touch';
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* */ }
      if (this.moveId === null && e.clientX < innerWidth * 0.42) {
        this.moveId = e.pointerId; this.origin.x = e.clientX; this.origin.y = e.clientY;
        this.stick.style.left = e.clientX + 'px'; this.stick.style.top = e.clientY + 'px'; this.stick.classList.add('on'); this.rest.style.opacity = 0;
        this.nub.style.transform = 'translate(0px, 0px)';
      } else { this.looks.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.pinch = 0; }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.pointerId === this.moveId) {
        let dx = e.clientX - this.origin.x, dy = e.clientY - this.origin.y; const d = Math.hypot(dx, dy);
        // the stick follows the thumb if it travels far, so direction changes stay cheap
        if (d > RAD * 1.75) { const k = (d - RAD * 1.75) / d; this.origin.x += dx * k; this.origin.y += dy * k; dx = e.clientX - this.origin.x; dy = e.clientY - this.origin.y; this.stick.style.left = this.origin.x + 'px'; this.stick.style.top = this.origin.y + 'px'; }
        const m = Math.min(1, d / RAD), nx = d > 0 ? dx / d : 0, ny = d > 0 ? dy / d : 0;
        const live = m < 0.14 ? 0 : (m - 0.14) / 0.86;
        input.touch.moveX = nx * live; input.touch.moveY = -ny * live;
        input.touch.sprint = d > RAD * 1.32; this.stick.classList.toggle('sprint', input.touch.sprint);
        const c = Math.min(d, RAD * 1.2); this.nub.style.transform = `translate(${nx * c}px, ${ny * c}px)`;
      } else if (this.looks.has(e.pointerId)) {
        const p = this.looks.get(e.pointerId);
        if (this.looks.size >= 2) {
          p.x = e.clientX; p.y = e.clientY;
          const [a, b] = [...this.looks.values()], dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (this.pinch) input.touch.zoom -= (dist - this.pinch) * 0.016;
          this.pinch = dist;
        } else {
          input.touch.lookDX += e.clientX - p.x; input.touch.lookDY += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        }
      }
    });
    const end = (e) => {
      if (e.pointerId === this.moveId) {
        this.moveId = null; input.touch.moveX = input.touch.moveY = 0; input.touch.sprint = false;
        this.stick.classList.remove('on', 'sprint'); this.rest.style.opacity = 1;
      }
      this.looks.delete(e.pointerId); this.pinch = 0;
    };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  /** Focus shows while a Draft is about; lit while held. */
  setFocus(avail, on) { this.bFocus.classList.toggle('hidden', !avail && !on); this.bFocus.classList.toggle('on', !!on); }
  setInteract(on) { this.bInteract.classList.toggle('hidden', !on); }
  setVisible(on) { this.root.style.display = on ? '' : 'none'; }
  /** 'play' | 'talk' (choices on screen: actions step back) | 'off' (menus). */
  setMode(m) { if (m === this.mode) return; this.mode = m; this.root.classList.toggle('talk', m === 'talk'); this.root.classList.toggle('off', m === 'off'); }
  /** Strike becomes Fire while the ray arm is up. */
  setArmed(on, writing = false) {
    const k = writing ? 'write' : on ? 'fire' : 'strike';
    if (k === this._armed) return; this._armed = k;
    this.bAttack.innerHTML = icon(k, 29) + `<b>${writing ? 'Lay' : on ? 'Fire' : 'Strike'}</b>`;
    this.bArm.classList.toggle('on', on);
    this.bWrite.classList.toggle('on', writing);
  }
  setWrite(learned) { if (learned !== this._learned) { this._learned = learned; this.bWrite.classList.toggle('hidden', !learned); } }
}
