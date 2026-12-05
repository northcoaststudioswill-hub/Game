// Resonant Ceramic, part 2: turning a distance field into a smooth mesh.
//
// Surface nets on a regular grid: one vertex per cell the surface passes through, placed at the
// average of its edge crossings and then pulled onto the true surface along the field gradient, one
// quad per crossing edge. Normals come from the field gradient, so the result shades as a smooth
// sculpted surface whatever the grid. Blocks far from the surface are skipped (the field is roughly
// a distance), which keeps a whole character to a few tens of milliseconds.

const BLOCK = 6;

// Time slicing: the generator versions yield when the current slice's deadline passes, so a
// character can be built over several frames without a hitch. The plain versions run to the end.
export const slice = { deadline: Infinity };
const now = () => performance.now();
export function runSync(gen) { const d = slice.deadline; slice.deadline = Infinity; let r; while (!(r = gen.next()).done); slice.deadline = d; return r.value; }

export function gradient(f, x, y, z, e = 0.0007) {
  // tetrahedral differences: four evaluations instead of six
  const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
  const dx = a - b - c + d, dy = -a - b + c + d, dz = -a + b - c + d;
  const l = Math.hypot(dx, dy, dz) || 1;
  return [dx / l, dy / l, dz / l];
}

/**
 * f: (x,y,z) -> distance; min/max: [x,y,z] bounds; cell: grid spacing in metres.
 * Returns { position: Float32Array, normal: Float32Array, index: Uint32Array }.
 */
export const meshField = (...a) => runSync(meshFieldG(...a));
export function* meshFieldG(f, min, max, cell) {
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1, ny = Math.ceil((max[1] - min[1]) / cell) + 1, nz = Math.ceil((max[2] - min[2]) / cell) + 1;
  const N = nx * ny * nz, val = new Float32Array(N);
  const idx = (i, j, k) => i + nx * (j + ny * k);
  // ---- sample, skipping blocks that are clearly far from the surface
  const reach = cell * BLOCK * 0.87 * 1.6 + cell;
  for (let bk = 0; bk < nz; bk += BLOCK) for (let bj = 0; bj < ny; bj += BLOCK) for (let bi = 0; bi < nx; bi += BLOCK) {
    const ci = Math.min(bi + BLOCK / 2, nx - 1), cj = Math.min(bj + BLOCK / 2, ny - 1), ck = Math.min(bk + BLOCK / 2, nz - 1);
    const dc = f(min[0] + ci * cell, min[1] + cj * cell, min[2] + ck * cell);
    const far = Math.abs(dc) > reach;
    if (!far && now() > slice.deadline) yield;
    for (let k = bk; k < Math.min(bk + BLOCK + 1, nz); k++) for (let j = bj; j < Math.min(bj + BLOCK + 1, ny); j++) for (let i = bi; i < Math.min(bi + BLOCK + 1, nx); i++) {
      const n = idx(i, j, k);
      if (far) { if (val[n] === 0) val[n] = dc; }
      else val[n] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
    }
  }
  // ---- one vertex per surface cell
  const vid = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [];
  const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) {
    if (j === 0 && now() > slice.deadline) yield;
    for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { const o = corners[c]; cv[c] = val[idx(i + o[0], j + o[1], k + o[2])]; if (cv[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (const [a, b] of edges) {
      const va = cv[a], vb = cv[b];
      if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb), A = corners[a], B = corners[b];
      sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; cnt++;
    }
    vid[cid(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + sx / cnt) * cell, min[1] + (j + sy / cnt) * cell, min[2] + (k + sz / cnt) * cell);
  } }
  // ---- quads across every grid edge the surface crosses
  const ind = [];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = val[idx(i, j, k)], in0 = v0 < 0;
    // +x edge: cells sharing it are (i, j-1..j, k-1..k)
    if (i < nx - 1 && (val[idx(i + 1, j, k)] < 0) !== in0) quad(ind, vid, cid(i, j - 1, k - 1), cid(i, j, k - 1), cid(i, j, k), cid(i, j - 1, k), in0);
    if (j < ny - 1 && (val[idx(i, j + 1, k)] < 0) !== in0) quad(ind, vid, cid(i - 1, j, k - 1), cid(i - 1, j, k), cid(i, j, k), cid(i, j, k - 1), in0);
    if (k < nz - 1 && (val[idx(i, j, k + 1)] < 0) !== in0) quad(ind, vid, cid(i - 1, j - 1, k), cid(i, j - 1, k), cid(i, j, k), cid(i - 1, j, k), in0);
  }
  // ---- pull vertices onto the surface; normals from the gradient
  const V = pos.length / 3, P = new Float32Array(pos), Nn = new Float32Array(V * 3);
  for (let v = 0; v < V; v++) {
    if ((v & 255) === 0 && now() > slice.deadline) yield;
    let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    // one Newton step onto the surface; its gradient doubles as the normal (the step is under a cell)
    const d = f(x, y, z), g = gradient(f, x, y, z);
    const step = Math.max(-cell, Math.min(cell, d));
    x -= g[0] * step; y -= g[1] * step; z -= g[2] * step;
    P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z;
    Nn[v * 3] = g[0]; Nn[v * 3 + 1] = g[1]; Nn[v * 3 + 2] = g[2];
  }
  return { position: P, normal: Nn, index: V > 65535 ? new Uint32Array(ind) : new Uint16Array(ind) };
}

