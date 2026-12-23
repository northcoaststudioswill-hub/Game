// What Ahn-Meru's ground looks like: the level's own terrain mesh (from ground.js's table, so what he sees is what
// he stands on), the broken spire, its fallen top, the ring of chamber-domes (whole, and the three caved in with
// their shells in heaps), the cleft's rough steps, the old road's last flags and the road east under its sand.
// Built once and merged by material. The big shapes come twice, near and far (fewer rows and sides), so Ahn-Meru
// still reads from the stair head for little; the small things are drawn only near.

import * as THREE from 'three';
import { TAU, lerp, clamp01, smoothstep, makeRng, fbm2 } from '../../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from '../../world/strata.js';
import { butte, sweep, prism, rect, wallStrip, arc } from '../../world/sedgen.js';
import { A, SPIRE, ARENA, WAY_IN } from '../plan.js';
import { TABLE, DTABLE } from './extent.js';
import { groundTable, groundAt, floorAt, DOMES, LOG, logR, logAxisY, crestY, topW, TOP_A, ROAD_EAST, HEAP } from './ground.js';
import { STEPS, cleftPoint, cleftFloorY, cleftS } from './cleft.js';

/** The spire's foot at the floor: what the collider stands at. */
export const SPIRE_FOOT = SPIRE.r * 1.2;

// ------------------------------------------------------------------ the ground
/** Cells of this table the Descent's own mesh draws (descent/level/scenery.js: its table, less the cells wholly
 *  within AHN_CUT of the spire): left out here, so the two meshes meet edge to edge. */
const DI = Math.round((TABLE.x0 - DTABLE.x0) / TABLE.st), DJ = Math.round((TABLE.z0 - DTABLE.z0) / TABLE.st);
function descentDraws(i, j) {
  const I = i + DI, J = j + DJ;
  if (I > 146 || J > 169) return false;
  const st = TABLE.st, R2 = 45 * 45, inC = (ii, jj) => { const x = TABLE.x0 + ii * st - A.x, z = TABLE.z0 + jj * st - A.z; return x * x + z * z < R2; };
  return !(inC(i, j) && inC(i + 1, j) && inC(i, j + 1) && inC(i + 1, j + 1));
}

/** The ground mesh: the table's grid as triangles (the same diagonals groundAt reads), every `step`-th sample
 *  (1 near; 4 far), less the Descent's cells, with a skirt hung from its open edges so no crack shows. */
