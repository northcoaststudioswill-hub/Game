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
  // the body as the cloth meets it: [ax ay az, bx-ax by-ay bz-az, 1/len2, r] for each capsule, in one flat list. The bones are brought
  // up to date once, from the tips down, and then only read
  capsules() {
    const b = this.c.bones, s = this.c.def.height / 1.86, J = this.c.J, rb = Math.abs(this.spec.back - J.chest[2]) * 1.0, out = this._caps || (this._caps = new Float64Array(13 * 8));
    for (const n of ['chest', 'shinR', 'shinL', 'foreR', 'foreL', this.spec.bone]) b[n].updateWorldMatrix(true, false);
    let k = 0; const put = (p, q, dx, r) => { const P = b[p].matrixWorld.elements, Q = b[q].matrixWorld.elements, ax = P[0] * dx + P[12], ay = P[1] * dx + P[13], az = P[2] * dx + P[14], x = Q[0] * dx + Q[12] - ax, y = Q[1] * dx + Q[13] - ay, z = Q[2] * dx + Q[14] - az;
      out[k++] = ax; out[k++] = ay; out[k++] = az; out[k++] = x; out[k++] = y; out[k++] = z; out[k++] = 1 / (x * x + y * y + z * z); out[k++] = r + 0.012; };
    // the back is broad and flat, not round: the trunk is three parallel capsules wide
    for (let i = -1; i < 2; i++) { const dx = i * 0.085 * s, r = i ? rb * 0.97 : rb; put('spine2', 'chest', dx, r); put('pelvis', 'spine1', dx, r * 1.3); put('spine1', 'spine2', dx, r * 1.1); }
    put('thighR', 'shinR', 0, 0.09 * s); put('thighL', 'shinL', 0, 0.09 * s); put('upperR', 'foreR', 0, 0.07 * s); put('upperL', 'foreL', 0, 0.07 * s);
    return out;
  }
  // the ground under each point, asked only for those low enough to meet it before the next look: nine places say how high the
  // ground comes hereabouts, and a cape on somebody standing hangs clear of all of it
  floor(gyv) {
    const p = this.p, n = W * Hn, f = this.ground; if (!f) { gyv.fill(0.01); return; }
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, hi = -Infinity; for (let v = W; v < n; v++) { const x = p[v * 3], z = p[v * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) hi = Math.max(hi, f(x0 + (x1 - x0) * i / 2, z0 + (z1 - z0) * j / 2));
    hi += 0.35; for (let v = W; v < n; v++) { const k = v * 3; gyv[v] = p[k + 1] > hi ? -1e3 : f(p[k], p[k + 2]) + 0.01; }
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
    const gust = 0.6 + 0.4 * Math.sin(this.time * 1.3) * Math.sin(this.time * 0.37);
    const gyv = this._gy || (this._gy = new Float32Array(W * Hn));
    this.floor(gyv); const M = bone.matrixWorld.elements, cn = caps.length, bnx = bn.x, bny = bn.y, bnz = bn.z, bux = bu.x, buy = bu.y, buz = bu.z, ox = a0.x, oy = a0.y, oz = a0.z;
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
      for (let i = 0; i < W; i++) { const { x, y, z } = this.anchors[i]; p[i * 3] = M[0] * x + M[4] * y + M[8] * z + M[12]; p[i * 3 + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; p[i * 3 + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; }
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
          const k = v * 3; let x = p[k], y = p[k + 1], z = p[k + 2];
          for (let c = 0; c < cn; c += 8) {
            const abx = caps[c + 3], aby = caps[c + 4], abz = caps[c + 5], rr = caps[c + 7]; let t = ((x - caps[c]) * abx + (y - caps[c + 1]) * aby + (z - caps[c + 2]) * abz) * caps[c + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
            const px = caps[c] + abx * t, py = caps[c + 1] + aby * t, pz = caps[c + 2] + abz * t, ex = x - px, ey = y - py, ez = z - pz, d2 = ex * ex + ey * ey + ez * ez;
            if (d2 < rr * rr && d2 > 1e-12) { const m = rr / Math.sqrt(d2); x = px + ex * m; y = py + ey * m; z = pz + ez * m; }
          }
          const dn = (x - ox) * bnx + (y - oy) * bny + (z - oz) * bnz; if (dn > 0.015) { const m = 0.015 - dn; x += bnx * m; y += bny * m; z += bnz * m; }
          const du = (x - ox) * bux + (y - oy) * buy + (z - oz) * buz; if (du > 0.03 && buy > 0.3) { const m = 0.03 - du; x += bux * m; y += buy * m; z += buz * m; }
          const gy = gyv[v]; if (y < gy) y = gy;
          p[k] = x; p[k + 1] = y; p[k + 2] = z;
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
    this.normals();
  }
  // each vertex's normal from the faces round it, by their size, as three does it but on the bare numbers. (The cape is never culled, so no sphere is kept.)
  normals() {
    const r = this.r, I = this.geo.index.array, at = this.geo.attributes.normal || (this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(r.length), 3)), this.geo.attributes.normal), n = at.array; n.fill(0);
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, bx = r[b], by = r[b + 1], bz = r[b + 2], cx = r[c] - bx, cy = r[c + 1] - by, cz = r[c + 2] - bz, ax = r[a] - bx, ay = r[a + 1] - by, az = r[a + 2] - bz, x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax;
      n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z; }
    for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; }
    at.needsUpdate = true;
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
