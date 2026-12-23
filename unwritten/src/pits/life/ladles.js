// Ladles: the Makers' slaking ladles, at the bottom of the Clay Pits (bench 3, and the floor by the water).
//
// What they are (canon): dug clay will not take a shape dry. Before it went to the mill it was slaked, soaked with
// water until it was soft right through, and in the heat the clay drying on the benches was kept wet the same way,
// ladle by ladle, carried up from the water in the bottom. A slaking ladle is a round bowl of fired clay on a long
// straight handle. Woken, they still carry water to the clay.
//
//  - They get about lying as a ladle lies on a table, bowl up, the handle's end on the ground behind: the end
//    lifts, plants, and shoves, and the ladle slides along on the round of its bowl. Full, they go slowly and
//    carefully, a little slop at each shove.
//  - Each goes down the last ramp to the water, tips its bowl in, and comes back full to wherever the clay has
//    dried pale and cracked, and pours it out there; the clay goes dark again. In the heat of the day they go back
//    and forth all day, and the clay dries behind them as fast as they wet it; a wind dries it faster still.
//  - He keeps still on the dry clay a while, and one comes to him (from the water, full) and pours it over his
//    feet, and goes back for more. Come at one quickly and it turns over on its bowl and lies flat like a dropped
//    spoon until he has gone; a full one spills, and lies a long while.
//  - In a hard gust an empty one turns on its bowl till its handle points down-wind, like a vane, and stays so.
//  - When the mill leaves a column lying on the floor, a ladle may come and pour its water over it, to keep it wet
//    until the mill comes back for it. While the mill is after him they keep off the floor: those on it go back up
//    the ramp and wait on the bench above.
//  - At night they lie along the water's edge with their bowls in it, full, and wait for the light.
//
// Three instanced draws (the ladles, the water in the full ones, the patches of clay they keep wet).

import * as THREE from 'three';
import { P, FLOOR, POOL, BENCHES, LOOP, atBearing } from '../plan.js';
import { inPool } from './ground.js';
import { GUST_DIR } from './bobs.js';
import { ladleGeo, waterGeo, softPatchGeo } from './shapes.js';
import { ladleScrape, ladlePour, ladleDip, ladleHop } from './voices.js';
import { angleDiff, clamp01, makeRng, TAU } from '../../core/math.js';

const SHOVE = 0.17, EMPTY = 0.85, FULL = 0.45, BOWL = 0.13;
const B3 = BENCHES[2];
const lp = (id) => { const a = LOOP.find((q) => q.id === id); return { ...atBearing(a.b, a.r), b: a.b, r: a.r }; };
/** The top of the last ramp (on bench 3) and its foot (on the floor). */
const RT = lp('bench3-s'), RF = lp('ramp4-foot');
/** The places on bench 3 and on the floor's dry side where the clay dries and they wet it (b, r about P). */
const SPOTS = [[-2.4, 21.4], [-2.15, 21.8], [-1.95, 21.2], [-1.4, 21.6], [-1.15, 21.0], [2.2, 8.0], [2.75, 6.6], [3.5, 8.6], [4.05, 6.4]];
/** Where they dip: well in from the pool's west edge, on the floor. */
const DIPS = [2.35, 2.75, 3.15, 3.55, 3.95].map((a) => ({ x: POOL.x + Math.cos(a) * (POOL.r - 1.0), z: POOL.z + Math.sin(a) * (POOL.r - 1.0), a }));
const N = 5;

