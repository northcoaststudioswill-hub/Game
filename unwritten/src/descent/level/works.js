// What the Makers' hands left on the stair and in the round, past the walls and the floor themselves:
//
//  - Down the stair, setting-down stones: a square block against the parapet every so often, where a load was put down.
//  - Sand the wind has left in the corners of the treads, more of it the lower he goes.
//  - In the round, the floor it was made with: a turned stone in the middle, a ring of flags most of which the sand has,
//    and along the foot of the beds a low course of blocks with a seat cut in each for a jar to wait in.
//
// Geometry only, and what stands on it (the seats, the sherds); level.js merges it into its own meshes and detail.js
// cuts the seats and stands the broken jars in them.
import { TAU, makeRng, noise2, smoothstep } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { prism, rect } from '../../world/sedgen.js';
import { STAIR, ARENA } from '../plan.js';
import { MID, treadX, treadY, groundAt } from './ground.js';
import { mound, fallenBlock, hash } from '../detail/kit.js';

/** The setting-down stones: [tread, side (-1 north, 1 south), what is on it]. */
const SET = [[15, -1, 0], [33, 1, 0], [66, -1, 1], [83, 1, 0]];

/** { geos, sand, boxes: [[x, z, hx, hz, yaw, top]], stones: [{ x, y, z, s, jar }] } */
export function stairWorks(strata) {
  const geos = [], sand = [], boxes = [], stones = [], S = STAIR;
  SET.forEach(([i, s, jar], k) => {
    const x = treadX(i) + 0.4, z = S.z + s * 1.7, y = treadY(i), top = y + 0.6;
    geos.push(prism(strata, { outline: rect(x, z, 0.33, 0.25, 0.015 * (k % 2 ? 1 : -1)), y0: y - 0.12, y1: top, rowH: 0.1, amp: 0.015, erosion: 0.03, seed: 1960 + k, maxSeg: 0.35, chamfer: 0.03,
      capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x - x, p.z - z) * 2.2 + 0.4, coord: (p) => p.y * 0.9 + k * 1.7 }));
    boxes.push([x, z, 0.33, 0.25, 0, top]); stones.push({ x, y: top, z, s, jar });
  });
  // sand in the corners of the treads: against the riser and the parapet both
  const coord = () => 44.75;
  for (let i = 24; i < S.N; i++) {      // (the first two dozen are way.js's, which stir in the wind)
    if (i >= MID.fall0 && i <= MID.fall1 + 1) continue;
    for (const s of [-1, 1]) {
      const n = hash(i * 2.3 + s * 7), low = i / S.N; if (n > 0.34 + 0.5 * low || SET.some(([t, q]) => q === s && Math.abs(t - i) < 1)) continue;
      const y = treadY(i), rz = 0.4 + 0.75 * hash(i * 5.1 + s) * (0.5 + low);
      sand.push(mound((X, Z) => (Math.abs(Z - S.z) > 2.12 ? y - 0.8 : y), coord, { x: treadX(i) + 0.05, z: S.z + s * 1.98, rx: 0.44 + 0.16 * hash(i + s * 3), rz, h: 0.05 + 0.1 * n + 0.05 * low, seed: i + s * 40, mask: 0.7, ns: 12 }));
    }
  }
  return { geos, sand, boxes, stones };
}

/** The ways into the round, as angles about its middle (atan2(dx, dz)), and how far either side of each to leave clear. */
const WAYS = [[Math.atan2(245 - ARENA.x, -7 - ARENA.z), 0.4], [Math.atan2(229 - ARENA.x, -17 - ARENA.z), 0.36]];
const clear = (a, m = 0) => WAYS.every(([g, w]) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) > w + m);

