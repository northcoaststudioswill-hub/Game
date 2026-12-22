/**
 * The Low Water as the game walks on it: where the ground is and how high.
 *
 * Unlike the plaza it is not flat. It falls from the bridge (level with the city) to the quays, and climbs to
 * Wash Lane. Every spot has one height, so a place is still just x and z: `floor(x, z)` says how high, and
 * whoever stands there is lifted to it (Body.sync). Stairs are slopes to walk on; the treads are only drawn.
 *
 * It is laid out here in (u, z): u metres west of the Heartwell (u = -x), z south. PADS are the floors; from them
 * two grids are made once: how far each spot is from the nearest edge (walls, drops and water alike, which is
 * all that collision needs), and the height of the ground there (for the camera, wherever it may go).
 *
 * For climbing: `District.floor(x, z)`, `inWalkable`, `resolve`, `los` and `path` are the calls to rely on; floors have one
 * height per spot, so anything above them (roofs, ledges) is not in the grids. What could be climbed is listed, in world
 * coordinates, in Quarter.climbs (written by town.js): { kind: 'ladder'|'pipe'|'rope'|'roof'|'ledge', x, z, yaw (the
 * way the wall looks), y0, y1, w? }. House roofs are in Quarter.solids (h is the ridge).
 */
export const LOW = -2.6, HIGH = 2.2, CANAL = -1.2;
export const U0 = 44, U1 = 106, Z0 = -22, Z1 = 24;
const Q = 0.125, NU = Math.round((U1 - U0) / Q), NZ = Math.round((Z1 - Z0) / Q);

/** [u0, u1, z0, z1, height, slope]: slope [axis, height at the far end]. */
export const PADS = [
  [40, 46.4, -2.8, 2.8, 0],
  [45.6, 56.2, -1.62, 1.62, 'arch'],
  [55.6, 64, -8.5, 9.3, 0], // Bridge Foot
  [64, 70, 4.95, 9.3, 0], // the lockside
  [56.2, 57.9, 9.2, 14.4, 0], // over the upper gates
  [55.6, 70.01, 14.3, 19, 0], // the far lockside
  [70, 77, 16.5, 19.6, 0, ['u', LOW]], // the lock stair
  [77, 86.01, 16.3, 20.2, LOW], [86, 92.5, -8.2, 20.2, LOW], // south quay, west quay
  [71.49, 86.01, -8.2, 0.9, LOW], [70.1, 71.5, -4.4, 0.9, LOW], // Fish Quay
  [64, 71.5, -8.2, -4.7, 0, ['u', LOW]], // the Long Stair
  [57.5, 61.5, -14, -8.5, HIGH, ['z', 0]], [57.5, 63, -17.4, -14, HIGH], // Washers' Stair
  [62.9, 98, -16, -10, HIGH], // Wash Lane
  [93.5, 97.5, -10.1, -9.2, HIGH], [93.5, 97.5, -9.2, -3.2, HIGH, ['z', -0.1]], [93.5, 97.5, -3.2, -1.8, -0.1], [93.5, 97.5, -1.8, 4.2, -0.1, ['z', LOW]], // the Fish Steps
  [92.4, 102, 4.2, 14.2, LOW], // the foundry yard
];
/** Open water: [u0, u1, z0, z1, which]. */
export const WATER = [[47.3, 55.6, -40, 40, 'canal'], [55.6, 57.4, 9.9, 13.7, 'canal'], [57.4, 69.6, 9.9, 13.7, 'lock'], [69.6, 86, 0.9, 16.2, 'basin']];

const padAt = (p, u, z) => { const [u0, u1, z0, z1, h, s] = p; if (h === 'arch') { const t = (u - 50.9) / 5.3; return 0.32 * Math.max(0, 1 - t * t); } if (!s) return h; const t = s[0] === 'u' ? (u - u0) / (u1 - u0) : (z - z0) / (z1 - z0); return h + (s[1] - h) * Math.min(1, Math.max(0, t)); };

/** Squared distance to the nearest marked cell, along one line (Felzenszwalb and Huttenlocher). */
function edt(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && k-- > 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function distance(mark) {
  const N = Math.max(NU, NZ), f = new Float64Array(N), d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1), out = new Float32Array(NU * NZ);
  for (let i = 0; i < out.length; i++) out[i] = mark[i] ? 0 : 1e9;
  for (let i = 0; i < NU; i++) { for (let j = 0; j < NZ; j++) f[j] = out[j * NU + i]; edt(f, NZ, d, v, z); for (let j = 0; j < NZ; j++) out[j * NU + i] = d[j]; }
  for (let j = 0; j < NZ; j++) { for (let i = 0; i < NU; i++) f[i] = out[j * NU + i]; edt(f, NU, d, v, z); for (let i = 0; i < NU; i++) out[j * NU + i] = Math.sqrt(d[i]) * Q; }
  return out;
}

