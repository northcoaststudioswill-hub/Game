// The world beyond the First Stratum: lowlands far below the northern edge, a
// horizon of mesas, and one monumental structure to walk toward someday.

import * as THREE from 'three';
import { pieces } from './lod.js';
import { TAU, lerp, smoothstep, fbm2, makeRng } from '../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from './strata.js';
import { butte, sweep, superSection } from './sedgen.js';
import { SITE } from './layout.js';
import { MESH, AHN, underLevel } from '../descent/level/extent.js';
import { TABLE as MERU, DTABLE } from '../meru/level/extent.js';
import { WAY_ON } from '../meru/plan.js';
import { TABLE as PITS } from '../pits/level/extent.js';
import { TABLE as LOW } from '../low/plan.js';

/** How far (x, z) lies in under Ahn-Meru's own ground (0 outside its table): from the nearer edge of the two
 *  levels' tables that it is inside (meru/level/extent.js), so the low country can sink away under it. */
const inRect = (R, x, z) => Math.max(0, Math.min(x - R.x0, R.x1 - x, z - R.z0, R.z1 - z));
const underMeru = (x, z) => (inRect(MERU, x, z) > 0 ? Math.max(inRect(MERU, x, z), inRect(DTABLE, x, z)) : 0);

/** In the Low Country, or near enough that a mesa here would stand into it. */
const inLow = (x, z) => x > LOW.x0 - 170 && x < LOW.x1 + 170 && z > LOW.z0 - 170 && z < LOW.z1 + 170;

/** A mesa north of the Low Country, set back until its foot (as much as 3.3 of its radius out) is off that ground: one stood over the whole north-west of it, and he could walk in under its skin. */
const back = (z, R) => (z < LOW.z0 ? Math.min(z, LOW.z0 - R * 3.3) : z);

/** Height of the lowlands below the northern edge. */
export const lowY = (x, z) => {
  const d = Math.hypot(x, z + 60);
  return -54 + (fbm2(x * 0.0016 + 3, z * 0.0016, 4) - 0.5) * 70 * smoothstep(60, 500, d) + smoothstep(900, 1900, d) * (120 + 260 * fbm2(x * 0.0011, z * 0.0011 + 7, 3));
};

