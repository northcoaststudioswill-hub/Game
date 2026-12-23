/**
 * Playing with two thumbs. The left one walks: put it down anywhere on the left and a stick is there; push it past the rim
 * and she runs. The right one looks about, and has the buttons, which are actions like any other (pad/actions.js): pressing
 * one here is the same to the rest of the game as a button on a controller, held or tapped.
 *
 *   out and about   act (says what it will do), leap (says so when there is something to climb), the blade, the wheel
 *   in a fight      strike, step clear, guard, another of them, the wheel
 *
 * Nothing here is shown unless fingers are what is being used (body.touch), or while anything else has the screen.
 */
const I_ = (d) => `<svg viewBox="-20 -20 40 40" aria-hidden="true">${d}</svg>`;
export const ART = {
  act: I_('<path d="M-6 15v-7l-6-7q-2-3 1-4l5 4V-11a2.600 2.600 0 0 1 5.200 0V-3v-3a2.500 2.500 0 0 1 5 0v3-1.500a2.400 2.400 0 0 1 4.800 0V8l-2 7z"/>'),
  leap: I_('<path d="M0 13V-11M-9-3l9-9 9 9M-11 16H11"/>'),
  strike: I_('<path d="M-13 13L8-8M-9.500 13.500l-4-4M6-11l7-4-4 7M1-7l6 6"/>'),
  dodge: I_('<path d="M13 9A13 13 0 1 0 3 12M13 9l1-8M13 9l-8-1"/>'),
  guard: I_('<path d="M0-15l12 4V0c0 8-6 12-12 15C-6 12-12 8-12 0v-11z"/>'),
  next: I_('<path d="M-13-5H11L5-11M13 6H-11l6 6"/>'),
  wheel: I_('<circle r="13"/><circle class="f" cy="-6" r="2.200"/><circle class="f" cx="5.500" cy="3.500" r="2.200"/><circle class="f" cx="-5.500" cy="3.500" r="2.200"/>'),
};
/** What each place under the thumb does: out and about, and in a fight. */
const DECK = { a: ['act', 'strike'], b: ['leap', 'leap'], c: ['strike', 'guard'], d: ['wheel', 'wheel'], e: ['next', 'next'] };
const ICON = { city: { a: 'act', b: 'leap', c: 'strike', d: 'wheel', e: 'next' }, fight: { a: 'strike', b: 'dodge', c: 'guard', d: 'wheel', e: 'next' } };
const NAME = { city: { a: 'Act', b: 'Jump', c: 'Blade', d: 'More', e: 'Something else' }, fight: { a: 'Strike', b: 'Dodge', c: 'Guard', d: 'More', e: 'Another of them' } };

const CSS = `#thumbs { display: none; } body.touch.playing:not(.wheeling) #thumbs { display: block; } #thumbs.away { display: none !important; }
#thumbs { position: fixed; z-index: 5; right: max(12px, env(safe-area-inset-right)); bottom: calc(max(14px, env(safe-area-inset-bottom)) + 4px); width: 0; height: 0; }
#thumbs button { position: absolute; display: grid; place-items: center; align-content: center; touch-action: none; -webkit-touch-callout: none; border-radius: 50%; border: 2px solid #c1934c; background: #1a120dd9; color: #f6ead0; box-shadow: 0 3px 10px #0007; transition: transform .07s, background .07s, opacity .2s; }
#thumbs button::after { content: ''; position: absolute; inset: -7px; border-radius: 50%; } #thumbs button svg { display: block; width: 30px; height: 30px; fill: none; stroke: #f3d68f; stroke-width: 2.600; stroke-linecap: round; stroke-linejoin: round; } #thumbs svg .f { fill: #f3d68f; stroke: none; }
#thumbs button b { font: 650 11px/1 var(--sans); margin-top: 2px; } #thumbs button.down { transform: scale(.92); background: #c1934c; } #thumbs button.down svg { stroke: #1a120d; } #thumbs button.dim { opacity: .5; } #thumbs button.lit { border-color: #ffd98a; box-shadow: 0 0 0 3px #ffd98a55, 0 3px 10px #0007; }
#thumbs [data-k=a] { width: 80px; height: 80px; right: 0; bottom: 34px; } #thumbs > [data-k=a] svg { width: 38px; height: 38px; } #thumbs [data-k=b] { width: 66px; height: 66px; right: 88px; bottom: 0; } #thumbs [data-k=c] { width: 62px; height: 62px; right: 86px; bottom: 80px; } #thumbs [data-k=d] { width: 50px; height: 50px; right: 6px; bottom: 126px; } #thumbs [data-k=e] { width: 46px; height: 46px; right: 66px; bottom: 154px; } #thumbs [data-k=d] b, #thumbs [data-k=e] b { display: none; }
#thumbs .say { position: absolute; right: 0; bottom: 190px; width: max-content; max-width: min(62vw, 300px); display: flex; flex-direction: column; align-items: flex-end; gap: 6px; } #thumbs .say > * { position: static; display: block; border-radius: 22px; padding: 10px 16px; width: auto; height: auto; font: 650 16px/1.2 var(--sans); text-align: right; transition: none; } #thumbs .say .or { font: 500 14px/1.2 var(--sans); padding: 11px 14px; border-width: 1px; } #thumbs .say .or::before { content: 'or: '; opacity: .7; } #thumbs [hidden], #thumbs .say [hidden] { display: none; }
@media (max-height: 480px) { #thumbs .say { right: 166px; bottom: 6px; max-width: min(40vw, 320px); } #thumbs .say { flex-direction: column-reverse; } #thumbs.fight .say { display: none; } }
#stick { width: 120px; height: 120px; margin: -60px 0 0 -60px; left: calc(max(16px, env(safe-area-inset-left)) + 74px); top: calc(100dvh - 224px); display: none; } body.touch.playing #stick { display: block; opacity: .4; } body.touch.playing #stick.on { opacity: 1; } #stick.run { border-color: #ffd98a; box-shadow: 0 0 0 4px #ffd98a44; } @media (max-height: 480px) { #stick { top: calc(100dvh - 150px); left: calc(max(16px, env(safe-area-inset-left)) + 84px); } }
#stick[hidden] { display: none !important; } body.touch #fAsk span { min-height: 48px; padding: 6px 10px; border: 1px solid #c1934c; border-radius: 8px; background: #ffffff0d; pointer-events: auto; touch-action: none; }`;