export function groundGeometry(strata, step = 1, iMax = Infinity) {
  const T = groundTable(), { st, x0, z0, h: H } = T, s = step;
  const lim = Math.min(T.nx - 1, iMax), extra = iMax < T.nx - 1 && lim % s ? 1 : 0;
  const nx = Math.floor(lim / s) + 1 + extra, nz = Math.floor((T.nz - 1) / s) + 1;
  // (and none wholly under a whole dome or the spire's foot: never seen)
  const hid = [...DOMES.filter((D) => !D.caved).map((D) => [D.x, D.z, D.r - 0.6]), [SPIRE.x, SPIRE.z, SPIRE_FOOT - 0.7]];
  const under = (x, z) => hid.some(([hx, hz, r]) => (x - hx) ** 2 + (z - hz) ** 2 < r * r);
  const keep = new Uint8Array((nx - 1) * (nz - 1));
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let any = false;
    for (let b = 0; b < s && !any; b++) for (let a = 0; a < s && !any; a++) if (!descentDraws(i * s + a, j * s + b)) any = true;
    if (any) {
      const xa = x0 + i * s * st, za = z0 + j * s * st, xb = xa + s * st, zb = za + s * st;
      if (under(xa, za) && under(xb, za) && under(xa, zb) && under(xb, zb)) any = false;
    }
    keep[j * (nx - 1) + i] = any ? 1 : 0;
  }
  const idxOf = new Int32Array(nx * nz).fill(-1);
  const pos = [], sed = [], idx = [];
  const K = Math.max(2, Math.round(6 / s));
  // (the last column far: the Clay Pits' table's first, x 358, when iMax says so: pits/level/extent.js)
  const colOf = (i) => Math.min(i * s, lim);
  const vert = (i, j) => {
    const k = j * nx + i; if (idxOf[k] >= 0) return idxOf[k];
    const ti = colOf(i), tj = j * s, x = x0 + ti * st, z = z0 + tj * st;
    let y = H[tj * T.nx + ti];
    // (far: where the Descent's own ground lies over a coarse cell, this one tucks just under it)
    if (s > 1 && descentDraws(Math.min(T.nx - 2, ti), Math.min(T.nz - 2, tj)) && descentDraws(Math.max(0, ti - 1), Math.max(0, tj - 1))) y -= 0.35;
    let sum = 0, c = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = Math.min(T.nx - 1, Math.max(0, ti + di * K * s)), jj = Math.min(T.nz - 1, Math.max(0, tj + dj * K * s));
      sum += H[jj * T.nx + ii]; c++;
    }
    const rise = sum / c - y, f = floorAt(x, z);
    pos.push(x, y, z);
    sed.push(y + strata.warp(x, y, z), clamp01(0.80 - rise * 0.16 + (f.kind === 'sand' ? 0.1 : 0)),
      f.flat ? (f.kind === 'arena' ? 0.25 * smoothstep(13, 19, Math.hypot(x - A.x, z - A.z)) : 0) : clamp01(f.c * 1.3 - 0.15) * smoothstep(0.4, -0.6, f.d) * (f.kind === 'sand' ? 0 : 1));
    return (idxOf[k] = pos.length / 3 - 1);
  };
  const edges = new Map();
  const edge = (a, b) => { const key = a < b ? a + ',' + b : b + ',' + a; if (edges.has(key)) edges.delete(key); else edges.set(key, [a, b]); };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (!keep[j * (nx - 1) + i]) continue;
    const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1);
    if ((i + j + DI + DJ) & 1 && s === 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b);
    edge(a, b); edge(b, d); edge(d, c); edge(c, a);
  }
  // the skirt: each open edge hung 2.5 m down (under the Descent's mesh, or out to the low country)
  const low = new Map();
  const lowOf = (v) => { if (low.has(v)) return low.get(v); pos.push(pos[v * 3], pos[v * 3 + 1] - 2.5, pos[v * 3 + 2]); sed.push(sed[v * 3] - 2.5, sed[v * 3 + 1] * 0.8, 0); const o = pos.length / 3 - 1; low.set(v, o); return o; };
  for (const [a, b] of edges.values()) { const la = lowOf(a), lb = lowOf(b); idx.push(a, la, b, b, la, lb, b, la, a, lb, la, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  g.computeVertexNormals();
  // (the skirt is wound both ways, so its foot's normals come to nothing and it lit white in a line: they are the edge's)
  { const N = g.attributes.normal; for (const [v, o] of low) N.setXYZ(o, N.getX(v), N.getY(v), N.getZ(v)); }
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

// ------------------------------------------------------------------ the big shapes
const DOME_PROFILE = [[0, 1.0], [0.08, 0.99], [0.4, 0.94], [0.7, 0.74], [0.9, 0.42], [1, 0.08]];
const SPIRE_PROFILE = [[0, 1.45], [0.05, 1.2], [0.1, 1.06], [0.5, 0.78], [0.78, 0.64], [0.84, 0.74], [0.9, 0.5], [0.96, 0.62], [1, 0.56]];

/** The broken spire, standing: near (k = 1) or far (k > 1: fewer rows and sides). */
export function spireGeometry(strata, k = 1) {
  const y0 = SPIRE.y0 - 3, H = SPIRE.h + 3;
  return butte(strata, {
    row: ROW.ARCH, x: SPIRE.x, z: SPIRE.z, y0, height: H, radius: SPIRE.r, seed: 3520, rowH: 0.8 * k, segs: Math.round(48 / k), amp: 0.32, erosion: 0.3, erosionFreq: 0.12, fracture: 0.5, lobes: 0.02, lobeFreq: 1.6,
    profile: SPIRE_PROFILE, coord: (p) => (p.y - y0) * 0.04 + 0.6, minBed: 0.03, fullH: true, capRise: -2.4,
  });
}

/** Whole domes (closed): their shells; and the colliders [x, z, r, y0, y1]. */
export function wholeDomes(strata, k = 1) {
  const geos = [], col = [];
  for (const D of DOMES) {
    if (D.caved) continue;
    const y0 = D.y - 1.2, coord = (p) => (p.y - y0) * 0.05 + D.k * 0.3 + 0.4;
    geos.push(butte(strata, { row: ROW.ARCH, x: D.x, z: D.z, y0, height: D.h + 1.2, radius: D.r, seed: 3530 + D.k, rowH: 0.5 * k, segs: Math.round(40 / k), amp: 0.18, erosion: 0.14, erosionFreq: 0.5, fracture: 0.18, lobes: 0.025,
      profile: DOME_PROFILE, coord, minBed: 0.03, fullH: true, capRise: 0.3 }));
    col.push([D.x, D.z, D.r * 0.99, y0, D.y + D.h]);
  }
  return { geos, col };
}

/** A caved dome's ring of standing wall: arcs between the openings, ragged along the top. Returns { geos,
 *  boxes: [x, z, hx, hz, yaw, y0, y1] } (the colliders, one every metre or so). `gaps`: [[a, half], ...] in the
 *  arc helper's angle (atan2(dx, dz)); `hi(a)`: the wall's height above the floor at angle a. */
export function cavedWall(strata, D, { rIn, t, gaps, hi, seed, k = 1 }) {
  const geos = [], boxes = [], rc = rIn + t / 2, y0 = D.y - 0.6;
  // the standing runs: the circle less the gaps
  const cuts = gaps.map(([a, h]) => [a - h, a + h]).sort((p, q) => p[0] - q[0]);
  const runs = [];
  if (!cuts.length) runs.push([0, TAU]);
  for (let i = 0; i < cuts.length; i++) { const a0 = cuts[i][1], a1 = i + 1 < cuts.length ? cuts[i + 1][0] : cuts[0][0] + TAU; if (a1 > a0 + 0.05) runs.push([a0, a1]); }
  runs.forEach(([a0, a1], n) => {
    const top = (s) => D.y + hi(lerp(a0, a1, s));
    geos.push(wallStrip(strata, { path: arc(D.x, D.z, rc, a0, a1, 0.5 * k), thickness: t, y0, top: (s) => top(s), rowH: 0.3 * k, amp: 0.06, erosion: 0.08, erosionFreq: 0.8, fracture: 0.2, seed: seed + n,
      coord: (p) => p.y * 0.08 + D.k * 0.3 + 0.5, row: ROW.ARCH }));
    const L = (a1 - a0) * rc, m = Math.max(1, Math.round(L / 1.1));
    for (let i = 0; i < m; i++) {
      const a = lerp(a0, a1, (i + 0.5) / m), x = D.x + Math.sin(a) * rc, z = D.z + Math.cos(a) * rc;
      boxes.push([x, z, L / m / 2 + 0.06, t / 2 + 0.05, a, y0 - 0.5, D.y + hi(a)]);   // (local z is the radius)
    }
  });
  return { geos, boxes };
}

/** The fallen top: its shaft from the broken end to the tip, and the broken end's face. The crest is kept smooth
 *  (no relief) along the walked width, so the feet are where the collision says. */
export function fallenGeometry(strata, k = 1) {
  const a0 = LOG.end, a1 = LOG.L, nv = Math.round(50 / k), nu = Math.round(22 / k);
  const pt = (a, o) => o.set(LOG.x + LOG.ux * a, logAxisY(a), LOG.z + LOG.uz * a);
  const shaft = sweep(strata, {
    row: ROW.ARCH, nu, nv, ref: new THREE.Vector3(0, 1, 0), amp: 0.16, erosion: 0.12, erosionFreq: 0.5, seed: 3560, axisFree: true,
    path: (t, o) => pt(lerp(a0, a1, t), o),
    radius: (t, th) => { const a = lerp(a0, a1, t); return logR(a) * Math.sqrt(1 - smoothstep(a1 - 1.4, a1, a) * 0.92) * (1 + 0.02 * Math.sin(th * 3 + a)); },
    coord: (p, i) => Math.floor(i / nu) / nv * 9 + 1.2,
    mask: () => 0,
  });
  // keep the crest smooth where he walks: undo the relief there (stratify has already moved it; move it back)
  {
    const P = shaft.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i), y = P.getY(i), a = (x - LOG.x) * LOG.ux + (z - LOG.z) * LOG.uz, p = Math.abs((x - LOG.x) * LOG.uz - (z - LOG.z) * LOG.ux);
      if (a < a0 - 0.1 || a > TOP_A.tipEnd) continue;
      const w = topW(a) + 0.6, r = logR(a), want = crestY(a) - (r - Math.sqrt(Math.max(0, r * r - p * p)));
      if (p < w && y > logAxisY(a)) P.setY(i, lerp(want, y, smoothstep(w - 0.5, w, p)));
    }
    shaft.computeVertexNormals();
  }
  // the broken end: a ragged face, standing a little proud in the middle
  const face = gridSurface(nu, 5, (u, v, o) => {
    const th = u * TAU, rr = (1 - v) * logR(a0) * 1.03, jag = (fbm2(Math.cos(th) * 1.3 + 4, Math.sin(th) * 1.3 + v * 2, 2) - 0.5) * 0.9 * (1 - v * 0.3) - v * 0.35;
    const a = a0 + (Math.max(0, jag) + v * 0.25) * (v > 0.05 ? 1 : 0);   // (broken back into the shaft, never out past its end)
    // (the frame of the sweep: N up, B = T x N)
    const Bx = LOG.uz, Bz = -LOG.ux;
    o.set(LOG.x + LOG.ux * a + Bx * Math.sin(th) * rr, logAxisY(a0) + Math.cos(th) * rr, LOG.z + LOG.uz * a + Bz * Math.sin(th) * rr);
  }, { wrapU: true });
  stratify(face, strata, { row: ROW.ARCH, amp: 0.1, erosion: 0.12, fracture: 0.3, seed: 3561, coord: (p) => (p.y + 64) * 0.06 + 1.2, axisFree: true });
  // make the face look out along the shaft's broken end (-axis)
  { const n = face.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getX(i) * LOG.ux + n.getZ(i) * LOG.uz; if (s > 0) { const ix = face.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } face.computeVertexNormals(); } }
  return [shaft, face];
}

