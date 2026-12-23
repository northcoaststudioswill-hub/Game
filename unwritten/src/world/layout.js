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
  // the way out: where the Long Voice once ran on past the east pool, through the valley wall (the Low Gate),
  // and down Kolu's Way beyond it to the top of the Makers' stair toward Ahn-Meru (see WAY below)
  gate: { x: 44.2, z: -0.9 },
  waydown: { x: 118.6, z: 4.6 },
  brokenRow: { x: 95, z: -7.5, yaw: 0.32 },
  // Kolu's song-stones: small fired markers Kolu set along the road, one each spring. [x, z, yaw]
  ahnMeru: { x: 300, z: 36 },         // Brann's lower hollow, far down in the low country east of the stair
  kolu: [[61.5, 3.4, 2.4], [86.5, 4.6, 1.7], [108.2, 7.4, 1.4]],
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

// The Way: the dry bed of the Long Voice east of the pool, the cleft it cut through the valley wall, and the
// shelved land beyond, stepping down toward Ahn-Meru. [x, z, half width of the floor, floor height]
export const WAY = [
  [26.5, 5.2, 2.0, 1.55], [35, 1.2, 2.4, 1.6], [44, -0.9, 2.5, 1.5], [50, -1.4, 2.2, 1.15], [57, 0.2, 2.5, 0.6],
  [64, 1.8, 3.6, -0.1], [72, 1.5, 7, -0.9], [82, -1.2, 10, -2.0], [93, -2.5, 11.5, -3.2], [103, 0.5, 10, -4.4],
  [111, 3.2, 7, -5.4], [118.6, 4.6, 4.8, -6.0],
];
export const WAY_END = 121.4;                        // the lip: past it the land falls away to the low country
PATHS.push(WAY.map(([x, z]) => [x, z]));

/** Nearest point of the Way: returns the distance; out gets hw (floor half width), y (floor height), s (along, 0-1), x, z. */
export function wayDist(x, z, out) {
  let best = 1e9, bi = 0, bt = 0;
  const C = _near(_wayG, x, z);
  for (let n = 0; n < C.length; n++) {
    const i = C[n], d = segDist(x, z, WAY[i], WAY[i + 1], _o);
    if (d < best) { best = d; bi = i; bt = _o.t; }
  }
  if (out) {
    const a = WAY[bi], b = WAY[bi + 1];
    out.hw = lerp(a[2], b[2], bt); out.y = lerp(a[3], b[3], bt); out.s = (bi + bt) / (WAY.length - 1);
    out.x = lerp(a[0], b[0], bt); out.z = lerp(a[1], b[1], bt);
  }
  return best;
}
const _w = { hw: 0, y: 0, s: 0, x: 0, z: 0 };

function segDist(x, z, a, b, out) {
  const ex = b[0] - a[0], ez = b[1] - a[1];
  const t = clamp01(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez));
  out.t = t;
  return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
}
const _o = { t: 0 };

// The nearest-segment searches above run for every height looked up (the terrain, the collision ground, every
// small life's feet), so each line set gets a lazily filled 4 m grid: a cell keeps only the segments that could
// be nearest to some point in it (a segment's distance from the cell centre, less the half diagonal, no more than
// the best distance from the centre plus the half diagonal), in their original order. The answer is exactly the
// one the full scan gives, ties included. Far outside the lines (60 m) it scans them all.
function _grid(segs, wlo, whi) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const [a, b] of segs) { x0 = Math.min(x0, a[0], b[0]); x1 = Math.max(x1, a[0], b[0]); z0 = Math.min(z0, a[1], b[1]); z1 = Math.max(z1, a[1], b[1]); }
  return { segs, wlo, whi, x0: x0 - 60, x1: x1 + 60, z0: z0 - 60, z1: z1 + 60, all: segs.map((s, i) => i), cells: new Map() };
}
const _GC = 4, _GH = _GC * Math.SQRT1_2, _go = { t: 0 };
function _near(G, x, z) {
  if (x < G.x0 || x > G.x1 || z < G.z0 || z > G.z1) return G.all;
  const ix = Math.floor(x / _GC), iz = Math.floor(z / _GC), k = (ix + 4096) * 8192 + iz + 4096;
  let c = G.cells.get(k);
  if (!c) {
    const cx = (ix + 0.5) * _GC, cz = (iz + 0.5) * _GC, n = G.segs.length, lo = new Float64Array(n);
    let U = 1e9;
    for (let i = 0; i < n; i++) { const d = segDist(cx, cz, G.segs[i][0], G.segs[i][1], _go); lo[i] = d - _GH - G.whi[i]; U = Math.min(U, d + _GH - G.wlo[i]); }
    c = []; for (let i = 0; i < n; i++) if (lo[i] <= U + 1e-9) c.push(i);
    G.cells.set(k, c);
  }
  return c;
}
const _segsOf = (line) => line.slice(0, -1).map((a, i) => [a, line[i + 1]]);
const _wayG = _grid(_segsOf(WAY), WAY.slice(0, -1).map(() => 0), WAY.slice(0, -1).map(() => 0));
const _streamG = _grid(_segsOf(STREAM), STREAM.slice(0, -1).map((a, i) => Math.min(a[2], STREAM[i + 1][2])), STREAM.slice(0, -1).map((a, i) => Math.max(a[2], STREAM[i + 1][2])));
const _pathSegs = PATHS.flatMap(_segsOf), _pathG = _grid(_pathSegs, _pathSegs.map(() => 0), _pathSegs.map(() => 0));

