// Chunked volumetric density field. Positive density = rock, negative = open space.
// Density is a clamped signed distance in voxel units, so it doubles as a collision SDF.
// All terrain modification (excavation, deposition, cave-ins) goes through modifySphere,
// which reports removed material and marks only the affected chunks dirty.
import { WORLD, MAT, MAT_INFO } from '../config.js';

const { VS, CHUNK, DMAX } = WORLD;

export class Field {
  constructor() {
    this.NX = WORLD.NX; this.NY = WORLD.NY; this.NZ = WORLD.NZ;
    this.d = new Float32Array(this.NX * this.NY * this.NZ);
    this.m = new Uint8Array(this.NX * this.NY * this.NZ);
    this.dirty = new Set();     // chunk keys needing re-mesh
    this.touched = new Set();   // chunk keys modified since generation (persisted in saves)
    this.version = 0;
    this.listeners = [];        // fn(aabb) — nav, decor, etc.
  }
  idx(i, j, k) { return i + this.NX * (j + this.NY * k); }
  getD(i, j, k) {
    if (i < 0 || j < 0 || k < 0 || i >= this.NX || j >= this.NY || k >= this.NZ) return DMAX;
    return this.d[i + this.NX * (j + this.NY * k)];
  }
  getM(i, j, k) {
    if (i < 0 || j < 0 || k < 0 || i >= this.NX || j >= this.NY || k >= this.NZ) return MAT.STONE;
    return this.m[i + this.NX * (j + this.NY * k)];
  }
  // Trilinear density in voxel units at world position.
  sample(x, y, z) {
    const u = x / VS, v = y / VS, w = z / VS;
    const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w);
    const fx = u - i, fy = v - j, fz = w - k;
    if (i < 0 || j < 0 || k < 0 || i >= this.NX - 1 || j >= this.NY - 1 || k >= this.NZ - 1) return DMAX;
    const NX = this.NX, NXY = this.NX * this.NY, d = this.d;
    const b = i + NX * j + NXY * k;
    const c000 = d[b], c100 = d[b + 1], c010 = d[b + NX], c110 = d[b + NX + 1];
    const c001 = d[b + NXY], c101 = d[b + NXY + 1], c011 = d[b + NXY + NX], c111 = d[b + NXY + NX + 1];
    const x00 = c000 + (c100 - c000) * fx, x10 = c010 + (c110 - c010) * fx;
    const x01 = c001 + (c101 - c001) * fx, x11 = c011 + (c111 - c011) * fx;
    const y0 = x00 + (x10 - x00) * fy, y1 = x01 + (x11 - x01) * fy;
    return y0 + (y1 - y0) * fz;
  }
  // Signed distance in world units (approximate; exact near surfaces).
  sdf(x, y, z) { return this.sample(x, y, z) * VS; }
  isSolid(x, y, z) { return this.sample(x, y, z) > 0; }
  gradient(x, y, z, out = { x: 0, y: 0, z: 0 }) {
    const e = VS * 0.5;
    out.x = this.sample(x + e, y, z) - this.sample(x - e, y, z);
    out.y = this.sample(x, y + e, z) - this.sample(x, y - e, z);
    out.z = this.sample(x, y, z + e) - this.sample(x, y, z - e);
    const l = Math.hypot(out.x, out.y, out.z) || 1;
    out.x /= l; out.y /= l; out.z /= l;
    return out;
  }
  // Material of the rock at/nearest to a world point.
  materialAt(x, y, z) {
    const i = Math.round(x / VS), j = Math.round(y / VS), k = Math.round(z / VS);
    let best = -1e9, bm = MAT.STONE;
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const dd = this.getD(i + dx, j + dy, k + dz) - (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.3;
      if (dd > best) { best = dd; bm = this.getM(i + dx, j + dy, k + dz); }
    }
    return bm;
  }
  // March a ray through the field. Returns {point, normal, dist} or null.
  raycast(ox, oy, oz, dx, dy, dz, maxDist, step = 0.2) {
    let prevT = 0, prevD = this.sample(ox, oy, oz);
    if (prevD > 0) return { x: ox, y: oy, z: oz, dist: 0, nx: -dx, ny: -dy, nz: -dz, inside: true };
    for (let t = step; t <= maxDist + 1e-6; t += step) {
      const d = this.sample(ox + dx * t, oy + dy * t, oz + dz * t);
      if (d > 0) {
        let a = prevT, b = t, da = prevD, db = d;
        for (let it = 0; it < 6; it++) {
          const mt = (a + b) * 0.5, md = this.sample(ox + dx * mt, oy + dy * mt, oz + dz * mt);
          if (md > 0) { b = mt; db = md; } else { a = mt; da = md; }
        }
        const tt = a + (b - a) * (-da / ((db - da) || 1e-6));
        const px = ox + dx * tt, py = oy + dy * tt, pz = oz + dz * tt;
        const n = this.gradient(px, py, pz);
        return { x: px, y: py, z: pz, dist: tt, nx: -n.x, ny: -n.y, nz: -n.z };
      }
      prevT = t; prevD = d;
    }
    return null;
  }
  // Highest walkable surface below (x, y, z) within maxDown. Returns y or NaN.
  // If the probe origin is inside rock (low ceilings), it slides down to the first open space.
  groundBelow(x, y, z, maxDown = 3) {
    let oy = y;
    for (let k = 0; k < 8 && this.sample(x, oy, z) > 0; k++) oy -= 0.2;
    if (this.sample(x, oy, z) > 0) return NaN;
    const h = this.raycast(x, oy, z, 0, -1, 0, maxDown - (y - oy), 0.15);
    return h && !h.inside ? h.y : NaN;
  }

  // Sphere modification. mode: 'carve' | 'deposit'. strength: voxel-units per call (Infinity = instant).
  // Returns { removed: {mat: voxels}, added, changed }.
  modifySphere(cx, cy, cz, radius, mode, strength = Infinity, depositMat = MAT.RESIN, opts = {}) {
    const r = radius / VS;
    const ci = cx / VS, cj = cy / VS, ck = cz / VS;
    const pad = 2;
    const i0 = Math.max(1, Math.floor(ci - r - pad)), i1 = Math.min(this.NX - 2, Math.ceil(ci + r + pad));
    const j0 = Math.max(1, Math.floor(cj - r - pad)), j1 = Math.min(this.NY - 2, Math.ceil(cj + r + pad));
    const k0 = Math.max(1, Math.floor(ck - r - pad)), k1 = Math.min(this.NZ - 2, Math.ceil(ck + r + pad));
    const removed = {}; let added = 0, changed = 0;
    const maxHard = opts.maxHardness ?? 50;
    const d = this.d, m = this.m;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dist = Math.hypot(i - ci, j - cj, k - ck);
      if (dist > r + pad) continue;
      const id = i + this.NX * (j + this.NY * k);
      const old = d[id];
      let nv = old;
      if (mode === 'carve') {
        const mat = m[id];
        const hard = MAT_INFO[mat]?.hardness ?? 1;
        if (old > 0 && hard > maxHard) continue;
        const target = Math.max(-DMAX, dist - r);
        if (old <= target) continue;
        const w = 1 - Math.min(1, dist / (r + pad)) * 0.6;
        nv = Math.max(target, old - (strength * w) / (old > 0 ? hard : 1));
        if (old > 0 && nv <= 0) removed[mat] = (removed[mat] || 0) + 1;
      } else {
        const target = Math.min(DMAX, r - dist);
        if (old >= target) continue;
        const w = 1 - Math.min(1, dist / (r + pad)) * 0.6;
        nv = Math.min(target, old + strength * w);
        if (old <= 0 && nv > 0) { added++; m[id] = depositMat; }
        else if (nv > 0 && old < 0.5) m[id] = depositMat;
      }
      if (nv !== old) { d[id] = nv; changed++; }
    }
    if (changed) this.markDirty(i0, j0, k0, i1, j1, k1);
    return { removed, added, changed };
  }
  markDirty(i0, j0, k0, i1, j1, k1) {
    const C = CHUNK;
    const a0 = Math.max(0, Math.floor((i0 - 1) / C)), a1 = Math.min(WORLD.CX - 1, Math.floor(i1 / C));
    const b0 = Math.max(0, Math.floor((j0 - 1) / C)), b1 = Math.min(WORLD.CY - 1, Math.floor(j1 / C));
    const c0 = Math.max(0, Math.floor((k0 - 1) / C)), c1 = Math.min(WORLD.CZ - 1, Math.floor(k1 / C));
    for (let c = c0; c <= c1; c++) for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) this.dirty.add(chunkKey(a, b, c));
    const o0 = Math.floor(i0 / C), o1 = Math.min(WORLD.CX - 1, Math.floor(i1 / C));
    const p0 = Math.floor(j0 / C), p1 = Math.min(WORLD.CY - 1, Math.floor(j1 / C));
    const q0 = Math.floor(k0 / C), q1 = Math.min(WORLD.CZ - 1, Math.floor(k1 / C));
    for (let c = q0; c <= q1; c++) for (let b = p0; b <= p1; b++) for (let a = o0; a <= o1; a++) this.touched.add(chunkKey(a, b, c));
    this.version++;
    const aabb = { x0: i0 * VS, y0: j0 * VS, z0: k0 * VS, x1: i1 * VS, y1: j1 * VS, z1: k1 * VS };
    for (const l of this.listeners) l(aabb);
  }
  onChange(fn) { this.listeners.push(fn); }

  // Count solid voxels of given materials inside a sphere (for overlays and job discovery).
  countSolid(cx, cy, cz, radius) {
    const r = radius / VS, ci = cx / VS, cj = cy / VS, ck = cz / VS;
    let n = 0;
    for (let k = Math.floor(ck - r); k <= Math.ceil(ck + r); k++) for (let j = Math.floor(cj - r); j <= Math.ceil(cj + r); j++) for (let i = Math.floor(ci - r); i <= Math.ceil(ci + r); i++) {
      if (Math.hypot(i - ci, j - cj, k - ck) <= r && this.getD(i, j, k) > 0) n++;
    }
    return n;
  }

  // ---- persistence: only chunks touched since generation are stored ----
  ownedRange(c, N, CN) { return [c * CHUNK, c === CN - 1 ? N : (c + 1) * CHUNK]; }
  serializeTouched() {
    const out = [];
    for (const key of this.touched) {
      const [a, b, c] = key.split(',').map(Number);
      const [i0, i1] = this.ownedRange(a, this.NX, WORLD.CX), [j0, j1] = this.ownedRange(b, this.NY, WORLD.CY), [k0, k1] = this.ownedRange(c, this.NZ, WORLD.CZ);
      const bytes = [];
      for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const id = this.idx(i, j, k);
        bytes.push(Math.max(-127, Math.min(127, Math.round(this.d[id] / DMAX * 127))) & 255, this.m[id]);
      }
      out.push([key, rleEncode(bytes)]);
    }
    return out;
  }
  applyTouched(list) {
    for (const [key, enc] of list) {
      const [a, b, c] = key.split(',').map(Number);
      const [i0, i1] = this.ownedRange(a, this.NX, WORLD.CX), [j0, j1] = this.ownedRange(b, this.NY, WORLD.CY), [k0, k1] = this.ownedRange(c, this.NZ, WORLD.CZ);
      const bytes = rleDecode(enc);
      let p = 0;
      for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const id = this.idx(i, j, k);
        const q = bytes[p++]; this.d[id] = ((q << 24) >> 24) / 127 * DMAX; this.m[id] = bytes[p++];
      }
      this.touched.add(key);
      this.markDirty(i0, j0, k0, i1 - 1, j1 - 1, k1 - 1);
    }
  }
}

export const chunkKey = (a, b, c) => a + ',' + b + ',' + c;

// Run-length encoding of byte pairs → base64 string.
function rleEncode(bytes) {
  const out = [];
  for (let p = 0; p < bytes.length;) {
    const a = bytes[p], b = bytes[p + 1];
    let n = 1;
    while (n < 255 && p + n * 2 < bytes.length && bytes[p + n * 2] === a && bytes[p + n * 2 + 1] === b) n++;
    out.push(n, a, b); p += n * 2;
  }
  let s = ''; for (let i = 0; i < out.length; i++) s += String.fromCharCode(out[i]);
  return typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64');
}
function rleDecode(str) {
  const s = typeof atob === 'function' ? atob(str) : Buffer.from(str, 'base64').toString('binary');
  const out = [];
  for (let i = 0; i < s.length; i += 3) { const n = s.charCodeAt(i), a = s.charCodeAt(i + 1), b = s.charCodeAt(i + 2); for (let r = 0; r < n; r++) out.push(a, b); }
  return out;
}