/** The fallen top's colliders: its body, below the walked crest (not to be stood on, nor climbed): [x, z, hx, hz, yaw, y0, y1]. */
export function fallenColliders() {
  const out = [], yaw = Math.atan2(LOG.ux, LOG.uz), step = 1.6;
  for (let a = LOG.end; a < 35; a += step) {
    const m = a + step / 2, hz = step / 2 + 0.02, r = logR(m);
    out.push([LOG.x + LOG.ux * m, LOG.z + LOG.uz * m, r * 0.97, hz, yaw, logAxisY(m) - r - 0.6, crestY(Math.max(a, a + step)) - 0.6]);
  }
  return out;
}

// ------------------------------------------------------------------ the small things
const LUMP = [[0, 1.15], [0.5, 0.85], [1, 0.3]];
/** Sherds of the caved domes' shells, lying round them and across the way through dome 1, and the fallen top's
 *  own rubble along its crest. Returns geos (no colliders: they lie off the walked ways). */
export function sherdHeaps(strata) {
  const geos = [], rng = makeRng(3601);
  for (const D of DOMES) {
    if (!D.caved) continue;
    const n = D.k === 4 ? 16 : 14;
    for (let j = 0; j < n; j++) {
      const a = rng() * TAU, d = D.r + rng.range(0.9, 3.4), x = D.x + Math.cos(a) * d, z = D.z + Math.sin(a) * d;
      const big = rng() < 0.3, r = big ? rng.range(1.0, 1.6) : rng.range(0.45, 0.9), sx = rng.range(1.3, 1.9);
      const f = floorAt(x, z); if (f.d < r * sx + 0.5) continue;              // (never out over a walked floor)
      geos.push(butte(strata, { row: ROW.ARCH, x, z, y0: groundAt(x, z) - 0.35, height: r * rng.range(0.45, 0.75) + 0.35, radius: r, sx, yaw: a + rng.range(-0.6, 0.6), seed: 3610 + D.k * 20 + j,
        rowH: 0.16, segs: big ? 12 : 9, amp: 0.06, erosion: 0.06, fracture: 0.4, lobes: 0.18, profile: LUMP, coord: (p) => p.y * 0.07 + D.k * 0.3 + 0.5, minBed: 0.03, fullH: true, capRise: 0.04 }));
    }
    // and inside the ones not walked: the shell fallen in on itself
    if (D.k === 7) for (let j = 0; j < 7; j++) {
      const a = rng() * TAU, d = rng.range(0, D.r - 1.6), x = D.x + Math.cos(a) * d, z = D.z + Math.sin(a) * d;
      geos.push(butte(strata, { row: ROW.ARCH, x, z, y0: groundAt(x, z) - 0.3, height: rng.range(0.6, 1.2), radius: rng.range(0.9, 1.6), sx: 1.6, yaw: a, seed: 3700 + j,
        rowH: 0.14, segs: 12, amp: 0.06, erosion: 0.06, fracture: 0.4, lobes: 0.18, profile: LUMP, coord: (p) => p.y * 0.07 + 2.6, minBed: 0.03, fullH: true }));
    }
  }
  // the heap up onto the fallen top's tip: dome 1's shell, carried this far when the top came down across the ring
  {
    const a = HEAP.a, b = HEAP.b, L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
    for (let j = 0; j < 10; j++) {
      const t = rng.range(0.05, 0.95), w = lerp(a.w, b.w, t), side = j % 2 ? 1 : -1, r = rng.range(0.4, 0.85), sx = rng.range(1.3, 1.8), off = side * (w + 0.4 + r * sx + rng.range(0, 1));
      const x = a.x + ux * L * t + uz * off, z = a.z + uz * L * t - ux * off;
      geos.push(butte(strata, { row: ROW.ARCH, x, z, y0: groundAt(x, z) - 0.3, height: r * 0.7 + 0.3, radius: r, sx, yaw: Math.atan2(ux, uz) + Math.PI / 2 + rng.range(-0.4, 0.4), seed: 3760 + j,
        rowH: 0.16, segs: 9, amp: 0.05, erosion: 0.06, fracture: 0.4, lobes: 0.18, profile: LUMP, coord: (p) => p.y * 0.07 + 0.8, minBed: 0.03, fullH: true }));
    }
  }
  // the fallen top's crest: broken stuff along its edges, off the walked line
  for (let a = TOP_A.break + 1.5; a < TOP_A.tip - 1; a += rng.range(1.6, 3.2)) {
    const side = rng.sign(), w = topW(a), p = side * (w + rng.range(0.55, 0.9)), r = logR(a);
    const x = LOG.x + LOG.ux * a + LOG.uz * p, z = LOG.z + LOG.uz * a - LOG.ux * p, y = crestY(a) - (r - Math.sqrt(Math.max(0, r * r - p * p)));
    geos.push(butte(strata, { row: ROW.ARCH, x, z, y0: y - 0.12, height: rng.range(0.14, 0.3), radius: rng.range(0.16, 0.32), sx: 1.4, yaw: rng() * TAU, seed: 3720 + Math.round(a),
      rowH: 0.06, segs: 7, amp: 0.02, erosion: 0.03, fracture: 0.2, lobes: 0.2, profile: LUMP, coord: (q) => q.y * 0.07 + 2.2, minBed: 0.02, fullH: true }));
  }
  // and the broken pieces of its end, lying where they came down on the spire floor's edge (low, off the drop)
  for (const [da, dp, s] of [[-1.6, 3.4, 1], [-0.6, -4.6, 2], [3.5, -4.8, 3]]) {
    const a = LOG.end + da, x = LOG.x + LOG.ux * a + LOG.uz * dp, z = LOG.z + LOG.uz * a - LOG.ux * dp;
    if (Math.hypot(x - A.x, z - A.z) < ARENA.rIn + 0.5) continue;
    geos.push(butte(strata, { row: ROW.ARCH, x, z, y0: ARENA.y - 0.25, height: 0.5, radius: 0.55, sx: 1.5, yaw: s * 1.9, seed: 3740 + s,
      rowH: 0.08, segs: 10, amp: 0.03, erosion: 0.04, fracture: 0.3, lobes: 0.2, profile: LUMP, coord: (q) => q.y * 0.07 + 2.4, minBed: 0.02, fullH: true }));
  }
  return geos;
}

