/**
 * Who has to move, and who gets caught.
 *
 * A few days before it comes to somebody's door, the board and the morning page say so. Most people go: they take a bag
 * and move in with someone, and the post goes with them. The stubborn ones stay unless somebody they trust asks them
 * not to, and are caught on their own step. Bastien, who goes up to the last lamp to look at it, is caught there.
 *
 * Whoever is caught is `c.caught` (and `c.stopped`, so the rest of the game leaves them alone). They can be fetched: walk
 * in, hold their hand, give them a turn, and run. If the edge is wound back past them, they get up by themselves.
 */
import * as THREE from 'three';
import { KEY_OF } from '../cast.js';
import { pose } from '../crowdlod.js';
import { nextDayAfter } from '../campaign.js';
import { LEAVE, OPINION, ASK, TALK, ALONE } from './lines.js';

const STUBBORN = new Set(['hollis', 'odile']);
const POSE = { bastien: ['wave', 0.9], penwick: ['read', 1.2], dmitri: ['laugh', 0.8], hollis: ['read', 0.6], odile: ['talk', 0.7], lunet: ['whisper', 0.7] };
const fresh = () => ({ caught: [], moved: {}, told: {}, out: 0, news: [], asked: {}, warned: {}, finds: {} });
const first = (c) => c.name.split(' ')[0];

export class People {
  constructor(still) {
    this.still = still; this.G = still.G; this.S = fresh(); this.home0 = new Map();
    const L = this.G.life; if (L) { /* overheard lines are offered by `overheard` */ }
  }
  c(key) { return this.G.campaign.c(key); }
  key(c) { return KEY_OF[c.dna.id]; }
  _homeOf(c) { if (!this.home0.has(c)) this.home0.set(c, c.home); return this.home0.get(c); }

  /* ------------------------------------------------------------ houses */

  /** Everybody's door as it stands now. */
  sync(quiet) {
    const G = this.G, S = this.S, still = this.still;
    for (const c of G.citizens) {
      const h0 = this._homeOf(c), k = this.key(c); if (!h0) continue;
      const gone = still.metres(h0.door.outside) > still.true;
      if (!gone) { if (c.home !== h0) { c.home = h0; delete S.moved[k]; if (!quiet) S.news.push(`${first(c)} has gone home to ${h0.name}. They took the bag back, and a loaf.`); } continue; }
      if (c.stopped || (c.home !== h0 && c.home && still.metres(c.home.door.outside) <= still.true)) continue;
      if (!quiet && c.home === h0 && STUBBORN.has(k) && !S.told[k] && this._fair(k) && !this._must(c) && this.catch(c, h0.door.outside, h0.door.yaw + Math.PI, `on the step of ${h0.name}`)) continue;
      const host = this._host(c); c.home = host ? host.home : null; S.moved[k] = host ? this.key(host) : '';
      if (!quiet) S.news.push(host ? `${first(c)} has moved in with ${first(host)}. ${['They’ve brought one chair.', 'There’s an argument about the window.', 'Neither of them has mentioned how long for.'][k.length % 3]}` : `${first(c)} is sleeping at The Slack Spring, with most of the plaza.`);
    }
    this._loose(quiet);
  }
  /** Nobody is taken who wasn't warned of, in plain words, on a day the player lived. */
  _fair(k) { return this.S.warned[k] !== undefined; }
  _must(c) { return this.G.campaign.protects(c) || this.G.campaign.needs(c); }
  /** Whose spare chair: somebody they're close to, or whoever has a door still. */
  _host(c) { const ok = (o) => o && o !== c && !o.stopped && o.home && o.home === this._homeOf(o) && this.still.metres(o.home.door.outside) < this.still.true - 0.6 && !o.low === !c.low; const P = this.G.campaign, near = [...(this.G.life?.manner?.ties?.(c) || [])].map((k) => P.c(k)); return near.find(ok) || this.G.citizens.find(ok) || null; }
  /** Bastien goes to look at the last lamp, while there is one. */
  _lamp() {
    const c = this.c('bastien'), S = this.S, st = this.still; if (!c || c.stopped || S.lamp || !st.taken('north')) return;
    S.lamp = 1; if (S.told.bastien || !this._fair('bastien') || this.G.stories.state.edge?.done) return;
    this.catch(c, new THREE.Vector3(0.9, 0, -41.2), Math.PI, 'at the last lamp, up the north street');
  }

  /* ------------------------------------------------------------ caught, and out again */

