/**
 * The sorting table by the door of her room, and what is on it. A screen of its own over the game: the post on
 * the left, the bag in the order she means to walk it in the middle, and on the right whatever she is holding,
 * who it is for and where they are likely to be, and the round drawn out on a plan of the plaza.
 *
 * A puts a thing in the bag or takes it out · LB / RB move it earlier or later · X takes it to the bench ·
 * Y gives it to Tamsin · B shoulders the bag. The crate of dead letters is the same table turned round.
 */
import { drawPost, lookOf } from './paper.js';
import { SACK, EMPTY, POST } from './words.js';
import { DEAD } from './dead.js';
import { Mend } from './mend.js';
import { KEY_OF } from '../cast.js';
import { describe, parseActivity } from '../schedule.js';
import { navigate, setFocus, follow } from '../ui/nav.js';
import { iconURL } from '../ui/icons.js';
import { ic } from '../ui/kit.js';
import { clock as hhmm } from '../wait.js';
import { clock, the, COOL } from './round.js';

const $ = (s, r) => r.querySelector(s);
const PACE = 52; // metres of plaza to a game hour, stopping at doors: what she can really do, taking the walking with the running
const CSS = `
#desk{position:fixed;inset:0;z-index:5;display:grid;place-items:center;background:#120b0799;color:var(--ink);animation:fade .2s}
#desk .top{width:min(88rem,calc(100vw - 2rem));height:min(50rem,calc(100dvh - 2rem));display:grid;grid-template:"h h h" auto "l b c" minmax(0,1fr) "f f f" auto/minmax(0,1fr) minmax(0,1fr) minmax(0,1.18fr);gap:.5rem 1.3rem;padding:1.3rem 1.6rem .9rem;border:1px solid transparent;border-image:var(--parF) 22 fill/1.4rem/0 stretch;filter:drop-shadow(0 .6rem 2rem #000a)}
#desk header{grid-area:h;display:flex;align-items:baseline;gap:.4rem 1.2rem;flex-wrap:wrap;border-bottom:1.5px solid #b08a4c;padding-bottom:.45rem}
#desk h2{margin:0;font:600 var(--t-xl)/1.1 var(--serif)}#desk header p{margin:0;color:var(--umber)}
#desk .pins{display:inline-flex;gap:.22rem;margin-left:auto;align-items:center;font:600 var(--t-s) var(--sans);color:var(--umber)}#desk .pins i{width:.85rem;height:1.05rem;border:1.5px solid #8a6433;border-radius:.12rem;background:#e2d1ae}#desk .pins i.on{background:var(--brass2)}#desk .pins i.red{background:#e2a08c;border-color:#a83d26}
#desk .note{grid-area:h;font:italic 500 var(--t-s)/1.35 var(--serif);flex-basis:100%;color:#4a3522}#desk .note b{font:600 var(--t-s) var(--sans);color:var(--rust);margin-right:.5rem;font-style:normal}
#desk section{min-height:0;display:flex;flex-direction:column}#desk .L{grid-area:l}#desk .B{grid-area:b}#desk .C{grid-area:c;overflow-x:hidden;border-left:1px solid #cdb27c;padding-left:1.2rem;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#b08a4c transparent}
#desk h3{margin:.1rem 0 .35rem;font:600 var(--t-s)/1.2 var(--serif);color:var(--rust);display:flex;justify-content:space-between;gap:.6rem}#desk h3 small{font:500 var(--t-s) var(--sans);color:var(--umber)}
#desk .list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:.28rem;padding:.2rem;scrollbar-width:thin;scrollbar-color:#b08a4c transparent}
#desk .it{display:grid;grid-template-columns:1.9rem 1fr auto;gap:.1rem .55rem;align-items:center;padding:.36rem .55rem .42rem .4rem;border-radius:.25rem;background:#f8f0de;box-shadow:0 0 0 1px #d2ba86;text-align:left}
#desk .it b{font:650 var(--t-s)/1.18 var(--sans);display:block}#desk .it span{font:500 var(--t-s)/1.25 var(--sans);color:var(--umber);display:block}#desk .it .n{display:grid;place-items:center;width:1.75rem;height:1.75rem;border-radius:50%;background:var(--brass2);color:#fff6df;font:700 var(--t-s) var(--sans)}
#desk .it .sq{display:flex;gap:.1rem;flex-wrap:wrap;width:1.8rem;justify-content:center}#desk .it .sq i{width:.62rem;height:.8rem;border:1.4px solid #8a6433;background:#e2c78e;border-radius:.08rem}
#desk .it em{font:600 var(--t-s)/1.2 var(--sans);font-style:normal;color:#6b4a20;text-align:right;white-space:nowrap}#desk .it em.bad{color:#a83d26}
#desk .it.padfocus{background:var(--ink);color:#fff3d8;box-shadow:0 0 0 2.5px var(--brass)}#desk .it.padfocus span,#desk .it.padfocus em{color:#e6d1a2}#desk .it.padfocus em.bad{color:#ffb39c}
#desk .also{margin:.4rem 0 0;padding:.45rem .3rem 0;border-top:1px solid #d9c394;font:500 var(--t-s)/1.35 var(--sans);color:var(--umber)}#desk .none{font:italic 500 var(--t-s)/1.4 var(--serif);color:var(--umber);margin:.6rem .3rem}
#desk .pic{width:100%;height:8.6rem;display:block;flex:none}#desk .C h4{margin:.2rem 0 .1rem;font:600 1.34rem/1.15 var(--serif)}#desk .C p{margin:.3rem 0;line-height:1.35}#desk .hand{font:italic 500 var(--t-s)/1.35 var(--serif);color:#3a2c20}
#desk .rule{display:flex;gap:.6rem;align-items:center;padding:.3rem 0;border-top:1px solid #d9c394;font:500 var(--t-s)/1.3 var(--sans)}#desk .rule .ic{width:1.8rem;height:1.8rem}
#desk .map{width:100%;flex:1 1 13rem;min-height:9.5rem;max-height:17rem;margin-top:auto}#desk .acts{display:flex;flex-wrap:wrap;gap:.4rem;margin:.35rem 0}
#desk .acts button,#desk footer button{display:inline-flex;gap:.45rem;align-items:center;padding:.28rem .7rem .34rem .45rem;border:1.5px solid #a9824a;border-radius:.25rem;font:600 var(--t-s)/1.2 var(--sans)}#desk .acts button:hover,#desk footer button:hover{background:#fdf6e6}
#desk footer{grid-area:f;display:flex;gap:.5rem 1rem;align-items:center;flex-wrap:wrap;border-top:1px solid #cdb27c;padding-top:.5rem;font:500 var(--t-s)/1.2 var(--sans);color:var(--umber)}#desk footer .go{margin-left:auto;background:var(--ink);color:#fff3d8;border-color:var(--ink);font-size:var(--t-s);padding-right:1rem}#desk footer .go:hover{background:#4a3522}
#desk footer .gl,#desk .acts .gl{height:1.9rem;margin-right:.15rem}
#desk .clues{list-style:none;margin:.3rem 0;padding:0}#desk .clues li{padding:.34rem 0 .34rem 1.2rem;border-top:1px solid #d9c394;position:relative;font:500 var(--t-s)/1.35 var(--sans)}#desk .clues li::before{content:'';position:absolute;left:.2rem;top:.72rem;width:.42rem;height:.42rem;transform:rotate(45deg);background:var(--brass)}#desk .clues .think{font:italic 500 var(--t-s)/1.35 var(--serif);color:#7a2b1e}
#desk.dead .top{grid-template:"h h" auto "l c" minmax(0,1fr) "f f" auto/minmax(0,.8fr) minmax(0,1.6fr)}#desk.dead .B{display:none}#desk.dead .pic{height:15rem}
body.touch #desk footer>:not(.go){display:none}body.touch #desk .go,body.touch #desk .acts button{min-height:44px;padding-inline:1rem}@media (max-height:480px){#desk .top{padding:.7rem 1rem .5rem;width:calc(100vw - 2*max(.8rem,env(safe-area-inset-left)));height:calc(100dvh - .8rem)}#desk .note{display:none}}@media (orientation:portrait){#desk .top{grid-template:"h" auto "l" minmax(6rem,1fr) "b" minmax(6rem,1fr) "c" minmax(8rem,1.1fr) "f" auto/1fr;padding:1rem}#desk.dead .top{grid-template:"h" auto "l" minmax(6rem,.7fr) "c" minmax(8rem,1.4fr) "f" auto/1fr}#desk .C{border:0;border-top:1px solid #cdb27c;padding:.4rem 0 0}#desk .map{display:none}#desk .pic{height:8rem}}
@media (max-height:700px) and (orientation:landscape){#desk .pic{height:7.5rem}#desk .map{min-height:7rem}#desk.dead .pic{height:10rem}}
`;

