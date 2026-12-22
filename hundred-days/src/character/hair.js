/**
 * Sculpted hair and beards.
 *
 * Hair is built the way a doll maker would: a lacquered cap fitted to the skull with a real hairline,
 * then separate locks laid over it, each a tapered, grooved strip combed along the head from a parting
 * to its hem, some of them left free. Everything is placed in head coordinates (angle u, height Y), so
 * it fits any head, and flattens itself under a hat.
 */
import * as THREE from 'three';
import { dn, DETAIL, sphere, torus, xf } from './geom.js';
import { METAL_COLORS } from './materials.js';
import { makeRng } from '../core/rng.js';
import { PI, gs, sst, mix, clamp, base, surface, outward, jawY, solveU } from './headform.js';

const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), NN = new THREE.Vector3();
const dirOf = (u, Y) => { const r = Math.sqrt(Math.max(0, 1 - Y * Y)); return new THREE.Vector3(r * Math.sin(u), Y, r * Math.cos(u)); };
const slerp = (a, b, t) => { const c = clamp(a.dot(b), -1, 1), o = Math.acos(c); if (o < 1e-3) return a.clone(); const s = Math.sin(o); return a.clone().multiplyScalar(Math.sin((1 - t) * o) / s).addScaledVector(b, Math.sin(t * o) / s); };

const LONG = new Set(['bob', 'long', 'curls', 'cloud']);
const hatOf = (dna) => dna.outfit.find((g) => g.type === 'hat');
export function earsHidden(dna) {
  const h = hatOf(dna)?.style;
  return LONG.has(dna.hair.style) || h === 'shawl' || h === 'kerchief' || h === 'bonnet';
}

class Comb {
  constructor(pb, L, dna) {
    this.pb = pb; this.L = L; this.dna = dna; this.r = makeRng(dna.seed * 7 + 13);
    this.color = new THREE.Color(dna.hair.color);
    this.mat = dna.hair.finish === 'metal' ? 'metal' : 'lacquer';
    this.far = DETAIL.k < 1; this.bone = 'head';
  }
  /** Point over the scalp at direction s, `off` head-widths out; hats press everything flat. */
  over(s, off) {
    const L = this.L, u = Math.atan2(s.x, s.z), Y = s.y;
    if (L.hat && Y > L.hat(u) - 0.1) off = Math.min(off, mix(0.09, 0.025, sst(-0.1, 0.02, Y - L.hat(u))));
    base(L, u, Y, A); outward(L, A, NN);
    return A.clone().addScaledVector(NN, off * L.W);
  }
  /** Point hanging free: straight down from the widest part of the head. */
  hang(u, Y, off, cling = 0) {
    const L = this.L; base(L, u, Math.max(Y, 0.02), A); const y = L.c.y + Y * L.Hh;
    if (cling && Y < 0.02) { base(L, u, Math.max(-0.95, Y), B); A.lerp(B, cling); }
    const k = Math.hypot(A.x, A.z) || 1, f = 1 + (off * L.W) / k;
    return new THREE.Vector3(A.x * f, y, A.z * f);
  }
  shade(k) { return this.color.clone().multiplyScalar(k); }

