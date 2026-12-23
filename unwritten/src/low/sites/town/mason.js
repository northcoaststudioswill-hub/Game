// The town's masonry: the few shapes everything here is laid from. All return world-space sediment geometry
// (position, normal, aSed) ready for mergeSed, with only the faces that can be seen.

import * as THREE from 'three';
import { clamp01, lerp, fbm2, noise2 } from '../../../core/math.js';
import { ROW, gridSurface, stratify } from '../../../world/strata.js';

const geo = (pos, nor, sed, idx) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1)); return g;
};

/** Collects many small blocks into one geometry: far cheaper than merging hundreds. */
export class Blocks {
  constructor() { this.pos = []; this.nor = []; this.sed = []; this.idx = []; }
  get tris() { return this.idx.length / 3; }
  quad(a, b, c, d, n, ha, hb, hc, hd, k = 0.7, m = 0) {
    const o = this.pos.length / 3; this.pos.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) this.nor.push(...n);
    this.sed.push(ha, k, m, hb, k, m, hc, k, m, hd, k, m); this.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); return this;
  }
  /**
   * A dressed block: half sizes hx, hz at (x, z) turned `yaw` (as rect), from y0 to y1, its top edges worn off (`ch`).
   * h: the layer it is cut from at y0 (its sides show beds up from there; its top one bed). taper: its top's half sizes' share.
   */
  box(x, z, hx, hz, yaw, y0, y1, { h = y0, hs = 1, ch = 0.03, k = 0.74, kb = 0.5, taper = 1, bottom = false, tiltX = 0, tiltZ = 0, m = 0, top = true, back = true } = {}) {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (lx, lz, y) => [x + lx * c + lz * s, y + tiltX * lx + tiltZ * lz, z - lx * s + lz * c];
    const cc = Math.min(ch, hx * 0.4, hz * 0.4, (y1 - y0) * 0.5), tx = hx * taper, tz = hz * taper, ym = y1 - cc;
    const lo = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]], up = [[-tx, -tz], [tx, -tz], [tx, tz], [-tx, tz]], cap = [[-tx + cc, -tz + cc], [tx - cc, -tz + cc], [tx - cc, tz - cc], [-tx + cc, tz - cc]];
    const N = [[0, -1], [1, 0], [0, 1], [-1, 0]], o = this.idx.length; void o;
    const h0 = h, h1 = h + (ym - y0) * hs, ht = h1 + cc * hs;
    for (let i = back ? 0 : 1; i < 4; i++) {
      const j = (i + 1) % 4, [nx, nz] = N[i], n = [nx * c + nz * s, 0, -nx * s + nz * c], b = this.pos.length / 3;
      // (sides darker at the foot)
      const a0 = P(...lo[i], y0), a1 = P(...lo[j], y0), b0 = P(...up[i], ym), b1 = P(...up[j], ym);
      this.pos.push(...a0, ...b0, ...b1, ...a1); for (let q = 0; q < 4; q++) this.nor.push(...n); this.sed.push(h0, kb, m, h1, k, m, h1, k, m, h0, kb, m); this.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      if (cc > 0.004) { const e = [n[0] * 0.7, 0.71, n[2] * 0.7]; this.quad(b0, P(...cap[i], y1), P(...cap[j], y1), b1, e, h1, ht, ht, h1, k + 0.18, m); }
    }
    if (top) { const q = cap.map((p) => P(...p, y1)); this.quad(q[0], q[3], q[2], q[1], [0, 1, 0], ht, ht + 0.02, ht + 0.03, ht + 0.01, k, m); }
    if (bottom) { const q = lo.map((p) => P(...p, y0)); this.quad(q[0], q[1], q[2], q[3], [0, -1, 0], h0, h0, h0, h0, 0.3, m); }
    return this;
  }
  /** A turned thing (jar, bowl, post): profile [[r, y]...] from the outside foot up (and down inside), n sides. */
  turned(x, z, y, prof, n = 10, { h = 0, hs = 1, k = 0.72, sx = 1, yaw = 0, m = 0, lean = 0, leanA = 0 } = {}) {
    const o = this.pos.length / 3, R = prof.length, la = Math.cos(leanA) * lean, lb = Math.sin(leanA) * lean;
    for (let j = 0; j < R; j++) {
      const [r, py] = prof[j], p = prof[Math.max(0, j - 1)], q = prof[Math.min(R - 1, j + 1)]; let nr = q[1] - p[1], ny = p[0] - q[0]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + yaw, c = Math.cos(a), s = Math.sin(a); this.pos.push(x + c * r * sx + la * py, y + py, z + s * r + lb * py); this.nor.push(c * nr, ny, s * nr); this.sed.push(h + py * hs, clamp01(k * (nr < 0 ? 0.55 : 1)), m); }
    }
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const a = o + j * n + i, b = o + j * n + (i + 1) % n, c = a + n, d = b + n; this.idx.push(a, c, b, b, c, d); }
    return this;
  }
  build() { fixWinding(this); const g = geo(this.pos, this.nor, this.sed, []); g.setIndex(new THREE.BufferAttribute(this.pos.length / 3 > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1)); this.pos = this.nor = this.sed = this.idx = null; return g; }
}

