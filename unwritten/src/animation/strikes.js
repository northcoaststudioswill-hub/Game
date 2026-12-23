// His blows, and the stance they come out of and go back to.
//
// What makes a blow read: the weight goes back and the body coils (seen from behind: the silhouette changes); the hips
// fire while the hand is still behind (the coil opens from the ground up); the arm is thrown last and is all but
// straight as it lands; it goes on through; and then he HOLDS there a beat, stretched along one line from the back
// heel to the hand, before he gathers. So each is keyed: gather, coil, hips, contact, through, hold, back to guard.
//
// Keys are few, and a monotone cubic runs through them, so nothing stops at a key and nothing overshoots one that is
// meant to be a hold. A field left out of a key keeps its last value. Hands and elbows are given from the shoulder,
// in the direction he faces (not the chest's: that is worked out here), so a hand meant to go forward goes forward
// however far the trunk has turned.
//
//   P pelvis off its standing place   Q pelvis pitch, yaw, roll   S spine pitch, yaw, roll (yaw +: right shoulder forward)
//   R right hand, r its elbow's way, Rw wrist, Rc curl; L left hand, l, Lw, Lc      (+x is his left, +z ahead)
//   A left foot x, z, lift, heel pitch, yaw; B right foot                            C shoulders raised, left and right

import * as THREE from 'three';
import { O, A as ARM, L as LEG } from './pose.js';
import { clamp, clamp01 } from '../core/math.js';

const F = { P: [0, 3], Q: [3, 3], S: [6, 3], R: [9, 3], r: [12, 3], Rw: [15, 3], Rc: [18, 1], L: [19, 3], l: [22, 3], Lw: [25, 3], Lc: [28, 1], A: [29, 5], B: [34, 5], C: [39, 2] }, N = 41;

// left foot forward, side on, hands open: the lead one out, the other by the jaw
const GUARD = { P: [-0.01, -0.085, 0.00], Q: [0.14, -0.52, 0.02], S: [0.17, -0.10, 0], R: [0.10, -0.08, 0.24], r: [-0.7, -1, -0.1], Rw: [0, 0, 0], Rc: 0.30, L: [-0.10, -0.07, 0.40], l: [0.6, -1, -0.1], Lw: [0, 0, 0], Lc: 0.14, A: [0.12, 0.25, 0, 0, 0.05], B: [-0.15, -0.27, 0, 0.28, -0.75], C: [0.06, 0.08] };

