/**
 * The quick-pick wheel (`G.wheel`). Hold the button, tilt, let go. The plaza runs at a fifth of its pace meanwhile, so there
 * is time to look; a tap leaves the wheel open, to be chosen from with A. Six places that never move, so that a thumb can
 * learn them; what she doesn't have yet leaves its place empty, and what can't be done just now says why.
 *
 * She keeps walking the way she was going until the stick has been let go of once: opening it on the run doesn't pick
 * whatever lies ahead. `rate` is what the clock is multiplied by (game.js).
 */
import { shape } from './device.js';

const CSS = `#wheel { position: fixed; inset: 0; z-index: 8; display: grid; place-items: center; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity .13s, visibility 0s .13s; background: radial-gradient(circle at center, #0b141cb8 0, #0b141c8c min(17rem, 40vw), #0b141c00 min(44rem, 96vw)); color: #fff; }
body.wheeling #fSay, body.wheeling #hActs, body.wheeling #arrows, body.wheeling #stick, body.wheeling #hTop > * { opacity: 0 !important; } body.touch #wheel.on { pointer-events: auto; } #wheel.on { opacity: 1; visibility: visible; transition: opacity .1s; } #wheel .w { position: relative; width: min(34rem, 84dvh, 90vw); aspect-ratio: 1; transform: scale(.94); transition: transform .16s cubic-bezier(.2,.9,.3,1.2); } #wheel.on .w { transform: none; } .calm #wheel .w { transform: none; transition: none; }
#wheel svg.r { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } #wheel g[data-i] { cursor: pointer; } #wheel .p { fill: #0f1a2280; stroke: #ffffff8c; stroke-width: .6; transition: fill .1s; } #wheel .i { fill: none; stroke: #fff; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; } #wheel .i .f { fill: #fff; stroke: none; } #wheel text { font: 500 7px var(--sans); fill: #fff; text-anchor: middle; paint-order: stroke; stroke: #0b141c80; stroke-width: 1.4; stroke-linejoin: round; }
#wheel .none { opacity: .22; } #wheel .none .i, #wheel .none text { display: none; } #wheel .no .i, #wheel .no text { opacity: .5; } #wheel .no .p { stroke: #ffffff4d; } #wheel .sel .p { fill: #fffffff2; stroke: #fff; } #wheel .sel .i { stroke: #14202a; } #wheel .sel .i .f { fill: #14202a; } #wheel .sel.no .p { fill: #ffffff8c; } #wheel .sel.none .p { fill: #0f1a2280; }
#wheel .c { position: absolute; inset: 31%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: .5rem; text-shadow: var(--sh); } #wheel .c b { font: 600 var(--h3)/1.05 var(--serif); text-wrap: balance; } #wheel .c span { font: 450 var(--f2)/1.3 var(--sans); opacity: .85; text-wrap: balance; } #wheel .c span:empty { display: none; }
#wheel .h { position: absolute; left: 50%; top: calc(100% + 1.4rem); transform: translateX(-50%); white-space: nowrap; display: flex; gap: .8rem; align-items: center; font: 450 var(--f2)/1.3 var(--sans); text-shadow: var(--sh); opacity: .85; } #wheel .h .gl { height: 2rem; }`;
const SHORT = { whistle: 'Whistle', lend: 'Lend a turn', time: 'An hour', sit: 'Sit', marker: 'Mark', blade: 'Blade' };