export class Table {
  constructor(game, courier) {
    this.G = game; this.J = courier; this.mode = 'post'; this.sel = null; this.mend = new Mend(game);
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const el = this.el = document.createElement('div'); el.id = 'desk'; el.hidden = true; document.querySelector('#dialog').after(el); follow(el);
    el.addEventListener('click', (e) => { const a = e.target.closest('[data-act]'); if (a) { this.act(a.dataset.act); return; } const b = e.target.closest('[data-id]'); if (b) this._press(b); });
    el.addEventListener('focusin', (e) => { const b = e.target.closest('[data-id]'); if (b && b.dataset.id !== this.sel) { this.sel = b.dataset.id; this._card(); } });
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
    const G = this.G; this.mode = mode; this.sel = null; this.el.hidden = false; this.el.className = mode === 'dead' ? 'dead' : '';
    G.dialog = { panel: true, screen: this, opts: [] }; G.player.state = 'chat'; this.started = G.hour; if (mode === 'dead' && !this.J.dead.S.opened) this.J.dead.S.opened = G.day;
    this.J.told.table ||= G.day; G.sound.ui?.('page'); this.draw();
  }
  closed() { this.el.hidden = true; this.mend.cancel(); }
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
    const J = this.J;
    if (this.mode === 'dead') { if (J.dead.known.find((d) => d.id === b.dataset.id)?.last) { this._openLast(); return; } J.dead.take(b.dataset.id); this.G.sound.fx?.('satchel', { gain: 0.3 }); if (this.open) this.draw(); return; }
    if (b.dataset.id === 'crate') { this.show('dead'); return; }
    const j = J.jobs.find((x) => x.id === b.dataset.id); if (!j) return; const list = b.parentElement, i = [...list.children].indexOf(b);
    if (j.state === 'table') { if (!J.accept(j)) { this.say = `No room for ${the(j.item)}. It takes ${this.places(J.size(j))}, and there’s ${J.cap - J.used ? `only ${this.places(J.cap - J.used)}` : 'nothing'} left.`; this.G.sound.ui?.('back'); this.draw(); this.say = null; return; } this.G.sound.fx?.('satchel', { gain: 0.35 }); } else { J.unpack(j); this.G.sound.fx?.('paper', { gain: 0.2 }); }
    // the next thing in the same pile, so that A, A, A packs the bag
    const nx = list.children[i + 1] || list.children[i - 1]; this.sel = nx?.dataset?.id || j.id; this.draw();
  }
  places(n) { return n === 1 ? 'one place' : `${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n]} places`; }
  act(what) {
    const J = this.J, G = this.G, j = J.jobs.find((x) => x.id === this.sel);
    if (what === 'go') return this.leave(); if (what === 'crate') return this.show('dead');
    if (!j || this.mode === 'dead') return;
    if (what === 'earlier' || what === 'later') { const bag = J.carrying(), i = bag.indexOf(j), k = i + (what === 'later' ? 1 : -1); if (i < 0 || !bag[k]) return; [bag[i], bag[k]] = [bag[k], bag[i]]; bag.forEach((x, n) => (x.ord = n + 1)); G.sound.ui?.('move'); this.draw(); }
    if (what === 'bench' && this.wants(j)) { const was = j.stopped ? 'stopped' : 'cracked'; this.el.classList.add('busy'); this.mend.start(j, was, (score) => { this.el.classList.remove('busy'); if (score !== null) { j.mended = true; j.crack = 0; j.joined = score; G.hour = Math.min(23, G.hour + 0.35); G.save(); } this.draw(); }); }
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
    if (this.mode === 'dead') return this._drawDead();
    const G = this.G, J = this.J, tab = J.table(), bag = J.carrying(), plan = this.plan(), note = SACK[G.day], D = J.dead;
    const pins = Array.from({ length: J.cap }, (_, i) => `<i class="${i < J.used ? 'on' : ''}"></i>`).join('');
    const row = (j, i) => { const c = J.byId(j.to), st = J.state(j), e = plan.find((x) => x.j === j), late = e && ((j.by && e.h > j.by) || (j.hot && e.h > (j.left ? j.hotTo : G.hour + 0.1 + COOL)));
      return `<button type="button" class="it" data-id="${j.id}">${i === undefined ? `<div class="sq">${'<i></i>'.repeat(J.size(j))}</div>` : `<div class="n">${i + 1}</div>`}<div><b>${j.item[0].toUpperCase()}${j.item.slice(1)}</b><span>${j.anon ? `“${j.label}”` : `${c.name}${st ? ` · ${st}` : ''}`}</span></div><em class="${late || (j.due <= G.day && i === undefined) ? (late ? 'bad' : '') : ''}">${e ? hhmm(e.h) : i === undefined ? (j.due <= G.day ? 'today' : j.due === G.day + 1 ? 'by tomorrow' : '') : ''}</em></button>`; };
    const crate = G.day >= 6 && D.left.length ? `<button type="button" class="it" data-id="crate"><i class="ic" style="width:1.8rem;height:1.8rem;background-image:url(${iconURL('quest')})"></i><div><b>The crate of dead letters</b><span>${D.inBag ? 'one of them in your coat' : `${D.left.length} still looking for somebody`}</span></div><em></em></button>` : '';
    this.el.innerHTML = `<div class="top"><header><h2>The sorting table</h2><p>Day ${G.day}, ${hhmm(G.hour)}</p><div class="pins">${J.used} of ${J.cap} ${pins}</div>${this.say ? `<p class="note"><b>—</b>${this.say}</p>` : note && tab.length ? `<p class="note"><b>${note[0]}</b>${note[1]}</p>` : ''}</header>
<section class="L"><h3>On the table<small>${tab.filter((j) => j.due <= G.day).length ? `${tab.filter((j) => j.due <= G.day).length} wanted today` : ''}</small></h3><div class="list">${tab.map((j) => row(j)).join('') || `<p class="none">${bag.length ? 'All of it’s in the bag.' : EMPTY[G.day % EMPTY.length]}</p>`}${crate}</div></section>
<section class="B"><h3>In the bag, in order<small>${plan.length ? `back by about ${hhmm(plan[plan.length - 1].h)}` : ''}</small></h3><div class="list">${bag.map((j, i) => row(j, i)).join('') || '<p class="none">Nothing yet. It won’t all go in, and it needn’t.</p>'}</div>${this._also()}</section>
<section class="C"></section><footer>${this._keys()}<button type="button" class="go" data-act="go">${G.input.glyph('back')}${bag.length ? 'Shoulder the bag' : 'Leave it for now'}</button></footer></div>`;
    this._focus();
  }
  /** What else the day is asking for: the crank and the lamps are part of the round. */
  _also() {
    const G = this.G, A = G.action, out = []; if (A.enabled && A.rhythm.open && G.hour < 18) out.push('The public crank wants a pair of hands. You come away from it in step.'); if (A.enabled && A.lamprun.due?.(G.day)) out.push('Rosamund’s short of a runner for the lamps, at half past six.'); if (G.events.isRitualDay(G.day) && G.hour < 12) out.push('Everybody will be at the Heartwell at noon. That’s a good place to find people.');
    return out.length ? `<p class="also">${out.join('<br>')}</p>` : '';
  }
  _keys() { const k = (a, t) => `<span>${this.G.input.glyph(a)} ${t}</span>`; return this.mode === 'dead' ? k('confirm', 'take it with you, or put it back') : `${k('confirm', 'in, or out')} ${k('tabL', 'sooner')} ${k('tabR', 'later')}`; }
  _focus() {
    const b = (this.sel && this.el.querySelector(`[data-id="${CSS_escape(this.sel)}"]`)) || this.el.querySelector('.it'); this.el.querySelectorAll('footer button,.acts button').forEach((x) => x.setAttribute('data-skip', ''));
    if (b) { this.sel = b.dataset.id; setFocus(this.el, b); } else { this.sel = null; const g = this.el.querySelector('.go'); g.removeAttribute('data-skip'); setFocus(this.el, g); } this._card();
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
    if (this.mode === 'dead') return this._cardDead();
    const J = this.J, G = this.G, box = $('.C', this.el), j = J.jobs.find((x) => x.id === this.sel); if (!box) return;
    if (!j) { box.innerHTML = this.sel === 'crate' ? '<h4>The crate</h4><p class="hand">Letters nobody could deliver. You don’t open them. You look at the outside, and you ask.</p>' : `<p class="none">${J.gains.hints().join(' ') || 'A clear table, and a whole day.'}</p>`; return; }
    const c = J.byId(j.to), f = j.from && J.byId(j.from), k = f && KEY_OF[f.dna.id], own = j.note || (k && POST[k].note[(j.item.length + j.day) % 3]), acts = [];
    if (this.wants(j)) acts.push(`<button type="button" data-act="bench">${G.input.glyph('alt1')}Put it right at the bench</button>`);
    if (G.input.mode === 'touch' && j.state === 'carrying' && J.carrying().length > 1) acts.push('<button type="button" data-act="earlier">Sooner</button>', '<button type="button" data-act="later">Later</button>');
    if (J.canSend(j)) acts.push(`<button type="button" data-act="send">${G.input.glyph('alt2')}Let Tamsin take it</button>`);
    box.innerHTML = `<canvas class="pic"></canvas><h4>${j.item[0].toUpperCase()}${j.item.slice(1)}</h4>${own && !j.anon ? `<p class="hand">${j.note || !f ? '' : `${f.name.split(' ')[0]}: `}“${own}”</p>` : ''}${j.anon ? '' : `<p><b>${c.name}.</b> ${J.through(j) && c.home ? `${c.home.name}.` : this.day(c)}</p>`}${this._rules(j)}${acts.length ? `<div class="acts">${acts.join('')}</div>` : ''}<canvas class="map"></canvas>`;
    box.querySelectorAll('.acts button').forEach((x) => x.setAttribute('data-skip', '')); drawPost($('.pic', box), lookOf(j, f, c, (x) => KEY_OF[x?.dna.id] || 'none')); this._map($('.map', box), j); box.scrollTop = 0;
  }
  /** The plaza from above, with the round on it. */
  _map(cv, sel) {
    const G = this.G, W = G.world, w = cv.clientWidth || 340, h = cv.clientHeight || 210; if (!w || !h) return; const dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.translate(w / 2, h / 2); const k = Math.min(w / 66, h / 56);
    const over = (p) => p.x < -40, X = (p) => Math.max(-31, p.x) * k, Z = (p) => (over(p) ? p.z * 0.4 : p.z) * k; // the Low Water is off the edge of it
    g.strokeStyle = '#c9b07c'; g.fillStyle = '#f3e8cd'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 19 * k, 0, 7); g.fill(); g.stroke();
    for (const [x, z, a, b] of [[17, -3, 12, 6], [-29, -3, 12, 6], [-3, 17, 6, 8], [-3, -25, 6, 8]]) { g.fillRect(x * k, z * k, a * k, b * k); }
    g.font = `600 ${Math.max(parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.15, k * 2.6)}px "Alegreya Sans", "Avenir Next", "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const bag = this.J.carrying(), home = sel.anon ? null : this.J.byId(sel.to)?.home, at = new Set([G.home, ...bag.filter((j) => !j.anon).map((j) => this.J.byId(j.to)?.home)]);
    for (const b of W.buildings) { if (!b.name) continue; g.save(); g.translate(X(b.pos), Z(b.pos)); g.rotate(-b.yaw); g.fillStyle = b === G.home ? '#d8a08c' : at.has(b) ? '#d9b46a' : '#dccba2'; g.strokeStyle = '#a98a56'; g.fillRect((-b.width / 2 + 0.3) * k, -5 * k, (b.width - 0.6) * k, 5 * k); g.strokeRect((-b.width / 2 + 0.3) * k, -5 * k, (b.width - 0.6) * k, 5 * k); g.restore(); if (at.has(b) || b === home) { const l = Math.hypot(b.pos.x, b.pos.z), q = 1 + 6.6 / l; g.textAlign = b.pos.x > 6 ? 'left' : b.pos.x < -6 ? 'right' : 'center'; g.fillStyle = b === G.home ? '#8c3b2a' : '#4a3522'; g.fillText(b === G.home ? 'home' : b.name, b.pos.x * q * k, b.pos.z * q * k); g.textAlign = 'center'; } }
    if (bag.some((j) => this.J.byId(j.to)?.low)) { g.fillStyle = '#4a3522'; g.fillText('over the canal', -27 * k, -6 * k); }
    g.fillStyle = '#c1934c'; g.beginPath(); g.arc(0, 0, 3 * k, 0, 7); g.fill(); g.fillStyle = '#f6ead2'; g.beginPath(); g.arc(0, 0, 1.4 * k, 0, 7); g.fill();
    const plan = this.plan(), start = G.home.door.outside; g.strokeStyle = '#8c3b2a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(start), Z(start)); let p = start; for (const s of plan) { const mx = (p.x + s.pos.x) / 2, mz = (p.z + s.pos.z) / 2, m = Math.hypot(mx, mz) || 1, out = m < 7 ? 8.5 / m : 1; g.quadraticCurveTo((2 * mx * out - mx) * k, (2 * mz * out - mz) * k, X(s.pos), Z(s.pos)); p = s.pos; } g.stroke(); g.setLineDash([]);
    const who = !sel.anon && !plan.some((s) => s.j === sel) ? (this.J.through(sel) ? this.J.whereTo(sel) : this.at(this.J.byId(sel.to), Math.max(6.5, G.hour + 0.4)).pos) : null, dot = (q, c, t, r) => { g.fillStyle = '#fff6df'; g.beginPath(); g.arc(X(q), Z(q), r + 1.5, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(X(q), Z(q), r, 0, 7); g.fill(); g.fillStyle = '#fff6df'; if (t) { g.font = `700 ${r * 1.25}px sans-serif`; g.fillText(t, X(q), Z(q) + 0.5); } };
    const used = []; plan.forEach((s, i) => { let q = s.pos; const n = used.filter((u) => u.distanceTo(q) < 2.4).length; if (n) q = q.clone().add({ x: n * 2.3, y: 0, z: n * 0.8 }); used.push(s.pos); dot(q, s.j === sel ? '#2a1d13' : '#8c3b2a', String(i + 1), 8); }); if (who) dot(who, '#2f6f74', '', 6);
  }

  _drawDead() {
    const G = this.G, D = this.J.dead, list = D.left, n = D.placed.length, note = n || G.day > D.S.opened ? null : SACK.crate;
    const row = (d) => `<button type="button" class="it" data-id="${d.id}"><i class="ic" style="width:1.8rem;height:1.8rem;background-image:url(${iconURL(d.last ? 'star' : 'quest')})"></i><div><b>${d.title}</b><span>${d.last ? 'It was at the very bottom' : `${Object.keys(D.st(d.id).asked).length ? `${D.notes(d).length} thing${D.notes(d).length === 1 ? '' : 's'} written down` : 'Not asked about yet'}`}</span></div><em>${D.st(d.id).at === 'bag' ? 'in your coat' : ''}</em></button>`;
    this.el.innerHTML = `<div class="top"><header><h2>Dead letters</h2><p>${n ? `${n} delivered` : 'From the back of the top shelf'}</p>${this.say ? `<p class="note">${this.say}</p>` : note ? `<p class="note"><b>${note[0]}</b>${note[1]}</p>` : ''}</header>
