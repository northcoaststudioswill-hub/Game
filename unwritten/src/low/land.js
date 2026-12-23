// The Low Country's land: its height table (height.js), the ground he stands on, its bounds, and its mesh, drawn in
// chunks near him and as one coarse sheet everywhere else.
//
//   land.groundAt(x, z)      the ground: exactly the near mesh's triangles, and a patch's own where one lies
//   land.addPatch({...})     finer ground for a place (see below)
//   land.inLow(x, z)         true anywhere he may stand in the Low Country, its road in from the pit included
//   land.step(ms)            builds what is wanted next, for at most about `ms`; true when nothing is left to do
//   land.ready(x, z)         makes sure all that is near (x, z) stands now (after a jump of place)
//
// Costs are kept off the start: only the coarse sheet's samples are worked out when the game loads. The full table
// fills as he comes down Ahn-Meru's road, or at once if anything asks for the ground first.
//
// A patch: { id, x0, z0, x1, z1 (snapped outward to the table's samples), k (its samples per table sample: 2, 3 or 4),
//   height(x, z, base) -> y, mask(x, z) -> 0..1 worn (optional), wet(x, z) -> 0..1 (optional),
//   kind(x, z, o) sets o.pan and o.lag, 0..1: dried clay, stones (optional: ground/kind.js says it otherwise) }. Its edge is held to
//   the table's, so the two meet with no crack. Patches must not overlap, and must be added before the table fills
//   (a place's static `patches`: index.js).

import * as THREE from 'three';
import { lerp, clamp, clamp01, smoothstep } from '../core/math.js';
import { TABLE, MARGIN, WAY_IN } from './plan.js';
import { lowField, roadAt, edgeIn } from './height.js';
import { WAY_ON_PATH } from '../pits/level/field.js';
import { lowMats, detail } from './ground/mat.js';
import { makeTiles } from './ground/tex.js';
import { groundKind } from './ground/kind.js';

const CH = 40, NC = (TABLE.nx - 1) / CH, FAR = 5;      // chunk: 40 cells (48 m); the far sheet takes every 5th sample
const NEAR = 92, DROP = 116;                           // chunks within NEAR of him are built and shown, past DROP hidden
const { x0: X0, z0: Z0, st: ST, nx: NX, nz: NZ } = TABLE;

class Grid {
  constructor(x0, z0, st, nx, nz) { Object.assign(this, { x0, z0, st, nx, nz }); this.h = new Float32Array(nx * nz); this.full = false; }
  at(x, z) {
    const fx = clamp((x - this.x0) / this.st, 0, this.nx - 1.00001), fz = clamp((z - this.z0) / this.st, 0, this.nz - 1.00001);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * this.nx + i, H = this.h;
    const a = H[o], b = H[o + 1], c = H[o + this.nx], d = H[o + this.nx + 1];
    if ((i + j) & 1) return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
    return u > v ? a + (b - a) * u + (d - b) * v : a + (c - a) * v + (d - c) * u;
  }
}

export class Land {
  constructor(world, group) {
    this.world = world; this.group = new THREE.Group(); this.group.name = 'low-land'; group.add(this.group);
    this.T = new Grid(X0, Z0, ST, NX, NZ); this._row = 0;
    this.mats = lowMats(world); this._tiles = makeTiles();
    this.patches = []; this.chunks = new Map(); this.queue = []; this._shown = new Set(); this._farKey = '';
    this._buildFar();
  }

