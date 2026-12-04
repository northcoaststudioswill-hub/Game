// Procedural underground world: three hand-composed biomes on a seeded noise substrate.
//  - The Wakening Hollow: amber-lit sediment cavern where the population awakens, with a seep pool.
//  - The Glasswood: cold cavern threaded with conductive lumen veins and crystal growths.
//  - The Marrow Deep: sealed fossil cavern ribbed with ancient bone, holding the source of the Signal.
// Shapes are composed analytically (ellipsoids, capsules, arcs) so caverns have recognisable
// silhouettes and landmarks, then perturbed with fbm noise so nothing looks primitive.
import { WORLD, MAT } from '../config.js';
import { Noise3 } from '../core/noise.js';
import { RNG } from '../core/rng.js';

const { VS, DMAX } = WORLD;

const sdEllipsoid = (px, py, pz, cx, cy, cz, rx, ry, rz) => {
  const x = (px - cx) / rx, y = (py - cy) / ry, z = (pz - cz) / rz;
  const k0 = Math.sqrt(x * x + y * y + z * z);
  const x1 = x / rx, y1 = y / ry, z1 = z / rz;
  const k1 = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1) || 1e-6;
  return k0 * (k0 - 1) / k1; // IQ's bound-improved ellipsoid distance
};
const sdE = (px, py, pz, s) => sdEllipsoid(px, py, pz, s.c[0], s.c[1], s.c[2], s.r[0], s.r[1], s.r[2]);
const sdCapsule = (px, py, pz, a, b, r) => {
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  let h = (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  const qx = pax - bax * h, qy = pay - bay * h, qz = paz - baz * h;
  return Math.sqrt(qx * qx + qy * qy + qz * qz) - r;
};
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

export const BIOMES = [
  { id: 'hollow', name: 'The Wakening Hollow', fog: 0x1a120c, tint: [1.0, 0.62, 0.3] },
  { id: 'glass', name: 'The Glasswood', fog: 0x08161c, tint: [0.3, 0.85, 1.0] },
  { id: 'marrow', name: 'The Marrow Deep', fog: 0x140a14, tint: [0.85, 0.35, 0.55] },
  { id: 'rock', name: 'Unmapped Rock', fog: 0x0c0c0e, tint: [0.6, 0.6, 0.6] },
];

export function makeLayout(seed) {
  const rng = new RNG(seed * 7 + 3);
  const j = (s) => rng.range(-s, s);
  const L = {
    hollow: { c: [46 + j(1.5), 15, 32 + j(1.5)], r: [13.5, 7.5, 11], floor: 10.2 },
    alcoveN: { c: [49, 13.5, 47.5], r: [5.5, 4.2, 4.2], floor: 11.2 },
    gallery: { c: [38, 21, 22], r: [6, 3, 4.5], floor: 19.5 },
    glass: { c: [79 + j(1.5), 18, 28 + j(2)], r: [11.5, 9, 10.5], floor: 11.5 },
    marrow: { c: [15 + j(1), 10, 34 + j(2)], r: [11.5, 7, 13], floor: 5.0 },
    sleeperChamber: { c: [11, 8.5, 30], r: [6.5, 5, 6.5] },
    pool: { c: [39.5 + j(1), 10.2, 38 + j(1)], r: 3.6 },
    glassPool: { c: [83, 11.5, 33], r: 2.6 },
  };
  L.heartmound = { x: L.hollow.c[0] + 2, z: L.hollow.c[2] - 2 };
  L.signal = { x: L.sleeperChamber.c[0], y: L.sleeperChamber.c[1] - 1, z: L.sleeperChamber.c[2] };
  // A natural fissure from the Hollow toward the Glasswood: visible but too narrow to pass.
  L.fissure = [[58, 12, 31], [63, 13, 30.5], [68.5, 13.5, 29.5]];
  // A winding worm-channel from the north alcove up to a high gallery: walkable, an early exploration reward.
  L.channel = [[49, 12, 50], [43, 13.5, 51], [36, 15.5, 47], [33, 17.5, 39], [34.5, 19.5, 30], [37, 20, 24]];
  // Fossil ribs arching over the Marrow Deep.
  L.ribs = [];
  for (let i = 0; i < 7; i++) {
    const z = L.marrow.c[2] - 9 + i * 3 + j(0.4);
    L.ribs.push({ z, x: L.marrow.c[0] + j(1.2) + 1, span: 8 + j(1.5), h: 6.5 + j(0.8), r: 0.62 + (i % 3) * 0.08 });
  }
  return L;
}

// Analytic open-space SDF (negative inside caves).
function caveSDF(px, py, pz, L, n) {
  const fl = (s, d) => Math.max(d, s.floor - py);
  let d = fl(L.hollow, sdE(px, py, pz, L.hollow));
  d = smin(d, fl(L.alcoveN, sdE(px, py, pz, L.alcoveN)), 3);
  d = smin(d, fl(L.gallery, sdE(px, py, pz, L.gallery)), 2);
  d = Math.min(d, fl(L.glass, sdE(px, py, pz, L.glass)));
  d = Math.min(d, fl(L.marrow, sdE(px, py, pz, L.marrow)));
  d = smin(d, sdE(px, py, pz, L.sleeperChamber), 3);
  // pools: bowls sunk into the floor
  d = Math.min(d, sdEllipsoid(px, py, pz, L.pool.c[0], L.pool.c[1] + 0.2, L.pool.c[2], L.pool.r, 1.3, L.pool.r));
  d = Math.min(d, sdEllipsoid(px, py, pz, L.glassPool.c[0], L.glassPool.c[1] + 0.2, L.glassPool.c[2], L.glassPool.r, 1.1, L.glassPool.r));
  // fissure (narrow) and channel (walkable); noise only evaluated near the paths
  let fd = 1e9;
  for (let i = 0; i < L.fissure.length - 1; i++) fd = Math.min(fd, sdCapsule(px, py, pz, L.fissure[i], L.fissure[i + 1], 0));
  if (fd < 3) d = Math.min(d, fd - (0.42 + 0.12 * n.noise(px * 0.6, py * 0.6, pz * 0.6)));
  let cdist = 1e9;
  for (let i = 0; i < L.channel.length - 1; i++) cdist = Math.min(cdist, sdCapsule(px, py, pz, L.channel[i], L.channel[i + 1], 0));
  if (cdist < 6) d = smin(d, cdist - (1.35 + 0.35 * n.noise(px * 0.25 + 9, py * 0.25, pz * 0.25)), 1.2);
  return d;
}

// Solid additions inside caves (ribs, pillars, the Sleeper). Returns [sdf, material] or null.
function solidsSDF(px, py, pz, L, n) {
  let best = 1e9, mat = MAT.STONE;
  for (const rb of L.ribs) {
    // arc in the x-y plane at fixed z: a half-ellipse from floor to floor
    const dz = pz - rb.z;
    if (Math.abs(dz) > 2) continue;
    const ax = (px - rb.x) / (rb.span * 0.5), ay = (py - L.marrow.floor) / rb.h;
    if (ay < -0.2) continue;
    const k = Math.hypot(ax, Math.max(ay, 0));
    const radial = Math.abs(k - 1) * Math.min(rb.span * 0.5, rb.h);
    const dd = Math.hypot(radial, dz) - rb.r * (1 + 0.15 * n.noise(px, py, pz));
    if (dd < best) { best = dd; mat = MAT.MARROW; }
  }
  // Glasswood pillars: tall crystalline columns joining floor and ceiling
  const pillars = [[74, 28], [83, 22], [86, 31], [76, 34]];
  for (const [x, z] of pillars) {
    const twist = 0.55 + 0.25 * Math.sin(py * 0.7 + x);
    const dd = Math.hypot(px - x, pz - z) - (twist + 0.5);
    if (dd < best) { best = dd; mat = MAT.LUMEN; }
  }
  // The Sleeper: a curled, segmented body half-buried in the chamber floor.
  const sc = L.sleeperChamber.c;
  const sx = px - sc[0], sy = py - (sc[1] - 4.2), sz = pz - sc[2];
  const ang = Math.atan2(sz, sx), rad = Math.hypot(sx, sz);
  const ringR = 3.2 + 0.35 * Math.sin(ang * 2);
  const seg = 0.25 * Math.abs(Math.sin(ang * 7));
  const body = Math.hypot(rad - ringR, sy) - (1.45 - seg);
  const head = Math.hypot(sx - 0.2, sy - 0.7, sz - 0.3) - 1.6;
  const sl = smin(body, head, 1.0);
  if (sl < best) { best = sl; mat = MAT.SLEEPER; }
  return [best, mat];
}

export function biomeAt(L, x, y, z) {
  const dh = Math.hypot((x - L.hollow.c[0]) / 20, (y - L.hollow.c[1]) / 14, (z - L.hollow.c[2]) / 20);
  const dg = Math.hypot((x - L.glass.c[0]) / 17, (y - L.glass.c[1]) / 14, (z - L.glass.c[2]) / 17);
  const dm = Math.hypot((x - L.marrow.c[0]) / 18, (y - L.marrow.c[1]) / 13, (z - L.marrow.c[2]) / 20);
  const m = Math.min(dh, dg, dm);
  if (m > 1.15) return 3;
  return m === dh ? 0 : m === dg ? 1 : 2;
}

// Generate densities into the field. Async so the loading screen can show progress.
export async function generateWorld(field, seed, onProgress = () => {}) {
  const n = new Noise3(seed), n2 = new Noise3(seed + 101), n3 = new Noise3(seed + 202);
  const L = makeLayout(seed);
  const { NX, NY, NZ } = field;
  const d = field.d, m = field.m;
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  for (let k = 0; k < NZ; k++) {
    const pz = k * VS;
    for (let j = 0; j < NY; j++) {
      const py = j * VS;
      for (let i = 0; i < NX; i++) {
        const px = i * VS;
        const id = i + NX * (j + NY * k);
        let cave = caveSDF(px, py, pz, L, n);
        let rock;
        if (cave > 5) rock = cave;
        else {
          // organic wall detail: large lumps + finer ridges, stronger on ceilings than floors
          const ceil = py > 12 ? 1 : 0.6;
          const disp = n.fbm(px * 0.13, py * 0.16, pz * 0.13, 3) * 1.6 * ceil + n2.noise(px * 0.5, py * 0.5, pz * 0.5) * 0.28;
          rock = cave + disp;
          // floors: keep flatter for traversal
          const [sd, smat] = solidsSDF(px, py, pz, L, n3);
          if (-sd > rock) { rock = -sd; m[id] = smat; d[id] = Math.max(-DMAX, Math.min(DMAX, rock / VS)); continue; }
        }
        // world shell
        const edge = Math.min(px, py, pz, WORLD.SX - px, WORLD.SY - py, WORLD.SZ - pz);
        if (edge < 1.5) rock = Math.max(rock, 1.5 - edge);
        d[id] = Math.max(-DMAX, Math.min(DMAX, rock / VS));
        m[id] = materialFor(px, py, pz, L, n2, n3, cave);
      }
    }
    if ((k & 7) === 7) { onProgress(k / NZ); await new Promise((r) => setTimeout(r, 0)); }
  }
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  field.genMs = t1 - t0;
  field.dirty.clear();
  for (let c = 0; c < WORLD.CZ; c++) for (let b = 0; b < WORLD.CY; b++) for (let a = 0; a < WORLD.CX; a++) field.dirty.add(a + ',' + b + ',' + c);
  field.touched.clear();
  return L;
}

function materialFor(px, py, pz, L, n2, n3, cave) {
  const b = biomeAt(L, px, py, pz);
  // memory crystals encrust the Sleeper's chamber
  const sc = L.sleeperChamber.c;
  const dsc = Math.hypot((px - sc[0]) / L.sleeperChamber.r[0], (py - sc[1]) / L.sleeperChamber.r[1], (pz - sc[2]) / L.sleeperChamber.r[2]);
  if (dsc > 0.95 && dsc < 1.45 && n3.noise(px * 0.4, py * 0.4, pz * 0.4) > 0.15) return MAT.MEMORY;
  if (b === 1) {
    const v = Math.abs(n2.noise(px * 0.18, py * 0.22, pz * 0.18));
    if (v < 0.075) return MAT.LUMEN;
    return MAT.STONE;
  }
  if (b === 2) {
    if (n3.fbm(px * 0.15, py * 0.2, pz * 0.15, 2) > 0.18) return MAT.MARROW;
    return py < 6 ? MAT.STONE : MAT.SEDIMENT;
  }
  if (b === 0) {
    // fossil seams in the west wall hint at what lies beyond
    if (px < 36 && Math.abs(n3.noise(px * 0.2, py * 0.35, pz * 0.2)) < 0.09) return MAT.MARROW;
    // lumen traces near the fissure
    if (Math.hypot(px - 60, py - 13, pz - 30) < 6 && Math.abs(n2.noise(px * 0.3, py * 0.3, pz * 0.3)) < 0.08) return MAT.LUMEN;
    // lantern mat carpets the low, damp floor of the hollow
    if (cave > -0.2 && cave < 1.6 && py < L.hollow.floor + 1.2 && n2.noise(px * 0.2, 0, pz * 0.2) > -0.05) return MAT.FUNGUS;
    const band = Math.sin(py * 0.9 + n2.noise(px * 0.1, py * 0.1, pz * 0.1) * 3);
    return band > -0.35 ? MAT.SEDIMENT : MAT.STONE;
  }
  return n2.noise(px * 0.08, py * 0.15, pz * 0.08) > 0.2 ? MAT.SEDIMENT : MAT.STONE;
}

// Find a floor point near (x, z) at or below y. Used to place entities after generation.
export function findFloor(field, x, y, z, maxDown = 12) {
  for (let yy = y; yy > y - maxDown; yy -= 0.25) {
    if (field.sample(x, yy, z) > 0 && field.sample(x, yy + 0.25, z) <= 0) {
      const g = field.groundBelow(x, yy + 0.5, z, 1.0);
      return isNaN(g) ? yy : g;
    }
  }
  return NaN;
}
