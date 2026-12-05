// The world beyond the First Stratum: lowlands far below the northern edge, a
// horizon of mesas, and one monumental structure to walk toward someday.

import * as THREE from 'three';
import { TAU, lerp, smoothstep, fbm2, makeRng } from '../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from './strata.js';
import { butte, sweep, superSection } from './sedgen.js';
import { SITE } from './layout.js';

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
  const farMesh = new THREE.Mesh(mergeSed(far), mats.stone); farMesh.name = 'distance'; farMesh.receiveShadow = false; farMesh.castShadow = false;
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
  const monMesh = new THREE.Mesh(mergeSed(mon), mats.arch); monMesh.name = 'monument';
  group.add(monMesh);
  return { farMesh, monMesh };
}
