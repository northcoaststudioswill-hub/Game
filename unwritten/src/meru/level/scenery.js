// What Ahn-Meru's ground looks like: the level's own terrain mesh (from ground.js's table, so what he sees is what
// he stands on), the broken spire, its fallen top, the ring of chamber-domes (whole, and the three caved in with
// their shells in heaps), the cleft's rough steps, the old road's last flags and the road east under its sand.
// Built once and merged by material. The big shapes come twice, near and far (fewer rows and sides), so Ahn-Meru
// still reads from the stair head for little; the small things are drawn only near.

import * as THREE from 'three';
import { TAU, lerp, clamp01, smoothstep, makeRng, fbm2 } from '../../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from '../../world/strata.js';
import { butte, sweep, prism, rect } from '../../world/sedgen.js';
import { A, SPIRE, ARENA, WAY_IN } from '../plan.js';
import { TABLE, DTABLE } from './extent.js';
import { groundTable, groundAt, floorAt, DOMES, LOG, logR, logAxisY, crestY, topW, TOP_A, ROAD_EAST, HEAP, SEGS } from './ground.js';
import { calm, slackY, mound, shell, archCols, brokenCols, domeR, plate, plateHeap, hash } from '../../descent/detail/kit.js';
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

/** The ground's layer coordinate: the walked floors lie in one pale bed (h 38.4 to 39.1 in the master column), the
 *  beds of the banks beside them sliding with them, the whole table through; at its edges, and where the Descent's
 *  mesh meets this one, the column is the valley's own again. */
export const floorCoord = (strata, x, y, z, f = floorAt(x, z)) => {
  const h = y + strata.warp(x, y, z), T = groundTable(), e = Math.min(x - T.x0, z - T.z0, T.x0 + (T.nx - 1) * T.st - x, T.z0 + (T.nz - 1) * T.st - z);
  const k = smoothstep(0, 9, e) * (x < 275 ? smoothstep(45, 39, Math.hypot(x - A.x, z - A.z)) : 1), kE = x > 345 ? Math.max(k, smoothstep(12, 18, z) * smoothstep(-62.5, -64.5, y)) : k; if (kE <= 0) return h;   // (kE: the road east goes on in its bed over the edge, as the Clay Pits' does from there)
  const w = smoothstep(2.5, 7, f.d), Y = w > 0 ? lerp(f.y, slackY(SEGS, x, z), w) : f.y;
  return h + kE * calm(Y + strata.warp(x, Y, z), 38.42 + 0.24 * smoothstep(348, 356, x), 39.05);
};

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
    sed.push(floorCoord(strata, x, y, z, f), clamp01(0.80 - rise * 0.16 + (f.kind === 'sand' ? 0.1 : 0)),
      f.flat ? 0.6 * smoothstep(0.5, 0.72, fbm2(x * 0.24 + 5, z * 0.24, 3)) + (f.kind === 'arena' ? 0.25 * smoothstep(13, 19, Math.hypot(x - A.x, z - A.z)) : 0) : clamp01(f.c * 1.3 - 0.15) * smoothstep(0.4, -0.6, f.d) * (f.kind === 'sand' ? 0 : 1));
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
const SPIRE_PROFILE = [[0, 1.45], [0.05, 1.2], [0.1, 1.06], [0.5, 0.78], [0.78, 0.64], [0.84, 0.74], [0.9, 0.5], [0.96, 0.62], [1, 0.56]];

/** The broken spire, standing: near (k = 1) or far (k > 1: fewer rows and sides). */
export function spireGeometry(strata, k = 1) {
  const y0 = SPIRE.y0 - 3, H = SPIRE.h + 3;
  return butte(strata, {
    row: ROW.ARCH, x: SPIRE.x, z: SPIRE.z, y0, height: H, radius: SPIRE.r, seed: 3520, rowH: 0.45 * k, segs: Math.round(56 / k), amp: 0.2, erosion: 0.3, erosionFreq: 0.12, fracture: 0.22, lobes: 0.02, lobeFreq: 1.6,
    profile: SPIRE_PROFILE, coord: (p) => (p.y - y0) * 0.15 + 0.6, minBed: 0.03, fullH: true, capRise: -2.4,
  });
}

