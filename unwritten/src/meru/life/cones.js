// Cones: the Makers' witness cones, about the domes that were their kilns.
//
// What they are (canon): a kiln's heat cannot be seen, so the Makers stood slender cones of clay in it, three
// together in a row, leaning a little, each made to soften at its own heat: when a cone bowed over, the firing
// had come that far. Ahn-Meru's domes were the Makers' kilns before the Ouren lived in them. Woken, the cones
// still do what they were made for: they go to warmth, and bow to it.
//
//  - They go about in threes and stand in a row of three, the way they were set. They walk by rocking on the
//    rim of the foot, the way you walk a bottle across a table: a small high tink at each step.
//  - By day they go out to the sun and stand in their row facing it, bowing to it, more in the heat of the day.
//    The row follows the sun round.
//  - At dusk they go to the nearest warmth: a fire (Brann's, once it is lit: life.warmAt), and stand in a row
//    round it, bowed to it; with no fire, they huddle in their shelter. Through the night they slump further and
//    further, the heat going out of them (small dry pings as they cool), and the stilts come and prop them
//    (stilts.js). In the morning sun they straighten, slowly, and go out again.
//  - Near him they straighten up stiff and edge away, keeping their row. Come at them quickly and they topple
//    and lie on their sides until he has gone. Raise the arm, lit, and keep still near them, and they turn to it
//    and bow, the way they bow to a fire.
//  - In a strong gust they all bow down-wind together, and come back up as it drops.
//
// Two instanced draws (the cones' bodies, their tips: a cone bows at the waist).

import * as THREE from 'three';
import { REST, LOOP } from '../plan.js';
import { coneGeo } from './shapes.js';
import { coneTink, conePing } from './voices.js';
import { angleDiff, clamp, clamp01, makeRng, TAU } from '../../core/math.js';

const H = 0.21, GAP = 0.13, SPEED = 0.32, STEP = 0.07;
/** Where each three keep: a shelter (their home: they huddle there at night with no fire near) and how far they go. */
export const PACKS = [
  { x: 266.8, z: 41.6, range: 7 },                      // in Brann's dome, by the north opening
  { x: 267.2, z: 51.5, range: 7 },                      // out along the way north from it
  { x: 278.5, z: 66.2, range: 8 },                      // on the loop below dome 3
  { x: 289.5, z: 73.4, range: 8 },                      // outer-n
  { x: LOOP[3].x - 1.2, z: LOOP[3].z + 1.5, range: 7 }, // in the caved dome
  { x: LOOP[4].x - 2.5, z: LOOP[4].z - 0.4, range: 6 }, // at the foot of the shell heap up onto the fallen top
];
/** The wind in a gust comes in off the Makers' road (from the east), across the hollow. */
export const GUST_DIR = { x: -0.97, z: -0.24 };