const MOVES = {
  // 1. a right cut, flat and wide, off the back foot, the lead foot stepping into it
  cut: [
    [0.00, GUARD],
    [0.17, { P: [-0.07, -0.115, -0.11], Q: [0.02, -0.98, 0.05], S: [-0.05, -0.52, 0.10], R: [-0.34, 0.10, -0.26], r: [-1, 0.1, -0.5], Rc: 0.15, L: [-0.02, -0.02, 0.50], A: [0.12, 0.24, 0.09, -0.2, 0.05], B: [-0.16, -0.30, 0, 0.05, -0.95], C: [0.05, 0.16] }],
    [0.27, { P: [0.00, -0.19, 0.07], Q: [0.14, -0.22, 0.02], S: [0.05, -0.55, 0.06], R: [-0.46, 0.06, -0.02], r: [-1, 0, -0.6], A: [0.13, 0.50, 0.03, -0.15, 0.05], B: [-0.16, -0.32, 0, 0.45, -0.6] }],
    [0.35, { P: [0.03, -0.21, 0.17], Q: [0.20, 0.50, -0.04], S: [0.13, 0.30, -0.06], R: [-0.04, 0.02, 0.55], r: [-1, -0.2, -0.3], L: [0.16, -0.22, -0.10], l: [0.8, -0.4, -1], A: [0.13, 0.56, 0, 0, 0.05], B: [-0.15, -0.36, 0, 0.72, -0.25] }],
    [0.45, { P: [0.04, -0.22, 0.20], Q: [0.22, 0.76, -0.06], S: [0.18, 0.56, -0.12], R: [0.44, -0.08, 0.30], r: [-0.6, -0.6, 0.6], L: [0.22, -0.26, -0.26] }],
    [0.68, { Q: [0.21, 0.80, -0.06], S: [0.19, 0.60, -0.12], R: [0.46, -0.15, 0.24] }],
    [1.00, GUARD],
  ],
  // 2. unwinds the other way: a left backhand, the right foot going through, both arms flung wide
  back: [
    [0.00, GUARD],
    [0.17, { P: [0.05, -0.15, 0.10], Q: [0.24, 0.86, -0.04], S: [0.28, 0.58, -0.10], L: [-0.44, -0.10, 0.12], l: [0.5, -0.2, 1], Lc: 0.1, R: [0.10, -0.32, 0.16], r: [-0.8, -0.6, -0.4], A: [0.13, 0.30, 0, 0, 0.35], B: [-0.12, -0.08, 0.12, 0.6, -0.1], C: [0.16, 0.05] }],
    [0.27, { P: [0.03, -0.20, 0.16], Q: [0.20, 0.28, 0], S: [0.18, 0.62, -0.04], L: [-0.42, -0.02, 0.24], l: [0.7, -0.2, 0.7], R: [0.02, -0.30, 0.10], A: [0.14, 0.02, 0, 0.3, 0.45], B: [-0.13, 0.36, 0.04, -0.1, -0.05] }],
    [0.35, { P: [-0.02, -0.23, 0.22], Q: [0.12, -0.32, 0.03], S: [0.04, -0.18, 0.08], L: [0.02, 0.06, 0.56], l: [1, -0.4, 0], R: [-0.24, -0.20, -0.18], r: [-1, 0, -0.6], A: [0.15, -0.34, 0, 0.55, 0.55], B: [-0.14, 0.50, 0, 0, -0.05] }],
    [0.45, { P: [-0.03, -0.21, 0.25], Q: [0.05, -0.72, 0.06], S: [-0.06, -0.52, 0.14], L: [0.53, 0.14, 0.12], l: [0.4, -0.8, -0.6], R: [-0.42, -0.06, -0.26] }],
    [0.68, { Q: [0.02, -0.78, 0.06], S: [-0.08, -0.56, 0.14], L: [0.55, 0.09, 0.02], R: [-0.44, -0.10, -0.24] }],
    [0.86, { P: [-0.02, -0.14, 0.06], A: [0.13, 0.05, 0.05, 0.3, 0.2], B: [-0.15, 0.05, 0, 0.1, -0.5] }],
    [1.00, GUARD],
  ],
  // 3. sinks on the back leg, everything drawn to the hip; then the whole length of him goes in behind one palm
  palm: [
    [0.00, GUARD],
    [0.14, { P: [0.00, -0.24, -0.13], Q: [0.04, -1.02, 0], S: [0.06, -0.50, 0.06], R: [-0.06, -0.38, -0.14], r: [-0.4, 0, -1], Rc: 0.6, L: [-0.06, -0.02, 0.50], l: [0.8, -1, 0], A: [0.10, 0.08, 0.10, -0.1, 0.05], B: [-0.17, -0.26, 0, 0, -1.0], C: [0.08, 0.02] }],
    [0.27, { P: [-0.02, -0.30, -0.19], Q: [0.02, -1.10, 0], S: [0.05, -0.60, 0.08], R: [-0.08, -0.36, -0.26], A: [0.10, 0.14, 0.17, -0.25, 0.05], B: [-0.17, -0.28, 0, 0, -1.0] }],
    [0.345, { P: [0.00, -0.26, 0.12], Q: [0.16, -0.25, 0], S: [0.05, -0.55, 0.02], R: [-0.14, -0.26, -0.06], Rc: 0.1, L: [0.00, -0.08, 0.40], A: [0.13, 0.56, 0.06, -0.25, 0.03], B: [-0.17, -0.42, 0, 0.35, -0.7] }],
    [0.405, { P: [0.03, -0.30, 0.32], Q: [0.26, 0.58, 0], S: [0.14, 0.46, 0], R: [0.05, 0.03, 0.57], r: [-0.5, -1, -0.2], Rw: [-1.0, 0, 0], Rc: 0.0, L: [0.26, -0.20, -0.36], l: [1, 0.2, -0.6], A: [0.13, 0.70, 0, 0, 0.03], B: [-0.17, -0.58, 0, 0.62, -0.35], C: [0, 0.16] }],
    [0.48, { P: [0.03, -0.335, 0.37], Q: [0.28, 0.64, 0], S: [0.15, 0.52, 0], R: [0.04, 0.05, 0.57] }],
    [0.72, { P: [0.03, -0.34, 0.37], Q: [0.28, 0.65, 0], S: [0.15, 0.53, 0], L: [0.27, -0.22, -0.35] }],
    [0.88, { P: [0.01, -0.20, 0.14], Q: [0.16, 0.05, 0], S: [0.12, 0.10, 0], R: [0.04, -0.20, 0.36], Rw: [-0.3, 0, 0], L: [0.06, -0.14, 0.10], A: [0.12, 0.44, 0.02, 0, 0.05], B: [-0.15, -0.24, 0.03, 0.5, -0.5] }],
    [1.00, GUARD],
  ],
  // the heavy: folded over them, both hands go up and back until he is a drawn bow (held there); a stamp; and all of it down
  smash: [
    [0.00, GUARD],
    [0.12, { P: [0, -0.20, 0.00], Q: [0.24, -0.20, 0], S: [0.24, 0, 0], R: [0.14, -0.42, 0.28], r: [-1, 0, 0], L: [-0.14, -0.42, 0.28], l: [1, 0, 0], Rc: 0.75, Lc: 0.75, C: [0, 0] }],
    [0.30, { P: [0, -0.05, -0.13], Q: [-0.20, -0.22, 0], S: [-0.40, -0.12, 0], R: [0.14, 0.42, -0.24], r: [-1, 0.5, 0.5], L: [-0.14, 0.42, -0.22], l: [1, 0.5, 0.5], A: [0.11, 0.26, 0, -0.3, 0.05], B: [-0.15, -0.24, 0, 0, -0.7], C: [0.3, 0.3] }],
    [0.37, { P: [0, -0.02, 0.08], Q: [0.02, -0.06, 0], S: [-0.42, 0, 0], R: [0.14, 0.46, -0.18], L: [-0.14, 0.46, -0.18], A: [0.12, 0.44, 0.22, -0.3, 0.05], B: [-0.15, -0.28, 0, 0.7, -0.4] }],
    [0.445, { P: [0, -0.40, 0.30], Q: [0.44, 0.03, 0], S: [0.62, 0, 0], R: [0.15, -0.36, 0.42], r: [-1, 0.2, 0], L: [-0.15, -0.36, 0.42], l: [1, 0.2, 0], A: [0.15, 0.60, 0, 0, 0.10], B: [-0.16, -0.42, 0, 0.9, -0.25], C: [0, 0] }],
    [0.52, { P: [0, -0.47, 0.30], Q: [0.48, 0.03, 0], S: [0.74, 0, 0], R: [0.15, -0.42, 0.36], L: [-0.15, -0.42, 0.36] }],
    [0.74, { P: [0, -0.45, 0.29] }],
    [0.90, { P: [0, -0.24, 0.12], Q: [0.24, -0.25, 0], S: [0.30, 0, 0], R: [0.10, -0.32, 0.26], L: [-0.08, -0.26, 0.32], A: [0.13, 0.42, 0.01, 0, 0.05], B: [-0.15, -0.26, 0.03, 0.5, -0.5] }],
    [1.00, GUARD],
  ],
  // the plunge: one hand cocked high, the other spread, knees drawn up (held while he falls); down to a knee and a fist
  plunge: [
    [0.00, { P: [0, 0.02, 0], Q: [0.05, -0.2, 0], S: [-0.20, -0.2, 0], R: [-0.14, 0.38, -0.12], r: [-1, 0.2, -0.4], Rc: 0.9, L: [0.36, 0.10, 0.26], l: [0.5, -0.6, -1], Lc: 0.05, A: [0.12, 0.20, 0.34, 0.2, 0.1], B: [-0.12, -0.22, 0.20, 0.9, -0.1], C: [0.1, 0.3], Rw: [0, 0, 0], Lw: [0, 0, 0] }],
    [0.30, { P: [0, 0.03, 0], Q: [0.20, -0.45, 0], S: [-0.30, -0.45, 0], R: [-0.16, 0.44, -0.22], A: [0.12, 0.26, 0.42, 0.1, 0.1], B: [-0.12, -0.20, 0.30, 0.9, -0.1] }],
    [0.39, { P: [0.02, -0.50, 0.02], Q: [0.40, 0.30, 0], S: [0.62, 0.35, -0.05], R: [0.12, -0.52, 0.20], r: [-1, 0.1, -0.2], L: [0.36, 0.24, -0.32], l: [0.4, 0.2, -1], A: [0.17, 0.32, 0, 0, 0.25], B: [-0.15, -0.36, 0, 1.15, -0.1], C: [0.2, 0] }],
    [0.48, { P: [0.02, -0.56, 0.02], S: [0.72, 0.38, -0.05], L: [0.34, 0.34, -0.28] }],
    [0.74, { P: [0.02, -0.55, 0.02] }],
    [0.90, { P: [0, -0.28, 0], Q: [0.24, -0.1, 0], S: [0.32, 0, 0], R: [0.12, -0.34, 0.24], L: [0.08, -0.16, 0.24], A: [0.13, 0.28, 0, 0, 0.1], B: [-0.15, -0.26, 0.02, 0.6, -0.5] }],
    [1.00, GUARD],
  ],
  // out of a run, or the answer to a stroke that missed him: from low behind the hip, up through it, onto his toes
  rise: [
    [0.00, GUARD],
    [0.18, { P: [-0.05, -0.29, 0.02], Q: [0.34, -0.78, 0.06], S: [0.26, -0.46, 0.12], R: [-0.18, -0.44, -0.26], r: [-0.8, 0, -1], Rc: 0.1, L: [0.00, -0.02, 0.48], A: [0.13, 0.36, 0.05, -0.1, 0.05], B: [-0.15, -0.34, 0, 0.4, -0.7] }],
    [0.27, { P: [0.00, -0.28, 0.12], Q: [0.30, -0.05, 0], S: [0.24, -0.40, 0.04], R: [-0.16, -0.50, 0.06], A: [0.13, 0.48, 0, 0, 0.05], B: [-0.15, -0.36, 0, 0.7, -0.4] }],
    [0.35, { P: [0.02, -0.16, 0.24], Q: [0.10, 0.40, -0.02], S: [0.00, 0.34, -0.05], R: [0.02, -0.06, 0.56], r: [-0.8, -1, 0], L: [0.20, -0.26, -0.16], l: [0.8, 0, -1] }],
    [0.45, { P: [0.03, -0.03, 0.32], Q: [-0.10, 0.66, -0.04], S: [-0.28, 0.46, -0.14], R: [0.12, 0.45, 0.28], r: [-1, 0, 0.6], L: [0.26, -0.36, -0.30], A: [0.12, 0.44, 0, 0.45, 0.05], B: [-0.13, -0.24, 0.10, 1.1, -0.1], C: [0, 0.35] }],
    [0.66, { P: [0.03, -0.05, 0.32], R: [0.12, 0.46, 0.24], A: [0.12, 0.44, 0, 0.35, 0.05] }],
    [1.00, GUARD],
  ],
};
const ORDER = ['cut', 'back', 'palm', 'smash', 'plunge'];

