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
import { ICONS, ic } from '../ui/kit.js';
/** The drawing of each action (kit.js): on the buttons here, and small in the middle of a sentence (glyphs.js). */
export const ART = { act: ICONS.hand, leap: ICONS.jump, strike: ICONS.blade, dodge: ICONS.dodge, guard: ICONS.guard, next: ICONS.next, wheel: ICONS.more };
const DRAWN = { act: 'hand', leap: 'jump', strike: 'blade', dodge: 'dodge', guard: 'guard', next: 'next', wheel: 'more' }, SIZE = { a: 33, b: 25, c: 23, d: 20, e: 20 };
/** What each place under the thumb does: out and about, and in a fight. */
const DECK = { a: ['act', 'strike'], b: ['leap', 'leap'], c: ['strike', 'guard'], d: ['wheel', 'wheel'], e: ['next', 'next'] };
const ICON = { city: { a: 'act', b: 'leap', c: 'strike', d: 'wheel', e: 'next' }, fight: { a: 'strike', b: 'dodge', c: 'guard', d: 'wheel', e: 'next' } };
const NAME = { city: { a: 'Act', b: 'Jump', c: 'Blade', d: 'More', e: 'Something else' }, fight: { a: 'Strike', b: 'Dodge', c: 'Guard', d: 'More', e: 'Another of them' } };

/* A button is as big to the finger as it always was; the ring that is drawn is smaller (docs/LOOK.md 9). No blur behind them: the scene moves. */
const CSS = `#thumbs { display: none; } body.touch.playing:not(.wheeling) #thumbs { display: block; } #thumbs.away { display: none !important; }
#thumbs { position: fixed; z-index: 5; right: max(12px, env(safe-area-inset-right)); bottom: calc(max(14px, env(safe-area-inset-bottom)) + 4px); width: 0; height: 0; color: #fff; }
#thumbs button { position: absolute; display: grid; place-items: center; touch-action: none; -webkit-touch-callout: none; border-radius: 50%; color: #fff; transition: opacity .2s; } #thumbs > button::after { content: ''; position: absolute; inset: -7px; border-radius: 50%; }
#thumbs > button::before { content: ''; position: absolute; inset: var(--in, 5px); border-radius: 50%; background: #0f1a2247; border: 1px solid #ffffff8c; box-shadow: 0 0 18px #0b141c33; transition: transform .07s, background .1s; } #thumbs > button .ic1 { position: relative; transition: transform .07s; }
#thumbs [data-k=a] { --in: 3px; width: 80px; height: 80px; right: 0; bottom: 34px; } #thumbs [data-k=b] { width: 66px; height: 66px; right: 88px; bottom: 0; } #thumbs [data-k=c] { width: 62px; height: 62px; right: 86px; bottom: 80px; } #thumbs [data-k=d] { --in: 3px; width: 50px; height: 50px; right: 6px; bottom: 126px; } #thumbs [data-k=e] { --in: 2px; width: 46px; height: 46px; right: 66px; bottom: 154px; } #thumbs.fight [data-k=b], #thumbs.fight [data-k=c] { --in: 3px; }
#thumbs > [data-k=a]:not(.dim) { color: #14202a; } #thumbs > [data-k=a]:not(.dim)::before { background: #fffffff0; border-color: transparent; box-shadow: 0 6px 22px #0005; } #thumbs > button.down::before { transform: scale(.92); background: #ffffff66; } #thumbs > [data-k=a].down:not(.dim)::before { background: #fff; } #thumbs > button.down .ic1 { transform: scale(.92); } #thumbs > .dim { opacity: .72; } #thumbs > .lit::before { border: 1.5px solid #fff; background: #0f1a2280; }
#thumbs > button b { position: absolute; right: calc(100% + 2px); font: 600 var(--f3)/1 var(--sans); white-space: nowrap; text-shadow: var(--sh); opacity: 0; transition: opacity .16s; pointer-events: none; } #thumbs:not(.fight) > [data-k=b].lit b { opacity: 1; }
#thumbs .say { position: absolute; right: 8px; bottom: 176px; width: max-content; max-width: min(62vw, 300px); display: flex; flex-direction: column; align-items: flex-end; } #thumbs .say > * { position: static; display: flex; align-items: center; border-radius: 0; min-height: 44px; width: auto; height: auto; font: 600 1.4rem/1.2 var(--sans); text-align: right; text-shadow: var(--sh); } #thumbs .say .or { font: 450 var(--f2)/1.2 var(--sans); opacity: .9; margin-bottom: -8px; } #thumbs .say .or::before { content: 'or'; opacity: .75; margin-right: .5em; } #thumbs [hidden], #thumbs .say [hidden] { display: none; }
@media (max-height: 480px) { #thumbs .say { right: 172px; bottom: 6px; max-width: min(36vw, 320px); } #thumbs .say .or { margin-bottom: -10px; } #thumbs.fight .say { display: none; } #thumbs:not(.fight) > [data-k=b].lit b { right: 50%; top: calc(100% - 4px); transform: translateX(50%); font-size: var(--f1); } }
#stick { position: fixed; width: 120px; height: 120px; margin: -60px 0 0 -60px; left: calc(max(16px, env(safe-area-inset-left)) + 84px); top: calc(100dvh - 224px); border-radius: 50%; border: 1px solid #ffffff73; background: #0f1a221f; pointer-events: none; opacity: 0; transition: opacity .2s; display: none; } body.touch.playing #stick { display: block; } body.touch.playing #stick.new { opacity: .55; } body.touch.playing #stick.on { opacity: .9; } #stick.run { border: 1.5px solid #fff; } @media (max-height: 480px) { #stick { top: calc(100dvh - 150px); } }
#stick i { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; border-radius: 50%; background: #ffffffd9; box-shadow: 0 4px 16px #0004; transform: translate(-50%, -50%); } #stick:not(.on) i { background: #ffffff4d; } #stick[hidden] { display: none !important; }`;

