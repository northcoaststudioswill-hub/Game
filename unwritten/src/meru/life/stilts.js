// Stilts: the Makers' kiln stilts, about the caved domes and the fallen spire top.
//
// What they are (canon): ware set in a kiln is stood on a stilt so it does not stick to the floor as it fires: a
// small three-armed star of fired clay with a point under the end of each arm (and one above, for the piece to
// rest on). Woken, a stilt still does what it was made for: it stands under things.
//
//  - They scuttle about on their three points, quick and stopping, tick-tick-tick, round whatever leans near
//    them: the shells of the caved domes, the fallen spire top where its curve comes down to the floor, the
//    broken foot of Brann's dome.
//  - In the heat of the day they go in under those, in a row, out of the sun. Near him they dash in under the
//    nearest; with nothing near they press themselves flat and keep still; once he is well away they come out.
//  - At night they go in under the fallen top's flank side by side and stay there, holding it up. And when the
//    witness cones near them slump over in the night (cones.js), a stilt goes and stands under each one's tip,
//    propping it, until the morning sun straightens it again.
//  - A hard gust catches one out in the open and cartwheels it down-wind on its points; under a lean they hold.
//  - None of them goes onto the spire floor (the Setter would set it in a row).
//
// One instanced draw.

import * as THREE from 'three';
import { A, ARENA, FALLEN, domeAt } from '../plan.js';
import { stiltGeo } from './shapes.js';
import { stiltTicks, stiltClatter } from './voices.js';
import { GUST_DIR } from './cones.js';
import { angleDiff, clamp, clamp01, makeRng, TAU } from '../../core/math.js';

const R = 0.065, SCUTTLE = 0.95, DASH = 1.9;

/** Things that lean, and the row of places under each (`face`: the way out from under, as a bearing). */
function flank(s) {
  const B = FALLEN.base, T = FALLEN.tip, ex = T.x - B.x, ez = T.z - B.z, L = Math.hypot(ex, ez), ux = ex / L, uz = ez / L;
  const r = B.r0 + (T.r1 - B.r0) * s / L, nx = -uz, nz = ux, ax = B.x + ux * s, az = B.z + uz * s;
  return { x: ax + nx * r * 0.95, z: az + nz * r * 0.95, face: Math.atan2(nx, nz), tx: ux, tz: uz, kind: 'top' };
}
function shell(k, a, r) {
  const D = domeAt(k), x = D.x + Math.cos(a) * r, z = D.z + Math.sin(a) * r;
  return { x, z, face: Math.atan2(D.x - x, D.z - z), tx: -Math.sin(a), tz: Math.cos(a), kind: 'shell' };
}
export const LEANS = [flank(12), flank(17), flank(22), flank(27), shell(1, 3.6, 5.6), shell(1, 4.4, 5.6), shell(1, 5.3, 5.6), shell(4, 2.2, 7.4), shell(4, 4.0, 7.4)];
const HOMES = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 7, 8];

