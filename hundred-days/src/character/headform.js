/**
 * The sculpt under every head: a closed surface with a real jaw line, and the facial features as
 * displacement terms over it, all driven by DNA and measured in units of this character's head.
 *
 * Coordinates used by everything that sits on a head (mask, paint, hair, hats, spectacles):
 *   u  angle around the head, 0 = front, + = the character's left
 *   Y  height, -1 = under the chin, 0 = eye line, 1 = crown
 *   X  sideways position on the front, 1 = the head's half-width
 */
import * as THREE from 'three';

export const PI = Math.PI;
export const gs = (x, s) => Math.exp(-(x / s) * (x / s));
export const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const N = 160;
/** Smooth table lookup (Catmull-Rom over [Y, value] knots). */
function table(knots, y) {
  let i = 0;
  while (i < knots.length - 2 && y > knots[i + 1][0]) i++;
  const p0 = knots[Math.max(0, i - 1)], p1 = knots[i], p2 = knots[i + 1], p3 = knots[Math.min(knots.length - 1, i + 2)];
  const h = p2[0] - p1[0], t = clamp((y - p1[0]) / h, 0, 1);
  const m1 = p2 === p0 ? 0 : (p2[1] - p0[1]) / (p2[0] - p0[0]) * h, m2 = p3 === p1 ? 0 : (p3[1] - p1[1]) / (p3[0] - p1[0]) * h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
}
const WIDTH = [[-1, 0.44], [-0.85, 0.58], [-0.65, 0.72], [-0.4, 0.84], [-0.12, 0.925], [0.1, 0.94], [0.35, 0.965], [0.55, 0.91], [0.75, 0.74], [0.9, 0.49], [1, 0]];
const FRONT = [[-1, 0.8], [-0.88, 0.86], [-0.6, 0.86], [-0.3, 0.87], [0, 0.89], [0.2, 0.93], [0.42, 0.925], [0.6, 0.84], [0.8, 0.62], [0.92, 0.4], [1, 0]];
const BACK = [[-1, 0.4], [-0.7, 0.5], [-0.45, 0.64], [-0.2, 0.82], [0.1, 0.98], [0.35, 1.02], [0.6, 0.92], [0.8, 0.69], [0.92, 0.43], [1, 0]];
const JAWLINE = [[0, -1], [0.4, -0.985], [0.75, -0.9], [1.1, -0.74], [1.5, -0.53], [1.9, -0.43], [2.5, -0.46], [3.15, -0.5]];

export function layout(dna, M) {
  const f = dna.face, age = dna.persona.age;
  const L = {
    W: M.headW, Hh: M.headH * 0.5 * f.length, D: M.headD,
    c: new THREE.Vector3(0, M.headH * 0.3, 0), f, age,
    jaw: f.jaw, chin: f.chin, full: f.fullness, ridge: f.ridge, lips: f.lips,
    ex: 0.405 * f.eyeSpacing, ey: -0.03, eyeW: 0.205 * (0.45 + 0.55 * f.eyeSize), eyeUp: 0.125 * f.eyeSize, eyeDn: 0.085 * f.eyeSize, tilt: f.eyeTilt * 0.2,
    browY: 0.205 + f.browHeight * 0.035 + (f.eyeSize - 1) * 0.1,
    tipY: -0.32 - (f.nose - 1) * 0.12, my: -0.6 + (f.nose - 1) * -0.05, mw: 0.255 * f.mouth,
  };
  L.re = 0.275 * L.W * (0.55 + 0.45 * f.eyeSize);
  // young heads are rounder and higher in the skull; old ones lose the cheek and keep the bone
  const k = f.fullness - 0.5, sq = (Y, v) => v * v * 1.0001 + 1e-9 * Y;
  L.w2 = new Float64Array(N + 1); L.f2 = new Float64Array(N + 1); L.b2 = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const Y = -1 + (2 * i) / N;
    let w = table(WIDTH, Y), fr = table(FRONT, Y);
    const low = sst(-0.15, -0.75, Y);
    w *= 1 + (f.jaw - 1) * 0.75 * low + k * 0.34 * gs(Y + 0.55, 0.4) - (0.5 - f.cheek) * 0.05 * gs(Y + 0.1, 0.2);
    fr *= 1 + k * 0.06 * gs(Y + 0.5, 0.35);
    L.w2[i] = sq(Y, Math.max(0, w)); L.f2[i] = sq(Y, Math.max(0, fr)); L.b2[i] = sq(Y, Math.max(0, table(BACK, Y)));
  }
  L.uMouth = solveU(L, L.mw * 1.02, L.my);
  return L;
}
const lut = (a, Y) => { const t = clamp((Y + 1) * 0.5, 0, 1) * N, i = Math.min(N - 1, t | 0); return Math.sqrt(Math.max(0, a[i] + (a[i + 1] - a[i]) * (t - i))); };

