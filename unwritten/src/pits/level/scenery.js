// What the Clay Pits' ground looks like: the level's own terrain mesh (from ground.js's table, so what he sees is
// what he stands on), the worked faces between the benches, the cut edges of the ramps, the stair's rib and its
// treads, the flight down from the road and the steps off the pit-head, the old workings (the fallen trackway, cut
// blocks never carried up, the road on and its marker posts), and the pool. Built once and merged by material. The
// big shapes come twice, near and far (fewer rows and columns); the small things are drawn only near.
//
// The faces show the beds as everything else in the valley does (one master column in world space: strata.js), and
// the work: each course of digging its own plane with a small lip where the next was started, the spade's scoops
// along it, and in patches whole blocks gone where clay was cut out square.

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, fbm2, noise2 } from '../../core/math.js';
import { ROW, gridSurface, mergeSed } from '../../world/strata.js';
import { butte, prism, rect, wallStrip, line, superSection, sweep } from '../../world/sedgen.js';
import { P, RIM, BENCHES, FLOOR, POOL, REST, WAY_ON, STAIR } from '../plan.js';
import { TABLE, MERU_I } from './extent.js';
import { groundTable, groundAt, levelAt, boundsAt } from './ground.js';
import { calm } from '../../descent/detail/kit.js';
import {
  angd, FACE_R, LEVEL_Y, CUT, BANK, rimR, faceR, RAMPS, rampS, rampB, rampY, lipH, LIP, ST, SU, SV, stairA, stairP, stairXZ, stairLine, upperAt, bank,
  J, FLIGHT, flightQ, rampR, WAY_ON_PATH, TRACK, HEAD, poolShore, pitsOwn,
} from './field.js';

/** A yaw (rect's and BoxShape's) whose local x runs along the ring at bearing b (local z then points in, to P). */
export const tanYaw = (b) => Math.atan2(-Math.cos(b), -Math.sin(b));
const hash = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const coordOf = (strata, x, y, z) => y + strata.warp(x, y, z);
/** Each level was dug down to a clean pale bed and left there: the layer coordinates its floor lies between (field.js
 *  LEVEL_Y, out to in; a bed of the master column each). The faces between show the rest. */
const CLEAN = [[38.42, 39.05], [27.85, 28.5], [22.6, 23.6], [21.5, 22.4], [16.7, 17.15]];
export const floorCoord = (strata, x, y, z) => {
  const h = coordOf(strata, x, y, z); let lv = levelAt(x, z);
  // (the ground runs on level for a step behind the foot of each face before it climbs: that is still the floor below, and
  // coloured as the one above it showed at the foot of every face as a row of small bright teeth)
  if (lv < 4 && y < LEVEL_Y[lv + 1] + 1.6) lv++;
  const W = CLEAN[lv]; if (!W) return h;
  if (lv === 0) return rimCoord(strata, x, y, z);
  const Y = LEVEL_Y[lv];
  return h + smoothstep(3.0, 0.4, Math.abs(y - Y)) * calm(Y + strata.warp(x, Y, z), W[0], W[1]);
};
/** The same for the ground above the pit: the pit-head, and the rim. */
function rimCoord(strata, x, y, z) {
  const h = coordOf(strata, x, y, z);
  // the pit-head, as the benches; and the rim round the pit, all of it what was tipped there out of the pit: one
  // mixed pale ground, the heaps no more bedded than a heap is
  const kH = smoothstep(HEAD.r + 5, HEAD.r + 1, Math.hypot(x - REST.x, z - REST.z)) * smoothstep(1.0, 0.3, Math.abs(y - REST.y));
  // (the same pale bed as Ahn-Meru's road is laid in: from one pale bed to another the way crossed all that lies between
  // the two, and came out over the pit on one flat yellow)
  const kR = smoothstep(361.4, 365.4, x) * smoothstep(52.5, 48, Math.hypot(x - P.x, z - P.z));
  const kW = smoothstep(355, 357, x) * smoothstep(12, 18, z) * smoothstep(-62.5, -64.5, y);           // (up to it, the road's own pale bed)
  return lerp(lerp(lerp(h, 38.72 - 96, kW), 38.72 - 96 + 0.2 * Math.tanh((y - RIM.y) / 2.4) + 0.16 * (noise2(x * 0.35, z * 0.35) - 0.5), kR), 38.72 - 96 + 0.2 * Math.tanh(y - REST.y) + 0.2 * (noise2(x * 0.3 + 9, z * 0.3) - 0.5), kH);
}

// ------------------------------------------------------------------ the ground
/** Where a ground vertex is worn (aSed.z): the ramps' and the flight's walked line, a little on the benches. */
function wear(x, z) {
  const r = Math.hypot(x - P.x, z - P.z), b = Math.atan2(z - P.z, x - P.x);
  for (const R of RAMPS) {
    const s = rampS(R, b);
    const q = rampR(R, b);
    if (s > -R.land && s < R.L + 1 && r > q.rIn + LIP.w && r < q.rOut) return 0.42 * (1 - Math.abs(r - (q.rIn + LIP.w + q.rOut) / 2) / 1.2);
  }
  const lv = levelAt(x, z);
  if (lv >= 1 && lv <= 3) { const m = (FACE_R[lv] + BANK.b + faceR(lv - 1, b) - CUT.foot) / 2; return 0.16 * clamp01(1 - Math.abs(r - m) / 1.8); }
  { const F = FLIGHT, q = flightQ(F, x, z); if (q.t > 0 && q.t < 1 && Math.abs(q.p) < F.hw) return 0.3 * (1 - Math.abs(q.p) / F.hw); }
  return 0;
}

/** How light the ground is at a sample of the table: darker lower than the ground about it, lighter on a rise. */
function openTone(ti, tj) {
  const T = groundTable(), K = 6; let sum = 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (di || dj) sum += T.h[Math.min(T.nz - 1, Math.max(0, tj + dj * K)) * T.nx + Math.min(T.nx - 1, Math.max(0, ti + di * K))];
  return 0.82 - (sum / 8 - T.h[tj * T.nx + ti]) * 0.14;
}
/** The ground mesh over the table's columns `cols` and rows `rows` (index lists, ascending): the same triangles
 *  groundAt reads where they are single cells, with a skirt hung 2.5 m from its open edges so no crack shows. */
