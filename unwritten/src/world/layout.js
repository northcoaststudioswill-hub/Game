// The First Stratum — site plan and ground.
// One analytic height function describes the whole area; the terrain mesh and
// the collision ground both sample it. +X east, -Z north (the way you face on waking).

import { fbm2, noise2, smoothstep, lerp, clamp, clamp01, keyed } from '../core/math.js';

export const WATER_Y = 0.62;

export const SITE = {
  chamber: { x: 0, z: 52, floor: 4.0, rIn: 5.2, rOut: 6.9 },
  passage: { z0: 33.2, z1: 46.75, half: 2.6 },
  plaza: { x: 0, z: 27, r: 6.5, y: 4.0 },
  stairs: { x: 0, zTop: 20.5, zBot: 12.5, yTop: 4.0, yBot: 1.8, half: 2.2, steps: 14 },
  bridge: { ax: 4.5, az: -4.2, bx: 5.6, bz: -13.8, y: 1.32, rise: 0.8, half: 1.25 },
  dais: { x: 6, z: -21.5, y: 2.3 },
  ruins: { x: 26, z: -24, y: 3.4 },
  totem: { x: -14, z: -2, y: 1.5 },
  overlook: { x: 1, z: -53, y: 4.8 },
  monument: { x: 24, z: -640 },
  arch: { x: -1.5, z: -39 },
  pool: { x: 22.2, z: 8.3, r: 2.3, bank: [21.4, 12.2] },              // Liri's stones: the east pool, where the stream ends
  // the Chimneys: a run of wind-cut pillars climbing west from the northern path to Hiv's Seat.
  // [x, z, radius, rise above the one before (the first: above the ground)]
  // the Ouren's own track between the Hollow and the Clay Shelf: across the basin and up the slope east of the plaza
  track: [[-4.5, 8.4], [-1.5, 9.8], [3.4, 11.2], [5.5, 14.5], [7.6, 18.5], [8.4, 22.5], [8.8, 25.2]],
  chimneys: [[-9.6, -46.4, 1.3, 1.5], [-12.3, -45.3, 1.1, 1.6], [-14.5, -47.3, 1.0, 1.7], [-17.2, -46.4, 1.05, 0.0], [-19.4, -48.1, 1.0, 1.8], [-21.9, -46.3, 1.55, 1.6]],
};

// stream spine: [x, z, half width]
export const STREAM = [[-27, -19, 4.6], [-20, -17, 2.3], [-12, -14, 2.5], [-4, -10.5, 4.4], [5, -9, 2.3], [12, -4, 2.7], [16, 3, 2.9], [22, 7.5, 5.0]];

export const PATHS = [
  [[0, 12.5], [-1, 9], [-4, 5], [-4.5, 0.5], [0, -3], [4.5, -4.2]],
  [[5.6, -13.8], [6, -18]],
  [[5.5, -25], [3, -31], [-1.5, -39], [0, -47], [1, -53]],
  [[9.5, -22], [14, -24.5], [19, -23]],
  [[-4.4, 2], [-9, 0.5], [-12, -1.2]],
  [[3.2, 28.6], [7.2, 29.6], [10.4, 30.2]], [[11.8, 31.4], [13.8, 32.9]], [[12.2, 29.2], [12.6, 26.8]],   // the Clay Shelf
];
PATHS.push(SITE.track);

function segDist(x, z, a, b, out) {
  const ex = b[0] - a[0], ez = b[1] - a[1];
  const t = clamp01(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez));
  out.t = t;
  return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
}
const _o = { t: 0 };

/** Distance to the stream minus nothing; also returns the local half width in out.w. */
export function streamDist(x, z, out) {
  let best = 1e9, w = 3;
  for (let i = 0; i < STREAM.length - 1; i++) {
    const d = segDist(x, z, STREAM[i], STREAM[i + 1], _o);
    const wi = lerp(STREAM[i][2], STREAM[i + 1][2], _o.t);
    if (d - wi < best - w) { best = d; w = wi; }
  }
  if (out) out.w = w;
  return best;
}

export function pathDist(x, z) {
  let best = 1e9;
  for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) { const d = segDist(x, z, p[i], p[i + 1], _o); if (d < best) best = d; }
  return best;
}
export const pathMask = (x, z) => 1 - smoothstep(0.55, 2.1, pathDist(x, z) + (noise2(x * 0.9, z * 0.9) - 0.5) * 0.7);

// half width of the walkable valley by z (cliffs rise beyond it)
const WIDTH = [[-72, 30], [-52, 36], [-30, 41], [-10, 42], [10, 37], [21, 27], [28, 15.5], [38, 12.5], [50, 13], [59, 11], [66, 7]];

export const stairY = (z) => { const s = SITE.stairs; return lerp(s.yBot, s.yTop, clamp01((z - s.zBot) / (s.zTop - s.zBot))); };

