// Guide surfaces: the invisible anatomical forms that Contour Anatomy is drawn on.
//
// A Loft is a smooth tube swept along a joint chain. Its cross-section is an
// asymmetric superellipse (separate front/back depth) whose dimensions are keyed
// along the chain, plus additive anatomical "bumps" (muscle bellies, brow ridge,
// nose...). Nothing here is rendered directly: the contour builder samples
// point(u, theta) to lay down rings, filaments, cross-sections and shells.

import * as THREE from 'three';
import { keyed, angleDiff } from '../core/math.js';

const _c = new THREE.Vector3(), _t = new THREE.Vector3(), _f = new THREE.Vector3(), _s = new THREE.Vector3();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _p = new THREE.Vector3();

export class Loft {
  /**
   * @param {object} o
   * @param {THREE.Vector3[]} o.nodes     chain joints in rest pose (u = arc length in metres from node 0)
   * @param {THREE.Vector3} o.front       reference direction for theta = 0
   * @param {number} [o.side]             +1/-1, chooses which way theta = +90deg points (lets mirrored limbs share definitions)
   * @param {number[][]} o.sections       rows of [u, a, bf, bb, n, os, of]
   *                                      a = half-width along side axis, bf/bb = front/back half-depth,
   *                                      n = superellipse exponent, os/of = centre offset along side/front
   * @param {object[]} [o.bumps]          {u, th, su, sth, amp, sym} additive radial bumps in metres
   */
  constructor(o) {
    this.nodes = o.nodes;
    this.front = o.front.clone().normalize();
    this.sideSign = o.side ?? 1;
    this.bumps = [];
    for (const b of o.bumps || []) {
      this.bumps.push(b);
      if (b.sym) this.bumps.push({ ...b, th: -b.th, shear: -(b.shear || 0) });
    }
    this.uNodes = [0];
    for (let i = 1; i < this.nodes.length; i++) this.uNodes.push(this.uNodes[i - 1] + this.nodes[i].distanceTo(this.nodes[i - 1]));
    this.length = this.uNodes[this.uNodes.length - 1];
    const col = (k) => o.sections.map((r) => [r[0], r[k] ?? 0]);
    this.kA = col(1); this.kBf = col(2); this.kBb = col(3); this.kN = o.sections.map((r) => [r[0], r[4] ?? 2]);
    this.kOs = col(5); this.kOf = col(6);
    this.uMin = o.sections[0][0]; this.uMax = o.sections[o.sections.length - 1][0];
    this.scale = o.scale ?? 1;
    // Determine whether (dP/dtheta x dP/du) points outward; used for normals and triangle winding.
    this.flip = false;
    const um = (this.uMin + this.uMax) * 0.5;
    const n = this.normal(um, 0.7, new THREE.Vector3());
    this.center(um, _c);
    this.point(um, 0.7, _p);
    if (n.dot(_p.sub(_c)) < 0) this.flip = true;
  }

  /** Centre line point at u (extrapolates linearly beyond the chain ends). */
  center(u, out) {
    const N = this.nodes, U = this.uNodes, last = N.length - 1;
    if (u <= 0) return out.copy(N[1]).sub(N[0]).normalize().multiplyScalar(u).add(N[0]);
    if (u >= this.length) return out.copy(N[last]).sub(N[last - 1]).normalize().multiplyScalar(u - this.length).add(N[last]);
    let i = 0;
    while (i < last - 1 && u > U[i + 1]) i++;
    const t = (u - U[i]) / (U[i + 1] - U[i]);
    // Catmull-Rom through the joints so the chain flows instead of kinking.
    const p0 = N[Math.max(i - 1, 0)], p1 = N[i], p2 = N[i + 1], p3 = N[Math.min(i + 2, last)];
    const t2 = t * t, t3 = t2 * t;
    const k = 0.35; // tension: mostly straight segments, softened joints
    out.set(0, 0, 0)
      .addScaledVector(p0, -k * t3 + 2 * k * t2 - k * t)
      .addScaledVector(p1, (2 - k) * t3 + (k - 3) * t2 + 1)
      .addScaledVector(p2, (k - 2) * t3 + (3 - 2 * k) * t2 + k * t)
      .addScaledVector(p3, k * t3 - k * t2);
    return out;
  }

  frame(u, T, F, S) {
    this.center(u - 0.004, _a); this.center(u + 0.004, _b);
    T.copy(_b).sub(_a).normalize();
    F.copy(this.front).addScaledVector(T, -T.dot(this.front)).normalize();
    S.crossVectors(T, F).multiplyScalar(this.sideSign);
  }

