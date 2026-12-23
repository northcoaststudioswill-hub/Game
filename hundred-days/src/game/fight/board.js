/**
 * What a fight puts on the screen (her spring is the HUD's own, ui/hud.js): who she is looking at and how much they have left, the moment they are open, one line of help
 * when there is something to learn, and the question at the end. Everything goes away again with the fight.
 */
import * as THREE from 'three';
import { KEY } from '../ui/kit.js';
const CSS = `
#fight { position: fixed; inset: 0; pointer-events: none; z-index: 3; opacity: 0; transition: opacity .3s; color: #fff; text-shadow: var(--sh); } #fight.on { opacity: 1; } body.sheeted #fight { opacity: 0; } #fight [hidden] { display: none; }
#fFoe { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: .5rem; width: 22rem; margin-left: -11rem; } #fFoe b { font: 600 1.7rem/1.1 var(--serif); } #fFoe div { position: relative; width: 8.8rem; height: 2.5px; border-radius: 2px; background: #ffffff50; box-shadow: 0 0 .6rem #0b141c80; overflow: hidden; } #fFoe.big { width: 34rem; margin-left: -17rem; } #fFoe.big div { width: min(24rem, 70vw); } #fFoe.big b { font-size: var(--h3); }
#fFoe i, #fFoe u { position: absolute; left: 0; top: 0; bottom: 0; background: #fff; border-radius: 2px; } #fFoe u { background: #ffffff8c; transition: width .5s .25s; } #fFoe em { font: 500 var(--f5)/1.25 var(--serif); font-style: italic; text-align: center; text-wrap: balance; opacity: 0; transition: opacity .25s; } #fFoe em.on { opacity: 1; }
#fOpen { position: absolute; left: 0; right: 15rem; bottom: 14rem; text-align: center; font: 500 2.1rem/1 var(--serif); font-style: italic; opacity: 0; transform: translateY(6px); transition: opacity .1s, transform .16s var(--ease); } #fOpen.on { opacity: 1; transform: none; } @media (orientation: landscape) { #fOpen { right: 0; bottom: 22dvh; font-size: 2.6rem; } }
#fSay { position: absolute; left: 0; right: 0; bottom: 13dvh; padding: 0 3rem; text-align: center; font: 500 var(--f4)/1.45 var(--sans); text-wrap: balance; opacity: 0; transform: translateY(6px); transition: opacity .25s, transform .25s var(--ease); isolation: isolate; } #fSay.on { opacity: 1; transform: none; } #fSay::before, #fAsk::before { content: ''; position: absolute; z-index: -1; } #fSay::before { inset: -3rem 0; background: linear-gradient(#0b141c00, #0b141c80 32%, #0b141c80 68%, #0b141c00); } #fSay .gl { margin: 0 .2rem; } body.touch #fSay { bottom: auto; top: calc(var(--mt) + 5.6rem); } @media (max-height: 480px) { body.touch #fSay { top: 5.2rem; left: 24vw; right: 24vw; padding: 0; } }
#fAsk { position: absolute; left: 0; right: 0; bottom: 0; isolation: isolate; padding: 0 max(2.8rem, var(--mr)) max(calc(env(safe-area-inset-bottom) + 1rem), min(3.8rem, 4.4dvh)) max(2.8rem, calc(env(safe-area-inset-left) + 1.4rem)); animation: fade .26s; } #fAsk::before { inset: -14rem 0 0; background: linear-gradient(#0b141c00, #0b141cb8 14rem, #0b141ce6 62%, #0b141cf0); } #fAsk h3 { margin: 0 0 1rem; font: 600 var(--h2)/1.05 var(--serif); text-wrap: balance; } #fAsk p { margin: 0 0 min(2.4rem, 2.6dvh); font: 450 1.6rem/1.5 var(--sans); text-wrap: pretty; }
#fAsk div { display: flex; flex-direction: column; } #fAsk span { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 1.2rem; align-items: center; align-content: center; min-height: 5.6rem; pointer-events: auto; cursor: pointer; } #fAsk .kyb { grid-row: 1 / 3; } #fAsk span .kyb { width: 4rem; opacity: 1; transform: none; } #fAsk span b { font: 600 var(--f4)/1.25 var(--sans); } #fAsk small { grid-column: 2; font: 450 var(--f2)/1.4 var(--sans); opacity: .82; } #fAsk .gl { grid-row: 1 / 3; height: 3rem; } body.touch #fAsk .gl, body:not(.touch) #fAsk .kyb { display: none; } body.touch #fAsk span { touch-action: none; }
@media (orientation: landscape) { #fAsk { padding-inline: max(9vw, calc(env(safe-area-inset-left) + 2rem)); padding-bottom: 6dvh; } #fAsk div { flex-direction: row; gap: 4rem; } #fAsk span { max-width: 26rem; align-content: start; } } @media (max-height: 480px) { #fAsk { padding-inline: 5rem; padding-bottom: 1.6rem; } #fAsk h3 { font-size: 2.6rem; margin-bottom: .4rem; } #fAsk p { margin-bottom: 1rem; } #fAsk div { gap: 2.4rem; } }
#fight:has(#fAsk:not([hidden])) #fSay, #fight:has(#fAsk:not([hidden])) #fOpen { opacity: 0; } body.fighting #soundHint { display: none; } #fRed { position: absolute; inset: 0; opacity: 0; background: radial-gradient(ellipse at center, transparent 52%, #0b141ce0 100%); } #fRed.go { animation: fred .5s; } @keyframes fred { 12% { opacity: 1; } 100% { opacity: 0; } } #fWhite { position: absolute; inset: 0; background: #f3f5f6; opacity: 0; } #fWhite.go { animation: fwhite 1.1s; } @keyframes fwhite { 6% { opacity: .92; } 100% { opacity: 0; } }
body.fighting #actionHud, body.fighting #hTop > :not(#toast) { display: none; }`;
const v = new THREE.Vector3();
export class Board {
  constructor(F) {
    this.F = F; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const el = (this.el = document.createElement('div')); el.id = 'fight'; el.setAttribute('aria-live', 'off');
    el.innerHTML = '<div id="fRed"></div><div id="fWhite"></div><div id="fFoe" hidden><em></em><b></b><div><u></u><i></i></div></div><div id="fOpen">Open!</div><div id="fSay" role="status"></div><div id="fAsk" hidden></div>';
    document.body.append(el); const q = (s) => el.querySelector(s); this.q = { foe: q('#fFoe'), name: q('#fFoe b'), bar: q('#fFoe i'), was: q('#fFoe u'), bark: q('#fFoe em'), open: q('#fOpen'), say: q('#fSay'), ask: q('#fAsk'), red: q('#fRed'), white: q('#fWhite') };
    this.q.ask.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); this.q.ask.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); F.G.input._tap(b.dataset.a); } }); // by finger or mouse
    this.sayT = 0; this.barkT = 0; this.seen = {};
  }
  /** {strike} in a line becomes the button that does it, on whatever is in their hands. */
  keys(t) { return this.F.G.input.say(t); }
  show(on) { this.el.classList.toggle('on', on); document.body.classList.toggle('fighting', on); if (!on) { this.q.ask.hidden = true; this._open = false; this.q.open.classList.remove('on'); this.sayT = 0; this.q.say.classList.remove('on'); } }
  say(t, hold = 2.6) { const h = this.keys(t); if (this._say !== h) { this._say = h; this.q.say.innerHTML = h; } this.q.say.classList.add('on'); this.sayT = hold; }
  bark(f, t) { this.barkOf = f; this.q.bark.textContent = `“${t}”`; this.q.bark.classList.add('on'); this.barkT = 1.6 + t.length * 0.045; }
  flash(k) { const e = this.q[k]; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  ask({ title, sub, list }) { const a = this.q.ask; if (!title) { a.hidden = true; return; } a.innerHTML = `<h3>${title}</h3><p>${sub}</p><div>${list.map(([k, n, d]) => `<span data-a="${{ spare: 'act', wind: 'strike', still: 'wheel' }[k] || k}"><i class="kyb">${KEY}</i>${this.keys(`{${k}}`)}<b>${n}</b><small>${d}</small></span>`).join('')}</div>`; a.hidden = false; this.sayT = 0; }

  update(dt, camera) {
    const F = this.F, q = this.q; this.sayT -= dt; if (this.sayT <= 0) q.say.classList.remove('on'); this.barkT -= dt; if (this.barkT <= 0) q.bark.classList.remove('on');
    const T = F.target, f = T && T.live && !F.asking ? T : null; { const o = !!f?.opened; if (o !== this._open) { this._open = o; q.open.classList.toggle('on', o); } } q.foe.hidden = !f && !(this.barkT > 0 && this.barkOf);
    const at = (p, el, dy) => { v.copy(p).project(camera); const on = v.z < 1 && Math.abs(v.x) < 1.3; el.style.transform = `translate(${((v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${(Math.max(0.09, -v.y * 0.5 + 0.5) * innerHeight + dy).toFixed(1)}px)`; el.style.visibility = on ? '' : 'hidden'; };
    if (f) { if (this._f !== f) { this._f = f; q.name.textContent = f.name; q.foe.classList.toggle('big', f.kind === 'lamplighter'); } const w = `${(100 * f.hp / f.max).toFixed(1)}%`; if (this._w !== w) { this._w = w; q.bar.style.width = q.was.style.width = w; } }
    const who = f || (this.barkT > 0 ? this.barkOf : null); if (who) { if (who.kind === 'lamplighter') q.foe.style.transform = `translate(${innerWidth / 2}px, ${innerHeight * 0.12}px)`, q.foe.style.visibility = ''; else { p1.copy(who.pos).y += who.body.H + 0.34; at(p1, q.foe, -44); } q.bar.parentElement.style.visibility = f ? '' : 'hidden'; }
  }
}
const p1 = new THREE.Vector3();