/** Radius and direction of the bare head at (u, Y), in head units (x in W, z in D). */
function ring(L, u, Y, o) {
  const s = Math.sin(u), c = Math.cos(u), w = lut(L.w2, Y), d = lut(c > 0 ? L.f2 : L.b2, Y);
  if (w < 1e-6 || d < 1e-6) { o.x = o.z = 0; return o; }
  const n = 2.08 + 0.34 * Math.max(0, c) * sst(0.6, 0.1, Y);
  const r = Math.pow(Math.pow(Math.abs(s) / w, n) + Math.pow(Math.abs(c) / d, n), -1 / n);
  o.x = r * s; o.z = r * c;
  return o;
}
const _o = { x: 0, z: 0 };
/** Bare head surface (no features): what hair, hats and masks are fitted to. */
export function base(L, u, Y, out) {
  ring(L, u, Y, _o);
  return out.set(_o.x * L.W + L.c.x, Y * L.Hh + L.c.y, _o.z * L.D + L.c.z);
}
/** Angle whose bare surface sits at sideways position X at height Y. */
export function solveU(L, X, Y) {
  const s = Math.sign(X) || 1, ax = Math.abs(X);
  let a = 0, b = PI * 0.5;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (ring(L, m, Y, _o).x < ax) a = m; else b = m; }
  return s * (a + b) / 2;
}
/** Height of the jaw line at angle u. */
export const jawY = (L, u) => { const y = table(JAWLINE, Math.abs(u)); return y - (L.jaw - 1) * 0.16 * gs(Math.abs(u) - 1.0, 0.35) - (L.full - 0.5) * 0.07 * gs(Math.abs(u) - 0.8, 0.5); };

export function mouthY(L, X) { const a = Math.abs(X) / L.mw; return L.my - 0.012 * gs(X, 0.055) + 0.004 * gs(a - 0.45, 0.25) + (a > 0.6 ? -0.012 * (a - 0.6) * (L.age * 1.5) : 0); }
/** The mandible seam: the mouth in front, then up to the hinge beneath the ear. */
export function seamY(L, u) {
  const a = Math.abs(u);
  ring(L, u, L.my, _o);
  return mouthY(L, clamp(_o.x, -L.mw * 1.05, L.mw * 1.05)) + 0.39 * sst(L.uMouth, 1.62, a);
}
/** Lip edges (heights above and below the mouth line). */
export function lipUp(L, X) { const a = Math.abs(X) / L.mw; if (a >= 1) return 0; return 0.068 * (0.45 + 0.55 * L.lips) * Math.pow(1 - a * a, 0.62) * (1 - 0.2 * gs(X, 0.035) + 0.1 * gs(Math.abs(X) - 0.075, 0.05)); }
export function lipDn(L, X) { const a = Math.abs(X) / L.mw; if (a >= 1) return 0; return 0.082 * (0.4 + 0.6 * L.lips) * Math.pow(1 - a * a, 0.72); }