  /** Local cross-section coordinates (x along side axis, z along front axis), bumps included. */
  section(u, th, out) {
    const uc = u < this.uMin ? this.uMin : u > this.uMax ? this.uMax : u;
    const k = this.scale;
    const a = keyed(this.kA, uc) * k, n = keyed(this.kN, uc);
    const c = Math.cos(th), s = Math.sin(th);
    const b = (c >= 0 ? keyed(this.kBf, uc) : keyed(this.kBb, uc)) * k;
    const e = 2 / n;
    let x = a * Math.sign(s) * Math.pow(Math.abs(s), e);
    let z = b * Math.sign(c) * Math.pow(Math.abs(c), e);
    let add = 0;
    for (const bp of this.bumps) {
      const du = (u - bp.u) / bp.su;
      if (du > 3 || du < -3) continue;
      const dt = angleDiff(bp.th + (bp.shear ? bp.shear * (u - bp.u) : 0), th) / bp.sth;
      if (dt > 3 || dt < -3) continue;
      add += bp.amp * Math.exp(-du * du - dt * dt);
    }
    if (add !== 0) {
      const r = Math.hypot(x, z);
      if (r > 1e-5) { const m = Math.max(0.05, 1 + (add * k) / r); x *= m; z *= m; }
    }
    out.x = x + keyed(this.kOs, uc) * k; out.z = z + keyed(this.kOf, uc) * k;
    return out;
  }

  /** Surface point. `inset` (0..1) scales the section toward its centre (for inner contours). */
  point(u, th, out, inset = 1) {
    this.center(u, _c);
    this.frame(u, _t, _f, _s);
    const q = this.section(u, th, _sec);
    if (inset !== 1) {
      const uc = u < this.uMin ? this.uMin : u > this.uMax ? this.uMax : u;
      const ox = keyed(this.kOs, uc) * this.scale, oz = keyed(this.kOf, uc) * this.scale;
      q.x = ox + (q.x - ox) * inset; q.z = oz + (q.z - oz) * inset;
    }
    return out.copy(_c).addScaledVector(_s, q.x).addScaledVector(_f, q.z);
  }

  /** Centre of the section (centre line + keyed offsets). */
  axis(u, out) {
    this.center(u, _c);
    this.frame(u, _t, _f, _s);
    const uc = u < this.uMin ? this.uMin : u > this.uMax ? this.uMax : u;
    return out.copy(_c).addScaledVector(_s, keyed(this.kOs, uc) * this.scale).addScaledVector(_f, keyed(this.kOf, uc) * this.scale);
  }

  normal(u, th, out) {
    const e = 0.003, et = 0.02;
    this.point(u - e, th, _n1); this.point(u + e, th, _n2);
    this.point(u, th - et, _n3); this.point(u, th + et, _n4);
    _n2.sub(_n1); _n4.sub(_n3);
    out.crossVectors(_n4, _n2);
    if (out.lengthSq() < 1e-16) { this.axis(u, _n1); this.point(u, th, out).sub(_n1); }
    out.normalize();
    if (this.flip) out.negate();
    return out;
  }
}
const _sec = { x: 0, z: 0 };
const _n1 = new THREE.Vector3(), _n2 = new THREE.Vector3(), _n3 = new THREE.Vector3(), _n4 = new THREE.Vector3();

/**
 * Smooth joint weights along a chain.
 * spec = [[boneIndex, uStart, blendHalfWidth], ...] ordered along u; the first entry owns everything before its successor.
 * Returns a function u -> [[boneIndex, weight], ...] (max 4, normalised).
 */
export function chainWeights(spec) {
  return (u) => {
    const out = [];
    let prev = 1;
    for (let i = 0; i < spec.length; i++) {
      const nxt = spec[i + 1];
      let sNext = 0;
      if (nxt) {
        const h = nxt[2];
        const t = Math.min(1, Math.max(0, (u - (nxt[1] - h)) / (2 * h)));
        sNext = t * t * (3 - 2 * t);
      }
      const w = prev - sNext;
      if (w > 1e-4) out.push([spec[i][0], w]);
      prev = sNext;
    }
    out.sort((a, b) => b[1] - a[1]);
    if (out.length > 4) out.length = 4;
    let sum = 0; for (const o of out) sum += o[1];
    for (const o of out) o[1] /= sum;
    return out;
  };
}