  // ---------------------------------------------------------------- the table
  addPatch(o) {
    if (this.T.full) throw new Error('low: patch added after the ground was made: ' + o.id);
    const i0 = Math.floor((o.x0 - X0) / ST + 1e-6), i1 = Math.ceil((o.x1 - X0) / ST - 1e-6), j0 = Math.floor((o.z0 - Z0) / ST + 1e-6), j1 = Math.ceil((o.z1 - Z0) / ST - 1e-6), k = o.k || 2;
    for (const q of this.patches) if (i0 < q.i1 && i1 > q.i0 && j0 < q.j1 && j1 > q.j0) throw new Error(`low: patches ${o.id} and ${q.id} overlap`);
    const P = { ...o, k, i0, i1, j0, j1, G: new Grid(X0 + i0 * ST, Z0 + j0 * ST, ST / k, (i1 - i0) * k + 1, (j1 - j0) * k + 1), mesh: null };
    P.wx0 = P.G.x0; P.wz0 = P.G.z0; P.wx1 = X0 + i1 * ST; P.wz1 = Z0 + j1 * ST;
    this.patches.push(P); return P;
  }
  /** Fills some rows of the table, then the patches; true when it is all there. */
  _fill(rows) {
    const T = this.T; if (T.full) return true;
    for (; rows > 0 && this._row < NZ; rows--, this._row++) { const j = this._row, z = Z0 + j * ST; for (let i = 0; i < NX; i++) T.h[j * NX + i] = lowField(X0 + i * ST, z); }
    if (this._row < NZ) return false;
    // (a patch's row costs as its length does: counted against the table's)
    for (const P of this.patches) {
      const G = P.G, cost = G.nx / NX * 1.5; if (P._row === undefined) P._row = 0;
      for (; P._row < G.nz; P._row++) {
        if (rows <= 0) return false; rows -= cost;
        const j = P._row, z = G.z0 + j * G.st;
        for (let i = 0; i < G.nx; i++) {
          const x = G.x0 + i * G.st, edge = Math.min(i, G.nx - 1 - i, j, G.nz - 1 - j), coarse = T.at(x, z);
          if (edge === 0) { G.h[j * G.nx + i] = coarse; continue; }
          const y = lowField(x, z); G.h[j * G.nx + i] = lerp(coarse, P.height ? P.height(x, z, y) : y, smoothstep(0, P.k * 2, edge));
        }
      }
    }
    T.full = true; return true;
  }
  ensure() { while (!this._fill(64)); }
  patchAt(x, z) { for (const P of this.patches) if (x >= P.wx0 && x <= P.wx1 && z >= P.wz0 && z <= P.wz1) return P; return null; }
  groundAt(x, z) { if (!this.T.full) this.ensure(); const P = this.patches.length ? this.patchAt(x, z) : null; return P ? P.G.at(x, z) : this.T.at(x, z); }