  /** Somebody stops where they stand. */
  catch(c, pos, yaw, where) {
    const G = this.G, k = this.key(c); if (c.stopped) return false; const L = G.campaign.S.losses;
    c._release(); c.stopped = c.caught = true; c.busy = false; c.path = null; G.events.stopped.push({ id: c.dna.id, day: G.day, still: true }); L?.push({ key: k, why: 'the Stillness', day: G.day, warned: this.S.warned[k] ?? null, still: true });
    this.S.caught.push({ k, x: pos.x, z: pos.z, yaw, where, day: G.day, t: 0 }); this.stand(c); this.S.news.push(`<b>${c.name} is in the Stillness</b>, ${where}. ${k === 'bastien' ? 'They only went to look. ' : ''}You could reach them, if you were quick.`);
    this.still._tell('caught', k); return true;
  }
  /** Put them there, stopped in the middle of something. */
  stand(c) {
    const e = this.S.caught.find((q) => q.k === this.key(c)); if (!e) return; const B = c.body, [clip, t] = POSE[e.k] || ['wave', 0.8];
    c.state = 'inside'; B.setNear?.(false); B.pos.set(e.x, this.G.world.floor(e.x, e.z), e.z); B.yaw = e.yaw; B.play('idle', { fade: 0 }); B.anim.setOverlay(clip, 0); if (B.anim.overlay) { B.anim.overlay.t = t; B.anim.overlay.w = 1; } B.setVisible(true); pose(B, 0.001); if (B.anim.overlay) B.anim.overlay.t = t; B.char.group.updateMatrixWorld(true);
  }
  /** Up again. how: 'fetched' or 'wound'. */
  free(k, how) {
    const G = this.G, c = this.c(k), S = this.S; S.caught = S.caught.filter((q) => q.k !== k); if (!c) return;
    c.stopped = c.caught = false; G.events.stopped = G.events.stopped.filter((e) => e.id !== c.dna.id || !e.still); const C = G.campaign.S; if (C.losses) C.losses = C.losses.filter((l) => !(l.key === k && l.still));
    c.body.overlay(null, 0.3); c.state = 'idle'; c.timer = 0; c.actKey = null; S.told[k] = G.day;
    if (how === 'wound') { c.placeForHour(G.hour); S.news.push(`${first(c)} walked out of the grey this morning, in the middle of a sentence, and wanted to know who’d moved the sun.`); }
    this.still._tell('out', k, how);
  }
  /** Those the edge has let go of. */
  _loose() { for (const e of [...this.S.caught]) if (e.hold !== this.G.day && this.still.metres(e) < this.still.true - 0.5) this.free(e.k, 'wound'); }
  _fetch(e) {
    const G = this.G, c = this.c(e.k), P = G.player; if (P.energy < 0.12) { G.toast('You haven’t a turn to spare, and you need what you have to get back.'); return; }
    P.energy -= 0.08; P.state = 'chat'; P.body.yaw = Math.atan2(e.x - P.pos.x, e.z - P.pos.z); P.body.play('exchange', { fade: 0.2 }); G.rumble(0.4, 0.2, 500); G.sound.click();
    G.later(900, () => {
      P.body.play('idle', { fade: 0.2 }); if (P.state === 'chat' && !G.dialog) P.state = 'free'; this.free(e.k, 'fetched'); this.S.out++; c.busy = true;
      const to = new THREE.Vector3(e.x, 0, e.z), d = to.clone().normalize().multiplyScalar(-1); let n = 0; while (this.still.near(to) < 3.5 && n++ < 80) to.addScaledVector(d, 0.5); G.world.resolve(to, 0.4);
      G.life.chatter.bark(c, 'And another thing. …Oh. Oh, no.', { loud: true }); c.runTo(to, 1.05, () => { c.release(); }); G.later(9000, () => { if (c.busy) c.release(); });
      G.bond(c, 9, 'still'); G.remember(c, { kind: 'still' }); G.toast(`${first(c)} blinks. <b>Run.</b>`);
    });
  }

  /* ------------------------------------------------------------ what can be done about it */