<section class="L"><h3>In the crate<small>one at a time</small></h3><div class="list">${list.map(row).join('') || `<p class="none">${n >= 10 ? 'It’s empty. You turn it over and tap the bottom.' : 'That’s all there is in this layer. There’s lining paper under it, and something under that. It can wait.'}</p>`}</div></section><section class="B"></section><section class="C"></section>
<footer>${this._keys()}<button type="button" class="go" data-act="go">${G.input.glyph('back')}Back to the table</button></footer></div>`; this._focus();
  }
  _cardDead() {
    const D = this.J.dead, box = $('.C', this.el), d = DEAD.find((x) => x.id === this.sel); if (!box) return; if (!d) { box.innerHTML = '<p class="none">You don’t open other people’s letters. You look at the outside, and you ask.</p>'; return; }
    box.innerHTML = `<canvas class="pic"></canvas>${this.clues(d)}${d.last ? '<p><b>It’s for you.</b></p>' : `<p class="hand">Take it with you, show it to people, and when you think you know whose it is, tell them so.</p>`}`; drawPost($('.pic', box), d.look);
  }
  /** What a thing in the bag looks like, for the satchel. */
  pictureOf(cv, j) { const J = this.J, f = j.from && J.byId(j.from); drawPost(cv, lookOf(j, f, J.byId(j.to), (x) => KEY_OF[x?.dna.id] || 'none')); }
  picture(cv, id) { drawPost(cv, DEAD.find((d) => d.id === id).look); }
  /** What there is to go on. Also used by the journal. */
  clues(d) { const D = this.J.dead, notes = D.notes(d), t = D.thought(d); return `<ul class="clues">${[...d.seen, ...notes].map((x) => `<li>${x}</li>`).join('')}${t ? `<li class="think">${t}</li>` : ''}</ul>`; }
}
const CSS_escape = (s) => (window.CSS?.escape ? window.CSS.escape(s) : s);