export function buildDistance(env) {
  const { strata, mats, group, detail } = env;
  const far = [];
  // lowlands: a coarse banded heightfield
  const n = Math.round(110 * detail), X = 2100, Z0 = -2300, Z1 = -64;
  // (the Low Country's own ground, low/land.js, lies in both these sheets: each has a hole in it the shape of its
  // table, a column and a row put on each of its edges, and the edge sunk a little under that ground's own)
  const LX = [], LZ = [], snap = (A, v, from) => { let bi = from; for (let i = from; i < A.length - 1; i++) if (Math.abs(A[i] - v) < Math.abs(A[bi] - v)) bi = i; A[bi] = v; return bi; };
  for (let i = 0; i <= n; i++) { const x = i / n * 2 - 1; LX.push(Math.sign(x) * Math.pow(Math.abs(x), 1.5) * X); LZ.push(lerp(Z1, Z0, Math.pow(i / n, 1.6))); }
  const li0 = snap(LX, LOW.x0, 1), li1 = snap(LX, LOW.x1, li0 + 1), lj1 = snap(LZ, LOW.z0, 1);
  const low = gridSurface(n, n, (u, v, p) => {
    const i = Math.round(u * n), j = Math.round(v * n), px = LX[i], pz = LZ[j];
    p.set(px, lowY(px, pz) - (i >= li0 && i <= li1 && j <= lj1 ? 0.6 : 0), pz);
  }, { skip: (u, v) => { const i = Math.floor(u * n), j = Math.floor(v * n); return i >= li0 && i < li1 && j < lj1; } });
  stratify(low, strata, { row: ROW.STONE, amp: 0, erosion: 0, coord: (p) => p.y * 0.09 + 6 + (fbm2(p.x * 0.004, p.z * 0.004, 2) - 0.5) * 1.2 });
  { const nr = low.attributes.normal; let s = 0; for (let i = 0; i < nr.count; i++) s += nr.getY(i); if (s < 0) { const a = low.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } low.computeVertexNormals(); } }
  far.push(low);
  // ... and the low country east, where the valley's stair goes down: the same ground, toward Ahn-Meru
  {
    const nE = Math.round(70 * detail), XE0 = 116, XE1 = 2100, ZE0 = -64, ZE1 = 1500;
    // (the Clay Pits' ground is cut down far below the low country, so here the low country has a hole in it the
    // shape of their table: one column and one row of the grid are put on each of its edges, the cells between
    // them left out, and the edge sunk a little under their ground's own: pits/level/extent.js)
    const PX = [], PZ = [];
    for (let i = 0; i <= nE; i++) { PX.push(lerp(XE0, XE1, Math.pow(i / nE, 1.7))); PZ.push(lerp(ZE0, ZE1, Math.pow(i / nE, 1.5))); }
    const pi0 = snap(PX, PITS.x0, 1), pi1 = snap(PX, PITS.x1, pi0 + 1), pj0 = snap(PZ, PITS.z0, 1), pj1 = snap(PZ, PITS.z1, pj0 + 1);
    const ci1 = snap(PX, LOW.x1, pi1 + 1), cj1 = snap(PZ, LOW.z1, pj1 + 1);   // (the Low Country: from the pits' east edge on, and from the north)
    const east = gridSurface(nE, nE, (u, v, p) => {
      const i = Math.round(u * nE), j = Math.round(v * nE), px = PX[i], pz = PZ[j];
      // (under the Descent's own ground at the stair's foot it sinks out of the way: descent/level/extent.js; and
      // under Ahn-Meru's, the deeper the further in, so that near the edge of its ground no hollow shows: a far
      // cell here is about `cell` across)
      const cell = Math.max(1984 * 1.7 * Math.pow(Math.max(u, 1e-3), 0.7), 1564 * 1.5 * Math.sqrt(Math.max(v, 1e-3))) / nE;
      const edge = (i >= pi0 && i <= pi1 && j >= pj0 && j <= pj1) || (i >= pi1 && i <= ci1 && j <= cj1) ? 0.6 : 0;
      p.set(px, lowY(px, pz) - edge - (underLevel(px, pz) ? 3 : 3 * smoothstep(0.5, cell * 0.45, underMeru(px, pz))), pz);
    }, { skip: (u, v) => { const i = Math.floor(u * nE), j = Math.floor(v * nE); return (i >= pi0 && i < pi1 && j >= pj0 && j < pj1) || (i >= pi1 && i < ci1 && j < cj1); } });
    stratify(east, strata, { row: ROW.STONE, amp: 0, erosion: 0, coord: (p) => p.y * 0.09 + 6 + (fbm2(p.x * 0.004, p.z * 0.004, 2) - 0.5) * 1.2 });
    { const nr = east.attributes.normal; let s = 0; for (let i = 0; i < nr.count; i++) s += nr.getY(i); if (s < 0) { const a = east.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } east.computeVertexNormals(); } }
    far.push(east);
  }

  // mesas on the horizon
  const r = makeRng(77);
  const M = SITE.monument;
  for (let k = 0; k < 15; k++) {
    const a = lerp(-1.35, 1.35, (k + r() * 0.7) / 15), dist = 230 + r() * 1100;
    const x = Math.sin(a) * dist, z = -60 - Math.cos(a) * dist;
    if (inLow(x, z)) continue;
    if (Math.abs(x - M.x) < 150 && z > M.z - 100) continue;                   // keep the monument's sightline clear
    const R = 45 + r() * 110, H = 50 + r() * 120 + dist * 0.05;
    if (x + R * 3.3 > MESH.x0 && x - R * 3.3 < MESH.x1 && z + R * 3.3 > MESH.z0) { r(); r(); continue; }   // (its foot stood in the Descent's arena)
    far.push(butte(strata, {
      x, z: x > LOW.x0 ? back(z, R) : z, y0: lowY(x, x > LOW.x0 ? back(z, R) : z) - 20, height: H + 20, radius: R, sx: 1 + r() * 1.2, yaw: r() * TAU, seed: 400 + k,
      rowH: 4.5 / detail, segLen: 14 / detail, amp: 4.5, erosion: 2.0, erosionFreq: 0.03, fracture: 3, lobes: 0.24, lobeFreq: 1.5, lobeV: 0.004,
      profile: [[0, 1.5], [0.25, 1.12], [0.4, 1.0], [0.9, 0.93], [1, 0.86]], capRise: 3,
      coord: (p) => p.y * 0.085 + 4.0 + k * 0.6, minBed: 0.3,
    }));
  }
  // east of the stair: mesas standing out of the low country, kept off the line to Ahn-Meru
  const A = SITE.ahnMeru;
  for (let k = 0; k < 7; k++) {
    const a = lerp(-0.95, 1.25, (k + r() * 0.6) / 7), dist = 300 + r() * 900;
    const x = 120 + Math.cos(a) * dist, z = Math.sin(a) * dist;
    if (inLow(x, z)) continue;                                              // (not in the Low Country)
    if (Math.abs(Math.atan2(z - 4, x - 120) - Math.atan2(A.z - 4, A.x - 120)) < 0.22 && dist < Math.hypot(A.x - 120, A.z) + 260) continue;
    const R = 40 + r() * 90, H = 45 + r() * 110 + dist * 0.05;
    far.push(butte(strata, {
      x, z: x > LOW.x0 ? back(z, R) : z, y0: lowY(x, x > LOW.x0 ? back(z, R) : z) - 20, height: H + 20, radius: R, sx: 1 + r() * 1.1, yaw: r() * TAU, seed: 430 + k,
      rowH: 6 / detail, segLen: 20 / detail, amp: 4.5, erosion: 2.0, erosionFreq: 0.03, fracture: 3, lobes: 0.24, lobeFreq: 1.5, lobeV: 0.004,
      profile: [[0, 1.5], [0.25, 1.12], [0.4, 1.0], [0.9, 0.93], [1, 0.86]], capRise: 3,
      coord: (p) => p.y * 0.085 + 4.0 + k * 0.7, minBed: 0.3,
    }));
  }
  const farMesh = new THREE.Mesh(mergeSed(far), mats.far || mats.stone); farMesh.name = 'distance'; farMesh.receiveShadow = false; farMesh.castShadow = false;
  group.add(...pieces(farMesh, { size: 1200 }));

  // the monument: a banded needle threaded through a broken ring
  const mon = [], base = lowY(M.x, M.z) - 10, HT = 270;
  mon.push(butte(strata, {
    row: ROW.ARCH, x: M.x, z: M.z, y0: base, height: HT, radius: 30, seed: 500, rowH: 1.5 / detail, segs: Math.round(64 * detail), amp: 2.4, erosion: 0.5, erosionFreq: 0.05, fracture: 0, lobes: 0.03,
    profile: [[0, 1.7], [0.06, 1.2], [0.14, 1.0], [0.4, 0.66], [0.62, 0.5], [0.8, 0.4], [0.86, 0.52], [0.9, 0.4], [0.97, 0.16], [1, 0.04]],
    coord: (p) => (p.y - base) * 0.022 + 0.4, minBed: 0.03, fullH: true, capRise: 2,
  }));
  const ringY = base + HT * 0.62, ringR = 74, tilt = 0.32, nuR = 12;
  mon.push(sweep(strata, {
    row: ROW.ARCH, nu: nuR, nv: Math.round(140 * detail), ref: new THREE.Vector3(Math.sin(tilt), 0, Math.cos(tilt)), axisFree: true, amp: 0.8, erosion: 0.3, erosionFreq: 0.06, seed: 501,
    path: (t, o) => { const a = lerp(-0.2, TAU * 0.86, t); o.set(M.x + Math.cos(a) * ringR * Math.cos(tilt), ringY + Math.sin(a) * ringR, M.z - Math.cos(a) * ringR * Math.sin(tilt)); },
    radius: (t, th) => 7.5 * superSection(th, 4) * smoothstep(0, 0.03, t) * (1 - 0.75 * smoothstep(0.93, 1, t)),
    coord: (p, i) => Math.floor(i / nuR) * 0.11,
  }));
  for (const [dx, dz, h, rr, s] of [[-95, 30, 120, 13, 502], [120, -40, 150, 15, 503], [70, 60, 70, 10, 504]]) {
    mon.push(butte(strata, {
      row: ROW.ARCH, x: M.x + dx, z: M.z + dz, y0: lowY(M.x + dx, M.z + dz) - 8, height: h, radius: rr, seed: s, rowH: 1.4 / detail, segs: Math.round(40 * detail), amp: 1.4, erosion: 0.4, erosionFreq: 0.06, fracture: 0, lobes: 0.03,
      profile: [[0, 1.5], [0.1, 1.0], [0.6, 0.7], [0.9, 0.55], [1, 0.3]], coord: (p) => p.y * 0.022 + s, minBed: 0.03, fullH: true,
    }));
  }
  // Ahn-Meru, Brann's lower hollow, down the valley where Kolu went to trade songs: from the lip of the stair it
  // is a broken spire and a ring of low chamber-domes, a third of them caved. It is its own level now
  // (meru/level.js draws the spire, its fallen top and the ring, near and far); here only the Makers' road.
  {
    // the road the stair comes down to: the Makers' old way across the low country to Ahn-Meru, a raised
    // bed of laid stone with a marker post every so often, the way they marked the valley's rows
    {
      const sx = 197.5, sz = 4.6, ex = A.x - 38, ez = A.z - 10, cx = 250, cz = 2, pts = [], posts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, u = 1 - t;
        pts.push([u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sz + 2 * u * t * cz + t * t * ez]);
      }
      // (the stair's foot and the road's first stretch are the Descent's own ground, descent/level, and its end
      // Ahn-Meru's, meru/level: the road shows here only where neither lies over it)
      const ours = (x, z) => (x > MESH.x0 && x < MESH.x1 && z > MESH.z0 && z < MESH.z1 && Math.hypot(x - A.x, z - A.z) > AHN.cut - 3) || (x >= MERU.x0 && x <= MERU.x1 && z >= MERU.z0 && z <= MERU.z1)
        || (x >= PITS.x0 && x <= PITS.x1 && z >= PITS.z0 && z <= PITS.z1);
      const bed = (ax, az, bx, bz, i, last) => mon.push(sweep(strata, {
        row: ROW.ARCH, nu: 6, nv: 2, amp: 0.15, erosion: 0.1, erosionFreq: 0.1, seed: 541 + i,
        path: (t, o) => { const x = lerp(ax, bx, t), z = lerp(az, bz, t); o.set(x, lowY(x, z) + 0.2, z); },
        radius: (t, th) => 2.1 * superSection(th, 6) * (last ? 1 - 0.6 * t : 1), coord: () => 2.6 + i * 0.05,
      }));
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1], mx = (ax + bx) / 2, mz = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az);
        if (ours(mx, mz)) continue;
        bed(ax, az, bx, bz, i, i === 23);
        if (i % 3 === 1) posts.push([mx + (i % 2 ? 3.4 : -3.4) * (bz - az) / L, mz - (i % 2 ? 3.4 : -3.4) * (bx - ax) / L, i]);
      }
      // (on east past Ahn-Meru it is the Clay Pits' and the Low Country's own: pits/level, low/road.js)
      for (const [x, z, i] of posts) if (!ours(x, z)) mon.push(butte(strata, { row: ROW.ARCH, x, z, y0: lowY(x, z) - 1, height: i % 4 === 3 ? 1.6 : 4.2, radius: 0.75, seed: 570 + i,
        rowH: 0.6 / detail, segs: 7, amp: 0.1, erosion: 0.1, fracture: i % 4 === 3 ? 0.4 : 0.05, lobes: 0, profile: [[0, 1.1], [0.9, 1.0], [1, 0.85]], coord: (p) => p.y * 0.1 + i, minBed: 0.03, fullH: true }));
    }
  }
  const monMesh = new THREE.Mesh(mergeSed(mon), mats.arch); monMesh.name = 'monument';
  group.add(monMesh);
  return { farMesh, monMesh };
}