/** The keys made whole (what a key leaves out filled in), with each channel's slope at each key (Fritsch and Carlson's). */
function bake(keys) {
  const n = keys.length, T = new Float32Array(n), V = [], D = []; const cur = new Float32Array(N);
  keys.forEach(([t, k], i) => { T[i] = t; for (const f in k) { const [o, c] = F[f]; if (c === 1) cur[o] = k[f]; else for (let j = 0; j < c; j++) cur[o + j] = k[f][j]; } V.push(Float32Array.from(cur)); });
  for (let i = 0; i < n; i++) {
    const d = new Float32Array(N); D.push(d); if (i === 0 || i === n - 1) continue; const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i];
    for (let c = 0; c < N; c++) { const a = (V[i][c] - V[i - 1][c]) / h0, b = (V[i + 1][c] - V[i][c]) / h1; if (a * b <= 0) continue; const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; d[c] = (w1 + w2) / (w1 / a + w2 / b); }
  }
  return { T, V, D };
}
const BAKED = {}; for (const k in MOVES) BAKED[k] = bake(MOVES[k]);
const G = bake([[0, GUARD], [1, GUARD]]).V[0];
const _c = new Float32Array(N), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3();

function sample(B, t, out) {
  const { T, V, D } = B; let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = clamp01((t - T[i]) / h), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2, p = V[i], q = V[i + 1], m = D[i], n = D[i + 1];
  for (let k = 0; k < N; k++) out[k] = a * p[k] + b * h * m[k] + c * q[k] + d * h * n[k]; return out;
}

