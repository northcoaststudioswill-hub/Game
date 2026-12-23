// The Way-House (site.js says what a place is): the crossing of the region's roads, its hub and its main rest.
//
//   house/plan.js   its numbers: the roof's shape, the pillars, the floor's scale, the benches
//   house/roof.js   the roof, the pillars, the timbers, and the plain house seen from far off
//   house/floor.js  the floor: the country at one to thirty          house/ware.js  the small clay and wooden things
//   house/small.js  the small town in the floor           house/left.js  what was put down there, the work part way
//   house/eye.js    the light that comes in by the eye, and its dust
//   house/build.js  all of it stood up, with colliders               house/fx.js    what lights up, drains and moves
//
// Afterwards (lowClosed) lights still go by along the floor's roads, now and then, in by one and out by another; and
// there is room at the end of the wall's last row for a mark of his own (lowHouseMark). Twice in a day and a night the
// light from the eye comes to something: to the water about midday, and the moon to the hung jars (lowHouseNoon, lowHouseMoon).
//
// Here is what happens in it. He reaches it (FLAGS.house). The hearth is covered, as it was left at night; he lifts
// the cover and the ash takes (the rest). When one of the four places is done, the floor shows it the next time he
// stands on it, once, and keeps it (FLOOR below, saved). With all four shown, light runs in along the floor's roads
// to the hearth and waits; when he next rests, every seat worn in the benches fills with light, one after another,
// stays a while, and goes out by the five roads, and the sounding posts answer from the ends of them (lowClosed).

import * as THREE from 'three';
import { clamp01, lerp, easeInOutSine, smoothstep } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { sedimentMaterial } from '../../world/sedimentMaterial.js';
import { Site } from './site.js';
import { Rest } from '../rest.js';
import { FLAGS } from '../plan.js';
import { C, FY, WAYS, SEATS, GAPS, RINGS, polar, floorR } from './house/plan.js';
import { PATCH, buildHouse } from './house/build.js';
import { farHouse } from './house/roof.js';
import { HouseFx, CH, beacon } from './house/fx.js';
import { EyeLight } from './house/eye.js';
import { GAME } from './house/left.js';

export const CLOSED = 'lowClosed';
/** The four places, in the floor: the flag that says the floor has shown it, how long that takes, and what is said. */
export const FLOOR = [
  { id: 'rows', done: FLAGS.rows, flag: 'lowFloorRows', T: 5.5, note: 174.61, say: ['In the floor', 'Where the Rows are, the jars no longer than your hand take a light, one row after another. They keep it.'] },
  { id: 'town', done: FLAGS.town, flag: 'lowFloorTown', T: 6.5, note: 261.63, say: ['In the floor', 'The water goes down in the bowl where the town is. The roofs stand clear of it, wet, no higher than your ankle.'] },
  { id: 'kiln', done: FLAGS.kiln, flag: 'lowFloorKiln', T: 6, note: 329.63, say: ['In the floor', 'A glow in the lowest chamber of the small kiln, and then in the next, and so on up the hill to the top.'] },
  { id: 'blank', done: FLAGS.blank, flag: 'lowFloorBlank', T: 6, note: 587.33, say: ['In the floor', 'North of the last line the stones were left bare. There is one line across them now. It was not there when you came.'] },
];
/** The seat that stays lit: the one that looks back down the long road. */
const KEPT = SEATS.reduce((b, s, i) => (Math.cos(s.a - 2.86) > Math.cos(SEATS[b].a - 2.86) ? i : b), 0);
/** The seats in the order they fill, round from beside the kept one; that one last. */
const ORDER = SEATS.map((_, i) => (KEPT + 1 + i) % SEATS.length);
const T_IN = 6.6, T_SEAT = 0.62, T_HOLD = 4.2;                       // the closing, in seconds