export function groundGeometry(strata, cols, rows, keep = null) {
  const T = groundTable(), { st, x0, z0, h: H } = T, nx = cols.length, nz = rows.length;
  const pos = [], sed = [], idx = [], flat = [];
  const vi = new Int32Array(nx * nz).fill(-1);
  const vert = (ci, cj) => {
    const k = cj * nx + ci; if (vi[k] >= 0) return vi[k];
    const ti = cols[ci], tj = rows[cj], x = x0 + ti * st, z = z0 + tj * st, y = H[tj * T.nx + ti];
    const r = Math.hypot(x - P.x, z - P.z);
    // the pit's floor and the clay round the water dark with wet
    const wet = levelAt(x, z) === 4 ? 0.24 + 0.16 * (1 - smoothstep(POOL.r - 1, POOL.r + 2.5, Math.hypot(x - POOL.x, z - POOL.z))) : 0;
    // (level ground stopping at a cut, or starting at its foot, is level right up to it: the cut's own fall would shade
    // the last cells of it dark, in steps)
    if (ti && tj && ti < T.nx - 1 && tj < T.nz - 1) {
      let lvl = 0, far = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (di || dj) { const d = Math.abs(H[(tj + dj) * T.nx + ti + di] - y); if (d < 0.07) lvl++; else if (d > 0.45) far++; }
      if (far && lvl >= 2) flat.push(pos.length / 3);
    }
    pos.push(x, y, z);
    sed.push(floorCoord(strata, x, y, z), clamp01(openTone(ti, tj) - wet + (r > RIM.r + 2 ? 0.04 : 0)), wear(x, z));
    return (vi[k] = pos.length / 3 - 1);
  };
  const edges = new Map();
  const edge = (a, b) => { const key = a < b ? a + ',' + b : b + ',' + a; if (edges.has(key)) edges.delete(key); else edges.set(key, [a, b]); };
  for (let cj = 0; cj < nz - 1; cj++) for (let ci = 0; ci < nx - 1; ci++) {
    if (keep && !keep(cols[ci], rows[cj])) continue;
    const a = vert(ci, cj), b = vert(ci + 1, cj), c = vert(ci, cj + 1), d = vert(ci + 1, cj + 1);
    const single = cols[ci + 1] - cols[ci] === 1 && rows[cj + 1] - rows[cj] === 1;
    if (single && (cols[ci] + rows[cj]) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b);
    edge(a, b); edge(b, d); edge(d, c); edge(c, a);
  }
  const low = new Map();
  const lowOf = (v) => { if (low.has(v)) return low.get(v); pos.push(pos[v * 3], pos[v * 3 + 1] - 2.5, pos[v * 3 + 2]); sed.push(sed[v * 3] - 2.5, sed[v * 3 + 1] * 0.8, 0); const o = pos.length / 3 - 1; low.set(v, o); return o; };
  for (const [a, b] of edges.values()) { const la = lowOf(a), lb = lowOf(b); idx.push(a, la, b, b, la, lb, b, la, a, lb, la, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  g.computeVertexNormals();
  for (const v of flat) g.attributes.normal.setXYZ(v, 0, 1, 0);
  // (the skirt is wound both ways, so its foot's normals come to nothing and it lit white in a line: they are the edge's)
  { const N = g.attributes.normal; for (const [v, o] of low) N.setXYZ(o, N.getX(v), N.getY(v), N.getZ(v)); }
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
/** The crest where the way in comes out over the pit: the first of it he sees, from three or four metres. The table's
 *  own cells there are 0.6 m, long straight edges against the hole; this lies over them at a third of that, a lip of
 *  tipped clay, lumpy along the crest and thin on the walked way, and runs in under the ground at its sides. */
const CREST = { x0: 360.1, x1: 366.1, z0: 33.1, z1: 45.1 };
const crestAt = (x, z) => { let m = 0; for (let i = 0; i < 8; i++) m += groundAt(x + Math.cos(i * TAU / 8) * 0.9, z + Math.sin(i * TAU / 8) * 0.9); return smoothstep(0.02, 0.3, groundAt(x, z) - m / 8); };
function crestLip(strata) {
  const { x0, x1, z0, z1 } = CREST, st = 0.2, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), pos = [], sed = [], idx = [], up = [];
  const W = [[0, 0, 0.2]]; for (let i = 0; i < 8; i++) W.push([Math.cos(i * TAU / 8) * 0.42, Math.sin(i * TAU / 8) * 0.42, 0.1]);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * st, z = z0 + j * st, y0 = groundAt(x, z), e = smoothstep(0, 0.9, Math.min(x - x0, x1 - x, z - z0, z1 - z));
    let y = 0; for (const [a, b, w] of W) y += groundAt(x + a, z + b) * w;
    // (off the way: lumps, most along the crest)
    const off = smoothstep(-0.35, 0.35, boundsAt(x, z)), n = noise2(x * 1.7 + 5, z * 1.7) * 0.6 + noise2(x * 4.1, z * 4.1 + 9) * 0.4;
    const lift = lerp(0.015, 0.05 + (0.05 + 0.22 * crestAt(x, z)) * n + 0.34 * smoothstep(0.35, 0.8, noise2(x * 0.9 + 3, z * 0.9 + 40)), off);
    y = Math.max(y, y0) + lift; y = lerp(y0 - 0.12, y, e);
    pos.push(x, y, z); up.push(e); sed.push(floorCoord(strata, x, y0, z), clamp01(0.74 + 0.16 * n * off), 0.25 * (1 - off));
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (!(up[a] + up[b] + up[c] + up[d])) continue;
    if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const range = (a, b, s = 1) => { const out = []; for (let i = a; i < b; i += s) out.push(i); out.push(b); return out; };
/** The four pieces of the ground: near and far, the strip where Ahn-Meru's table overlaps this one (x 358 to 362.2,
 *  drawn only while Ahn-Meru's own near ground is not) and the rest. */
export function groundPieces(strata) {
  const T = groundTable(), rowsN = range(0, T.nz - 1), rowsF = range(0, T.nz - 1, 2);
  // (near, the pit, its rim and the way in at every sample; the low country out at the table's edges at every
  // second, in blocks of four cells, each block wholly one or the other; the skirts hide where they meet)
  const fineBlock = (i, j) => { const x = T.x0 + (i - (i - MERU_I) % 2 + 1) * T.st, z = T.z0 + (j - j % 2 + 1) * T.st; return Math.hypot(x - P.x, z - P.z) < 40 || x < 381 || Math.hypot(x - J.x, z - J.z) < 16; };
  const colsC = range(MERU_I, T.nx - 1, 2);
  return {
    near: mergeSed([groundGeometry(strata, range(MERU_I, T.nx - 1), rowsN, (i, j) => fineBlock(i, j)), groundGeometry(strata, colsC, rowsF, (i, j) => !fineBlock(i, j)), crestLip(strata)]),
    nearStrip: groundGeometry(strata, range(0, MERU_I), rowsN),
    far: groundGeometry(strata, [MERU_I, ...range(MERU_I + 1, T.nx - 1, 2)], rowsF),
    farStrip: groundGeometry(strata, [...range(0, MERU_I - 1, 2), MERU_I], rowsF),
  };
}

// ------------------------------------------------------------------ the worked faces
/** How far the face is cut back into the clay at arc metre t, height y (more is further in): each course of digging
 *  its own plane, a lip where the next course was started below it, the spade's scoops along the course, whole
 *  blocks gone in patches, and the beds themselves (soft ones weathered back a little). */
function relief(strata, t, y, coord, seed, fine) {
  const CH = 0.55, cf = (y - FLOOR.y) / CH + 0.31, i = Math.floor(cf), f = cf - i;
  let d = 0.07 * (hash(i * 3.1 + seed) - 0.5) - 0.035 * smoothstep(0.1, 0.0, f) + 0.02 * f;
  d += 0.06 * (fbm2(t * 0.09 + seed, y * 0.25, 2) - 0.5);
  d -= 0.03 * strata.columns[ROW.STONE].relief(((coord + 24) % 96 + 96) % 96 - 24);
  if (fine) {
    const sp = 1.65, u = (((t + hash(i * 7.7 + seed) * sp) % sp) + sp) % sp / sp;
    d += 0.045 * Math.sin(Math.PI * u) * smoothstep(0.08, 0.3, f) * smoothstep(0.98, 0.8, f);
    if (noise2(t * 0.06 + seed * 0.7, i * 0.21) > 0.56) {
      const bw = 1.1, bt = t + (i & 1) * 0.55, bi = Math.floor(bt / bw), fx = bt / bw - bi;   // (a block a course high)
      if (hash(bi * 31.7 + i * 17.3 + seed) < 0.5) d += 0.11 * smoothstep(0.0, 0.14, fx) * smoothstep(1.0, 0.86, fx) * smoothstep(0.02, 0.16, f) * smoothstep(1.0, 0.9, f);
    }
  }
  // (never cut back past where the ground behind it starts to rise: field.js CUT)
  return clamp(d, -0.1, 0.13);
}
/** A worked face along a line of points { x, z, nx, nz (where the face looks), t (arc metres), top, bot }: from bot
 *  up to top, cut back into the clay (relief); then its cap, back from the top edge: one row at each of `capRows`
 *  (metres behind the face's line), at capY(point, back) (default: level at top). Faces the n side. */
function cutFace(strata, pts, { rowH = 0.28, cap = 0.75, capRows = null, capY = null, seed = 1, fine = true, ends = false, capCoord = coordOf, capTone = null } = {}) {
  const backs = capRows || [cap / 2, cap];
  const nu = pts.length - 1, maxH = Math.max(...pts.map((p) => p.top - p.bot)), nv = Math.max(2, Math.ceil(maxH / rowH)), rows = nv + backs.length;
  const cols = pts.length, pos = new Float32Array(cols * (rows + 1) * 3), sed = new Float32Array(cols * (rows + 1) * 3);
  for (let i = 0; i < cols; i++) {
    const p = pts[i];
    for (let j = 0; j <= rows; j++) {
      let x, y, z, d;
      if (j <= nv) {
        y = lerp(p.bot, p.top, j / nv);
        const c0 = coordOf(strata, p.x, y, p.z);
        d = relief(strata, p.t, y, c0, seed, fine) * smoothstep(p.bot, p.bot + 0.15, y);
        x = p.x - p.nx * d; z = p.z - p.nz * d;
      } else {
        // the cap: back from the top edge
        const back = backs[j - nv - 1];
        x = p.x - p.nx * back; z = p.z - p.nz * back; y = capY ? capY(p, back) : p.top; d = 0;
      }
      const o = (i * (rows + 1) + j) * 3;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      sed[o] = (j <= nv ? coordOf : capCoord)(strata, x, y, z); sed[o + 1] = clamp01(j > nv && capTone ? capTone(x, z) : 0.7 - (j <= nv ? d : 0) * 1.8 + 0.08 * (hash(i * 0.37 + j) - 0.5)); sed[o + 2] = 0;
    }
  }
  const idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < rows; j++) {
    const a = i * (rows + 1) + j, b = (i + 1) * (rows + 1) + j, c = a + 1, d = b + 1;
    idx.push(a, b, c, b, d, c);
  }
  // (each end closed with a quad strip back to the cap's depth, when the face stops against something)
  let vcount = cols * (rows + 1);
  const extraP = [], extraS = [];
  if (ends) for (const i of [0, nu]) {
    const p = pts[i], base = vcount;
    for (let j = 0; j <= nv; j++) {
      const o = (i * (rows + 1) + j) * 3, y = pos[o + 1];
      extraP.push(pos[o], y, pos[o + 2], p.x - p.nx * (backs[backs.length - 1] + 0.1), y, p.z - p.nz * (backs[backs.length - 1] + 0.1));
      extraS.push(sed[o], sed[o + 1], 0, sed[o], sed[o + 1], 0);
    }
    for (let j = 0; j < nv; j++) { const a = base + j * 2, b = a + 1, c = a + 2, d = a + 3; if (i === 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    vcount += (nv + 1) * 2;
  }
  const allP = new Float32Array(pos.length + extraP.length); allP.set(pos); allP.set(extraP, pos.length);
  const allS = new Float32Array(sed.length + extraS.length); allS.set(sed); allS.set(extraS, sed.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(allP, 3));
  g.setAttribute('aSed', new THREE.BufferAttribute(allS, 3));
  g.setIndex(new THREE.BufferAttribute(vcount > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  g.computeVertexNormals();
  // facing the n side (the vertical rows decide)
  const N = g.attributes.normal; let s = 0;
  for (let i = 0; i < cols; i++) for (let j = 1; j < nv; j++) { const k = i * (rows + 1) + j; s += N.getX(k) * pts[i].nx + N.getZ(k) * pts[i].nz; }
  if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}

/** The faces between the levels, round the pit (each stopping against the stair's rib), near (fine) or far: each
 *  with its cap back over the ground's step behind it, and the spoil bank standing on the cap. */
export const FACE_GRID = [];
export function faceGeometry(strata, far = false) {
  const geos = [], seg = far ? 1.6 : 0.55, rowH = far ? 1.0 : 0.34;
  const backs = far ? [0.9, 1.6, 1.85, 2.1, CUT.back + CUT.foot] : [0.9, 1.6, 1.68, 1.78, 1.87, 1.97, 2.06, 2.13, CUT.back + CUT.foot];
  for (let k = 0; k < 4; k++) {
    // (each face ends tucked a little into the rib's wall where the stair goes through it, on either side)
    const ri0 = FACE_R[k] - CUT.foot, endB = (dir) => {
      const off = (b) => { const ri = faceR(k, b) - CUT.foot; return Math.abs(stairP(P.x + Math.cos(b) * ri, P.z + Math.sin(b) * ri)) - (ST.wallOut - 0.18); };
      let lo = STAIR.b, hi = STAIR.b; while (off(hi) < 0) { lo = hi; hi += dir * 0.002; }
      for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (off(m) < 0) lo = m; else hi = m; }
      return hi;
    };
    const b0 = endB(1), b1 = endB(-1) + TAU, n = Math.ceil((b1 - b0) * ri0 / seg), pts = [];
    for (let i = 0; i <= n; i++) {
      const b = lerp(b0, b1, i / n), R = faceR(k, b), ri = R - CUT.foot, x = P.x + Math.cos(b) * ri, z = P.z + Math.sin(b) * ri;
      // (a hair under the ground it runs back to, so the cap's far edge never fights it)
      pts.push({ x, z, nx: -Math.cos(b), nz: -Math.sin(b), t: b * ri0, b, R, top: upperAt(k, R + CUT.s1 + 0.02, b) - 0.02, bot: LEVEL_Y[k + 1] - 0.4 });
    }
    const capY = (p, back) => { const r = p.R - CUT.foot + back, x = P.x + Math.cos(p.b) * r, z = P.z + Math.sin(p.b) * r; return (k === 0 ? upperAt(0, Math.max(r, p.R + CUT.s1 + 0.02), p.b) : LEVEL_Y[k]) - 0.02 + bank(k, r, p.b, x, z); };
    const g = cutFace(strata, pts, { rowH, seed: 11 + k * 5, fine: !far, capRows: backs, capY, ends: true, capCoord: k ? coordOf : rimCoord, capTone: k ? null : (x, z) => { const T = groundTable(); return openTone(clamp(Math.round((x - T.x0) / T.st), 0, T.nx - 1), clamp(Math.round((z - T.z0) / T.st), 0, T.nz - 1)); } });
    if (!far) FACE_GRID[k] = { b0, b1, n, rows: Math.max(2, Math.ceil(Math.max(...pts.map((p) => p.top - p.bot)) / rowH)) , stride: 0, pos: g.attributes.position.array };
    if (!far) FACE_GRID[k].stride = FACE_GRID[k].rows + backs.length + 1;
    geos.push(g);
  }
  return geos;
}
/** A point on face k's own worked surface (near) at bearing b, height y: [x, y, z], or null where the rib stands. */
export function onFace(k, b, y) {
  const G = FACE_GRID[k]; let u = (((b - G.b0) % TAU) + TAU) % TAU / (G.b1 - G.b0); if (u >= 1) return null;
  const fi = u * G.n, i = Math.min(G.n - 1, Math.floor(fi)), at = (ii, j) => (ii * G.stride + j) * 3, Q = G.pos;
  const yb = Q[at(i, 0) + 1], yt = Q[at(i, G.rows) + 1], fj = clamp((y - yb) / (yt - yb), 0, 0.9999) * G.rows, j = Math.floor(fj), a = fi - i, c = fj - j, o = [0, y, 0];
  for (const ax of [0, 2]) o[ax] = lerp(lerp(Q[at(i, j) + ax], Q[at(i + 1, j) + ax], a), lerp(Q[at(i, j + 1) + ax], Q[at(i + 1, j + 1) + ax], a), c);
  return o;
}
/** Clods: dug clay as it was thrown down, along the spoil banks and in crumbled heaps at the faces' feet. */
export function clods(strata) {
  const geos = [], rng = makeRng(6151), P0 = [], I0 = [], ico = new THREE.IcosahedronGeometry(1, 0), Q = ico.attributes.position, key = new Map();
  for (let i = 0; i < Q.count; i++) { const k = [Q.getX(i), Q.getY(i), Q.getZ(i)].map((v) => v.toFixed(3)).join(); if (!key.has(k)) { key.set(k, P0.length); P0.push([Q.getX(i), Q.getY(i), Q.getZ(i)]); } I0.push(key.get(k)); }
  const pos = [], sed = [], idx = [];
  const clod = (x, y, z, r, c, dark) => {
    const b = pos.length / 3, yaw = rng() * TAU, cy = Math.cos(yaw), sy = Math.sin(yaw), fx = r * rng.range(0.8, 1.3), fy = r * rng.range(0.55, 0.85), fz = r * rng.range(0.7, 1.1);
    for (const [px, py, pz] of P0) { const j = rng.range(0.82, 1.12), lx = px * fx * j, lz = pz * fz * j; pos.push(x + lx * cy + lz * sy, y + py * fy * j, z - lx * sy + lz * cy); sed.push(c + py * r * 0.4, clamp01(0.66 + py * 0.16 - dark + (rng() - 0.5) * 0.1), 0); }
    for (const i of I0) idx.push(b + i);
  };
  // (and along the crest where the way comes out over the pit, off the walked line)
  for (let i = 0; i < 420; i++) {
    const x = rng.range(CREST.x0 + 0.8, CREST.x1 - 0.3), z = rng.range(CREST.z0 + 0.8, CREST.z1 - 0.5), c = crestAt(x, z);
    if (rng() > c * 0.3 || boundsAt(x, z) < 0.25) continue;
    const s = rng() < 0.15 ? rng.range(0.1, 0.17) : rng.range(0.03, 0.09); clod(x, groundAt(x, z) + 0.06 + s * 0.3, z, s, 38.72 - 96 + rng.range(-0.25, 0.25), 0);
  }
  for (let k = 1; k <= 3; k++) {
    const n = Math.round(TAU * FACE_R[k] * 2.6);
    for (let i = 0; i < n; i++) {
      const b = (i + rng()) / n * TAU, thick = noise2(b * 5 + k * 3, k * 1.7); if (rng() > smoothstep(0.25, 0.75, thick) * 0.95 + 0.12) continue;
      const u = rng.range(BANK.a + 0.05, BANK.b - 0.02), r = FACE_R[k] + u, x = P.x + Math.cos(b) * r, z = P.z + Math.sin(b) * r, h = bank(k, r, b, x, z); if (h < 0.12) continue;
      const big = rng() < 0.12, s = big ? rng.range(0.16, 0.26) : rng.range(0.06, 0.15);
      clod(x, LEVEL_Y[k] + h + s * 0.15, z, s, rng.pick(CLEAN[Math.min(4, k + 1)]) + rng.range(-0.3, 0.3), big ? 0.08 : 0);
    }
    // at the foot of the face above: a fall of crumbs here and there
    for (let i = 0; i < 26; i++) {
      const b0 = rng() * TAU, m = rng.int(5, 12), far = Math.abs(angd(b0, STAIR.b)) < 0.12 || RAMPS.some((R) => { const s = rampS(R, b0); return s > -R.land - 1.5 && s < R.L + 1.5 && (R.face === k - 1); });
      if (far) continue;
      for (let j = 0; j < m; j++) { const t = Math.pow(rng(), 1.6), r = faceR(k - 1, b0) - CUT.foot - 0.04 - t * 0.55, b = b0 + (rng() - 0.5) * 0.09, x = P.x + Math.cos(b) * r, z = P.z + Math.sin(b) * r, s = lerp(0.12, 0.04, t) * rng.range(0.7, 1.4); clod(x, groundAt(x, z) + s * 0.25, z, s, coordOf(strata, x, LEVEL_Y[k] + rng.range(0.5, 3), z), 0); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g);
  return geos;
}
/** Each ramp: its walked top, its open side (a lip of clay over the drop) and its head end, all sheer onto the level
 *  below as the faces are (the ramps are not in the ground's table: field.js walkSurface). */
export function rampGeometry(strata, far = false) {
  const geos = [], seg = far ? 1.6 : 0.45, rowH = far ? 1.0 : 0.3;
  for (const R of RAMPS) {
    const s0 = -R.land - 0.5, s1 = R.L - 0.5, n = Math.max(2, Math.ceil((s1 - s0) / seg)), pts = [];
    for (let i = 0; i <= n; i++) {
      const s = lerp(s0, s1, i / n), b = rampB(R, s), ri = rampR(R, b).rIn, x = P.x + Math.cos(b) * ri, z = P.z + Math.sin(b) * ri, sc = Math.max(s, -R.land);
      pts.push({ x, z, nx: -Math.cos(b), nz: -Math.sin(b), t: s, s: sc, top: rampY(R, sc) + lipH(R, sc), bot: R.yl - 0.4 });
    }
    // (the lip's cap, chamfered down at its back to the ramp's floor)
    geos.push(cutFace(strata, pts, { rowH, seed: 40 + R.face * 3, fine: !far, capRows: [LIP.w - 0.1, LIP.w], capY: (p, back) => (back < LIP.w - 0.05 ? p.top : rampY(R, p.s) + 0.012) }));
    // the head end: across the ramp, facing back along the level below
    const be = rampB(R, s0), m = Math.max(2, Math.ceil(RAMP_SPAN / (far ? 1.2 : 0.4))), ep = [], tx = -Math.sin(be) * R.dir, tz = Math.cos(be) * R.dir, q = { ...rampR(R, be) };
    for (let i = 0; i <= m; i++) {
      const r = lerp(q.rIn, q.rOut + 0.3, i / m), x = P.x + Math.cos(be) * r, z = P.z + Math.sin(be) * r;
      ep.push({ x, z, nx: -tx, nz: -tz, t: r * 1.7 + R.face * 9, top: R.yh + (r < q.rIn + LIP.w ? lipH(R, -R.land) : 0) + 0.012, bot: R.yl - 0.4 });
    }
    geos.push(cutFace(strata, ep, { rowH, seed: 60 + R.face, fine: !far, cap: 0.5 }));
    // its walked top, from the lip back to the face
    const nv = far ? 2 : 4, ns = Math.max(2, Math.ceil((R.L + 0.3 + R.land) / (far ? 1.6 : 0.6)));
    const top = gridSurface(ns, nv, (u, v, o) => {
      const s = lerp(-R.land, R.L + 0.3, u), b = rampB(R, s), q = rampR(R, b), r = lerp(q.rIn + LIP.w, q.rOut + 0.06, v);
      o.set(P.x + Math.cos(b) * r, rampY(R, s) + 0.012, P.z + Math.sin(b) * r);
    });
    { const N = top.attributes.normal; let sy = 0; for (let i = 0; i < N.count; i++) sy += N.getY(i); if (sy < 0) { const a = top.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } top.computeVertexNormals(); } }
    // (trodden all the way with the pale clay of the level it goes down to)
    const W = CLEAN[LEVEL_Y.indexOf(R.yl)] || CLEAN[1];
    const P2 = top.attributes.position, sed = new Float32Array(P2.count * 3);
    for (let i = 0; i < P2.count; i++) { const h = coordOf(strata, P2.getX(i), P2.getY(i), P2.getZ(i)); sed[i * 3] = h + calm(h, W[0], W[1]); sed[i * 3 + 1] = 0.74; sed[i * 3 + 2] = 0.3; }
    top.setAttribute('aSed', new THREE.BufferAttribute(sed, 3));
    geos.push(top);
  }
  return geos;
}
const RAMP_SPAN = 2.6;

// ------------------------------------------------------------------ the stair, its rib, the flights
/** The rib's two sides (and parapets), along the stair from its landing to the pit-head, worked as the faces are:
 *  outside, down to the ground beside it; inside, a parapet's height over the treads. { geos, boxes }. */
export function ribGeometry(strata, far = false) {
  const geos = [], boxes = [], seg = far ? 1.6 : 0.5, rowH = far ? 1.0 : 0.31, th = ST.wallOut - ST.wallIn;
  const top = (a, sg) => stairLine(a) + ST.parapet * (1 - 0.55 * smoothstep(ST.a1 - 3, ST.a1, a)) - 0.12 * smoothstep(0.55, 0.8, fbm2(a * 0.6, sg * 3, 2));
  const a0 = ST.aLand - 0.05, a1 = ST.a1, n = Math.ceil((a1 - a0) / seg);
  for (const sg of [-1, 1]) {
    const out = [], inn = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n), tp = top(a, sg);
      // (the ground beside it: the lowest a little out from its side)
      let low = 1e9; for (const dp of [0.05, 0.4, 0.8]) { const [gx, gz] = stairXZ(a, sg * (ST.wallOut + dp)); low = Math.min(low, groundAt(gx, gz)); }
      { const [x, z] = stairXZ(a, sg * ST.wallOut); out.push({ x, z, nx: SV.x * sg, nz: SV.z * sg, t: a + sg * 40, top: tp, bot: Math.min(low, stairLine(a)) - 0.45 }); }
      { const [x, z] = stairXZ(a, sg * ST.wallIn); inn.push({ x, z, nx: -SV.x * sg, nz: -SV.z * sg, t: a + sg * 70, top: tp, bot: stairLine(a) - 0.35 }); }
    }
    geos.push(cutFace(strata, out, { rowH, seed: 80 + sg, fine: !far, cap: th, ends: true }));
    geos.push(cutFace(strata, inn, { rowH: far ? 1.0 : 0.24, seed: 90 + sg, fine: false, cap: 0.02 }));
    if (!far) for (let a = ST.aLand; a < ST.a1 - 0.01; a += 1.5) {
      const e = Math.min(ST.a1, a + 1.5), [x, z] = stairXZ((a + e) / 2, sg * (ST.wallIn + ST.wallOut) / 2);
      boxes.push([x, z, th / 2, (e - a) / 2 + 0.02, Math.atan2(SU.x, SU.z), FLOOR.y - 2, top(e, sg) + 0.05]);
    }
  }
  return { geos, boxes };
}
/** The treads, cut in the clay of the rib: each a block standing a rise above the line under it. */
export function treadGeometry(strata) {
  const geos = [], yaw = Math.atan2(SU.x, SU.z);
  for (let k = 0; k < ST.n; k++) {
    const a0 = ST.aLand + k * ST.run, a1 = a0 + ST.run, [x, z] = stairXZ((a0 + a1) / 2, 0), top = FLOOR.y + (k + 1) * ST.rise;
    geos.push(prism(strata, { row: ROW.STONE, outline: rect(x, z, ST.hw + 0.02, ST.run / 2 + 0.01, yaw), y0: stairLine(a0) - 0.3, y1: top, rowH: 0.27, maxSeg: 1.2, amp: 0.02, erosion: 0.02, seed: 800 + k,
      scale: (v) => 1 - 0.02 * smoothstep(0.85, 1, v), coord: (p) => coordOf(strata, p.x, p.y, p.z) }));
  }
  return geos;
}
/** A flight's treads (FLIGHT: the Makers' road steps, laid stone), and its collider. */
export function flightGeometry(strata, F, { row, seed, sand = false }) {
  const geos = [], q = flightQ(F, F.b.x, F.b.z), L = q.L, ux = q.ux, uz = q.uz, run = L / F.n, rise = (F.b.y - F.a.y) / F.n, yaw = Math.atan2(ux, uz), rng = makeRng(seed);
  for (let k = 0; k < F.n; k++) {
    const t0 = k * run, mx = F.a.x + ux * (t0 + run / 2), mz = F.a.z + uz * (t0 + run / 2), top = F.a.y + (k + 1) * rise;
    // (the road's steps laid as two or three stones across, a hair apart; the clay steps whole)
    const parts = row === ROW.FLOOR ? 3 : 1, w = (F.hw * 2) / parts;
    for (let m = 0; m < parts; m++) {
      const off = -F.hw + w * (m + 0.5), x = mx + uz * off, z = mz - ux * off;
      geos.push(prism(strata, { row, outline: rect(x, z, w / 2 - 0.02, run / 2 + 0.005, yaw + rng.range(-0.015, 0.015)), y0: F.a.y + k * rise - 0.22, y1: top - (row === ROW.FLOOR ? rng.range(0, 0.03) : 0), rowH: 0.24, maxSeg: 1.4,
        amp: 0.015, erosion: 0.02, seed: seed + k * 3 + m, capCoord: row === ROW.FLOOR ? (p) => Math.abs((p.x - F.a.x) * uz - (p.z - F.a.z) * ux) * 0.9 + k * 0.4 : undefined,
        coord: row === ROW.FLOOR ? (p) => p.y * 3 + k : (p) => coordOf(strata, p.x, p.y, p.z) }));
    }
  }
  const box = { x: (F.a.x + F.b.x) / 2, z: (F.a.z + F.b.z) / 2, hx: F.hw, hz: L / 2, yaw, y0: F.a.y - 3, y1: F.a.y, yEnd: F.b.y, steps: F.n };
  return { geos, box };
}

// ------------------------------------------------------------------ the old workings
const LUMP = [[0, 1.1], [0.6, 0.9], [1, 0.5]];
/** The fallen trackway: the Makers' piers down the south side, one standing on the rim, one on bench 1 with its top
 *  broken, a stump on bench 2, one lying on bench 3; the deck stones down across the benches. Returns { geos,
 *  boxes: [x, z, hx, hz, yaw, y0, y1, walkable] }. */
export function trackway(strata) {
  const geos = [], boxes = [], b = TRACK.b, yaw = tanYaw(b), rng = makeRng(5301);
  const at = (r, dt = 0) => [P.x + Math.cos(b) * r - Math.sin(b) * dt, P.z + Math.sin(b) * r + Math.cos(b) * dt];
  const pier = (r, y, h, broken, s) => {
    const [x, z] = at(r);
    geos.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, 0.5, 0.5, yaw), y0: y - 0.5, y1: y + h, rowH: 0.16, maxSeg: 0.4, amp: 0.03, erosion: broken ? 0.06 : 0.03, fracture: 0.1, seed: 5310 + s,
      top: broken ? (px, pz) => y + h - 0.6 * hash(px * 3.1 + pz * 1.7) - 0.4 * Math.max(0, (px - x) * Math.cos(b) + (pz - z) * Math.sin(b)) : undefined,
      coord: (p) => (p.y - y) * 0.6 + 1.3 + s }));
    boxes.push([x, z, 0.55, 0.55, yaw, y - 1, y + h, false]);
  };
  pier(RIM.r + 6.5, pitsOwn(...at(RIM.r + 6.5)), 2.6, false, 0);
  pier((BENCHES[0].r + BANK.b + RIM.r - CUT.foot) / 2 + 0.2, BENCHES[0].y, 3.4, true, 1);
  pier((BENCHES[1].r + BANK.b + BENCHES[0].r - CUT.foot) / 2, BENCHES[1].y, 1.1, true, 2);
  // the one lying on bench 3, along it
  {
    const r = (BENCHES[2].r + BANK.b + BENCHES[1].r - CUT.foot) / 2, [x, z] = at(r, 0.4), y = BENCHES[2].y, ty = yaw + 0.12;
    geos.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, 1.5, 0.48, ty), y0: y - 0.25, y1: y + 0.82, rowH: 0.14, maxSeg: 0.4, amp: 0.03, erosion: 0.05, fracture: 0.15, seed: 5320, coord: (p) => (p.x - x) * 0.5 + 2.1 }));
    boxes.push([x, z, 1.52, 0.5, ty, y - 1, y + 0.82, false]);
  }
  // the deck: long stones, fallen across the benches; one flat on bench 1 (walked over), one leaning on the face
  // below bench 1 from bench 2, one broken in two on bench 2's bank
  const deck = (x, z, hx, hz, ty, y0, y1, tilt, s) => geos.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, hx, hz, ty), y0, y1, rowH: 0.06, maxSeg: 0.5, amp: 0.01, erosion: 0.03, seed: 5330 + s,
    top: tilt ? (px, pz) => y1 + tilt * ((px - x) * Math.cos(b) + (pz - z) * Math.sin(b)) : undefined, coord: (p) => p.y * 2 + s }));
  {
    const [x, z] = at(BENCHES[0].r + BANK.b + 1.3, 1.7), y = BENCHES[0].y;
    deck(x, z, 0.45, 1.3, yaw + 0.5, y - 0.2, y + 0.16, 0, 1);
    boxes.push([x, z, 0.45, 1.3, yaw + 0.5, y - 1, y + 0.16, true]);
  }
  {
    const r = BENCHES[0].r - CUT.foot - 0.55, [x, z] = at(r, -2.2), y = BENCHES[1].y;
    deck(x, z, 0.5, 0.2, yaw, y - 0.3, y + 2.6, 0, 2);
    boxes.push([x, z, 0.55, 0.28, yaw, y - 1, y + 2.6, false]);
  }
  {
    const [x, z] = at(BENCHES[1].r + 0.7, 1.4), y = BENCHES[1].y + 0.45;
    deck(x, z, 0.42, 0.7, yaw + 1.2, y - 0.5, y + 0.05, 0.25, 3);
    const [x2, z2] = at(BENCHES[1].r + 0.75, 3.1);
    deck(x2, z2, 0.4, 0.55, yaw + 1.6, y - 0.5, y - 0.02, -0.2, 4);
  }
  return { geos, boxes };
}
/** Blocks of clay cut and never carried up: stacked against a face on bench 2 and bench 1, away from the walk.
 *  Returns { geos, boxes }. */
