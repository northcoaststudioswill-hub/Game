// Surface Nets extraction for one chunk of the density field.
// Produces smooth, shared-vertex geometry (never blocky) with:
//  - gradient normals sampled from the field (seamless across chunk borders)
//  - per-vertex material colour, roughness and glow
//  - baked SDF ambient occlusion (crevice darkening / contact shadow approximation)
// Pure function of the field: runs in the browser or Node (for tests).
import { WORLD, MAT_INFO, MAT } from '../config.js';

const { VS, CHUNK } = WORLD;
const CORNERS = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const EDGES = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function meshChunk(field, a, b, c, opts = {}) {
  const { NX, NY, NZ } = field;
  const x0 = a * CHUNK, y0 = b * CHUNK, z0 = c * CHUNK;
  const W = CHUNK + 1; // cells from x0-1 .. x0+CHUNK-1
  const vidx = new Int32Array(W * W * W).fill(-1);
  const pos = [], nor = [], col = [], glow = [], rough = [];
  const idx = [];
  const g = { x: 0, y: 0, z: 0 };
  const cd = new Float32Array(8);
  const tint = opts.tint || null;

  // quick reject: all corners same sign
  let anyPos = false, anyNeg = false;
  for (let k = Math.max(0, z0 - 1); k <= Math.min(NZ - 1, z0 + CHUNK); k++)
    for (let j = Math.max(0, y0 - 1); j <= Math.min(NY - 1, y0 + CHUNK); j++)
      for (let i = Math.max(0, x0 - 1); i <= Math.min(NX - 1, x0 + CHUNK); i++) {
        const v = field.d[i + NX * (j + NY * k)];
        if (v > 0) anyPos = true; else anyNeg = true;
        if (anyPos && anyNeg) { k = 1e9; j = 1e9; break; }
      }
  if (!(anyPos && anyNeg)) return null;

  for (let lk = 0; lk < W; lk++) {
    const k = z0 - 1 + lk; if (k < 0 || k >= NZ - 1) continue;
    for (let lj = 0; lj < W; lj++) {
      const j = y0 - 1 + lj; if (j < 0 || j >= NY - 1) continue;
      for (let li = 0; li < W; li++) {
        const i = x0 - 1 + li; if (i < 0 || i >= NX - 1) continue;
        let mask = 0;
        for (let q = 0; q < 8; q++) {
          const cc = CORNERS[q];
          const v = field.d[(i + cc[0]) + NX * ((j + cc[1]) + NY * (k + cc[2]))];
          cd[q] = v; if (v > 0) mask |= 1 << q;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [e0, e1] of EDGES) {
          const d0 = cd[e0], d1 = cd[e1];
          if ((d0 > 0) === (d1 > 0)) continue;
          const t = d0 / (d0 - d1);
          const p0 = CORNERS[e0], p1 = CORNERS[e1];
          sx += p0[0] + (p1[0] - p0[0]) * t; sy += p0[1] + (p1[1] - p0[1]) * t; sz += p0[2] + (p1[2] - p0[2]) * t; n++;
        }
        const px = (i + sx / n) * VS, py = (j + sy / n) * VS, pz = (k + sz / n) * VS;
        // material: most solid corner
        let best = -1e9, bq = 0;
        for (let q = 0; q < 8; q++) if (cd[q] > best) { best = cd[q]; bq = q; }
        const cc = CORNERS[bq];
        const mat = field.m[(i + cc[0]) + NX * ((j + cc[1]) + NY * (k + cc[2]))];
        field.gradient(px, py, pz, g);
        const nx = -g.x, ny = -g.y, nz = -g.z;
        // SDF ambient occlusion along the normal + an upward probe (overhang shadow)
        let occ = 0;
        const ts = [0.35, 0.8, 1.6, 2.8];
        for (let s = 0; s < 4; s++) {
          const t = ts[s];
          const sd = -field.sdf(px + nx * t, py + ny * t, pz + nz * t); // distance to rock
          occ += Math.max(0, t - sd) / t * (0.5 / (s + 1));
        }
        const up = -field.sdf(px + nx * 0.4, py + 2.2, pz + nz * 0.4);
        occ += up < 1.2 ? (1.2 - Math.max(0, up)) * 0.12 : 0;
        const ao = Math.max(0.12, 1 - occ * 1.15);
        const info = MAT_INFO[mat] || MAT_INFO[2];
        const hv = hash3(Math.floor(px * 1.7), Math.floor(py * 1.7), Math.floor(pz * 1.7));
        const hv2 = hash3(Math.floor(px * 0.4), Math.floor(py * 0.9), Math.floor(pz * 0.4));
        let r = info.color[0], gg = info.color[1], bb = info.color[2];
        const vary = 0.82 + hv * 0.22 + (hv2 - 0.5) * 0.25;
        r *= vary; gg *= vary; bb *= vary;
        // strata banding on rock walls
        if (mat === MAT.SEDIMENT || mat === MAT.STONE) {
          const band = 0.9 + 0.12 * Math.sin(py * 3.1 + hv2 * 4);
          r *= band; gg *= band; bb *= band;
        }
        if (tint) { const tt = tint(px, py, pz); r = r * (1 - tt[3]) + r * tt[0] * tt[3]; gg = gg * (1 - tt[3]) + gg * tt[1] * tt[3]; bb = bb * (1 - tt[3]) + bb * tt[2] * tt[3]; }
        // wetness: up-facing low surfaces and seeps are glossier
        let rr = info.rough * (0.75 + hv * 0.5);
        if (ny > 0.6) rr *= 0.8;
        vidx[li + W * (lj + W * lk)] = pos.length / 3;
        pos.push(px, py, pz); nor.push(nx, ny, nz);
        col.push(r * ao, gg * ao, bb * ao);
        glow.push(info.glow * (0.6 + hv * 0.6) * (mat === MAT.FUNGUS ? (ny > 0.3 ? 1 : 0.4) : 1));
        rough.push(Math.min(1, rr));
      }
    }
  }
  const V = (i, j, k) => {
    const li = i - (x0 - 1), lj = j - (y0 - 1), lk = k - (z0 - 1);
    if (li < 0 || lj < 0 || lk < 0 || li >= W || lj >= W || lk >= W) return -1;
    return vidx[li + W * (lj + W * lk)];
  };
  const quad = (q0, q1, q2, q3, flip) => {
    if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) return;
    if (!flip) idx.push(q0, q1, q2, q0, q2, q3); else idx.push(q0, q2, q1, q0, q3, q2);
  };
  for (let k = z0; k < z0 + CHUNK && k < NZ - 1; k++)
    for (let j = y0; j < y0 + CHUNK && j < NY - 1; j++)
      for (let i = x0; i < x0 + CHUNK && i < NX - 1; i++) {
        const d0 = field.d[i + NX * (j + NY * k)] > 0;
        if (j > 0 && k > 0) { // X edge
          const d1 = field.d[(i + 1) + NX * (j + NY * k)] > 0;
          if (d0 !== d1) quad(V(i, j - 1, k - 1), V(i, j, k - 1), V(i, j, k), V(i, j - 1, k), !d0);
        }
        if (i > 0 && k > 0) { // Y edge
          const d1 = field.d[i + NX * ((j + 1) + NY * k)] > 0;
          if (d0 !== d1) quad(V(i - 1, j, k - 1), V(i - 1, j, k), V(i, j, k), V(i, j, k - 1), !d0);
        }
        if (i > 0 && j > 0) { // Z edge
          const d1 = field.d[i + NX * (j + NY * (k + 1))] > 0;
          if (d0 !== d1) quad(V(i - 1, j - 1, k), V(i, j - 1, k), V(i, j, k), V(i - 1, j, k), !d0);
        }
      }
  if (!idx.length) return null;
  return {
    position: new Float32Array(pos), normal: new Float32Array(nor), color: new Float32Array(col),
    glow: new Float32Array(glow), rough: new Float32Array(rough),
    index: pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx),
  };
}
