/**
 * The sorting table by the door of her room, and what is on it: the real table, looked down on, with the morning's post lying where
 * it was put. A touch sends a thing across into the bag, another brings it back; it can be carried there under a finger as well, and
 * the ones in the bag moved about into the order she means to walk them. What she had hold of last is told about in the middle.
 *
 * A puts a thing in the bag or takes it out · LB / RB move it earlier or later · X takes it to the bench ·
 * Y gives it to Tamsin · B shoulders the bag. The crate of dead letters is the same table turned round.
 */
import * as THREE from 'three';
import { drawPost, lookOf } from './paper.js';
import { SACK, EMPTY, POST } from './words.js';
import { DEAD } from './dead.js';
import { Mend } from './mend.js';
import { KEY_OF } from '../cast.js';
import { describe, parseActivity } from '../schedule.js';
import { navigate, setFocus, follow } from '../ui/nav.js';
import { ic, KEY } from '../ui/kit.js';
import { skin } from '../ui/skin.js';
import { oclock } from '../ui/rows.js';
import { calm } from '../ui/prefs.js';
import { clock as hhmm } from '../wait.js';
import { clock, the, COOL } from './round.js';

const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)], cap = (t) => t[0].toUpperCase() + t.slice(1), plain = (t) => t.replace(/<[^>]*>/g, '');
const PACE = 52; // metres of plaza to a game hour, stopping at doors: what she can really do, taking the walking with the running
skin(`
#desk { position: fixed; inset: 0; z-index: 5; color: #fff; font: 450 var(--f4)/1.4 var(--sans); display: flex; flex-direction: column; padding: max(5.2rem, calc(env(safe-area-inset-top) + 4.4rem)) 0 max(1.6rem, env(safe-area-inset-bottom)); background: linear-gradient(#0b141c99 0, #0b141c26 22%, #0b141c1f 44%, #0b141cd9 70%, #0b141cf0 100%); animation: fade .24s; } #desk[hidden] { display: none; } #desk.busy > :not(#mend) { visibility: hidden; }
#desk .bk { position: absolute; left: calc(1.6rem + env(safe-area-inset-left)); top: max(.6rem, env(safe-area-inset-top)); height: 4.4rem; padding: 0 1.4rem 0 .6rem; display: flex; align-items: center; gap: .3rem; font: 500 var(--f2)/1 var(--sans); opacity: .85; text-shadow: var(--sh); } #desk .bk .gl { height: 2.1rem; margin-right: .4rem; }
#desk header { padding: 0 2.8rem; flex: none; } #desk h1 { margin: 0; font: 600 3.8rem/1 var(--serif); letter-spacing: -.01em; text-shadow: var(--sh); } #desk header .aside { margin-top: .8rem; text-shadow: var(--sh); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; } #desk header .aside i { opacity: .8; }
#desk .T { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: repeat(var(--n, 2), minmax(0, 1fr)); align-content: center; justify-items: center; gap: 1.2rem .6rem; padding: 1rem 1.6rem; } #desk .it { position: relative; touch-action: none; display: flex; flex-direction: column; align-items: center; width: 100%; text-align: center; } #desk .it canvas { display: block; pointer-events: none; transition: transform .18s var(--ease), filter .18s; filter: drop-shadow(0 .4rem .6rem #0008); } #desk .T canvas { width: 100%; height: var(--ph, 10rem); transform: rotate(var(--r, 0deg)); }
#desk .it b { display: block; max-width: 100%; font: 600 1.3rem/1.2 var(--sans); text-shadow: 0 1px 3px #000c, 0 0 1rem #000a; text-wrap: balance; } #desk .it small { display: block; margin-top: .1rem; font: 450 1.15rem/1.3 var(--sans); opacity: .85; text-shadow: 0 1px 3px #000c; } #desk .it small.care { color: var(--care); opacity: 1; } #desk .it .ky { display: none; } body:not(.touch) #desk .it.padfocus canvas { transform: translateY(-.5rem) scale(1.07); filter: drop-shadow(0 1rem 1.2rem #000a); } body:not(.touch) #desk .it.padfocus .ky { display: block; position: absolute; left: 50%; top: -2.2rem; margin-left: -2rem; z-index: 1; } #desk .it.sel canvas { filter: drop-shadow(0 .4rem .6rem #0008) brightness(1.06); } #desk .it.up { z-index: 9; } #desk .it.up canvas { transform: scale(1.1); filter: drop-shadow(0 1.4rem 1.6rem #000a); transition: none; } #desk .none { grid-column: 1 / -1; font: italic 500 var(--f5)/1.4 var(--serif); text-shadow: var(--sh); max-width: 28rem; text-align: center; }
#desk .C { flex: 0 1 auto; min-height: 9rem; margin: 0 1.4rem; border-radius: 2.4rem; padding: 1.4rem 1.8rem 1.5rem; max-height: 23rem; overflow-y: auto; scrollbar-width: none; } #desk .C:empty { display: none; } #desk .C::-webkit-scrollbar { display: none; } #desk .C h3 { margin: 0; font: 600 var(--h3)/1.1 var(--serif); } #desk .C p { margin: .4rem 0 0; font-size: 1.3rem; line-height: 1.45; opacity: .92; } #desk .C .hand { font: italic 500 1.5rem/1.35 var(--serif); } #desk .C .rule { padding-top: .6rem; font-size: 1.25rem; line-height: 1.4; } #desk .C .acts { margin-top: 1rem; } #desk .C .map { display: none; }
#desk .B { flex: none; padding: 1.4rem 0 0; } #desk .B .lab { display: flex; align-items: center; gap: .45rem; padding: 0 2.8rem; font: 500 var(--f2)/1.4 var(--sans); } #desk .lab b { margin-right: .8rem; font: italic 500 1.7rem/1.2 var(--serif); } #desk .lab i { flex: none; width: 3px; height: 1.3rem; border-radius: 2px; background: #fff; opacity: .3; } #desk .lab i.on { opacity: 1; } #desk .lab span { margin-left: auto; opacity: .8; }
#desk .B .l { display: flex; gap: .4rem; padding: .8rem 1.8rem .6rem; min-height: 9rem; } #desk .B .it { flex: 1 1 0; min-width: 0; max-width: 9rem; } #desk .B canvas { width: 100%; height: 5.4rem; } #desk .B .it b { font-size: 1.1rem; font-weight: 550; } #desk .B .it small { font-size: 1.05rem; } #desk .B .none { margin: 1.4rem 1rem; text-align: left; } #desk .B.over { background: radial-gradient(ellipse at 50% 60%, #ffffff30, #ffffff00 70%); }
#desk .F { flex: none; display: flex; align-items: center; gap: 1.8rem; padding: .8rem 2.8rem 0; min-height: 4.8rem; font: 500 var(--f2)/1.2 var(--sans); } #desk .F span { display: inline-flex; align-items: center; gap: .6rem; } #desk .F .gl { height: 2.1rem; } #desk .F .go { margin-left: auto; } body.touch #desk .F span { display: none; } @media (orientation: portrait) { #desk .F span { display: none; } } body.touch #desk .F .go { flex: 1; justify-content: center; min-height: 4.6rem; border-radius: 2.4rem; font-size: 1.45rem; }
#desk.tight .also, #desk.tight .B small, #desk.tight header .aside { display: none !important; } #desk.tight .C { max-height: 26dvh; } #desk.tight .T canvas { height: min(var(--ph), 15dvh); } #desk.tight .B .l { min-height: 0; } #desk.tight .B .it b { font-size: 1rem; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; } #desk.tight .lab span { display: none; } #desk.tight h1 { font-size: 3rem; } #desk.dead header .aside { -webkit-line-clamp: 7; font-size: 1.55rem; } #desk.dead .T { display: block; flex: 0 1 auto; padding: 1.4rem 2.8rem 0; } #desk.dead .T canvas.pic { display: block; width: 100%; height: 22rem; } #desk.dead .C { flex: 1 1 auto; max-height: none; background: none; border: 0; -webkit-backdrop-filter: none; backdrop-filter: none; margin: 0; padding: .6rem 2.8rem 1rem; -webkit-mask-image: linear-gradient(#000 calc(100% - 3rem), transparent); mask-image: linear-gradient(#000 calc(100% - 3rem), transparent); } #desk.dead .B .it.sel b { font-weight: 650; } #desk.dead .B .it.sel::after { content: ''; width: 1.6rem; height: 2px; margin-top: .5rem; border-radius: 2px; background: var(--you); } #desk.dead .B .l { overflow-x: auto; scrollbar-width: none; } #desk.dead .B .it { flex: 0 0 8.4rem; touch-action: pan-x; }
@media (min-aspect-ratio: 1.2) {
  #desk { --px: max(6vw, 4rem, env(safe-area-inset-left)); display: grid; grid-template: "h t b" auto "c t b" minmax(0, 1fr) "f f f" auto / 30rem minmax(0, 1fr) minmax(24rem, 30rem); gap: 0 3.4rem; padding: 7rem var(--px) max(2rem, env(safe-area-inset-bottom)); background: linear-gradient(90deg, #0b141cd9 0, #0b141c8c 30%, #0b141c1a 48%, #0b141c1a 56%, #0b141cb8 78%, #0b141ce0 100%), linear-gradient(#0b141c40, #0b141c00 30%, #0b141c00 70%, #0b141ca0); } #desk .bk { left: calc(var(--px) - .7rem); top: max(2rem, env(safe-area-inset-top)); }
  #desk header { grid-area: h; padding: 0; } #desk .T { grid-area: t; padding: 0; gap: 2.4rem 1.6rem; } #desk .C { grid-area: c; margin: 2.4rem 0 0 -.6rem; align-self: start; max-height: 100%; background: none; border: 0; border-radius: 0; -webkit-backdrop-filter: none; backdrop-filter: none; padding: 0 0 2rem .6rem; } #desk .B { grid-area: b; padding: 0; min-height: 0; display: flex; flex-direction: column; } #desk .B .lab { padding: 0; flex-wrap: wrap; } #desk .B .l { flex-direction: column; gap: .6rem; padding: 1.4rem 0; min-height: 0; overflow-y: auto; scrollbar-width: none; } #desk .B .it { flex: 0 1 auto; max-width: none; display: grid; grid-template-columns: 7.4rem 1fr auto; gap: 0 1.2rem; align-items: center; text-align: left; } #desk .B .it canvas { grid-row: 1 / 3; height: 4.8rem; } #desk .B .it b { grid-column: 2; grid-row: 1; align-self: end; font-size: 1.35rem; } #desk .B .it b:last-child { grid-row: 1 / 3; align-self: center; } #desk .B .it small { grid-column: 2; grid-row: 2; align-self: start; font-size: 1.15rem; } #desk.dead .B .it.sel::after { grid-column: 3; grid-row: 1 / 3; margin: 0; } body:not(.touch) #desk .B .it.padfocus canvas { transform: scale(1.12); } body:not(.touch) #desk .B .it.padfocus .ky { left: -4.6rem; top: 50%; margin: -.8rem 0 0; } #desk .B .none { margin: 1rem 0; }
  #desk .F { grid-area: f; padding: 1rem 0 0; } #desk .C .map { display: block; width: 100%; height: 17rem; margin-top: 1.4rem; } #desk .C .hand { font-size: 1.6rem; }
  #desk.dead { grid-template: "h t b" auto "c t b" minmax(0, 1fr) "f f f" auto / 40rem minmax(0, 1fr) minmax(22rem, 28rem); } #desk.dead .T { display: grid; align-content: center; padding: 0; } #desk.dead .T canvas.pic { height: min(34rem, 44vh); } #desk.dead .C { padding: 0 0 3rem .6rem; margin: 1.6rem 0 0 -.6rem; } #desk.dead .B .it { flex: 0 0 auto; }
}
@media (max-height: 520px) and (min-aspect-ratio: 1.2) { #desk { padding-top: 4.2rem; padding-bottom: max(.6rem, env(safe-area-inset-bottom)); grid-template-columns: 25rem minmax(0, 1fr) 22rem; gap: 0 2rem; } #desk .bk { top: 0; } #desk h1 { font-size: 2.6rem; } #desk header .aside { font-size: 1.4rem; margin-top: .3rem; -webkit-line-clamp: 2; } #desk .C { margin-top: 1rem; } #desk .C .map { display: none; } #desk .T { gap: .6rem; } #desk .T .it canvas { height: 7rem; } #desk .T .it b { font-size: 1.2rem; } #desk .B .it { grid-template-columns: 5.4rem 1fr auto; } #desk .B .it canvas { height: 3.5rem; } #desk .B .l { gap: .3rem; padding: .6rem 0; } #desk .F { padding-top: .2rem; min-height: 4.4rem; } body.touch #desk .F .go { flex: 0 1 26rem; min-height: 4.4rem; } #desk.dead { grid-template-columns: 30rem minmax(0, 1fr) 17rem; gap: 0 1.6rem; } #desk.dead .T canvas.pic { height: 16rem; } #desk.dead header .aside { -webkit-line-clamp: 3; font-size: 1.35rem; } }
`);