export function cutBlocks(strata) {
  const geos = [], boxes = [], rng = makeRng(5401);
  for (const [k, b, rows] of [[2, 2.25, 3], [1, -2.15, 2]]) {
    const r = FACE_R[k - 1] - CUT.foot - 0.55, y = LEVEL_Y[k], yaw = tanYaw(b);
    const at = (dr, dt) => [P.x + Math.cos(b) * (r + dr) - Math.sin(b) * dt, P.z + Math.sin(b) * (r + dr) + Math.cos(b) * dt];
    for (let j = 0; j < rows; j++) for (let i = 0; i < 4 - j; i++) {
      const dt = (i - (3 - j) / 2) * 0.86 + rng.range(-0.04, 0.04), [x, z] = at(rng.range(-0.05, 0.05), dt), y0 = y + j * 0.46;
      geos.push(prism(strata, { row: ROW.STONE, outline: rect(x, z, 0.4, 0.27, yaw + rng.range(-0.06, 0.06)), y0, y1: y0 + 0.44, rowH: 0.11, maxSeg: 0.3, amp: 0.012, erosion: 0.02, seed: 5410 + k * 10 + j * 4 + i,
        scale: (v) => 1 - 0.04 * smoothstep(0.85, 1, v), coord: (p) => coordOf(strata, p.x, p.y + 6.3, p.z) }));
    }
    const [x, z] = at(0, 0); boxes.push([x, z, 1.8, 0.36, yaw, y - 0.5, y + rows * 0.46, false]);
    // and a loose one fallen off the end
    { const [x2, z2] = at(-0.4, 2.3); geos.push(prism(strata, { row: ROW.STONE, outline: rect(x2, z2, 0.4, 0.27, yaw + 0.7), y0: y - 0.1, y1: y + 0.27, rowH: 0.1, maxSeg: 0.3, amp: 0.012, erosion: 0.03, seed: 5480 + k, coord: (p) => coordOf(strata, p.x, p.y + 6.3, p.z) })); boxes.push([x2, z2, 0.42, 0.3, yaw + 0.7, y - 0.5, y + 0.27, true]); }
  }
  return { geos, boxes };
}
/** The boards over the wet floor (detail.js lays them): from bearing b0 round to b1, their middle at boardR(t). */
export const BOARDS = { b0: -0.93, b1: -3.1, half: 0.36 };
export const boardR = (t) => lerp(14.3, 12.9, smoothstep(0.86, 1, t));
/** The last length on the floor: clay left standing out from the foot of the lowest face, cut away in squares from one end,
 *  a column at a time, until whoever was cutting it stopped. { b, tall: how many squares of each column still stand }. */