export class House extends Site {
  static patches() { return [PATCH]; }
  constructor(low, spec) {
    super(low, spec); this.fl = Object.fromEntries(FLOOR.map((f) => [f.id, 0])); this.run = null; this.cl = null; this.coverK = 0; this.h = null; this.fx = null; this.wait = 0; this._pulse = 0; this.eye = null; this._go = { t: 18, on: false, a: 0, b: 1, s: 0 }; this._ring = 0; this._beam = 0;
  }
  buildFar(g) {
    // darker the further off he is: the air between lightens it, and this keeps its shape against the pale cliffs (shine())
    this.farMat = sedimentMaterial(this.world.shared, { row: ROW.ARCH, dust: 0.05, glow: 0.32, lam: 90, wobble: 0.22, grain: 0.7 });
    this.mesh(farHouse(this.world.strata), this.farMat, { cast: false, parent: g, name: 'low-house-far' });
    this.star = beacon(this.low.group);
    try { this._litFar = !!JSON.parse(localStorage.getItem('unwritten.low.rest.house') || '{}').lit; } catch (e) { this._litFar = false; }
  }
  *build() { this.h = yield* buildHouse(this); this.fx = new HouseFx(this, this.h); yield; this.eye = new EyeLight(this); yield; }

  register(I, game) {
    super.register(I, game);
    this.rest = new Rest(this.low, {
      id: 'house', at: { x: C.x, y: FY + 0.55, z: C.z }, radius: 2.5, mend: 5, respawn: { x: C.x - 1.95, y: FY, z: C.z, yaw: Math.PI / 2 },
      prompt: 'Lift the hearth cover', again: 'Rest by the hearth',
      first: ['The hearth', 'A clay cover stood over the ashes, the way it was left at night. You set it aside and lay your hand in. The ash has been raked smooth. Something in it takes, and keeps.'],
      rested: ['The hearth', 'The ash brightens, and settles.'],
      woke: ['By the hearth', 'You come apart, and the lines draw you again where you last rested: under the one roof, by the ashes.'],
      sound: (S, at, first) => { const o = S._out(at, 1.5); if (!o) return; if (first) S._noise(o, { dur: 0.35, type: 'bandpass', freq: 620, q: 2.2, gain: 0.3, attack: 0.02, sweep: -260 }); [146.83, 220, 293.66].forEach((f, i) => S._tone(o, { t: (first ? 0.7 : 0.1) + i * 0.32, freq: f, dur: 3.6, gain: 0.075, attack: 0.5 })); for (let i = 0; i < 7; i++) S._noise(o, { t: 0.7 + i * 0.27 + Math.random() * 0.2, dur: 0.03, type: 'highpass', freq: 2600, gain: 0.12 }); },
    });
    this.rest.register(I, game); if (this.rest.lit) this.coverK = 1;
    this.rest.onRest.push((e) => { this._litFar = true; if (e.reason === 'rest') this._rested(); });
    for (const f of FLOOR) this.fl[f.id] = this.has(f.flag) ? 1 : 0;
    this.closed = this.has(CLOSED);
    const [wx, wz] = polar(GAPS.wall, 9.0);
    I.add({ id: 'low-house-wall', position: new THREE.Vector3(wx, FY + 1.1, wz), radius: 1.6, prompt: 'Look at the marks', onInteract: () => {
      this.toast('The wall by the road', 'Rows of cut marks, no two in the same hand. Each has a long stroke and some short ones across it. They start at the top and go along and down, like sherds in a tray. The last row stops part way, with room left.', 9); } });
    const [sx, sz] = polar(GAPS.staffs, 9.0);
    I.add({ id: 'low-house-staffs', position: new THREE.Vector3(sx, FY + 1.0, sz), radius: 1.5, prompt: 'Look at the staffs', onInteract: () => {
      this.toast('The staffs', 'Nine holes in the stone, and six staffs stood in them. Each is dark at one height, where a hand went. Whoever left them meant to pick them up on the way back.', 8); } });
    I.add({ id: 'low-house-game', position: new THREE.Vector3(GAME.x, GAME.y + 0.6, GAME.z), radius: 1.15, prompt: 'Look at the stones', onInteract: () => {
      this.toast('On the bench', 'A slab with two rows of hollows, and pebbles in some of them: three, one, none, two, four. A game, part way through. One pebble has been set down beside the board.', 8); } });
    // room at the end of the last row
    this.h.mark.visible = this.has('lowHouseMark'); const mk = polar(GAPS.wall, 8.7);
    this.mk = I.add({ id: 'low-house-mark', position: new THREE.Vector3(mk[0], FY + 0.9, mk[1]), radius: 1.5, prompt: 'Cut a mark', enabled: this.closed && !this.h.mark.visible, onInteract: () => {
      if (this.has('lowHouseMark')) return; this.flag('lowHouseMark'); this.h.mark.visible = true; this.mk.enabled = false; const S = game.sound; if (S && S.ready && S.scratch) S.scratch(this.h.wall, 4);
      this.toast('A mark', 'One long stroke, and one short one across it. It goes after the last of theirs, where there was room.', 8); } });
    this._apply();
  }
  /** Every light in the floor put where the state says. */
  _apply() {
    const F = this.fx, f = this.fl; if (!F) return;
    const ph = (k, a, b) => clamp01((k - a) / (b - a));
    for (const id in f) { const k = f[id], c = CH.ring[id]; F.L[c] = k > 0 ? 0.8 : 0; F.P[c] = ph(k, 0, 0.34) * 1.05; }
    F.L[CH.jars] = f.rows > 0.3 ? 0.95 : 0; F.P[CH.jars] = ph(f.rows, 0.3, 1) * 1.1;
    F.setWater(1 - easeInOutSine(ph(f.town, 0.28, 1)));
    F.L[CH.mouths] = f.kiln > 0.3 ? 1.95 : 0; F.P[CH.mouths] = ph(f.kiln, 0.3, 1) * 1.1;
    F.L[CH.line] = f.blank > 0.3 ? 0.8 : 0; F.P[CH.line] = easeInOutSine(ph(f.blank, 0.3, 1)) * 1.05;
    F.L[CH.seat + KEPT] = this.closed ? 0.6 : 0;
  }
  _tone(freq, at, gain, dur, t = 0) {
    const S = this.game && this.game.sound; if (!S || !S.ready) return; const o = S._out(at, gain); if (!o) return;
    for (const [r, a] of [[1, 1], [2.76, 0.32], [5.4, 0.1]]) S._tone(o, { t, freq: freq * r, dur: dur / Math.sqrt(r), gain: 0.12 * a, attack: 0.012 });
  }
  /** All four done and all four shown, and he has not yet sat down to it. */
  get ready4() { return !this.closed && FLOOR.every((f) => this.fl[f.id] >= 1); }
  _rested() { if (this.ready4 && !this.cl) { this.cl = { t: 0, posts: 0, seats: 0, out: false }; this.fx.P.fill(-9, 0, 5); } }