  /** Lacquer cap from the hairline edge(u) to the crown, `off(u, Y, t)` thick. */
  cap(edge, off, { k = 0.72, grooves = 0, nu = 64, nv = 12, hem = 0.02 } = {}) {
    const L = this.L; nu = dn(nu, 20); nv = dn(nv, 5);
    const pos = [], uv = [], idx = [], s = new THREE.Vector3();
    for (let j = -1; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = -PI + (2 * PI * i) / nu, y0 = edge(u), t = Math.max(0, j) / nv, a0 = Math.asin(clamp(y0, -1, 1)), Y = Math.sin(a0 + (PI / 2 - a0) * t);
      let o = j < 0 ? -0.02 : off(u, Y, t) * (j === 0 ? 0.55 : 1) + (grooves ? 0.006 * Math.sin(u * grooves) : 0);
      s.copy(dirOf(u, Y - (j < 0 ? hem : 0))); const p = this.over(s, o); pos.push(p.x, p.y, p.z); uv.push((i / nu) * 14, t * 1.4);
    }
    const row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = j * row + i; idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); }
    this.emit(pos, uv, idx, this.shade(k), nu);

  }
  emit(pos, uv, idx, color, closed = 0, tag = 'hair', tint = null) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (closed) { const n = g.attributes.normal; for (let i = 0; i < n.count; i += closed + 1) { const j = i + closed; A.fromBufferAttribute(n, i).add(B.fromBufferAttribute(n, j)).normalize(); n.setXYZ(i, A.x, A.y, A.z); n.setXYZ(j, A.x, A.y, A.z); } }
    if (this.bone === 'jaw') g.translate(-this.L.jawAt.x, -this.L.jawAt.y, -this.L.jawAt.z); // parts live in their bone's space
    const L = this.L, soft = this.bone === 'head' && { bone: 'hair', w: (x, y, z) => sst(0.25, -0.6, (y - L.c.y) / L.Hh) * mix(0.45, 1, sst(0.5, -0.4, (z - L.c.z) / L.D)) };
    this.pb.add(g, this.bone, this.mat, color, { tag, wear: 0.35, grime: 0.5, soft, tint });
  }
  /** One lock: a tapered, ridged strip along pts (Vector3), w wide and th thick (head-widths). */
  lock(pts, w, th, { root = 0.45, tip = 0.04, k = 0, face = null, seg = 12, belly = 0.4, twist = 0 } = {}) {
    const L = this.L, W = L.W, n = dn(seg, 4), curve = new THREE.CatmullRomCurve3(pts), P = curve.getSpacedPoints(n);
    const cr = this.far ? [[-1, 0], [0, 1], [1, 0], [0, -0.5]] : [[-1, 0], [-0.62, 0.72], [-0.2, 0.9], [0.05, 1.08], [0.35, 0.86], [0.7, 0.7], [1, 0], [0, -0.45]];
    const m = cr.length, pos = [], uv = [], idx = [], len = curve.getLength() / (0.9 * W);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize();
      if (face) NN.copy(face); else outward(L, P[i], NN);
      B.crossVectors(T, NN).normalize(); NN.crossVectors(B, T).normalize();
      if (twist) { const a = twist * t; A.copy(B); B.multiplyScalar(Math.cos(a)).addScaledVector(NN, Math.sin(a)); NN.multiplyScalar(Math.cos(a)).addScaledVector(A, -Math.sin(a)); }
      const prof = t < belly ? mix(root, 1, Math.sin((t / belly) * PI * 0.5)) : mix(tip, 1, Math.pow(Math.cos(((t - belly) / (1 - belly)) * PI * 0.5), 0.8));
      for (let c = 0; c <= m; c++) { const [x, y] = cr[c % m]; A.copy(P[i]).addScaledVector(B, x * w * 0.5 * W * prof).addScaledVector(NN, y * th * W * (0.35 + 0.65 * prof)); pos.push(A.x, A.y, A.z); uv.push((c < 7 ? (x + 1) * 0.5 : 0.5) * Math.max(0.6, w * 2.4), t * len); }
    }
    const row = m + 1;
    for (let i = 0; i < n; i++) for (let c = 0; c < m; c++) { const a = i * row + c; idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1); }
    this.emit(pos, uv, idx, this.shade(k || 0.86 + this.r.next() * 0.38), m);
  }
  /**
   * One fall of hair from u0 to u1, parted at part(u) and cut at height hem(u): a thick sheet that keeps its shape,
   * combed into n soft locks that open towards the ends and turn under at the hem. It swings with the bone 'hair'.
   */
  drape(u0, u1, part, hem, { lift, turn = 0.12, n = 20, depth = 0.04 } = {}) {
    const L = this.L, W = L.W, nu = this.far ? 26 : n * 6, rows = this.far ? [0, 0.34, 0.7, 1, 1.5] : [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.95, 1, 1.05, 1.14, 1.55], m = rows.length, pos = [], uv = [], idx = [], tint = [];
    const cut = Array.from({ length: n + 2 }, () => this.r.next()), P = new THREE.Vector3();
    for (let i = 0; i <= nu; i++) {
      const q = i / nu, u = mix(u0, u1, q), h = hem(u), s0 = dirOf(...part(u)), s1 = dirOf(u, 0.2), split = 0.5;
      for (let j = 0; j < m; j++) {
        const t = rows[j], x = Math.min(1, t), bend = 0.35 * Math.sin(q * 9 + 1) * (1 - x), f = q * n + bend, k = Math.floor(f), g = f - k, w = cut[clamp(k, 0, n)], r = Math.pow(Math.sin(PI * clamp(g, 0, 1)), 0.55), open = 0.3 + 0.7 * x;
        const o = lift(Math.min(1, x / split), u) + depth * open * (r - 0.6) + 0.02 * (w - 0.5) * open, inner = t > 1 ? (t - 1) * 1.0 : 0;
        if (x <= split) P.copy(this.over(slerp(s0, s1, x / split).normalize(), o));
        else { const d = (x - split) / (1 - split), Y = mix(0.2, h - 0.055 * (w - 0.35) - 0.03 * (r - 0.6), d); const edge = sst(0, 0.16, Math.min(q, 1 - q)); P.copy(this.hang(u, Y + inner, o + 0.02 * Math.sin(PI * d) - turn * mix(0.45, 1, edge) * Math.pow(d, 3.2) - (t > 1 ? 0.07 * edge : 0))); }
        pos.push(P.x, P.y, P.z); uv.push(u * 1.25 + 0.1 * bend, x * 1.3); tint.push((t > 1.01 ? 0.4 : 0.62 + 0.5 * r) * (0.9 + 0.2 * w));
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
    this.emit(pos, uv, idx, this.shade(1.05), 0, 'hair', Float32Array.from(tint));
  }
  /** Points combed over the scalp from (u0,Y0) to (u1,Y1). lift(t) = height off the skull. */
  path(a, b, lift, n = 6) { const s0 = dirOf(...a), s1 = dirOf(...b), o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push(this.over(slerp(s0, s1, t).normalize(), lift(t))); } return o; }
  /** A run of locks: f(q, i) -> args for lock(). Crowd heads get a few broad ones. */
  run(n, f) { const m = this.far ? Math.max(3, Math.round(n * 0.45)) : n, wide = this.far ? (n / m) * 0.92 : 1; for (let i = 0; i < m; i++) { const q = m === 1 ? 0.5 : i / (m - 1), a = f(q, i); if (a) this.lock(a[0], a[1] * wide, a[2], a[3]); } }
  /** Plait along a line of points. */
  plait(pts, w, n) {
    const c = new THREE.CatmullRomCurve3(pts); n = this.far ? Math.round(n * 0.5) : n;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, s = i % 2 ? 1 : -1; c.getPointAt(t, A); c.getTangentAt(t, T); outward(this.L, A, NN); B.crossVectors(T, NN).normalize(); NN.crossVectors(B, T);
      const k = (1 - 0.45 * t) * w * this.L.W, p = A.clone(), a = p.clone().addScaledVector(B, s * k * 0.62).addScaledVector(T, -k * 0.75).addScaledVector(NN, -k * 0.1), m = p.clone().addScaledVector(B, s * k * 0.34).addScaledVector(NN, k * 0.42), e = p.clone().addScaledVector(B, -s * k * 0.3).addScaledVector(T, k * 0.85).addScaledVector(NN, -k * 0.05);
      this.lock([a, m, e], 0.8 * (k / this.L.W), 0.34 * (k / this.L.W), { root: 0.5, tip: 0.35, seg: 7, face: NN.clone() });
    }
  }
  /** One curl lying on the head around point p. */
  curl(p, n, r, turns = 1.35, flip = 1) {
    const e1 = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize(), e2 = new THREE.Vector3().crossVectors(n, e1), pts = [], a0 = this.r.next() * 6;
    for (let i = 0; i <= 9; i++) { const t = i / 9, a = a0 + flip * t * turns * PI * 2, q = r * (1 - 0.72 * t) * this.L.W; pts.push(p.clone().addScaledVector(e1, Math.cos(a) * q).addScaledVector(e2, Math.sin(a) * q).addScaledVector(n, (0.1 + 0.55 * t) * r * this.L.W)); }
    this.lock(pts, r * 0.85, r * 0.42, { root: 0.5, tip: 0.3, seg: this.far ? 12 : 11, face: n });
  }
}