export class Thumbs {
  constructor(G) {
    this.G = G; const I = (this.I = G.input), st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const el = (this.el = document.createElement('div')); el.id = 'thumbs';
    el.innerHTML = `<div class="say"><button type="button" class="or" data-k="e" hidden></button><button type="button" class="what" data-k="a" hidden></button></div>${['a', 'b', 'c', 'd', 'e'].map((k) => `<button type="button" data-k="${k}"></button>`).join('')}`;
    document.body.append(el); this.b = {}; for (const e of el.querySelectorAll(':scope > button')) this.b[e.dataset.k] = e; this.what = el.querySelector('.what'); this.or = el.querySelector('.or'); this.fight = null; this.down = new Map();
    // Each finger is its own pointer, so walking, looking and pressing all go on at once. A press is the button's until it is let go of, wherever the finger strays.
    // Stopping the touch here also stops the click the browser would make of it afterwards, which would land on whatever has opened underneath.
    el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); I.away = false; I._mode('touch'); const a = DECK[b.dataset.k][this.fight ? 1 : 0]; this.down.set(e.pointerId, [a, b]); b.classList.add('down'); I.fingers.set(e.pointerId, a); I._tap(a); try { b.setPointerCapture(e.pointerId); } catch (err) { /* gone already */ } });
    const doom = document.querySelector('#hDoom'); doom?.addEventListener('pointerdown', (e) => { if (I.mode === 'touch' && I.where() !== 'menu') { e.preventDefault(); I._tap('info'); } }); // the clock, tapped: everything there is to know, for a moment
    const up = (e) => { const d = this.down.get(e.pointerId); if (!d) return; this.down.delete(e.pointerId); I.fingers.delete(e.pointerId); d[1].classList.remove('down'); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up);
  }
  /** Everything up: something else has the screen. */
  letGo() { for (const [id, [, b]] of this.down) { b.classList.remove('down'); this.I.fingers.delete(id); } this.down.clear(); }
  update() {
    const G = this.G, I = this.I; if (I.mode !== 'touch') { if (this.down.size) this.letGo(); return; }
    const where = I.where(), F = where === 'fight', away = where === 'menu' || !!G.action.rhythm?.busy || (G.fight?.busy && !F) || G.fight?.phase === 'verdict'; if (away !== this._away) { this._away = away; this.el.classList.toggle('away', away); document.querySelector('#stick').hidden = away; if (away) this.letGo(); } if (away) return;
    if (F !== this.fight) { this.letGo(); this.fight = F; this.el.classList.toggle('fight', F); const m = F ? 'fight' : 'city'; for (const k in this.b) { this.b[k].innerHTML = `${ART[ICON[m][k]]}<b>${NAME[m][k]}</b>`; this.b[k].setAttribute('aria-label', NAME[m][k]); this.b[k]._t = NAME[m][k]; } }
    const word = (k, t) => { const b = this.b[k]; if (b._t !== t) { b._t = t; b.lastElementChild.textContent = t; b.setAttribute('aria-label', t); } }, show = (e, on) => { if (e.hidden === on) e.hidden = !on; }, text = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
    if (F) { show(this.what, false); show(this.or, false); show(this.b.c, true); show(this.b.e, G.fight.foes.filter((f) => f.live).length > 1); for (const k in this.b) this.b[k].classList.remove('dim', 'lit'); return; }
    const p = G.prompt, o = p && !G.action.busy ? this._other() : ''; show(this.what, !!p); if (p) text(this.what, p.label); show(this.or, !!o); if (o) text(this.or, o); show(this.b.e, false);
    this.b.a.classList.toggle('dim', !p && !G.action.busy); this.b.a.classList.toggle('lit', !!p);
    const h = document.querySelector('#leapHint'), leap = h && !h.hidden ? h.lastElementChild.textContent.trim() : ''; word('b', leap && leap.length < 9 ? leap : 'Jump'); this.b.b.classList.toggle('lit', !!leap);
    show(this.b.c, !!G.fight?.armed); word('c', G.wheel?.drawn ? 'Put up' : 'Blade');
  }
  _other() { const m = document.querySelector('#promptMore'); return m && !m.hidden ? m.lastElementChild.textContent : ''; }
}
