// Three small tiles the Low Country's ground and rock are given their near detail from (mat.js): worked out here, a few
// rows at a time while the land is being laid (land.js), never loaded. Until they are done they are flat and do nothing.
//
//   grit   a scatter of stones: slope (rg), each stone's own shade (b), how high it stands (a: the shader lets sand lie
//          up to a height, and only what stands over it shows, so few stones or many come out of the one tile)
//   pan    dried clay split in plates, the plates split again: slope (rg), the cracks (b), and a grain of sand (a)
//   rock   a weathered face, u along it and v up: slope (rg), its cracks and pits (b), its patches (a)

import * as THREE from 'three';
import { makeRng } from '../../core/math.js';

const N = 256;
function tile(aniso) {
  const d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 128; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = aniso; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/** Tiling value noise, n cells across. */
function vn(r, n) {
  const g = Float32Array.from({ length: n * n }, () => r());
  return (x, y) => { const X = (x % 1 + 1) % 1 * n, Y = (y % 1 + 1) % 1 * n, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i % n, b = (i + 1) % n, c = (j % n) * n, d = ((j + 1) % n) * n; return (g[c + a] * (1 - u) + g[c + b] * u) * (1 - v) + (g[d + a] * (1 - u) + g[d + b] * u) * v; };
}
/** The distance from (x, y) to the nearest crack between tiling cells, n across; and which cell. */
function cells(r, n, jit) {
  const P = Float32Array.from({ length: n * n * 2 }, () => 0.5 + (r() - 0.5) * jit), o = { d: 0, id: 0 };
  return (x, y) => {
    const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y); let b1 = 9, bx = 0, by = 0, id = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const c = ((j + q + n) % n) * n + (i + p + n) % n, dx = i + p + P[c * 2] - X, dy = j + q + P[c * 2 + 1] - Y, d = dx * dx + dy * dy; if (d < b1) { b1 = d; bx = dx; by = dy; id = c; } }
    let e = 9; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const c = ((j + q + 2 * n) % n) * n + (i + p + 2 * n) % n; if (c === id) continue; const dx = i + p + P[c * 2] - X, dy = j + q + P[c * 2 + 1] - Y, ex = dx - bx, ey = dy - by, l = Math.hypot(ex, ey); if (l < 1e-4) continue; const d = ((dx + bx) * ex + (dy + by) * ey) / (2 * l); if (d < e) e = d; }
    o.d = e / n; o.id = id; return o;
  };
}
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Writes a height field's slopes in r and g (128: level); k: how steep a whole step is. */
function* slopes(H, d, k) {
  for (let y = 0; y < N; y++) { const u = ((y + N - 1) % N) * N, v = ((y + 1) % N) * N, c = y * N; for (let x = 0; x < N; x++) { const o = (c + x) * 4, sx = (H[c + (x + 1) % N] - H[c + (x + N - 1) % N]) * k, sy = (H[v + x] - H[u + x]) * k; d[o] = Math.max(0, Math.min(255, 128 + sx * 127)); d[o + 1] = Math.max(0, Math.min(255, 128 + sy * 127)); } if (y % 32 === 31) yield; }
}
export const TILES = {};
export function tiles() { if (!TILES.grit) { TILES.grit = tile(4); TILES.pan = tile(4); TILES.rock = tile(4); } return TILES; }

let _work = null;
/** The one filling of them there is, whoever asks first (the first levels are walked before the land is laid). */
export const tileWork = () => _work || (_work = makeTiles());
let _full = false; export const tilesFull = () => _full;
export function fillTiles(ms) { if (_full) return; const t0 = performance.now(), W = tileWork(); do { if (W.next().done) { _full = true; return; } } while (performance.now() - t0 < ms); }