/* Icons, in a box of 40 round 0,0. */
const ICON = {
  whistle: '<path d="M-15-5H8M-15-5V3H-4"/><circle cx="4" cy="5" r="10"/><circle class="f" cx="4" cy="5" r="3"/><path d="M-10-11l-3-4M-3-12v-5M4-11l3-4"/>',
  lend: '<circle cx="-6" cy="-8" r="6"/><circle cx="6" cy="-8" r="6"/><path d="M0-8V16M0 8h6M0 15h6"/>',
  time: '<circle r="15"/><path d="M0-9V0l6.500 4"/><circle class="f" r="1.800"/>',
  sit: '<path d="M-14 1H14M-11 1V15M11 1V15M-11 8H11M-14-3a14 4 0 0 1 28 0"/>',
  marker: '<path d="M0 16C-6 7-11 2-11-5a11 11 0 0 1 22 0C11 2 6 7 0 16z"/><circle class="f" cy="-5" r="3.600"/>',
  blade: '<path d="M-14 14L9-9M-10.500 14.500l-4-4M6-12l6-3-3 6M2-8l6 6"/><circle cx="-14.500" cy="14.500" r="1.500"/>',
};
/** Clockwise from the top. known: does she have such a thing at all? why: null, or what stands in the way. */
const near = (G, what, r) => { let b = null, bd = r; for (const o of what) { const p = o.approach || o.pos, d = Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z); if (d < bd && Math.abs((p.y || 0) - G.player.pos.y) < 1.2) { bd = d; b = o; } } return b; };
const down = (G) => near(G, G.citizens.filter((c) => c.awake && c.state === 'rundown'), 2.6);
const seat = (G) => near(G, G.world.stations.filter((s) => s.kind === 'seat' && !s.occupant && !(s.group === 'stool' && G.player.rationed)), 2.4);
const FIGHT = 'Not with somebody swinging at you.', up = (G) => (G.player.move.high ? 'Not up here.' : null), sat = (G) => (G.player.state === 'seated' ? 'Get up first.' : null);
export const ITEMS = [
  { id: 'whistle', name: () => 'Whistle', known: (G) => G.courier.gains.has('whistle'), why: (G) => sat(G) || (G.room ? 'Not indoors.' : G.courier.round.cool > 0 ? 'Get your breath back.' : null), go: (G) => G.courier.round.whistle() },
  { id: 'lend', name: (G) => { const c = down(G); return c ? `A turn for ${c.trust ? c.name.split(' ')[0] : 'them'}` : 'Lend a turn'; }, known: () => true, why: (G) => { const c = down(G); return !c ? 'Nobody beside you has run down.' : G.player.energy < 0.2 ? 'You haven’t a turn to spare.' : G.action.rescue.holds(c) ? G.input.plain('Hold {act}, and wind them.') : sat(G); }, go: (G) => G.lendWind(down(G)) },
  { id: 'time', name: (G) => (G.player.state === 'seated' ? 'Let time pass' : 'Let an hour go'), known: () => true, why: (G) => (G.player.move.owns ? 'Not up here.' : G.action.rescue.cur || G.errands.race || G.action.owner ? 'Somebody’s waiting on you.' : G.hour >= 22 ? 'It’s late. That’s what bed’s for.' : G.day >= 100 && G.hour > 18 ? 'Not tonight.' : G.player.seat?.group === 'stool' ? 'Not on a stool. There’s a queue.' : null),
    go: (G) => { if (G.player.state === 'seated') G.wait.ask(); else { G.wait.start(G.hour + 1); G.toast('You let an hour go. Walk on whenever you like.'); } } },
  { id: 'sit', name: (G) => (G.player.state === 'seated' ? 'Get up' : seat(G)?.group === 'stool' ? 'Wind your spring' : 'Sit down'), known: () => true, why: (G) => (G.player.state === 'seated' ? null : seat(G) ? up(G) : 'Nowhere to sit just here.'), go: (G) => (G.player.state === 'seated' ? G.player.standUp() : G.player.sitOn(seat(G))) },
  { id: 'marker', name: (G) => (G.ui.marker.at ? 'Take up the marker' : 'Mark this spot'), known: (G) => !!G.ui.marker, why: (G) => (G.room && !G.ui.marker.at ? 'It needs to be out of doors.' : null), go: (G) => G.ui.marker.here() },
  { id: 'blade', fight: true, name: (G) => (G.fight.busy ? 'Put it up, and give in' : G.wheel.drawn ? 'Put the blade away' : 'Draw the blade'), known: (G) => G.fight.armed, why: (G) => (G.fight.busy ? (G.fight.o?.can.yield === false ? 'They won’t have it.' : null) : G.wheel.drawn ? null : G.room ? 'Not indoors.' : sat(G) || up(G)), go: (G) => (G.fight.busy ? G.fight._end('yielded') : G.wheel.blade(!G.wheel.drawn)) },
];
const N = ITEMS.length, STEP = (Math.PI * 2) / N;

