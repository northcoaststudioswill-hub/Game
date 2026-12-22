/**
 * The sewing room: turns surfaces into one skinned garment mesh.
 *
 * Everything a person wears (cloth, leather, buttons, buckles) goes into a single geometry with
 * per-vertex material: `matp` = roughness, metalness, sheen, texture (0..1 weave strength,
 * 1..2 leather grain) and `pat` = a second colour plus a pattern number drawn in the shader
 * (stripes, checks, stitching...), so edges stay sharp at any distance and an outfit is one draw.
 */
import * as THREE from 'three';
import { DETAIL, dn } from './geom.js';
import { sstep, lerp } from './form.js';

const PI = Math.PI;
export const FAR = () => DETAIL.k < 1;

/** Cloth and hardware finishes: [roughness, metalness, sheen, texture]. */
export const STUFF = {
  linen: [0.92, 0, 0.12, 0.55], cotton: [0.86, 0, 0.18, 0.4], wool: [0.96, 0, 0.55, 1.0], felt: [0.98, 0, 0.6, 0.35],
  velvet: [0.8, 0, 1.6, 0.25], silk: [0.42, 0, 0.5, 0.12], knit: [0.97, 0, 0.4, 0.95],
  leather: [0.5, 0, 0, 1.7], suede: [0.88, 0, 0.35, 1.45], polish: [0.27, 0, 0, 1.18], rubber: [0.8, 0, 0, 1.1],
  brass: [0.3, 0.95, 0, 0], steel: [0.38, 0.9, 0, 0.02], horn: [0.35, 0, 0, 0], paper: [0.95, 0, 0, 0.1], wood: [0.6, 0, 0, 1.25], glow: [0.2, 0, 3, 0],
};
export const PATTERN = { none: 0, stitch: 1, stripe: 2, check: 3, pin: 4, tick: 5, herring: 6, dots: 7, band: 8, lined: 9 };

/** A finish: base colour, stuff, optional pattern in a second colour, uv scale of the pattern. */
export function finish(color, stuff = 'cotton', pattern = 'none', alt = null) {
  const c = new THREE.Color(color);
  return { c, m: STUFF[stuff] || STUFF.cotton, alt: alt ? new THREE.Color(alt) : c, p: PATTERN[pattern] || 0 };
}
/** The same cloth with another colour on its inside: a coat that opens as its owner walks shows it. */
export const lined = (f, color) => (f.p ? f : { ...f, p: PATTERN.lined, alt: new THREE.Color(color) });
export const shade = (f, k) => ({ ...f, c: f.c.clone().multiplyScalar(k) });

const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), vN = new THREE.Vector3(), vU = new THREE.Vector3();

export class Cloth {
  constructor(rig) {
    this.rig = rig; this.n = 0; this.m = 0; this.cap = 0; this.icap = 1 << 16;
    this.ix = new Uint32Array(this.icap);
    const self = this;
    this.idx = { get length() { return self.m; }, push(...a) { if (self.m + a.length > self.icap) { const o = self.ix; self.ix = new Uint32Array((self.icap *= 2)); self.ix.set(o); } for (let i = 0; i < a.length; i++) self.ix[self.m++] = a[i]; } };
    this._grow(1 << 14);
  }
  _grow(cap) {
    for (const [k, w, T] of [['pos', 3, Float32Array], ['nor', 3, Float32Array], ['uv', 2, Float32Array], ['col', 3, Float32Array], ['mat', 4, Float32Array], ['pat', 4, Float32Array], ['si', 4, Uint16Array], ['sw', 4, Float32Array]]) { const o = this[k]; this[k] = new T(cap * w); if (o) this[k].set(o); }
    this.cap = cap;
  }
  get count() { return this.n; }
  /** w: flat list [bone, weight, bone, weight...] (unsorted, any sum). */
  vert(p, u, v, f, k, w) {
    if (this.n === this.cap) this._grow(this.cap * 2);
    const i = this.n++, i3 = i * 3, i4 = i * 4, { pos, uv, col, mat, pat, si, sw } = this;
    pos[i3] = p.x; pos[i3 + 1] = p.y; pos[i3 + 2] = p.z; uv[i * 2] = u; uv[i * 2 + 1] = v;
    col[i3] = f.c.r * k; col[i3 + 1] = f.c.g * k; col[i3 + 2] = f.c.b * k;
    mat[i4] = f.m[0]; mat[i4 + 1] = f.m[1]; mat[i4 + 2] = f.m[2]; mat[i4 + 3] = f.m[3];
    pat[i4] = f.alt.r * k; pat[i4 + 1] = f.alt.g * k; pat[i4 + 2] = f.alt.b * k; pat[i4 + 3] = f.p;
    // four strongest influences, merged and normalised
    const index = this.rig.index;
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, q0 = 0, q1 = 0, q2 = 0, q3 = 0;
    for (let a = 0; a < w.length; a += 2) {
      const x = w[a + 1]; if (x < 0.004) continue;
      const n = index[w[a]];
      if (q0 > 0 && b0 === n) q0 += x; else if (q1 > 0 && b1 === n) q1 += x; else if (q2 > 0 && b2 === n) q2 += x; else if (q3 > 0 && b3 === n) q3 += x;
      else if (q0 <= q1 && q0 <= q2 && q0 <= q3) { if (x > q0) { q0 = x; b0 = n; } }
      else if (q1 <= q2 && q1 <= q3) { if (x > q1) { q1 = x; b1 = n; } }
      else if (q2 <= q3) { if (x > q2) { q2 = x; b2 = n; } }
      else if (x > q3) { q3 = x; b3 = n; }
    }
    // strongest first: the pushout decides which limb a vertex belongs to by its first bone
    let t;
    if (q1 > q0) { t = q0; q0 = q1; q1 = t; t = b0; b0 = b1; b1 = t; }
    if (q2 > q0) { t = q0; q0 = q2; q2 = t; t = b0; b0 = b2; b2 = t; }
    if (q3 > q0) { t = q0; q0 = q3; q3 = t; t = b0; b0 = b3; b3 = t; }
    const sum = q0 + q1 + q2 + q3 || 1;
    si[i4] = b0; si[i4 + 1] = b1; si[i4 + 2] = b2; si[i4 + 3] = b3; sw[i4] = q0 / sum; sw[i4 + 1] = q1 / sum; sw[i4 + 2] = q2 / sum; sw[i4 + 3] = q3 / sum;
    return i;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }

