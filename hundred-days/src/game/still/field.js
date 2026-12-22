/**
 * Where the Stillness is. One map says, for every spot of the city, how far in the edge has to have come before
 * that spot is still; one curve says how far in the edge is for a given reserve. The shaders read the same map
 * (glsl.js), so what is drawn and what the game believes never disagree.
 *
 * "How far in" is metres from the Heartwell, bent: the west is held off by the tide under it, so the quarter over
 * the canal lasts nearly as long as the plaza; the shut north goes first; doors with people behind them (home, the
 * tavern, the Mender) a little after their neighbours.
 */
const N = 256, SPAN = 300; // texels, metres
/** Reserve to metres. From docs/OVERHAUL.md: the horizon, the far city, the street ends, the far quays, the streets, the plaza. */
const CURVE = [[1, 106], [0.9, 95], [0.7, 71], [0.55, 55], [0.45, 46], [0.3, 39], [0.2, 29], [0.12, 21], [0.08, 18.6], [0.05, 17.4], [0.03, 16.4], [0.012, 14.4], [0.0075, 13], [0.003, 10], [0.001, 7.8], [0.0002, 6.3], [0, 3]];
/** Over the canal: metres west of the Heartwell, and what they count as. */
const WEST = [[0, 0], [18, 17.6], [57, 19.4], [70, 23], [80, 28], [92, 35], [106, 41], [150, 108], [400, 600]];
/** Kept a while longer: x, z, reach, as good as. */
const KEPT = [];

const line = (pts, x, k = 0, v = 1) => { const up = pts[pts.length - 1][k] > pts[0][k]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (up ? x <= b[k] : x >= b[k]) return a[v] + (b[v] - a[v]) * ((x - a[k]) / (b[k] - a[k] || 1)); } return pts[pts.length - 1][v]; };
/** How far in the edge has come, in metres, for a reserve of 0..1. */
export const edge = (R) => line(CURVE, Math.max(0, Math.min(1, R)));
/** The reserve at which the edge gets to `m`. */
export const reserveAt = (m) => (m >= CURVE[0][1] ? 1 : m <= 3 ? 0 : line(CURVE, m, 1, 0));

const hash = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };

function exact(x, z) {
  const r = Math.hypot(x, z), out = Math.min(1, Math.max(0, (r - 12) / 14));
  let m = r;
  if (x < 0) { // the corridor over the canal
    const w = Math.max(0, 1 - Math.max(0, Math.abs(z) - 25) / 22) * Math.min(1, -x / (Math.abs(z) * 0.55 + 6)), k = w * w * (3 - 2 * w), a = line(WEST, -x) + Math.max(0, Math.abs(z) - 7) * (-x > 40 ? 0.12 : 1);
    m += (Math.min(a, 200) - m) * k;
  } else m += 0;
  const north = Math.max(0, -z / (r + 1e-3)), south = Math.max(0, z / (r + 1e-3));
  m += out * (5 * north ** 3 - 3 * south ** 3);
  m += (noise(x * 0.055 + 9, z * 0.055 + 4) - 0.5) * 9 * out * Math.min(1, r / 60) + (noise(x * 0.17, z * 0.17) - 0.5) * (1 + 2.6 * out);
  for (const [kx, kz, reach, as] of KEPT) { const d = Math.hypot(x - kx, z - kz); if (d < reach) { const t = 1 - d / reach, k = Math.min(1, t * 2.2); m += (Math.min(m, as + d * 0.25) - m) * k; } }
  return m;
}

export class Field {
  /** doors: those that hold out a little longer. */
  constructor(doors = []) {
    KEPT.length = 0; for (const d of doors) KEPT.push([d.x, d.z, 7.5, d.as]);
    this.data = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) this.data[j * N + i] = exact(((i + 0.5) / N - 0.5) * SPAN, ((j + 0.5) / N - 0.5) * SPAN);
    this.n = N; this.span = SPAN;
  }
  /** What the edge must come in to, for this spot to be still. Read off the map just as the graphics card does. */
  metres(x, z) {
    let a = (x / SPAN + 0.5) * N - 0.5, b = (z / SPAN + 0.5) * N - 0.5; a = Math.max(0, Math.min(N - 1.001, a)); b = Math.max(0, Math.min(N - 1.001, b));
    const i = a | 0, j = b | 0, s = a - i, t = b - j, k = j * N + i, D = this.data;
    return (D[k] * (1 - s) + D[k + 1] * s) * (1 - t) + (D[k + N] * (1 - s) + D[k + N + 1] * s) * t;
  }
}
