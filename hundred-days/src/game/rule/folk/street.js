/**
 * What it does to a street when somebody has the say of it: where people keep to and how they hold themselves, who stops talking when she
 * walks up, who crosses the road, whose door closes, who has kept her a chair; and what is wrong with each city, late on, on people's faces.
 *
 *   the Watch's       a straight queue, morning and afternoon; those below the line keep to the walls with their collars held; indoors by half past eight
 *   the Same Share's  everybody at one table, noon and evening. From day 70, at four in the afternoon, whole benches of them stop, all at once
 *   the Menders'      somebody in the cots; and from day 70 people limp while a Mender's looking, and the Menders nod off on their feet
 */
import * as THREE from 'three';
import { F as FIN, tint } from '../../city/kit.js';
import { cutThing, stand } from '../../life/cut.js';
import { KEYS, KEY_OF } from '../../cast.js';
import { MEMBERS, sideOf } from '../../sides/nodes.js';
import { seen } from '../../strands/stage.js';
import { PASSING } from './words.js';
import { V, flat, wrap, yawTo } from './scene.js';
import { onList } from './sentry.js';

const CURFEW = 20.5;
const chair = (k) => { k.use(tint(FIN.wood, '#8a6240')); k.rbox(0, 0.44, 0, 0.42, 0.04, 0.4, 0.014, true); for (const y of [0.66, 0.84]) k.rbox(0, y, -0.2, 0.38, 0.09, 0.03, 0.01, true); k.use(tint(FIN.wood, '#6a4a34')); for (const s of [-1, 1]) { k.tube([[s * 0.17, 0.42, 0.16], [s * 0.19, 0, 0.18]], 0.018, 5); k.tube([[s * 0.17, 0.93, -0.21], [s * 0.17, 0.44, -0.18], [s * 0.19, 0, -0.2]], 0.018, 5); } };