/** Features at (X, Y) with front weight f: adds to d.x (W), d.y (Hh), d.z (D). */
function features(L, X, Y, f, d) {
  if (f <= 0) return;
  const F = L.f, ax = Math.abs(X), side = X < 0 ? -1 : 1;
  let z = 0, x = 0, y = 0;
  // forehead: two soft planes, temples pinched in
  z += 0.012 * gs(ax - 0.28, 0.2) * gs(Y - 0.48, 0.16);
  x -= side * 0.035 * gs(Y - 0.2, 0.14) * gs(ax - 0.93, 0.16);
  // brow ridge, dipping at the glabella
  z += (0.022 + 0.062 * L.ridge) * gs(ax - 0.33, 0.27) * gs(Y - (L.browY - 0.05), 0.075) + 0.02 * L.ridge * gs(X, 0.13) * gs(Y - L.browY + 0.05, 0.07);
  // eye sockets
  z -= (0.085 + 0.035 * L.ridge + 0.03 * L.age) * gs(ax - L.ex + 0.02, 0.21) * gs(Y - L.ey, 0.13);
  z -= 0.075 * gs(ax - 0.17, 0.075) * gs(Y - L.ey - 0.02, 0.1); // inner corners
  z -= 0.02 * L.age * gs(ax - L.ex + 0.03, 0.15) * gs(Y - L.ey + 0.2, 0.035); // bags
  // cheekbones, and the hollow (or the fullness) beneath
  const cb = gs(ax - 0.66, 0.2) * gs(Y + 0.17, 0.13);
  z += (0.03 + 0.05 * F.cheek) * cb; x += side * (0.012 + 0.045 * F.cheek) * cb;
  z += (0.1 * (L.full - 0.42) - 0.03 * F.cheek) * gs(ax - 0.56, 0.2) * gs(Y + 0.5, 0.17);
  z += 0.055 * L.full * gs(ax - 0.42, 0.18) * gs(Y + 0.3, 0.13);
  // nose
  {
    const top = 0.1, t = clamp((top - Y) / (top - L.tipY), 0, 1), hook = F.noseShape;
    const under = Y >= L.tipY ? 1 : gs(Y - L.tipY, 0.062);
    let h = 0.05 + 0.02 * L.ridge + (0.165 * Math.pow(t, 1.25 - 0.35 * hook) + 0.045 * hook * gs(t - 0.45, 0.22) * (hook > 0 ? 1 : 0.8)) * F.nose;
    h *= sst(-0.05, 0.28, t) * under;
    const wide = F.noseWidth, w = (0.062 + 0.034 * t * t) * wide;
    z += h * (0.72 * gs(X, w) + 0.28 * gs(X, w * 2.1));
    z += 0.052 * F.nose * gs(X, 0.078 * wide) * gs(Y - L.tipY + 0.004, 0.05); // the ball of the tip
    z += 0.075 * gs(ax - 0.118 * wide, 0.04) * gs(Y - L.tipY + 0.048, 0.042); // wings
    x += side * 0.012 * gs(ax - 0.13 * wide, 0.05) * gs(Y - L.tipY + 0.048, 0.05);
    z -= 0.06 * gs(ax - 0.058 * wide, 0.026) * gs(Y - L.tipY + 0.083, 0.02); // nostrils
    y -= 0.022 * gs(X, 0.1 * wide) * gs(Y - L.tipY + 0.01, 0.05) * (0.4 + 0.6 * (hook + 1) / 2);
    z -= 0.014 * gs(X, 0.028) * gs(Y - (L.my + 0.14), 0.05); // philtrum
  }
  // muzzle and lips
  z += 0.052 * gs(X, 0.34) * gs(Y - L.my, 0.2);
  if (ax < L.mw) {
    const taper = Math.pow(1 - (ax / L.mw) ** 2, 0.6), dy = Y - mouthY(L, X);
    if (dy >= 0) { const q = dy / Math.max(0.012, lipUp(L, X)); if (q < 1.25) z += 0.042 * (0.4 + 0.6 * L.lips) * taper * Math.sin(PI * Math.pow(Math.min(1, q / 1.25), 0.72)); }
    else { const q = -dy / Math.max(0.012, lipDn(L, X)); if (q < 1.3) z += 0.056 * (0.4 + 0.6 * L.lips) * taper * Math.sin(PI * Math.pow(Math.min(1, q / 1.3), 0.68)); }
    z -= 0.022 * gs(dy, 0.014) * sst(1, 0.8, ax / L.mw);
  }
  z -= 0.022 * gs(ax - L.mw * 1.06, 0.045) * gs(Y - L.my, 0.045); // corners tuck in
  z -= (0.034 + 0.01 * L.chin) * gs(X, 0.24) * gs(Y - L.my + 0.14, 0.045); // crease under the lip
  // chin: a boss with its own width, sometimes cleft
  const cw = 0.17 + 0.13 * (L.jaw - 0.7);
  z += (0.035 + 0.075 * (L.chin - 0.6)) * gs(X, cw) * gs(Y + 0.87, 0.1);
  y -= 0.05 * (L.chin - 1) * gs(X, cw * 1.3) * sst(-0.7, -0.98, Y);
  if (F.cleft) z -= 0.03 * F.cleft * gs(X, 0.028) * gs(Y + 0.87, 0.07);
  // age: folds from nose to mouth, jowls
  if (L.age > 0.35) {
    const a = (L.age - 0.35) * 1.5, fx = 0.17 * F.noseWidth + (L.tipY - 0.04 - Y) * 0.5;
    z -= 0.022 * a * gs(ax - fx, 0.024) * sst(-0.72, -0.6, Y) * sst(L.tipY + 0.02, L.tipY - 0.06, Y);
    z += 0.02 * a * gs(ax - fx - 0.08, 0.06) * gs(Y + 0.5, 0.12);
    z += 0.03 * a * gs(ax - 0.5, 0.12) * gs(Y + 0.82, 0.09);
    z -= 0.03 * a * gs(ax - 0.7, 0.14) * gs(Y + 0.45, 0.13);
  }
  d.x += x * f; d.y += y * f; d.z += z * f;
}