  interactables(offer, score) { for (const e of this.S.caught) offer(score(new THREE.Vector3(e.x, 0, e.z), 1.9) + 0.6, { label: `Give ${first(this.c(e.k))} a turn, and run`, act: () => this._fetch(e) }); }
  /** How far ahead to say so: at least until the next day that will be played. */
  get _ahead() { return Math.max(9, nextDayAfter(this.G.day) - this.G.day + 4); }
  /** Whose house goes within that time. */
  _soon(c) { const h = this._homeOf(c); if (!h || c.home !== h) return null; const n = (this.still.R - this._r(h)) * 100; return n > 0 && n <= this._ahead ? Math.ceil(n) : null; }
  _r(h) { return (h._stillR ??= this.still.places.find((p) => p.house === h) ? this._res(this.still.places.find((p) => p.house === h).m) : this._res(this.still.metres(h.door.outside))); }
  _res(m) { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const c = (a + b) / 2; if (this.still.edge(c) > m) b = c; else a = c; } return b; }
  options(c, ui) {
    const G = this.G, k = this.key(c), out = [], S = this.S; if (!k || G.day < 2) return out;
    const n = this._soon(c), lamp = k === 'bastien' && !S.told.bastien && !S.lamp && G.day >= 22 && this.still.days(this.still.by.north) < 28;
    if (n && STUBBORN.has(k) && !S.told[k] && S.asked[k] !== G.day) out.push([LEAVE.ask(n), () => { S.asked[k] = G.day; const ok = c.trust >= 2; if (ok) S.told[k] = G.day; ui.say(c, ok ? LEAVE.yes[k.length % 2] : LEAVE.no); if (ok) G.bond(c, 1, 'scene'); else G.toast(`${first(c)} would have to know you better than that.`); ui.refresh(); }]);
    if (lamp) out.push(['Don’t go up to the last lamp. Not now', () => { S.told.bastien = G.day; ui.say(c, 'How did you know I was — all right. ALL right. I’ll look at it from Weller House. With my hands in my pockets.'); ui.refresh(); }]);
    const stage = this.still.R > 0.72 ? 0 : this.still.R > 0.3 ? 1 : 2, O = OPINION[k]; if (O && (S.said ||= {})[k] !== stage && (G.day >= 6 || (G.loop?.life || 1) > 1)) out.push([ASK, () => { S.said[k] = stage; ui.say(c, O[stage]); ui.refresh(); }]);
    return out;
  }
  /** Who means to stay where it's coming, by name, with what to do about it: for the journal, and the page at bed. */
  atRisk() {
    const out = []; for (const c of this.G.citizens) { const k = this.key(c); if (!STUBBORN.has(k) || c.stopped || this.S.told[k] || this._must(c)) continue; const n = this._soon(c); if (n) out.push({ k, c, n, text: `<b>${c.name} isn’t going to leave ${this._homeOf(c).name}</b>, and the Stillness will be there in ${n} day${n === 1 ? '' : 's'}. Ask them where they’ll go: they’d listen to somebody they know a little.` }); }
    const b = this.c('bastien'), n = Math.ceil(this.still.days(this.still.by.north)); if (b && !b.stopped && !this.S.told.bastien && !this.S.lamp && n > 0 && n < 16 && this.G.day >= 22 && !this.G.stories.state.edge?.done) out.push({ k: 'bastien', c: b, n, text: `<b>Bastien Rook keeps going up to the last lamp in the north street, to look at it.</b> The Stillness will be there in ${n} day${n === 1 ? '' : 's'}. Tell them not to.` });
    return out;
  }
  /** At bed: those who'd be taken before the next day she plays. (Being told only here isn't warning enough: see `update`.) */
  risks(next) { const G = this.G; return this.atRisk().filter((r) => G.day + r.n <= next + 1).map((r) => (this.S.warned[r.k] ? r.text : `${r.text} They’ll most likely think better of it by themselves.`)); }
  journal() { return [...this.atRisk().map((r) => r.text.replace(/<\/?b>/g, '')), ...this.S.caught.map((e) => `${this.c(e.k)?.name} is in the Stillness, ${e.where}. Walk in, give them a turn, and run. You’ll have ${Math.round(this.still.limit)} seconds, wound as you are.`)]; }
  /** Overheard when it has come to the street ends (chatter.js asks). */
  overheard(two) { if (this.still.R > 0.6) return null; const l = two ? TALK : ALONE, i = Math.floor(Math.random() * l.length); return [`still${two ? 't' : 'a'}${i}`, two ? l[i] : [l[i]]]; }
  news() { const l = this.S.news.splice(0); return l.slice(-3); }

  update(dt, ctx) {
    if ((this._t = (this._t || 0) - dt) > 0 || dt <= 0) return; this._t = 1.5; this._lamp(); if (this.S.caught.some((e) => e.hold && e.hold !== this.G.day)) this._loose(); // left behind by a surge (move/surge.js)
    // the warnings, a few days ahead, and early enough in the day to do something about it
    const G = this.G; if (G.day < 6 || ctx.hour < 6.5 || ctx.hour > 15.5 || G.dialog || G.fadeTo) return;
    for (const r of this.atRisk()) { if (this.S.warned[r.k]) continue; this.S.warned[r.k] = G.day; G.toast(r.text, { danger: r.k }); break; }
  }

  /* ------------------------------------------------------------ saves */

  /** A jump to another day (playtest): whoever was caught is let go. */
  clear() { for (const e of this.S.caught) { const c = this.c(e.k); if (c) { c.stopped = c.caught = false; this.G.events.stopped = this.G.events.stopped.filter((x) => !x.still); } } this.reset(); }
  reset() { for (const [c, h] of this.home0) { c.home = h; c.caught = false; } this.S = fresh(); }
  save() { return this.S; }
  load(s) { for (const [c, h] of this.home0) { c.home = h; c.caught = false; } this.S = { ...fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; }
  /** Once people are where the clock says. */
  restore() { for (const e of this.S.caught) { const c = this.c(e.k); if (c) { c.stopped = c.caught = true; this.stand(c); } } }
}
