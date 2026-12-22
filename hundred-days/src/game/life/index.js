/**
 * Life on the plaza between the story's scenes.
 *
 *   activities.js  the table of what people do and where (read its header to add to it)
 *   held.js        things in their hands            sets.js      things that stand there while they do it
 *   manner.js      how each of them stands, looks about, greets, tires
 *   chatter.js     what they say to one another as the courier passes
 *   moments.js     small things that happen once      animals.js   the cat, the dog, the pigeons' crumbs
 *   ilse.js        the courier's own small habits
 *
 * Citizens (citizens.js) ask `outing` where to go when they have nothing particular to do, and tell `settle` when they
 * have reached a place. Whatever someone is doing is `c.doing`; Citizen._release() drops it, so every other system
 * (story, errands, falls, the clock, a conversation) gets people back the moment it asks, without knowing about this one.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { KEY_OF, personOf } from '../cast.js';
import { ACTS, PLACES, onAdd } from './activities.js';
import { Chalk, SETS, putSet } from './sets.js';
import { Manner } from './manner.js';
import { Chatter } from './chatter.js';
import { Moments } from './moments.js';
import { Animals } from './animals.js';
import { IlseHabits } from './ilse.js';

const PI = Math.PI;
const hasWord = (list, ...words) => { const s = ` ${list} `; return words.some((w) => w && s.includes(` ${w} `)); };
const inHours = ([a, b], h) => (a <= b ? h >= a && h < b : h >= a || h < b);
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** [midi note or null, beats] */
const TUNES = {
  squeeze: { inst: 'harm', beat: 0.3, gain: 0.16, chord: -12, notes: [[74, 2], [78, 1], [81, 2], [78, 1], [79, 1], [78, 1], [76, 1], [74, 3], [73, 2], [76, 1], [79, 2], [76, 1], [78, 1], [76, 1], [73, 1], [74, 3], [74, 2], [78, 1], [81, 2], [86, 1], [83, 1], [81, 1], [79, 1], [78, 3], [76, 1], [79, 1], [78, 1], [76, 2], [73, 1], [74, 3], [null, 3]] },
  fiddle: { inst: 'strings', beat: 0.42, gain: 0.17, notes: [[62, 3], [65, 1], [69, 2], [67, 1], [65, 1], [64, 3], [60, 1], [62, 4], [69, 3], [72, 1], [74, 2], [72, 1], [69, 1], [67, 3], [65, 1], [64, 4], [62, 2], [64, 1], [65, 1], [67, 2], [64, 2], [62, 6], [null, 4]] },
  organ: { inst: 'harm', beat: 0.24, gain: 0.17, chord: 7, notes: [[79, 1], [83, 1], [86, 1], [83, 1], [81, 1], [78, 1], [79, 2], [74, 1], [79, 1], [78, 1], [81, 1], [78, 1], [74, 1], [79, 2], [null, 1], [76, 1], [79, 1], [83, 1], [79, 1], [78, 1], [76, 1], [74, 2], [76, 1], [78, 1], [79, 1], [81, 1], [78, 1], [74, 1], [79, 3], [null, 1]] },
  waltz: { inst: 'mbox', beat: 0.8, gain: 0.05, notes: [[74, 1], [81, 1], [81, 1], [73, 1], [79, 1], [79, 1], [71, 1], [78, 1], [78, 1], [69, 1], [76, 1], [73, 1]] },
};
if (typeof location !== 'undefined' && /debug/.test(location.search)) window.L_ACTS = ACTS; // for the tools
export class Life {
  constructor(G) {
    this.G = G; this.places = []; this.group = new THREE.Group(); this.group.name = 'life'; G.world.group.add(this.group);
    this.sets = new Map(); this.chalks = new Map(); this.t = 0; this.S = this.fresh();
    this._build(PLACES); onAdd((list) => this._build(list));
    this.manner = new Manner(this); this.chatter = new Chatter(this); this.moments = new Moments(this); this.animals = new Animals(this); this.ilse = new IlseHabits(this);
  }
  fresh() { return { heard: {}, met: {}, cat: 0, last: {} }; }
  key(c) { return KEY_OF[c?.dna?.id]; }
  c(key) { return this.G.campaign.c(key); }

  /* ------------------------------------------------------------ places */