/** Hairline: front, temple, before the ear, behind the ear, nape. */
const hairline = (front, side = 0.1, nape = -0.36, temple = 0.36) => (u) => {
  const a = Math.abs(u), k = [[0, front], [0.55, front - 0.01], [0.95, temple], [1.25, side], [1.5, side - 0.06], [1.85, side - 0.02], [2.25, mix(side, nape, 0.7)], [2.7, nape], [3.2, nape]];
  let i = 0; while (i < k.length - 2 && a > k[i + 1][0]) i++;
  return mix(k[i][1], k[i + 1][1], sst(k[i][0], k[i + 1][0], a));
};

const STYLES = {
  none(c) { // bare porcelain: a fitted crown seam and a row of pins
    const L = c.L, met = METAL_COLORS[c.dna.finish.metal], n = c.far ? 0 : 7;
    for (let i = 0; i < n; i++) { base(L, 1.82, 0.42 + i * 0.0001, A); const a = -1.05 + (2.1 * i) / (n - 1), s = new THREE.Vector3(Math.sin(a), Math.cos(a), -0.24).normalize(); base(L, Math.atan2(s.x, s.z), s.y, A); c.pb.add(xf(sphere(0.026 * L.W, 8, 6), A.toArray()), 'head', 'metal', met, { tag: 'hair' }); }
  },
  cropped(c) {
    const e = hairline(0.53, 0.08, -0.36, 0.38);
    c.cap(e, (u, Y) => 0.025 + 0.05 * sst(0.4, 1, Y), { k: 0.8 });
    // crown to hem, short and close, brushed forward over the brow
    c.run(13, (q) => { const u = -1.25 + 2.5 * q; return [c.path([u * 0.8 + 0.9, 0.9], [u - 0.12, e(u) + 0.02 + 0.025 * Math.sin(u * 9)], (t) => 0.06 + 0.06 * Math.sin(PI * t) - 0.02 * t), 0.27, 0.045, { root: 0.6, tip: 0.08, belly: 0.5 }]; });
    c.run(13, (q) => { const u = PI + (q - 0.5) * 3.6, m = Math.atan2(Math.sin(u), Math.cos(u)); return [c.path([u, 0.92], [u, mix(0.92, e(m), 0.62)], (t) => 0.06), 0.36, 0.035, { root: 0.6, tip: 0.12 }]; });
    c.run(13, (q) => { const u = PI + (q - 0.5) * 3.7, m = Math.atan2(Math.sin(u), Math.cos(u)); return [c.path([u, mix(0.9, e(m), 0.42)], [u + 0.05, e(m) + 0.02], (t) => 0.05 - 0.03 * t), 0.36, 0.032, { root: 0.4, tip: 0.2 }]; });
  },
  tousled(c) {
    const e = hairline(0.52, 0.02, -0.42, 0.34), r = c.r;
    c.cap(e, (u, Y) => 0.08 + 0.1 * sst(0.2, 1, Y), { k: 0.7 });
    for (const [n, y0, y1, l, w] of [[13, 0.55, -0.02, 0.1, 0.3], [11, 0.82, 0.38, 0.2, 0.32], [8, 0.97, 0.7, 0.26, 0.34]]) c.run(n, (q, i) => {
      const u = -PI + 2 * PI * (q * (n - 1) / n) + r.range(-0.15, 0.15), a = Math.abs(u), hem = a < 1.0 ? Math.max(y1, 0.36) : Math.max(y1, e(u) - 0.04), sw = r.range(0.15, 0.6) * (i % 3 ? 1 : -1);
      const p = c.path([u, y0], [u + sw, hem], (t) => 0.08 + l * Math.sin(PI * Math.min(1, t * 1.15)) + 0.02), tip = p[p.length - 1];
      outward(c.L, tip, NN); tip.addScaledVector(NN, r.range(0.05, 0.2) * c.L.W * (c.L.hat ? 0.2 : 1));
      return [p, w * r.range(0.8, 1.15), 0.07, { root: 0.5, tip: 0.03 }];
    });
  },
  bob(c) { // chin length, cut in one line that climbs to the nape, turned under, with a full fringe
    const e = (u) => mix(0.36, -0.4, sst(0.82, 1.05, Math.abs(u)));
    c.cap(e, (u, Y) => 0.08 + 0.05 * sst(0, 0.8, Y) + 0.05 * sst(0.9, 1.3, Math.abs(u)), { k: 0.55 });
    const back = (u) => sst(1.0, 2.9, u < PI ? u : 2 * PI - u), hem = (u) => mix(-0.74, -0.5, back(u));
    c.drape(0.97, 2 * PI - 0.97, (u) => [u < PI ? 0.35 : -0.35, 0.93], hem, { lift: (t, u) => 0.13 + 0.12 * Math.sin(PI * 0.5 * t) + 0.03 * back(u) * t, turn: 0.13, n: 23 });
    // a few loose locks over it, so that the line of the cut is not a helmet's
    const over = (u, len, o) => { const top = c.path([u < PI ? 0.6 : -0.6, 0.9], [u, 0.2], (t) => 0.16 + 0.1 * Math.sin(PI * 0.5 * t), 4); top.push(c.hang(u + 0.03, -0.12, 0.285 + o), c.hang(u + 0.05, hem(u) + 0.2, 0.3 + o), c.hang(u + 0.02, hem(u) - len, 0.19 + o)); return top; };
    if (!c.far) for (const [u, len, w] of [[1.3, 0.03, 0.17], [1.75, 0.03, 0.15], [2.45, 0.04, 0.17], [3.5, 0.05, 0.14], [4.1, 0.02, 0.18], [4.75, 0.05, 0.14], [5.02, 0.03, 0.17]]) c.lock(over(u, len, -0.025), w, 0.035, { root: 0.4, tip: 0.18, belly: 0.5, k: 1.12, seg: 14 });
    c.run(9, (q) => { const u = -0.92 + 1.84 * q; return [c.path([u * 0.45, 0.95], [u, 0.31 + 0.03 * Math.cos(u * 3)], (t) => 0.13 + 0.1 * Math.sin(PI * 0.62 * t)), 0.29, 0.06, { root: 0.6, tip: 0.55, belly: 0.6 }]; });
    if (c.dna.id === 'ilse' && !c.L.hat) STYLES.clasp(c);
  },
  long(c) { // parted, waved, past the shoulders behind
    const e = hairline(0.56, -0.4, -0.5, 0.3);
    c.cap((u) => Math.min(e(u), Math.abs(u) > 1.05 ? -0.35 : 1), (u, Y) => 0.09 + 0.05 * sst(0.1, 0.9, Y) - 0.05 * gs(Math.sin(u - 0.25), 0.06) * (Math.cos(u) > 0 ? 1 : 0), { k: 0.7 });
    for (const s of [1, -1]) c.run(9, (q, i) => {
      const u = s * (0.78 + q * 2.36), l = -0.95 - 0.5 * sst(1.3, 2.3, Math.abs(u)), wv = (i % 2 ? 1 : -1) * 0.06, p = c.path([mix(0.18, PI, q * 0.92), 0.99 - 0.36 * gs(q, 0.32)], [u, 0.16], (t) => 0.12 + 0.13 * Math.sin(PI * 0.6 * t), 5);
      p.push(c.hang(u + wv, -0.16, 0.22 + wv, 0.1), c.hang(u - wv, -0.5, 0.22 - wv, 0.25), c.hang(u + wv, mix(-0.5, l, 0.6), 0.25 + wv, 0.3), c.hang(u - wv * 0.5, l, 0.16, 0.3));
      return [p, 0.46, 0.085, { root: 0.45, tip: 0.12, belly: 0.45, seg: 18 }];
    });
  },
  swept(c) { // brushed back off the brow in long waves
    const e = hairline(0.56, 0.06, -0.42, 0.4);
    c.cap(e, (u, Y) => 0.05 + 0.16 * sst(0.45, 0.85, Y) * Math.max(0, Math.cos(u) + 0.4), { k: 0.8 });
    c.run(15, (q) => { const u = -0.95 + 1.9 * q, k = 1 - Math.abs(u) * 0.5; return [c.path([u, e(u) + 0.005], [PI + (0.5 - q) * 1.5, 0.12], (t) => 0.06 + 0.21 * k * Math.sin(PI * Math.pow(t, 0.5)), 8), 0.4, 0.075, { root: 0.4, tip: 0.1, belly: 0.3, seg: 16 }]; });
    for (const s of [1, -1]) c.run(6, (q) => { const u = s * (1.02 + 0.5 * q), Y = mix(0.36, 0.04, q); return [c.path([u, Y], [s * (2.35 + 0.3 * q), mix(0.0, -0.4, q)], (t) => 0.06 + 0.07 * Math.sin(PI * t)), 0.32, 0.06, { root: 0.4, tip: 0.08 }]; });
    c.run(5, (q) => [c.path([PI + (q - 0.5) * 1.5, 0.35], [PI + (q - 0.5) * 1.7, -0.46], (t) => 0.1 + 0.05 * t), 0.34, 0.07, { root: 0.5, tip: 0.1 }]);
  },
  pompadour(c) { // gathered up over a pad, rolled at the back
    STYLES.gathered(c, 0.5, { lift: 0.38, to: [PI, 0.84], n: 17 });
    if (!c.L.hat) c.knot(dirOf(PI, 0.88), 0.36, 0.12);
  },
  bun(c) { const Y = c.L.hat ? -0.02 : 0.42; STYLES.gathered(c, 0.55, { lift: 0.06, to: [PI, Y], n: 15 }); c.knot(dirOf(PI, Y), 0.34, 0.16); if (!c.far) STYLES.strays(c, 4); },
  ponytail(c) {
    const Y = c.L.hat ? 0 : 0.62; STYLES.gathered(c, 0.54, { lift: 0.08, to: [PI, Y], n: 15 });
    const s = c.over(dirOf(PI, Y), 0.12); c.pb.add(xf(torus(0.13 * c.L.W, 0.045 * c.L.W, 6, 14), s.toArray(), [Y > 0.3 ? -40 : -80, 0, 0]), 'head', 'metal', METAL_COLORS[c.dna.finish.metal], { tag: 'hair' });
    c.run(6, (q, i) => { const a = (q - 0.5) * 0.5; return [[s.clone(), c.hang(PI + a, Y + 0.05, 0.42), c.hang(PI + a * 1.6, Y - 0.35, 0.52 + 0.04 * (i % 2)), c.hang(PI + a * 1.3, -0.45, 0.4), c.hang(PI + a * 0.8, -0.85 - 0.1 * (i % 3), 0.42)], 0.3, 0.11, { root: 0.4, tip: 0.05, seg: 14 }]; });
    if (!c.far) STYLES.strays(c, 3);
  },
  braid(c) {
    STYLES.gathered(c, 0.56, { lift: 0.07, to: [PI, -0.1], n: 15 });
    const pts = [c.over(dirOf(PI, -0.02), 0.14), c.hang(PI, -0.4, 0.2, 0.55), c.hang(PI, -0.85, 0.2, 0.45), c.hang(PI - 0.06, -1.35, 0.34, 0.35)];
    c.plait(pts, 0.25, 11);
    c.pb.add(xf(torus(0.085 * c.L.W, 0.035 * c.L.W, 6, 12), pts[3].toArray(), [90, 0, 0]), 'head', 'metal', METAL_COLORS[c.dna.finish.metal], { tag: 'hair' });
  },
  coronet(c) { // a plait worn as a crown
    STYLES.gathered(c, 0.55, { lift: 0.05, to: [PI, 0.15], n: 15 });
    const y = c.L.hat ? 0.02 : 0.68, pts = []; for (let i = 0; i <= 20; i++) { const u = c.L.hat ? 1.6 + (3.1 * i) / 20 : -PI + (2 * PI * i) / 20; pts.push(c.over(dirOf(u, y + 0.07 * Math.cos(u)), 0.15)); }
    c.plait(pts, 0.26, 26);
  },
  crest(c) { // fins of lacquered metal from brow to nape over a shaved head
    const e = hairline(0.5, 0.12, -0.3, 0.36), L = c.L, met = METAL_COLORS[c.dna.finish.metal];
    c.cap(e, () => 0.018, { k: 0.62 });
    const n = c.far ? 6 : 11;
    for (let i = 0; i < n; i++) {
      const a = mix(0.95, -1.35, i / (n - 1)), s = new THREE.Vector3(0, Math.cos(a), Math.sin(a)), h = 0.36 * Math.sin(PI * mix(0.24, 0.95, i / (n - 1))) + 0.06, p = c.over(s, 0), lift = L.hat ? 0.04 : h;
      outward(L, p, NN); const back = new THREE.Vector3(0, -NN.z, NN.y).multiplyScalar(-1), n0 = NN.clone();
      c.mat = i % 2 ? 'metal' : 'lacquer'; const keep = c.color; if (i % 2) c.color = new THREE.Color(met);
      c.lock([p.clone().addScaledVector(back, -0.1 * L.W), p.clone().addScaledVector(n0, lift * 0.75 * L.W).addScaledVector(back, 0.04 * L.W), p.clone().addScaledVector(n0, lift * L.W).addScaledVector(back, 0.36 * L.W)], 0.2, 0.07, { root: 0.9, tip: 0.06, seg: 7, face: back.clone().multiplyScalar(-1).addScaledVector(n0, 0.3).normalize(), k: 1 });
      c.color = keep; c.mat = c.dna.hair.finish === 'metal' ? 'metal' : 'lacquer';
    }
  },
  curls(c) { // ringlets to the jaw
    const r = c.r, e = (u) => mix(0.46, -0.28, sst(0.75, 1.1, Math.abs(u)));
    c.cap(e, (u, Y) => 0.14 + 0.1 * sst(0, 0.8, Y), { k: 0.62 });
    const N = c.far ? 24 : 58, g = PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const Y = 0.98 - 1.5 * (i / N), u = Math.atan2(Math.sin(i * g), Math.cos(i * g)); if (Y < e(u) - 0.12 || (Math.abs(u) < 0.95 && Y < 0.44)) continue;
      const p = Y > 0 ? c.over(dirOf(u, Y), 0.2) : c.hang(u, Y, 0.24, 0.2); outward(c.L, p, NN); c.curl(p, NN.clone(), (c.far ? 0.3 : 0.2) + 0.07 * r.next(), 1.3, r.chance(0.5) ? 1 : -1);
    }
    c.run(12, (q, i) => { const u = 1.02 + q * (2 * PI - 2.04), p = [], R = 0.075; for (let k = 0; k <= 12; k++) { const t = k / 12, a = t * 13 + i; const h = c.hang(u + Math.cos(a) * R, mix(0.0, -0.72 - 0.12 * (i % 2), t), 0.24 + Math.sin(a) * R, 0.3 * t); p.push(h); } return [p, 0.17, 0.07, { root: 0.6, tip: 0.2, seg: 24 }]; });
  },
  cloud(c) { // a full halo of tight curls
    const e = hairline(0.5, 0.02, -0.4, 0.3), H = c.L.hat ? 0.12 : 0.42, r = c.r;
    c.cap(e, (u, Y, t) => { const k = Math.pow(Math.sin(PI * 0.5 * Math.min(1, t * 1.9 + 0.12)), 0.6); return H * k + (c.far ? 0.045 * Math.sin(u * 7.0 + Y * 5) * Math.sin(Y * 11 + u) : 0.022 * Math.sin(u * 17 + Y * 9) * Math.sin(Y * 23 + u * 3)); }, { k: 0.78, nu: 72, nv: 18 });
    if (!c.far) for (let i = 0; i < 26; i++) { const u = -PI + (2 * PI * i) / 26; const p = c.over(dirOf(u, e(u) + 0.035), H * 0.42); outward(c.L, p, NN); c.curl(p, NN.clone(), 0.16, 1.0, i % 2 ? 1 : -1); }
    if (c.far) for (let i = 0; i < 26; i++) { const Y = 0.97 - 1.05 * (i / 26), u = Math.atan2(Math.sin(i * 2.4), Math.cos(i * 2.4)); if (Y < e(u) + 0.02) continue; const p = c.over(dirOf(u, Y), H * 0.62); c.pb.add(xf(sphere((0.31 + 0.04 * (i % 2)) * c.L.W * (c.L.hat ? 0.3 : 1), 6, 4), p.toArray()), 'head', c.mat, c.shade(0.84), { tag: 'hair' }); }
    const N = c.far ? 0 : 110, g = PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const Y = 0.99 - 1.4 * (i / N), u = Math.atan2(Math.sin(i * g), Math.cos(i * g)); if (Y < e(u) + 0.03) continue; const p = c.over(dirOf(u, Y), H * Math.min(1, 0.5 + (Y - e(u)) * 1.5) - 0.04); outward(c.L, p, NN); c.curl(p, NN.clone(), 0.17 + 0.05 * r.next(), 1.0, i % 2 ? 1 : -1); }
  },
  receding(c) { // a horseshoe, and what's left combed over
    const e = (u) => (Math.abs(u) < 1.12 ? 1 : hairline(0.5, 0.1, -0.4)(u)), top = (u) => 0.3 + 0.24 * sst(1.2, 2.4, Math.abs(u)), L = c.L;
    for (const s of [1, -1]) {
      c.run(9, (q) => { const u = s * (1.14 + 2.0 * q), y1 = Math.max(-0.42, e(u) - 0.02); return [c.path([u - s * 0.18, top(u)], [u + s * 0.16, y1], (t) => 0.02 + 0.08 * Math.sin(PI * Math.min(1, 0.1 + t))), 0.42, 0.06, { root: 0.4, tip: 0.2 }]; });
      c.run(6, (q) => { const u = s * (1.3 + 1.75 * q); return [c.path([u - s * 0.1, top(u) - 0.16], [u + s * 0.3, Math.max(-0.44, e(u) - 0.06)], (t) => 0.05 + 0.09 * Math.sin(PI * Math.min(1, 0.15 + t))), 0.34, 0.07, { root: 0.4, tip: 0.05 }]; });
    }
    if (!L.hat) c.run(5, (q) => [c.path([-1.25, 0.5 + q * 0.12], [1.15 + 0.4 * q, 0.6 + 0.1 * q], (t) => 0.015 + 0.03 * Math.sin(PI * t), 8), 0.075, 0.02, { root: 0.8, tip: 0.1, seg: 14 }]);
  },
  wisps(c) { // fine white hair standing off the skull
    const e = hairline(0.72, 0.1, -0.4, 0.5), r = c.r; c.cap(e, (u, Y) => 0.02 + 0.02 * Y, { k: 1.0 });
    c.run(30, (q, i) => { const u = -PI + 2 * PI * ((i * 0.618) % 1), Y = mix(0.95, 0.1, r.next()); if (Y < e(u) + (Math.abs(u) < 1.1 ? 0.12 : 0.03)) return null; const p = c.path([u, Y], [u + r.range(-0.5, 0.5), Math.max(e(u) - 0.05, Y - 0.55)], (t) => 0.05 + (0.18 + 0.2 * r.next()) * t * t * (c.L.hat && Y > 0.3 ? 0.1 : 1)); return [p, 0.13, 0.03, { root: 0.6, tip: 0.02 }]; });
  },
  // ---- shared pieces, not styles of their own ----
  clasp(c) { // the top gathered back and held by a brass cog: how one knows her from behind
    const L = c.L, W = L.W, Y = 0.36, at = c.over(dirOf(PI, Y), 0.27); outward(L, at, NN); const n = NN.clone(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n), met = METAL_COLORS.brass;
    for (const s of [1, -1]) c.run(4, (k) => { const u = s * (1.0 + 1.15 * k); return [c.path([u, mix(0.72, 0.42, k)], [PI - s * 0.05, Y + 0.02], (t) => 0.2 + 0.075 * Math.sin(PI * t) + 0.03 * t, 7), 0.24, 0.05, { root: 0.25, tip: 0.35, belly: 0.55, seg: 14, k: 1.08 }]; });
    c.run(3, (k) => { const u = PI + (k - 0.5) * 0.34; return [[at.clone(), c.hang(u, 0.16, 0.36), c.hang(u + (k - 0.5) * 0.2, -0.08, 0.37), c.hang(u + (k - 0.5) * 0.34, -0.36 - 0.05 * Math.sin(k * 5), 0.31)], 0.24, 0.06, { root: 0.5, tip: 0.12, belly: 0.4, seg: 12, k: 1.1 }]; });
    const cog = (geo, z) => { geo.translate(0, 0, z * W); geo.applyQuaternion(q); geo.translate(at.x, at.y, at.z); c.pb.add(geo, 'head', 'metal', met, { tag: 'hair', wear: 0.5 }); };
    cog(torus(0.125 * W, 0.034 * W, 6, 22), 0.05); for (let i = 0; i < (c.far ? 0 : 9); i++) { const a = (i / 9) * PI * 2, g = new THREE.BoxGeometry(0.05 * W, 0.05 * W, 0.045 * W); g.rotateZ(a); g.translate(Math.cos(a) * 0.17 * W, Math.sin(a) * 0.17 * W, 0); cog(g, 0.05); }
    cog(sphere(0.05 * W, 10, 6), 0.075);
  },
  gathered(c, front, { lift, to, n }) { // everything combed from the hairline to one point
    const e = hairline(front, 0.02, -0.42, 0.38);
    c.cap(e, (u, Y) => 0.05 + 0.35 * lift * sst(0.3, 1, Y), { k: 0.7 });
    n = Math.round(n * 1.4); c.run(n, (q) => { const u = -PI + 2 * PI * (q * (n - 1) / n) + 0.02, f = Math.max(0, Math.cos(u)), up = Math.abs(u) < 2.2 ? 1 : 0.6; return [c.path([u, e(u) - 0.005], [to[0] - Math.sin(u) * 0.12, to[1]], (t) => 0.04 + (lift * (0.25 + 0.75 * f) + 0.015) * up * Math.pow(Math.sin(PI * Math.pow(t, 0.62)), 0.9), 8), 0.42, 0.055, { root: 0.7, tip: 0.35, belly: 0.25, seg: 14 }]; });
  },
  strays(c, n) { c.run(n, (q) => { const s = q < 0.5 ? -1 : 1, u = s * (1.02 + 0.35 * ((q * 7) % 1)); return [[c.over(dirOf(u, 0.36), 0.06), c.hang(u - s * 0.05, 0.1, 0.16), c.hang(u, -0.18, 0.13), c.hang(u - s * 0.1, -0.36, 0.2)], 0.06, 0.022, { root: 0.7, tip: 0.05 }]; }); },
};
Comb.prototype.knot = function knot(s, r, off) { // a coiled bun
  const L = this.L, p = this.over(s, off); outward(L, p, NN); const n = NN.clone();
  this.pb.add(xf(sphere(1, 14, 10), p.toArray(), [0, 0, 0], [r * 0.82 * L.W, r * 0.82 * L.W, r * 0.8 * L.W]), 'head', this.mat, this.shade(0.7), { tag: 'hair', wear: 0.35 });
  const e1 = new THREE.Vector3(1, 0, 0), e2 = new THREE.Vector3().crossVectors(n, e1).normalize();
  this.run(5, (q, i) => { const pts = [], a0 = i * 1.26; for (let k = 0; k <= 9; k++) { const t = k / 9, a = a0 + t * 4.4, d = (r * mix(1.02, 0.25, t)) * L.W; pts.push(p.clone().addScaledVector(e1, Math.cos(a) * d).addScaledVector(e2, Math.sin(a) * d).addScaledVector(n, (r * mix(-0.05, 0.8, Math.sqrt(t))) * L.W)); } return [pts, r * 0.62, r * 0.24, { root: 0.6, tip: 0.3, face: n, seg: 14 }]; });
};