export class Plan {
  /** walls: [u0, u1, z0, z1] standing on the floors (piers, parapets, stalls' backs). */
  constructor(walls = []) {
    const n = NU * NZ, h = (this.h = new Float32Array(n)), on = new Uint8Array(n), q = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NU; i++) {
      const u = U0 + (i + 0.5) * Q, z = Z0 + (j + 0.5) * Q, k = j * NU + i, p = PADS.find((r) => u >= r[0] && u < r[1] && z >= r[2] && z < r[3]);
      if (p) { h[k] = padAt(p, u, z); on[k] = 1; q.push(k); }
    }
    // the ground beyond the floors is as high as the nearest of them
    const seen = Uint8Array.from(on); for (let a = 0; a < q.length; a++) { const k = q[a], i = k % NU, j = (k / NU) | 0; for (const [x, y] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (x >= 0 && y >= 0 && x < NU && y < NZ && !seen[y * NU + x]) { const m = y * NU + x; seen[m] = 1; h[m] = h[k]; q.push(m); } }
    // a drop is as good as a wall
    const open = Uint8Array.from(on);
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NU - 1; i++) { const k = j * NU + i; if (on[k]) for (const m of [k + 1, k - 1, k + NU, k - NU]) if (on[m] && Math.abs(h[m] - h[k]) > 0.3) { open[k] = 0; break; } }
    for (const [u0, u1, z0, z1] of walls) for (let j = Math.max(0, Math.round((z0 - Z0) / Q)); j < Math.min(NZ, Math.round((z1 - Z0) / Q)); j++) for (let i = Math.max(0, Math.round((u0 - U0) / Q)); i < Math.min(NU, Math.round((u1 - U0) / Q)); i++) open[j * NU + i] = 0;
    const shut = open.map((x) => 1 - x), a = distance(shut), b = distance(open);
    this.d = a; for (let i = 0; i < n; i++) this.d[i] = a[i] > 0 ? a[i] - Q / 2 : Q / 2 - b[i];
    // what the camera must stay above
    this.top = Float32Array.from(h); for (const [u0, u1, z0, z1, w] of WATER) for (let j = 0; j < NZ; j++) for (let i = 0; i < NU; i++) { const u = U0 + (i + 0.5) * Q, z = Z0 + (j + 0.5) * Q, k = j * NU + i; if (!on[k] && u >= u0 && u < u1 && z >= z0 && z < z1) this.top[k] = w === 'canal' ? CANAL : LOW - 0.8; }
  }
  _at(g, x, z) {
    let a = (-x - U0) / Q - 0.5, b = (z - Z0) / Q - 0.5; a = a < 0 ? 0 : a > NU - 1.001 ? NU - 1.001 : a; b = b < 0 ? 0 : b > NZ - 1.001 ? NZ - 1.001 : b;
    const i = a | 0, j = b | 0, s = a - i, t = b - j, k = j * NU + i;
    return (g[k] * (1 - s) + g[k + 1] * s) * (1 - t) + (g[k + NU] * (1 - s) + g[k + NU + 1] * s) * t;
  }
  floor(x, z) { return this._at(this.h, x, z); }
  over(x, z) { return this._at(this.top, x, z); }
  /** Metres to the nearest edge; negative off the floor. */
  room(x, z) { return this._at(this.d, x, z); }
  /** Push v in until it has `pad` metres round it. */
  push(v, pad) {
    for (let n = 0; n < 6; n++) {
      const d = this.room(v.x, v.z); if (d >= pad) return;
      const e = 0.13; let gx = this.room(v.x + e, v.z) - this.room(v.x - e, v.z), gz = this.room(v.x, v.z + e) - this.room(v.x, v.z - e); const l = Math.hypot(gx, gz); if (l < 1e-6) { gx = v.x < -70 ? 1 : -1; gz = 0; } else { gx /= l; gz /= l; }
      v.x += gx * (pad - d + 0.002); v.z += gz * (pad - d + 0.002);
    }
  }
}

/** What people call the part they are standing in. */
export function lowPlace(p) { const u = -p.x, z = p.z; return u < 56 ? 'the west bridge' : z < -9 ? (u > 91 ? 'the chapel' : u < 63 ? 'the Washers’ Stair' : 'Wash Lane') : u < 71 && z > 4 ? 'the lock' : u < 71 ? 'the bridge foot' : u > 92 ? 'the foundry' : z > 15 ? 'the engine house' : 'the Fish Quay'; }