  /** The closing. Nothing holds him; it goes on round him. */
  _closing(dt) {
    const c = this.cl, F = this.fx, n = SEATS.length; c.t += dt; const t = c.t;
    // in along the five roads, a road at a time, each with its post's voice from far off
    WAYS.forEach((w, i) => { const s = t - 0.6 - i * 1.05; F.P[CH[w.id]] = s > 0 ? lerp(11.5, 0.6, clamp01(s / 2.2)) - (s > 2.2 ? (s - 2.2) * 3 : 0) : -9; F.L[CH[w.id]] = smoothstep(0, 1.2, s) * 0.55 * (1 - smoothstep(T_IN + n * T_SEAT + T_HOLD + 8, T_IN + n * T_SEAT + T_HOLD + 16, t));
      if (s > 0 && c.posts <= i) { c.posts = i + 1; const P = this.low.posts; if (P && P.voice) P.voice(w.id === 'long' ? 'pit' : w.id, 0.9); } });
    // every seat, one after another
    for (let i = 0; i < n; i++) {
      const at = T_IN + i * T_SEAT, seat = ORDER[i]; if (t < at) break;
      if (c.seats <= i) { c.seats = i + 1; const s = SEATS[seat]; this._tone([146.83, 174.61, 220, 261.63, 293.66][i % 5] * (i > 9 ? 2 : 1), _v.set(s.x, FY + 0.5, s.z), 0.8, 3.2); }
      const go = T_IN + n * T_SEAT + T_HOLD + i * 0.5, kept = seat === KEPT, up = smoothstep(0, 1.1, t - at);
      F.L[CH.seat + seat] = up * (kept ? lerp(1, 0.6, smoothstep(go, go + 3, t)) : 1 - smoothstep(go, go + 1.2, t));
    }
    const T0 = T_IN + n * T_SEAT + T_HOLD;
    if (!c.out && t > T0) {
      c.out = true; const list = []; ORDER.forEach((seat, i) => { if (seat !== KEPT) { const w = WAYS.slice().sort((a, b) => Math.cos(SEATS[seat].a - b.a) - Math.cos(SEATS[seat].a - a.a))[i % 2]; list.push({ seat, way: w.id, t0: i * 0.5 }); } }); F.startMotes(list);
    }
    if (t > T0 + 5.5 && !this.closed) { this.closed = true; this.flag(CLOSED); if (this.mk) this.mk.enabled = !this.has('lowHouseMark'); this.toast('Under the roof', 'Every place on the benches was taken, for a while. Then they went, by all five roads. One place is still warm.', 9); if (this.game.post) this.game.post.pulse('song', 0.4); }
    if (t > T0 + 20) { this.cl = null; for (const w of WAYS) { F.L[CH[w.id]] = 0; F.P[CH[w.id]] = -9; } this._apply(); }
  }

