// The finished drawing: a person standing, eleven metres high, in bedded stone: twice what the last try was, which
// is what the squares on the island are for. The Makers' own proportions
// (drafts/anatomy.js, the figure they kept trying at), decided at last: the weight on one leg, both arms done, the head
// up. One stratification runs level through all of it, from the plinth it stands on to the crown.
//
// figure(strata, x, y, z, yaw, detail) -> geometry whose triangles run from the feet up, so it can be drawn in that way.

import * as THREE from 'three';
import { gridSurface, stratify, ROW } from '../../../world/strata.js';
import { mergeSed } from '../../../world/sedgen.js';
import { sedimentMaterial } from '../../../world/sedimentMaterial.js';
import { clamp01, lerp } from '../../../core/math.js';

const S = 4.1;                                        // twice the Draft's own scale (corrected.js)
export const FIG_H = 11.5, PLINTH = 0.84;
/** Where he can step up on it, and where he can not: [radius, height]. */
export const FIG_STEPS = [[3.1, 0.28], [2.84, 0.56], [2.56, PLINTH]], FIG_R = 1.05;

/** Its stone: the Makers' dressed stone, cut from redder beds. From afar deeper still, to be a mark through the haze. */
export const figureStone = (world, far = false) => sedimentMaterial(world.shared, { row: ROW.ARCH, dust: far ? 0 : 0.1, glow: 0.32, lam: 90, wobble: 0.22, grain: 0.7, tint: far ? new THREE.Color(0.4, 0.27, 0.22) : new THREE.Color(0.8, 0.6, 0.51) });