  // ---------------------------------------------------------------- where he may be
  inLow(x, z) { return (x > X0 && edgeIn(x, z) >= MARGIN - 0.5 && z > Z0 && z < TABLE.z1) || this.onWayIn(x, z) < 0; }
  /** Metres out from the road round the pit (below 0 on it). */
  onWayIn(x, z) {
    let best = 1e9; if (x > 492 || x < 360) return best;
    for (let i = 0; i + 1 < WAY_ON_PATH.length; i++) {
      const a = WAY_ON_PATH[i], b = WAY_ON_PATH[i + 1], ex = b.x - a.x, ez = b.z - a.z, t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez));
      const d = Math.hypot(x - a.x - ex * t, z - a.z - ez * t) - a.w - 0.6; if (d < best) { best = d; _near.x = a.x + ex * t; _near.z = a.z + ez * t; _near.w = a.w + 0.6; }
    }
    return best;
  }
  /** The east bounds (layout.js setEastBounds) with this country added to the ones before it. */
  bounds(prev) {
    return (pos, r) => {
      const x = pos.x, z = pos.z;
      if (x > X0 - 2 && edgeIn(x, z) >= MARGIN) return;
      const d = this.onWayIn(x, z); if (d <= 0) return;
      if (x > X0 + 1) {
        // out past the ridge's foot: back down its slope (the edge's own distance falls off smoothly enough to slide on)
        for (let n = 0; n < 5; n++) {
          const e = edgeIn(pos.x, pos.z); if (e >= MARGIN - 0.01) break;
          const gx = edgeIn(pos.x + 0.6, pos.z) - edgeIn(pos.x - 0.6, pos.z), gz = edgeIn(pos.x, pos.z + 0.6) - edgeIn(pos.x, pos.z - 0.6), gl = Math.hypot(gx, gz) || 1;
          const m = Math.min(3, MARGIN - e); pos.x += gx / gl * m; pos.z += gz / gl * m;
        }
        return;
      }
      // beside the pit's road: back onto it, unless the levels before this one have him nearer
      const k = _near.w / (d + _near.w), mx = _near.x + (x - _near.x) * k, mz = _near.z + (z - _near.z) * k;
      prev(pos, r);
      if (pos.x === x && pos.z === z) return;
      if ((mx - x) ** 2 + (mz - z) ** 2 < (pos.x - x) ** 2 + (pos.z - z) ** 2) { pos.x = mx; pos.z = mz; }
    };
  }

  // ---------------------------------------------------------------- what it looks like
  _vert(x, y, z, rise, wear, wet) {
    const e = _e; e[0] = y + this.world.strata.warp(x, y, z); e[1] = clamp01(0.82 - rise * 0.13 - wet * 0.3); e[2] = wear; return e;
  }
  /** What lies on the ground at (x, z) (ground/kind.js), into o: as the mesh there has it. */
  kindAt(x, z, o) {
    const y = this.groundAt(x, z), K = 5.4, g = (a, b) => this.groundAt(x + a, z + b), P = this.patchAt(x, z); o.pan = o.lag = 0;
    groundKind(x, z, (g(K, 0) + g(-K, 0) + g(0, K) + g(0, -K) + g(K, K) + g(-K, -K)) / 6 - y, 0, o); if (P && P.kind) P.kind(x, z, o); return o;
  }
  /** How worn the ground is at (x, z): the roads. */
  _wear(x, z) { const q = roadAt(x, z); return q.d < 1.6 ? 0.5 * (1 - smoothstep(-0.8, 1.6, q.d)) : 0; }

  /** The whole country at every FARth sample: always there, less the cells the near chunks cover. */
  _buildFar() {
    const n = (NX - 1) / FAR + 1, st = ST * FAR, H = new Float32Array(n * n), pos = new Float32Array(n * n * 3), sed = new Float32Array(n * n * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = lowField(X0 + i * st, Z0 + j * st);
    this.F = { n, st, H };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const o = j * n + i, x = X0 + i * st, z = Z0 + j * st, y = H[o] - (i && j && i < n - 1 && j < n - 1 ? 0.12 : 0); let s = 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s += H[clamp(j + b, 0, n - 1) * n + clamp(i + a, 0, n - 1)];
      pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; const e = this._vert(x, y, z, s / 4 - y, this._wear(x, z), 0); sed[o * 3] = e[0]; sed[o * 3 + 1] = e[1]; sed[o * 3 + 2] = e[2];
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSed', new THREE.BufferAttribute(sed, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array((n - 1) * (n - 1) * 6 + 0), 1)); g.index.setUsage(THREE.DynamicDrawUsage);
    this._farIndex(g, () => false); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = this.farMesh = new THREE.Mesh(g, this.mats.ground); m.name = 'low-far'; m.receiveShadow = true; this.group.add(m);
  }
  _farIndex(g, hidden) {
    const n = this.F.n, a = g.index.array, per = CH / FAR; let q = 0;
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      if (hidden(Math.floor(i / per), Math.floor(j / per))) continue;
      const o = j * n + i;
      if ((i + j) & 1) { a[q++] = o; a[q++] = o + n; a[q++] = o + 1; a[q++] = o + 1; a[q++] = o + n; a[q++] = o + n + 1; }
      else { a[q++] = o; a[q++] = o + n; a[q++] = o + n + 1; a[q++] = o; a[q++] = o + n + 1; a[q++] = o + 1; }
    }
    g.setDrawRange(0, q); g.index.needsUpdate = true;
  }

  /** A sheet of ground from a grid, cells [i0, i1) x [j0, j1), less those `skip` says; a skirt round its open edges. */
  _sheet(G, i0, i1, j0, j1, { skip = null, mask = null, wet = null, kind = null, skirt = 1.6 } = {}) {
    const w = i1 - i0 + 1, d = j1 - j0 + 1, cnt = w * d, K = Math.max(1, Math.round(5.4 / G.st)), edge = [], whole = G === this.T;
    const pos = [], nor = [], sed = [], grd = [], idx = [], H = G.h, at = (i, j) => H[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)];
    // (just off a patch's edge its neighbour's slope is the table's: read it there, so the light does not break)
    const slope = (x, z, i, j) => (i > 0 && j > 0 && i < G.nx - 1 && j < G.nz - 1 ? [(at(i + 1, j) - at(i - 1, j)) / (2 * G.st), (at(i, j + 1) - at(i, j - 1)) / (2 * G.st)]
      : [(this.T.at(x + ST, z) - this.T.at(x - ST, z)) / (2 * ST), (this.T.at(x, z + ST) - this.T.at(x, z - ST)) / (2 * ST)]);
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) {
      const gi = i0 + i, gj = j0 + j, x = G.x0 + gi * G.st, z = G.z0 + gj * G.st, y = at(gi, gj), [sx, sz] = slope(x, z, gi, gj), l = 1 / Math.hypot(sx, 1, sz);
      const far = (i, j) => (whole || (i >= 0 && j >= 0 && i < G.nx && j < G.nz) ? at(i, j) : this.T.at(G.x0 + i * G.st, G.z0 + j * G.st));   // (off a patch: the table's)
      const rise = (far(gi + K, gj) + far(gi - K, gj) + far(gi, gj + K) + far(gi, gj - K) + far(gi + K, gj + K) + far(gi - K, gj - K)) / 6 - y;
      const e = this._vert(x, y, z, rise, Math.max(this._wear(x, z), mask ? mask(x, z) : 0), wet ? wet(x, z) : 0);
      pos.push(x, y, z); nor.push(-sx * l, l, -sz * l); sed.push(e[0], e[1], e[2]);
      _k.pan = _k.lag = 0; groundKind(x, z, rise, e[2], _k); if (kind) kind(x, z, _k); grd.push(255 * clamp01(_k.pan), 255 * clamp01(_k.lag), 0, 0);
    }
    const open = (i, j) => i < 0 || j < 0 || i >= w - 1 || j >= d - 1 || (skip && skip(i0 + i, j0 + j));
    for (let j = 0; j < d - 1; j++) for (let i = 0; i < w - 1; i++) {
      if (skip && skip(i0 + i, j0 + j)) continue;
      const a = j * w + i, b = a + 1, c = a + w, e = c + 1;
      if ((i0 + i + j0 + j) & 1) idx.push(a, c, b, b, c, e); else idx.push(a, c, e, a, e, b);
      if (open(i - 1, j)) edge.push(a, c); if (open(i + 1, j)) edge.push(e, b); if (open(i, j - 1)) edge.push(b, a); if (open(i, j + 1)) edge.push(c, e);
    }
    const low = new Map(), down = (v) => { let o = low.get(v); if (o === undefined) { o = pos.length / 3; pos.push(pos[v * 3], pos[v * 3 + 1] - skirt, pos[v * 3 + 2]); nor.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]); sed.push(sed[v * 3], sed[v * 3 + 1], sed[v * 3 + 2]); grd.push(0, 0, 0, 0); low.set(v, o); } return o; };
    for (let q = 0; q < edge.length; q += 2) { const a = edge[q], b = edge[q + 1], la = down(a), lb = down(b); idx.push(a, la, b, b, la, lb, a, b, la, b, lb, la); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3)); g.setAttribute('aGrd', new THREE.BufferAttribute(new Uint8Array(grd), 4, true));
    g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); void cnt;
    return g;
  }
  _chunk(ci, cj) {
    const k = cj * NC + ci; let C = this.chunks.get(k); if (C) return C;
    C = { ci, cj, mesh: null }; this.chunks.set(k, C);
    const i0 = ci * CH, j0 = cj * CH, own = this.patches.filter((P) => P.i0 < i0 + CH && P.i1 > i0 && P.j0 < j0 + CH && P.j1 > j0);
    const skip = own.length ? (i, j) => own.some((P) => i >= P.i0 && i < P.i1 && j >= P.j0 && j < P.j1) : null;
    const g = this._sheet(this.T, i0, i0 + CH, j0, j0 + CH, { skip });
    C.mesh = new THREE.Mesh(g, this.mats.ground); C.mesh.name = 'low-chunk'; C.mesh.receiveShadow = true; C.mesh.visible = false;
    // a patch is drawn chunk by chunk with the table's: the part of it that lies in this chunk
    for (const P of own) {
      const a0 = (Math.max(P.i0, i0) - P.i0) * P.k, a1 = (Math.min(P.i1, i0 + CH) - P.i0) * P.k, b0 = (Math.max(P.j0, j0) - P.j0) * P.k, b1 = (Math.min(P.j1, j0 + CH) - P.j0) * P.k;
      const m = new THREE.Mesh(this._sheet(P.G, a0, a1, b0, b1, { mask: P.mask, wet: P.wet, kind: P.kind, skirt: 0.6, skip: P.skip ? (i, j) => P.skip(P.G.x0 + (i + 0.5) * P.G.st, P.G.z0 + (j + 0.5) * P.G.st) : null }), P.mat ? detail(P.mat) : this.mats.ground); m.name = 'low-patch-' + P.id; m.receiveShadow = true; C.mesh.add(m);
    }
    this.group.add(C.mesh); return C;
  }
  static dist(ci, cj, x, z) { const s = CH * ST, cx = X0 + ci * s, cz = Z0 + cj * s; return Math.hypot(Math.max(0, cx - x, x - cx - s), Math.max(0, cz - z, z - cz - s)); }

  /** What is wanted at (x, z): chunks to show and to build. */
  _want(x, z) {
    this.queue.length = 0; let key = '';
    for (let cj = 0; cj < NC; cj++) for (let ci = 0; ci < NC; ci++) {
      const k = cj * NC + ci, d = Land.dist(ci, cj, x, z), C = this.chunks.get(k), on = this._shown.has(k);
      if (d < NEAR || (on && d < DROP)) { if (C) { if (!on) { this._shown.add(k); C.mesh.visible = true; } } else this.queue.push([d, ci, cj]); }
      else if (on) { this._shown.delete(k); C.mesh.visible = false; }
      if (this._shown.has(k)) key += k + ',';
    }
    this.queue.sort((a, b) => a[0] - b[0]);
    if (key !== this._farKey) { this._farKey = key; this._farIndex(this.farMesh.geometry, (ci, cj) => this._shown.has(cj * NC + ci)); }
  }
  step(ms, x, z) {
    const t0 = performance.now();
    if (!this.T.full) { do { if (this._fill(3)) break; } while (performance.now() - t0 < ms); return false; }
    this._want(x, z);
    while (this.queue.length) { const [, ci, cj] = this.queue.shift(); this._chunk(ci, cj); if (performance.now() - t0 >= ms) { this._want(x, z); return !this.queue.length; } }
    // (the near detail's tiles last, a few rows a frame: until they are there the ground is only plainer)
    if (this._tiles && ms < 1e8) { do { if (this._tiles.next().done) { this._tiles = null; break; } } while (performance.now() - t0 < Math.min(ms, 2)); }
    this._want(x, z); return true;
  }
  ready(x, z) { this.ensure(); while (!this.step(1e9, x, z)); }
  /** Frees the chunks far from him (phones: only what is near is kept). */
  prune(x, z, r = 220) { for (const [k, C] of this.chunks) if (!this._shown.has(k) && Land.dist(C.ci, C.cj, x, z) > r) { C.mesh.traverse((o) => o.geometry && o.geometry.dispose()); this.group.remove(C.mesh); this.chunks.delete(k); } }
}
const _e = [0, 0, 0], _k = { pan: 0, lag: 0 }, _near = { x: 0, z: 0, w: 0 };
void WAY_IN;