export class Stilts {
  constructor(group, ground, puffs, world) {
    this.ground = ground; this.puffs = puffs; this.world = world;
    const rng = this.rng = makeRng(2909);
    this.leans = LEANS.map((L, i) => {
      const lean = { i, ...L };
      lean.slots = [-1, 0, 1].map((j) => { const x = L.x + L.tx * j * 0.24, z = L.z + L.tz * j * 0.24; return { x, z, y: ground.at(x, z), who: null, lean }; });
      return lean;
    });
    this.list = HOMES.map((h, k) => {
      const L = this.leans[h], a = rng() * TAU, r = 0.8 + rng() * 1.6, x = L.x + Math.sin(L.face) * r + Math.cos(a) * 0.4, z = L.z + Math.cos(L.face) * r + Math.sin(a) * 0.4;
      return { k, home: L, x, z, y: ground.at(x, z), yaw: rng() * TAU, state: 'wander', t: rng() * 3, gx: x, gz: z, slot: null, speed: SCUTTLE, lift: 0, roll: 0, flat: 0, spin: 0, gone: 0, cone: null, tick: 0, tumble: null };
    });
    const g = stiltGeo(R, '#e2cfac', 0.03), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66 });
    this.im = new THREE.InstancedMesh(g, mat, this.list.length); this.im.name = 'meru-stilts'; this.im.castShadow = true; this.im.frustumCulled = false;
    this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(this.im);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._tip = new THREE.Vector3();
    this.nightPrev = -1; this.onNote = null; this.active = false; this.cones = null; this.gust = 0;
    this.drawAll();
  }

  /** A free place under a lean near (x, z) within r, nearest first, or null. */
  _slotNear(x, z, r, who) {
    let best = null, bd = r;
    for (const L of this.leans) for (const s of L.slots) if (!s.who || s.who === who) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  _take(o, s) { if (o.slot && o.slot !== s) o.slot.who = null; o.slot = s; if (s) s.who = o; }

  update(dt, ctx, sun, gust = 0) {
    const P = ctx.pos, c = ctx.c, night = ctx.night || 0, S = ctx.sound;
    const heat = clamp01((sun ? sun.y : 0.6) * 1.4) * (1 - night);
    const first = this.nightPrev < 0, dusk = !first && this.nightPrev < 0.5 && night >= 0.5, dawn = !first && this.nightPrev >= 0.35 && night < 0.35; this.nightPrev = night;
    this.gust += (gust - this.gust) * Math.min(1, dt * 3);
    let near = false; for (const L of this.leans) if (Math.abs(P.x - L.x) + Math.abs(P.z - L.z) < 55) { near = true; break; }
    this.active = near; this.im.visible = near;   // (too small to see from further off)
    // he came down hard near them: every one near goes in under something
    let jolt = false; if (c && c.events) for (const e of c.events) if (e.type === 'land' && e.impact > 9) jolt = true;
    // the cones slumped over in the night want propping: the nearest free stilt goes to each
    if (this.cones && night > 0.55) for (const cn of this.cones.cones) {
      if (cn.bow < 0.66 || cn.state !== 'stand' || cn.prop) continue;
      let best = null, bd = 26; for (const o of this.list) if (!o.cone && o.state !== 'tumble') { const d = Math.hypot(o.x - cn.x, o.z - cn.z); if (d < bd) { bd = d; best = o; } }
      if (best) { best.cone = cn; cn.prop = best; this._take(best, null); best.state = 'prop'; }
    }
    for (const o of this.list) {
      if (o.cone && (night < 0.4 || o.cone.bow < 0.5 || o.cone.state !== 'stand')) { o.cone.prop = null; o.cone = null; o.state = 'wander'; }
      if (dusk || (first && night >= 0.5)) { if (!o.cone) { o.state = 'night'; this._take(o, this._slotNear(o.home.x, o.home.z, 40, o) || this._slotNear(o.x, o.z, 80, o)); } }
      if (dawn && o.state === 'night') { o.state = 'wander'; this._take(o, null); }
      const far = Math.abs(P.x - o.x) + Math.abs(P.z - o.z) > 50;
      if (far) { this._farTick(o, night); continue; }
      this._stilt(o, dt, P, c, night, heat, jolt, S);
    }
    if (near) this.drawAll();
  }

  /** Nobody to see: where it would be by now. */
  _farTick(o, night) {
    let x = o.x, z = o.z;
    if (o.state === 'prop' && o.cone) { this.cones.tipOf(o.cone, this._tip); x = this._tip.x; z = this._tip.z; o.y = this.ground.at(x, z); o.x = x; o.z = z; o.under = true; return; }
    if ((o.state === 'night' || o.state === 'under') && o.slot) { x = o.slot.x; z = o.slot.z; }
    if (o.state === 'tumble' || o.state === 'dash' || o.state === 'freeze') { o.state = night >= 0.5 ? 'night' : 'wander'; o.tumble = null; o.flat = 0; o.roll = 0; }
    if (x !== o.x || z !== o.z) { o.x = x; o.z = z; o.y = this.ground.at(x, z); }
  }

  _stilt(o, dt, P, c, night, heat, jolt, S) {
    o.t += dt;
    const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz), speed = c ? c.speed || 0 : 0;
    // a hard gust out in the open: over and over down-wind on its points
    if (this.gust > 0.72 && (o.state === 'wander' || o.state === 'freeze') && !o.tumble && this.rng() < dt * 1.5) {
      o.tumble = { t: 0, dur: 0.6 + this.rng() * 0.6, v: 1.6 + this.rng() * 0.8 }; o.state = 'tumble';
      stiltClatter(S, this._v.set(o.x, o.y, o.z)); this._note('stilt-gust', o.x, o.z, 10);
    }
    if (o.state === 'tumble') {
      const T = o.tumble; T.t += dt;
      this._move(o, o.x + GUST_DIR.x, o.z + GUST_DIR.z, T.v * (1 - T.t / T.dur), dt);
      o.roll += dt * 14; o.lift = Math.abs(Math.sin(o.roll)) * R * 0.9;
      if (T.t >= T.dur) { o.tumble = null; o.roll = 0; o.lift = 0; o.state = 'wander'; o.t = 0; stiltClatter(S, this._v.set(o.x, o.y, o.z)); }
      return;
    }
    // near him, or jolted: in under the nearest thing, or flat where it is
    const scared = (d < 2.6 && speed > 0.6) || (jolt && d < 8);
    if (scared && (o.state === 'wander' || o.state === 'freeze')) {
      const s = this._slotNear(o.x, o.z, 6, o);
      if (s) { this._take(o, s); o.state = 'dash'; o.calm = 0; this._note('stilt-hide', o.x, o.z, 8); }
      else if (o.state !== 'freeze') { o.state = 'freeze'; o.calm = 0; this._note('stilt-flat', o.x, o.z, 8); }
    }
    switch (o.state) {
      case 'wander': {
        if (heat > 0.75) { const s = this._slotNear(o.home.x, o.home.z, 6, o) || this._slotNear(o.x, o.z, 10, o); if (s) { this._take(o, s); o.state = 'dash'; o.slow = true; break; } }
        if (o.moving) { if (this._move(o, o.gx, o.gz, SCUTTLE, dt, S)) { o.moving = false; o.t = 0; o.wait = 0.6 + this.rng() * 3; } }
        else if (o.t > (o.wait || 1)) {
          const L = o.home, a = this.rng() * TAU, r = 0.6 + this.rng() * 2.4;
          o.gx = L.x + Math.sin(L.face) * 1.2 + Math.cos(a) * r; o.gz = L.z + Math.cos(L.face) * 1.2 + Math.sin(a) * r; o.moving = true;
        } else o.spin += Math.sin(o.t * 3 + o.k) * dt * 0.4;
        if (d < 10) this._note('stilt-first', o.x, o.z, 12);
        break;
      }
      case 'dash': case 'night': {
        const s = o.slot; if (!s) { o.state = night >= 0.5 ? 'night' : 'wander'; break; }
        const there = this._move(o, s.x, s.z, o.state === 'dash' && !o.slow ? DASH : SCUTTLE, dt, S);
        if (there) {
          o.spin += angleDiff(o.spin, o.home.face) * Math.min(1, dt * 4);
          if (o.state === 'dash') { o.state = 'under'; o.calm = 0; o.slow = false; }
          if (o.state === 'night' && night > 0.6 && d < 9) this._note(s.lean.kind === 'top' ? 'stilt-top' : 'stilt-under', o.x, o.z, 10);
        }
        break;
      }
      case 'under': case 'freeze': {
        o.flat = o.state === 'freeze' ? Math.min(1, o.flat + dt * 6) : Math.max(0, o.flat - dt * 4);
        o.calm = d > 6 ? (o.calm || 0) + dt : 0;
        if (d < 9 && o.state === 'under' && heat > 0.75) this._note('stilt-under', o.x, o.z, 10);
        const stay = o.state === 'under' && heat > 0.75;
        if (o.calm > 3 && !stay) { o.state = night >= 0.5 ? 'night' : 'wander'; o.t = 0; o.moving = false; o.flat = 0; if (o.state === 'wander') this._take(o, null); }
        break;
      }
      case 'prop': {
        const cn = o.cone; if (!cn) { o.state = 'wander'; break; }
        this.cones.tipOf(cn, this._tip);
        if (this._move(o, this._tip.x, this._tip.z, SCUTTLE, dt, S)) { o.under = true; if (d < 9) this._note('stilt-cone', o.x, o.z, 10); }
        break;
      }
    }
  }

  /** Scuttle toward (x, z) at `v`; ticks on its points as it goes. True once there. Never onto the spire floor,
   *  never into a wall. */
  _move(o, x, z, v, dt, S = null) {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < 0.03) { o.lift = 0; return true; }
    const s = Math.min(d, v * dt); let nx = o.x + dx / d * s, nz = o.z + dz / d * s;
    const ax = nx - A.x, az = nz - A.z, ar = Math.hypot(ax, az), lim = ARENA.rOut + 1.5;
    if (ar < lim) { nx = A.x + ax / ar * lim; nz = A.z + az / ar * lim; }
    const ny = this.ground.at(nx, nz), W = this.world && this.world.collision;
    if (W && o.state !== 'prop' && W.blocked(nx, ny + 0.06, nz, 0.03)) { o.gx = o.x; o.gz = o.z; return true; }
    o.x = nx; o.z = nz; o.y = ny;
    o.spin += angleDiff(o.spin, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
    o.tick += s; if (o.tick > 0.12) { o.tick = 0; stiltTicks(S, this._v.set(o.x, o.y, o.z), v > SCUTTLE ? 1 : 0.6); }
    o.lift = Math.abs(Math.sin(o.tick / 0.12 * Math.PI)) * 0.008;
    return false;
  }

  drawAll() {
    for (const o of this.list) {
      this._e.set(o.state === 'tumble' ? o.roll : 0, o.spin + o.k * 0.7, 0); this._q.setFromEuler(this._e);
      this._s.set(1, 1 - 0.45 * o.flat, 1);
      this._m.compose(this._v.set(o.x, o.y + o.lift, o.z), this._q, this._s); this.im.setMatrixAt(o.k, this._m);
    }
    this._s.set(1, 1, 1);
    this.im.instanceMatrix.needsUpdate = true;
  }

  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  /** For the tests. */
  probe() { return this.list.map((o) => ({ x: o.x, y: o.y, z: o.z, ground: this.ground.at(o.x, o.z), state: o.state, dA: Math.hypot(o.x - A.x, o.z - A.z) })); }
}
