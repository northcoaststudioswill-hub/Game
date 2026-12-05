// Violet's short cape as cloth: a verlet grid pinned behind the shoulders, simulated in world space,
// kept off the body by capsules that follow the skeleton.
import * as THREE from 'three';
import { makeMaterial } from '../render/materials.js';

const W = 13, Hn = 19;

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
    // geometry
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    const uv = [], col = [], idx = [];
    const base = new THREE.Color(spec.color), hem = new THREE.Color(spec.hem || spec.color);
    for (let j = 0; j < Hn; j++) for (let i = 0; i < W; i++) {
      uv.push(i / (W - 1), 1 - j / (Hn - 1));
      const h = 0;   // the hem is drawn in the shader
      col.push(1 + (hem.r / base.r - 1) * h * 0.9, 1 + (hem.g / base.g - 1) * h * 0.9, 1 + (hem.b / base.b - 1) * h * 0.9);
    }
    for (let j = 0; j < Hn - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('ao', new THREE.Float32BufferAttribute(new Array(n).fill(0).map((_, v) => 0.7 + 0.3 * Math.min(1, Math.floor(v / W) / 3)), 1));
    g.setIndex(idx);
    this.geo = g;
    this.mat = makeMaterial('cloth', { color: spec.color, hem: spec.hem, side: THREE.DoubleSide, cape: true, vcol: true }, char.wear);
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    (scene || char.root).add(this.mesh);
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
      trunk.push([off('spine2', dx), off('chest', dx), r], [off('pelvis', dx), off('spine1', dx), r * 1.15], [off('spine1', dx), off('spine2', dx), r * 1.06]);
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
  }
  update(dt) {
    if (dt <= 0) return;
    this.time += dt;
    const p = this.p, q = this.q, bone = this.c.bones[this.spec.bone];
    const steps = dt > 1 / 45 ? 2 : 1, h = Math.min(dt, 1 / 30) / steps;
    const caps = this.capsules();
    const tmp = new THREE.Vector3(), A = new THREE.Vector3(), AB = new THREE.Vector3();
    const gust = 0.6 + 0.4 * Math.sin(this.time * 1.3) * Math.sin(this.time * 0.37);
    for (let s = 0; s < steps; s++) {
      // integrate
      for (let v = W; v < W * Hn; v++) {
        const k = v * 3;
        for (let a = 0; a < 3; a++) {
          const x = p[k + a], vel = (x - q[k + a]) * 0.965;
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
          const gy = this.ground ? this.ground(tmp.x, tmp.z) + 0.01 : 0.01;
          if (tmp.y < gy) tmp.y = gy;
          p[k] = tmp.x; p[k + 1] = tmp.y; p[k + 2] = tmp.z;
        }
      }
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