  /**
   * A sheet of (nu + 1) x (nv + 1) points. f(i, j, o) fills o: p, u, v (metres), w, k (shade),
   * f (finish). skip(i, j): leave this quad out. closed: column nu meets column 0.
   * Winding: +u x +v points outward when flip is false.
   */
  sheet(nu, nv, f, { closed = false, skip = null, flip = false, fin = null } = {}) {
    const w1 = nu + 1, at = new Int32Array(w1 * (nv + 1)).fill(-1), start = this.m;
    const o = { p: new THREE.Vector3(), u: 0, v: 0, w: null, k: 1, f: fin };
    const get = (i, j) => { o.k = 1; o.f = fin; f(i, j, o); return { p: o.p.clone(), w: o.w }; };
    const id = (i, j) => { const q = j * w1 + i; if (at[q] < 0) { o.k = 1; o.f = fin; f(i, j, o); at[q] = this.vert(o.p, o.u, o.v, o.f, o.k, o.w); } return at[q]; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      if (skip && skip(i, j)) continue;
      const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1);
      if (flip) this.idx.push(a, c, b, b, c, d); else this.idx.push(a, b, c, b, d, c);
    }
    this.normals(start);
    if (closed) for (let j = 0; j <= nv; j++) this.weld(at[j * (nu + 1)], at[j * (nu + 1) + nu]);
    return { at, get, nu, nv };
  }
  /** Smooth normals for the triangles added since `start`. */
  normals(start) {
    const { pos, nor, ix: idx, m: end } = this;
    for (let t = start; t < end; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
      const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      nor[a] += nx; nor[a + 1] += ny; nor[a + 2] += nz; nor[b] += nx; nor[b + 1] += ny; nor[b + 2] += nz; nor[c] += nx; nor[c + 1] += ny; nor[c + 2] += nz;
    }
  }
  weld(a, b) {
    if (a < 0 || b < 0 || a === b) return;
    const n = this.nor;
    for (let c = 0; c < 3; c++) n[a * 3 + c] = n[b * 3 + c] = n[a * 3 + c] + n[b * 3 + c];
  }

  /** A round cord (piping, laces, straps' edges) along points, with weights per point. */
  cord(pts, ws, r, fin, { closed = false, sides = 5, flat = 1, k = 1, ends = true } = {}) {
    const n = pts.length; if (n < 2) return;
    sides = FAR() ? 3 : sides;
    const T = new THREE.Vector3(), N = new THREE.Vector3(0, 1, 0), B = new THREE.Vector3(), p = new THREE.Vector3();
    const start = this.idx.length, rows = [];
    let s = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      T.subVectors(b, a).normalize();
      if (i === 0) { N.set(0, 1, 0); if (Math.abs(T.y) > 0.9) N.set(1, 0, 0); }
      N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      if (i) s += pts[i].distanceTo(pts[i - 1]);
      const rr = (typeof r === 'function' ? r(i / (n - 1)) : r) * (!closed && ends && (i === 0 || i === n - 1) ? 0.55 : 1), row = [];
      for (let q = 0; q < sides; q++) {
        const a2 = (q / sides) * 2 * PI;
        p.copy(pts[i]).addScaledVector(N, Math.cos(a2) * rr).addScaledVector(B, Math.sin(a2) * rr * flat);
        row.push(this.vert(p, s, (q / sides) * rr * 6, fin, k, ws[i]));
      }
      rows.push(row);
    }
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) for (let q = 0; q < sides; q++) {
      const A = rows[i], C = rows[(i + 1) % n], q1 = (q + 1) % sides;
      this.idx.push(A[q], A[q1], C[q], A[q1], C[q1], C[q]);
    }
    if (!closed) for (const [row, f] of [[rows[0], 0], [rows[n - 1], 1]]) for (let q = 1; q < sides - 1; q++) f ? this.idx.push(row[0], row[q], row[q + 1]) : this.idx.push(row[0], row[q + 1], row[q]);
    this.normals(start);
  }

  /** Any three.js geometry (in bind space unless m is given), rigidly or softly weighted. */
  solid(geo, fin, w, m = null, k = 1) {
    if (m) geo.applyMatrix4(m);
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, base = this.count;
    for (let i = 0; i < P.count; i++) {
      const v = this.vert(vC.fromBufferAttribute(P, i), U ? U.getX(i) * 0.1 : 0, U ? U.getY(i) * 0.1 : 0, fin, k, w);
      this.nor[v * 3] = N.getX(i); this.nor[v * 3 + 1] = N.getY(i); this.nor[v * 3 + 2] = N.getZ(i);
    }
    const ix = geo.index, n = ix ? ix.count : P.count;
    for (let i = 0; i < n; i++) this.idx.push(base + (ix ? ix.getX(i) : i));
    geo.dispose();
  }

  geometry() {
    const g = new THREE.BufferGeometry(), n = this.n, A = (k, w) => new THREE.BufferAttribute(this[k].slice(0, n * w), w), nor = this.nor;
    for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
    g.setAttribute('position', A('pos', 3)); g.setAttribute('normal', A('nor', 3)); g.setAttribute('uv', A('uv', 2));
    g.setAttribute('color', A('col', 3)); g.setAttribute('matp', A('mat', 4)); g.setAttribute('pat', A('pat', 4));
    g.setAttribute('skinIndex', A('si', 4)); g.setAttribute('skinWeight', A('sw', 4));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.ix.slice(0, this.m) : new Uint16Array(this.ix.subarray(0, this.m)), 1));
    return g;
  }
}

