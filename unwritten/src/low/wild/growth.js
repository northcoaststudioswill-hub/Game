// What grows in the Low Country: dry stuff, bedded like everything here, on ground that holds a little of the night's
// damp. Stands of grass fill the hollows and thin out up their sides; a fringe of it keeps to the roads' edges, where
// the flags shed what little falls; seed-heads stand over the thick of it; low bushes, twisted flat along the wind,
// sit in the lee of the dunes. Cup-reeds are the one kind that grows only here: thick in the deepest hollows and on
// the damp ground toward the lake, each stalk ending in a dry cup that the wind sounds.
// Nothing grows past the Blank's last line, on the screeds' levels (at their edge the grass is cut off dead level), or
// on the drays' track.
//
// Cells of ground are planted as he comes (a cell a frame), and the four kinds' instances refilled from the cells
// round him when he passes from one to the next. A plant comes up out of the ground as he nears it (mats.js), so
// nothing pops. A cell is looked over again when something has been built since it was planted.

import * as THREE from 'three';
import { TAU, makeRng, fbm2, noise2, smoothstep, clamp01 } from '../../core/math.js';
import { roadAt, edgeIn } from '../height.js';
import { LAKE, MARGIN, lineZ } from '../plan.js';
import { WASH } from '../forms/plan.js';
import { siteOut, levelOut } from './plan.js';
import { grassGeo, headGeo, reedGeo, bushGeo, tintGrowth } from './shapes.js';
import { growingMat, shadowNearest } from './mats.js';
import { stands, standing } from './ground.js';

const CELL = 12;
//            seen to  most in view  tried in a cell  room it needs
const KINDS = [
  { id: 'grass', far: 50, max: 780, tries: 190, r: 0.12 },
  { id: 'heads', far: 46, max: 190, tries: 22, r: 0.12 },
  { id: 'reeds', far: 66, max: 46, tries: 10, r: 0.2 },
  { id: 'bush', far: 84, max: 22, tries: 3, r: 0.75 },
];