/** Distance to the stream minus nothing; also returns the local half width in out.w. */
export function streamDist(x, z, out) {
  let best = 1e9, w = 3;
  const C = _near(_streamG, x, z);
  for (let n = 0; n < C.length; n++) {
    const i = C[n], d = segDist(x, z, STREAM[i], STREAM[i + 1], _o);
    const wi = lerp(STREAM[i][2], STREAM[i + 1][2], _o.t);
    if (d - wi < best - w) { best = d; w = wi; }
  }
  if (out) out.w = w;
  return best;
}

export function pathDist(x, z) {
  let best = 1e9;
  const C = _near(_pathG, x, z);
  for (let n = 0; n < C.length; n++) { const q = _pathSegs[C[n]], d = segDist(x, z, q[0], q[1], _o); if (d < best) best = d; }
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

  // the Way: the old bed, the cleft and the shelves beyond, then the lip where the land falls away
  if (x > 22) {
    const d = wayDist(x, z, _w);
    const blend = lerp(2.4, 7.5, smoothstep(0.3, 0.6, _w.s));             // sheer in the cleft, opening out beyond
    const k = 1 - smoothstep(_w.hw, _w.hw + blend, d + (nW - 0.5) * 1.4);
    if (k > 0) {
      let bed = _w.y + (n2 - 0.5) * 0.18;
      // beyond the cleft the land steps down in shelves, each a ledge's height; the trodden path ramps between them
      const sh = smoothstep(0.42, 0.52, _w.s) * (1 - onPath);
      if (sh > 0) { const S = 0.85, f = (bed + nW * 0.7) / S, i = Math.floor(f); bed += ((i + smoothstep(0.3, 0.7, f - i)) * S - (bed + nW * 0.7)) * sh; }
      // a low bank either side of the old bed, so the channel reads
      bed += smoothstep(_w.hw * 0.45, _w.hw, d) * 0.3 * (1 - smoothstep(0.3, 0.45, _w.s));
      h = lerp(h, bed, k);
    }
    if (x > 116) h -= smoothstep(WAY_END + 0.2, WAY_END + 9, x + (n2 - 0.5) * 3) * 64;
  }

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

/** Past the lip: the Descent's own bounds (descent/level/ground.js clampLevel, set by descent/level.js) keep him
 *  on the Makers' stair and the walked ways at its foot. Without them the First Stratum ends at the top step. */
let _east = null;
export function setEastBounds(fn) { _east = fn; }
/** The east bounds as they stand (each level down the valley chains its own onto the ones before it). */
export const getEastBounds = () => _east;

/** Where a fall is caught (main.js puts him back on the last safe ground): below the valley floor, or, past the
 *  lip, well below the low country; and east of Ahn-Meru, below the Clay Pits' floor (pits/plan.js FLOOR). */
export const fallY = (x) => (x > 472 ? -125 : x > 356 ? -100 : x > WAY_END - 2 ? -76 : -18);

/** Soft limit of the playable area (invisible; the cliffs do the visible work). */
const _c = { hw: 0, y: 0, s: 0, x: 0, z: 0 };
export function clampToBounds(pos, r) {
  if (_east && pos.x > WAY_END) { _east(pos, r); if (pos.x > WAY_END) return; }
  if (pos.z < -57.2) pos.z = -57.2;
  if (pos.z > 64) pos.z = 64;
  const W = keyed(WIDTH, pos.z) + 9;
  if (pos.x > 24) {
    // east: once out through the Low Gate, keep to the Way (the walls do the visible work), and stop at the lip
    const d = wayDist(pos.x, pos.z, _c), lim = _c.hw + 3;
    if (pos.x > 2 + W || d < lim) {
      if (pos.x > 2 + W && d > lim) { const k = lim / d; pos.x = _c.x + (pos.x - _c.x) * k; pos.z = _c.z + (pos.z - _c.z) * k; }
      if (pos.x > WAY_END && !_east) pos.x = WAY_END;
      return;
    }
  }
  if (pos.x > 2 + W) pos.x = 2 + W; else if (pos.x < 2 - W) pos.x = 2 - W;
}