export class Wheel {
  constructor(G) {
    this.items = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
    this.G = G; this.on = false; this.k = 0; this.sel = -1; this.drawn = false; this.count = 0;
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const el = (this.el = document.createElement('div')); el.id = 'wheel'; el.setAttribute('aria-hidden', 'true');
    const at = (r, a) => `${(100 + Math.sin(a) * r).toFixed(2)} ${(97 - Math.cos(a) * r).toFixed(2)}`;
    el.innerHTML = `<div class="w"><svg class="r" viewBox="0 0 200 200">${ITEMS.map((it, i) => `<g data-i="${i}" transform="translate(${at(74, i * STEP)})"><circle class="p" r="17"/><g class="i" transform="scale(.6)">${ICON[it.id]}</g><text y="26.500">${SHORT[it.id]}</text></g>`).join('')}</svg><div class="c"><b></b><span></span></div><div class="h"></div></div>`;
    document.body.append(el); this.parts = [...el.querySelectorAll('[data-i]')]; this.b = el.querySelector('.c b'); this.s = el.querySelector('.c span'); this.h = el.querySelector('.h');
    addEventListener('pointermove', (e) => { if (!this.on || e.pointerType !== 'mouse') return; this.mx += e.movementX; this.my += e.movementY; const m = Math.hypot(this.mx, this.my); if (m > 90) { this.mx *= 90 / m; this.my *= 90 / m; } });
    // by finger: a tap on the button leaves it open; a tap on a part of it is the choice, and anywhere else closes it
    el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); el.addEventListener('pointerdown', (e) => { if (!this.on || e.pointerType === 'mouse') return; e.preventDefault(); const p = e.target.closest('[data-i]'), i = p ? +p.dataset.i : -1; if (i < 0 || !this.list[i]) { this.close(); return; } this._show(i); if (!this.list[i].why) this.close(true); else this.G.sound.ui?.('back'); });
    this._catch = (kind, what) => this._press(kind, what); this._catch.sticks = true;
  }
  /** 1, or a fifth while it is open. */
  get rate() { return 1 - 0.8 * this.k; }
  get may() { const G = this.G, P = G.player, f = G.fight.busy; return G.started && !G.paused && !G.ended && !G.dialog && !G.fadeTo && !G.ui.notices.holding && !G.input.away && (f ? G.fight.phase === 'on' && G.fight.hands.on && G.fight.assist !== 'story' : !G.action.busy && ['free', 'seated'].includes(P.state)); }
  why(it) { const G = this.G; return G.fight.busy && !it.fight ? FIGHT : it.why(G); }

  open() {
    const G = this.G, I = G.input; this.on = true; this.eat = 0; this.t = 0; this.stay = I.mode === 'touch'; this.sel = -1; this.idle = 0; this.mx = this.my = 0; this.carry = Math.hypot(I.move.x, I.move.y) > 0.3; this.look0 = true; I.catch = this._catch; this.count++;
    this.list = ITEMS.map((it) => (it.known(G) ? { it, name: it.name(G), why: this.why(it) } : null)); this.parts.forEach((p, i) => p.setAttribute('class', this.list[i] ? (this.list[i].why ? 'no' : '') : 'none'));
    G.wait.stop(); this.el.classList.add('on'); document.body.classList.add('wheeling'); this._show(-1); G.sound.ui?.('open');
  }
  close(pick) {
    const G = this.G, L = pick ? this.list[this.sel] : null; this.on = false; this.el.classList.remove('on'); document.body.classList.remove('wheeling'); if (G.input.catch === this._catch) G.input.catch = null;
    if (L) this.eat = 0.7; // the stick that chose is still over there: that isn't walking off
    if (!L) return; if (L.why) { G.sound.ui?.('back'); return; } G.sound.ui?.('select'); L.it.go(G);
  }
  /** Every press while it is open is the wheel's, except the ones that open something bigger. */
  _press(kind, what) {
    const I = this.G.input, a = kind === 'pad' ? I.bindings.action(what) : I.bindings.key(what, I.where() === 'fight'); if (a === 'satchel' || a === 'map') { this.close(); return false; }
    if (kind === 'pad') { if (what === 1 && a !== 'wheel') this.close(); else if (this.stay && (what === 0 || a === 'wheel')) this.close(true); }
    else if (what === 'Escape') this.close(); else if (this.stay && (['Enter', 'NumpadEnter', 'Space', 'KeyE', 'Mouse0'].includes(what) || a === 'wheel')) this.close(true); else if (/^Digit[1-6]$/.test(what)) { this._show(+what[5] - 1); this.close(true); }
    return true;
  }
  _show(i) {
    if (this.sel === i && this.t) return; this.sel = i; const L = this.list[i]; this.parts.forEach((p, k) => p.classList.toggle('sel', k === i));
    this.b.textContent = L ? L.name : i < 0 ? '' : 'Nothing here yet'; this.s.textContent = L ? L.why || '' : i < 0 ? (this.G.input.mode === 'touch' ? 'Tap one' : 'Tilt') : ''; if (i >= 0) this.G.sound.ui?.('move');
  }

  /** Once a frame, straight after the hands have been read and before anybody else looks at them. dt is real time. */
  update(dt, I) {
    const G = this.G; if (this.on && !this.may) this.close(); if (!this.on && I.hit('wheel')) { if (this.may) this.open(); }
    this.k += ((this.on ? 1 : 0) - this.k) * Math.min(1, dt * (this.on ? 16 : 11)); if (this.k < 0.01) this.k = 0; this._blade(); if (this.eat > 0) { this.eat = Math.hypot(I.move.x, I.move.y) < 0.3 ? 0 : this.eat - dt; if (this.eat > 0) { I.move.x = I.move.y = 0; I.run = false; } } if (!this.on) return;
    const held = I.held('wheel'); this.t += dt; let x = 0, y = 0; const m = Math.hypot(I.move.x, I.move.y);
    if (I.mode === 'touch') { I.move.x = I.move.y = 0; I.run = false; } else if (this.carry) { if (m < 0.3) this.carry = false; } else { x = I.move.x; y = I.move.y; I.move.x = I.move.y = 0; I.run = false; }
    const s = I.mode === 'pad' ? I.state : null;
    if (s) { // the other stick and the d-pad will do as well
      const D = I.bindings.dev, k = D.swap ? 0 : 2, [ax, ay] = shape(s.axes[k], s.axes[k + 1], D.swap ? D.left : D.right), w = I.bindings.button('wheel'); if (Math.hypot(ax, ay) > 0.4) { if (!this.look0) { x = ax; y = -ay; } } else this.look0 = false;
      const d = (i) => (i !== w && s.down[i] ? 1 : 0), dx = d(15) - d(14), dy = d(12) - d(13); if (dx || dy) { x = dx; y = dy; }
    } else if (Math.hypot(this.mx, this.my) > 26) { x = this.mx / 90; y = -this.my / 90; }
    I.look.x = I.look.y = I.zoom = 0;
    const v = Math.hypot(x, y); if (v > (this.sel < 0 ? 0.5 : 0.36)) { this.idle = 0; let i = Math.round(Math.atan2(x, y) / STEP); i = (i + N) % N; if (this.sel >= 0 && i !== this.sel) { let off = Math.atan2(x, y) - this.sel * STEP; off = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))); if (off < STEP * 0.58) i = this.sel; } this._show(i); }
    else if (this.sel >= 0 && !this.stay && (this.idle += dt) > 0.22) this._show(-1); // a thumb lets go of the stick a moment before the button
    if (!held && !this.stay) { if (this.t < 0.25 && this.sel < 0) this.stay = true; else { this.close(this.sel >= 0); return; } }
    const h = I.mode === 'touch' ? 'Tap outside it to close' : this.stay ? '{confirm} choose {back} close' : '{wheel} let go to choose'; if (this._h !== h) { this._h = h; this.h.innerHTML = I.say(h.replace(/\} (\w[^{]*)/g, '} <span>$1</span>')); }
  }

  /** The key-blade in her hand, out of a fight. It goes back by itself the moment there's anything else to do with the hand. */
  blade(on) { const F = this.G.fight, g = F.ilse.grip; if (on === this.drawn || F.busy) return; this.drawn = on; g.put(on ? 'hand' : 'back'); F.sfx(on ? 'fParry' : 'latch', { gain: on ? 0.16 : 0.25, rate: on ? 1.5 : 1 }); this.G.rumble(0.1, on ? 0.5 : 0.25, 110); if (on && !this.said) { this.said = true; this.G.toast('People give you a little more room.'); } }
  _blade() { const G = this.G, P = G.player; if (!this.drawn) return; if (G.fight.busy) { this.drawn = false; return; } if (!G.fight.armed || !G.started || G.dialog || G.room || P.state !== 'free' || P.move.owns || G.fadeTo) this.blade(false); }
}