/* ------------------------------------------------------------------------ */
/* Pieces on a surface                                                      */
/* ------------------------------------------------------------------------ */

/**
 * A surface: { at(a, b, out) -> point, w(a, b, p) -> weights }. normal() is measured, with +a x +b
 * outward (or flipped).
 */
export class Surface {
  constructor(at, w, sign = 1) { this.at = at; this.w = w; this.sign = sign; }
  normal(a, b, out, e = 0.012) {
    this.at(a - e, b, vA); this.at(a + e, b, vB); const u = vU.subVectors(vB, vA);
    this.at(a, b - e, vA); this.at(a, b + e, vC); vC.sub(vA);
    return out.crossVectors(u, vC).multiplyScalar(this.sign).normalize();
  }
  /** Surface angle that covers `m` metres sideways at (a, b). */
  span(a, b, m) { this.at(a - 0.02, b, vA); this.at(a + 0.02, b, vB); return m * 0.04 / Math.max(1e-4, vA.distanceTo(vB)); }
}

/**
 * A finished edge or applied band along a line on a surface: raised, rounded, with real thickness.
 * line(t) -> [a, b]; width in metres toward `side` (+1 left of travel seen from outside, -1 right).
 */
export function band(C, S, line, width, n, fin, { side = 1, lift = 0.0018, k = 1, from = 0, taper = null, closed = false } = {}) {
  n = dn(n, 3); if (FAR()) lift = Math.max(lift, 0.0055); // few corners: clear of the cloth's own chords
  const prof = FAR() ? [[0, 1], [1, 1]] : width > 0.012 ? [[-0.015, -0.6], [0.02, 1], [0.5, 1.12], [0.98, 1], [1.02, -0.5]] : [[-0.03, -0.6], [0.08, 1], [0.92, 1], [1.05, -0.5]];
  const P = [], N = [], W = [], q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const [a, b] = line(i / n); P.push(S.at(a, b, new THREE.Vector3())); N.push(S.normal(a, b, new THREE.Vector3())); W.push(S.w(a, b, P[i])); }
  const T = new THREE.Vector3(), B = new THREE.Vector3(); let s = 0;
  const Bs = P.map((p, i) => { T.subVectors(P[closed ? (i + 1) % n : Math.min(n, i + 1)], P[closed ? (i + n - 1) % n : Math.max(0, i - 1)]).normalize(); return new THREE.Vector3().crossVectors(N[i], T).multiplyScalar(side).normalize(); });
  void B;
  C.sheet(n, prof.length - 1, (i, j, o) => {
    const [x, y] = prof[j], wd = width * (taper ? taper(i / n) : 1);
    o.p.copy(P[i]).addScaledVector(Bs[i], from + x * wd).addScaledVector(N[i], y * lift);
    s = i ? s : 0;
    o.u = i / n * (P.length ? P[0].distanceTo(P[Math.min(n, 1)]) * n : 1); o.v = x * width; o.w = W[i]; o.k = k * (j === 0 || j === prof.length - 1 ? 0.7 : 1);
    void q;
  }, { fin, flip: side < 0, closed });
}