export const LAST = { b: 1.62, tall: [4, 4, 3, 3, 2, 1], w: 0.84, h: 0.44, d: 0.72 };
export const lastAt = (i, out) => { const L = LAST, r = FACE_R[3] - CUT.foot - 0.42 - out, t = (i - (L.tall.length - 1) / 2) * L.w; return [P.x + Math.cos(L.b) * r - Math.sin(L.b) * t, P.z + Math.sin(L.b) * r + Math.cos(L.b) * t]; };
export function lastLength(strata) {
  const geos = [], boxes = [], rng = makeRng(5777), L = LAST, yaw = tanYaw(L.b), y = FLOOR.y;
  const one = (x, z, hx, hz, a, y0, y1, seed, amp = 0.014, lift = 0) => geos.push(prism(strata, { row: ROW.STONE, outline: rect(x, z, hx, hz, a), y0, y1, rowH: 0.11, maxSeg: 0.3, amp, erosion: 0.02, seed, scale: (v) => 1 - 0.02 * lift * v, coord: (p) => coordOf(strata, p.x, p.y + lift, p.z) }));
  L.tall.forEach((n, i) => {
    const [x, z] = lastAt(i, 0), g = groundAt(x, z), top = g + n * L.h;
    one(x, z, L.w / 2 + 0.01, L.d + 0.1 + (i % 2) * 0.035, yaw, g - 0.35, top, 5780 + i);
    boxes.push([x, z, L.w / 2, L.d + 0.08, yaw, g - 0.5, top, false]);
  });
  // two squares cut, and set down where they would be loaded from
  for (const [i, out, a, hx] of [[4.5, 1.6, 0.12, 0.4], [5.6, 1.45, -0.35, 0.39]]) { const [x, z] = lastAt(i, out), g = groundAt(x, z); one(x, z, hx, 0.26, yaw + a, g - 0.06, g + 0.38, 5790 + i, 0.014, 0.85); boxes.push([x, z, hx * 0.95, 0.25, yaw + a, g - 0.4, g + 0.38, true]); }
  void y; return { geos, boxes };
}
/** The road on: a flag showing here and there through the sand, its marker posts leaning; and where the dune
 *  ends, prints in the sand, long and narrow, gone glassy, going away east. Returns { stone, floor, prints }. */
