// The loose things on the open ground: gravel and shards where the wind has taken the sand (kind.js lag) and in the
// washes, blocks under every rock with sand drifted behind them, the broken edges of the beds where they come out of a
// slope, clay curled up in plates round the pans, broken ware by the roads and the waste heaps. Never spread evenly:
// thick at the feet of rock and along the beds' edges, bare between.
//
// Cells of ground, seeded, as growth.js does it: a cell a frame as he comes, instances refilled when he passes from one
// to the next, a cell looked over again when something has been built since. The clay plates break under his feet and
// stay broken for as long as the cell is kept.

import * as THREE from 'three';
import { TAU, makeRng, smoothstep, noise2 } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { roadAt, edgeIn } from '../height.js';
import { MARGIN, lineZ } from '../plan.js';
import { siteOut, levelOut, WIND } from '../wild/plan.js';
import { bed } from '../wild/shapes.js';
import { shadowNearest } from '../wild/mats.js';
import { looseMat } from './mat.js';
import { HEAPS } from './plan.js';
import { standing } from '../wild/ground.js';
import * as S from './shapes.js';

const CELL = 12, LOOK = 54, ROCK = /^low-(slots|boulder|arch|fin|hood|tower|prow|brow|rim|outcrop|wash|falls|seat|split|wall|heap)/;
//            seen to   most   tried in a cell
const KINDS = [
  { id: 'gravel', far: 27, max: 330, tries: 30, jit: 0.03 },
  { id: 'block', far: 50, max: 230, tries: 16, jit: 0.13 },
  { id: 'ledge', far: 54, max: 230, tries: 6, jit: 0.05 },
  { id: 'plate', far: 25, max: 110, tries: 12, jit: 0 },
  { id: 'sherd', far: 23, max: 90, tries: 7, jit: 0 },
];
const _k = { pan: 0, lag: 0 }, _n = { x: 0, z: 0 }, _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();