/** A patch or pocket: a small raised rectangle lying on the surface. da/db: half extents in surface units. */
export function patch(C, S, a, b, da, db, fin, { lift = 0.002, na = 3, nb = 3, rot = 0, k = 1, round = 0.2, edge = null } = {}) {
  if (FAR()) { na = 1; nb = 1; }
  const N = new THREE.Vector3(), c = Math.cos(rot), s = Math.sin(rot);
  const nu = na + 2, nv = nb + 2; // skirted by a rim that goes down into the cloth
  const co = (i, n) => { const t = Math.min(1, Math.max(0, (i - 1) / (n - 2))); return t * 2 - 1; };
  C.sheet(nu, nv, (i, j, o) => {
    let x = co(i, nu), y = co(j, nv);
    if (Math.abs(x) === 1 && Math.abs(y) === 1) { x *= 1 - round * 0.35; y *= 1 - round * 0.35; }
    const rim = i === 0 || j === 0 || i === nu || j === nv;
    const g = rim ? 1.03 : 1, xa = x * g * da, yb = y * g * db;
    const A = a + xa * c - yb * s * (da / db), Bb = b + yb * c + xa * s * (db / da);
    S.at(A, Bb, o.p); S.normal(A, Bb, N); o.p.addScaledVector(N, rim ? -0.001 : lift);
    o.u = x * 0.03; o.v = y * 0.03; o.w = S.w(A, Bb, o.p); o.k = rim ? k * 0.75 : k;
  }, { fin });
  if (edge && !FAR()) {
    const P = [], W = [], sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let e = 0; e < 4; e++) for (let i = 0; i < 4; i++) {
      const t = i / 4, x = lerp(sq[e][0], sq[(e + 1) % 4][0], t) * (i ? 1 : 0.95), y = lerp(sq[e][1], sq[(e + 1) % 4][1], t) * (i ? 1 : 0.95), A = a + x * da * c - y * db * s * (da / db), B = b + y * db * c + x * da * s * (db / da);
      const p = S.at(A, B, new THREE.Vector3()); p.addScaledVector(S.normal(A, B, N), lift + 0.0008); P.push(p); W.push(S.w(A, B, p));
    }
    C.cord(P, W, 0.0022, edge, { closed: true, sides: 4 });
  }
}

const mBtn = new THREE.Matrix4(), qBtn = new THREE.Quaternion(), zAx = new THREE.Vector3(0, 0, 1), one = new THREE.Vector3(1, 1, 1);
/** Matrix that puts +Z along the surface normal at (a, b). */
export function seatOn(S, a, b, lift = 0, out = new THREE.Matrix4()) {
  const p = S.at(a, b, new THREE.Vector3()), n = S.normal(a, b, vN);
  qBtn.setFromUnitVectors(zAx, n); p.addScaledVector(n, lift);
  return out.compose(p, qBtn, one);
}
export function button(C, S, a, b, r, fin, lift = 0.0015) {
  if (FAR()) return;
  const g = new THREE.LatheGeometry([[r * 0.98, -r * 0.3], [r, 0], [r * 0.86, r * 0.28], [r * 0.6, r * 0.2], [0.0001, r * 0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 9);
  g.rotateX(PI / 2);
  const m = seatOn(S, a, b, lift, mBtn);
  C.solid(g, fin, S.w(a, b, vA.setFromMatrixPosition(m)), m);
}

/** Gentle cloth noise: a few directional wrinkles, cheap and seeded. */
export function wrinkle(x, y, z, s) {
  return Math.sin(x * 61 + y * 23 + s) * 0.5 + Math.sin(y * 47 - z * 58 + s * 1.7) * 0.35 + Math.sin(x * 29 - y * 71 + z * 37 + s * 2.3) * 0.3;
}
export { sstep, lerp };
