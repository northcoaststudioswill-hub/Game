// Signed distance sculpting. Characters are modelled as smooth-blended primitives
// (ellipsoids, tapered capsules, rounded boxes), then meshed once with surface nets.
// Each primitive carries a bone and a material region, so the mesher can also
// work out skin weights, colour regions and baked occlusion.

const sqrt = Math.sqrt, abs = Math.abs, max = Math.max, min = Math.min;

export const smin = (a, b, k) => {
  if (k <= 0) return min(a, b);
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => -smin(-a, -b, k);

// A 3x3 rotation from Euler XYZ, stored row-major, used to bring a point into a primitive's frame.
function rotInv(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Rz * Ry * Rx (three.js 'XYZ' order applies X first). Inverse = transpose.
  const m = [
    cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz,
    cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz,
    -sy, sx * cy, cx * cy,
  ];
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

// ---- primitives. Each returns {d(x,y,z), c:[cx,cy,cz], R:bounding radius}
export function ellipsoid(c, r, rot) {
  const [cx, cy, cz] = c, [rx, ry, rz] = r, M = rot ? rotInv(...rot) : null;
  return {
    c, R: max(rx, ry, rz),
    d(x, y, z) {
      let px = x - cx, py = y - cy, pz = z - cz;
      if (M) { const a = M[0] * px + M[1] * py + M[2] * pz, b = M[3] * px + M[4] * py + M[5] * pz, e = M[6] * px + M[7] * py + M[8] * pz; px = a; py = b; pz = e; }
      const k0 = sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2);
      const k1 = sqrt((px / (rx * rx)) ** 2 + (py / (ry * ry)) ** 2 + (pz / (rz * rz)) ** 2);
      return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
    },
  };
}
export const sphere = (c, r) => ({ c, R: r, d: (x, y, z) => sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - r });

// Tapered capsule from a (radius ra) to b (radius rb). Optional squash scales the cross-section
// along a side axis to make flattened limbs (forearms, thighs seen from the side).
export function cone(a, b, ra, rb, squash) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const sq = squash || null;
  return {
    c, R: sqrt(l2) / 2 + max(ra, rb),
    d(x, y, z) {
      let pax = x - a[0], pay = y - a[1], paz = z - a[2];
      if (sq) {
        // flatten along axis sq.ax by factor sq.k, relative to the segment
        const t = (pax * bax + pay * bay + paz * baz) * il2;
        const qx = pax - bax * t, qy = pay - bay * t, qz = paz - baz * t;
        const s = qx * sq.ax[0] + qy * sq.ax[1] + qz * sq.ax[2], f = (1 / sq.k - 1) * s;
        pax += sq.ax[0] * f; pay += sq.ax[1] * f; paz += sq.ax[2] * f;
      }
      const y2 = pax * bax + pay * bay + paz * baz, z2 = y2 - l2;
      const xx = pax * l2 - bax * y2, xy = pay * l2 - bay * y2, xz = paz * l2 - baz * y2;
      const x2 = xx * xx + xy * xy + xz * xz, y2s = y2 * y2 * l2, z2s = z2 * z2 * l2;
      const k = Math.sign(rr) * rr * rr * x2;
      if (Math.sign(z2) * a2 * z2s > k) return sqrt(x2 + z2s) * il2 - rb;
      if (Math.sign(y2) * a2 * y2s < k) return sqrt(x2 + y2s) * il2 - ra;
      return (sqrt(x2 * a2 * il2) + y2 * rr) * il2 - ra;
    },
  };
}

export function rbox(c, half, r, rot) {
  const M = rot ? rotInv(...rot) : null, [hx, hy, hz] = half;
  return {
    c, R: sqrt(hx * hx + hy * hy + hz * hz) + r,
    d(x, y, z) {
      let px = x - c[0], py = y - c[1], pz = z - c[2];
      if (M) { const a = M[0] * px + M[1] * py + M[2] * pz, b = M[3] * px + M[4] * py + M[5] * pz, e = M[6] * px + M[7] * py + M[8] * pz; px = a; py = b; pz = e; }
      const qx = abs(px) - hx + r, qy = abs(py) - hy + r, qz = abs(pz) - hz + r;
      return sqrt(max(qx, 0) ** 2 + max(qy, 0) ** 2 + max(qz, 0) ** 2) + min(max(qx, qy, qz), 0) - r;
    },
  };
}

// A torus lying in the plane given by rot (default: XZ plane).
export function torus(c, R, r, rot) {
  const M = rot ? rotInv(...rot) : null;
  return {
    c, R: R + r,
    d(x, y, z) {
      let px = x - c[0], py = y - c[1], pz = z - c[2];
      if (M) { const a = M[0] * px + M[1] * py + M[2] * pz, b = M[3] * px + M[4] * py + M[5] * pz, e = M[6] * px + M[7] * py + M[8] * pz; px = a; py = b; pz = e; }
      const q = sqrt(px * px + pz * pz) - R;
      return sqrt(q * q + py * py) - r;
    },
  };
}