/** Channels to a Pose. M: the body's measurements; p has been through neutral(). lift: [L, R] how far each foot is off the ground. */
function write(p, k, M, lift) {
  const v = p.v; p.set3(O.pelvis, k[0], M.pelvisY + k[1], k[2]); p.set3(O.pelvisRot, k[3], k[4], k[5]); p.set3(O.spine, k[6], k[7], k[8]);
  p.set3(O.head, clamp(-(k[3] + k[6]) * 0.72, -0.9, 0.5), clamp(-(k[4] + k[7]) * 0.86, -1.15, 1.15), -(k[5] + k[8]) * 0.6);
  v[O.clav] = k[39]; v[O.clav + 1] = k[40];
  _q.setFromEuler(_e.set(k[3], k[4], k[5], 'YXZ')).multiply(_q2.setFromEuler(_e.set(k[6], k[7], k[8], 'YXZ'))).invert();
  for (let i = 0; i < 2; i++) {
    const o = i ? O.armR : O.armL, b = i ? 9 : 19; _v.set(k[b], k[b + 1], k[b + 2]).applyQuaternion(_q); p.set3(o + ARM.hand, _v.x, _v.y, _v.z); _v.set(k[b + 3], k[b + 4], k[b + 5]).applyQuaternion(_q); p.set3(o + ARM.pole, _v.x, _v.y, _v.z);
    p.set3(o + ARM.wrist, k[b + 6], k[b + 7], k[b + 8]); v[o + ARM.curl] = k[b + 9]; v[o + ARM.lock] = 0;
    const l = i ? O.legR : O.legL, f = i ? 34 : 29, pitch = k[f + 3];
    p.set3(l + LEG.foot, k[f], M.ankleY + k[f + 2] + 0.105 * Math.sin(Math.max(0, pitch)), k[f + 1]); v[l + LEG.pitch] = pitch; v[l + LEG.yaw] = k[f + 4]; v[l + LEG.knee] = 0.10; v[l + LEG.plant] = 1;
    if (lift) lift[i] = k[f + 2];
  }
  return p;
}

/** s: index, t 0..1, time, tremble (a charge held), variant ('rise' in place of the first), air (still falling). */
export function strike(p, s, M, lift) {
  const k = sample(BAKED[s.variant || ORDER[s.index]], s.t, _c);
  if (s.tremble) { const a = 0.006 * s.tremble; k[9] += Math.sin(s.time * 71) * a; k[20] += Math.sin(s.time * 63) * a; k[1] -= 0.05 * s.tremble; k[6] -= 0.10 * s.tremble; k[11] -= 0.05 * s.tremble; k[21] -= 0.05 * s.tremble; }
  write(p, k, M, lift); if (s.air) p.v[O.legL + LEG.plant] = p.v[O.legR + LEG.plant] = 0; return p;
}
/** The stance, breathing, a little weight going from foot to foot. */
export function guard(p, M, time) {
  _c.set(G); const b = Math.sin(time * 3.1), w = Math.sin(time * 1.9); _c[1] += 0.010 * b; _c[2] += 0.018 * w; _c[6] += 0.015 * b; _c[10] += 0.012 * b; _c[20] += 0.010 * Math.sin(time * 3.1 + 0.8); _c[21] += 0.012 * w; return write(p, _c, M, null);
}
