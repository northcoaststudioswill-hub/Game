// Which way: after he strikes a woken post, the others that are awake, by name, with the road to each drawn on the map
// beside them. Up and down and A on a controller (B to stay), the arrows and Enter (Esc to stay), or a finger.
//
// The game goes on while it is open, but he stands still. It takes the keys for itself and reads the pad itself, as
// the menu does (ui/menu.js), because the game's own input is off meanwhile.

import { style, esc, keycap } from '../../ui/theme.js';
import { mapStyle } from '../../ui/map.js';
import { route } from './path.js';

const CSS = `
.pc-back { position: fixed; inset: 0; z-index: 10; pointer-events: auto; touch-action: none; background: linear-gradient(90deg, transparent 30%, rgba(12,8,5,0.42)); animation: pc-in .22s ease-out; }
@keyframes pc-in { from { opacity: 0 } to { opacity: 1 } }
.pc { position: absolute; right: calc(var(--uw-safe-r) + 26px); top: 50%; transform: translateY(-50%); width: min(400px, 44vw); max-height: calc(100% - 40px); padding: 18px 18px 14px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; }
.pc .top { display: flex; flex-direction: column; gap: 8px; }
.pc-map { position: relative; border: 1px solid rgba(242,197,107,0.16); background: rgba(20,15,11,0.5); } .pc-map canvas { display: block; margin: 0 auto; }
.pc-l { display: flex; flex-direction: column; } .pc-l .stay { border-top: 1px solid rgba(242,197,107,0.14); color: var(--uw-ivory-dim); } .pc-l .stay.focus, .pc-l .stay:hover { color: var(--uw-amber-hot); }
.pc-k { display: flex; gap: 16px; align-items: center; font: italic 400 13px/1 var(--uw-serif); color: var(--uw-ivory-dim); } .pc-k span { display: inline-flex; align-items: center; gap: 7px; }
@media (min-width: 1500px) { .pc { width: 560px; padding: 26px; } .pc .uw-btn { font-size: 23px; min-height: 58px; } .pc-k { font-size: 17px; } }
@media (max-width: 700px) and (orientation: portrait) { .pc-back { background: linear-gradient(180deg, transparent 20%, rgba(12,8,5,0.5)); } .pc { right: 12px; left: 12px; width: auto; top: auto; bottom: calc(var(--uw-safe-b) + 10px); transform: none; } }
@media (max-height: 760px) and (orientation: landscape) { .pc { display: grid; grid-template-columns: auto minmax(200px, 1fr); width: auto; gap: 6px 18px; right: calc(var(--uw-safe-r) + 10px); } .pc .side { grid-row: 1 / 3; } .pc .main { min-width: 0; overflow-y: auto; } }
@media (max-height: 430px) { .pc { padding: 12px 14px; } .pc .uw-btn { min-height: 44px; font-size: 16px; } .pc-k { display: none; } }
body.low-choosing .tc, body.low-choosing .prompt, body.low-going .tc { opacity: 0 !important; pointer-events: none !important; }
`;
let styled = false;

export class Chooser {
  constructor(posts) { this.posts = posts; this.el = null; this.i = 0; this._pads = []; this._key = (e) => this._onKey(e); }
  get open() { return !!this.el; }