/** The pieces of the fallen top's end, lying on the spire floor: their colliders (walkable lumps, low). */
export function endPieces() {
  const out = [];
  for (const [da, dp] of [[-1.6, 3.4], [-0.6, -4.6], [3.5, -4.8]]) {
    const a = LOG.end + da, x = LOG.x + LOG.ux * a + LOG.uz * dp, z = LOG.z + LOG.uz * a - LOG.ux * dp;
    if (Math.hypot(x - A.x, z - A.z) < ARENA.rIn + 0.5) continue;
    out.push([x, z]);
  }
  return out;
}

/** The cleft's rough steps: a worn stone set along each riser's edge (each a step to stand on: boxes [x, z, hx, hz,
 *  yaw, y0, y1]), and one block wedged high between the walls over the mouth. And where the road comes out, its
 *  last laid flags. */
export function cleftStones(strata) {
  const stone = [], floor = [], boxes = [], rng = makeRng(3801);
  for (const [s, drop] of STEPS) {
    const [x, z, hd] = cleftPoint(s), w = s < cleftS('cleft') ? lerp(2.2, 1.8, (s - cleftS('cleft-mouth')) / (cleftS('cleft') - cleftS('cleft-mouth'))) : lerp(1.8, 2.4, (s - cleftS('cleft')) / (cleftS('cleft-foot') - cleftS('cleft')));
    const y = cleftFloorY(s + 0.2);
    for (let k = 0; k < 3; k++) {
      if (rng() < 0.25) continue;
      const u = (k - 1) * w * 0.62 + rng.range(-0.2, 0.2), cx = x + Math.cos(hd) * u + Math.sin(hd) * 0.05, cz = z - Math.sin(hd) * u + Math.cos(hd) * 0.05;
      // its top just under the tread above (the nose of the step)
      const hx = rng.range(0.32, 0.5), hz = rng.range(0.16, 0.24), yaw = hd + rng.range(-0.15, 0.15), y1 = y + drop - 0.06 - rng() * 0.08;
      stone.push(prism(strata, { row: ROW.STONE, outline: rect(cx, cz, hx, hz, yaw), y0: y - 0.25, y1, rowH: 0.2, maxSeg: 0.6, amp: 0.04, erosion: 0.06, erosionFreq: 1.6, fracture: 0.1, seed: 3810 + Math.round(s * 10) + k,
        scale: (v) => 1 - 0.15 * smoothstep(0.6, 1, v), coord: (p) => p.y * 1.2 + s }));
      boxes.push([cx, cz, hx * 0.92, hz * 0.92, yaw, y - 0.3, y1]);
    }
  }
  // the chockstone: a block fallen from the ridge and wedged between the walls, far over his head
  {
    const s = cleftS('cleft-mouth') + 3.2, [x, z, hd] = cleftPoint(s), y = cleftFloorY(s) + 7.4;
    stone.push(butte(strata, { x, z, y0: y, height: 1.8, radius: 1.4, sx: 2.1, yaw: hd + Math.PI / 2, seed: 3830, profile: [[0, 0.7], [0.3, 1.0], [0.7, 0.95], [1, 0.5]],
      rowH: 0.2, segLen: 0.4, amp: 0.15, erosion: 0.15, fracture: 0.3, lobes: 0.2, capRise: 0.1 }));
  }
  // the road's last flags, where it comes out from under the ground
  const R0 = WAY_IN[4], R1 = WAY_IN[5];
  for (let k = 0; k < 9; k++) {
    const t = k / 9, x = lerp(R0.x - 1.8, R1.x, t * 0.8) + rng.range(-1.1, 1.1), z = lerp(R0.z - 2.6, R1.z, t * 0.8) + rng.range(-0.5, 0.5);
    if (rng() < 0.2) continue;
    const y = groundAt(x, z), yaw = Math.atan2(R1.x - R0.x, R1.z - R0.z) + rng.range(-0.25, 0.25);
    floor.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, rng.range(0.34, 0.5), rng.range(0.4, 0.6), yaw), y0: y - 0.12, y1: y + 0.03 + rng() * 0.03, rowH: 0.06, amp: 0.01, erosion: 0.02, seed: 3850 + k,
      capCoord: (p) => Math.abs(p.x - x) * 1.6 + k * 0.3, coord: (p) => p.y * 3 + k }));
  }
  return { stone, floor, boxes };
}

