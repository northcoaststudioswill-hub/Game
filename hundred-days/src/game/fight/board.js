/**
 * What a fight puts on the screen (her spring is the HUD's own, ui/hud.js): who she is looking at and how much they have left, one line of help
 * when there is something to learn, and the question at the end. Everything goes away again with the fight.
 */
import * as THREE from 'three';
const CSS = `
#fight { position: fixed; inset: 0; pointer-events: none; z-index: 3; opacity: 0; transition: opacity .3s; font: 500 var(--t-s)/1.3 var(--sans); color: var(--cream); } #fight.on { opacity: 1; } body.sheeted #fight { opacity: 0; } #fight [hidden] { display: none; }
#fFoe { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: .22rem; width: 18rem; margin-left: -9rem; } #fFoe b { font: 600 var(--t-m)/1.1 var(--serif); text-shadow: 0 0 .3rem #000, 0 .1rem .3rem #000; } #fFoe div { position: relative; width: 8.4rem; height: .5rem; border-radius: .25rem; background: #050302; box-shadow: 0 0 0 1.5px #8a6433, 0 0 .5rem #000a; overflow: hidden; } #fFoe.big { width: 34rem; margin-left: -17rem; } #fFoe.big div { width: 26rem; height: .7rem; } #fFoe.big b { font-size: var(--t-l); }
#fFoe i, #fFoe u { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(#ffdc94, #c8892f); } #fFoe u { background: #fff2cf; transition: width .5s .25s; } #fFoe.grey i { background: linear-gradient(#e8ecec, #9aa3a3); } #fFoe em { font: italic 500 var(--t-s)/1.25 var(--serif); color: #fff3d8; text-shadow: 0 0 .3rem #000, 0 0 .6rem #000; text-align: center; opacity: 0; transition: opacity .25s; } #fFoe em.on { opacity: 1; }
#fMark { position: absolute; left: 0; top: 0; width: 3.4rem; height: 3.4rem; margin: -1.7rem 0 0 -1.7rem; } #fMark svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 0 .15rem #000); } #fMark path { fill: none; stroke: #f3d68f; stroke-width: 3; stroke-linecap: round; transition: stroke .12s; } #fMark g { transform-origin: 50px 50px; transition: transform .16s; } #fMark.held g { transform: scale(.8); } #fMark.open g { transform: scale(.66) rotate(45deg); } #fMark.open path { stroke: #ffb45e; stroke-width: 6; }
#fSay { position: absolute; left: 50%; bottom: max(12vh, 5rem); transform: translateX(-50%); padding: .5rem 1.6rem .6rem; font: 500 var(--t-m)/1.35 var(--serif); text-align: center; max-width: min(38rem, 60vw); opacity: 0; transition: opacity .25s; } #fSay.on { opacity: 1; } #fSay .gl { margin: 0 .15rem; } #fAsk .gl { height: 2.2rem; }
#fAsk { position: absolute; left: 50%; bottom: var(--sb); transform: translateX(-50%); padding: .7rem 1.7rem .8rem; text-align: center; width: max-content; max-width: min(62rem, 100vw - 30rem); } #fAsk h3 { margin: 0 0 .15rem; font: 600 var(--t-l)/1.2 var(--serif); } #fAsk p { margin: 0 0 .5rem; color: var(--soft); } #fAsk div { display: flex; gap: 1.5rem; justify-content: center; } #fAsk span { display: grid; grid-template-columns: auto auto; column-gap: .5rem; align-content: start; align-items: center; text-align: left; } #fAsk span b { font: 600 var(--t-m)/1.2 var(--serif); } #fAsk small { grid-column: 2; max-width: 17rem; color: var(--soft); font-size: var(--t-s); line-height: 1.25; } #fAsk .gl { grid-row: 1 / 3; }
#fAsk:not([hidden]) ~ #fSay, body.fighting #soundHint { display: none; } #fight:has(#fAsk:not([hidden])) #fSay { opacity: 0; } #fRed { position: absolute; inset: 0; opacity: 0; background: radial-gradient(ellipse at center, transparent 52%, #1b0d08d8 100%); } #fRed.go { animation: fred .5s; } @keyframes fred { 12% { opacity: 1; } 100% { opacity: 0; } } #fWhite { position: absolute; inset: 0; background: #f3efe4; opacity: 0; } #fWhite.go { animation: fwhite 1.1s; } @keyframes fwhite { 6% { opacity: .92; } 100% { opacity: 0; } }
#fTouch { display: none; } @media (pointer: coarse) { #fight.on #fTouch { display: block; } } #fTouch button { position: absolute; pointer-events: auto; width: 4.4rem; height: 4.4rem; border-radius: 50%; background: #1a120dcc; border: 2px solid var(--brass); color: var(--cream); font: 600 var(--t-s)/1 var(--sans); text-align: center; }
body.fighting #actionHud { display: none; }`;
const v = new THREE.Vector3();
export class Board {
  constructor(F) {
    this.F = F; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const el = (this.el = document.createElement('div')); el.id = 'fight'; el.setAttribute('aria-live', 'off');
    el.innerHTML = '<div id="fRed"></div><div id="fWhite"></div><div id="fMark" hidden><svg viewBox="0 0 100 100"><g><path d="M14 34V14H34"/><path d="M66 14H86V34"/><path d="M86 66V86H66"/><path d="M34 86H14V66"/></g></svg></div><div id="fFoe" hidden><em></em><b></b><div><u></u><i></i></div></div><div id="fSay" class="plate" role="status"></div><div id="fAsk" class="plate" hidden></div><div id="fTouch"><button data-t="strike" style="right:1.4rem;bottom:7rem">Strike</button><button data-t="dodge" style="right:6.6rem;bottom:4.4rem">Dodge</button><button data-t="guard" style="right:6.9rem;bottom:9.6rem">Guard</button></div>';
    document.body.append(el); const q = (s) => el.querySelector(s); this.q = { foe: q('#fFoe'), name: q('#fFoe b'), bar: q('#fFoe i'), was: q('#fFoe u'), bark: q('#fFoe em'), mark: q('#fMark'), say: q('#fSay'), ask: q('#fAsk'), red: q('#fRed'), white: q('#fWhite') };
    el.querySelectorAll('[data-t]').forEach((b) => { const k = b.dataset.t; b.addEventListener('pointerdown', () => { F.hands._tap(k); F.hands.touch[k] = true; }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => { F.hands.touch[k] = false; }); });
    this.sayT = 0; this.barkT = 0; this.seen = {};
  }
  /** {strike} in a line becomes the button that does it, on whatever is in their hands. */
  keys(t) { return this.F.G.input.say(t); }
  show(on) { this.el.classList.toggle('on', on); document.body.classList.toggle('fighting', on); if (!on) { this.q.ask.hidden = true; this.sayT = 0; this.q.say.classList.remove('on'); } }
  say(t, hold = 2.6) { const h = this.keys(t); if (this._say !== h) { this._say = h; this.q.say.innerHTML = h; } this.q.say.classList.add('on'); this.sayT = hold; }
  bark(f, t) { this.barkOf = f; this.q.bark.textContent = `“${t}”`; this.q.bark.classList.add('on'); this.barkT = 1.6 + t.length * 0.045; }
  flash(k) { const e = this.q[k]; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  ask({ title, sub, list }) { const a = this.q.ask; if (!title) { a.hidden = true; return; } a.innerHTML = `<h3>${title}</h3><p>${sub}</p><div>${list.map(([k, n, d]) => `<span>${this.keys(`{${k}}`)}<b>${n}</b><small>${d}</small></span>`).join('')}</div>`; a.hidden = false; this.sayT = 0; }

  update(dt, camera) {
    const F = this.F, q = this.q; this.sayT -= dt; if (this.sayT <= 0) q.say.classList.remove('on'); this.barkT -= dt; if (this.barkT <= 0) q.bark.classList.remove('on');
    const T = F.target, f = T && T.live && !F.asking ? T : null; q.mark.hidden = !f || f.kind === 'lamplighter' && !f.opened; q.foe.hidden = !f && !(this.barkT > 0 && this.barkOf);
    const at = (p, el, dy) => { v.copy(p).project(camera); const on = v.z < 1 && Math.abs(v.x) < 1.3; el.style.transform = `translate(${((v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${(Math.max(0.09, -v.y * 0.5 + 0.5) * innerHeight + dy).toFixed(1)}px)`; el.style.visibility = on ? '' : 'hidden'; };
    if (f) { f.chest(p1); at(p1, q.mark, 0); q.mark.classList.toggle('held', F.hands.guard); q.mark.classList.toggle('open', f.opened); if (this._f !== f) { this._f = f; q.name.textContent = f.name; q.foe.classList.toggle('grey', f.grey); q.foe.classList.toggle('big', f.kind === 'lamplighter'); } const w = `${(100 * f.hp / f.max).toFixed(1)}%`; if (this._w !== w) { this._w = w; q.bar.style.width = q.was.style.width = w; } }
    const who = f || (this.barkT > 0 ? this.barkOf : null); if (who) { if (who.kind === 'lamplighter') q.foe.style.transform = `translate(${innerWidth / 2}px, ${innerHeight * 0.05}px)`, q.foe.style.visibility = ''; else { p1.copy(who.pos).y += who.body.H + 0.34; at(p1, q.foe, -46); } q.bar.parentElement.style.visibility = f ? '' : 'hidden'; }
  }
}
const p1 = new THREE.Vector3();