export class Street {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.plan = new Map(); this.t = 0; this.limp = new Map(); this.stoppedAt = 0; this.doors = new Map(); this.chair = null; this.chaired = 0; this.naps = []; this.said = {}; }
  get who() { return this.folk.rule.who; }
  get stage() { return this.folk.rule.stage; }
  key(c) { return KEY_OF[c.dna.id]; }

  /* ------------------------------------------------------------ where people are */

  change() { this.cancel(); this._plan(); }
  newDay() { this.said = {}; this.doors.clear(); this._plan(); }
  /** Who is where today, on the city's account. Everybody else, and every other hour, is their own. */
  _plan() {
    const G = this.G, P = this.plan, day = G.day, w = this.who, R = this.folk.rule; P.clear(); if (this.stage < 2 || !w || day >= 100) return; const C = G.campaign, put = (k, h0, h1, act) => { if (!P.has(k)) P.set(k, []); P.get(k).push([h0, h1, act]); }, up = (id) => R.place(id)?.up;
    const here = KEYS.filter((k) => { const c = C.c(k); return c && !c.stopped; }), turn = (k, n) => (KEYS.indexOf(k) * 7 + day * 5 + n) % 24, noon = G.events.isRitualDay(day) ? 13.3 : 12.5;
    if (w === 'watch') {
      if (up('line:0')) { const l = here.filter((k) => !C.c(k).low && !['vesna', 'rosamund', 'casimir', 'corra'].includes(k)).sort((a, b) => turn(a, 0) - turn(b, 0)); l.slice(0, 5).forEach((k, i) => put(k, 7.6, 9.4, `spot:rule~line.${i}`)); l.slice(5, 9).forEach((k, i) => put(k, 14.2, 15.8, `spot:rule~line.${i}`)); }
      if (day !== 50) { const at = {}; for (const k of here) if (!['rosamund', 'vesna'].includes(k) && C.c(k).home) { const n = C.c(k).home.name, i = (at[n] = (at[n] ?? -1) + 1); put(k, CURFEW - 0.2 + i * 0.3, 24, 'home'); } } // (one at a time through each door)
    }
    if (w === 'share' || w === 'all') if (up('seat:0')) { const l = [...here].sort((a, b) => turn(a, 1) - turn(b, 1)); l.slice(0, 16).forEach((k, i) => { put(k, noon + (i % 5) * 0.08, 14.7 + (i % 4) * 0.1, `spot:rule~seat.${i}`); if (day !== 50 && w === 'share') put(k, 18.2 + (i % 5) * 0.08, 19.8, `spot:rule~seat.${(i * 5 + 3) % 16}`); if (this.stage >= 3 && w === 'share' && i < 12) put(k, 15.1 + (i % 4) * 0.1, 16.9 + (i % 3) * 0.1, `spot:rule~seat.${(i * 3 + 1) % 16}`); }); }
    if (w === 'mend' && up('cot:0')) here.filter((k) => !C.c(k).low && !MEMBERS.mend.includes(k)).sort((a, b) => turn(a, 2) - turn(b, 2)).slice(0, 3).forEach((k, i) => put(k, 9.5 + i * 0.7, 16 + i * 0.6, `spot:rule~cot.${i}`));
  }
  override(c, hour) {
    if (c.doing?.R?.folk) return null; // (in the middle of being asked something)
    const l = this.plan.get(this.key(c)), rest = this.folk.hold.rests; if (rest && rest.id === c.dna.id) { if (rest.day === this.G.day && hour < rest.to) return rest.spot; this.folk.hold.rests = null; }
    if (!l) return null; for (const [a, b, act] of l) if (hour >= a && hour < b) { if (act !== 'home' && this.G.weather.raining) return null; return act; } return null;
  }
  /** Those it leaves out: they keep to the walls. */
  out(c) { const k = this.key(c); return this.stage >= 2 && this.who === 'watch' && k && !onList(k, this.G.campaign.S) && !c.low; }
  /** Somewhere to stroll to, for them; null for everybody else. */
  point(c) { if (!this.out(c)) return null; const W = this.G.world; for (let i = 0; i < 24; i++) { const a = c.rng.next() * 6.283, r = 14.4 + c.rng.next() * 2.4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (W.inWalkable(x, z, 0.5) && W.obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + 0.5) && !(W.still?.near(V(x, z)) < 1.2)) return V(x, z); } return null; }
  /** Under whatever else the arms do (life/manner.js): a collar held shut, going by a wall. */
  bearing(c) { return c.state === 'walk' && this.out(c) && !c.doing?.trip?.over && this.G.hour > 6 ? 'huddle' : null; }

  /* ------------------------------------------------------------ every frame, or five times a second */

  update(dt, ctx) {
    if (this.chair) this._chair(dt); for (const n of this.naps) this._nap(n, dt); if (this.naps.length) this.naps = this.naps.filter((n) => !n.over);
    if ((this.t -= dt) > 0) return; this.t = 0.2; const P = this.G.player; if (P.pos.x > 500) return; this._passing(P); this._hush(P); this._ajar(P, ctx);
    if (this.who === 'watch' && this.stage >= 2 && !this.said.whistle && ctx.hour >= CURFEW && ctx.hour < CURFEW + 0.4 && this.G.day !== 50) { this.said.whistle = 1; this.folk.rule.whistle('sentry:north', true); this.folk.rule.whistle('sentry:south', false); }
    this._doors();
    if (this.stage >= 3 && this.who === 'share') this._four(ctx); else if (this.stoppedAt) this._wake();
    if (this.stage >= 3 && this.who === 'mend') this._limps(P); else if (this.limp.size) this._straight();
    if (!this.chair && this.stage >= 2 && this.chaired !== this.G.day) this._keepChair(P);
  }
  /** Somebody who'd rather not is walking her way: they go round, on the other side, looking at something else. */
  _passing(P) {
    const G = this.G, L = G.life; if (P.state !== 'free' || P.move.high) return;
    for (const c of G.citizens) {
      if (c.state !== 'walk' || c.busy || c.doing?.strand || !c.path?.length || (c._cross || 0) > L.t) continue; const m = this.folk.mood(c); if (m !== 'cold' && m !== 'shut') continue; const dx = P.pos.x - c.pos.x, dz = P.pos.z - c.pos.z, d = Math.hypot(dx, dz), y = c.body.yaw; if (d > 7.5 || d < 2 || (dx * Math.sin(y) + dz * Math.cos(y)) / d < 0.55) continue;
      const side = dx * Math.cos(y) - dz * Math.sin(y) > 0 ? -1 : 1, far = Math.min(d, 4.5); let ok = null; for (const w of [3, 2.2]) { const p = V(c.pos.x + Math.sin(y) * far * 0.7 + Math.cos(y) * w * side, c.pos.z + Math.cos(y) * far * 0.7 - Math.sin(y) * w * side); if (G.world.los(c.pos, p, 0.3) && G.world.inWalkable(p.x, p.z, 0.35)) { ok = p; break; } }
      c._cross = L.t + (ok ? 40 : 4); if (!ok) continue; c.path = [ok, ...G.world.path(ok.clone(), c.path.at(-1).clone())]; c.eye = { at: new THREE.Vector3(c.pos.x + Math.sin(y + side) * 9, 1.8, c.pos.z + Math.cos(y + side) * 9), t: 3.4, w: 0.95 }; this.crossed = (this.crossed || 0) + 1;
    }
  }
  /** Two people at one door, each waiting for the other to stand aside: after a few seconds, somebody goes in. */
  _doors() { for (const c of this.G.citizens) { const d = c.home?.door; if (c.state !== 'walk' || c.act?.kind !== 'home' || !d || c.path?.length !== 1 || flat(c.pos, d.stand) > 0.9) { c._door = 0; continue; } if ((c._door = (c._door || 0) + 0.2) > 2.5) { c._door = 0; c.pos.x = d.stand.x; c.pos.z = d.stand.z; } } }
  /** A circle with one of them in it goes quiet when she walks up. */
  _hush(P) {
    const G = this.G; for (const g of G.world.gatherings) {
      const d = Math.hypot(g.center.x - P.pos.x, g.center.z - P.pos.z); if (g.hushed) { if (d > 6.5 || P.move.high) g.hushed = false; continue; } if (d > 4.4 || P.state !== 'free' || P.move.high) continue;
      const in_ = g.slots.map((s) => s.occupant).filter((c) => c?.dna && ['social', 'seated'].includes(c.state)); if (in_.length < 2) continue; const who = in_.find((c) => ['cold', 'shut'].includes(this.folk.mood(c))); if (!who || in_.some((c) => c.doing?.strand)) continue;
      g.hushed = true; G.life.chatter.stop(); for (const c of in_) { c.fid = null; c.eye = { at: P, t: 1.6, w: 0.9 }; } if (this.said[g.id] === undefined) { this.said[g.id] = 1; this.folk.say(who, PASSING.hush[(G.day + who.dna.seed) % PASSING.hush.length], { low: true }); }
    }
  }
  /** A door that was open a hand's breadth, and isn't. */
  _ajar(P, ctx) {
    const G = this.G; if (ctx.hour < 7 || ctx.hour > 21.8 || P.move.high || this.who === 'share') return; /* (there, they're all propped open: ways.js) */ for (const c of G.citizens) {
      const d = c.home?.door; if (!d || c.state !== 'inside' || c.stopped || c.low) continue; const m = this.folk.mood(c); if (m !== 'cold' && m !== 'shut') continue; const r = flat(d.outside, P.pos), was = this.doors.get(d.id); if (was === 'shut' || r > 12) continue;
      if (r > 5) { if (d.open < 0.05 || was === 'ajar') { this.doors.set(d.id, 'ajar'); d.want = 0.3; d.hold = 0.5; } } else if (was === 'ajar') { this.doors.set(d.id, 'shut'); d.want = 0; d.hold = 0; G.life.noise('latch', d.outside.x, d.outside.z, { ref: 5, gain: 0.8 }); this.closed = (this.closed || 0) + 1; }
    }
  }

  /* ------------------------------------------------------------ a chair */

  /** Somebody who is glad of her has kept her one. It's put there while she can't see, and pushed out when she comes. */
  _keepChair(P) {
    const G = this.G, L = G.life; if (!this.folk.quiet() || this.folk.scene || G.hour < 8 || G.hour > 19 || L.wet || G.events.isRitualDay(G.day) && G.hour > 11 && G.hour < 13) return; const warm = G.citizens.filter((c) => this.folk.mood(c) === 'warm' && (c.state === 'social' || (c.state === 'station' && !c.doing?.a?.clip)) && !c.busy && !c.low && Math.hypot(c.pos.x, c.pos.z) < 16.5 && !G.world.roomAt(c.pos.x, c.pos.z) && !c.doing?.R && flat(c.pos, P.pos) > 7 && flat(c.pos, P.pos) < 26);
    for (const c of warm) for (const a of [1.2, -1.2, 1.8, -1.8]) {
      const y = c.body.yaw + a, p = V(c.pos.x + Math.sin(y) * 1.05, c.pos.z + Math.cos(y) * 1.05); if (seen(G, p) || !G.world.inWalkable(p.x, p.z, 0.5) || G.world.obstacles.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + 0.55) || G.citizens.some((o) => o !== c && o.awake && flat(o.pos, p) < 0.8) || G.world.stations.some((s) => flat(s.pos, p) < 0.8)) continue;
      const m = (this.mesh ||= stand(cutThing('rule:chair', chair))); if (!m.parent) L.group.add(m); m.visible = true; m.position.copy(p); m.rotation.y = c.body.yaw; m.updateMatrixWorld(); const b = { x: p.x, z: p.z, r: 0.22 }; G.world.obstacles.push(b); this.chair = { c, m, b, t: 0, out: 0, from: p.clone(), yaw: c.body.yaw, seat: null, sat: 0 }; return;
    }
  }
  _chair(dt) {
    const G = this.G, P = G.player, K = this.chair, c = K.c; K.t += dt; const d = flat(P.pos, K.m.position);
    if (K.seat && P.seat === K.seat) { if (P.state === 'seated') { K.sat += dt; if (K.sat > 2.5 && !K.said2) { K.said2 = true; if (flat(c.pos, P.pos) < 5) { this.folk.say(c, PASSING.sat[G.day % PASSING.sat.length]); G.bond(c, 1, 'moment'); } P.energy = Math.min(P.cap(G.reserveNow()), P.energy + 0.03); } } return; }
    if ((K.said && (d > 13 || K.t > 60)) || flat(c.pos, K.from) > 4 || K.t > 120) { if (!seen(G, K.m.position)) this._chairGo(); return; }
    if (!K.said && d < 4.8 && P.state === 'free' && !P.move.high && this.folk.quiet() && c.awake && !c.chatWith) { K.said = true; K.t = 0; this.chaired = G.day; const y = yawTo(K.from, P.pos); K.to = V(K.from.x + Math.sin(y) * 0.5, K.from.z + Math.cos(y) * 0.5); K.y1 = y; c.eye = { at: P, t: 5, w: 1 }; this.folk.say(c, PASSING.chair[(G.day + c.dna.seed) % PASSING.chair.length]); G.life.manner.habit(c, 'overShoulder', 1.6); G.life.noise('squeak', K.from.x, K.from.z, { ref: 4, gain: 0.5, rate: 0.7 }); }
    if (K.to && K.out < 1) { K.out = Math.min(1, K.out + dt / 0.7); const e = K.out * K.out * (3 - 2 * K.out); K.m.position.lerpVectors(K.from, K.to, e); K.m.rotation.y = K.yaw + wrap(K.y1 - K.yaw) * e; K.b.x = K.m.position.x; K.b.z = K.m.position.z; }
    if (K.out >= 1 && !K.seat) { const y = K.m.rotation.y, p = K.m.position.clone(); K.seat = { id: 'folk:chair', kind: 'seat', group: 'chair', pos: p, yaw: y, seatY: 0.46, approach: p.clone().add(V(Math.sin(y) * 0.36, Math.cos(y) * 0.36)), occupant: null }; }
  }
  _chairGo() { const K = this.chair; if (!K) return; const O = this.G.world.obstacles, i = O.indexOf(K.b); if (i >= 0) O.splice(i, 1); K.m.visible = false; this.chair = null; }
  interactables(offer, score) { const K = this.chair; if (K?.seat && !K.seat.occupant && !K.said2) { const q = score(K.seat.pos, 2.2); if (q > 0) offer(q + 0.75, { label: 'Take the chair', act: () => this.G.player.sitOn(K.seat) }); } }

  /* ------------------------------------------------------------ late on */

  /** Four in the afternoon: everybody has had exactly the same, and it runs out for all of them at once. */
  _four(ctx) {
    const G = this.G, h = ctx.hour; if (h < 16 || h > 16.65) { if (this.stoppedAt) this._wake(); return; } if (this.stoppedAt || this.said.four) return; this.said.four = 1; this.stoppedAt = h;
    for (const c of G.citizens) if (['seated', 'social'].includes(c.state) && !c.busy && !c.chatWith && !c.doing?.strand && !c.doing?.R && c.claim?.group !== 'stool' && !G.world.roomAt(c.pos.x, c.pos.z)) this.halt(c, true); G.life.chatter.stop();
  }
  halt(c, on) { c.halted = on; const A = c.body.anim; for (const a of [A.base, A.overlay]) if (a) a.speed = on ? 0 : 1; if (on) { c.eye = null; c.fid = null; A.look.weight = 0; } }
  _wake() { this.stoppedAt = 0; const l = this.G.citizens.filter((c) => c.halted); for (const c of l) this.halt(c, false); const c = l.sort((a, b) => flat(a.pos, this.G.player.pos) - flat(b.pos, this.G.player.pos))[0]; if (c && flat(c.pos, this.G.player.pos) < 12) this.folk.say(c, '…Where was I?', { low: true }); }
  /** People limp who needn't, while anybody's looking who could do something about it. */
  _limps(P) {
    const G = this.G; for (const c of G.citizens) {
      const k = this.key(c); if (!k || c.low || !c.awake) continue; const s = sideOf(k); if (s === 'mend') { if (c.state === 'station' && !c.busy && !c.chatWith && !c.doing?.R && !c.doing?.strand && c.rng.next() < 0.004 && this.naps.length < 2) this.naps.push({ c, t: 0 }); continue; }
      if ((KEYS.indexOf(k) + G.day) % 3) continue; const seenBy = G.citizens.some((o) => o !== c && o.awake && !o.halted && sideOf(this.key(o)) === 'mend' && flat(o.pos, c.pos) < 9), on = this.limp.has(c); if (seenBy === on) continue;
      const D = c.dna.condition; if (seenBy) { this.limp.set(c, D.legDamage); D.legDamage = Math.max(D.legDamage, 0.55); } else { D.legDamage = this.limp.get(c); this.limp.delete(c); if (!this.said.limp && flat(c.pos, P.pos) < 7 && this.folk.quiet()) { this.said.limp = 1; this.folk.say(c, PASSING.limp[G.day % 2], { low: true }); } } c.body.anim.updateGait();
    }
  }
  _straight() { for (const [c, d] of this.limp) { c.dna.condition.legDamage = d; c.body.anim.updateGait(); } this.limp.clear(); }
  /** A Mender, asleep standing up, for a few seconds. */
  _nap(n, dt) { const c = n.c, A = c.body.anim; n.t += dt; if (c.state !== 'station' || c.chatWith || c.busy) { if (A.base) A.base.speed = 1; n.over = true; return; } if (!n.on) { n.on = true; c.body.overlay('nod', 0.5); } if (A.overlay?.name === 'nod') A.overlay.speed = n.t > 0.55 && n.t < 6 ? 0 : 1; if (n.t > 0.5) A.base.speed = n.t < 6 ? 0.12 : 1; if (n.t > 6.9) { c.body.overlay(null, 0.3); c.eye = { at: this.G.player, t: 1, w: 0.6 }; n.over = true; } }

  cancel() { for (const c of [...this.G.citizens, ...(this.G.low?.people || [])]) if (c.halted) this.halt(c, false); this.stoppedAt = 0; this._straight(); for (const n of this.naps) n.c.body.anim.base.speed = 1; this.naps = []; if (this.chair) { const P = this.G.player; if (P.seat === this.chair.seat && P.seat) { P.seat.occupant = null; P.seat = null; if (P.state !== 'chat') P.state = 'free'; } this._chairGo(); } for (const g of this.G.world.gatherings) g.hushed = false; }
}