export function roadOn(strata) {
  const stone = [], floor = [], rng = makeRng(5501), W = WAY_ON_PATH;
  for (let i = 0; i < W.length - 1; i++) {
    const a = W[i], b = W[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
    for (let s = i === 0 ? 13 : 1.5; s < L - 1; s += rng.range(2.4, 5.5)) {
      const off = rng.range(-1.7, 1.7), x = a.x + ux * s + uz * off, z = a.z + uz * s - ux * off;
      if (x > TABLE.x1 - 1) continue;
      const y = groundAt(x, z);
      floor.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, rng.range(0.3, 0.45), rng.range(0.35, 0.5), Math.atan2(ux, uz) + rng.range(-0.4, 0.4)), y0: y - 0.12, y1: y + 0.04, rowH: 0.16, maxSeg: 1.0, amp: 0.01, erosion: 0.03, seed: 5510 + i * 40 + Math.round(s),
        coord: (p) => p.y * 3 + s }));
    }
    if (i > 0 && i < W.length - 1) for (const sd of [1, -1]) {
      if ((i + (sd > 0 ? 0 : 1)) % 2) continue;
      const s = L * 0.5, x = a.x + ux * s + uz * sd * 3.5, z = a.z + uz * s - ux * sd * 3.5, y = groundAt(x, z), h = [1.6, 0.9, 2.2, 1.2, 1.8][i % 5];
      stone.push(butte(strata, { row: ROW.ARCH, x, z, y0: y - 1, height: h + 1, radius: 0.36, seed: 5560 + i, rowH: 0.1, segs: 8, amp: 0.03, erosion: 0.05, fracture: 0.2, lobes: 0, leanX: ux * 0.08 * sd, leanZ: uz * 0.05,
        profile: [[0, 1.1], [0.9, 1.0], [1, 0.85]], coord: (p) => p.y * 0.1 + i, minBed: 0.03, fullH: true }));
    }
  }
  // the prints: a long stride, heading east along the road past the dune
  const prints = [];
  for (let k = 0; k < 7; k++) {
    const q = alongWayOn(12.8 + k * 1.05), sd = (k % 2 ? 0.17 : -0.17) + 0.3, x = q.x + q.uz * sd, z = q.z - q.ux * sd;
    prints.push([x, groundAt(x, z) + 0.012, z, Math.atan2(q.ux, q.uz) + (k % 2 ? 0.05 : -0.05)]);
  }
  return { stone, floor, prints };
}
/** A point s metres along the road on, and its heading. */
function alongWayOn(s) {
  const W = WAY_ON_PATH;
  for (let i = 0; i < W.length - 1; i++) {
    const a = W[i], b = W[i + 1];
    if (s <= b.s || i === W.length - 2) { const L = b.s - a.s, t = (s - a.s) / L, ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, ux, uz }; }
  }
}
/** The prints, as one small mesh: long narrow ovals lying on the sand. */
export function printGeometry(prints) {
  const pos = [], idx = [], n = 10;
  for (const [x, y, z, yaw] of prints) {
    const base = pos.length / 3, c = Math.cos(yaw), s = Math.sin(yaw);
    pos.push(x, y, z);
    for (let i = 0; i < n; i++) { const t = i / n * TAU, lx = Math.cos(t) * 0.075, lz = Math.sin(t) * 0.24 * (Math.sin(t) > 0 ? 1 : 0.85); pos.push(x + lx * c + lz * s, y, z - lx * s + lz * c); }
    for (let i = 0; i < n; i++) idx.push(base, base + 1 + ((i + 1) % n), base + 1 + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ the pool
/** The water standing on the floor's east half: a disc at POOL.y, its shore ragged (the shader fades it there), dark
 *  and glossy: the sky in it at a low angle, the clay's own dark under it from above, rings round his feet. */
export function buildPool(world) {
  const nr = 14, na = 72, rMax = POOL.r + 1.2, pos = [], shore = [], idx = [];
  pos.push(POOL.x, POOL.y, POOL.z); shore.push(-POOL.r);
  for (let j = 1; j <= nr; j++) for (let i = 0; i < na; i++) {
    const a = i / na * TAU, r = Math.max(rMax, poolShore(a) + 1.2) * j / nr, x = POOL.x + Math.cos(a) * r, z = POOL.z + Math.sin(a) * r;
    pos.push(x, POOL.y, z); shore.push(r - poolShore(a));
  }
  for (let i = 0; i < na; i++) idx.push(0, 1 + ((i + 1) % na), 1 + i);
  for (let j = 1; j < nr; j++) for (let i = 0; i < na; i++) {
    const a = 1 + (j - 1) * na + i, b = 1 + (j - 1) * na + (i + 1) % na, c = a + na, d = b + na;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
  g.setIndex(idx); g.computeBoundingSphere();
  const cols = world.strata.colors, wu = world.water && world.water.uniforms;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.2) },
    uDeep: { value: new THREE.Color() }, uSky: { value: new THREE.Color('#cfd9d0') }, uLine: { value: new THREE.Color('#efe6d2') },
    uPlayer: { value: new THREE.Vector4(0, -999, 0, 0) },
    uPale: { value: new THREE.Color() }, uDark: { value: new THREE.Color() }, uClear: { value: 0 }, uLit: { value: 1 },   // (the faces it holds; how far it has cleared: detail.js)
  }]);
  // (the sun's direction is the valley water's own, the same vector main.js sets every frame)
  if (wu && wu.uSunDir) uniforms.uSunDir.value = wu.uSunDir.value;
  if (wu && wu.uSky) uniforms.uSky.value = wu.uSky.value;
  const setPalette = (c) => { uniforms.uDeep.value.copy(c.shadow).multiplyScalar(0.7).lerp(c.turquoise, 0.16); uniforms.uPale.value.copy(c.cream).lerp(c.ochre, 0.4); uniforms.uDark.value.copy(c.terracotta).lerp(c.umber, 0.35); };
  setPalette(cols);
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: true,
    vertexShader: `
      attribute float aShore; varying float vShore; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() {
        vShore = aShore; vW = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uSunDir; uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uLine; uniform vec4 uPlayer; uniform vec3 uPale; uniform vec3 uDark; uniform float uClear; uniform float uLit;
      varying float vShore; varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 p = vW.xz;
        float edge = vShore + (vn(p * 2.3) - 0.5) * 0.35;
        if (edge > 0.0) discard;
        // still water: a faint shiver from the air, rings round his feet when he wades
        float w1 = vn(p * 1.3 + vec2(uTime * 0.05, uTime * 0.03)), w2 = vn(p * 3.1 - vec2(uTime * 0.04, -uTime * 0.06));
        vec2 dp = p - uPlayer.xz; float pd = length(dp);
        float ring = sin(pd * 15.0 - uTime * 6.5) * exp(-pd * 1.5) * uPlayer.w;
        vec3 V = normalize(cameraPosition - vW);
        vec3 N = normalize(vec3((w1 - 0.5) * 0.05 + ring * 0.3 * dp.x / (pd + 0.01), 1.0, (w2 - 0.5) * 0.05 + ring * 0.3 * dp.y / (pd + 0.01)));
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
        vec3 R = reflect(-V, N);
        float glint = pow(max(dot(R, uSunDir), 0.0), 400.0) * 2.0 + pow(max(dot(R, uSunDir), 0.0), 40.0) * 0.12;
        // the sky in it, a little warmed by the faces round it, darker toward the zenith
        vec3 sky = mix(uSky * 0.72, uSky, smoothstep(0.0, 0.5, 1.0 - R.y)) * uLit;
        // and the pit itself: each ring of worked face the reflected line of sight meets on its way up, its beds in bands
        vec3 Rf = reflect(-V, normalize(vec3(N.x * 0.22, 1.0, N.z * 0.22)));
        vec2 rp = p - vec2(412.0, 40.0), rd = normalize(Rf.xz + 1e-5); float up = Rf.y / max(length(Rf.xz), 1e-3), b = dot(rp, rd), c = dot(rp, rp), lit = dot(uSky, vec3(0.3)) * uLit;
        for (int k = 3; k >= 0; k--) {
          float rr = k == 3 ? 17.7 : k == 2 ? 23.7 : k == 1 ? 29.7 : 35.7, h0 = float(3 - k) * 4.0, y = (-b + sqrt(max(b * b + rr * rr - c, 0.0))) * up + 0.15;
          if (y > h0 + 4.15) continue;
          float band = vn(vec2(y * 3.1, 3.0)) * 0.5 + vn(vec2(y * 1.3, 9.0)) * 0.5, far = float(3 - k);
          vec3 face = mix(uDark, uPale, smoothstep(0.32, 0.6, band)) * (y < h0 ? 0.6 : 1.0) * lit * (0.7 + 0.3 * smoothstep(h0, h0 + 4.0, y));
          sky = mix(face, uSky * uLit, 0.06 * far); break;
        }
        vec3 col = mix(uDeep * (0.35 + 0.65 * uLit), sky, clamp(fres * 1.25 + 0.05, 0.0, 1.0));
        float shore = 1.0 - smoothstep(-0.25, 0.0, edge);
        col += uLine * (abs(ring) * 0.10 + shore * 0.05) + vec3(1.0, 0.95, 0.85) * glint;
        float alpha = mix(mix(0.78, 0.16, uClear), 0.97, fres) * smoothstep(0.0, -0.12, edge);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.name = 'pits-pool'; mesh.renderOrder = 5; mesh.receiveShadow = false; mesh.castShadow = false;
  return { mesh, uniforms, setPalette };
}