// ---- a sculpt: an ordered list of operations on primitives
// op: 'add' (smooth union), 'sub' (smooth subtract), 'int' (smooth intersect)
export class Sculpt {
  constructor() { this.ops = []; }
  add(p, k = 0.01, tag = {}) { this.ops.push({ p, k, op: 0, ...tag }); return this; }
  sub(p, k = 0.005, tag = {}) { this.ops.push({ p, k, op: 1, ...tag }); return this; }
  int(p, k = 0.005, tag = {}) { this.ops.push({ p, k, op: 2, ...tag }); return this; }
  // distance at a point
  d(x, y, z) {
    let d = 1e9;
    const ops = this.ops;
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i], p = o.p;
      if (o.op === 0) {
        // bound: skip primitives that cannot affect the result
        const bx = x - p.c[0], by = y - p.c[1], bz = z - p.c[2];
        const bd = sqrt(bx * bx + by * by + bz * bz) - p.R;
        if (bd > d + o.k) continue;
        d = smin(d, p.d(x, y, z), o.k);
      } else if (o.op === 1) {
        const bx = x - p.c[0], by = y - p.c[1], bz = z - p.c[2];
        if (sqrt(bx * bx + by * by + bz * bz) - p.R > o.k) continue;
        d = smax(d, -p.d(x, y, z), o.k);
      } else d = smax(d, p.d(x, y, z), o.k);
    }
    return d;
  }
  // the additive primitive nearest the surface at a point, and per-primitive closeness
  // weights (used for bone weights and colour regions)
  influences(x, y, z, soft) {
    const out = [];
    let best = 1e9;
    for (const o of this.ops) {
      if (o.op !== 0) continue;
      const di = o.p.d(x, y, z);
      out.push([o, di]);
      if (di < best) best = di;
    }
    const res = [];
    for (const [o, di] of out) {
      const w = Math.exp(-(di - best) / soft);
      if (w > 0.02) res.push([o, w]);
    }
    return res;
  }
}

// ---- surface nets mesher
// sdf: (x,y,z) => distance. box: [minx,miny,minz,maxx,maxy,maxz]. h: cell size.
// Returns { pos: Float32Array, nrm: Float32Array, idx: Uint32Array }.
export function mesh(sdf, box, h, opts = {}) {
  const [x0, y0, z0, x1, y1, z1] = box;
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  const N = nx * ny * nz, F = new Float32Array(N);
  for (let k = 0, i = 0; k < nz; k++) {
    const z = z0 + k * h;
    for (let j = 0; j < ny; j++) {
      const y = y0 + j * h;
      for (let ii = 0; ii < nx; ii++, i++) F[i] = sdf(x0 + ii * h, y, z);
    }
  }
  const at = (i, j, k) => i + nx * (j + ny * k);
  const vid = new Int32Array(N).fill(-1);
  const P = [];
  // corner offsets and edges of a cube
  const co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { const v = F[at(i + co[c][0], j + co[c][1], k + co[c][2])]; cv[c] = v; if (v < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of ed) {
      const va = cv[a], vb = cv[b];
      if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb);
      sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++;
    }
    vid[at(i, j, k)] = P.length / 3;
    P.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
  }
  const I = [];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = F[at(i, j, k)] < 0;
    if ((F[at(i + 1, j, k)] < 0) !== v0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], v0);
    if ((F[at(i, j + 1, k)] < 0) !== v0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], v0);
    if ((F[at(i, j, k + 1)] < 0) !== v0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], v0);
  }
  const pos = new Float32Array(P), nrm = new Float32Array(P.length);
  const e = h * 0.5;
  // project onto the true surface and take normals from the field
  const passes = opts.project ?? 2;
  for (let v = 0; v < pos.length; v += 3) {
    const ox = pos[v], oy = pos[v + 1], oz = pos[v + 2];
    let x = ox, y = oy, z = oz, gx = 0, gy = 0, gz = 0, g0x = 0, g0y = 0, g0z = 0;
    for (let it = 0; it <= passes; it++) {
      gx = sdf(x + e, y, z) - sdf(x - e, y, z); gy = sdf(x, y + e, z) - sdf(x, y - e, z); gz = sdf(x, y, z + e) - sdf(x, y, z - e);
      const gl = sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= gl; gy /= gl; gz /= gl;
      if (it === 0) { g0x = gx; g0y = gy; g0z = gz; }
      if (it === passes) break;
      const d = sdf(x, y, z);
      const step = max(-h * 0.5, min(h * 0.5, d));
      x -= gx * step; y -= gy * step; z -= gz * step;
    }
    // thin shells: never let a vertex jump to the opposite wall
    if (gx * g0x + gy * g0y + gz * g0z < 0.6 || (x - ox) ** 2 + (y - oy) ** 2 + (z - oz) ** 2 > h * h * 0.5) { x = ox; y = oy; z = oz; gx = g0x; gy = g0y; gz = g0z; }
    pos[v] = x; pos[v + 1] = y; pos[v + 2] = z;
    nrm[v] = gx; nrm[v + 1] = gy; nrm[v + 2] = gz;
  }
  // make each triangle's winding agree with the field's normals
  const idx = new Uint32Array(I);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
    const s = fx * (nrm[a] + nrm[b] + nrm[c]) + fy * (nrm[a + 1] + nrm[b + 1] + nrm[c + 1]) + fz * (nrm[a + 2] + nrm[b + 2] + nrm[c + 2]);
    if (s < 0) { const q = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = q; }
  }
  return { pos, nrm, idx };
}

// Ambient occlusion from the field: how much solid lies just outside each vertex.
export function bakeAO(sdf, pos, nrm, scale = 0.02) {
  const ao = new Float32Array(pos.length / 3);
  for (let v = 0, i = 0; v < pos.length; v += 3, i++) {
    let occ = 0, w = 1;
    for (let s = 1; s <= 4; s++) {
      const dist = scale * s;
      const d = sdf(pos[v] + nrm[v] * dist, pos[v + 1] + nrm[v + 1] * dist, pos[v + 2] + nrm[v + 2] * dist);
      occ += w * Math.max(0, dist - d) / dist;
      w *= 0.6;
    }
    ao[i] = Math.max(0.15, 1 - occ * 0.55);
  }
  return ao;
}