  show(from, list, onPick) {
    if (this.el) return; if (!styled) { styled = true; style(CSS); mapStyle(); }
    const g = this.posts.low.game; this.g = g; this.from = from; this.list = list; this.onPick = onPick; this.hp = g.player.health.current; this.at = { x: g.controller.pos.x, z: g.controller.pos.z }; this.age = 0; this._rep = 0; this._dir = 0;
    const el = this.el = document.createElement('div'); el.className = 'pc-back'; const dev = g.input.lastDevice, K = dev === 'gamepad' ? ['A', 'B'] : ['Enter', 'Esc'];
    el.innerHTML = `<div class="pc uw-panel" role="dialog" aria-label="Along the posts"><div class="side"><div class="top"><div class="uw-label">Along the posts</div></div><div class="pc-map" style="margin-top:10px"><canvas></canvas></div></div>
      <div class="main"><div class="pc-l">${list.map((p, i) => `<button class="uw-btn" data-i="${i}">${esc(p.name)}</button>`).join('')}<button class="uw-btn stay" data-i="${list.length}">Stay here</button></div></div>${dev === 'touch' ? '' : `<div class="pc-k"><span>${keycap(dev, K[0])} go</span><span>${keycap(dev, K[1])} stay</span></div>`}</div>`;
    document.body.appendChild(el); document.body.classList.add('low-choosing'); this.btn = [...el.querySelectorAll('.uw-btn')];
    for (const b of this.btn) { b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); this._go(+b.dataset.i); }); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this._focus(+b.dataset.i); }); }
    for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'wheel', 'mousedown']) el.addEventListener(n, (e) => e.stopPropagation(), { passive: true });
    el.addEventListener('click', (e) => { if (e.target === el && this.age > 0.4) this.close(); });
    window.addEventListener('keydown', this._key, true); if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
    this._pads = this._read().map((p) => p.b); g.input.enabled = false; this._size(); this._focus(0);
  }
  _size() {
    const s = this.el.querySelector('.pc-map'), H = window.innerHeight, W = window.innerWidth, tall = W <= 700 && H > W, wide = H <= 760 && W > H, rows = this.btn.length * this.btn[0].offsetHeight;
    const w = wide ? Math.min(H - 96, W * 0.42, 380) : Math.max(160, Math.min(s.clientWidth, (H - rows - (tall ? 190 : 170)))); this.mw = Math.floor(w); this.mh = Math.floor(w * 0.966); this._sz = W + H;
  }
  _focus(i) {
    this.i = i; this.btn.forEach((b, k) => b.classList.toggle('focus', k === i)); const c = this.g.controller, p = this.list[i], R = p && !p.home && !this.from.home ? route(this.from.id, p.id).P : null;
    if (this.btn[i].scrollIntoView) this.btn[i].scrollIntoView({ block: 'nearest' }); this.posts.low.map.draw(this.el.querySelector('canvas'), this.mw, this.mh, { me: { x: c.pos.x, z: c.pos.z, yaw: c.yaw }, route: R, pick: p && p.id });
    if (p) { p.kick = Math.max(p.kick, 0.35); }
  }
  _step(d) { const n = this.btn.length; this._focus((this.i + d + n) % n); }
  _go(i) { const p = this.list[i]; if (this.age < 0.12) return; this.close(); if (p) this.onPick(p); }
  close() {
    if (!this.el) return; window.removeEventListener('keydown', this._key, true); this.el.remove(); this.el = null; document.body.classList.remove('low-choosing'); const g = this.g; if (!(g.menu && g.menu.isOpen)) g.input.enabled = true;
  }
  _onKey(e) {
    const k = e.code; let used = true;
    if (k === 'ArrowDown' || k === 'KeyS' || k === 'ArrowRight') this._step(1); else if (k === 'ArrowUp' || k === 'KeyW' || k === 'ArrowLeft') this._step(-1);
    else if (k === 'Enter' || k === 'Space' || k === 'KeyE' || k === 'KeyF') { if (!e.repeat) this._go(this.i); } else if (k === 'Escape' || k === 'Backspace') this.close(); else used = k !== 'F5' && k !== 'F11' && k !== 'F12' && !e.metaKey && !e.ctrlKey;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  }
  _read() { const out = []; for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected !== false && p.buttons) out.push({ b: p.buttons.map((q) => !!q.pressed), y: p.axes[1] || 0 }); return out; }
  update(dt, ctx) {
    if (!this.el) return; const g = this.g; this.age += dt; g.input.enabled = false; if (this._sz !== window.innerWidth + window.innerHeight) { this._size(); this._focus(this.i); }
    const pads = this._read(); let dir = 0, a = false, b = false; pads.forEach((p, n) => { const was = this._pads[n] || [], edge = (i) => p.b[i] && !was[i]; if (p.b[13] || p.y > 0.55) dir = 1; if (p.b[12] || p.y < -0.55) dir = -1; a = a || edge(0); b = b || edge(1) || edge(9); }); this._pads = pads.map((p) => p.b);
    if (dir) { this._rep -= dt; if (dir !== this._dir || this._rep <= 0) { this._rep = dir === this._dir ? 0.14 : 0.38; this._step(dir); } } this._dir = dir;
    if (a) { this._go(this.i); return; } if (b) { this.close(); return; }
    const c = ctx.c; if (g.player.health.current < this.hp - 0.5 || (g.menu && g.menu.isOpen) || Math.hypot(c.pos.x - this.at.x, c.pos.z - this.at.z) > 1.5 || c.state === 'held') this.close(); this.hp = g.player.health.current;
  }
}
