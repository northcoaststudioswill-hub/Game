/**
 * Pose representation and math.
 *
 * Authoring format ("spec"): { joint: [x, y, z] degrees, ... } using the rig
 * conventions in rig.js. A key ending in "_*" applies to both sides, with the
 * right side mirrored (y and z negated). `hp` is the hips offset as a
 * fraction of character height; `rot` rotates the whole body at the hips.
 *
 * Runtime format: Map(joint -> THREE.Quaternion) plus hips offset.
 */
import * as THREE from 'three';

const D2R = Math.PI / 180;
const e = new THREE.Euler();

/** Expand "_*" keys into _L/_R with mirroring. Returns a new flat object. */
export function expand(spec) {
  const out = {};
  for (const [k, v] of Object.entries(spec)) {
    if (k.endsWith('_*')) {
      const b = k.slice(0, -2);
      out[b + '_L'] = v;
      out[b + '_R'] = [v[0], -v[1], -v[2]];
    } else out[k] = v;
  }
  return out;
}

/** Mirror a whole spec left<->right (for mirrored variants of asymmetric clips). */
export function mirrorSpec(spec) {
  const out = {};
  for (const [k, v] of Object.entries(spec)) {
    if (!Array.isArray(v)) { out[k] = v; continue; }
    let name = k;
    if (k.endsWith('_L')) name = k.slice(0, -2) + '_R';
    else if (k.endsWith('_R')) name = k.slice(0, -2) + '_L';
    if (k === 'hp') { out[k] = [-v[0], v[1], v[2]]; continue; }
    out[name] = k.endsWith('_*') ? v : [v[0], -v[1], -v[2]];
  }
  return out;
}

export function quatFromDeg(v, q = new THREE.Quaternion()) {
  e.set(v[0] * D2R, v[1] * D2R, v[2] * D2R, 'XYZ');
  return q.setFromEuler(e);
}

/** Neutral standing pose every clip is layered over (unspecified joints fall back to this). */
export const NEUTRAL = expand({
  'upperArm_*': [3, 6, 4], 'foreArm_*': [-15, 12, 0], 'hand_*': [4, 0, -6],
  'clav_*': [0, 0, 0], 'thigh_*': [0, 0, 2], 'shin_*': [2, 0, 0], 'foot_*': [-1, 0, -2],
});

/** Hand shapes: per finger [a, b, c] curl (deg, positive = curl), thumb [base x, base z, mid, tip], spread. */
export const HAND_SHAPES = {
  relaxed: { f: [[20, 30, 18], [28, 36, 22], [34, 42, 25], [40, 46, 28]], t: [20, -5, 18, 16], spread: 2.5 },
  swing:   { f: [[32, 42, 26], [40, 50, 30], [46, 55, 33], [50, 58, 35]], t: [28, -2, 26, 22], spread: 1.5 }, // walking: closed enough not to look held out
  open:    { f: [[2, 3, 2], [2, 2, 2], [2, 3, 2], [4, 4, 3]], t: [8, -18, 4, 2], spread: 9 },
  fist:    { f: [[85, 95, 70], [88, 98, 72], [88, 98, 72], [86, 96, 70]], t: [38, 10, 35, 40], spread: 0 },
  point:   { f: [[2, 2, 2], [82, 95, 70], [86, 98, 72], [86, 96, 70]], t: [34, 6, 30, 30], spread: 2 },
  grip:    { f: [[55, 60, 40], [58, 62, 42], [60, 64, 44], [60, 64, 44]], t: [30, 6, 25, 20], spread: 0 },
  cup:     { f: [[30, 30, 20], [32, 32, 22], [34, 34, 22], [36, 36, 24]], t: [20, -4, 15, 12], spread: 4 },
  pinch:   { f: [[40, 45, 30], [50, 60, 45], [60, 70, 50], [65, 75, 55]], t: [35, 2, 28, 25], spread: 1 },
  claw:    { f: [[25, 55, 55], [25, 58, 58], [28, 60, 60], [30, 62, 62]], t: [20, -10, 30, 30], spread: 12 },
};

/** Write a hand shape into a spec (deg) for one side, blended by weight w over what is there. */
export function applyHandShape(target, side, shape, w = 1) {
  const s = HAND_SHAPES[shape] || HAND_SHAPES.relaxed;
  const sgn = side === 'L' ? 1 : -1; // left curl = -z
  for (let i = 0; i < 4; i++) {
    const spread = (1.5 - i) * s.spread * 0.6;
    const segs = ['a', 'b', 'c'];
    segs.forEach((sg, k) => {
      const key = `f${i}${sg}_${side}`;
      const cur = target[key] || [0, 0, 0];
      const want = [k === 0 ? spread : 0, 0, -sgn * s.f[i][k]];
      target[key] = cur.map((c, j) => c + (want[j] - c) * w);
    });
  }
  const tw = [[s.t[0], sgn * s.t[1] * 0, -sgn * s.t[1] * 0 + sgn * 0], [s.t[2], 0, 0], [s.t[3], 0, 0]];
  // thumb: base flexes across the palm (x) and adducts (z); later segments flex (x)
  tw[0] = [s.t[0], 0, sgn * s.t[1]];
  ['t0', 't1', 't2'].forEach((b, k) => {
    const key = `${b}_${side}`;
    const cur = target[key] || [0, 0, 0];
    target[key] = cur.map((c, j) => c + (tw[k][j] - c) * w);
  });
}

/** Linear blend of two expanded specs (deg). Missing joints fall back to NEUTRAL. */
export function blendSpecs(a, b, t) {
  const out = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const va = a[k] || NEUTRAL[k] || [0, 0, 0];
    const vb = b[k] || NEUTRAL[k] || [0, 0, 0];
    if (!Array.isArray(va)) { out[k] = t < 0.5 ? va : vb; continue; }
    out[k] = va.map((x, i) => x + (vb[i] - x) * t);
  }
  return out;
}

/** Centripetal-ish Catmull-Rom on scalars. */
export function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export const EASE = {
  linear: (t) => t,
  inOut: (t) => t * t * (3 - 2 * t),
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  snap: (t) => 1 - Math.pow(1 - t, 4),
  back: (t) => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
