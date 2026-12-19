// The world beyond the First Stratum: lowlands far below the northern edge, a
// horizon of mesas, and one monumental structure to walk toward someday.

import * as THREE from 'three';
import { TAU, lerp, smoothstep, fbm2, makeRng } from '../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from './strata.js';
import { butte, sweep, superSection } from './sedgen.js';
import { SITE } from './layout.js';
import { MESH, AHN, underLevel } from '../descent/level/extent.js';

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
  const low = gridSurface(n, n, (u, v, p) => {
    const x = (u * 2 - 1), z = v;
    const px = Math.sign(x) * Math.pow(Math.abs(x), 1.5) * X, pz = lerp(Z1, Z0, Math.pow(z, 1.6));
    p.set(px, lowY(px, pz), pz);
  });
  stratify(low, strata, { row: ROW.STONE, amp: 0, erosion: 0, coord: (p) => p.y * 0.09 + 6 + (fbm2(p.x * 0.004, p.z * 0.004, 2) - 0.5) * 1.2 });
  { const nr = low.attributes.normal; let s = 0; for (let i = 0; i < nr.count; i++) s += nr.getY(i); if (s < 0) { const a = low.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } low.computeVertexNormals(); } }
  far.push(low);
  // ... and the low country east, where the valley's stair goes down: the same ground, toward Ahn-Meru
  {
    const nE = Math.round(70 * detail), XE0 = 116, XE1 = 2100, ZE0 = -64, ZE1 = 1500;
    const east = gridSurface(nE, nE, (u, v, p) => {
      const px = lerp(XE0, XE1, Math.pow(u, 1.7)), pz = lerp(ZE0, ZE1, Math.pow(v, 1.5));
      // (under the Descent's own ground at the stair's foot it sinks out of the way: descent/level/extent.js)
      p.set(px, lowY(px, pz) - (underLevel(px, pz) ? 3 : 0), pz);
    });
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
    if (Math.abs(x - M.x) < 150 && z > M.z - 100) continue;                   // keep the monument's sightline clear
    const R = 45 + r() * 110, H = 50 + r() * 120 + dist * 0.05;
    far.push(butte(strata, {
      x, z, y0: lowY(x, z) - 20, height: H + 20, radius: R, sx: 1 + r() * 1.2, yaw: r() * TAU, seed: 400 + k,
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
    if (Math.abs(Math.atan2(z - 4, x - 120) - Math.atan2(A.z - 4, A.x - 120)) < 0.22 && dist < Math.hypot(A.x - 120, A.z) + 260) continue;
    const R = 40 + r() * 90, H = 45 + r() * 110 + dist * 0.05;
    far.push(butte(strata, {
      x, z, y0: lowY(x, z) - 20, height: H + 20, radius: R, sx: 1 + r() * 1.1, yaw: r() * TAU, seed: 430 + k,
      rowH: 6 / detail, segLen: 20 / detail, amp: 4.5, erosion: 2.0, erosionFreq: 0.03, fracture: 3, lobes: 0.24, lobeFreq: 1.5, lobeV: 0.004,
      profile: [[0, 1.5], [0.25, 1.12], [0.4, 1.0], [0.9, 0.93], [1, 0.86]], capRise: 3,
      coord: (p) => p.y * 0.085 + 4.0 + k * 0.7, minBed: 0.3,
    }));
  }
  const farMesh = new THREE.Mesh(mergeSed(far), mats.far || mats.stone); farMesh.name = 'distance'; farMesh.receiveShadow = false; farMesh.castShadow = false;
  group.add(farMesh);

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
  // is a broken spire and a ring of low chamber-domes, half of them caved. Nothing down there is written yet.
  {
    const by = lowY(A.x, A.z) - 4;
    mon.push(butte(strata, {
      row: ROW.ARCH, x: A.x, z: A.z, y0: by - 4, height: 58, radius: 7.5, seed: 520, rowH: 0.9 / detail, segs: Math.round(40 * detail), amp: 0.9, erosion: 0.4, erosionFreq: 0.08, fracture: 0.6, lobes: 0.05,
      profile: [[0, 1.6], [0.08, 1.1], [0.5, 0.78], [0.78, 0.64], [0.84, 0.74], [0.9, 0.5], [0.96, 0.62], [1, 0.3]],
      coord: (p) => (p.y - by) * 0.04 + 0.6, minBed: 0.03, fullH: true, capRise: -2,
    }));
    // the top of the spire, fallen and lying out on the ground
    mon.push(sweep(strata, {
      row: ROW.ARCH, nu: 10, nv: Math.round(24 * detail), amp: 0.5, erosion: 0.3, erosionFreq: 0.1, seed: 521,
      path: (t, o) => { o.set(A.x + 9 + t * 34, by + 2.6 - t * 1.2, A.z + 6 + t * 13); },
      radius: (t, th) => (4.2 - t * 2.6) * superSection(th, 3),
      coord: (p, i) => Math.floor(i / 10) * 0.2 + 3,
    }));
    // the road the stair comes down to: the Makers' old way across the low country to Ahn-Meru, a raised
    // bed of laid stone with a marker post every so often, the way they marked the valley's rows
    {
      const sx = 197.5, sz = 4.6, ex = A.x - 38, ez = A.z - 10, cx = 250, cz = 2, pts = [], posts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, u = 1 - t;
        pts.push([u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sz + 2 * u * t * cz + t * t * ez]);
      }
      // (the stair's foot and the road's first stretch are the Descent's own ground now, descent/level: the road
      // shows here only where it comes out from under it, by Ahn-Meru)
      const ours = (x, z) => x > MESH.x0 && x < MESH.x1 && z > MESH.z0 && z < MESH.z1 && Math.hypot(x - A.x, z - A.z) > AHN.cut - 3;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1], mx = (ax + bx) / 2, mz = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az);
        if (ours(mx, mz)) continue;
        mon.push(sweep(strata, {
          row: ROW.ARCH, nu: 6, nv: 2, amp: 0.15, erosion: 0.1, erosionFreq: 0.1, seed: 541 + i,
          path: (t, o) => { const x = lerp(ax, bx, t), z = lerp(az, bz, t); o.set(x, lowY(x, z) + 0.2, z); },
          radius: (t, th) => 2.1 * superSection(th, 6) * (i === 23 ? 1 - 0.6 * t : 1), coord: () => 2.6 + i * 0.05,
        }));
        if (i % 3 === 1) posts.push([mx + (i % 2 ? 3.4 : -3.4) * (bz - az) / L, mz - (i % 2 ? 3.4 : -3.4) * (bx - ax) / L, i]);
      }
      for (const [x, z, i] of posts) if (!ours(x, z)) mon.push(butte(strata, { row: ROW.ARCH, x, z, y0: lowY(x, z) - 1, height: i % 4 === 3 ? 1.6 : 4.2, radius: 0.75, seed: 570 + i,
        rowH: 0.6 / detail, segs: 7, amp: 0.1, erosion: 0.1, fracture: i % 4 === 3 ? 0.4 : 0.05, lobes: 0, profile: [[0, 1.1], [0.9, 1.0], [1, 0.85]], coord: (p) => p.y * 0.1 + i, minBed: 0.03, fullH: true }));
    }
    // (the ring is drawn in tight enough that its west domes stand clear of the Descent's ground below the stair,
    // descent/level/extent.js AHN: seen over the ridge from down there, never reached)
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * TAU + 0.3, R = 26 + (k % 3) * 4, x = A.x + Math.cos(a) * R, z = A.z + Math.sin(a) * R, broken = k % 3 === 1;
      mon.push(butte(strata, {
        row: ROW.ARCH, x, z, y0: lowY(x, z) - 3, height: broken ? 6 : 11, radius: 9, seed: 530 + k, rowH: 0.8 / detail, segs: Math.round(28 * detail), amp: 0.6, erosion: 0.3, erosionFreq: 0.1, fracture: broken ? 1.2 : 0.2, lobes: 0.04,
        profile: broken ? [[0, 1.05], [0.5, 1.0], [0.8, 0.85], [1, 0.62]] : [[0, 1.0], [0.4, 0.94], [0.7, 0.74], [0.9, 0.42], [1, 0.08]],
        coord: (p) => p.y * 0.05 + k * 0.3, minBed: 0.03, fullH: true,
      }));
      // a caved dome's shell lies round it in heaps where it came down
      if (broken) for (let j = 0; j < 4; j++) {
        const b = a + (j - 1.5) * 0.45, rr = 8.5 + (j % 2) * 2, hx = x + Math.cos(b) * rr, hz = z + Math.sin(b) * rr;
        mon.push(butte(strata, { row: ROW.ARCH, x: hx, z: hz, y0: lowY(hx, hz) - 1, height: 2.2 + (j % 3) * 0.9, radius: 2.2 + (j % 2), sx: 1.4, yaw: b, seed: 590 + k * 4 + j,
          rowH: 0.7 / detail, segs: 9, amp: 0.4, erosion: 0.3, fracture: 0.8, lobes: 0.2, profile: [[0, 1.2], [0.5, 0.9], [1, 0.35]], coord: (p) => p.y * 0.06 + k * 0.3 + 1, minBed: 0.03, fullH: true }));
      }
    }
  }
  const monMesh = new THREE.Mesh(mergeSed(mon), mats.arch); monMesh.name = 'monument';
  group.add(monMesh);
  return { farMesh, monMesh };
}
