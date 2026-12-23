// Whisks: the Makers' hand-brushes, on the roads.
//
// What they are (canon): a fistful of dry grass bound in a cap of turned clay, with a loop to hang it by. Sand comes
// over the flags all day long; it was swept off again. Woken, two or three of them keep each stretch of road: stroke by
// stroke along the flags, one side and then the other, sand flying off the edge; now and then one knocks its cap on a
// flag, twice, to clear itself.
//
//  - They wear short. A short one goes off the road to the nearest stand of grass, works itself round and round in it,
//    and comes back full.
//  - He keeps still, and the nearest comes over and sweeps his feet, all the way round, and stands by him a while.
//    One a riddle has shaken sand on, they come to from twice as far.
//  - A dray going by scatters sand off its rollers: they go along behind it for a way.
//  - Run at one and it falls over and is a brush, until he has gone.
//  - In a hard gust they lean on it, all one way. When the dust comes over they get in the lee of a dray if one is
//    near, or lie down where they are; when it has gone over they are at it twice as fast.
//  - At night the ones of a stretch stand leaned together, caps in, at the edge of the road.
//
// One instanced draw.

import * as THREE from 'three';
import { TAU, clamp, clamp01, angleDiff, makeRng, smoothstep } from '../../core/math.js';
import { BEATS, WIND, siteOut } from './plan.js';
import { along } from '../road.js';
import { roadLine } from '../height.js';
import { ROADS } from '../plan.js';
import { whiskGeo } from './shapes.js';
import { movingMat } from './mats.js';
import { stands } from './ground.js';
import { whiskStroke, whiskTock } from './voices.js';

const SEE = 72, HALF = 13;