  update(dt, ctx) {
    if (!this.fx) return; const g = this.game, p = ctx.pos, F = this.fx, r = Math.hypot(p.x - C.x, p.z - C.z), under = r < floorR(Math.atan2(p.z - C.z, p.x - C.x)) && Math.abs(p.y - FY) < 2.6;
    this.rest.update(dt, ctx);
    if (under && ctx.c && ctx.c.state === 'ground' && this.flag(FLAGS.house)) {
      this.toast('The Way-House', 'Five roads run in under one roof. The floor is a picture of the country, and the roads in it lie the way the roads outside do. There are jars on it, and roofs, and a hill, all small enough to step over.', 10);
      if (g.hud.actCard) setTimeout(() => { if (g.post) g.post.pulse('memory', 0.5); }, 200);
    }
    // the floor shows what he has done, one place at a time, when he is there to see it
    if (!this.run) { this.wait = under && !this.cl ? this.wait + dt : 0; if (this.wait > 1.6) { const f = FLOOR.find((q) => this.has(q.done) && this.fl[q.id] < 1); if (f) { this.run = { f, t: 0 }; this._tone(f.note, _v.set(RINGS[f.id].x, FY, RINGS[f.id].z), 1.2, 4); this.toast(f.say[0], f.say[1], 8); } } }
    else {
      const R = this.run, k0 = this.fl[R.f.id]; R.t += dt; const k = this.fl[R.f.id] = clamp01(R.t / R.f.T); if (Math.floor(k * 9) > Math.floor(k0 * 9)) this._tone(R.f.note * [1, 1.5, 2, 2, 3, 2, 1.5, 3, 2, 4][Math.floor(k * 9)], _v.set(RINGS[R.f.id].x, FY + 0.2, RINGS[R.f.id].z), 0.5, 1.6);
      if (k >= 1) { this.flag(R.f.flag); this.run = null; this.wait = 0; } this._apply();
    }
    // all four: the light comes in along the floor's roads, and waits for him to sit down to it
    if (this.cl) this._closing(dt);
    else if (this.ready4 && !this.run) { this._pulse += dt; for (let i = 0; i < 5; i++) { const s = (this._pulse * 0.42 + i * 0.2) % 1; F.P[CH[WAYS[i].id]] = lerp(12.5, 0.8, s); } }
    else if (this.closed && !this.run) this._goBy(dt, under);
    // the light from the eye, and the two things it comes to
    this.eye.update(dt, ctx, g, this.gust || 0); this._comes(dt, ctx, under);
    // the cover: up off the ashes, across, and down against the kerb
    if (this.rest.lit && this.coverK < 1) this.coverK = Math.min(1, this.coverK + dt / 1.5);
    this._cover(this.coverK);
    this.gust = Math.max(0, Math.sin(F.t * 0.21) * Math.sin(F.t * 0.13 + 1.2)) ** 2; this.gust = Math.max(this.gust, 0.85 * ((this.low.wild && this.low.wild.gust) || 0)); F.update(dt, ctx, this.rest.glow, this.gust);
  }
  /** Afterwards: a light goes by along the floor, in by one road and out by another. Its road's post, very low, as it goes. */
  _goBy(dt, under) {
    const G = this._go, F = this.fx; if (!G.on) { G.t -= dt; if (G.t <= 0 && under) { G.on = true; G.s = 0; G.a = Math.floor(Math.random() * 5); G.b = (G.a + 1 + Math.floor(Math.random() * 4)) % 5; } return; }
    const s0 = G.s, s = G.s += dt, a = CH[WAYS[G.a].id], b = CH[WAYS[G.b].id]; F.P[a] = s < 6.2 ? lerp(12.5, 0.2, s / 6) : -9; F.P[b] = s > 6.6 ? lerp(0.2, 13, (s - 6.6) / 6.4) : -9;
    if (s0 < 12.6 && s >= 12.6) { const P = this.low.posts, p = P && P.post(WAYS[G.b].id === 'long' ? 'pit' : WAYS[G.b].id); if (p && p.awake) P.voice(p.id, 0.22); }
    if (s > 13) { G.on = false; G.t = 26 + 30 * Math.random(); F.P[a] = F.P[b] = -9; }
  }
  /** The light comes to the water near midday, and the moon's to the jars in their cords. */
  _comes(dt, ctx, under) {
    const night = ctx.night > 0.6, w = night ? HUNG : WATER, k = this._beam = this.eye.at(w[0], night ? 1.9 : 1.1, w[1]); if (k < 0.35 || !under) { this._ring = Math.max(this._ring, 1.2); return; }
    this._ring -= dt; if (night) {
      if (this._ring <= 0) { const i = Math.floor(Math.random() * 3), J = this.h.hungAt[i]; this._ring = 2.2 + 3.5 * Math.random(); J.v += 0.32; this._tone([293.66, 349.23, 440][i], _v.set(J.x, J.y - 0.7, J.z), 0.45, 2.6); this.fx.tap = 1; }
      if (Math.hypot(ctx.pos.x - w[0], ctx.pos.z - w[1]) < 5) this._see = (this._see || 0) + dt; if (this._see > 2.5 && this.flag('lowHouseMoon')) this.toast('The jars in their cords', 'The moon has come in by the eye and got round to them. They turn a little, and now and then one of them touches the next.', 8);
    } else if (Math.hypot(ctx.pos.x - w[0], ctx.pos.z - w[1]) < 4.2 && this._ring <= 0) {
      this._ring = 5 + 5 * Math.random(); this._tone(587.33, _v.set(w[0], FY + 0.4, w[1]), 0.3, 1.8); if (this.flag('lowHouseNoon')) this.toast('Midday', 'The light from the eye has come across the floor as far as the water jar, and stands on it. They put the water where it would.', 8);
    }
  }
  _cover(k) {
    if (this._ck === k) return; this._ck = k; const m = this.h.cover, a = 2.66, e = easeInOutSine(k), up = Math.sin(Math.PI * clamp01(k)) * 0.62, r = lerp(0, 1.4, e), tilt = 1.08 * smoothstep(0.35, 1, k);
    m.position.set(C.x + Math.cos(a) * r, FY + lerp(0.165, 0.415, e) + up, C.z + Math.sin(a) * r); m.rotation.set(tilt, Math.PI / 2 - a, 0, 'YXZ');
  }
  /** Every frame, near or far (posts.js calls it): after dark, the hearth's light over the roof; by day, the sun on the
   *  glaze of the ring round its eye. The first thing he sees from the road's head. */
  shine(ctx) {
    const s = this.star; if (!s) return; this._st = (this._st || 0) + 1 / 60; const d = Math.hypot(ctx.pos.x - C.x, ctx.pos.z - C.z), n = ctx.night, day = (1 - n) * smoothstep(45, 110, d) * (0.62 + 0.38 * Math.sin(this._st * 1.1) * Math.sin(this._st * 0.37 + 1));
    if (this.far.visible) { const a = smoothstep(100, 165, d); this.farMat.userData.sed.uTint.value.setRGB(lerp(1, 0.4, a), lerp(1, 0.27, a), lerp(1, 0.24, a)); }
    const k = Math.max(day, (this._litFar ? 1 : 0.12) * n); s.visible = k > 0.02; if (!s.visible) return;
    s.scale.setScalar(lerp(0.8 + d * 0.022, 2.2 + d * 0.035, n)); s.material.uniforms.uA.value = lerp(day, k * (0.5 + 0.35 * smoothstep(20, 120, d)), n);
  }
  away() { if (this._go.on) { this._go.on = false; this._go.t = 20; if (this.fx && !this.cl) this.fx.P.fill(-9, 0, 5); } if (this.cl && this.closed) { this.cl = null; if (this.fx) { for (const w of WAYS) { this.fx.L[CH[w.id]] = 0; this.fx.P[CH[w.id]] = -9; } this._apply(); } } else if (this.cl) { this.cl = null; this.fx.L.fill(0); this.fx.P.fill(-9, 0, 5); this._apply(); } }
}
const _v = new THREE.Vector3(), WATER = polar(GAPS.water, 8.8), HUNG = polar(GAPS.cords, 9.3);