/** Whole domes: shells laid in courses on a footing, a low arched doorway out and one in toward the spire, each
 *  filled with sand most of the way up; the ring at the top. Returns { geos, col: [x, z, r, y0, y1] (the
 *  colliders), sand (for the ground's mesh) }. */
export function wholeDomes(strata, k = 1) {
  const geos = [], col = [], sand = [], near = k === 1;
  const sc = (x, y, z) => floorCoord(strata, x, y, z);
  for (const D of DOMES) {
    if (D.caved) continue;
    const y0 = D.y - 1.2, H = D.h + 1.2, c0 = D.k * 0.3 + 0.4, coord = (y) => y * 0.27 + c0, R = D.r, dome = domeR(R * 1.01, H, 2.0), out = Math.atan2(D.x - A.x, D.z - A.z);
    const doors = [0, Math.PI].map((da, n) => {
      const a = out + da + (hash(D.k * 3 + n) - 0.5) * 0.5, g = groundAt(D.x + Math.sin(a) * (R + 0.4), D.z + Math.cos(a) * (R + 0.4)) - y0;
      return { a, half: 0.78 / R, spring: 1.2 + 1.25, top: 1.2 + 2.1, g, open: g < 2.6 };
    });
    const depth = (y) => Math.max(0.1, dome(y) - 1.0);
    geos.push(shell(strata, { x: D.x, z: D.z, y0, R, cols: archCols(near ? 60 : 26, doors.filter((d) => d.open), H * 0.975), wrap: true, out: dome, depth, closed: true, rows: near ? 26 : 10, ease: (v) => 1 - Math.pow(1 - v, 1.45),
      coord, amp: 0.09, erosion: 0.12, seed: 3530 + D.k, block: 0.95, foot: { h: 1.2 + 0.55, d: 0.16 }, joints: near ? 0.02 : 0, jointTo: 6.5 }));
    // the ring at the top
    geos.push(shell(strata, { x: D.x, z: D.z, y0: y0 + H * 0.93, R: 1.4, cols: archCols(near ? 20 : 10, [], H * 0.07 + 0.35), wrap: true, out: () => 1.42, inn: () => 0.95, rows: 3, coord: (y) => coord(y + H * 0.93), amp: 0.05, erosion: 0.05, seed: 3540 + D.k, block: 0.8 }));
    for (const d of doors) {
      if (!d.open) continue;
      // (over each jamb the shell's rows change their spacing, and a hair of sky came through between them: the same beds again, just behind)
      if (near) for (const sg of [-1, 1]) {
        const p = [], q = [], ix = [], N = 26;
        for (let i = 0; i <= N; i++) { const y = lerp(d.spring - 0.1, H * 0.965, 1 - Math.pow(1 - i / N, 1.45)), r = Math.max(0.3, dome(y) - 0.13); for (const e of [-0.2, 0.2]) { const a = d.a + sg * d.half + e / r; p.push(D.x + Math.sin(a) * r, y0 + y, D.z + Math.cos(a) * r); q.push(coord(y), 0.42, 0); } if (i) { const b = i * 2 - 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
        const bk = new THREE.BufferGeometry(); bk.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bk.setAttribute('aSed', new THREE.Float32BufferAttribute(q, 3)); bk.setIndex(ix); bk.computeVertexNormals(); geos.push(bk);
      }
      // the dark behind the doorway, and the sand in it, up from the sill
      const p = [], q = [], ix = [], r = R - 0.98;
      for (let i = 0; i <= 4; i++) { const a = d.a + (i / 2 - 1) * d.half * 1.15; for (const y of [0.4, d.top + 0.15]) { p.push(D.x + Math.sin(a) * r, y0 + y, D.z + Math.cos(a) * r); q.push(coord(y), 0, 0); } if (i) { const b = i * 2 - 2; ix.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); } }
      const bk = new THREE.BufferGeometry(); bk.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bk.setAttribute('aSed', new THREE.Float32BufferAttribute(q, 3)); bk.setIndex(ix); bk.computeVertexNormals(); geos.push(bk);
      if (!near) continue;
      // (the sand starts from the ground outside, which may lie lower than the sill)
      const sp = [], sq = [], si = [], NU = 6, NV = 6;
      for (let v = 0; v <= NV; v++) for (let u = 0; u <= NU; u++) {
        const t = v / NV, w = u / NU * 2 - 1, rr = lerp(R + 1.0, R - 0.96, t), hw = lerp(1.25, 0.8, smoothstep(0, 0.5, t)), X = D.x + Math.sin(d.a) * rr + Math.cos(d.a) * w * hw, Z = D.z + Math.cos(d.a) * rr - Math.sin(d.a) * w * hw;
        const gnd = Math.max(groundAt(X, Z), y0 + 1.1), up = (d.top - 0.35 - 1.2) * smoothstep(0.1, 1, t) * (1 - 0.25 * w * w * (1 - t)) - 0.05 * (1 - t);
        const Y = lerp(gnd - 0.06, Math.max(gnd - 0.04, y0 + 1.2 + up), smoothstep(0, 0.42, t)); sp.push(X, Y, Z); sq.push(sc(X, gnd, Z), 0.85 - 0.35 * t, 0.85);
        if (u < NU && v < NV) { const a = v * (NU + 1) + u, b = a + NU + 1; si.push(a, a + 1, b, a + 1, b + 1, b); }
      }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('aSed', new THREE.Float32BufferAttribute(sq, 3)); sg.setIndex(si); sg.computeVertexNormals(); sand.push(sg);
    }
    if (near) for (let j = 0; j < 7; j++) {
      const a = j / 7 * TAU + hash(D.k * 7 + j) * 0.7; if (doors.some((d) => d.open && Math.abs(Math.atan2(Math.sin(a - d.a), Math.cos(a - d.a))) < 0.3)) continue;
      const x = D.x + Math.sin(a) * (R + 0.15), z = D.z + Math.cos(a) * (R + 0.15), w = hash(D.k + j * 3.3), f = floorAt(x + Math.sin(a) * 0.5, z + Math.cos(a) * 0.5);
      sand.push(mound(groundAt, sc, { x, z, rx: 1.5 + w * 1.6, rz: 0.75 + w * 0.5, h: f.d < 0.3 ? 0.14 : 0.35 + 0.35 * w, yaw: a, seed: D.k * 9 + j }));
    }
    col.push([D.x, D.z, D.r * 0.99, y0, D.y + D.h]);
  }
  return { geos, col, sand };
}
/** The angle (atan2(dx, dz)) of a whole dome's doorway on the side away from the spire. */
export const outDoor = (D) => Math.atan2(D.x - A.x, D.z - A.z) + (hash(D.k * 3) - 0.5) * 0.5;

/** A caved dome's ring of standing wall: arcs between the openings, ragged along the top. Returns { geos,
 *  boxes: [x, z, hx, hz, yaw, y0, y1] } (the colliders, one every metre or so). `gaps`: [[a, half], ...] in the
 *  arc helper's angle (atan2(dx, dz)); `hi(a)`: the wall's height above the floor at angle a; `true_(a)`: there the
 *  wall stands to exactly that (round a doorway), elsewhere it is broken off block by block about it. */
export function cavedWall(strata, D, { rIn, t, gaps, hi, seed, k = 1, true_ = null }) {
  const geos = [], boxes = [], rc = rIn + t / 2, y0 = D.y - 0.6;
  // the standing runs: the circle less the gaps
  const cuts = gaps.map(([a, h]) => [a - h, a + h]).sort((p, q) => p[0] - q[0]);
  const runs = [];
  if (!cuts.length) runs.push([0, TAU]);
  for (let i = 0; i < cuts.length; i++) { const a0 = cuts[i][1], a1 = i + 1 < cuts.length ? cuts[i + 1][0] : cuts[0][0] + TAU; if (a1 > a0 + 0.05) runs.push([a0, a1]); }
  runs.forEach(([a0, a1], n) => {
    const cols = brokenCols(a0, a1, rc, (a) => hi(a) + 0.6, { len: 0.85 * k, course: 0.38, seed: seed + n });
    if (true_) for (const c of cols) if (true_(c.a)) c.t = hi(c.a) + 0.6;
    geos.push(shell(strata, { x: D.x, z: D.z, y0, R: rc, cols, out: () => rIn + t, inn: () => rIn, rows: Math.round(11 / Math.sqrt(k)), coord: (y) => y * 0.27 + D.k * 0.3 + 0.4, amp: 0.05, erosion: 0.09, seed: seed + n, block: 0.85, joints: k === 1 ? 0.018 : 0 }));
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
/** Sherds of the caved domes' shells, lying round them and across the way through dome 1, and the fallen top's
 *  own rubble along its crest. Plates of shell, curved, a hand or two thick, their
 *  courses showing in the break. Returns { geos, sand } (no colliders: they lie off the walked ways). */
export function sherdHeaps(strata) {
  const geos = [], sand = [], rng = makeRng(3601), sc = (x, y, z) => floorCoord(strata, x, y, z);
  for (const D of DOMES) {
    if (!D.caved) continue;
    const n = D.k === 4 ? 16 : 14;
    for (let j = 0; j < n; j++) {
      const a = rng() * TAU, d = D.r + rng.range(0.9, 3.4), x = D.x + Math.cos(a) * d, z = D.z + Math.sin(a) * d;
      const big = rng() < 0.3, r = big ? rng.range(1.0, 1.6) : rng.range(0.45, 0.9), sx = rng.range(1.3, 1.9);
      const f = floorAt(x, z); if (f.d < r * sx + 0.5) continue;              // (never out over a walked floor)
      geos.push(...plateHeap(strata, groundAt, { x, z, r: r * 0.9, n: big ? 5 : 2, size: big ? 1.35 : r * 1.1, R: D.r, c: D.k * 0.3 + 0.5, seed: 3610 + D.k * 20 + j, ok: (px, pz) => floorAt(px, pz).d > 0.7 }));
      sand.push(mound(groundAt, sc, { x, z, rx: r * sx, rz: r * 1.1, h: big ? 0.3 : 0.16, yaw: a, seed: j + D.k }));
    }
    // and inside the ones not walked: the shell fallen in on itself
    if (D.k === 7) for (let j = 0; j < 7; j++) {
      const a = rng() * TAU, d = rng.range(0, D.r - 1.6), x = D.x + Math.cos(a) * d, z = D.z + Math.sin(a) * d;
      geos.push(...plateHeap(strata, groundAt, { x, z, r: 1.3, n: 4, size: 1.5, R: D.r, c: 2.6, seed: 3700 + j, lift: 0.2 }));
      sand.push(mound(groundAt, sc, { x, z, rx: 2.0, rz: 1.5, h: 0.4, yaw: a, seed: j }));
    }
  }
  // the heap up onto the fallen top's tip: dome 1's shell, carried this far when the top came down across the ring
  {
    const a = HEAP.a, b = HEAP.b, L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
    for (let j = 0; j < 10; j++) {
      const t = rng.range(0.05, 0.95), w = lerp(a.w, b.w, t), side = j % 2 ? 1 : -1, r = rng.range(0.4, 0.85), sx = rng.range(1.3, 1.8), off = side * (w + 0.4 + r * sx + rng.range(0, 1));
      const x = a.x + ux * L * t + uz * off, z = a.z + uz * L * t - ux * off;
      geos.push(...plateHeap(strata, groundAt, { x, z, r: 0.5, n: 3, size: 0.9, R: 7, c: 0.8, seed: 3760 + j }));
    }
  }
  // sand lying up against the spire's foot, deepest on the wind's side
  for (let j = 0; j < 11; j++) {
    const a = j / 11 * TAU + hash(j) * 0.4, w = 0.5 + 0.5 * Math.cos(a + 1.9), r = SPIRE_FOOT + 0.05;
    sand.push(mound(groundAt, sc, { x: SPIRE.x + Math.sin(a) * r, z: SPIRE.z + Math.cos(a) * r, rx: 1.7 + w * 1.6, rz: 0.7 + w * 0.5, h: 0.12 + 0.26 * w, yaw: a, seed: j + 40 }));
  }
  // the fallen top's crest: broken stuff along its edges, off the walked line
  for (let a = TOP_A.break + 1.5; a < TOP_A.tip - 1; a += rng.range(1.6, 3.2)) {
    const side = rng.sign(), w = topW(a), p = side * (w + rng.range(0.55, 0.9)), r = logR(a);
    const x = LOG.x + LOG.ux * a + LOG.uz * p, z = LOG.z + LOG.uz * a - LOG.ux * p, y = crestY(a) - (r - Math.sqrt(Math.max(0, r * r - p * p)));
    geos.push(...plateHeap(strata, () => y, { x, z, r: 0.22, n: 2, size: rng.range(0.28, 0.5), R: 3.5, c: 2.2, seed: 3720 + Math.round(a), lift: 0.05 }));
  }
  // and the broken pieces of its end, lying where they came down on the spire floor's edge (low, off the drop)
  for (const [da, dp, s] of [[-1.6, 3.4, 1], [-0.6, -4.6, 2], [3.5, -4.8, 3]]) {
    const a = LOG.end + da, x = LOG.x + LOG.ux * a + LOG.uz * dp, z = LOG.z + LOG.uz * a - LOG.ux * dp;
    if (Math.hypot(x - A.x, z - A.z) < ARENA.rIn + 0.5) continue;
    geos.push(...plateHeap(strata, () => ARENA.y, { x, z, r: 0.25, n: 3, size: 0.85, R: 5, c: 2.4, seed: 3740 + s, lift: 0.07 }));
    sand.push(mound(groundAt, sc, { x, z, rx: 0.95, rz: 0.75, h: 0.14, yaw: s, seed: s }));
  }
  return { geos, sand };
}

/** Dome 1's shell, laid out on its floor: pieces side by side in the curve they stood in, one course and the start of
 *  the next, against the far wall from the way through. Returns { geos, at: [{ x, y, z, a, n }] (each piece's top,
 *  its bearing, its place in the order) }. */
export function laidOut(strata) {
  const geos = [], at = [], D = DOMES[1], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), rng = makeRng(3888);
  for (const [r, n, c] of [[5.05, 11, 1.62], [5.55, 5, 2.1]]) for (let i = 0; i < n; i++) {
    const a = 0.84 + i * 0.29 / r, x = D.x + Math.sin(a) * r, z = D.z + Math.cos(a) * r, y = groundAt(x, z), t = 0.075;
    q.setFromAxisAngle(up, a + (rng() - 0.5) * 0.06);
    geos.push(plate(strata, { x, y: y + t * 0.35, z, w: 0.135 * rng.range(0.94, 1.06), l: 0.21 * rng.range(0.92, 1.06), t, R: 7, quat: q, c: c + (rng() - 0.5) * 0.02, k: 0.6, seed: 90 + i + r * 7, ns: 9 }));
    at.push({ x, y: y + t * 0.86, z, a, n: r < 5.3 ? i + 1 : 0 });
  }
  return { geos, at };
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