const flat = (h, x, z, cx, cz, r, blend, y) => lerp(h, y, 1 - smoothstep(r, r + blend, Math.hypot(x - cx, z - cz)));
const _s = { w: 0 };

export function terrainHeight(x, z) {
  const n1 = fbm2(x * 0.035 + 11, z * 0.035 - 4, 4), n2 = fbm2(x * 0.11 - 7, z * 0.11 + 2, 3);
  let h = 1.55 + (n1 - 0.5) * 1.5 + (n2 - 0.5) * 0.34;
  h += smoothstep(-13, -44, z) * 3.3;
  // southern terrace the chamber stands on
  const edge = 22.6 + 2.0 * Math.sin(x * 0.13 + 0.6) + (n2 - 0.5) * 3;
  h = lerp(h, 3.86 + (n2 - 0.5) * 0.26, smoothstep(edge - 2.4, edge + 2.0, z));

  // valley walls
  const W = keyed(WIDTH, z), nW = fbm2(x * 0.05 + 3, z * 0.05 + 9, 3);
  const dEdge = Math.abs(x - 2) - W + (nW - 0.5) * 8;
  let wall = smoothstep(0, 10, dEdge);
  wall = Math.max(wall, smoothstep(60, 68, z + (nW - 0.5) * 5));
  h += wall * (15 + 12 * n1) + smoothstep(0, 40, dEdge) * 6;
  // the land ends in the north: a cliff above the lowlands
  h -= smoothstep(-57.5, -67, z + (n2 - 0.5) * 3) * 50;

  // bedding terraces: fine everywhere, bold on the walls
  const pd = pathDist(x, z), onPath = 1 - smoothstep(0.6, 2.4, pd);
  {
    const s = 0.42, w = h + (nW - 0.5) * 0.9, f = w / s, i = Math.floor(f);
    h += ((i + smoothstep(0.28, 0.72, f - i)) * s - w) * 0.8 * (1 - onPath) * (1 - wall);
    const S = 2.6, f2 = (h + nW * 3) / S, i2 = Math.floor(f2);
    h += ((i2 + smoothstep(0.2, 0.8, f2 - i2)) * S - (h + nW * 3)) * 0.7 * wall;
  }

  // stream and ponds
  const sd = streamDist(x, z, _s), bank = smoothstep(_s.w * 0.55, _s.w + 2.6, sd + (n2 - 0.5) * 1.2);
  if (bank < 1) h = lerp(WATER_Y - 0.40 + n2 * 0.14, Math.min(h, 2.4), bank) + (h - Math.min(h, 2.4)) * bank;

  // built ground
  const c = SITE.chamber;
  {                                               // platform under chamber, passage and plaza
    const tz = clamp(z, 30, c.z), d = Math.hypot(x, z - tz);
    h = lerp(h, 3.8, 1 - smoothstep(8, 11.5, d));
  }
  const st = SITE.stairs;
  if (Math.abs(x) < 4.2 && z > st.zBot - 1 && z < st.zTop + 1) {
    const k = 1 - smoothstep(3.0, 4.2, Math.abs(x));
    h = lerp(h, Math.min(h, stairY(z) - 0.4), k);
  }
  h = flat(h, x, z, 0, st.zBot - 1.6, 2.4, 3, st.yBot - 0.02);
  const b = SITE.bridge;
  h = flat(h, x, z, b.ax, b.az + 0.6, 1.5, 1.8, b.y - 0.06);
  h = flat(h, x, z, b.bx, b.bz - 0.6, 1.5, 1.8, b.y - 0.06);
  h = flat(h, x, z, SITE.dais.x, SITE.dais.z, 4.4, 3.5, SITE.dais.y);
  h = flat(h, x, z, SITE.ruins.x, SITE.ruins.z, 10, 6, SITE.ruins.y);
  h = flat(h, x, z, SITE.totem.x, SITE.totem.z, 2.6, 3, SITE.totem.y);
  h = flat(h, x, z, SITE.overlook.x, SITE.overlook.z, 4.5, 5, SITE.overlook.y);
  // Hann's clay pit on the Shelf: a dished hole down through the first layer
  { const d = Math.hypot((x - 9.2) / 1.15, (z - 26.3) / 0.95); if (d < 1.6) h -= 0.42 * (1 - smoothstep(0.35, 1.25, d)) + 0.03 * (n2 - 0.5); }
  return h;
}

/** Soft limit of the playable area (invisible; the cliffs do the visible work). */
export function clampToBounds(pos, r) {
  if (pos.z < -57.2) pos.z = -57.2;
  if (pos.z > 64) pos.z = 64;
  const W = keyed(WIDTH, pos.z) + 9;
  if (pos.x > 2 + W) pos.x = 2 + W; else if (pos.x < 2 - W) pos.x = 2 - W;
}
