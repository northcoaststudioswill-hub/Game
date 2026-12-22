/**
 * The shape of a person, as smooth functions of height.
 *
 * TorsoForm is the one surface that skin, shirt, coat and apron are all cut from: a stack of
 * superellipse slices from the hem up to the armpit, then a dome that carries the cloth over the
 * shoulder line into the neck. A garment never fits itself to vertices: it takes a copy of the form
 * already worn underneath, eases it (`wear`), and samples it, so layers nest by construction.
 *
 * Coordinates: th = angle round the body (0 front, +PI/2 the wearer's left, PI back);
 * h = 1 at the neck, 0 at the armpit, negative below (h * K metres under the armpit).
 *
 * legForm / armForm give the radii of the limbs, used by both the porcelain and the cloth over it.
 */
import * as THREE from 'three';

const PI = Math.PI;
export const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const bell = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));

/** Monotone cubic through (xs, ys): smooth, and never bulges past its keys. */
export function curve(xs, ys) {
  const n = xs.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
    const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return ys[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + ys[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2);
  };
}

/** The same curve read from a table: garments sample these hundreds of thousands of times. */
function table(xs, ys, n = 160) {
  const f = curve(xs, ys), a = xs[0], k = (n - 1) / (xs[xs.length - 1] - a), t = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) t[i] = f(a + i / k);
  return (x) => { const q = (x - a) * k; if (q <= 0) return t[0]; if (q >= n - 1) return t[n - 1]; const i = q | 0; return t[i] + (t[i + 1] - t[i]) * (q - i); };
}

const pw = (v, e) => (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e);

export class TorsoForm {
  /** Bare body from the measurements in rig.js. */
  static body(M) {
    const F = new TorsoForm(), H = M.H;
    F.H = H; F.M = M;
    F.yA = M.Y.shoulder - 0.042 * H; // armpit
    F.K = 0.09 * H;
    const Y = M.Y;
    F.ys = [Y.hip - 0.4 * H, Y.hip - 0.045 * H, Y.hip - 0.005 * H, Y.hips + 0.018 * H, M.Y.waist, lerp(Y.spine2, Y.chest, 0.75), Y.chest + 0.25 * M.chest, F.yA];
    F.w = [M.pelvisW * 0.9, M.pelvisW * 0.97, M.pelvisW, M.pelvisW * 0.92, M.waistW, lerp(M.waistW, M.chestW, 0.72), M.chestW, M.chestW * 0.985];
    F.f = [M.pelvisD * 0.8, M.pelvisD * 0.92, M.pelvisD * 0.98, M.pelvisD * 0.95 + M.belly * 0.5, M.waistD + M.belly, lerp(M.waistD, M.chestD, 0.7) + M.belly * 0.5, M.chestD + M.bust, M.chestD * 0.97 + M.bust * 0.35];
    F.b = [M.pelvisD * 0.9, M.pelvisD * 1.12, M.pelvisD * 1.16, M.pelvisD * 0.95, M.waistD * 0.88, M.chestD * 0.86, M.chestD * 0.93, M.chestD * 0.96];
    F.n = [2.1, 2.2, 2.25, 2.25, 2.2, 2.3, 2.45, 2.55];
    F.neck = { w: 0.034 * H * M.neckK, f: 0.031 * H * M.neckK, b: 0.034 * H * M.neckK, yF: Y.neck - 0.009 * H, yB: Y.neck + 0.010 * H, yS: Y.neck + 0.011 * H, z: -0.006 * H };
    F.edge = M.shoulderX + 0.002 * H;
    F.yTop = Y.shoulder + M.rUpperArm * 1.02;
    F._prep();
    return F;
  }
  _prep() {
    this.fw = table(this.ys, this.w); this.ff = table(this.ys, this.f); this.fb = table(this.ys, this.b); this.fn = table(this.ys, this.n);
    return this;
  }
  /**
   * A garment worn over this form. d: thickness and ease in metres. loose 0..1: how far the cloth
   * bridges the waist instead of following it. at: [[y, dw, df, db]...] extra ease near a height.
   */
  wear(d, { loose = 0, at = [], shoulder = d, neck = d, pad = 0 } = {}) {
    const G = new TorsoForm();
    Object.assign(G, { H: this.H, M: this.M, K: this.K, yA: this.yA, ys: this.ys.slice(), n: this.n.map((v) => v) });
    const iH = this.ys.findIndex((y) => y > this.M.Y.hip - 0.02 * this.H), iC = this.ys.length - 2;
    const ease = (arr) => arr.map((v, i) => {
      const y = this.ys[i];
      if (i > iH && i < iC) { const u = (y - this.ys[iH]) / (this.ys[iC] - this.ys[iH]); v = Math.max(v, lerp(v, lerp(arr[iH], arr[iC], u), loose)); }
      return v + d;
    });
    G.w = ease(this.w); G.f = ease(this.f); G.b = ease(this.b);
    for (const [y, dw, df, db, s = 0.05] of at) G.ys.forEach((q, i) => { const k = bell(q, y, s * this.H); G.w[i] += dw * k; G.f[i] += df * k; G.b[i] += db * k; });
    const k = this.neck;
    G.neck = { w: k.w + neck, f: k.f + neck, b: k.b + neck, yF: k.yF + neck * 0.3, yB: k.yB + neck * 0.3, yS: k.yS + neck * 0.3, z: k.z };
    G.edge = this.edge + shoulder * 0.4 + pad; G.yTop = this.yTop + shoulder + pad * 0.3;
    return G._prep();
  }
  /** Cut this form off at the hips and hang a skirt from it. rows: [[y, w, f, b, n]...] from the hem up. */
  skirt(rows, from) {
    const G = Object.assign(new TorsoForm(), this);
    const keep = this.ys.map((y, i) => i).filter((i) => this.ys[i] > from);
    G.ys = [...rows.map((r) => r[0]), ...keep.map((i) => this.ys[i])];
    ['w', 'f', 'b', 'n'].forEach((k, c) => { G[k] = [...rows.map((r) => r[c + 1]), ...keep.map((i) => this[k][i])]; });
    return G._prep();
  }
  hOf(y) { return (y - this.yA) / this.K; }
  yOf(h) { return this.yA + h * this.K; }
  slice(th, y, out) {
    const s = Math.sin(th), c = Math.cos(th), e = 2 / this.fn(y);
    return out.set(this.fw(y) * pw(s, e), y, (c > 0 ? this.ff(y) : this.fb(y)) * pw(c, e));
  }
  point(th, h, out) {
    if (h <= 0) return this.slice(th, this.yOf(h), out);
    this.slice(th, this.yA, out);
    const N = this.neck, s = Math.sin(th), c = Math.cos(th), side = s * s;
    const phi = Math.min(1.12, h) * PI / 2, front = c > 0;
    const p = lerp(front ? 1.12 : 0.86, 0.38, sstep(0.25, 0.95, side)); // slope of the chest, round of the back, square of the shoulder
    const co = Math.pow(Math.max(0, Math.cos(phi)), p), si = Math.pow(Math.min(1, Math.sin(phi)), p);
    // the side swells out to the shoulder point above the armpit
    const edge = lerp(out.x, Math.sign(s || 1) * this.edge * Math.pow(Math.abs(s), 0.55), sstep(0, 0.32, h) * sstep(0.35, 0.95, side));
    const nx = N.w * s, nz = N.z + (front ? N.f : N.b) * c;
    const over = h > 1 ? (1 - h) * 0.3 : 0; // a little further in and up, for collars
    const rho = co + over;
    const yN = front ? lerp(N.yS, N.yF, c * c) : lerp(N.yS, N.yB, c * c);
    const yO = lerp(front ? N.yF - 0.004 * this.H : N.yB - 0.012 * this.H, this.yTop, sstep(0.3, 0.95, side));
    const yL = lerp(yN, yO, 1 - Math.pow(1 - clamp(rho, 0, 1), 1.5));
    return out.set(nx + (edge - nx) * rho, this.yA + (yL - this.yA) * si, nz + (out.z - nz) * rho);
  }
}