/** { geos, sand, seats: [{ x, y, z, a, what }] (what: 0 empty, 1 half a jar, 2 a foot of one, 3 whole and cracked), ware: [[x, z, r]] } */
export function roundWorks(strata) {
  const geos = [], sand = [], seats = [], ware = [], rng = makeRng(6121), A = ARENA, Y = A.y;
  // the turned stone in the middle, in three rings, the inmost the most worn
  const circle = (r, n) => Array.from({ length: n }, (_, i) => [A.x + Math.sin(i / n * TAU) * r, A.z + Math.cos(i / n * TAU) * r]);
  geos.push(prism(strata, { outline: circle(1.25, 22), dense: false, y0: Y - 0.2, y1: Y + 0.028, rowH: 0.12, amp: 0.008, erosion: 0.015, seed: 6100, capRow: ROW.FLOOR, capRings: 4, capCoord: (p) => Math.hypot(p.x - A.x, p.z - A.z) * 1.7 + 0.2 }));
  // the ring of flags, a stride inside the stones: laid close once; the sand has most of it, and stretches are gone
  const NF = 40, RF = 8.75;
  for (let i = 0; i < NF; i++) {
    const a = (i + 0.5) / NF * TAU, keep = noise2(Math.sin(a) * 2.1 + 4, Math.cos(a) * 2.1 + 9); if (keep < 0.44) continue;
    if (hash(i * 2.9) < 0.6) sand.push(mound(groundAt, () => 44.8, { x: A.x + Math.sin(a + 0.06) * (RF - 1 + 1.6 * hash(i * 6.1)), z: A.z + Math.cos(a + 0.06) * (RF - 1 + 1.6 * hash(i * 6.1)), rx: 0.6 + 0.6 * hash(i), rz: 0.35 + 0.3 * hash(i * 3), h: 0.07, yaw: a + 0.3, seed: i + 200, ns: 12, mask: 0.7 }));
    for (const [r, w] of [[RF, 0.5], [RF - 0.98, 0.42]]) {
      if (r < RF && keep < 0.56) continue;
      const x = A.x + Math.sin(a) * r, z = A.z + Math.cos(a) * r, hx = r * TAU / NF / 2 - 0.035;
      geos.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, hx, w - 0.03, a + (hash(i * 3 + r) - 0.5) * 0.05), dense: false, y0: Y - 0.1, y1: Y + 0.012 + 0.018 * hash(i + r * 2), rowH: 0.12, amp: 0.006, erosion: 0.02, seed: 6200 + i,
        capCoord: (p) => (Math.hypot(p.x - A.x, p.z - A.z) - r) * 1.5 + 1 + i * 0.37, coord: (p) => p.y * 3 + i }));
    }
  }
  // the seats: a course of blocks along the foot of the beds, one to a jar
  const NS = 58, RS = A.r + 0.42;
  for (let i = 0; i < NS; i++) {
    const a = (i + 0.5) / NS * TAU; if (!clear(a)) continue;
    const x = A.x + Math.sin(a) * RS, z = A.z + Math.cos(a) * RS, g = groundAt(x, z), n = hash(i * 1.71 + 2), h = 0.4 + 0.03 * hash(i * 9.1);
    if (n < 0.13) {                                                       // gone: its place, and the block a little way off
      sand.push(mound(groundAt, () => 44.8, { x: x - Math.sin(a) * 0.5, z: z - Math.cos(a) * 0.5, rx: 0.7, rz: 0.4, h: 0.16, yaw: a, seed: i, ns: 10, mask: 0.7 })); continue;
    }
    const top = Y + h - (n > 0.9 ? 0.14 : 0);
    geos.push(prism(strata, { outline: rect(x, z, RS * TAU / NS / 2 - 0.012, 0.3, a + (n - 0.5) * 0.05), y0: Math.min(g, Y) - 0.2, y1: top, rowH: 0.14, amp: 0.018, erosion: 0.03, seed: 6300 + i, maxSeg: 0.6, chamfer: 0.03, dense: true, capRings: 1,
      coord: (p) => p.y * 0.8 + 2.1 + Math.floor(i / 3) * 0.6, capCoord: (p) => 1.1 + (i % 4) * 0.5 + Math.abs(Math.hypot(p.x - A.x, p.z - A.z) - RS) * 1.2 }));
    const m = hash(i * 4.3 + 11), what = m < 0.2 ? 1 : m < 0.42 ? 2 : m > 0.94 ? 3 : 0;
    seats.push({ x: x - Math.sin(a) * 0.02, y: top, z: z - Math.cos(a) * 0.02, a, what, i });
    if (what === 1 || what === 2) ware.push([x - Math.sin(a) * 0.4, z - Math.cos(a) * 0.4, 0.5]);
    // sand gone in along the foot of it
    if (hash(i * 7.7) < 0.5) sand.push(mound(groundAt, () => 44.8, { x: x - Math.sin(a) * 0.34, z: z - Math.cos(a) * 0.34, rx: 0.6 + 0.4 * n, rz: 0.24, h: 0.1 + 0.12 * n, yaw: a, seed: i * 3, ns: 9, mask: 0.7 }));
  }
  // three big pieces down off the beds, lying across the course where they fell
  for (const [a, r, hx, hz, h, k] of [[2.55, 12.1, 0.95, 0.7, 1.15, 0], [2.42, 11.55, 0.5, 0.42, 0.55, 1], [-2.35, 12.2, 1.1, 0.6, 0.95, 2]]) {
    const x = A.x + Math.sin(a) * r, z = A.z + Math.cos(a) * r, y = groundAt(x, z);
    geos.push(fallenBlock(strata, { x, z, hx, hz, yaw: a + 0.5 * k + 0.3, y0: Math.min(Y, y) - 0.5, y1: Y + h, c: 4.2 + k * 0.4, k: 0.7, seed: 6400 + k, row: ROW.ARCH }));
  }
  return { geos, sand, seats, ware };
}