export class Ladles {
  constructor(group, ground, puffs, world) {
    this.ground = ground; this.puffs = puffs; this.world = world;
    const rng = this.rng = makeRng(9091);
    this.spots = SPOTS.map(([b, r]) => ({ ...atBearing(b, r), b, r })).filter((s) => { const y = ground.at(s.x, s.z); s.y = y; return Math.abs(y - (s.r > 13 ? B3.y : FLOOR.y)) < 0.3; })
      .map((s, i) => ({ ...s, i, dry: 0.3 + rng() * 0.6, who: null, floor: s.r < 13 }));
    this.dips = DIPS.filter((d) => Math.hypot(d.x - P.x, d.z - P.z) < FLOOR.r - 0.8).map((d) => ({ ...d, y: ground.at(d.x, d.z), who: null }));
    this.list = [];
    for (let k = 0; k < N; k++) {
      const b = RT.b - 0.25 + k * 0.12, r = B3.r + 2.2 + (k % 2) * 0.6, p = atBearing(b, r);
      this.list.push({ k, x: p.x, z: p.z, y: ground.at(p.x, p.z), yaw: rng() * TAU, state: 'idle', t: rng() * 4, full: 0, path: [], goal: null, ph: rng(), tilt: 0, flip: 0, lift: 0, calm: 0, wait: 1 + rng() * 4, spill: 0 });
    }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    this.im = new THREE.InstancedMesh(ladleGeo(BOWL), mat, N); this.im.name = 'pits-ladles';
    this.waterIM = new THREE.InstancedMesh(waterGeo(BOWL), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, metalness: 0.1 }), N); this.waterIM.name = 'pits-ladle-water';
    const pmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    this.spotIM = new THREE.InstancedMesh(softPatchGeo(11), pmat, Math.max(1, this.spots.length)); this.spotIM.name = 'pits-wet-clay';
    this.spotIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, this.spots.length) * 3).fill(1), 3);
    for (const im of [this.im, this.waterIM, this.spotIM]) { im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im); }
    this.im.castShadow = true; this.spotIM.receiveShadow = true;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._z = new THREE.Matrix4().makeScale(0, 0, 0); this._c = new THREE.Color(); this._wet = new THREE.Color(0.22, 0.16, 0.115); this._dry = new THREE.Color(0.54, 0.45, 0.33);
    this.nightPrev = -1; this.still = 0; this.gust = 0; this.onNote = null; this.active = false; this.spotT = 0;
    this._drawSpots(); this.drawAll();
  }

  // ------------------------------------------------------------------ where they go
  _onFloor(x, z) { return Math.hypot(x - P.x, z - P.z) < FLOOR.r + 0.2; }
  /** Set a route to (x, z): down or up the ramp first if it is on the other level. */
  _route(o, x, z) {
    const a = this._onFloor(o.x, o.z), b = this._onFloor(x, z);
    o.path = a === b ? [{ x, z }] : a ? [{ x: RF.x, z: RF.z }, { x: RT.x, z: RT.z }, { x, z }] : [{ x: RT.x, z: RT.z }, { x: RF.x, z: RF.z }, { x, z }];
  }
  /** Shove along the route at v; true once at its end. Along bench 3 they keep to the bench (round, not across). */
  _go(o, v, dt, S) {
    const q = o.path[0]; if (!q) return true;
    const rf = Math.hypot(o.x - P.x, o.z - P.z), rt = Math.hypot(q.x - P.x, q.z - P.z);
    let nx, nz, dist;
    if (rf > 13.5 && rt > 13.5) {
      const bf = Math.atan2(o.z - P.z, o.x - P.x), db = angleDiff(bf, Math.atan2(q.z - P.z, q.x - P.x)), arc = db * (rf + rt) / 2;
      dist = Math.hypot(arc, rt - rf); const f = dist > 1e-4 ? Math.min(1, v * dt / dist) : 1;
      const b = bf + db * f, r = rf + (rt - rf) * f; nx = P.x + Math.cos(b) * r; nz = P.z + Math.sin(b) * r;
    } else { const dx = q.x - o.x, dz = q.z - o.z; dist = Math.hypot(dx, dz); const f = dist > 1e-4 ? Math.min(1, v * dt / dist) : 1; nx = o.x + dx * f; nz = o.z + dz * f; }
    const mx = nx - o.x, mz = nz - o.z, moved = Math.hypot(mx, mz);
    if (moved > 1e-5) o.yaw += angleDiff(o.yaw, Math.atan2(mx, mz)) * Math.min(1, dt * 7);
    o.x = nx; o.z = nz; o.y = this.ground.at(nx, nz);
    // a shove at a time: the handle's end lifts, plants, and pushes
    o.ph += moved / SHOVE; const u = o.ph % 1; o.lift = u < 0.45 ? Math.sin(u / 0.45 * Math.PI) : 0;
    if (Math.floor(o.ph) !== o.lastShove) { o.lastShove = Math.floor(o.ph); if (o.full > 0.5) ladleHop(S, this._v.set(o.x, o.y, o.z)); else ladleScrape(S, this._v.set(o.x, o.y, o.z), 0.7); }
    if (dist <= v * dt + 1e-4) { o.path.shift(); if (!o.path.length) { o.lift = 0; return true; } }
    return false;
  }

  _driest(o, allowFloor) {
    let best = null, bs = 0.45;
    for (const s of this.spots) { if (s.who && s.who !== o) continue; if (s.floor && !allowFloor) continue; const v = s.dry - Math.hypot(s.x - o.x, s.z - o.z) * 0.01; if (v > bs) { bs = v; best = s; } }
    return best;
  }
  _dipFor(o) { let best = null, bd = 1e9; for (const d of this.dips) { if (d.who && d.who !== o) continue; const e = Math.hypot(d.x - o.x, d.z - o.z); if (e < bd) { bd = e; best = d; } } return best; }
  _release(o) { if (o.spot && o.spot.who === o) o.spot.who = null; if (o.dip && o.dip.who === o) o.dip.who = null; o.spot = null; o.dip = null; }

  // ------------------------------------------------------------------ per frame
  update(dt, ctx, sun, gust = 0, mill = null) {
    const Pp = ctx.pos, c = ctx.c, night = ctx.night || 0, S = ctx.sound;
    const heat = clamp01((sun ? sun.y : 0.6) * 1.4) * (1 - night);
    const first = this.nightPrev < 0, dusk = !first && this.nightPrev < 0.5 && night >= 0.5, dawn = !first && this.nightPrev >= 0.35 && night < 0.35; this.nightPrev = night;
    this.gust += (gust - this.gust) * Math.min(1, dt * 3);
    // the clay dries in the sun (faster in a wind), and not at all at night
    const dryRate = heat * 0.012 * (1 + this.gust * 0.8);
    for (const s of this.spots) s.dry = Math.min(1, s.dry + dt * dryRate);
    const dP = Math.hypot(Pp.x - P.x, Pp.z - P.z);
    this.active = dP < 55; this.im.visible = this.waterIM.visible = this.active; this.spotIM.visible = dP < 70;
    const floorShut = !!(mill && mill.awake && mill.alive);
    if (!this.active) { this._far(night, first || dusk || dawn, floorShut); if ((this.spotT -= dt) <= 0) { this.spotT = 2; this._drawSpots(); } return; }
    const speed = c ? c.speed || 0 : 0;
    this.still = speed < 0.15 && c && c.state === 'ground' ? this.still + dt : 0;
    let jolt = false; if (c && c.events) for (const e of c.events) if (e.type === 'land' && e.impact > 9) jolt = true;
    for (const o of this.list) {
      if ((dusk || (first && night >= 0.5)) && o.state !== 'shy') { this._release(o); o.state = 'toNight'; o.t = 0; const d = this._dipFor(o); o.dip = d; if (d) { d.who = o; this._route(o, d.x, d.z); } }
      if (dawn && (o.state === 'night' || o.state === 'toNight')) { this._release(o); o.state = 'idle'; o.t = 0; o.wait = 1 + this.rng() * 5; }
      // the mill after him: off the floor, and wait on the bench above
      if (floorShut && this._onFloor(o.x, o.z) && o.state !== 'leave' && o.state !== 'shy') { this._release(o); o.state = 'leave'; o.path = [{ x: RF.x, z: RF.z }, { x: RT.x, z: RT.z }]; }
      this._ladle(o, dt, Pp, c, night, heat, speed, jolt, floorShut, mill, S);
    }
    if ((this.spotT -= dt) <= 0) { this.spotT = 0.5; this._drawSpots(); }
    this.drawAll();
  }

  /** Nobody near: where they would be by now. */
  _far(night, turn, floorShut) {
    if (!turn) return;
    for (const o of this.list) {
      this._release(o); o.path.length = 0; o.flip = 0; o.tilt = 0; o.lift = 0;
      if (night >= 0.5 && !floorShut) { const d = this._dipFor(o); if (d) { d.who = o; o.dip = d; o.x = d.x; o.z = d.z; o.y = this.ground.at(d.x, d.z); o.yaw = Math.atan2(d.x - POOL.x, d.z - POOL.z) + Math.PI; } o.state = 'night'; o.full = 1; }
      else { const p = atBearing(RT.b - 0.25 + o.k * 0.12, B3.r + 2.2 + (o.k % 2) * 0.6); o.x = p.x; o.z = p.z; o.y = this.ground.at(p.x, p.z); o.state = 'idle'; o.full = 0; }
    }
  }

  _ladle(o, dt, Pp, c, night, heat, speed, jolt, floorShut, mill, S) {
    o.t += dt;
    const dx = o.x - Pp.x, dz = o.z - Pp.z, d = Math.hypot(dx, dz), level = Math.abs(Pp.y - o.y) < 1.0;
    if (d < 12 && level) this._note('ladle-first', o.x, o.z, 12);
    // he comes at it quickly (or lands hard near it): over on its bowl, flat, until he has gone
    const toward = c && c.vel ? -(c.vel.x * dx + c.vel.z * dz) / (d || 1) : 0;
    if (o.state !== 'shy' && level && ((d < 2.4 && speed > 2.6 && toward > 1.5) || (jolt && d < 6))) {
      if (o.full > 0.5) { o.full = 0; o.spill = 1; this._wetNear(o.x, o.z, 1.2); this._note('ladle-spill', o.x, o.z, 8); if (this.puffs) this.puffs.spawn(o.x, o.y + 0.05, o.z, 6, 0.5, 0, 0, 0.6); }
      else this._note('ladle-shy', o.x, o.z, 8);
      this._release(o); o.state = 'shy'; o.t = 0; o.calm = 0; o.lift = 0;
    }
    // a hard gust: an empty one in the open turns on its bowl till its handle points down-wind
    const vane = this.gust > 0.7 && o.full < 0.5 && o.state !== 'shy' && o.state !== 'pour' && o.state !== 'dip';
    if (vane) { o.yaw += angleDiff(o.yaw, Math.atan2(-GUST_DIR.x, -GUST_DIR.z)) * Math.min(1, dt * 3); o.lift = 0; o.tilt *= Math.exp(-dt * 6); if (d < 14) this._note('ladle-vane', o.x, o.z, 14); return; }
    switch (o.state) {
      case 'shy': {
        o.flip = Math.min(1, o.flip + dt * 6);
        o.calm = d > 5 ? o.calm + dt : 0;
        if (o.calm > (o.spill ? 6 : 2.5)) { o.spill = 0; o.state = 'right'; o.t = 0; }
        break;
      }
      case 'right': o.flip = Math.max(0, o.flip - dt * 3); if (o.flip <= 0) { o.state = 'idle'; o.t = 0; o.wait = 0.5; } break;
      case 'idle': {
        o.tilt *= Math.exp(-dt * 5); o.lift = 0;
        // after dark, to the water's edge for the night (once the mill is not after him)
        if (night >= 0.5 && !floorShut) { const dp = this._dipFor(o); if (dp) { dp.who = o; o.dip = dp; this._route(o, dp.x, dp.z); o.state = 'toNight'; o.t = 0; } break; }
        if (o.t < o.wait) break;
        // he keeps still on the dry clay: water for his feet
        if (this.still > 4 && level && d < 14 && !this.list.some((q) => q.forHim) && !(floorShut && this._onFloor(Pp.x, Pp.z))) { o.forHim = true; }
        const spot = o.forHim ? null : this._driest(o, !floorShut);
        const col = !spot && !floorShut && mill && this.rng() < 0.3 ? mill.work.lying.find((q) => q.state === 'lying' && !q.last && !q.wetBy) : null;
        if (!spot && !o.forHim && !col) { o.t = 0; o.wait = 2 + this.rng() * 3; break; }
        if (floorShut) { o.forHim = false; o.t = 0; o.wait = 2; break; }   // no water to be had while the mill is after him
        if (spot) { spot.who = o; o.spot = spot; }
        if (col) { col.wetBy = o; o.col = col; }
        const dip = this._dipFor(o); if (!dip) { this._release(o); o.forHim = false; break; }
        dip.who = o; o.dip = dip; this._route(o, dip.x, dip.z); o.state = 'fetch'; o.t = 0;
        break;
      }
      case 'fetch': if (this._go(o, EMPTY, dt, S)) { o.state = 'dip'; o.t = 0; } break;
      case 'dip': {   // tips its bowl into the water, and up full
        const u = clamp01(o.t / 1.3); o.tilt = Math.sin(u * Math.PI) * 0.8;
        if (u > 0.5 && o.full < 1) { o.full = 1; ladleDip(S, this._v.set(o.x, o.y, o.z)); this._note('ladle-dip', o.x, o.z, 14); }
        if (u >= 1) {
          if (o.dip && o.dip.who === o) o.dip.who = null; o.dip = null;
          const T = o.forHim ? { x: Pp.x, z: Pp.z } : o.col ? mill.work.mid(o.col) : o.spot;
          if (!T) { o.state = 'idle'; o.t = 0; break; }
          this._route(o, T.x, T.z); o.state = 'carry'; o.t = 0;
        }
        break;
      }
      case 'carry': {
        if (o.forHim && (this.still < 0.5 || !level && d > 3)) { o.forHim = false; const s = this._driest(o, !floorShut); if (s) { s.who = o; o.spot = s; this._route(o, s.x, s.z); } }
        if (o.forHim) { const q = o.path[o.path.length - 1]; if (q) { q.x = Pp.x + dx / (d || 1) * 0.35; q.z = Pp.z + dz / (d || 1) * 0.35; } }
        if (o.col && o.col.state !== 'lying') { o.col.wetBy = null; o.col = null; const s = this._driest(o, !floorShut); if (s) { s.who = o; o.spot = s; this._route(o, s.x, s.z); } }
        if (this._go(o, FULL, dt, S)) { o.state = 'pour'; o.t = 0; }
        break;
      }
      case 'pour': {
        const u = clamp01(o.t / 1.5); o.tilt = Math.sin(Math.min(1, u * 1.4) * Math.PI / 2) * 1.0 * (u < 0.85 ? 1 : (1 - u) / 0.15);
        if (u > 0.3 && o.full > 0) {
          o.full = 0; ladlePour(S, this._v.set(o.x, o.y, o.z));
          if (this.puffs) this.puffs.spawn(o.x + Math.sin(o.yaw) * 0.25, o.y + 0.05, o.z + Math.cos(o.yaw) * 0.25, 5, 0.3, 0, 0, 0.5);
          if (o.forHim) this._note('ladle-him', o.x, o.z, 2.5);
          else if (o.col) { this._note('ladle-mill', o.x, o.z, 16); o.col.wetBy = null; o.col = null; }
          else { this._wetNear(o.x, o.z, 1.4); this._note(heat > 0.75 ? 'ladle-heat' : 'ladle-pour', o.x, o.z, 12); }
        }
        if (u >= 1) { o.tilt = 0; this._release(o); o.forHim = false; o.state = 'idle'; o.t = 0; o.wait = heat > 0.6 ? 0.3 : 2 + this.rng() * 4; }
        break;
      }
      case 'leave': if (this._go(o, o.full > 0.5 ? FULL : EMPTY, dt, S)) { o.state = 'idle'; o.t = 0; o.wait = 3; } break;
      case 'toNight': {
        if (floorShut) { o.state = 'leave'; o.path = this._onFloor(o.x, o.z) ? [{ x: RF.x, z: RF.z }, { x: RT.x, z: RT.z }] : []; break; }
        if (this._go(o, EMPTY, dt, S)) { o.state = 'night'; o.t = 0; o.full = 1; }
        break;
      }
      case 'night': {
        // bowl in the water, the handle out over the edge
        if (o.dip) o.yaw += angleDiff(o.yaw, Math.atan2(o.dip.x - POOL.x, o.dip.z - POOL.z) + Math.PI) * Math.min(1, dt * 2);
        o.tilt += (0.25 - o.tilt) * Math.min(1, dt * 2);
        if (d < 12 && o.t > 3) this._note('ladle-night', o.x, o.z, 12);
        if (floorShut) { this._release(o); o.state = 'leave'; o.path = [{ x: RF.x, z: RF.z }, { x: RT.x, z: RT.z }]; }
        break;
      }
    }
  }

  /** Water on the clay near (x, z): the spots there go dark. */
  _wetNear(x, z, r) { for (const s of this.spots) if (Math.hypot(s.x - x, s.z - z) < r + 0.7) s.dry = 0; }

  drawAll() {
    for (const o of this.list) {
      // lying bowl up; tipped forward to pour or dip; over on its bowl when shy; the handle's end lifting as it shoves
      const flipped = o.flip > 0.5;
      this._e.set(o.tilt * (1 - o.flip) + o.lift * 0.07, o.yaw, o.flip * Math.PI);
      this._q.setFromEuler(this._e);
      const y = o.y + Math.sin(o.tilt) * BOWL * 0.9 + Math.sin(o.flip * Math.PI) * 0.12 + (flipped ? 0.095 : 0) + (inPool(o.x, o.z) && o.state === 'night' ? -0.04 : 0);
      this._m.compose(this._v.set(o.x, y, o.z), this._q, this._s.set(1, 1, 1)); this.im.setMatrixAt(o.k, this._m);
      if (o.full > 0.5 && !flipped && o.tilt < 0.3) this.waterIM.setMatrixAt(o.k, this._m); else this.waterIM.setMatrixAt(o.k, this._z);
    }
    this.im.instanceMatrix.needsUpdate = true; this.waterIM.instanceMatrix.needsUpdate = true;
  }

  _drawSpots() {
    this.spots.forEach((s, i) => {
      this._m.compose(this._v.set(s.x, s.y + 0.015, s.z), this._q.identity(), this._s.set(0.75, 1, 0.75)); this.spotIM.setMatrixAt(i, this._m);
      this.spotIM.setColorAt(i, this._c.copy(this._wet).lerp(this._dry, s.dry));
    });
    this._s.set(1, 1, 1);
    this.spotIM.instanceMatrix.needsUpdate = true; this.spotIM.instanceColor.needsUpdate = true;
  }

  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  /** For the tests. */
  probe() { return this.list.map((o) => ({ state: o.state, x: o.x, y: o.y, z: o.z, ground: this.ground.at(o.x, o.z), full: o.full, floor: this._onFloor(o.x, o.z) })); }
}