export class Thumbs {
  constructor(G) {
    this.G = G; const I = (this.I = G.input), st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const el = (this.el = document.createElement('div')); el.id = 'thumbs';
    el.innerHTML = `<div class="say"><button type="button" class="or" data-k="e" hidden></button><button type="button" class="what" data-k="a" hidden></button></div>${['a', 'b', 'c', 'd', 'e'].map((k) => `<button type="button" data-k="${k}"></button>`).join('')}`;
    document.querySelector('#stick').classList.add('new'); document.body.append(el); this.b = {}; for (const e of el.querySelectorAll(':scope > button')) this.b[e.dataset.k] = e; this.what = el.querySelector('.what'); this.or = el.querySelector('.or'); this.fight = null; this.down = new Map();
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
    if (F !== this.fight) { this.letGo(); this.fight = F; this.el.classList.toggle('fight', F); const m = F ? 'fight' : 'city'; for (const k in this.b) { this.b[k].innerHTML = `${ic(DRAWN[ICON[m][k]], F && 'bc'.includes(k) ? 26 : SIZE[k])}<b>${NAME[m][k]}</b>`; this.b[k].setAttribute('aria-label', NAME[m][k]); this.b[k]._t = NAME[m][k]; } }
    const word = (k, t) => { const b = this.b[k]; if (b._t !== t) { b._t = t; b.lastElementChild.textContent = t; b.setAttribute('aria-label', t); } }, show = (e, on) => { if (e.hidden === on) e.hidden = !on; }, text = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
    if (F) { show(this.what, false); show(this.or, false); show(this.b.c, true); show(this.b.e, G.fight.foes.filter((f) => f.live).length > 1); for (const k in this.b) this.b[k].classList.remove('dim', 'lit'); return; }
    if (I.touchMove && !this.walked) { this.walked = true; document.querySelector('#stick').classList.remove('new'); } // it is only drawn until it has been found
    const p = G.prompt, o = p && !G.action.busy ? this._other() : ''; show(this.what, !!p); if (p) text(this.what, p.label); show(this.or, !!o); if (o) text(this.or, o); show(this.b.e, false);
    this.b.a.classList.toggle('dim', !p && !G.action.busy); this.b.a.classList.toggle('lit', !!p);
    const h = document.querySelector('#leapHint'), leap = h && !h.hidden ? h.lastElementChild.textContent.trim() : ''; word('b', leap && leap.length < 18 ? leap : 'Jump'); this.b.b.classList.toggle('lit', !!leap);
    show(this.b.c, !!G.fight?.armed); word('c', G.wheel?.drawn ? 'Put up' : 'Blade');
  }
  _other() { const m = document.querySelector('#promptMore'); return m && !m.hidden ? m.lastElementChild.textContent : ''; }
}