export class Whisks {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.list = []; this.beats = []; this.haste = 0; this._o = { x: 0, z: 0 }; }
  *build(group) {
    const W = this.low.world, r = this.rng = makeRng(8101);
    for (const B of BEATS) {
      const P = roadLine(B.road), hw = ROADS.find((q) => q.id === B.road).hw; let s = 0, bd = 1e9; for (const q of P) { const d = Math.hypot(q.x - B.near[0], q.z - B.near[1]); if (d < bd) { bd = d; s = q.s; } }
      let a = Math.max(0, s - HALF), b = Math.min(P[P.length - 1].s, s + HALF); while (a < s && siteOut(along(P, a).x, along(P, a).z) < 3) a += 1; while (b > s && siteOut(along(P, b).x, along(P, b).z) < 3) b -= 1;
      const m = along(P, s), beat = { P, hw, a, b, x: m.x, z: m.z, home: null, list: [] }, e = along(P, (a + b) / 2 + 2); beat.home = { x: e.x + e.uz * (hw + 0.5), z: e.z - e.ux * (hw + 0.5) }; this.beats.push(beat);
      for (let k = 0; k < B.n; k++) { const o = { beat, k, s: a + (b - a) * (k + 0.5) / B.n, side: k & 1 ? 1 : -1, dir: k & 1 ? 1 : -1, x: 0, z: 0, y: 0, yaw: r() * TAU, tilt: 0, tiltA: 0, sway: 0, st: 'sweep', t: r() * 3, ph: r() * TAU, len: 0.8 + r() * 0.3, n: 0, hop: 0, tx: 0, tz: 0, cool: 0, d: 1e9, was: '' }; const q = along(P, o.s); o.x = q.x; o.z = q.z; beat.list.push(o); this.list.push(o); }
    }
    yield;
    this.im = new THREE.InstancedMesh(whiskGeo(W.strata), movingMat(W.shared, { glow: 0.4, side: THREE.DoubleSide }), this.list.length); this.im.name = 'low-whisks'; this.im.castShadow = false; this.im.receiveShadow = true; this.im.frustumCulled = false; this.im.count = 0; this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(this.im);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._ax = new THREE.Vector3(); this._up = new THREE.Vector3(0, 1, 0);
  }
  _set(o, st, t = 0) { o.was = o.st; o.st = st; o.t = t; o.n = 0; }
  /** Hops toward (x, z); true when there. */
  _go(o, x, z, v, dt) {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < 0.12) { o.hop *= 0.8; return true; }
    const yaw = Math.atan2(dx, dz); o.yaw += clamp(angleDiff(o.yaw, yaw), -6 * dt, 6 * dt);
    o.ph += dt * (6 + v * 2.2); const hop = Math.max(0, Math.sin(o.ph)), k = 0.35 + 1.3 * hop, m = Math.min(d, v * k * dt), nx = o.x + dx / d * m, nz = o.z + dz / d * m;
    o.hop = hop * 0.09 * Math.min(1, v); o.tilt = 0.12 + 0.2 * hop; o.tiltA = o.yaw;
    if (o.chk === undefined || (o.chk -= dt) <= 0) { o.chk = 0.2; o.bar = stands(this.low.world.collision, o.x + dx / d * 0.45, o.z + dz / d * 0.45, 0.16, 'low-dray'); }
    if (o.bar) { o.x += (dz / d) * v * dt * (o.k & 1 ? 1 : -1); o.z += (-dx / d) * v * dt * (o.k & 1 ? 1 : -1); } else { o.x = nx; o.z = nz; }
    return false;
  }
  update(dt, ctx, w) {
    const p = ctx.pos, c = ctx.c, S = ctx.sound, night = w.night > 0.6, blowing = w.dust > 0.25;
    if (blowing) this.haste = 70; else this.haste = Math.max(0, this.haste - dt);
    const speed = c ? c.speed || 0 : 0; let n = 0;
    for (const B of this.beats) {
      B.d = Math.hypot(p.x - B.x, p.z - B.z); if (B.d > SEE + HALF + 6) continue;
      for (const o of B.list) {
        o.d = Math.hypot(p.x - o.x, p.z - o.z); if (o.d > SEE) { if (!night && o.st !== 'sweep') this._set(o, 'sweep'); continue; }
        this._one(o, B, dt, p, c, S, w, night, blowing, speed);
        this._draw(o, n++, w);
      }
    }
    this.im.count = n; this.im.visible = n > 0; if (n) this.im.instanceMatrix.needsUpdate = true;
  }
  _one(o, B, dt, p, c, S, w, night, blowing, speed) {
    o.t += dt; o.cool = Math.max(0, o.cool - dt); const busy = o.st; let lean = 0;
    if (o.d < 11) w.note('whisk-first', o.x, o.z, 11);
    // run at: over it goes
    if (o.d < 1.3 && speed > 3.2 && busy !== 'down' && busy !== 'lean') { this._set(o, 'down'); o.tiltA = c.yaw; whiskTock(S, this._v.set(o.x, o.y, o.z), 1); w.note('whisk-down', o.x, o.z, 4); }
    if (blowing && busy !== 'lee' && busy !== 'flat') { const d = w.drays.near(o.x, o.z, 20); this._set(o, d ? 'lee' : 'flat'); o.dray = d; if (d) { o.lx = (o.k - 1) * 0.55; } }
    if (!blowing && (busy === 'lee' || busy === 'flat')) { this._set(o, 'sweep'); w.note('whisk-after', o.x, o.z, 24); }
    if (night && busy === 'sweep') this._set(o, 'home');
    switch (o.st) {
      case 'sweep': {   // along the flags, a stroke to a pace, to the side and back
        const fast = this.haste > 0 ? 1.9 : 1, q = along(B.P, o.s), lat = B.hw * 0.62 * o.side * Math.sin(o.s * 0.9 + o.k), tx = q.x + q.uz * lat, tz = q.z - q.ux * lat;
        if (Math.hypot(tx - o.x, tz - o.z) > 0.9) { this._go(o, tx, tz, 1.5, dt); break; }
        o.ph += dt * 5.2 * fast; const st = Math.sin(o.ph), yaw = Math.atan2(q.ux * o.dir, q.uz * o.dir); o.yaw += angleDiff(o.yaw, yaw + st * 0.5) * Math.min(1, dt * 8);
        o.sway = st; o.tilt = 0.34 * Math.abs(st); o.tiltA = yaw + Math.sign(st) * 1.35; o.hop = 0.03 * Math.max(0, Math.cos(o.ph * 2));
        const v = 0.42 * fast * (0.4 + 0.6 * Math.abs(Math.cos(o.ph))); o.s += o.dir * v * dt; o.x += (tx - o.x) * Math.min(1, dt * 4); o.z += (tz - o.z) * Math.min(1, dt * 4); if (o.s < B.a) o.dir = 1; if (o.s > B.b) o.dir = -1;
        if (o.sg !== st > 0) { o.sg = st > 0; if (o.d < 26) { whiskStroke(S, this._v.set(o.x, o.y, o.z), fast > 1 ? 1.3 : 1); w.puffs.spawn(o.x + Math.sin(o.tiltA) * 0.2, o.y + 0.04, o.z + Math.cos(o.tiltA) * 0.2, fast > 1 ? 5 : 2, 0.35, Math.sin(o.tiltA) * 0.8, Math.cos(o.tiltA) * 0.8, 0.7); } o.len -= 0.004 * fast; }
        if (o.t > 9 + o.k * 3) { this._set(o, 'knock'); break; }
        if (o.len < 0.74) { const g = w.growth.tussock(o.x, o.z, 11, this._o); if (g) { o.tx = g.x; o.tz = g.z; this._set(o, 'grass'); break; } else o.len = 0.8; }
        // something to follow, someone to sweep
        if (!o.cool) { const d = w.drays.near(o.x, o.z, 9); if (d && d.v > 0.4) { o.dray = d; this._set(o, 'behind'); break; } }
        if (w.still > 2.4 && !o.cool && o.d < (w.sanded > 0 ? 24 : 12) && Math.abs(p.y - o.y) < 1.2 && siteOut(p.x, p.z) > 1 && this.list.filter((q2) => q2.st === 'him' || q2.st === 'feet').length < 2 && !w.drays.riding) this._set(o, 'him');
        break;
      }
      case 'knock': { const u = o.t * 3.1; o.tilt = u < 2 ? 1.05 * Math.abs(Math.sin(u * Math.PI / 2 + Math.PI / 2)) * (u < 2 ? 1 : 0) : 0; o.hop = 0.05 * Math.max(0, Math.sin(o.t * 12)); if (o.n < 1 && o.t > 0.3) { o.n = 1; if (o.d < 24) { whiskTock(S, this._v.set(o.x, o.y, o.z)); w.puffs.spawn(o.x, o.y + 0.1, o.z, 5, 0.4, 0, 0, 0.8); } } if (o.t > 0.9) this._set(o, 'sweep'); break; }
      case 'grass': {   // worn short: into the nearest stand, round and round, and out of it full
        if (o.n < 1) { if (this._go(o, o.tx, o.tz, 1.2, dt) || o.t > 14) { o.n = 1; o.t = 0; } } else { o.yaw += dt * 7; o.tilt = 0.25; o.tiltA += dt * 5; o.hop = 0; o.len = Math.min(1.12, o.len + dt * 0.1); if (Math.random() < dt * 5) { whiskStroke(S, this._v.set(o.x, o.y, o.z), 0.6); w.puffs.spawn(o.x, o.y + 0.2, o.z, 1, 0.5, 0, 0, 0.8); } if (o.len >= 1.1) this._set(o, 'sweep'); }
        if (o.n) w.note('whisk-grass', o.x, o.z, 12); break;
      }
      case 'behind': { const d = o.dray, s = Math.sin(d.yaw), k = Math.cos(d.yaw), q = -4.6 - (o.k % 3) * 0.7, lx = (o.k - 1) * 0.9; this._go(o, d.x + s * q + k * lx, d.z + k * q - s * lx, Math.min(2.6, d.v + 0.9), dt); o.tilt += 0.3 * Math.sin(o.ph); if (o.d < 14) w.note('whisk-dray', o.x, o.z, 14); if (o.t > 16 || Math.hypot(o.x - B.x, o.z - B.z) > HALF + 8 || siteOut(o.x, o.z) < 3) { o.cool = 40; this._set(o, 'sweep'); } break; }
      case 'him': { const a = Math.atan2(o.x - p.x, o.z - p.z); if (this._go(o, p.x + Math.sin(a) * 0.52, p.z + Math.cos(a) * 0.52, 1.5, dt)) { o.a = a; this._set(o, 'feet'); } if (w.still < 0.4 || o.t > 20) { o.cool = 6; this._set(o, 'sweep'); } break; }
      case 'feet': {   // round his feet, a stroke at a time; then it stands by him
        if (w.still < 0.3) { o.cool = 10; this._set(o, 'sweep'); break; }
        if (o.t < 9) { o.ph += dt * 6.5; const st = Math.sin(o.ph); o.a += dt * 0.75 * (o.k & 1 ? 1 : -1); const tx = p.x + Math.sin(o.a) * 0.5, tz = p.z + Math.cos(o.a) * 0.5; o.x += (tx - o.x) * Math.min(1, dt * 5); o.z += (tz - o.z) * Math.min(1, dt * 5); o.yaw = o.a + Math.PI + st * 0.6; o.tilt = 0.2 + 0.34 * Math.abs(st); o.tiltA = o.a + Math.PI + Math.sign(st) * 1.0; o.hop = 0; if (o.sg !== st > 0) { o.sg = st > 0; whiskStroke(S, this._v.set(o.x, o.y, o.z), 0.8); w.puffs.spawn(o.x, o.y + 0.05, o.z, 2, 0.3, Math.sin(o.a) * 0.5, Math.cos(o.a) * 0.5, 0.6); } if (o.t > 2) { w.note(w.sanded > 0 ? 'whisk-sand' : 'whisk-feet', o.x, o.z, 3); if (o.t > 7) w.sanded = 0; } }
        else { o.tilt += (0.16 - o.tilt) * Math.min(1, dt * 5); o.tiltA = o.a + Math.PI; o.hop = 0; if (o.t > 26) { o.cool = 60; this._set(o, 'sweep'); } }
        break;
      }
      case 'down': { const u = Math.min(1, o.t * 5); o.tilt = o.t < 5.2 || o.d < 3 ? 1.42 * u * u + (o.t < 0.5 ? 0.12 * Math.sin(o.t * 26) * (1 - o.t * 2) : 0) : o.tilt - dt * 3.2; o.hop = 0; if (o.d < 3 && o.t > 5) o.t = 5; if (o.tilt <= 0.05 && o.t > 5.2) { o.tilt = 0; o.cool = 14; this._set(o, night ? 'home' : 'sweep'); } break; }
      case 'lee': {   // behind the dray, close in under the end of it that is out of the wind
        const d = o.dray, s = Math.sin(d.yaw), k = Math.cos(d.yaw), e = s * WIND.x + k * WIND.z > 0 ? 1 : -1; if (this._go(o, d.x + s * e * 2.3 + k * o.lx, d.z + k * e * 2.3 - s * o.lx, 2.3, dt)) { o.tilt += (0.2 - o.tilt) * Math.min(1, dt * 4); o.tiltA = Math.atan2(-WIND.x, -WIND.z); w.note('whisk-lee', o.x, o.z, 9); } break;
      }
      case 'flat': o.tiltA = Math.atan2(WIND.x, WIND.z); o.tilt += (1.4 - o.tilt) * Math.min(1, dt * 5); o.hop = 0; break;
      case 'home': { const a = o.k / Math.max(2, B.list.length) * TAU + 0.6, h = B.home, there = this._go(o, h.x + Math.sin(a) * 0.17, h.z + Math.cos(a) * 0.17, 0.9, dt); if (there || o.t > 30) { o.x = h.x + Math.sin(a) * 0.17; o.z = h.z + Math.cos(a) * 0.17; o.tiltA = a + Math.PI; this._set(o, 'lean'); } if (!night) this._set(o, 'sweep'); break; }
      case 'lean': o.tilt += (0.33 - o.tilt) * Math.min(1, dt * 4); o.hop = 0; if (o.d < 9) w.note('whisk-night', o.x, o.z, 9); if (!night) this._set(o, 'sweep', -o.k * 1.5); break;
    }
    // a hard gust: they lean on it
    if (o.st === 'sweep' || o.st === 'knock') lean = smoothstep(0.62, 0.95, w.gust) * 0.5; o.ln = (o.ln || 0) + (lean - (o.ln || 0)) * Math.min(1, dt * 5); if (lean > 0.3 && o.d < 10) w.note('whisk-gust', o.x, o.z, 10);
    o.y = this.low.land.groundAt(o.x, o.z); void clamp01;
  }
  _draw(o, i, w) {
    // (upright on the ground, turned, then laid over about its foot by the lean it has and the wind's)
    const k = 1 - smoothstep(SEE - 14, SEE, o.d), tx = Math.sin(o.tiltA) * o.tilt - WIND.x * (o.ln || 0), tz = Math.cos(o.tiltA) * o.tilt - WIND.z * (o.ln || 0), t = Math.hypot(tx, tz);
    this._q.setFromAxisAngle(this._up, o.yaw); if (t > 1e-3) { this._ax.set(tz / t, 0, -tx / t); this._q2.setFromAxisAngle(this._ax, t); this._q.premultiply(this._q2); }
    const onFlag = o.st === 'sweep' || o.st === 'knock' ? 0.035 : 0; this._s.set(k * (0.92 + 0.1 * o.len), k * o.len, k * (0.92 + 0.1 * o.len)); this._m.compose(this._v.set(o.x, o.y + o.hop + onFlag + 0.12 * Math.max(0, t - 0.9), o.z), this._q, this._s); this.im.setMatrixAt(i, this._m); void w;
  }
  probe() { return this.list.map((o) => ({ st: o.st, x: o.x, y: o.y, z: o.z, d: o.d, len: o.len, tilt: o.tilt })); }
}