  _build(list) {
    const W = this.G.world; let blocked = false;
    for (const p of list) {
      let x, z, yaw;
      if (p.b) {
        const b = W.buildings.find((q) => q.name === p.b); if (!b) continue;
        const v = W._localPos(b, p.at[0], p.at[1]); x = v.x; z = v.z; yaw = b.yaw + { wall: PI, out: 0, left: -PI / 2, right: PI / 2 }[p.face || 'wall'];
      } else { [x, z] = p.xz; yaw = Math.atan2(p.to[0] - x, p.to[1] - z); }
      const pos = new THREE.Vector3(x, 0, z), s = { id: `life${this.places.length}`, kind: p.seat ? 'seat' : 'stand', group: p.group, pos, yaw, seatY: p.seat, approach: p.seat ? pos.clone().add(new THREE.Vector3(Math.sin(yaw) * 0.36, 0, Math.cos(yaw) * 0.36)) : pos, occupant: null, def: p, life: true };
      this.places.push(s);
      if (!p.set) continue;
      if (/^chalk|hopscotch/.test(p.set)) { const at = p.to; this.chalks.set(s, new Chalk(this.group, at[0], at[1], yaw, p.set)); continue; }
      const S = SETS[p.set], own = S.own, at = p.to && !own ? p.to : [x, z], m = putSet(p.set, this.group, at[0], at[1], yaw); m.visible = !!p.always; s.set = m; s.cold = S.cold;
      if (S.block) { W.obstacles.push({ x: at[0], z: at[1], r: S.block, life: s, x0: at[0] }); blocked = true; }
      if (p.seat) for (const q of list) if (q.group === p.group && q.seat) W.obstacles.push({ x: q.xz[0], z: q.xz[1], r: 0.16, bench: true });
    }
    this._groups = null;
    if (blocked) W._buildNav(); // the paths go round what has been put down
  }
  _of(group) { return (this._groups ||= new Map()).get(group) || (this._groups.set(group, [...this.places.filter((s) => s.group === group), ...this.G.world.stations.filter((s) => s.group === group)]), this._groups.get(group)); }
  _free(group, c) { const st = this.G.still; return this._of(group).filter((s) => !s.occupant && !(st && st.near(s.pos) < 1.2) && (!s.cold || this.cold)); }
  get cold() { const W = this.G.weather; return this.G.day >= 82 || W.snow > 0.05 || (this.G.day >= 55 && (this.G.hour > 18.5 || this.G.hour < 7)); }
  get wet() { return this.G.weather.raining || this.G.weather.level > 0.3; }

  /* ------------------------------------------------------------ choosing */

  may(a, c) {
    const G = this.G, k = this.key(c), h = G.hour;
    if (a.who && !hasWord(a.who, c.arch, c.scheduleName, k)) return false;
    if (a.not && hasWord(a.not, c.arch, k)) return false;
    if (a.h && !inHours(a.h, h)) return false;
    if (a.day && !(G.day >= a.day[0] && G.day <= a.day[1])) return false;
    if (a.air === 'dry' && (this.wet || G.weather.snow > 0.4)) return false;
    if (a.air === 'cold' && !this.cold) return false;
    if (a.air === 'wet' && !G.weather.raining) return false;
    return !a.when || !!a.when(c, G);
  }
  _pick(c, list) { // [name, act, weight]; what somebody did last is less likely than what they haven't
    let sum = 0; for (const e of list) { e[2] = (e[1].w ?? 1) * (c.lately?.includes(e[0]) ? 0.18 : 1); sum += e[2]; }
    let r = c.rng.next() * sum; for (const e of list) if ((r -= e[2]) <= 0) return e;
    return list[list.length - 1];
  }
  _did(c, name) { (c.lately ||= []).push(name); if (c.lately.length > 3) c.lately.shift(); }