/** Fills the three: a generator, a millisecond or two at a step. */
function* makeTiles() {
  tiles(); const r = makeRng(9041), H = new Float32Array(N * N);
  { // stones: flat-topped, each with its own corners, the big ones first and few
    const d = TILES.grit.image.data, T = new Float32Array(N * N).fill(0.5);
    for (let k = 0; k < 900; k++) {
      const R = k < 26 ? 9 + r() * 7 : k < 170 ? 4 + r() * 4 : 1.6 + r() * 2.2, cx = r() * N, cy = r() * N, rank = 0.25 + 0.75 * r(), tone = r(), n = 5 + (r() * 3 | 0), A = [], sx = 0.62 + 0.38 * r(), a0 = r() * 6.28;
      for (let i = 0; i < n; i++) { const a = (i + 0.6 * r()) / n * 6.2832; A.push([Math.cos(a), Math.sin(a), 0.72 + 0.28 * r()]); }
      const M = Math.ceil(R) + 1, ca = Math.cos(a0), sa = Math.sin(a0);
      for (let y = -M; y <= M; y++) for (let x = -M; x <= M; x++) {
        const u = (x * ca + y * sa) / R, v = (y * ca - x * sa) / R / sx; let e = -9; for (const q of A) e = Math.max(e, u * q[0] + v * q[1] - q[2]); if (e > 0) continue;
        const h = rank * (0.35 + 0.65 * sm(0, -0.42, e)), o = ((Math.round(cy) + y + N * 2) % N) * N + (Math.round(cx) + x + N * 2) % N; if (h > H[o]) { H[o] = h; T[o] = tone; }
      }
      if (k < 60 ? k % 6 === 5 : k % 60 === 59) yield;
    }
    yield* slopes(H, d, 1.15); for (let o = 0; o < N * N; o++) { d[o * 4 + 2] = T[o] * 255; d[o * 4 + 3] = H[o] * 255; } TILES.grit.needsUpdate = true; yield;
  }
  { const d = TILES.pan.image.data, A = cells(r, 7, 0.86), B = cells(r, 19, 0.8), w1 = vn(r, 8), w2 = vn(r, 8), f = vn(r, 64), f2 = vn(r, 128), K = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N, X = u + (w1(u, v) - 0.5) * 0.05 + (f(u, v) - 0.5) * 0.006, Y = v + (w2(u, v) - 0.5) * 0.05 + (f(v, u) - 0.5) * 0.006, X1 = (X + 1) % 1, Y1 = (Y + 1) % 1, a = A(X1, Y1), da = a.d, ia = a.id, b = B(X1, Y1), db = b.d + ((ia * 7919) % 5 < 2 ? 0.004 : 0.02), o = y * N + x;
        const c1 = 1 - sm(0.0032, 0.0085, da), c2 = (1 - sm(0.0012, 0.0045, db)) * 0.6; K[o] = Math.max(c1, c2);
        H[o] = 0.55 * sm(0.055, 0.006, da) + 0.2 * sm(0.02, 0.004, db) - 0.9 * c1 - 0.45 * c2 + ((ia * 31) % 7) * 0.012;      // (each plate's edge curls up to its crack)
        d[o * 4 + 3] = 255 * (0.25 * f(u, v) + 0.4 * f2(u, v) + 0.35 * r());
      }
      if (y % 2) yield;
    }
    yield* slopes(H, d, 1.5); for (let o = 0; o < N * N; o++) d[o * 4 + 2] = 255 * K[o]; TILES.pan.needsUpdate = true; yield;
  }
  { const d = TILES.rock.image.data, a = vn(r, 5), b = vn(r, 14), c = vn(r, 48), q = vn(r, 90), P = cells(r, 11, 0.9), L = [], S = Float32Array.from({ length: 34 }, () => r());
    // courses of thin beds, no two as thick, standing out by different amounts, broken off here and there along the face
    { let y = 0; while (y < 1) { const t = 0.01 + 0.085 * r() * r() * r(); L.push([y, Math.min(1, y + t), r()]); y += t; } }
    for (let y = 0; y < N; y++) {
      const v0 = y / N;
      for (let x = 0; x < N; x++) {
        const u = x / N, v = (v0 + (a(u, v0) - 0.5) * 0.05 + (b(u, v0) - 0.5) * 0.008 + 1) % 1; let i = 0; while (i < L.length - 1 && L[i][1] <= v) i++;
        const l = L[i], e = Math.min(v - l[0], l[1] - v), s = Math.floor(u * 7 + S[i % 34] * 7) % 7, out = l[2] * 0.6 + 0.3 * S[(i * 5 + s * 3) % 34], o = y * N + x, pit = P(u, v0), pp = pit.id % 9 === 0 ? 0.6 * sm(0.02, 0.036, pit.d) : 0;
        const jt = Math.abs(((u * 7 + S[i % 34] * 7) % 1) - 0.5), jo = l[1] - l[0] > 0.03 && S[(i * 11 + s) % 34] > 0.45 ? 1 - sm(0.006, 0.02, 0.5 - jt) : 0, cr = Math.max(1 - sm(0.0, 0.005, e), jo * 0.8);
        H[o] = out + 0.22 * c(u, v0) + 0.1 * q(u, v0) + 0.3 * sm(0, 0.012, e) - 0.35 * pp - 0.25 * jo;
        d[o * 4 + 2] = 255 * Math.min(1, cr * 0.75 + pp * 0.5); d[o * 4 + 3] = 255 * (0.5 * a(v0, u) + 0.3 * b(u, v0) + 0.2 * l[2]);
      }
      if (y % 3 === 2) yield;
    }
    yield* slopes(H, d, 0.9); TILES.rock.needsUpdate = true;
  }
}