function quad(ind, vid, a, b, c, d, flip) {
  const A = vid[a], B = vid[b], C = vid[c], D = vid[d];
  if (A < 0 || B < 0 || C < 0 || D < 0) return;
  if (flip) ind.push(A, B, C, A, C, D); else ind.push(A, C, B, A, D, C);
}

/** Ambient occlusion from the field: how much the surface around each vertex is enclosed (0 open .. 1). */
export const fieldAO = (...a) => runSync(fieldAOG(...a));
export function* fieldAOG(f, P, Nn, scale = 0.03) {
  const V = P.length / 3, out = new Float32Array(V);
  for (let v = 0; v < V; v++) {
    if ((v & 255) === 0 && now() > slice.deadline) yield;
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], nx = Nn[v * 3], ny = Nn[v * 3 + 1], nz = Nn[v * 3 + 2];
    let occ = 0, w = 1;
    for (let s = 1; s <= 5; s++) {
      const h = scale * s * 0.6;
      occ += w * Math.max(0, h - f(x + nx * h, y + ny * h, z + nz * h)) / h;
      w *= 0.62;
    }
    out[v] = Math.min(1, occ * 0.55);
  }
  return out;
}

/** Morph target from a variant field: each vertex is carried to the variant's surface along its gradient. */
export const morphTo = (...a) => runSync(morphToG(...a));
export function* morphToG(f2, P, cell) {
  const V = P.length / 3, D = new Float32Array(V * 3), Nn = new Float32Array(V * 3);
  for (let v = 0; v < V; v++) {
    if ((v & 255) === 0 && now() > slice.deadline) yield;
    const x0 = P[v * 3], y0 = P[v * 3 + 1], z0 = P[v * 3 + 2];
    let x = x0, y = y0, z = z0;
    // most of the face does not move for a given expression: leave it (and its normal) alone
    const d0 = f2(x, y, z);
    if (Math.abs(d0) < 4e-5) { Nn[v * 3] = Nn[v * 3 + 1] = Nn[v * 3 + 2] = NaN; continue; }
    for (let it = 0; it < 2; it++) {
      const d = it ? f2(x, y, z) : d0; if (Math.abs(d) < 2e-5) break;
      const g = gradient(f2, x, y, z), step = Math.max(-cell * 2, Math.min(cell * 2, d));
      x -= g[0] * step; y -= g[1] * step; z -= g[2] * step;
    }
    D[v * 3] = x - x0; D[v * 3 + 1] = y - y0; D[v * 3 + 2] = z - z0;
    const g = gradient(f2, x, y, z); Nn[v * 3] = g[0]; Nn[v * 3 + 1] = g[1]; Nn[v * 3 + 2] = g[2];
  }
  return { delta: D, normal: Nn };
}