/**
 * The face of a terrace's wall from (ax, az) to (bx, bz), looking toward (nx, nz): coursed, a coping at its head standing a
 * little proud, its top `back` deep. Only what shows.
 */
export function wallFace(strata, { ax, az, bx, bz, nx, nz, y0, y1, back = 1.3, cope = 0.09, seg = 1.3, rowH = 0.46, seed = 1, amp = 0.045, worn = 0.1 }) {
  const L = Math.hypot(bx - ax, bz - az), nu = Math.max(1, Math.ceil(L / seg)), ch = 0.24, nv = Math.max(2, Math.ceil((y1 - ch - y0) / rowH)), rows = nv + 3;
  const g = gridSurface(nu, rows, (u, v, p) => {
    const j = Math.round(v * rows), t = u * L; let y, o;
    if (j <= nv) { y = lerp(y0, y1 - ch, j / nv); o = 0; }
    else if (j === nv + 1) { y = y1 - ch + 0.015; o = cope; } else if (j === nv + 2) { y = y1; o = cope; } else { y = y1; o = -back; }
    // (the coping's edge worn down in places, where people leaned)
    if (j === nv + 2) y -= worn * Math.max(0, fbm2((ax + t) * 0.35, seed * 3.1 + bz, 2) - 0.52);
    p.set(lerp(ax, bx, u) + nx * o, y, lerp(az, bz, u) + nz * o);
  });
  // facing n
  { const N = g.attributes.normal; let s = 0; for (let i = 0; i < N.count; i++) s += N.getX(i) * nx + N.getZ(i) * nz; if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); } }
  return stratify(g, strata, { row: ROW.ARCH, amp, erosion: 0.03, seed, coord: (p) => p.y + 90, pin: (p) => (p.y > y1 - ch - 0.01 ? 0 : 1), mask: () => 0, minBed: 0.09 });
}
/** A free-standing wall from a to b, `th` thick, its top by top(t 0..1), both faces and the top. */
export function wallRun(strata, { ax, az, bx, bz, th = 0.42, y0, top, seg = 0.9, rowH = 0.45, seed = 1, h = 90, amp = 0.03 }) {
  const L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, px = -uz * th / 2, pz = ux * th / 2, nu = Math.max(1, Math.ceil(L / seg));
  const maxT = Math.max(...Array.from({ length: nu + 1 }, (_, i) => top(i / nu))), nv = Math.max(1, Math.ceil((maxT - y0) / rowH)), rows = nv * 2 + 1;
  // (up one face, over, and down the other; then the two ends)
  const g = gridSurface(nu, rows, (u, v, p) => {
    const j = Math.round(v * rows), T = top(u), side = j <= nv ? 1 : -1, y = j <= nv ? lerp(y0, T, j / nv) : lerp(T, y0, (j - nv - 1) / nv);
    p.set(ax + ux * L * u + px * side, y, az + uz * L * u + pz * side);
  });
  { const N = g.attributes.normal; let s = 0; const per = nu + 1; for (let i = 0; i < per * nv; i++) s += N.getX(i) * px + N.getZ(i) * pz; if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); } }
  stratify(g, strata, { row: ROW.ARCH, amp, erosion: 0.03, seed, coord: (p) => p.y + h, minBed: 0.09 });
  // the ends
  const P = g.attributes.position, per = nu + 1, B = new Blocks(), sed = g.attributes.aSed;
  for (const e of [0, nu]) {
    const n = [e ? ux : -ux, 0, e ? uz : -uz];
    for (let j = 0; j < nv; j++) {
      const a = j * per + e, b = (j + 1) * per + e, c = (rows - j - 1) * per + e, d = (rows - j) * per + e, V = (i) => [P.getX(i), P.getY(i), P.getZ(i)];
      const q = e ? [a, b, c, d] : [d, c, b, a]; void 0;
      B.quad(V(q[0]), V(q[1]), V(q[2]), V(q[3]), n, sed.getX(q[0]), sed.getX(q[1]), sed.getX(q[2]), sed.getX(q[3]), 0.7);
    }
  }
  return [g, B.build()];
}
/** Turns every triangle to face the way its normals say. */
export function fixWinding(B) {
  const { pos, nor, idx } = B;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * (nor[a] + nor[b] + nor[c]) + ny * (nor[a + 1] + nor[b + 1] + nor[c + 1]) + nz * (nor[a + 2] + nor[b + 2] + nor[c + 2]) < 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  }
  return B;
}
export const rough = (x, z, s = 1) => noise2(x * 0.7 + s, z * 0.7 - s);