  /** Where someone with nothing particular to do goes next: { station }, { trip } or null for a plain walk. */
  outing(c, act) {
    const G = this.G; if (c.low || G.world.roomAt(c.pos.x, c.pos.z)) return null; // (over the canal they have their own places to go: quarter/)
    const only = act.group === 'lamps' ? 'lamps' : act.kind === 'patrol' ? 'patrol' : null, R = G.reserveNow();
    if (only === 'lamps') { const t = this._lampRound(c); if (t) return t; const s = this._free('post')[0]; return s ? { station: s } : null; }
    // running low: a bench, more and more often
    if (!only && c.rng.next() < Math.max(0, 0.62 - R) * (c.arch === 'youth' ? 0.4 : 0.9) * (this.wet ? 0 : 1)) { const s = this._near(this._free('bench'), c); if (s) return { station: s }; }
    if (!only && c.rng.next() < 0.3) { const v = this.manner.visit(c); if (v) return v; }
    if (!only && G.events.stopped.length && !this.wet && G.hour < 17 && c.rng.next() < 0.3) { const f = this._mourn(c); if (f) return f; }
    if (c.rng.next() < 0.16) return null;
    const list = []; for (const [name, a] of Object.entries(ACTS)) if (a.out && (a.only || null) === only && this.may(a, c) && this._room(a, c)) list.push([name, a, 1]);
    if (!list.length) return null;
    const [name, a] = this._pick(c, list); this._did(c, name);
    if (a.trip) return { trip: this._trip(c, name, a) };
    const s = this._near(a.at.split(' ').flatMap((g) => this._free(g)), c); if (!s) return null;
    return { station: s, chosen: name };
  }
  _room(a, c) { return (a.trip || (a.at ? [a] : [])).every((q) => q.at === 'any' || q.at.split(' ').some((g) => this._free(g).length)); }
  _near(list, c) { let best = null, bd = Infinity; for (const s of list) { const d = s.pos.distanceTo(c.pos) * (0.5 + c.rng.next()); if (d < bd) { bd = d; best = s; } } return best; }
  _trip(c, name, a) {
    const used = new Set(), stops = a.trip.map((q) => {
      if (q.at === 'any') return { ...q, pos: this.G.world.randomPoint(c.rng), yaw: null, t: 0 };
      const l = q.at.split(' ').flatMap((g) => this._free(g)).filter((s) => !used.has(s)), s = c.rng.next() < 0.5 ? this._near(l, c) : l[Math.floor(c.rng.next() * l.length)]; if (!s) return null;
      used.add(s); return { ...q, place: s, pos: s.approach, yaw: s.yaw };
    }).filter(Boolean);
    return { name, a, stops, over: a.over, run: a.run, slow: a.slow };
  }

  /* ------------------------------------------------------------ doing */