const lifted = (L, u, Y, off) => { surface(L, u, Y, A); outward(L, A, NN); return A.clone().addScaledVector(NN, off * L.W); };
const BEARDS = {
  none() {}, stubble() {},
  moustache(c, curlUp = 0) {
    const L = c.L, y = L.my + 0.085;
    for (const s of [1, -1]) for (const [o, w, e] of [[0, 0.1, 1], [0.022, 0.075, 0.82]]) {
      const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, X = s * mix(0.012, L.mw * (1.12 + curlUp * 0.55) * e, t), Y = y + o + 0.012 * Math.sin(PI * t) - 0.1 * t * t * (1 - curlUp * 1.5) + curlUp * 0.13 * t ** 5; pts.push(lifted(L, solveU(L, X, Y), Y, 0.075 + 0.03 * Math.sin(PI * t) + curlUp * 0.04 * t)); }
      c.bone = 'head'; c.lock(pts, w * 1.9, 0.055, { root: 0.6, tip: 0.05, belly: 0.35, seg: 10 });
    }
  },
  handlebar(c) { BEARDS.moustache(c, 1); },
  goatee(c) {
    BEARDS.moustache(c); const L = c.L; c.bone = 'jaw';
    c.run(7, (q) => { const X = mix(-0.2, 0.2, q), Y = L.my - 0.17 - 0.5 * X * X, u = solveU(L, X, Y), a = lifted(L, u, Y, 0.03), b = lifted(L, u, -0.86, 0.09), t = lifted(L, u * 0.5, -0.98, 0.08); t.y -= (0.2 - 1.6 * X * X) * L.Hh; return [[a, b, t], 0.13, 0.06, { root: 0.7, tip: 0.1, seg: 8 }]; });
  },
  muttons(c) {
    const L = c.L; for (const s of [1, -1]) c.run(6, (q, i) => { const u = s * mix(1.42, 0.78, q), y0 = mix(0.08, -0.38, q), y1 = mix(-0.5, -0.72, q); c.bone = 'jaw'; const a = lifted(L, u, y0, 0.035), b = lifted(L, u, mix(y0, y1, 0.55), 0.12), t = lifted(L, u - s * 0.14, y1, 0.13 + 0.03 * (i % 2)); return [[a, b, t], 0.27, 0.08, { root: 0.5, tip: 0.06, seg: 9 }]; });
    BEARDS.moustache(c);
  },
  full(c, long = 0) {
    const L = c.L; BEARDS.moustache(c); c.bone = 'jaw';
    // under-layer hugging the jaw, then two rows of locks
    const top = (u) => { const a = Math.abs(u); return a < 0.42 ? L.my - 0.17 + 0.17 * sst(0.2, 0.42, a) : mix(L.my + 0.0, 0.02, sst(0.45, 1.45, a)); };
    const nu = dn(30, 14), nv = dn(9, 4), pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = -1.5 + (3 * i) / nu, t = j / nv, y1 = Math.max(top(u), jawY(L, u) + 0.05), Y = mix(jawY(L, u), y1, t), p = lifted(L, u, Y, t > 0.99 ? 0.0 : 0.06 + 0.02 * (1 - t)); if (j === 0) { p.x *= 0.9; p.z *= 0.9; p.y -= 0.06 * L.Hh; } pos.push(p.x, p.y, p.z); uv.push((i / nu) * 8, t); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
    c.emit(pos, uv, idx, c.shade(0.72));
    for (const [n, k0, k1, dr] of [[13, 0.98, 0.35, 0.06], [11, 0.5, -0.1, 0.2]]) c.run(n, (q, i) => { const u = mix(-1.32, 1.32, q), a = Math.abs(u), t0 = Math.max(top(u), jawY(L, u) + 0.05), y0 = mix(jawY(L, u), t0, k0), y1 = mix(jawY(L, u), t0, Math.max(0, k1)), front = 1 - sst(0.2, 1.1, a), s = lifted(L, u, y0, 0.05), m = lifted(L, u, mix(y0, y1, 0.6), 0.15), e = lifted(L, u * 0.88, y1, 0.13); e.y -= (dr + (0.1 + 0.62 * long) * front * (k1 < 0 ? 1 : 0.4) + 0.03 * (i % 2)) * L.Hh; return [[s, m, e], 0.3, 0.08, { root: 0.5, tip: 0.08, seg: 10 }]; });
  },
  long(c) { BEARDS.full(c, 1); },
};

export function buildHair(pb, L, dna) {
  const c = new Comb(pb, L, dna), style = STYLES[dna.hair.style] ? dna.hair.style : 'none', hat = hatOf(dna)?.style;
  if (hat === 'shawl' || hat === 'turban' || hat === 'kerchief' || hat === 'bonnet') { if (style !== 'none' && style !== 'receding' && hat !== 'turban') { const e = hairline(0.52, 0.1, -0.3, 0.36); c.cap(e, () => 0.03, { k: 0.75 }); c.run(9, (q) => { const u = mix(-1.15, 1.15, q); return [c.path([0.2, 0.97], [u, e(u) - 0.02], (t) => 0.035 + 0.05 * t), 0.26, 0.05, { root: 0.6, tip: 0.3 }]; }); } } else STYLES[style](c);
  BEARDS[dna.hair.beard]?.(c);
}