/** Leg radii by depth below the hip joint. Returns fn(d) -> [half width, front, back]. */
export function legForm(M) {
  const H = M.H, g = M.girth, T = M.thigh, S = M.shin;
  const x = [0, 0.25 * T, 0.62 * T, T * 0.97, T + 0.12 * S, T + 0.34 * S, T + 0.72 * S, T + S];
  const k = (a) => table(x, a.map((v) => v * H * g));
  const w = k([0.0415, 0.0385, 0.031, 0.0245, 0.0235, 0.0262, 0.0185, 0.0145]);
  const f = k([0.0410, 0.0395, 0.033, 0.0275, 0.0245, 0.0225, 0.0185, 0.0155]);
  const b = k([0.0450, 0.0385, 0.030, 0.0215, 0.0245, 0.0335, 0.0205, 0.0165]);
  return (d) => [w(d), f(d), b(d)];
}
/** Arm radii by depth below the shoulder joint. Returns fn(d) -> [half width across, half depth]. */
export function armForm(M) {
  const H = M.H, g = M.girth, U = M.upperArm, F = M.foreArm;
  const x = [0, 0.2 * U, 0.6 * U, U * 0.95, U + 0.2 * F, U + 0.62 * F, U + F];
  const k = (a) => table(x, a.map((v) => v * H * g));
  const w = k([0.0225, 0.0238, 0.0200, 0.0165, 0.0178, 0.0130, 0.0092]);
  const d = k([0.0235, 0.0245, 0.0215, 0.0175, 0.0182, 0.0142, 0.0118]);
  return (s) => [w(s), d(s)];
}