  /** Someone has come to a station (or was put there). chosen: the act they came for. */
  settle(c, s, act, instant = false, chosen = c.chosen) {
    c.chosen = null; if (this.G.world.roomAt(s.pos.x, s.pos.z) || act.kind === 'spot' || act.kind === 'recharge' || c.busy) return;
    const a = chosen && ACTS[chosen];
    if (a) return this._perform(c, chosen, a, s, instant);
    this._routine(c, s, act, instant);
  }
  _routine(c, s, act, instant) {
    const list = []; for (const [name, a] of Object.entries(ACTS)) if (a.at && !a.only && hasWord(a.at, s.group) && (!a.out || s.life) && (!a.front || this._front(s)) && this.may(a, c)) list.push([name, a, 1]);
    if (!list.length) return;
    const [name, a] = this._pick(c, list); this._did(c, name); this._perform(c, name, a, s, instant);
  }
  _perform(c, name, a, s, instant) {
    const B = c.body, t = a.t ? c.rng.range(a.t[0], a.t[1]) : 12, was = c.doing;
    if (was?.set && was.set !== this._setFor(a, s)) was.set.visible = false;
    c.doing = { name, a, s, t: instant ? t * c.rng.next() : t, age: 0 };
    if (a.shift || a.front || was?.at) { // a step along the bench, or out from behind it
      const [l, f] = a.shift || (a.front && this._front(s)) || [0, 0], x = s.pos.x + Math.cos(s.yaw) * l + Math.sin(s.yaw) * f, z = s.pos.z - Math.sin(s.yaw) * l + Math.cos(s.yaw) * f, d = Math.hypot(x - B.pos.x, z - B.pos.z);
      c.doing.at = true;
      if (instant || d < 0.03) { B.pos.x = x; B.pos.z = z; } else if (d > 0.7 && s.kind !== 'seat') c.doing.going = new THREE.Vector3(x, 0, z); else if (s.kind !== 'seat') c.doing.slide = { x, z, d, k: 0, x0: B.pos.x, z0: B.pos.z };
    }
    const set = this._setFor(a, s); if (set) { set.visible = true; c.doing.set = set; }
    if (c.doing.going) this._go(c); else if (c.doing.slide) { B.overlay(null, 0.2); if (B.anim.base.name !== 'idle') B.play('idle', { fade: 0.25 }); } else this._play(c, instant);
    if (a.with) this._ring(c, name, s);
  }
  /** On foot to where the act is done: further than a step. */
  _go(c) { const d = c.doing; c.body.overlay(null, 0.3); c._walk(d.going, () => { if (c.doing === d) c._turnTo(d.s.yaw, () => { if (c.doing !== d) return; d.going = null; d.age = 0; c.state = 'station'; this._play(c, false); }); }); }
  /** [left, ahead] of a counter's keeper: a clear spot at its end or before it, off the customers' own place; null if there is none. */
  _front(s) {
    if (s.front !== undefined) return s.front; const W = this.G.world, cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), near = W.stations.filter((q) => q !== s && Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z) < 4); s.front = null;
    for (const [l, f] of [[1.6, 1.45], [-1.6, 1.45], [1.25, 2.0], [-1.25, 2.0], [1.05, 2.1], [-1.05, 2.1]]) { const x = s.pos.x + cy * l + sy * f, z = s.pos.z - sy * l + cy * f; if ([0, 1, 2, 3, 4, 5, 6, 7, 8].some((i) => W.field.floor(x + (i && Math.cos(i * 0.785) * 0.33), z + (i && Math.sin(i * 0.785) * 0.33), 1.6) > 0.08)) continue; if (W.inWalkable(x, z, 0.3) && !W.obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.27) && !near.some((q) => Math.hypot(q.pos.x - x, q.pos.z - z) < 0.72)) { s.front = [l, f]; break; } }
    return s.front;
  }
  _play(c, instant) {
    const { a, s } = c.doing, B = c.body, own = a.own && CLIPS[c.act?.clip], base = a.clip || (own && !own.upper ? c.act.clip : s.kind === 'seat' ? 'sit' : 'idle');
    if (B.anim.base.name !== base) B.play(base, { fade: instant ? 0 : 0.45, from: CLIPS[base].loop && instant ? c.rng.next() * (CLIPS[base].dur || 1) : 0 });
    B.overlay(a.over || (own?.upper ? c.act.clip : null), instant ? 0 : 0.5);
  }
  _setFor(a, s) {
    if (!a.set) return a.draw || !s.set || s.def.always ? null : s.set;
    const key = `${a.set}|${s.id}`; let m = this.sets.get(key);
    if (!m) { const [l, f] = a.shift || [0, 0], x = s.pos.x + Math.cos(s.yaw) * l + Math.sin(s.yaw) * f, z = s.pos.z - Math.sin(s.yaw) * l + Math.cos(s.yaw) * f; m = putSet(a.set, this.group, x, z, s.yaw); this.sets.set(key, m); }
    return m;
  }
  /** Places to stand and listen, while there is something to listen to. */
  _ring(c, name, s) {
    const W = this.G.world, group = 'round:' + name, list = this._of(group); list.forEach((q) => { if (q.occupant) q.occupant = null; }); list.length = 0;
    for (let i = 0; i < c.doing.a.with; i++) {
      const a = s.yaw + (i - (c.doing.a.with - 1) / 2) * 0.62, r = 1.75 + (i % 2) * 0.35, pos = new THREE.Vector3(s.pos.x + Math.sin(a) * r, 0, s.pos.z + Math.cos(a) * r);
      if (!W.inWalkable(pos.x, pos.z, 0.4) || W.obstacles.some((o) => Math.hypot(o.x - pos.x, o.z - pos.z) < o.r + 0.3)) continue;
      list.push({ id: `${group}${i}`, kind: 'stand', group, pos, approach: pos, yaw: a + PI, occupant: null, life: true, host: c });
    }
  }

  /** Several stops, one after another. */
  start(c, trip, instant = false) {
    c._release(); c.doing = { name: trip.name, a: trip.a, trip, i: -1, t: 0, age: 0 };
    if (trip.a.pair) this.manner.pairUp(c);
    if (instant) { const q = trip.stops[0]; if (q) c.body.pos.copy(q.pos); if (q?.yaw != null) c.body.yaw = q.yaw; }
    this._leg(c);
  }
  _leg(c) {
    const d = c.doing, T = d.trip, q = T.stops[++d.i]; if (!q) return this._finish(c);
    if (q.place) { if (q.place.occupant && q.place.occupant !== c) return this._finish(c); if (c.claim) c.claim.occupant = null; c.claim = q.place; q.place.occupant = c; }
    const over = d.i || !T.a.trip?.[0]?.clip ? T.over : null; d.phase = 'walk'; d.age = 0;
    c._walk(q.pos, () => { if (c.doing !== d) return; q.yaw == null ? this._stop(c, q) : c._turnTo(q.yaw, () => c.doing === d && this._stop(c, q)); }, T.run);
    if (T.slow || T.speed) c.speed *= T.slow || T.speed;
    c.body.overlay(over, 0.35);
  }
  _stop(c, q) {
    const d = c.doing; d.phase = 'stop'; d.t = q.t || 0; c.state = 'station';
    if (q.clip) { c.body.overlay(null, 0.15); c.body.play(q.clip, { fade: 0.2 }); } else if (q.t) { c.body.play('idle', { fade: 0.3 }); }
    if (q.over) c.body.overlay(q.over, 0.35);
    q.then?.(c, q);
    if (!q.t) this._leg(c);
  }
  _finish(c) { c._release(); c.state = 'idle'; c.timer = c.rng.range(0.6, 3); if (c.body.anim.base.name !== 'idle') c.body.play('idle', { fade: 0.35 }); }
  /** Citizen._release(): whatever they were at is over. */
  drop(c) {
    const d = c.doing; c.chosen = c.fid = null; if (!d) return; c.doing = null;
    if (d.set) d.set.visible = false;
    if (d.trip) for (const q of d.trip.stops) if (q.place?.occupant === c) q.place.occupant = null;
    d.trip?.end?.(c, d);
  }
  /** After a conversation: back to it, if it is still there to go back to. */
  resume(c) {
    const d = c.doing; if (!d) return false;
    if (d.trip) { d.i--; if (d.phase === 'stop' && d.t > 0.5) { d.i++; this._stop(c, { ...d.trip.stops[d.i], t: d.t }); } else this._leg(c); return true; }
    if (d.going) { this._go(c); return true; }
    c.state = d.s.kind === 'seat' ? 'seated' : 'station'; c.body.yaw = d.s.yaw; this._play(c, false); return true;
  }

  /** The evening round: the eight lamps by the Heartwell, by hand. */
  _lampRound(c) {
    const G = this.G, W = G.world, h = G.hour, dawn = h > 4.8 && h < 7; if (!dawn && (!this.lampNight() || h < 17.6 || h > 20.4)) return null;
    const left = W.lamps.map((l, i) => [l, i]).filter(([l]) => l.fed && (dawn ? !l.dark && l.lit : l.dark)); if (!left.length) return null;
    const a0 = Math.atan2(c.pos.z, c.pos.x), turn = (l) => ((Math.atan2(l.z, l.x) - a0) % (2 * PI) + 2 * PI) % (2 * PI);
    left.sort((a, b) => turn(a[0]) - turn(b[0]));
    const stops = left.map(([l]) => { const r = Math.hypot(l.x, l.z), k = (r + 0.62) / r, pos = new THREE.Vector3(l.x * k, 0, l.z * k); return { pos, yaw: Math.atan2(l.x - pos.x, l.z - pos.z), clip: 'lightLamp', t: 2.5, then: () => { l.kindle = 1.25; l.out = dawn; } }; });
    return { trip: { name: 'lamps', a: ACTS.lamps, stops, over: 'carryPole', speed: 1.12 } };
  }
  /** Nights when the lamps wait for somebody: not while the courier has the flame, nor on Lantern Night or the last evening. */
  lampNight() { const G = this.G, L = G.action.lamprun; return G.day < 100 && G.day !== 50 && !L.run && !!G.projects.watchC && !G.projects.watchC.stopped; }
  /** (If nobody comes they catch by themselves, one after another.) */
  _lamps(dt) {
    const G = this.G, h = G.hour, w = G.projects.watchC, on = this.lampNight() && h > 16 && h < 20.5 && w && w.state !== 'rundown' && !w.busy && G.wait?.on !== true;
    for (const l of G.world.lamps) if (l.fed) { if (l.kindle > 0) { l.kindle -= dt; if (l.kindle <= 0) { l.dark = !!l.out; l.fresh = G.day; if (l.out) continue; this.noise('mend', l.x, l.z, { gain: 0.06, rate: 1.5, ref: 4 }); } } else if (l.dark && !on && !(l.out && h < 7.5)) { l.out = false; l.kindle = 0.2 + Math.random() * 2.5; } else if (on && !l.dark && l.fresh !== G.day && h < 17.8) l.dark = true; }
  }

  /* ------------------------------------------------------------ every frame */

  /** Nothing here may ever stop the game: a fault is reported once, and the frame goes on. */
  update(dt, ctx) { try { this._update(dt, ctx); } catch (e) { if (this._err !== e.message) { this._err = e.message; console.error('life', e); } } }
  _update(dt, ctx) {
    const G = this.G; this.t += dt; this.frame = ctx.frame;
    if (dt > 0) for (const c of G.citizens) { const d = c.doing; if (!d || c.chatWith || c.stopped) continue; this._step(c, d, dt); }
    if (ctx.frame % 15 === 0) this._slow(ctx);
    this._lamps(dt);
    if (this._sparks?.length) this._sparks = this._sparks.filter((m) => { m.life -= dt; m.position.y += dt * 0.6; m.scale.setScalar(Math.max(0.01, m.life)); if (m.life > 0) return true; m.parent.remove(m); return false; });
    for (const c of G.citizens) { const a = c.doing?.a, q = c.state === 'station' && a; if (!q) continue; if (a.tune) this.tune(a.tune, c.pos, dt); if (a.kneel && a.kneel.state !== 'rundown') { c.eye = { at: a.kneel, t: 3 }; this._finish(c); } }
    this.manner.update(dt, ctx); this.moments.update(dt, ctx); this.chatter.update(dt, ctx); this.animals.update(dt, ctx); this.ilse.update(dt, ctx);
  }
  _step(c, d, dt) {
    d.age += dt;
    if (d.trip) {
      if (d.phase === 'stop') { if (c.state === 'station' && (d.t -= dt) <= 0) this._leg(c); } else if (d.age > 45) this._finish(c); // lost
      return;
    }
    if (c.state !== 'station' && c.state !== 'seated') return;
    if (d.slide) { const q = d.slide, B = c.body; q.k = Math.min(1, q.k + dt / Math.max(0.35, q.d * 1.6)); const k = q.k * q.k * (3 - 2 * q.k); B.pos.x = q.x0 + (q.x - q.x0) * k; B.pos.z = q.z0 + (q.z - q.z0) * k; if (q.k >= 1) { d.slide = null; this._play(c, false); } return; }
    if (d.a.cloth) { const m = this._covers().find((q) => q.s === d.s); if (m && d.age > 1.1) this._cover(m, Math.max(0, Math.min(1, m.k + d.a.cloth * dt * 0.6))); }
    if (d.a.draw) { const k = this.chalks.get(d.s); if (k && d.a.clip === 'chalk') k.set(Math.max(k.k, Math.min(1, d.age / 11))); else if (k) k.set(1); }
    if (d.s.host && d.s.host.doing?.a.with === undefined) d.t = Math.min(d.t, 1 + c.rng.next()); // the playing has stopped
    if ((d.t -= dt) > 0) return;
    if (d.a.out && c.act?.kind !== 'stand' && !(c.act?.kind === 'seat')) return d.s.kind === 'seat' ? this._rise(c) : this._finish(c);
    if (d.s.kind === 'seat' && c.act?.kind === 'wander' && c.rng.next() < 0.5) return this._rise(c); // rested enough
    this._routine(c, d.s, c.act || {}, false); if (c.doing === d) d.t = 8;
  }
  _rise(c) { c._release(); c.state = 'standup'; c.body.play('standUp', { fade: 0.25 }); }
  /** Four times a second at most: weather and night change what is out. */
  _slow(ctx) {
    if (!this._drawn) { this._drawn = true; for (const k of this.chalks.values()) k.set(k.k); } // (shown until now so that it is compiled with everything else)
    const G = this.G, wet = this.wet, cold = this.cold;
    for (const m of this._covers()) if (this.stallWants(m.s) && (G.hour > 18.9 || G.hour < 6 || (G.hour > 8.4 && G.hour < 17)) && !(m.s.occupant?.doing?.a.cloth) && !this.moments.seen(m.position)) this._cover(m, m.k > 0.5 ? 0 : 1);
    for (const s of this.places) if (s.cold && s.set) { const on = cold; if (s.set.visible !== on) s.set.visible = on; }
    for (const o of G.world.obstacles) if (o.life?.cold) o.x = cold ? o.x0 : 1e5; // out of the way when it isn't there
    if (wet || G.weather.snow > 0.3) for (const k of this.chalks.values()) if (k.k) k.set(k.k - 0.03);
    if (wet !== this._wet) { this._wet = wet; if (wet) for (const c of G.citizens) if (c.doing?.a.air === 'dry' && !c.chatWith && !c.busy) c.doing.s?.kind === 'seat' ? this._rise(c) : this._finish(c); }
  }

  /** Somebody has fallen: heads turn, and one who has their hands free goes to them. */
  fell(c) {
    this.manner.glance(c.pos, 12, c, 5); const G = this.G; if (G.world.roomAt(c.pos.x, c.pos.z)) return;
    let best = null, bd = 9; for (const o of G.citizens) if (o !== c && this.moments.free(o) && !this.manner.feud(o, c)) { const d = o.pos.distanceTo(c.pos) * (this.manner.tied(o, c) ? 0.5 : 1); if (d < bd) { bd = d; best = o; } }
    if (!best) return; const y = c.body.yaw, side = Math.cos(y) * (best.pos.x - c.pos.x) - Math.sin(y) * (best.pos.z - c.pos.z) > 0 ? 1 : -1, p = new THREE.Vector3(c.pos.x + Math.cos(y) * 0.95 * side, 0, c.pos.z - Math.sin(y) * 0.95 * side); G.world.resolve(p, 0.25);
    this.chatter.fallen(best);
    this.start(best, { name: 'kneel', a: { say: 'staying with them', trip: [], kneel: c }, run: 0.7, stops: [{ pos: p, yaw: Math.atan2(c.pos.x - p.x, c.pos.z - p.z), clip: 'kneelBy', t: 40 }] });
  }

  /** A tune in the plaza: a few notes at a time from the bank of instruments (sound/), from where it is played. */
  tune(name, at, dt, level = 1) {
    const S = this.G.sound, T = (this.tunes ||= {})[name] ||= { i: 0, t: 0 }; if (!S?._live || !S.scape.ear || !TUNES[name] || this.G.speed > 1) return; if ((T.t -= dt) > 0) return;
    const U = TUNES[name], [m, len] = U.notes[T.i++ % U.notes.length]; T.t += len * U.beat; if (T.t < -0.5) T.t = 0; if (m == null) return;
    if (!S.bank.has(U.inst)) { S.bank.want(U.inst); return; } const p = S.scape.place(at.x, at.z, 5);
    for (const [d, g] of U.chord ? [[0, 1], [U.chord, 0.45]] : [[0, 1]]) { const n = S.bank.note(U.inst, m + d); if (n) S.mix.play(n.buf, { rate: n.rate * S.sag, gain: U.gain * g * level * p.g, pan: p.pan, lp: p.lp, dur: len * U.beat * 0.92, rel: 0.18, to: S.mix.out, pri: 2 }); }
  }
  quiet() { this.tunes = {}; }
  /** A sound from somewhere on the plaza. */
  noise(name, x, z, o) { const S = this.G.sound; if (S?._live && S.scape.ear) S.scape.at(name, x, z, o); }
  /** A few lights going up from where candles were. */
  sparks(p, y) { const G = this.G; this._sparks ||= []; for (let i = 0; i < 7; i++) { const m = putSet('ember', this.group, p.x + (Math.random() - 0.5) * 0.25, p.z + (Math.random() - 0.5) * 0.25, 0); m.position.y = y; m.life = 1.2 + Math.random(); this._sparks.push(m); } void G; }

  /**
   * Cloths over the stalls: drawn over in the evening and taken off in the morning by whoever keeps the stall, and one of
   * them, in the end, for good (S.shut). If nobody comes to do it, it is done while the courier isn't looking.
   */
  _covers() { return (this.covers ||= this._of('stall').map((s) => { const m = putSet('cover', this.group, s.pos.x + Math.sin(s.yaw) * 0.75, s.pos.z + Math.cos(s.yaw) * 0.75, s.yaw), h = this.G.hour; m.k = h > 7.4 && h < 18.3 ? 0 : 1; m.s = s; this._cover(m, m.k); return m; })); }
  _cover(m, k) { m.k = k; m.visible = k > 0.02; const e = k * k * (3 - 2 * k); m.scale.set(1, 0.86 + 0.14 * e, Math.max(0.02, e)); m.position.x = m.s.pos.x + Math.sin(m.s.yaw) * (0.75 - 0.48 * (1 - e)); m.position.z = m.s.pos.z + Math.cos(m.s.yaw) * (0.75 - 0.48 * (1 - e)); }
  /** 1 if the stall somebody is standing at ought to be covered and isn't, -1 the other way about, 0 if it is as it should be. */
  stallWants(s) { const l = this._covers(), i = l.findIndex((m) => m.s === s), h = this.G.hour; if (i < 0) return 0; const on = this.S.shut === i || h < 7 || h > 17.4; return on && l[i].k < 0.5 ? 1 : !on && l[i].k > 0.5 ? -1 : 0; }
  shut(i) { this.shutAt = i; }
  coverStep(dt) { const m = this._covers()[this.shutAt]; if (m && m.k < 1) this._cover(m, Math.min(1, m.k + dt * 0.6)); }
  _kept() { // what stays from one day to the next: a covered stall, a snowman, flowers where somebody lived
    const S = this.S, G = this.G, h = G.hour; this._covers().forEach((m, i) => this._cover(m, S.shut === i || h < 7.4 || h > 18.3 ? 1 : 0));
    this.keepSnowman();
    for (const m of this.posies || []) m.parent?.remove(m); this.posies = [];
    for (const e of G.events.stopped) { if (G.day <= e.day) continue; const c = G.citizens.find((q) => q.dna.id === e.id), at = c.home ? c.home.door : null, p = at ? at.stand : G.world.noticeBoard.pos, y = at ? at.yaw : G.world.noticeBoard.yaw + PI, m = putSet('posy', this.group, p.x + Math.cos(y) * 0.62 + Math.sin(y) * 0.2, p.z - Math.sin(y) * 0.62 + Math.cos(y) * 0.2, y + 2); m.who = e.id; m.visible = !!S.flowers?.[e.id]; this.posies.push(m); }
  }
  keepSnowman() { const S = this.S, G = this.G; if (!S.snowman || G.day < S.snowman[0] || G.weather.snow < 0.12) { if (this.anselm) this.anselm.visible = false; return; } const [, x, z] = S.snowman; this.anselm ||= putSet('snowman', this.group, x, z, 0); this.anselm.position.set(x, 0, z); this.anselm.rotation.y = Math.atan2(-x, -z); this.anselm.visible = true; }
  /** Flowers at a door: one friend, some mornings. */
  _mourn(c) {
    const G = this.G, S = this.S, k = this.key(c); for (const e of G.events.stopped) {
      const o = G.citizens.find((q) => q.dna.id === e.id), last = S.flowers?.[e.id]; if (G.day <= e.day || (last && G.day - last < 4) || !(personOf(c)?.gone?.[KEY_OF[e.id]] || this.manner.tied(c, o)) || this.manner.feud(c, o) && !personOf(c)?.gone?.[KEY_OF[e.id]]) continue;
      const m = this.posies?.find((q) => q.who === e.id); if (!m) continue; const p = m.position.clone(), out = o.home ? o.home.door.outside : G.world.noticeBoard.pos.clone().multiplyScalar(0.93), d = Math.hypot(out.x - p.x, out.z - p.z) || 1; p.x += (out.x - p.x) / d * 0.55; p.z += (out.z - p.z) / d * 0.55;
      (S.flowers ||= {})[e.id] = G.day; void k;
      return { trip: { name: 'mourn', a: { say: `leaving flowers for ${personOf(o).name.split(' ')[0]}`, trip: [] }, stops: [{ pos: p, yaw: Math.atan2(m.position.x - p.x, m.position.z - p.z), clip: 'layFlowers', t: 8.8, then: () => G.later(3000, () => { m.visible = true; }) }] } };
    } return null;
  }

  /* ------------------------------------------------------------ the rest of the game */

  /** What the conversation panel says they are doing, or null. */
  says(c) { return c.doing?.a.say || null; }
  /** Somebody opens a stall, or shuts it. */
  newDay() { this._kept(); for (const k of this.chalks.values()) k.set(k.k > 0.3 ? k.k - 0.45 : 0); for (const l of this.G.world.lamps) { l.dark = l.out = false; l.kindle = l.fresh = 0; } this.moments.newDay(); this.chatter.newDay(); this.animals.newDay(); }
  cancel() { this.moments.cancel(); this.manner.cancel(); }
  interactables(offer, score) { if (this.G.room) return; this.moments.interactables(offer, score); this.animals.interactables(offer, score); }
  save() { return this.S; }
  load(s) { this.S = { ...this.fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; }
  reset() { this.S = this.fresh(); for (const k of this.chalks.values()) k.set(0); this.cancel(); }
}
export { flat, personOf };