export class Growth {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.cells = new Map(); this.key = null; this.ix = 1e9; this.iz = 1e9; this.queue = []; this.meshes = []; this.near = 0; this.reedNear = 0; this._t = 0; this._again = []; this._stale = false; }
  *build(group) {
    const { strata, shared } = this.low.world, grass = grassGeo(), heads = headGeo(), reeds = reedGeo(); tintGrowth(strata, grass, heads, reeds);
    const straw = new THREE.Color('#f7e3bb'), geos = [grass, heads, reeds]; yield; geos.push(bushGeo(strata)); yield;
    KINDS.forEach((K, i) => {
      const m = new THREE.InstancedMesh(geos[i], growingMat(shared, K.far, { tint: i === 3 ? new THREE.Color('#e2cdaa') : i === 2 ? null : straw, mask: 0, sway: [0.095, 0.075, 0.06, 0.05][i] }), K.max);
      m.count = 0; m.name = 'low-' + K.id; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = i === 3; if (i === 3) shadowNearest(m, () => 9); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); this.meshes.push(m);
    });
  }

  /** How thick things grow at (x, z): 0 bare .. 1 a stand. o.damp: the deep hollows and the lake's side. */
  lush(x, z, o) {
    const T = this.low.land, y = T.groundAt(x, z), e = 7;
    const rise = (T.groundAt(x + e, z) + T.groundAt(x - e, z) + T.groundAt(x, z + e) + T.groundAt(x, z - e)) / 4 - y;
    const hollow = smoothstep(0.1, 0.75, rise), patch = fbm2(x * 0.06 + 3, z * 0.06 - 8, 3), q = roadAt(x, z), road = q.d < 4 ? smoothstep(0.15, 0.6, q.d) * smoothstep(3.6, 0.9, q.d) : 0;
    const lake = Math.hypot(x - LAKE.x, z - LAKE.z) - LAKE.r, shore = smoothstep(46, 16, lake) * smoothstep(0.4, 0.55, patch + 0.04);
    o.road = q.d; o.y = y; o.damp = Math.max(smoothstep(0.55, 1.3, rise), shore); o.hollow = hollow;
    return clamp01(Math.max(hollow * smoothstep(0.3, 0.52, patch), road * smoothstep(0.42, 0.6, noise2(x * 0.23 + 7, z * 0.23)) * 0.8, shore * 0.9, smoothstep(0.6, 0.72, patch) * 0.5));
  }
  _sig(ci, cj) { return standing(this.low.world.collision, (ci + 0.5) * CELL, (cj + 0.5) * CELL, CELL * 0.71 + 1); }
  _plant(ci, cj) {
    const r = makeRng(ci * 7919 + cj * 104729 + 5), C = this.low.world.collision, L = this._o || (this._o = {}), out = KINDS.map(() => []), T = this.low.land;
    const cell = { ci, cj, out, sig: this._sig(ci, cj), n: 0, x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL };
    KINDS.forEach((K, k) => {
      for (let t = 0; t < K.tries; t++) {
        const x = (ci + r()) * CELL, z = (cj + r()) * CELL, pick = r(), a = r() * TAU, sz = r(); if (k === 3 && pick > 0.47) continue;       // (never as thick as that)
        if (edgeIn(x, z) < MARGIN - 9 || (z < lineZ(x) + 1.5 && x > 540 && x < 885)) continue;
        const so = siteOut(x, z); if (so < -5) continue;
        const lv = levelOut(x, z); if (lv < 0.2) continue;
        let g = this.lush(x, z, L); if (L.road < 0.12) continue;
        const pan = Math.hypot(x - WASH.pan.x, z - WASH.pan.z) - WASH.pan.r; if (pan < -1.5) g *= 0.12; if (pan < 0) L.damp = 0;                 // (dried clay: only its edge and its cracks)
        if (so < 0) g *= 0.35 * (1 + so / 5);
        if (lv < 2.6) g = Math.max(g, 0.75);
        const want = k === 0 ? 0.002 + g * g * 0.95 : k === 1 ? g * g * 0.7 + (lv < 2.6 ? 0.2 : 0) : k === 2 ? (L.damp > 0.45 ? L.damp * smoothstep(0.55, 0.66, noise2(x * 0.1 + 40, z * 0.1)) : 0) : 0.05 + 0.42 * g * (1 - L.damp * 0.7);
        if (pick > want || (k >= 2 && (L.road < 1.2 || lv < 1))) continue;
        if (this.wild.rock(x, z) < 0.2 || this.wild.trackD(x, z) < 1.75) continue;       // (the dear questions last: most are turned away before them)
        if (Math.abs(T.groundAt(x + 0.5, z) - T.groundAt(x - 0.5, z)) + Math.abs(T.groundAt(x, z + 0.5) - T.groundAt(x, z - 0.5)) > (k === 3 ? 0.5 : 0.75)) continue;
        if (stands(C, x, z, K.r)) continue;
        let s = k === 0 ? 0.5 + 0.62 * g + 0.22 * sz : k === 3 ? 0.8 + sz * 0.75 : 0.8 + sz * 0.4, h = k === 0 ? s * (0.55 + 0.6 * g) : s;
        if (k === 3) s *= 1; if (lv < 2.6 && k < 2) h = 0.42 / (k ? 1.05 : 0.75);                             // cut dead level at the edge of a screed's ground
        const c = Math.cos(a), q = Math.sin(a), yaw = k === 3 || k === 2 ? (a - Math.PI) * 0.12 : null, cc = yaw === null ? c : Math.cos(yaw), ss = yaw === null ? q : Math.sin(yaw);
        out[k].push(cc * s, 0, -ss * s, 0, 0, h, 0, 0, ss * s, 0, cc * s, 0, x, L.y - 0.03, z, 1);
        if (k === 0) cell.n++;
      }
    });
    cell.m = out.map((a) => new Float32Array(a)); cell.out = null; return cell;
  }
  _d(ci, cj, x, z) { return Math.hypot(Math.max(0, ci * CELL - x, x - (ci + 1) * CELL), Math.max(0, cj * CELL - z, z - (cj + 1) * CELL)); }
  _look(x, z) {
    this.queue.length = 0; const F = 84, a = Math.floor(x / CELL), b = Math.floor(z / CELL), n = Math.ceil(F / CELL);
    for (let j = b - n; j <= b + n; j++) for (let i = a - n; i <= a + n; i++) { const d = this._d(i, j, x, z); if (d < F && !this.cells.has(i + ',' + j)) this.queue.push([d, i, j]); }
    this.queue.sort((p, q) => p[0] - q[0]); this.ix = a; this.iz = b;
    for (const [k, c] of this.cells) if (Math.hypot(c.x - x, c.z - z) > 130) this.cells.delete(k);
  }
  /** The instances round (x, z), nearest cells first, so if there are more than there is room for the furthest go. */
  _fill(x, z) {
    const L = this._list || (this._list = []); L.length = 0; for (const c of this.cells.values()) { c.d = this._d(c.ci, c.cj, x, z); L.push(c); } L.sort((p, q) => p.d - q.d);
    KINDS.forEach((K, k) => {
      const m = this.meshes[k], A = m.instanceMatrix.array; let n = 0;
      for (const c of L) { if (c.d > K.far) break; const q = c.m[k], t = Math.min(q.length / 16, K.max - n); if (t <= 0) continue; if (t * 16 === q.length) A.set(q, n * 16); else A.set(q.subarray(0, t * 16), n * 16); n += t; }
      m.count = n; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true;
    });
  }
  ready(x, z) { this._look(x, z); for (const [, i, j] of this.queue) this.cells.set(i + ',' + j, this._plant(i, j)); this.queue.length = 0; this._fill(x, z); }
  /** The stand nearest (x, z) within r, for a worn whisk: a tussock's place, or null. */
  tussock(x, z, r, o) {
    const a = Math.floor(x / CELL), b = Math.floor(z / CELL); let bd = r;
    for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const c = this.cells.get(i + ',' + j); if (!c) continue; const q = c.m[0]; for (let k = 0; k < q.length; k += 16) { const d = Math.hypot(q[k + 12] - x, q[k + 14] - z); if (d < bd && d > 1.5) { bd = d; o.x = q[k + 12]; o.z = q[k + 14]; } } }
    return bd < r ? o : null;
  }
  update(dt, p) {
    const a = Math.floor(p.x / CELL), b = Math.floor(p.z / CELL); let dirty = false;
    if (a !== this.ix || b !== this.iz) { this._look(p.x, p.z); dirty = true; }
    if (this.queue.length) { const [, i, j] = this.queue.shift(); this.cells.set(i + ',' + j, this._plant(i, j)); if (!this.queue.length || this.queue.length % 12 === 0) dirty = true; }
    else {   // something has been built since: look over the cells where it stands, and no others
      const n = this.low.world.collision.shapes.length;
      if (n !== this._shapes) { this._shapes = n; this._again.length = 0; for (const c of this.cells.values()) this._again.push(c); }
      for (let t = 0; t < 6 && this._again.length; t++) { const c = this._again.pop(), k = c.ci + ',' + c.cj; if (this.cells.get(k) !== c || this._sig(c.ci, c.cj) === c.sig) continue; this.cells.set(k, this._plant(c.ci, c.cj)); this._stale = true; break; }
      if (this._stale && !this._again.length) { this._stale = false; dirty = true; }
    }
    if (dirty) this._fill(p.x, p.z);
    if ((this._t -= dt) <= 0) {   // how much stands round him, for the wind's sound in it
      this._t = 0.4; let g = 0, r = 0; const c = this.cells.get(a + ',' + b); if (c) { g = Math.min(1, c.n / 24); }
      const q = this.meshes[2], A = q.instanceMatrix.array; let bd = 40; for (let k = 0; k < q.count; k++) { const d = Math.hypot(A[k * 16 + 12] - p.x, A[k * 16 + 14] - p.z); if (d < bd) { bd = d; this.rx = A[k * 16 + 12]; this.rz = A[k * 16 + 14]; } } r = 1 - smoothstep(4, 26, bd);
      this.near += (g - this.near) * 0.3; this.reedNear += (r - this.reedNear) * 0.4; this.reedD = bd;
    }
  }
}
