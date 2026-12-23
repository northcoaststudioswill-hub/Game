// Violet's short cape as cloth: a verlet grid pinned behind the shoulders, simulated in world space,
// kept off the body by capsules that follow the skeleton.
import * as THREE from 'three';
import { makeMaterial } from '../render/materials.js';

const W = 13, Hn = 19, SU = 6, SV = 2, PLEATS = 5;

const _v = new THREE.Vector3();
// one thread between two points, drawn back toward its length (ka, kb: where they start in the list)
function link(p, ka, kb, L, pinA, stiff) {
  const dx = p[kb] - p[ka], dy = p[kb + 1] - p[ka + 1], dz = p[kb + 2] - p[ka + 2];
  const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, diff = (d - L) / d * stiff, wa = pinA ? 0 : 0.5, wb = pinA ? 1 : 0.5;
  p[ka] += dx * diff * wa; p[ka + 1] += dy * diff * wa; p[ka + 2] += dz * diff * wa;
  p[kb] -= dx * diff * wb; p[kb + 1] -= dy * diff * wb; p[kb + 2] -= dz * diff * wb;
}
// the four weights of the smoothing curve at t: the same few values of t come round for every row, so they are worked out once
const wt = (n, S) => { const o = new Float64Array((n + 1) * 4); for (let i = 0; i <= n; i++) { const m = Math.floor(n / S), i1 = Math.min(m - 1, i / S | 0), t = i / S - i1, t2 = t * t, t3 = t2 * t; o[i * 4] = 0.5 * (-t + 2 * t2 - t3); o[i * 4 + 1] = 0.5 * (2 - 5 * t2 + 3 * t3); o[i * 4 + 2] = 0.5 * (t + 4 * t2 - 3 * t3); o[i * 4 + 3] = 0.5 * (t3 - t2); } return o; };
const WX = wt((W - 1) * SU, SU), WY = wt((Hn - 1) * SV, SV);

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
      // which parts of the body each point could meet this step: most are nowhere near most of it, and were asked thirteen times over,
      // six times a step, all the same (a hand's breadth of slack: the cloth moves less than that while it settles)
      const near = this._near || (this._near = new Uint8Array(W * Hn * 14));
      for (let v = W; v < W * Hn; v++) {
        const k = v * 3, x = p[k], y = p[k + 1], z = p[k + 2]; let o = v * 14;
        for (let c = 0; c < cn; c += 8) {
          const abx = caps[c + 3], aby = caps[c + 4], abz = caps[c + 5], rr = caps[c + 7] + 0.12; let t = ((x - caps[c]) * abx + (y - caps[c + 1]) * aby + (z - caps[c + 2]) * abz) * caps[c + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - caps[c] - abx * t, ey = y - caps[c + 1] - aby * t, ez = z - caps[c + 2] - abz * t; if (ex * ex + ey * ey + ez * ez < rr * rr) near[o++] = c;
        }
        near[o] = 255;
      }
      const H = this.rest.h, rowLen = this.rowLen;
      for (let it = 0; it < 6; it++) {
        // structural constraints
        for (let j = 0; j < Hn; j++) { const pin = j === 0, L = rowLen[j], down = j < Hn - 1, bend = j < Hn - 2 && it % 2 === 0;
          for (let i = 0; i < W; i++) {
            const v = j * W + i;
            if (i < W - 1 && !pin) link(p, v * 3, v * 3 + 3, L, false, 1);
            if (down) link(p, v * 3, (v + W) * 3, H, pin, 1);
            if (bend) link(p, v * 3, (v + 2 * W) * 3, H * 2, pin, 0.3);
          } }
        // collide with the body
        for (let v = W; v < W * Hn; v++) {
          const k = v * 3; let x = p[k], y = p[k + 1], z = p[k + 2];
          for (let o = v * 14, c = near[o]; c !== 255; c = near[++o]) {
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
      const i1 = Math.min(W - 2, i / SU | 0), o = (j * RW + i) * 3, q = i * 4, a0 = WX[q], a1 = WX[q + 1], a2 = WX[q + 2], a3 = WX[q + 3];
      const k0 = (j * W + cl(i1 - 1, W - 1)) * 3, k1 = (j * W + i1) * 3, k2 = (j * W + i1 + 1) * 3, k3 = (j * W + cl(i1 + 2, W - 1)) * 3;
      for (let a = 0; a < 3; a++) B[o + a] = p[k0 + a] * a0 + p[k1 + a] * a1 + p[k2 + a] * a2 + p[k3 + a] * a3;
    }
    for (let j = 0; j < RH; j++) {
      const j1 = Math.min(Hn - 2, j / SV | 0), q = j * 4, a0 = WY[q], a1 = WY[q + 1], a2 = WY[q + 2], a3 = WY[q + 3];
      const r0 = cl(j1 - 1, Hn - 1) * RW * 3, r1 = j1 * RW * 3, r2 = (j1 + 1) * RW * 3, r3 = cl(j1 + 2, Hn - 1) * RW * 3, o = j * RW * 3;
      for (let i = 0; i < RW * 3; i++) base[o + i] = B[r0 + i] * a0 + B[r1 + i] * a1 + B[r2 + i] * a2 + B[r3 + i] * a3;
    }
    // pleats stand out from the cloth's own surface, away from the wearer
    const bone = this.c.bones[this.spec.bone], bp = bone.getWorldPosition(_v);
    const sc = this.scale;
    const pleat = this.pleat, bpx = bp.x, bpz = bp.z, N = RW * 3;
    for (let j = 0; j < RH; j++) { const up = j ? -N : 0, dn = j < RH - 1 ? N : 0;
      for (let i = 0; i < RW; i++) {
        const o = j * N + i * 3, il = i ? o - 3 : o, ir = i < RW - 1 ? o + 3 : o, ju = o + up, jd = o + dn;
        const ax = base[ir] - base[il], ay = base[ir + 1] - base[il + 1], az = base[ir + 2] - base[il + 2], bx = base[jd] - base[ju], by = base[jd + 1] - base[ju + 1], bz = base[jd + 2] - base[ju + 2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, x = base[o], z = base[o + 2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        const d = (nx * (x - bpx) + nz * (z - bpz) < 0 ? -1 : 1) * pleat[j * RW + i] * sc / l;
        r[o] = x + nx * d; r[o + 1] = base[o + 1] + ny * d; r[o + 2] = z + nz * d;
      } }
    this.geo.attributes.position.needsUpdate = true;
    this.normals();
  }
  // each vertex's normal from the faces round it, by their size, as three does it but on the bare numbers. (The cape is never culled, so no sphere is kept.)
  normals() {
    const r = this.r, at = this.geo.attributes.normal || (this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(r.length), 3)), this.geo.attributes.normal), n = at.array, N = this.RW * 3, M = this.RH; n.fill(0);
    // square by square: a b over c d, cut a-c-b and b-c-d; its four corners are read once for the two faces
    for (let j = 0; j < M - 1; j++) for (let a = j * N, e = a + N - 3; a < e; a += 3) { const b = a + 3, c = a + N, d = c + 3, bx = r[b], by = r[b + 1], bz = r[b + 2], cx = r[c], cy = r[c + 1], cz = r[c + 2], ux = bx - cx, uy = by - cy, uz = bz - cz;
      let px = r[a] - cx, py = r[a + 1] - cy, pz = r[a + 2] - cz; const x = uy * pz - uz * py, y = uz * px - ux * pz, z = ux * py - uy * px;
      px = r[d] - cx; py = r[d + 1] - cy; pz = r[d + 2] - cz; const X = py * uz - pz * uy, Y = pz * ux - px * uz, Z = px * uy - py * ux, sx = x + X, sy = y + Y, sz = z + Z;
      n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += sx; n[b + 1] += sy; n[b + 2] += sz; n[c] += sx; n[c + 1] += sy; n[c + 2] += sz; n[d] += X; n[d + 1] += Y; n[d + 2] += Z; }
    for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; }
    at.needsUpdate = true;
  }
}