export function figure(strata, X, Y, Z, yaw, k = 1) {
  const parts = [], c = Math.cos(yaw), s = Math.sin(yaw), V = THREE.Vector3;
  const put = (p) => { const x = p.x * S, z = p.z * S; p.set(X + x * c + z * s, Y + PLINTH + p.y * S, Z - x * s + z * c); };
  const bake = (g, amp = 0.024, er = 0.016) => parts.push(stratify(g, strata, { row: ROW.ARCH, amp, erosion: er, erosionFreq: 2.4, coord: (p) => (p.y - Y) * 0.31 + 0.35, axisFree: true }));
  // a limb: through points [x, y, z, r, flat?], smooth, closed at both ends
  const limb = (P, nu = 12, nv = 14, amp) => {
    const curve = new THREE.CatmullRomCurve3(P.map((p) => new V(p[0], p[1], p[2])), false, 'centripetal'), T = new V(), N = new V(), B = new V(), Q = new V(), n = P.length - 1;
    const at = (t, i) => { const f = clamp01(t) * n, a = Math.min(n - 1, Math.floor(f)), u = f - a, e = u * u * (3 - 2 * u); return lerp(P[a][i] ?? 1, P[a + 1][i] ?? 1, e); };
    bake(gridSurface(Math.max(6, Math.round(nu * k)), Math.max(4, Math.round(nv * k)), (u, v, p) => {
      const cap = 0.06, t = clamp01((v - cap) / (1 - 2 * cap)), e = v < cap ? Math.sin(v / cap * Math.PI / 2) : v > 1 - cap ? Math.sin((1 - v) / cap * Math.PI / 2) : 1; curve.getPoint(t, Q); curve.getTangent(t, T);
      N.set(0, 0, 1).addScaledVector(T, -T.z).normalize(); B.crossVectors(T, N); const a = u * Math.PI * 2, r = at(t, 3) * Math.max(0.02, e), fl = at(t, 4);
      const over = (v < cap ? -(1 - v / cap) : v > 1 - cap ? 1 - (1 - v) / cap : 0) * at(t, 3) * 0.6; p.copy(Q).addScaledVector(N, Math.cos(a) * r * fl).addScaledVector(B, Math.sin(a) * r).addScaledVector(T, over); put(p);
    }, { wrapU: true }), amp);
  };
  // legs: the weight on the right, the left foot a little forward and out
  limb([[-0.10, 1.17, 0, 0.105], [-0.115, 0.86, 0.03, 0.098], [-0.115, 0.6, 0.02, 0.064], [-0.12, 0.42, -0.02, 0.066], [-0.125, 0.14, -0.02, 0.042], [-0.125, 0.05, -0.01, 0.05]], 12, 16);
  limb([[0.11, 1.15, 0, 0.105], [0.15, 0.86, 0.07, 0.096], [0.175, 0.6, 0.09, 0.063], [0.19, 0.42, 0.04, 0.066], [0.205, 0.14, 0.03, 0.042], [0.205, 0.05, 0.04, 0.05]], 12, 16);
  limb([[-0.125, 0.045, -0.07, 0.045, 0.9], [-0.125, 0.05, 0.03, 0.05, 0.8], [-0.14, 0.03, 0.17, 0.045, 0.55]], 10, 8); limb([[0.205, 0.045, -0.02, 0.045, 0.9], [0.21, 0.05, 0.08, 0.05, 0.8], [0.24, 0.03, 0.22, 0.045, 0.55]], 10, 8);
  // the body, whole: hips, waist, ribs, shoulders (the waist the Drafts never had)
  limb([[-0.005, 1.08, 0, 0.17, 0.72], [-0.01, 1.2, 0, 0.185, 0.7], [0.0, 1.4, 0.005, 0.14, 0.76], [0.012, 1.62, 0.0, 0.185, 0.68], [0.015, 1.86, -0.01, 0.215, 0.6], [0.012, 2.0, -0.015, 0.17, 0.55], [0.01, 2.06, -0.01, 0.07, 0.9]], 20, 22);
  limb([[0.01, 2.0, -0.01, 0.062], [0.008, 2.12, 0.0, 0.054], [0.005, 2.22, 0.02, 0.058]], 10, 6);
  // the head: an egg with its brow and jaw decided, and no more said than that
  bake(gridSurface(Math.round(20 * k), Math.round(14 * k), (u, v, p) => { const a = u * Math.PI * 2, b = v * Math.PI, y = -Math.cos(b), r = Math.sin(b), fz = Math.cos(a) * r, jaw = 1 - 0.24 * clamp01(-y) * (0.5 + 0.5 * clamp01(fz)), brow = fz > 0 ? 0.012 * Math.exp(-((y - 0.12) ** 2) * 40) + 0.02 * Math.exp(-((y + 0.18) ** 2) * 60 - (Math.sin(a) ** 2) * 30) - 0.014 * Math.exp(-((y + 0.02) ** 2) * 60) : 0;
    p.set(0.005 + Math.sin(a) * r * 0.098 * jaw, 2.36 + y * 0.142, 0.03 + fz * (0.118 * jaw) + brow); put(p); }, { wrapU: true }), 0.006, 0.004);
  // the arms: the right a little out from the side, its hand open to whoever comes up; the left, the one that was never done, hanging, done
  limb([[-0.215, 1.93, -0.01, 0.075], [-0.27, 1.76, 0.0, 0.066], [-0.31, 1.44, 0.03, 0.046], [-0.335, 1.24, 0.12, 0.042], [-0.35, 1.02, 0.25, 0.028]], 11, 14); limb([[-0.35, 1.03, 0.245, 0.03, 0.8], [-0.355, 0.95, 0.29, 0.046, 0.4], [-0.352, 0.86, 0.33, 0.034, 0.36], [-0.345, 0.79, 0.34, 0.016, 0.4]], 9, 8); limb([[-0.325, 0.99, 0.28, 0.016], [-0.295, 0.92, 0.33, 0.013]], 6, 4);
  limb([[0.235, 1.92, -0.01, 0.075], [0.285, 1.75, -0.01, 0.066], [0.31, 1.43, -0.01, 0.046], [0.315, 1.2, 0.03, 0.041], [0.31, 0.95, 0.07, 0.027]], 11, 14); limb([[0.31, 0.96, 0.07, 0.03, 0.8], [0.31, 0.87, 0.08, 0.044, 0.42], [0.305, 0.77, 0.09, 0.032, 0.4], [0.3, 0.7, 0.085, 0.015, 0.4]], 9, 8); limb([[0.29, 0.92, 0.1, 0.016], [0.275, 0.84, 0.125, 0.012]], 6, 4);
  // the plinth: a round of three beds
  bake(gridSurface(Math.round(30 * k), 7, (u, v, p) => { const a = u * Math.PI * 2, R = [[3.1, -0.4], [3.1, 0.26], [2.86, 0.28], [2.84, 0.54], [2.58, 0.56], [2.56, 0.82], [1.4, PLINTH + 0.01], [0.01, PLINTH + 0.01]][Math.round(v * 7)]; p.set(X + Math.cos(a) * R[0], Y + R[1], Z + Math.sin(a) * R[0]); }, { wrapU: true, flip: true }), 0.01, 0.015);
  const g = mergeSed(parts);
  // up the sheet, from the ground
  const P = g.attributes.position.array, I = g.index.array, n = I.length / 3, key = new Float32Array(n), ord = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) key[i] = Math.min(P[I[i * 3] * 3 + 1], P[I[i * 3 + 1] * 3 + 1], P[I[i * 3 + 2] * 3 + 1]); ord.sort((a, b) => key[a] - key[b]);
  const J = new I.constructor(I.length); ord.forEach((o, i) => { J[i * 3] = I[o * 3]; J[i * 3 + 1] = I[o * 3 + 1]; J[i * 3 + 2] = I[o * 3 + 2]; }); g.setIndex(new THREE.BufferAttribute(J, 1)); return g;
}
