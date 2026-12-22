// Violet's short cape as cloth: a verlet grid pinned behind the shoulders, simulated in world space,
// kept off the body by capsules that follow the skeleton.
import * as THREE from 'three';
import { makeMaterial } from '../render/materials.js';

const W = 13, Hn = 19, SU = 6, SV = 2, PLEATS = 5;
const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);

const _v = new THREE.Vector3();

export class Cape {
  constructor(char, scene) {
    this.c = char; const spec = char.cape;
    this.spec = spec;
    const J = char.J, C = J[spec.bone];
    // local anchor points in the chest bone's frame
    this.anchors = spec.top.map(p => new THREE.Vector3(p[0] - C[0], p[1] - C[1], p[2] - C[2]));
    const n = W * Hn;
    this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3);
    this.rest = { h: spec.len / (Hn - 1) };
    // initial drape
    char.root.updateMatrixWorld(true);
    const bone = char.bones[spec.bone];
    for (let j = 0; j < Hn; j++) for (let i = 0; i < W; i++) {
      const a = this.anchors[i].clone(); a.x *= 1 + (spec.flare - 1) * j / (Hn - 1); a.y -= j * this.rest.h; a.z -= j * 0.012;
      bone.localToWorld(a);
      const k = (j * W + i) * 3; this.p[k] = this.q[k] = a.x; this.p[k + 1] = this.q[k + 1] = a.y; this.p[k + 2] = this.q[k + 2] = a.z;
    }
    // rest lengths across each row (flaring) and down
    this.rowLen = []; for (let j = 0; j < Hn; j++) this.rowLen.push(this.anchors[0].distanceTo(this.anchors[1]) * (1 + (spec.flare - 1) * j / (Hn - 1)));
    // The drawn cape is finer than the simulated one: the cloth grid is smoothed into a surface and
    // gathered into pleats that open toward the hem.
    const RW = this.RW = (W - 1) * SU + 1, RH = this.RH = (Hn - 1) * SV + 1, rn = RW * RH;
    this.r = new Float32Array(rn * 3); this.rowBuf = new Float32Array(Hn * RW * 3); this.base = new Float32Array(rn * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.r, 3));
    const uv = [], idx = [], ao = [];
    this.pleat = new Float32Array(rn);
    const seed = (char.def.seed || 7) * 0.37;
    for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
      const uu = i / (RW - 1), vv = j / (RH - 1);
      uv.push(uu, 1 - vv);

      // irregular pleats: the phase wanders, so no two folds are the same width
      const ph = Math.PI * 2 * (PLEATS * uu + 0.22 * Math.sin(uu * 9.4 + seed) + 0.1 * Math.sin(uu * 23.0 + seed * 2.1));
      // folds fall from the shoulders as cones: nothing at the pins, deep at the hem
      const amp = (0.004 + 0.04 * Math.pow(vv, 0.9)) * (0.7 + 0.3 * Math.sin(uu * 17.0 + seed * 3.0));
      // round ridges and tight valleys, as hanging cloth folds
      const fold = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.62), edge = Math.min(1, Math.min(uu, 1 - uu) * 10);
      // (nothing at the side edges, so the cape's border stays a clean line; a little clearance everywhere)
      this.pleat[j * RW + i] = 0.004 + amp * fold * edge;
      // the valleys hold shadow: that, more than the sun, is what makes a fold read
      ao.push((0.72 + 0.28 * Math.min(1, vv * 5)) * (1 - 0.34 * (1 - fold) * edge * Math.min(1, amp / 0.022)));
    }
    for (let j = 0; j < RH - 1; j++) for (let i = 0; i < RW - 1; i++) { const a = j * RW + i, b = a + 1, c = a + RW, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('ao', new THREE.Float32BufferAttribute(ao, 1));
    g.setIndex(idx);
    this.geo = g;
    this.mat = makeMaterial('cloth', { color: spec.color, hem: spec.hem, lining: spec.lining, side: THREE.DoubleSide, cape: true, close: char.def?.worn ?? 0.35 }, char.wear);
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    (scene || char.root).add(this.mesh);
    // the cloth hangs in the scene, not under the body: it is drawn only while its wearer is
    Object.defineProperty(this.mesh, 'visible', { get: () => char.root.visible, set() {}, configurable: true });
    this.scale = char.def.height / 1.86;
    this.skin();
    this.wind = new THREE.Vector3(0.25, 0, 0.1);
    this.time = 0;
  }
  dispose() { this.mesh.parent?.remove(this.mesh); this.geo.dispose(); }
  capsules() {
    const b = this.c.bones, wp = (n) => b[n].getWorldPosition(new THREE.Vector3());
    const s = this.c.def.height / 1.86;
    const J = this.c.J, rb = Math.abs(this.spec.back - J.chest[2]) * 1.0;
    // the back is broad and flat, not round: the trunk is three parallel capsules wide
    const off = (n, dx) => b[n].localToWorld(new THREE.Vector3(dx, 0, 0));
    const trunk = [];
    for (const dx of [-0.085 * s, 0, 0.085 * s]) {
      const r = dx ? rb * 0.97 : rb;
      trunk.push([off('spine2', dx), off('chest', dx), r], [off('pelvis', dx), off('spine1', dx), r * 1.3], [off('spine1', dx), off('spine2', dx), r * 1.1]);
    }
    return [
      ...trunk,
      [wp('thighR'), wp('shinR'), 0.09 * s], [wp('thighL'), wp('shinL'), 0.09 * s],
      [wp('upperR'), wp('foreR'), 0.07 * s], [wp('upperL'), wp('foreL'), 0.07 * s],
    ];
  }
  teleport() { // after a cut, place the cloth at rest again
    this.c.root.updateMatrixWorld(true);
    const bone = this.c.bones[this.spec.bone];
    for (let j = 0; j < Hn; j++) for (let i = 0; i < W; i++) {
      const a = this.anchors[i].clone(); a.y -= j * this.rest.h; a.z -= j * 0.02; bone.localToWorld(a);
      const k = (j * W + i) * 3; this.p[k] = this.q[k] = a.x; this.p[k + 1] = this.q[k + 1] = a.y; this.p[k + 2] = this.q[k + 2] = a.z;
    }
    this.skin();
  }
  update(dt) {
    if (dt <= 0) return;
    this.time += dt;
    const p = this.p, q = this.q, bone = this.c.bones[this.spec.bone];
    const steps = dt > 1 / 45 ? 2 : 1, h = Math.min(dt, 1 / 30) / steps;
    // if the wearer has been moved (a cut, a respawn), the cloth is set down again rather than dragged across the ground
    { const m = (W >> 1), a = _v.copy(this.anchors[m]); bone.localToWorld(a); if (Math.hypot(a.x - p[m * 3], a.y - p[m * 3 + 1], a.z - p[m * 3 + 2]) > 0.5) this.teleport(); }
    const caps = this.capsules();
    // a cape lives behind its wearer: it may not cross the plane of his back or ride up over his shoulders,
    // however hard a leap throws it
    const mid = this.anchors[W >> 1], a0 = _v.copy(mid).clone(); bone.localToWorld(a0);
    const bq = bone.getWorldQuaternion(new THREE.Quaternion()), bn = new THREE.Vector3(0, 0, 1).applyQuaternion(bq), bu = new THREE.Vector3(0, 1, 0).applyQuaternion(bq);
    const tmp = new THREE.Vector3(), A = new THREE.Vector3(), AB = new THREE.Vector3();
    const gust = 0.6 + 0.4 * Math.sin(this.time * 1.3) * Math.sin(this.time * 0.37);
    const gyv = this._gy || (this._gy = new Float32Array(W * Hn));
    for (let v = W; v < W * Hn; v++) gyv[v] = this.ground ? this.ground(p[v * 3], p[v * 3 + 2]) + 0.01 : 0.01;
    for (let s = 0; s < steps; s++) {
      // integrate
      for (let v = W; v < W * Hn; v++) {
        const k = v * 3;
        for (let a = 0; a < 3; a++) {
          const x = p[k + a], vel = Math.max(-0.11, Math.min(0.11, (x - q[k + a]) * 0.965));
          const acc = a === 1 ? -9.8 : (a === 0 ? this.wind.x : this.wind.z) * gust;
          q[k + a] = x; p[k + a] = x + vel + acc * h * h;
        }
      }
      // pin the top row to the shoulders
      for (let i = 0; i < W; i++) { tmp.copy(this.anchors[i]); bone.localToWorld(tmp); p[i * 3] = tmp.x; p[i * 3 + 1] = tmp.y; p[i * 3 + 2] = tmp.z; }
      for (let it = 0; it < 6; it++) {
        // structural constraints
        for (let j = 0; j < Hn; j++) for (let i = 0; i < W; i++) {
          const v = j * W + i;
          if (i < W - 1 && j > 0) this.link(v, v + 1, this.rowLen[j], false);
          if (j < Hn - 1) this.link(v, v + W, this.rest.h, j === 0);
          if (j < Hn - 2 && it % 2 === 0) this.link(v, v + 2 * W, this.rest.h * 2, j === 0, 0.3); // bending
        }
        // collide with the body
        for (let v = W; v < W * Hn; v++) {
          const k = v * 3; tmp.set(p[k], p[k + 1], p[k + 2]);
          for (const [a, b, r] of caps) {
            AB.subVectors(b, a); const t = Math.max(0, Math.min(1, tmp.clone().sub(a).dot(AB) / AB.lengthSq()));
            A.copy(a).addScaledVector(AB, t);
            const d = tmp.distanceTo(A), rr = r + 0.012;
            if (d < rr && d > 1e-6) tmp.sub(A).multiplyScalar(rr / d).add(A);
          }
          const dn = (tmp.x - a0.x) * bn.x + (tmp.y - a0.y) * bn.y + (tmp.z - a0.z) * bn.z; if (dn > 0.015) tmp.addScaledVector(bn, 0.015 - dn);
          const du = (tmp.x - a0.x) * bu.x + (tmp.y - a0.y) * bu.y + (tmp.z - a0.z) * bu.z; if (du > 0.03 && bu.y > 0.3) tmp.addScaledVector(bu, 0.03 - du);
          const gy = gyv[v];
          if (tmp.y < gy) tmp.y = gy;
          p[k] = tmp.x; p[k + 1] = tmp.y; p[k + 2] = tmp.z;
        }
      }
    }
    this.skin();
  }
  // the simulated grid, smoothed and pleated, into the drawn mesh
  skin() {
    const p = this.p, r = this.r, B = this.rowBuf, base = this.base, RW = this.RW, RH = this.RH;
    const cl = (v, n) => v < 0 ? 0 : v > n ? n : v;
    for (let j = 0; j < Hn; j++) for (let i = 0; i < RW; i++) {
      const f = i / SU, i1 = Math.min(W - 2, f | 0), t = f - i1, o = (j * RW + i) * 3;
      const k0 = (j * W + cl(i1 - 1, W - 1)) * 3, k1 = (j * W + i1) * 3, k2 = (j * W + i1 + 1) * 3, k3 = (j * W + cl(i1 + 2, W - 1)) * 3;
      for (let a = 0; a < 3; a++) B[o + a] = cr(p[k0 + a], p[k1 + a], p[k2 + a], p[k3 + a], t);
    }
    for (let j = 0; j < RH; j++) {
      const f = j / SV, j1 = Math.min(Hn - 2, f | 0), t = f - j1;
      const r0 = cl(j1 - 1, Hn - 1) * RW, r1 = j1 * RW, r2 = (j1 + 1) * RW, r3 = cl(j1 + 2, Hn - 1) * RW;
      for (let i = 0; i < RW; i++) {
        const o = (j * RW + i) * 3;
        for (let a = 0; a < 3; a++) base[o + a] = cr(B[(r0 + i) * 3 + a], B[(r1 + i) * 3 + a], B[(r2 + i) * 3 + a], B[(r3 + i) * 3 + a], t);
      }
    }
    // pleats stand out from the cloth's own surface, away from the wearer
    const bone = this.c.bones[this.spec.bone], bp = bone.getWorldPosition(_v);
    const sc = this.scale;
    for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
      const o = (j * RW + i) * 3, il = (j * RW + Math.max(0, i - 1)) * 3, ir = (j * RW + Math.min(RW - 1, i + 1)) * 3, ju = (Math.max(0, j - 1) * RW + i) * 3, jd = (Math.min(RH - 1, j + 1) * RW + i) * 3;
      const ax = base[ir] - base[il], ay = base[ir + 1] - base[il + 1], az = base[ir + 2] - base[il + 2];
      const bx = base[jd] - base[ju], by = base[jd + 1] - base[ju + 1], bz = base[jd + 2] - base[ju + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz) || 1;
      const sgn = (nx * (base[o] - bp.x) + ny * (base[o + 1] - bp.y) * 0 + nz * (base[o + 2] - bp.z)) < 0 ? -1 : 1;
      const d = this.pleat[j * RW + i] * sc * sgn / l;
      r[o] = base[o] + nx * d; r[o + 1] = base[o + 1] + ny * d; r[o + 2] = base[o + 2] + nz * d;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }
  link(a, b, L, pinA, stiff = 1) {
    const p = this.p, ka = a * 3, kb = b * 3;
    const dx = p[kb] - p[ka], dy = p[kb + 1] - p[ka + 1], dz = p[kb + 2] - p[ka + 2];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, diff = (d - L) / d * stiff;
    const wa = pinA ? 0 : 0.5, wb = pinA ? 1 : 0.5;
    p[ka] += dx * diff * wa; p[ka + 1] += dy * diff * wa; p[ka + 2] += dz * diff * wa;
    p[kb] -= dx * diff * wb; p[kb + 1] -= dy * diff * wb; p[kb + 2] -= dz * diff * wb;
  }
}