export class Table {
  constructor(game, courier) {
    this.G = game; this.J = courier; this.mode = 'post'; this.sel = null; this.mend = new Mend(game);
    const el = this.el = document.createElement('div'); el.id = 'desk'; el.hidden = true; document.querySelector('#dialog').after(el); follow(el);
    el.addEventListener('click', (e) => { const a = e.target.closest('[data-act]'); if (a) { this.act(a.dataset.act); return; } const b = e.target.closest('[data-id]'); if (b && !this.carried) this._press(b); this.carried = false; });
    el.addEventListener('focusin', (e) => { const b = e.target.closest('[data-id]'); if (b && b.dataset.id !== this.sel && this.G.input.mode !== 'touch') { this.sel = b.dataset.id; this._card(); } }); this._hands(el); addEventListener('resize', () => { clearTimeout(this._rs); this._rs = setTimeout(() => { if (this.open && !this.mend.run) { this.draw(); this.G.ui.stage.show(this._shot()); } }, 140); });
  }
  /** Things can be carried across: a finger, or the mouse, lifts one and puts it down in the bag, on the table, or between two others. */
  _hands(el) {
    let d = null; const zone = (x, y) => { const b = $('.B', el)?.getBoundingClientRect(); return b && y > b.top - 24 && x > b.left - 24 ? 'bag' : 'table'; };
    el.addEventListener('pointerdown', (e) => { const b = e.target.closest('.it'); if (!b || this.mode === 'dead' || b.dataset.id === 'crate' || e.button) return; d = { b, x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; });
    el.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.on) { if (Math.hypot(dx, dy) < 9) return; d.on = true; d.b.classList.add('up'); d.b.setPointerCapture?.(d.id); this.G.sound.fx?.('paper', { gain: 0.18 }); } d.b.style.transform = `translate(${dx}px, ${dy}px)`; $('.B', el).classList.toggle('over', zone(e.clientX, e.clientY) === 'bag'); });
    const drop = (e) => {
      if (!d || e.pointerId !== d.id) return; const was = d; d = null; if (!was.on) return; this.carried = true; setTimeout(() => (this.carried = false), 60); $('.B', el)?.classList.remove('over'); const J = this.J, j = J.jobs.find((x) => x.id === was.b.dataset.id), to = e.type === 'pointerup' ? zone(e.clientX, e.clientY) : null, from = was.b.querySelector('canvas').getBoundingClientRect(); this.from = { [was.b.dataset.id]: from }; if (!j || !to) { this.draw(); return; }
      if (to === 'table') { if (j.state === 'carrying') { J.unpack(j); this.G.sound.fx?.('paper', { gain: 0.2 }); } } else { if (j.state === 'table' && !this._pack(j)) { this.draw(); this.say = null; return; } const l = $$('.B .it', el).filter((q) => q !== was.b), wide = innerWidth > innerHeight, at = l.filter((q) => { const r = q.getBoundingClientRect(); return wide ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2; }).length, bag = J.carrying().filter((x) => x !== j); bag.splice(at, 0, j); bag.forEach((x, n) => (x.ord = n + 1)); } this.sel = j.id; this.draw();
    }; el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  }
  _pack(j) { const J = this.J; if (J.accept(j)) { this.G.sound.fx?.('satchel', { gain: 0.35 }); return true; } this.say = `No room for ${the(j.item)}. It takes ${this.places(J.size(j))}, and there’s ${J.cap - J.used ? `only ${this.places(J.cap - J.used)}` : 'nothing'} left.`; this.G.sound.ui?.('back'); return false; }
  /** The table from over her shoulder, with the drawn post put away; what's on it is ours to draw. */
  _shot() {
    const G = this.G, R = G.rooms.home, o = R.space.o, V = (x, y, z) => new THREE.Vector3(o.x + x, y, o.z + z), tall = innerHeight > innerWidth, dead = this.mode === 'dead', away = () => { const ids = (R.parts.key || '').split(',').filter((k) => !/^p[lp]\d|^pw$/.test(k)); R.parts.show(ids); return () => { R.parts.key = null; R.refresh(); }; };
    return dead ? { key: 'crate', pos: V(-0.5, 1.5, -1.5), at: V(-0.55, 0.35, -2.3), fov: tall ? 46 : 34, room: R, her: false, blur: 2.5, prepare: away } : { key: 'desk', pos: V(-0.36, tall ? 1.95 : 1.8, tall ? -2.12 : -2.2), at: V(-0.36, 0.8, tall ? -2.36 : -2.47), fov: tall ? 50 : 34, room: R, her: false, blur: 1.4, prepare: away };
  }
  get open() { return !this.el.hidden; }

  /* ------------------------------------------------------------ in the room */

  interactables(offer, score) {
    const G = this.G, J = this.J, at = G.rooms.home.deskAt, n = J.table().length, D = J.dead; if (!at) return;
    const s = score(at, 1.55);
    if (n || J.carrying().length || G.day < 2) offer(s + (n ? 0.42 : 0.1), { label: n ? `Sort the post (${n})` : 'Look over the sorting table', act: () => this.show('post') });
    else offer(s + 0.05, { label: 'Look over the sorting table', act: () => (J.gains.S.whistle || D.S.opened ? this.show('post') : G.toast(EMPTY[G.day % EMPTY.length])) });
    if (G.day >= 6 && (!D.S.opened || D.left.length)) offer(s + (D.S.opened ? 0.2 : 0.5), { label: D.S.opened ? `Look through the dead letters (${D.left.length})` : 'Open the crate from the Hall of Records', act: () => this.show('dead') });
  }

  /* ------------------------------------------------------------ the screen */

  show(mode) {
    const G = this.G; this.mode = mode; this.sel = null; this.el.hidden = false; this.el.className = mode === 'dead' ? 'dead' : ''; G.ui.stage.open('desk'); G.ui.stage.show(this._shot());
    G.dialog = { panel: true, screen: this, opts: [] }; G.player.state = 'chat'; this.started = G.hour; if (mode === 'dead' && !this.J.dead.S.opened) this.J.dead.S.opened = G.day;
    this.J.told.table ||= G.day; G.sound.ui?.('page'); this.draw();
  }
  closed() { this.el.hidden = true; this.mend.cancel(); this.G.ui.stage.close('desk'); }
  leave() { const G = this.G, J = this.J; if (this.mode === 'dead') { this.show('post'); return; } if (J.carrying().length) { J.told.packed = G.day; for (const j of J.carrying()) if (j.hot && j.day === G.day && !j.left) { j.left = true; j.hotTo = G.hour + COOL; } } G.closeDialog(); G.sound.fx?.('satchel', { gain: 0.4 }); G.save(); }
  input(I) {
    if (this.mend.run) { this.mend.input(I); return; }
    const p = I.pressed; if (I.scroll) $('.C', this.el).scrollTop += I.scroll;
    if (p.has('cancel')) { p.delete('cancel'); this.leave(); return; }
    if (p.has('tabL')) this.act('earlier'); if (p.has('tabR')) this.act('later'); if (p.has('alt1')) this.act('bench'); if (p.has('alt2')) this.act('send');
    p.delete('journal'); p.delete('map'); const at = navigate(this.el, I, (k) => this.G.sound.ui?.(k)); if (this.open && at?.isConnected && at.dataset.id && at.dataset.id !== this.sel) { this.sel = at.dataset.id; this._card(); }
  }
  update(dt) { this.mend.update(dt); }
  _press(b) {
    const J = this.J, touch = this.G.input.mode === 'touch', id = b.dataset.id;
    if (this.mode === 'dead') { if (touch && this.sel !== id) { this.sel = id; this.draw(); this.G.sound.ui?.('move'); return; } this.take(); return; }
    if (id === 'crate') { this.show('dead'); return; }
    const j = J.jobs.find((x) => x.id === id); if (!j) return; const list = b.parentElement, i = [...list.children].indexOf(b);
    if (j.state === 'table') { if (!this._pack(j)) { this.sel = j.id; this.draw(); this.say = null; return; } } else { J.unpack(j); this.G.sound.fx?.('paper', { gain: 0.2 }); }
    // with buttons, on to the next thing in the same pile, so that A, A, A packs the bag; a finger keeps hold of what it touched
    const nx = list.children[i + 1] || list.children[i - 1]; this.sel = touch ? j.id : nx?.dataset?.id || j.id; this.draw();
  }
  /** A dead letter into her coat, or back in the crate. */
  take() { const D = this.J.dead, d = D.known.find((x) => x.id === this.sel); if (!d) return; if (d.last) { this._openLast(); return; } D.take(d.id); this.G.sound.fx?.('satchel', { gain: 0.3 }); if (this.open) this.draw(); }
  places(n) { return n === 1 ? 'one place' : `${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n]} places`; }
  act(what) {
    const J = this.J, G = this.G, j = J.jobs.find((x) => x.id === this.sel);
    if (what === 'go') return this.leave(); if (what === 'crate') return this.show('dead'); if (what === 'take') return this.take();
    if (!j || this.mode === 'dead') return;
    if (what === 'earlier' || what === 'later') { const bag = J.carrying(), i = bag.indexOf(j), k = i + (what === 'later' ? 1 : -1); if (i < 0 || !bag[k]) return; [bag[i], bag[k]] = [bag[k], bag[i]]; bag.forEach((x, n) => (x.ord = n + 1)); G.sound.ui?.('move'); this.draw(); }
    if (what === 'bench' && this.wants(j)) { const was = j.stopped ? 'stopped' : 'cracked'; this.el.classList.add('busy'); this.mend.start(j, was, (score) => { this.el.classList.remove('busy'); if (score !== null) { j.mended = true; j.crack = 0; j.joined = score; G.hour = Math.min(23, G.hour + 0.35); G.save(); } G.ui.stage.show(this._shot()); this.draw(); }); G.ui.stage.show({ ...this._shot(), key: 'bench', blur: 4 }); }
    if (what === 'send') { if (J.canSend(j)) { J.send(j); G.sound.ui?.('select'); this.say = `Tamsin has ${the(j.item)} under one arm and is already on the stairs.`; this.sel = null; } else if (J.gains.has('tamsin')) this.say = J.out ? 'Tamsin’s already out with something.' : 'Not that one. That one’s yours.'; else return; this.draw(); this.say = null; }
  }
  wants(j) { return (j.stopped && !j.mended) || j.crack >= 1; }
  _openLast() { const d = this.J.dead.known.find((x) => x.last); this.G.closeDialog(); this.J.dead.open(d); }

  /* ------------------------------------------------------------ where people will be */

  /** Where somebody is expected at an hour: { pos, text }. */
  at(c, h) {
    const G = this.G, W = G.world, a = parseActivity(c.stopped ? 'home' : c.wantAt(h)), mean = (g) => { const l = W.stations.filter((s) => s.group === g); if (!l.length) return c.awake ? c.pos : W.heart.pos; const p = l[0].pos.clone().multiplyScalar(0); l.forEach((s) => p.add(s.pos)); return p.multiplyScalar(1 / l.length); }, b = (n) => W.buildings.find((x) => x.name === n).door.outside;
    if (c.stopped) return { pos: this.J.restingPlace(c).mark, text: 'has stopped' };
    if (c.low && a.kind !== 'ritual' && a.kind !== 'ward') { const g = a.group && W.gatherings.find((x) => x.id === a.group); return a.kind === 'home' && c.home ? { pos: c.home.door.outside, text: 'at home', home: true } : { pos: g ? g.center : a.group ? mean(a.group) : c.awake ? c.pos : (c.home?.door.outside || W.heart.pos), text: `${describe(a)}, over the canal` }; }
    switch (a.kind) {
      case 'home': return c.home ? { pos: c.home.door.outside, text: 'at home', home: true } : { pos: this.J.things.tin, text: 'by the crates' };
      case 'recharge': return { pos: W.heart.pos.clone().set(-3.5, 0, 3.5), text: 'at the stools' };
      case 'seat': return a.group === 'crate' ? { pos: this.J.things.tin, text: 'on the crates' } : a.group === 'mendseat' ? { pos: b('The Mender'), text: 'at the Mender’s' } : { pos: c.act?.key === a.key && c.awake ? c.pos : W.heart.pos.clone().set(0, 0, 8), text: 'on a bench' };
      case 'stand': return a.group === 'mendbench' ? { pos: b('The Mender'), text: 'at the Mender’s' } : { pos: mean(a.group), text: { workbench: 'at the workbench', repair: 'at the repair pit', stall: 'at the stalls', post: 'at the Watch House', lectern: 'at the lectern' }[a.group] || 'at work' };
      case 'social': return a.group === 'tavern' ? { pos: b('The Slack Spring'), text: 'at The Slack Spring' } : a.group === 'market' ? { pos: mean('stall'), text: 'round the stalls' } : { pos: W.heart.pos.clone().set(0, 0, 9), text: 'talking, on the plaza' };
      case 'ward': return { pos: b('The Mender'), text: 'in a cot at the Mender’s' };
      case 'spot': { const s = G.campaign.spot(a.clip ? `${a.group}:${a.clip}` : a.group); const p = G.rooms.of(s.pos) ? G.rooms.of(s.pos).space.outside : s.pos; return { pos: p, text: 'waiting for you' }; }
      case 'ritual': return { pos: W.heart.pos.clone().set(0, 0, 6), text: 'at the winding' };
      case 'patrol': return { pos: c.awake ? c.pos : W.heart.pos.clone().set(0, 0, -9), text: 'on the round' };
      default: return { pos: c.awake ? c.pos : W.heart.pos.clone().set(6, 0, 8), text: 'out and about' };
    }
  }
  /** “at home till 7, then at the stools, then …” */
  day(c) {
    const h0 = Math.max(6, this.G.hour), out = []; if (c.stopped) return 'They’ve stopped.';
    for (let h = h0; h < 19 && out.length < 4; h += 0.25) { const t = this.at(c, h).text; if (!out.length || out[out.length - 1][1] !== t) out.push([h, t]); }
    const say = (h) => { const q = Math.round(h * 2) / 2; return q % 1 ? `half past ${clock(q - 0.5)}` : clock(q); };
    return out.slice(0, 3).map(([h, t], i) => (i ? `from ${say(h)} ${t}` : t)).join(', ').replace(/^./, (m) => m.toUpperCase()) + '.';
  }
  /** The round as planned: [{ j, pos, h }], reckoning on her pace. */
  plan() {
    const G = this.G, J = this.J, bag = J.carrying().filter((j) => !j.anon), slow = bag.some((j) => j.size >= 4) ? 0.72 : bag.some((j) => j.glass) ? 0.8 : 1; let p = G.home.door.outside, h = Math.max(6.1, G.hour + 0.1); const out = [];
    for (const j of bag) { const c = J.byId(j.to); let q = J.through(j) || c.stopped ? { pos: J.whereTo(j), text: 'the slot', home: true } : this.at(c, h + 0.3); const d = Math.hypot(q.pos.x - p.x, q.pos.z - p.z) * 1.18; h += d / (PACE * slow) + 0.07; if (!J.through(j)) q = this.at(c, h); out.push({ j, pos: q.pos, h, text: q.text }); p = q.pos; }
    return out;
  }

  /* ------------------------------------------------------------ drawing it */

  draw() {
    const was = this.from || {}; this.from = null; for (const e of $$('.it', this.el)) was[e.dataset.id] ||= $('canvas', e)?.getBoundingClientRect(); if (this.mode === 'dead') return this._drawDead();
    const G = this.G, J = this.J, tab = J.table(), bag = J.carrying(), plan = this.plan(), note = SACK[G.day], D = J.dead, touch = G.input.mode === 'touch', crate = G.day >= 6 && D.left.length, n = tab.length + (crate ? 1 : 0), wide = innerWidth > innerHeight, cols = n > 4 || (wide && n === 3 && innerHeight > 520) ? 3 : n === 1 ? 1 : 2;
    const small = (j, e) => { const c = J.byId(j.to), late = e && ((j.by && e.h > j.by) || (j.hot && e.h > (j.left ? j.hotTo : G.hour + 0.1 + COOL))); return j.anon ? '<small>No name on it</small>' : `<small class="${late ? 'care' : ''}">${c.name.split(' ')[0]}${late ? ', too late' : j.by ? `, by ${oclock(j.by)}` : j.glass ? '. Glass' : j.hot ? '. Hot' : j.size >= 4 ? '. Four places' : j.stopped && !j.mended ? '. Stopped' : e === undefined && j.due === G.day + 1 ? ', by tomorrow' : ''}</small>`; };
    const it = (j, i) => { const e = i === undefined ? undefined : plan.find((x) => x.j === j) || null; return `<button type="button" class="it ${this.sel === j.id ? 'sel' : ''}" data-id="${j.id}" style="--r:${(([...j.id].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 9) - 4) * 1.1}deg" aria-label="${plain(cap(j.item))}${i === undefined ? '' : ', in the bag'}">${KEY}<canvas></canvas><b>${i === undefined ? '' : `${i + 1}. `}${cap(j.item)}</b>${small(j, e)}</button>`; };
    const pins = Array.from({ length: J.cap }, (_, i) => `<i class="${i < J.used ? 'on' : ''}"></i>`).join(''), back = `${bag.length ? 'Shoulder the bag' : 'Leave it for now'}`;
    this.el.style.setProperty('--n', cols); this.el.style.setProperty('--ph', wide ? (n > 6 ? '9rem' : n > 2 ? '13rem' : '16rem') : n > 6 ? '7.4rem' : n > 4 ? '8.6rem' : n > 2 ? '10.4rem' : '14rem');
    this.el.innerHTML = `<button type="button" class="bk" data-act="go" data-skip>${touch ? ic('back', 16) : G.input.glyph('back')}<b style="font-weight:500">${back}</b></button><header><h1>The sorting table</h1><p class="aside">${this.say || (note && tab.length ? note[1] : tab.length ? this._morning() : '')}</p></header>
<section class="T">${tab.map((j) => it(j)).join('')}${crate ? `<button type="button" class="it" data-id="crate" style="--r:2deg" aria-label="The crate of dead letters">${KEY}<canvas></canvas><b>The crate</b><small>${D.inBag ? 'One of them in your coat' : `${D.left.length} dead letters`}</small></button>` : ''}${!tab.length ? `<p class="none">${bag.length ? 'All of it’s in the bag.' : EMPTY[G.day % EMPTY.length]}</p>` : ''}</section>
<section class="C glass"></section>
<section class="B"><div class="lab"><b>In the bag</b>${pins}<span>${plan.length ? `Back by about ${oclock(plan[plan.length - 1].h)}` : ''}</span></div><div class="l">${bag.map((j, i) => it(j, i)).join('') || `<p class="none">${touch ? 'Touch a thing, and it goes in. It won’t all go.' : 'Nothing yet. It won’t all go in, and it needn’t.'}</p>`}</div>${this._also()}</section>
<footer class="F">${this._keys()}<button type="button" class="go pill" data-act="go" data-skip>${touch ? '' : G.input.glyph('back')}${back}</button></footer>`;
    for (const e of $$('.it', this.el)) { const j = J.jobs.find((x) => x.id === e.dataset.id), cv = $('canvas', e); if (j) this.pictureOf(cv, j); else drawPost(cv, D.left[0].look); }
    this.el.classList.toggle('tight', !wide && innerHeight < parseFloat(getComputedStyle(document.documentElement).fontSize) * 78); this._slide(was); this._focus();
  }
  /** Everything goes to its new place from where it was, as if it had been pushed across. */
  _slide(was) { if (calm()) return; for (const e of $$('.it', this.el)) { const a = was[e.dataset.id], c = $('canvas', e), b = a && c.getBoundingClientRect(); if (!a || !b.width || Math.hypot(a.left - b.left, a.top - b.top) < 3) continue; e.style.zIndex = 3; c.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: getComputedStyle(c).transform === 'none' ? 'none' : getComputedStyle(c).transform }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => (e.style.zIndex = ''); } }
  _morning() { const t = this.J.table(), n = t.filter((j) => j.due <= this.G.day).length; return n ? `${n === t.length ? (n === 1 ? 'One thing, wanted today.' : 'All of it wanted today.') : `${n === 1 ? 'One of these is' : 'Some of these are'} wanted today. The rest will keep.`}` : 'None of it’s in a hurry. It never says so.'; }
  /** What else the day is asking for: the crank and the lamps are part of the round. */
  _also() {
    const G = this.G, A = G.action, out = []; if (A.enabled && A.rhythm.open && G.hour < 18) out.push('The public crank wants a pair of hands. You come away from it in step.'); if (A.enabled && A.lamprun.due?.(G.day)) out.push('Rosamund’s short of a runner for the lamps, at half past six.'); if (G.events.isRitualDay(G.day) && G.hour < 12) out.push('Everybody will be at the Heartwell at noon. That’s a good place to find people.');
    return out.length ? `<p class="also dim" style="padding:0 2.8rem">${out[0]}</p>` : '';
  }
  _keys() { const k = (a, t) => `<span>${this.G.input.glyph(a)}${t}</span>`, I = this.G.input; if (I.mode === 'touch') return ''; return this.mode === 'dead' ? k('confirm', 'Take it with you, or put it back') : `${k('confirm', 'In, or out')}${k('tabL', 'Sooner')}${k('tabR', 'Later')}`; }
  _focus() {
    const touch = this.G.input.mode === 'touch', b = (this.sel && $$('.it', this.el).find((e) => e.dataset.id === this.sel)) || (touch && this.mode !== 'dead' ? null : $('.it', this.el)); if (b) { this.sel = b.dataset.id; setFocus(this.el, b); } else { this.sel = null; if (!touch) { const g = $('.go', this.el); g.removeAttribute('data-skip'); setFocus(this.el, g); } } this._card();
  }
  _rules(j) {
    const J = this.J, G = this.G, out = [], IC = { quest: 'ask', deliver: 'parcel', offer: 'post', shut: 'eye', goal: 'map' }, add = (n, t) => out.push(`<div class="rule">${ic(IC[n] || n, 18)}<span>${t}</span></div>`);
    if (j.anon) add('quest', 'There’s no name on it. Work out who it means, and ask them. You know these people.');
    if (j.glass) add('glass', j.crack >= 2 ? 'It’s in pieces. It could be mended at the bench, or delivered as it is, with an apology.' : `${j.crack >= 1 ? 'It’s chipped already. ' : ''}Walk with it. It doesn’t like running, or being bumped into.`);
    if (j.size >= 4) add('heavy', 'It takes four places, you can’t run with it, and it costs you wind. One good trip, and nothing else that’s in a hurry.');
    if (j.hot) add('hot', 'It’s hot now. It won’t be in an hour. First door, for choice.');
    if (j.stopped && !j.mended) add('cog', 'It’s stopped. Put it right at the bench first, or take it as it is.');
    if (j.mended) add('cog', j.stopped ? 'It’s going again. It’s very pleased about it.' : 'You’ve put it back together. The join shows, a bit.');
    if (j.by && !j.turn) add('clock', `Wanted by ${clock(j.by)}.`);
    if (j.quiet) add('shut', `Not in front of ${J.byId(j.quiet).name}. Look for the eye: when it’s shut, they aren’t looking. The Heartwell’s good to stand behind.`);
    if (j.sign) add('sign', 'To be signed for. It has to go into their hand. Knock, if they’re in.');
    if (j.turn) add('key', `${J.first(j.to)} is running short. With this by ${clock(j.by)} they’ll last the day. Without it, they won’t.`);
    if (!out.length) add(J.through(j) ? 'offer' : 'deliver', J.through(j) ? 'It’ll go through the slot by the door, whoever’s in or out.' : 'Too big for the slot. Into their hands, or on the step if they’re in.');
    if (J.byId(j.to)?.low) add('goal', 'It’s for the Low Water. That’s a good step: out by the west street, and over the bridge. It needn’t be today.');
    return out.join('');
  }
  _card() {
    for (const e of $$('.it', this.el)) e.classList.toggle('sel', e.dataset.id === this.sel); if (this.mode === 'dead') return this._cardDead();
    const J = this.J, G = this.G, box = $('.C', this.el), j = J.jobs.find((x) => x.id === this.sel), touch = G.input.mode === 'touch', B = (a, g, t, line) => `<button type="button" class="pill ${line ? 'line' : ''}" data-act="${a}" data-skip>${touch ? '' : G.input.glyph(g)}${t}</button>`; if (!box) return;
    if (!j) { const h = J.gains.hints().join(' '); box.innerHTML = this.sel === 'crate' ? '<h3>The crate</h3><p class="hand">Letters nobody could deliver. You don’t open them. You look at the outside, and you ask.</p>' : !touch && h ? `<p class="hand">${h}</p>` : ''; return; }
    const c = J.byId(j.to), f = j.from && J.byId(j.from), k = f && KEY_OF[f.dna.id], own = j.note || (k && POST[k].note[(j.item.length + j.day) % 3]), acts = [], bag = J.carrying(), i = bag.indexOf(j);
    if (this.wants(j)) acts.push(B('bench', 'alt1', 'Put it right', false)); if (touch && i > 0) acts.push(B('earlier', '', 'Sooner', true)); if (touch && i >= 0 && i < bag.length - 1) acts.push(B('later', '', 'Later', true)); if (J.canSend(j)) acts.push(B('send', 'alt2', 'Let Tamsin take it', true));
    box.innerHTML = `<h3>${cap(j.item)}</h3>${own && !j.anon ? `<p class="hand">${j.note || !f ? '' : `${f.name.split(' ')[0]}: `}“${own}”</p>` : ''}${j.anon ? '' : `<p>For <b>${c.name}</b>. ${J.through(j) && c.home ? `${c.home.name}.` : this.day(c)}</p>`}${this._rules(j)}${acts.length ? `<div class="acts">${acts.join('')}</div>` : ''}<canvas class="map"></canvas>`; box.scrollTop = 0; this._map($('.map', box), j);
  }
  /** The round, as a line on a sketch of the plaza. */
  _map(cv, sel) {
    const G = this.G, W = G.world, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const dpr = Math.min(2.5, devicePixelRatio || 1), rem = parseFloat(getComputedStyle(document.documentElement).fontSize); cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.translate(w / 2, h / 2); const k = Math.min(w / 62, h / 56);
    const over = (p) => p.x < -40, X = (p) => Math.max(-29, p.x) * k, Z = (p) => (over(p) ? p.z * 0.4 : p.z) * k; g.lineCap = 'round'; // the Low Water is off the edge of it
    g.strokeStyle = '#ffffff50'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 17 * k, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 2.6 * k, 0, 7); g.stroke(); const bag = this.J.carrying(), at = new Set([G.home, ...bag.filter((j) => !j.anon).map((j) => this.J.byId(j.to)?.home)]);
    for (const b of W.buildings) { if (!b.name) continue; g.save(); g.translate(X(b.pos), Z(b.pos)); g.rotate(-b.yaw); g.strokeStyle = at.has(b) ? '#ffffffd0' : '#ffffff40'; g.strokeRect((-b.width / 2 + 0.3) * k, -5 * k, (b.width - 0.6) * k, 5 * k); g.restore(); }
    const plan = this.plan(), start = G.home.door.outside; g.strokeStyle = '#ff7d61'; g.lineWidth = 1.8; g.setLineDash([0.1, 5]); g.beginPath(); g.moveTo(X(start), Z(start)); let p = start; for (const s of plan) { const mx = (p.x + s.pos.x) / 2, mz = (p.z + s.pos.z) / 2, m = Math.hypot(mx, mz) || 1, out = m < 7 ? 8.5 / m : 1; g.quadraticCurveTo((2 * mx * out - mx) * k, (2 * mz * out - mz) * k, X(s.pos), Z(s.pos)); p = s.pos; } g.stroke(); g.setLineDash([]);
    const who = !sel.anon && !plan.some((s) => s.j === sel) ? (this.J.through(sel) ? this.J.whereTo(sel) : this.at(this.J.byId(sel.to), Math.max(6.5, G.hour + 0.4)).pos) : null, dot = (q, t, on) => { const r = 0.85 * rem; g.beginPath(); g.arc(X(q), Z(q), t ? r : 4, 0, 7); g.fillStyle = on ? '#fff' : '#17232d'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.stroke(); if (t) { g.fillStyle = on ? '#14202a' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `650 ${1.05 * rem}px Figtree, sans-serif`; g.fillText(t, X(q), Z(q) + 0.5); } };
    g.beginPath(); g.arc(X(start), Z(start), 4.5, 0, 7); g.fillStyle = '#ff7d61'; g.fill(); const used = []; plan.forEach((s, i) => { let q = s.pos; const n = used.filter((u) => u.distanceTo(q) < 2.4).length; if (n) q = q.clone().add({ x: n * 4, y: 0, z: n * 1.2 }); used.push(s.pos); dot(q, String(i + 1), s.j === sel); }); if (who) dot(who, '', true);
  }

  _drawDead() {
    const G = this.G, D = this.J.dead, list = D.left, n = D.placed.length, touch = G.input.mode === 'touch', note = n || G.day > D.S.opened ? null : SACK.crate; if (!list.some((d) => d.id === this.sel)) this.sel = (D.inBag && list.includes(D.inBag) ? D.inBag : list[0])?.id ?? null;
    this.el.innerHTML = `<button type="button" class="bk" data-act="go" data-skip>${touch ? ic('back', 16) : G.input.glyph('back')}<b style="font-weight:500">Back to the table</b></button><header><h1>Dead letters</h1><p class="aside">${note ? note[1] : n ? `${n === 1 ? 'One' : n} delivered, after all this time.` : 'You don’t open other people’s letters. You look at the outside, and you ask.'}</p></header>
<section class="T">${list.length ? '<canvas class="pic"></canvas>' : `<p class="none">${n >= 10 ? 'It’s empty. You turn it over and tap the bottom.' : 'That’s all there is in this layer. There’s lining paper under it, and something under that. It can wait.'}</p>`}</section><section class="C"></section>
<section class="B"><div class="lab"><b>In the crate</b><span>One at a time</span></div><div class="l">${list.map((d) => `<button type="button" class="it" data-id="${d.id}" aria-label="${plain(d.title)}">${KEY}<canvas></canvas><b>${d.title}</b>${D.st(d.id).at === 'bag' ? '<small>In your coat</small>' : ''}</button>`).join('')}</div></section><footer class="F">${this._keys()}${list.length ? '<button type="button" class="go pill" data-act="take" data-skip></button>' : ''}</footer>`;
    for (const e of $$('.it', this.el)) drawPost($('canvas', e), DEAD.find((d) => d.id === e.dataset.id).look); this._focus();
  }
  _cardDead() {
    const D = this.J.dead, box = $('.C', this.el), d = DEAD.find((x) => x.id === this.sel), go = $('.go', this.el); if (!box || !d) { if (box) box.innerHTML = ''; return; } const pic = $('.pic', this.el); if (pic) drawPost(pic, d.look);
    box.innerHTML = `<h3>${d.title}</h3>${this.clues(d)}<p class="hand">${d.last ? 'It’s for you.' : 'Show it to people, and when you think you know whose it is, tell them so.'}</p>`; box.scrollTop = 0; if (go) go.innerHTML = `${this.G.input.mode === 'touch' ? '' : this.G.input.glyph('confirm')}${d.last ? 'Open it' : D.st(d.id).at === 'bag' ? 'Put it back in the crate' : 'Take it with you'}`;
  }
  /** What a thing in the bag looks like, for the satchel. */
  pictureOf(cv, j) { const J = this.J, f = j.from && J.byId(j.from); drawPost(cv, lookOf(j, f, J.byId(j.to), (x) => KEY_OF[x?.dna.id] || 'none')); }
  picture(cv, id) { drawPost(cv, DEAD.find((d) => d.id === id).look); }
  /** What there is to go on. Also used by the journal. */
  clues(d) { const D = this.J.dead, notes = D.notes(d), t = D.thought(d); return `<ul class="clues">${[...d.seen, ...notes].map((x) => `<li>${x}</li>`).join('')}${t ? `<li class="think">${t}</li>` : ''}</ul>`; }
}
const CSS_escape = (s) => (window.CSS?.escape ? window.CSS.escape(s) : s);