export class Cones {
  constructor(group, ground, puffs, world) {
    this.ground = ground; this.puffs = puffs; this.world = world;
    const rng = this.rng = makeRng(4141);
    this.packs = PACKS.map((P, i) => ({ i, ...P, y: ground.at(P.x, P.z), goal: null, row: null, mode: 'day', t: rng() * 5, seen: 0 }));
    this.cones = [];
    for (const P of this.packs) {
      P.members = [];
      for (let j = 0; j < 3; j++) {
        const a = rng() * TAU, r = 0.6 + rng() * 1.2, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
        const c = { k: this.cones.length, pack: P, j, x, z, y: ground.at(x, z), yaw: rng() * TAU, bow: 0.15, bowYaw: 0, roll: 0, lift: 0,
          state: 'stand', gx: x, gz: z, gyaw: 0, stepT: rng(), down: 0, downYaw: 0, calm: 0, shy: 0, prop: null, wob: 0 };
        this.cones.push(c); P.members.push(c);
      }
    }
    const g = coneGeo(H, 0.55), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    this.hl = g.hl;
    this.lowIM = new THREE.InstancedMesh(g.low, mat, this.cones.length); this.lowIM.name = 'meru-cones';
    this.tipIM = new THREE.InstancedMesh(g.tip, mat, this.cones.length); this.tipIM.name = 'meru-cone-tips';
    for (const im of [this.lowIM, this.tipIM]) { im.castShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im); }
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._w = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._x = new THREE.Vector3(1, 0, 0);
    this.warm = new Map(); this.nightPrev = -1; this.still = 0; this.armT = 0; this.gust = 0; this.pingT = 1; this.onNote = null; this.active = false;
    this.drawAll();
  }

  /** A warm place they go to at night (and bow to): `strength` 0 takes it away. */
  warmAt(x, z, strength = 1, id = 'fire') { if (strength > 0) this.warm.set(id, { x, z, s: strength }); else this.warm.delete(id); }
  _warmNear(x, z, r) { let best = null, bd = r; for (const w of this.warm.values()) { const d = Math.hypot(w.x - x, w.z - z) / Math.max(0.3, w.s); if (d < bd) { bd = d; best = w; } } return best; }

  /**
   * ctx: { pos, c, sound, night }; sun: the sun's direction (world.sun.dir) or null; gust 0..1+.
   */
  update(dt, ctx, sun, gust = 0) {
    const P = ctx.pos, c = ctx.c, night = ctx.night || 0, S = ctx.sound;
    const sunY = sun ? sun.y : 0.6, sunH = sun ? Math.hypot(sun.x, sun.z) || 1 : 1, sx = sun ? sun.x / sunH : 0, sz = sun ? sun.z / sunH : 1;
    const heat = clamp01(sunY * 1.4) * (1 - night);
    const dusk = this.nightPrev >= 0 && this.nightPrev < 0.5 && night >= 0.5, dawn = this.nightPrev >= 0.35 && night < 0.35;
    const first = this.nightPrev < 0; this.nightPrev = night;
    this.gust += (gust - this.gust) * Math.min(1, dt * 3);
    let near = false; for (const K of this.packs) if (Math.abs(P.x - K.x) + Math.abs(P.z - K.z) < 60) { near = true; break; }
    this.active = near; this.lowIM.visible = this.tipIM.visible = near;   // (too small to see from further off)
    // his arm, lit, held still: a warmth of its own
    const speed = c ? c.speed || 0 : 0, lit = !!(c && (c.armed || (c.charging && c.heavyCharge > 0.3)));
    this.still = speed < 0.4 ? this.still + dt : 0;
    this.armT = lit && this.still > 0.8 ? this.armT + dt : 0;
    for (const K of this.packs) {
      K.t += dt; K.nightT = K.mode === 'night' ? (K.nightT || 0) + dt : 0;
      const toNight = night >= 0.5;
      if (first || dusk || dawn || (K.mode === 'night') !== toNight) this._plan(K, toNight, sx, sz);
      else if (K.mode === 'day' && K.t > 6) this._plan(K, false, sx, sz);   // the row follows the sun round
      const far = Math.abs(P.x - K.x) + Math.abs(P.z - K.z) > 55;
      if (far) { if (K.snap !== K.mode + K.planN) { this._snap(K); K.snap = K.mode + K.planN; } continue; }
      K.snap = null;
      for (const o of K.members) this._cone(o, K, dt, P, c, night, heat, S);
      // the notes: one of them seen, the three in their row, bowed to the sun, by the fire at night
      const dK = Math.hypot(P.x - K.x, P.z - K.z);
      if (dK < 9) this._note('cone-first', K.x, K.z, 12);
      const inRow = K.members.every((o) => o.state === 'stand' && Math.hypot(o.x - o.gx, o.z - o.gz) < 0.05);
      if (inRow && K.row && Math.hypot(P.x - K.row.x, P.z - K.row.z) < 8) {
        K.seen += dt;
        if (K.seen > 2) this._note('cone-three', K.row.x, K.row.z, 10);
        if (K.mode === 'day' && heat > 0.5 && K.seen > 4) this._note('cone-sun', K.row.x, K.row.z, 10);
        if (K.mode === 'night' && K.row.fire && K.seen > 3) this._note('cone-fire', K.row.x, K.row.z, 10);
        if (K.mode === 'night' && night > 0.85 && K.seen > 6) this._note('cone-slump', K.row.x, K.row.z, 10);
      } else K.seen = 0;
    }
    // cooling after dark: now and then a ping from a cone near him
    if (night > 0.3 && night < 0.95 && near) { this.pingT -= dt * (night < 0.7 ? 1 : 0.35); if (this.pingT <= 0) { this.pingT = 0.8 + this.rng() * 2.5; const o = this._nearest(P, 14); if (o) conePing(S, this._v.set(o.x, o.y + 0.15, o.z)); } }
    if (this.gust > 0.6 && near) { const o = this._nearest(P, 10); if (o) this._note('cone-gust', o.x, o.z, 10); }
    if (near) this.drawAll();
  }

  /** Where a three goes now: out to the sun by day, to a fire or its shelter at night. Their places in a row. */
  _plan(K, night, sx, sz) {
    K.mode = night ? 'night' : 'day'; K.t = 0; K.planN = (K.planN || 0) + 1;
    let cx, cz, face, fire = false;
    if (night) {
      const w = this._warmNear(K.x, K.z, 26);
      if (w) {
        // a row round the fire, a little way off, on their side of it
        const dx = K.x - w.x, dz = K.z - w.z, d = Math.hypot(dx, dz) || 1, r = 1.35 + K.i * 0.02;
        cx = w.x + dx / d * r; cz = w.z + dz / d * r; face = Math.atan2(w.x - cx, w.z - cz); fire = true;
      } else { cx = K.x; cz = K.z; face = K.i * 1.3; }
    } else {
      // out on the sunny side of their shelter, facing the sun
      cx = K.x + sx * 2.2; cz = K.z + sz * 2.2; face = Math.atan2(sx, sz);
    }
    const W = this.world && this.world.collision;
    if (W && W.blocked(cx, this.ground.at(cx, cz) + 0.12, cz, 0.12)) { cx = K.x; cz = K.z; }
    K.row = { x: cx, z: cz, face, fire };
    // the three across the row, side by side, facing `face`
    const rx = Math.cos(face), rz = -Math.sin(face);
    K.members.forEach((o, j) => { o.gx = cx + rx * (j - 1) * GAP * (fire ? 1.6 : 1); o.gz = cz + rz * (j - 1) * GAP * (fire ? 1.6 : 1); o.gyaw = face; if (o.state === 'stand' || o.state === 'go') o.state = 'go'; });
  }
  /** Nobody to see: they are in their row already. */
  _snap(K) {
    for (const o of K.members) {
      o.x = o.gx; o.z = o.gz; o.y = this.ground.at(o.x, o.z); o.yaw = o.gyaw; o.state = 'stand'; o.down = 0; o.roll = 0; o.lift = 0;
      o.bow = K.mode === 'night' ? (K.row && K.row.fire ? 0.75 : 0.85) : 0.2; o.bowYaw = 0;
    }
    this.drawAll();
  }

  _cone(o, K, dt, P, c, night, heat, S) {
    const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz), speed = c ? c.speed || 0 : 0;
    const closing = (o.pd !== undefined ? (o.pd - d) / Math.max(dt, 1e-4) : 0); o.pd = d;
    // come at quickly: topple, and lie there until he has gone
    if (o.state !== 'down' && d < 2.6 && speed > 3.6 && closing > 2.4 && night < 0.6) {
      o.state = 'down'; o.down = 0; o.calm = 0; o.downYaw = Math.atan2(dx, dz) + (this.rng() - 0.5);
      coneTink(S, this._v.set(o.x, o.y, o.z), 1.4); if (this.puffs) this.puffs.spawn(o.x, o.y + 0.02, o.z, 3, 0.3, 0, 0, 0.7);
      this._note('cone-fall', o.x, o.z, 8);
    }
    if (o.state === 'down') {
      o.down = Math.min(1, o.down + dt * 5);
      o.calm = d > 4.5 ? o.calm + dt : 0;
      if (o.calm > 2.5) { o.down = 0.999; o.state = 'rise'; }
      return;
    }
    if (o.state === 'rise') { o.down -= dt * 1.6; if (o.down <= 0) { o.down = 0; o.state = 'go'; coneTink(S, this._v.set(o.x, o.y, o.z)); } return; }
    // near him (and not warmed by his arm): stiff, and a step away
    const warmed = this.armT > 0 && d < 6;
    o.shy = !warmed && d < 2.3 ? Math.min(1, o.shy + dt * 4) : Math.max(0, o.shy - dt * 0.8);
    let tx = o.gx, tz = o.gz;
    if (o.shy > 0.5 && d < 2.3) { tx = o.x + dx / (d || 1) * (2.4 - d); tz = o.z + dz / (d || 1) * (2.4 - d); this._note('cone-shy', o.x, o.z, 6); }
    // walk: rocking on the rim, a tink at each step
    const gd = Math.hypot(tx - o.x, tz - o.z);
    if (gd > 0.03) {
      o.stepT += dt * SPEED / STEP;
      const want = Math.atan2(tx - o.x, tz - o.z); o.yaw += clamp(angleDiff(o.yaw, want), -4 * dt, 4 * dt);
      const s = Math.min(gd, SPEED * dt * (o.shy > 0.5 ? 1.8 : 1)), nx = o.x + (tx - o.x) / gd * s, nz = o.z + (tz - o.z) / gd * s;
      const W = this.world && this.world.collision, ny = this.ground.at(nx, nz);
      if (!W || !W.blocked(nx, ny + 0.1, nz, 0.03)) { o.x = nx; o.z = nz; o.y = ny; }
      else { o.gx = o.x; o.gz = o.z; }
      const ph = o.stepT % 1; o.roll = Math.sin(o.stepT * Math.PI) * 0.13; o.lift = Math.abs(Math.sin(o.stepT * Math.PI)) * 0.006;
      if (ph < (o.lastPh ?? 1)) coneTink(S, this._v.set(o.x, o.y, o.z), d < 6 ? 0.8 : 0.3);
      o.lastPh = ph; o.state = 'go';
    } else {
      o.roll *= Math.exp(-dt * 10); o.lift = 0;
      if (o.state === 'go') { o.state = 'stand'; }
      o.yaw += clamp(angleDiff(o.yaw, o.shy > 0.5 ? Math.atan2(P.x - o.x, P.z - o.z) : o.gyaw), -2 * dt, 2 * dt);
    }
    // the bow: to the sun by day (more in the heat), to the fire at night, slumping as the night goes on; to his
    // arm if it is lit and he keeps still; stiff and straight near him; down-wind in a gust
    let bow, bowYaw = 0;
    // (through the night they slump further: about a minute from dusk to all the way over)
    const deep = night * Math.min(1, (K.nightT || 0) / 50);
    if (K.mode === 'night') bow = K.row && K.row.fire ? 0.4 + 0.42 * deep : 0.3 + 0.62 * deep;
    else bow = 0.08 + 0.35 * heat;
    if (warmed) { bow = 0.65; bowYaw = angleDiff(o.yaw, Math.atan2(P.x - o.x, P.z - o.z)); if (this.armT > 1.2) this._note('cone-arm', o.x, o.z, 8); }
    bow *= 1 - 0.85 * o.shy;
    // in the morning they straighten slowly: the bow eases toward its new mark (quickly down by night, slowly up by day)
    const rate = bow < o.bow ? (K.mode === 'day' ? 0.05 : 0.6) : 0.25;
    o.bow += (bow - o.bow) * Math.min(1, dt * (warmed || o.shy > 0.3 ? 3 : rate * 4));
    o.bowYaw += angleDiff(o.bowYaw, bowYaw) * Math.min(1, dt * 3);
    if (K.mode === 'day' && o.bow > 0.5 && night < 0.3 && Math.hypot(P.x - o.x, P.z - o.z) < 10) this._note('cone-dawn', o.x, o.z, 10);
    o.wob = this.gust > 0.45 ? (this.gust - 0.45) * 1.4 : 0;
  }

  _nearest(P, r) { let best = null, bd = r; for (const o of this.cones) { const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < bd) { bd = d; best = o; } } return best; }

  /** The tip of each cone (the stilts come and stand under it at night), and how far it is bowed. */
  tipOf(o, out) {
    const b = o.bow, yaw = o.yaw + o.bowYaw, L = this.hl, T = H - L;
    const lo = b * 0.3, hi = b, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const ax = Math.sin(lo) * L + Math.sin(hi) * T, ay = Math.cos(lo) * L + Math.cos(hi) * T;
    return out.set(o.x + fx * ax, o.y + ay, o.z + fz * ax);
  }

  drawAll() {
    const gx = GUST_DIR.x, gz = GUST_DIR.z;
    for (const o of this.cones) {
      const i = o.k;
      if (o.state === 'down' || o.state === 'rise') {
        // on its side, along the ground
        const t = o.down * o.down * (3 - 2 * o.down);
        this._e.set(t * Math.PI / 2 * 0.94, o.downYaw, 0); this._q.setFromEuler(this._e);
        this._m.compose(this._v.set(o.x, o.y + t * 0.02, o.z), this._q, this._s); this.lowIM.setMatrixAt(i, this._m);
        this._w.set(0, this.hl, 0).applyQuaternion(this._q).add(this._v);
        this._m.compose(this._w, this._q, this._s); this.tipIM.setMatrixAt(i, this._m);
        continue;
      }
      // the body leans a little with the bow, the tip a lot; in a gust both lean down-wind too
      const yaw = o.yaw + o.bowYaw, lo = o.bow * 0.3, hi = o.bow;
      const wl = o.wob ? clamp(o.wob, 0, 0.7) : 0, wy = Math.atan2(gx, gz);
      this._e.set(lo, yaw, o.roll); this._q.setFromEuler(this._e);
      if (wl > 0) { this._e.set(wl * 0.5, wy, 0); this._q2.setFromEuler(this._e); this._q.premultiply(this._q2); }
      this._m.compose(this._v.set(o.x, o.y + o.lift, o.z), this._q, this._s); this.lowIM.setMatrixAt(i, this._m);
      this._w.set(0, this.hl, 0).applyQuaternion(this._q).add(this._v);
      this._e.set(hi, yaw, o.roll); this._q.setFromEuler(this._e);
      if (wl > 0) { this._e.set(wl, wy, 0); this._q2.setFromEuler(this._e); this._q.premultiply(this._q2); }
      this._m.compose(this._w, this._q, this._s); this.tipIM.setMatrixAt(i, this._m);
    }
    this.lowIM.instanceMatrix.needsUpdate = this.tipIM.instanceMatrix.needsUpdate = true;
  }

  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  /** For the tests. */
  probe() { return this.cones.map((o) => ({ x: o.x, y: o.y, z: o.z, ground: this.ground.at(o.x, o.z), bow: o.bow, state: o.state, mode: o.pack.mode })); }
}