export class Scatter {
  constructor(low) { this.low = low; this.cells = new Map(); this.queue = []; this.meshes = []; this.ix = 1e9; this.iz = 1e9; this.edges = null; this._list = []; this._last = null; this.broke = 0; this._ct = 0; this._again = []; this._stale = false; }
  *build(group) {
    const W = this.low.world, st = W.strata, C = st.columns[ROW.STONE], B = C.beds;
    // the beds that make a step where they come out: a hard one of some thickness, its top
    this.edges = []; for (const k of [-1, 0]) B.forEach((b) => { if (b.hard > 0.68 && b.t > 0.3) this.edges.push(C.y0 + b.b + k * C.span); });
    const g = [S.gravelGeo(), S.blockGeo(), S.ledgeGeo(), S.plateGeo(), S.sherdGeo(bed(st, ROW.ARCH, 'turquoise'), bed(st, ROW.ARCH, 'terracotta'))]; yield;
    KINDS.forEach((K, i) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(K.max), 1); a.setUsage(THREE.DynamicDrawUsage); g[i].setAttribute('aBed', a);
      const m = new THREE.InstancedMesh(g[i], looseMat(W.shared, K.far, K.jit, i === 3 ? { tint: new THREE.Color('#c9b092'), dust: 0.5 } : i === 2 ? { tint: new THREE.Color('#d8c8ab'), dust: 0.62 } : {}), K.max); m.count = 0; m.name = 'low-' + K.id; m.frustumCulled = false; m.receiveShadow = true;
      if (i === 1) { m.castShadow = true; shadowNearest(m, () => 46); } m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); this.meshes.push(m);
    });
  }
  /** Metres from (x, z) to the nearest rock standing there (up to r), and which way it lies. */
  _rock(x, z, r, y) {
    const C = this.low.world.collision; C._check(); const n = C._gather(x, z, r), L = C.shapes, I = C._cand; let d = r;
    for (let k = 0; k < n; k++) { const s = L[I[k]]; if (!s.solid || s.yMax < y + 0.3 || s.y0 > y + 1 || !ROCK.test(s.tag)) continue; const dx = x - s.x, dz = z - s.z, q = s.br + r; if (dx * dx + dz * dz > q * q) continue; const e = s.sd(x, z); if (e < d) d = e; } return d;
  }
  /** The rock that stands in or by a cell, as one number: a cell is set out again only when this has changed. */
  _sig(ci, cj) {
    return standing(this.low.world.collision, (ci + 0.5) * CELL, (cj + 0.5) * CELL, CELL * 0.71 + 3.2, ROCK);
  }
  _slope(x, z, e = 0.6) { const T = this.low.land; _n.x = (T.groundAt(x + e, z) - T.groundAt(x - e, z)) / (2 * e); _n.z = (T.groundAt(x, z + e) - T.groundAt(x, z - e)) / (2 * e); return Math.hypot(_n.x, _n.z); }
  /** An instance lying on the ground at (x, z): turned by yaw, laid to the slope. */
  _put(out, x, y, z, yaw, s, sy, bedAt) {
    const c = Math.cos(yaw), q = Math.sin(yaw); _b.set(-_n.x, 1, -_n.z).normalize(); _a.set(c, 0, -q); _a.addScaledVector(_b, -_a.dot(_b)).normalize(); _c.crossVectors(_a, _b);
    out.push(_a.x * s, _a.y * s, _a.z * s, 0, _b.x * sy, _b.y * sy, _b.z * sy, 0, _c.x * s, _c.y * s, _c.z * s, 0, x, y, z, 1); out.bed.push(bedAt);
  }
  _plant(ci, cj) {
    const r = makeRng(ci * 6151 + cj * 98317 + 11), L = this.low.land, st = this.low.world.strata, out = KINDS.map(() => { const a = []; a.bed = []; return a; }), wyaw = Math.atan2(-WIND.z, WIND.x);
    const open = (x, z) => edgeIn(x, z) > MARGIN - 6 && !(z < lineZ(x) + 1.5 && x > 540 && x < 885) && siteOut(x, z) > -1 && levelOut(x, z) > 0.6;
    KINDS.forEach((K, k) => {
      for (let t = 0; t < K.tries; t++) {
        let x = (ci + r()) * CELL, z = (cj + r()) * CELL; const pick = r(), a = r() * TAU, sz = r(); if (!open(x, z)) continue;
        const rd = roadAt(x, z).d; if (rd < (k === 4 ? 0.15 : 0.7) && !(k === 0 && rd > 0)) continue;
        let y = L.groundAt(x, z);
        if (k === 2) {
          // the edges: onto the nearest one's line, then along it both ways, a piece at a time
          if (pick > 0.75 || L.kindAt(x, z, _k).pan > 0.25) continue;
          const onto = (E) => { for (let i = 0; i < 4; i++) { const g = this._slope(x, z), h = y + st.warp(x, y, z) - E; if (g < 0.09 || g > 0.95) return false; if (Math.abs(h) < 0.02) return true; const m = Math.max(-2.4, Math.min(2.4, -h / g)); x += _n.x / g * m; z += _n.z / g * m; y = L.groundAt(x, z); } return Math.abs(y + st.warp(x, y, z) - E) < 0.06; };
          const h = y + st.warp(x, y, z); let E = 0, bd = 0.75; for (const e of this.edges) if (Math.abs(e - h) < bd) { bd = Math.abs(e - h); E = e; } if (bd > 0.7 || !onto(E)) continue;
          const x0 = x, z0 = z, y0 = y, n = 1 + Math.floor(sz * 4);
          for (const way of [1, -1]) { x = x0; z = z0; y = y0; for (let i = 0; i < n; i++) { if (i) { const g = this._slope(x, z) || 1; x += -_n.z / g * 1.5 * way; z += _n.x / g * 1.5 * way; y = L.groundAt(x, z); if (!onto(E)) break; } else if (way < 0) continue; if (!open(x, z) || roadAt(x, z).d < 0.9 || this._rock(x, z, 1, y) < 0.7) break; const g = this._slope(x, z), s = 0.9 + 0.25 * r(), w = Math.atan2(_n.z / g, -_n.x / g); _n.x *= 0.15; _n.z *= 0.15; this._put(out[2], x, y - 0.03, z, w, s, s * (0.75 + 0.9 * noise2(x * 0.4, z * 0.4)), E); } }
          continue;
        }
        if (k === 3) { L.kindAt(x, z, _k); if (pick > 0.85 * smoothstep(0.24, 0.5, _k.pan) * (1.15 - 0.75 * smoothstep(0.75, 1, _k.pan))) continue; }
        else if (k === 4) { let g = 0.42 * smoothstep(3.5, 0.3, rd) * smoothstep(0.5, 0.75, noise2(x * 0.09 + 3, z * 0.09)); for (const q of HEAPS) g = Math.max(g, 0.95 * smoothstep(q[2] + 5, q[2] - 0.5, Math.hypot(x - q[0], z - q[1]))); if (pick > g) continue; }
        else {
          const rk = this._rock(x, z, 3.2, y), foot = rk < 3.2 ? smoothstep(3.2, 0.4, rk) : 0; if (rk < (k ? 0.25 : 0.08)) continue; L.kindAt(x, z, _k);
          if (pick > (k ? 0.02 + 0.8 * foot * foot + 0.13 * _k.lag : 0.03 + 0.55 * foot + 0.6 * _k.lag)) continue;
          _k.f = foot;
        }
        const g = this._slope(x, z); if (g > 1) continue; const h = y + st.warp(x, y, z);
        if (k === 1) { const s = (0.4 + 0.95 * sz * sz) * (0.8 + 0.5 * _k.f); this._put(out[1], x, y, z, wyaw + (a / TAU - 0.5) * 0.6, s, s * (0.75 + 0.5 * r()), h + (r() < 0.6 ? 0.3 : r() * 3)); }
        else { const s = k === 0 ? 0.8 + 0.7 * sz : k === 3 ? 0.85 + 0.35 * sz : 0.8 + 0.5 * sz; this._put(out[k], x, y + (k === 3 ? 0.004 : 0), z, a, s, k === 0 ? s * (0.75 + 0.6 * _k.f) : s, h); }
      }
    });
    return { ci, cj, x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL, sig: this._sig(ci, cj), m: out.map((a) => new Float32Array(a)), b: out.map((a) => new Float32Array(a.bed)), hit: new Uint8Array(out[3].bed.length), d: 0 };
  }
  _d(ci, cj, x, z) { return Math.hypot(Math.max(0, ci * CELL - x, x - (ci + 1) * CELL), Math.max(0, cj * CELL - z, z - (cj + 1) * CELL)); }
  _look(x, z) {
    this.queue.length = 0; const a = Math.floor(x / CELL), b = Math.floor(z / CELL), n = Math.ceil(LOOK / CELL);
    for (let j = b - n; j <= b + n; j++) for (let i = a - n; i <= a + n; i++) { const d = this._d(i, j, x, z); if (d < LOOK && !this.cells.has(i + ',' + j)) this.queue.push([d, i, j]); }
    this.queue.sort((p, q) => p[0] - q[0]); this.ix = a; this.iz = b; for (const [k, c] of this.cells) if (Math.hypot(c.x - x, c.z - z) > 110) this.cells.delete(k);
  }
  _fill(x, z) {
    const L = this._list; L.length = 0; for (const c of this.cells.values()) { c.d = this._d(c.ci, c.cj, x, z); L.push(c); } L.sort((p, q) => p.d - q.d);
    KINDS.forEach((K, k) => {
      const m = this.meshes[k], A = m.instanceMatrix.array, a = m.geometry.attributes.aBed, D = a.array; let n = 0;
      for (const c of L) { if (c.d > K.far) break; const q = c.b[k], t = Math.min(q.length, K.max - n); if (t <= 0) continue; if (t === q.length) { A.set(c.m[k], n * 16); D.set(q, n); } else { A.set(c.m[k].subarray(0, t * 16), n * 16); D.set(q.subarray(0, t), n); } n += t; }
      m.count = n; m.visible = n > 0; for (const [b, u] of [[m.instanceMatrix, 16], [a, 1]]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * u); b.needsUpdate = true; }
    });
  }
  ready(x, z) { this._look(x, z); for (const [, i, j] of this.queue) this.cells.set(i + ',' + j, this._plant(i, j)); this.queue.length = 0; this._fill(x, z); }
  /** He has put his weight on some dried clay: its plates go flat. Returns how many just did. */
  _tread(p) {
    const c = this.cells.get(Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL)); if (!c) return 0; const M = c.m[3]; let n = 0;
    for (let i = 0; i < c.hit.length; i++) { if (c.hit[i]) continue; const o = i * 16; if (Math.abs(M[o + 12] - p.x) > 0.5 || Math.abs(M[o + 14] - p.z) > 0.5 || Math.abs(M[o + 13] - p.y) > 0.3) continue; c.hit[i] = 1; n++; for (const e of [4, 5, 6]) M[o + e] *= 0.22; for (const e of [0, 1, 2, 8, 9, 10]) M[o + e] *= 1.08; }
    return n;
  }
  update(dt, p, afoot) {
    const a = Math.floor(p.x / CELL), b = Math.floor(p.z / CELL); let dirty = false;
    if (a !== this.ix || b !== this.iz) { this._look(p.x, p.z); dirty = true; }
    if (this.queue.length) { const [, i, j] = this.queue.shift(); this.cells.set(i + ',' + j, this._plant(i, j)); if (!this.queue.length || this.queue.length % 12 === 0) dirty = true; }
    else {
      // (rock comes and goes with the places as he walks: only what stands by it matters to a cell)
      const n = this.low.world.collision.shapes.length; if (n !== this._n) { this._n = n; this._again.length = 0; for (const c of this.cells.values()) this._again.push(c); }
      for (let t = 0; t < 6 && this._again.length; t++) { const c = this._again.pop(), k = c.ci + ',' + c.cj; if (this.cells.get(k) !== c || this._sig(c.ci, c.cj) === c.sig) continue; const q = this._plant(c.ci, c.cj); if (q.hit.length === c.hit.length) { q.hit = c.hit; q.m[3] = c.m[3]; q.b[3] = c.b[3]; } this.cells.set(k, q); this._stale = true; break; }
      if (this._stale && !this._again.length) { this._stale = false; dirty = true; }
    }
    this.cracked = 0; if (afoot && (this._ct -= dt) <= 0) { this._ct = 0.07; const n = this._tread(p); if (n) { this.cracked = n; this.broke += n; dirty = true; } }
    if (dirty) this._fill(p.x, p.z);
  }
}