/** The road east, under its sand: a flag or two showing, and the marker posts the Makers set along their ways,
 *  leaning, half drifted over. */
export function roadEast(strata) {
  const stone = [], floor = [], rng = makeRng(3901), a = ROAD_EAST.a, b = ROAD_EAST.b, L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
  for (let s = 6; s < L - 2; s += rng.range(2.2, 4.5)) {
    const off = rng.range(-1.6, 1.6), x = a.x + ux * s + uz * off, z = a.z + uz * s - ux * off, y = groundAt(x, z);
    floor.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, rng.range(0.3, 0.45), rng.range(0.35, 0.5), Math.atan2(ux, uz) + rng.range(-0.5, 0.5)), y0: y - 0.2, y1: y + 0.05, rowH: 0.06, amp: 0.01, erosion: 0.03, seed: 3910 + Math.round(s),
      coord: (p) => p.y * 3 + s }));
  }
  for (const [s, side, h] of [[17, 1, 1.4], [29, -1, 0.9], [41, 1, 1.9]]) {
    const x = a.x + ux * s + uz * side * 3.2, z = a.z + uz * s - ux * side * 3.2, y = groundAt(x, z);
    stone.push(butte(strata, { row: ROW.ARCH, x, z, y0: y - 1, height: h + 1, radius: 0.36, seed: 3930 + s, rowH: 0.1, segs: 8, amp: 0.03, erosion: 0.05, fracture: 0.2, lobes: 0, leanX: ux * 0.06 * side, leanZ: uz * 0.06,
      profile: [[0, 1.1], [0.9, 1.0], [1, 0.85]], coord: (p) => p.y * 0.1 + s, minBed: 0.03, fullH: true }));
  }
  return { stone, floor };
}