export const MORPHS = ['smile', 'frown', 'pucker', 'wide', 'sneer', 'browUp', 'browTilt', 'furrow', 'squint', 'lipUp'];
/** Expression displacement at (X, Y), in metres. browUp and browTilt also run negative. */
export function morphAt(L, k, X, Y, f, d) {
  d.set(0, 0, 0);
  if (f <= 0) return d;
  const ax = Math.abs(X), s = X < 0 ? -1 : 1, W = L.W, H = L.Hh, D = L.D;
  const dy = Y - L.my, lips = gs(X, L.mw * 1.1) * gs(dy, 0.11), corner = gs(ax - L.mw, 0.11) * gs(dy, 0.12), across = Math.min(1, ax / L.mw);
  switch (k) {
    case 0: { // smile
      const cheek = gs(ax - 0.5, 0.2) * gs(Y + 0.29, 0.15);
      d.set(s * W * (0.075 * corner + 0.05 * across * lips + 0.02 * cheek), H * (0.105 * corner - 0.012 * lips * (1 - across) + 0.05 * cheek + 0.02 * gs(ax - L.ex, 0.2) * gs(Y - L.ey + 0.16, 0.06)), D * (-0.055 * corner + 0.055 * cheek - 0.025 * gs(ax - L.mw * 1.35, 0.05) * gs(dy - 0.06, 0.1)));
      break;
    }
    case 1: d.set(s * W * 0.015 * corner, H * (-0.1 * corner + 0.024 * gs(X, 0.13) * gs(dy, 0.08) + 0.03 * gs(X, 0.22) * gs(Y + 0.84, 0.1)), D * (0.02 * gs(X, 0.2) * gs(Y + 0.8, 0.09) - 0.012 * corner)); break;
    case 2: d.set(-X * W * 0.42 * lips, H * 0.012 * lips * Math.sign(dy || 1), D * 0.085 * lips); break;
    case 3: d.set(s * W * (0.085 * corner + 0.05 * across * lips), H * (-0.03 * corner), D * (-0.05 * corner - 0.02 * lips)); break;
    case 4: { // one-sided curl, on the right
      const c = gs(X + 0.18, 0.12) * gs(dy - 0.05, 0.09);
      d.set(-W * 0.015 * c, H * (0.07 * c + 0.03 * gs(X + 0.14, 0.09) * gs(Y - L.tipY + 0.05, 0.07)), D * 0.012 * c);
      break;
    }
    case 5: { const b = gs(ax - 0.36, 0.42) * gs(Y - L.browY - 0.02, Y > L.browY ? 0.24 : 0.12); d.set(0, H * 0.105 * b, D * 0.008 * b); break; }
    case 6: { // inner ends up, outer ends down (negative: a scowl)
      const v = gs(Y - L.browY, 0.13), i = gs(ax - 0.17, 0.17), o = gs(ax - 0.62, 0.17);
      d.set(-s * W * 0.02 * i * v, H * (0.105 * i - 0.05 * o) * v, D * 0.012 * i * v); break;
    }
    case 7: { const v = gs(Y - L.browY + 0.02, 0.1), i = gs(ax - 0.2, 0.16); d.set(-s * W * 0.055 * i * v, -H * 0.03 * i * v, D * (0.03 * i * v - 0.035 * gs(ax - 0.045, 0.022) * gs(Y - L.browY + 0.02, 0.07))); break; }
    case 8: { const c = gs(ax - L.ex, 0.22) * gs(Y - L.ey + 0.17, 0.1); d.set(0, H * (0.055 * c - 0.02 * gs(ax - L.ex, 0.25) * gs(Y - L.ey - 0.16, 0.06)), D * 0.03 * c); break; }
    case 9: { const u = Y >= mouthY(L, X) - 1e-6 ? gs(X, L.mw * 0.8) * gs(dy, 0.1) : 0; d.set(0, H * 0.055 * u, D * 0.008 * u); break; }
  }
  d.multiplyScalar(f);
  return d;
}

const _d = { x: 0, y: 0, z: 0 };
/** The finished sculpt at (u, Y). Returns { X, f }: the point's face coordinates for paint and morphs. */
export function surface(L, u, Y, out) {
  ring(L, u, Y, _o);
  const X = _o.x, f = Math.abs(u) < 1.9 ? sst(-0.25, 0.42, Math.cos(u)) : 0;
  _d.x = _d.y = _d.z = 0;
  features(L, X, Y, f, _d);
  out.set((_o.x + _d.x) * L.W + L.c.x, (Y + _d.y) * L.Hh + L.c.y, (_o.z + _d.z) * L.D + L.c.z);
  _r.X = X; _r.f = f;
  return _r;
}
const _r = { X: 0, f: 0 };

/** Direction pointing out of the head at a point near it. */
export function outward(L, p, out) {
  return out.set((p.x - L.c.x) / (L.W * L.W), (p.y - L.c.y) / (L.Hh * L.Hh), (p.z - L.c.z) / (L.D * L.D)).normalize();
}
