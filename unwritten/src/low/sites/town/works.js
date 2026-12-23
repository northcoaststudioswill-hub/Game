// The gate's works, and what it takes to work them. On the works' deck a wheel and its cords hold two weights: down
// the shaft, the gate; out over the water, a stone trough. Empty, the trough is lighter than the gate and a peg
// through the post keeps the wheel from turning at all. The gutter that runs from the spring round the whole rim ends
// just over the trough; but three boards in it each turn the water out before it gets there: at the wash-place, where
// people wanted it; on the slip, where the bank has gone; at the causeway's corner. He moves each board across, and
// the water goes on beside him to the next. Then the trough fills, and he draws the peg.

import * as THREE from 'three';
import { clamp, clamp01, lerp, smoothstep, angleDiff } from '../../../core/math.js';
import { ROW, mergeSed } from '../../../world/strata.js';
import { at, worksAt, WORKS, GUTTER, GUTTER_L, gutterAt, BOARDS, COURT, C } from './shape.js';
import { GUTTER_Y } from './build.js';
import { Blocks } from './mason.js';
import * as V from './voices.js';

const STORE = 'unwritten.low.town', RUN = 5.2, FILL = 5.5;      // m/s the water goes along the gutter; seconds to fill the trough
const GATE_UP = 2.75, TROUGH = { lx: -4.12, lz: 0.05, hx: 0.5, hz: 1.35, h: 0.85, top: -74.12, drop: 6.6 }, BEAM = WORKS.deck + 4.3;
const OUT = [1, -1, -1];                                        // which side each board's lip is on: 1 out from the lake, -1 in to it

export class Works {
  constructor(site) { this.site = site; let s = {}; try { s = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* none saved */ } this.set = [0, 1, 2].map((i) => !!(s.boards && s.boards[i])); this.front = 0; this.fill = 0; this.sunk = 0; this.gate = 0; this.t = -1; this.full = false; this.open = false; this.anim = [0, 0, 0]; this.view = 0; this._s = 0; this.shut = 0; }
  save() { try { localStorage.setItem(STORE, JSON.stringify({ boards: this.set.map((b) => (b ? 1 : 0)) })); } catch (e) { /* storage unavailable */ } }
  /** How far the water may run as the boards stand. */
  get target() { for (const B of BOARDS) if (!this.set[B.i]) return B.s; return GUTTER_L; }
  get stop() { return this.set.findIndex((b) => !b); }

  build(group, mats, strata, B, bins, ground) {
    const Y = GUTTER_Y, W = WORKS;
    // each board's place: two grooved uprights at the gutter, and the lip cut beside them
    for (const b of BOARDS) { const yaw = Math.atan2(b.ux, b.uz), px = -b.uz * OUT[b.i] * this._sideSign(b), pz = b.ux * OUT[b.i] * this._sideSign(b); b.px = px; b.pz = pz; b.yaw = yaw;
      for (const sg of [-1, 1]) B.box(b.x + px * 0.29 * sg, b.z + pz * 0.29 * sg, 0.09, 0.14, yaw, Y.floor - 0.4, Y.top + (sg < 0 ? 0.42 : 0.12), { h: 91.8, ch: 0.02 });
      B.box(b.x - b.ux * 0.62 + px * 0.5, b.z - b.uz * 0.62 + pz * 0.5, 0.2, 0.34, yaw, Y.floor - 0.4, Y.floor - 0.02, { h: 95.9, ch: 0.02 }); b.lx = b.x - b.ux * 0.62; b.lz = b.z - b.uz * 0.62; }
    // the wash-place at the first: three basins let into a long block, each spilling into the next, their edges worn
    { const b = BOARDS[0], u = [b.ux, b.uz], P = (al, ac) => [b.lx + b.px * ac + u[0] * al, b.lz + b.pz * ac + u[1] * al], y = -74.0; this.basins = [];
      for (let i = 0; i < 3; i++) { const al = -0.1 + i * 1.5, top = y + 0.42 - i * 0.07, [x, z] = P(al, 1.25), f = top - 0.26;
        for (const [da, dc, ha, hc] of [[0, -0.52, 0.74, 0.12], [0, 0.52, 0.74, 0.12], [-0.64, 0, 0.1, 0.42], [0.64, 0, 0.1, 0.42]]) { const [bx, bz] = P(al + da, 1.25 + dc); B.box(bx, bz, hc, ha, b.yaw, y - 0.3, top - (da > 0 ? 0.05 : 0), { h: 92 + i, ch: 0.05, m: dc < 0 ? 0 : 0.3 }); }
        B.box(x, z, 0.42, 0.62, b.yaw, y - 0.3, f, { h: 94, ch: 0, k: 0.5 }); this.basins.push({ x, z, y: top - 0.09 });
        this.site.box({ x, z, hx: 0.66, hz: 0.76, yaw: b.yaw, y0: y - 1, y1: top, blocksCamera: false });
        // a kneeling stone before it, hollowed; and the scrubbing stone left on its edge
        const [kx, kz] = P(al, 2.25); B.box(kx, kz, 0.3, 0.36, b.yaw + (i - 1) * 0.1, y - 0.1, y + 0.1, { h: 96 + i, ch: 0.05, m: 0.4 }); if (i !== 1) { const [sx, sz] = P(al + 0.2, 1.78); B.turned(sx, sz, top - 0.01, [[0.1, 0], [0.12, 0.05], [0.07, 0.1], [0, 0.11]], 8, { h: 90.2, sx: 1.4 }); } }
    }
    // the moving board: one shape, three places
    { const K = new Blocks(); K.box(0, 0, 0.21, 0.035, 0, -0.28, 0.3, { h: 97.1, ch: 0.015, bottom: true }); K.box(0, 0, 0.05, 0.05, 0, 0.3, 0.42, { h: 95.4, ch: 0.02 }); K.box(0, 0, 0.13, 0.05, 0, 0.4, 0.47, { h: 95.4, ch: 0.02, bottom: true });
      this.boards = new THREE.InstancedMesh(K.build(), mats.arch, 3); this.boards.name = 'low-town-boards'; this.boards.castShadow = true; this.boards.frustumCulled = false; group.add(this.boards); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Vector3(); this._one = new THREE.Vector3(1, 1, 1); for (let i = 0; i < 3; i++) { this.anim[i] = this.set[i] ? 1 : 0; this._poseBoard(i); } }
    // the gate on its stem, moving together: the slab in the mouth, the stem up through the shaft
    { const K = new Blocks(); K.box(0, 0.2, W.mouthW + 0.1, 0.2, 0, 0, W.mouthH + 0.1, { h: 90, ch: 0.05, bottom: true }); for (const y of [0.5, 1.4, 2.3]) K.box(0, 0.42, W.mouthW - 0.1, 0.08, 0, y, y + 0.2, { h: 94, ch: 0.04, bottom: true });
      K.box(0, 0.2, 0.17, 0.14, 0, W.mouthH, W.deck - COURT + 0.75, { h: 92, ch: 0.03 }); K.box(0, 0.2, 0.32, 0.2, 0, W.deck - COURT + 0.6, W.deck - COURT + 0.95, { h: 95, ch: 0.04, bottom: true });
      const m = this.gateMesh = new THREE.Mesh(K.build(), mats.arch); m.name = 'low-town-gate'; m.castShadow = m.receiveShadow = true; m.position.set(W.x, COURT - 0.05, W.z); m.rotation.y = W.yaw; group.add(m); }
    // the drum and its wheel
    { const K = new Blocks(), R = 0.26, n = 12, tube = (x0, x1, r, h) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, c = (a + b) / 2; K.quad([x0, Math.cos(a) * r, Math.sin(a) * r], [x1, Math.cos(a) * r, Math.sin(a) * r], [x1, Math.cos(b) * r, Math.sin(b) * r], [x0, Math.cos(b) * r, Math.sin(b) * r], [0, Math.cos(c), Math.sin(c)], h, h + (x1 - x0) * 0.6, h + (x1 - x0) * 0.6, h, 0.75); K.quad([x1, 0, 0], [x1, 0, 0], [x1, Math.cos(b) * r, Math.sin(b) * r], [x1, Math.cos(a) * r, Math.sin(a) * r], [1, 0, 0], h, h, h + r, h + r, 0.7); K.quad([x0, 0, 0], [x0, 0, 0], [x0, Math.cos(b) * r, Math.sin(b) * r], [x0, Math.cos(a) * r, Math.sin(a) * r], [-1, 0, 0], h, h, h + r, h + r, 0.7); } };
      tube(-3.6, 1.95, 0.13, 91); tube(-0.8, 0.8, R + 0.06, 93.2); tube(-3.42, -3.05, R + 0.1, 94.1); tube(1.62, 1.8, 0.24, 95);
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, c = Math.cos(a), s = Math.sin(a), q = (r0, w, x) => [x, c * r0 - s * w, s * r0 + c * w]; for (const [x, nx] of [[1.66, -1], [1.76, 1]]) K.quad(q(0.2, -0.05, x), q(0.2, 0.05, x), q(0.95, 0.04, x), q(0.95, -0.04, x), [nx, 0, 0], 96, 96, 97, 97, 0.75); K.quad(q(0.2, 0.05, 1.66), q(0.2, 0.05, 1.76), q(0.95, 0.04, 1.76), q(0.95, 0.04, 1.66), [0, -s, c], 96, 96, 97, 97, 0.6); K.quad(q(0.2, -0.05, 1.66), q(0.2, -0.05, 1.76), q(0.95, -0.04, 1.76), q(0.95, -0.04, 1.66), [0, s, -c], 96, 96, 97, 97, 0.6); }
      for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832, m = (a + b) / 2, p = (t, r, x) => [x, Math.cos(t) * r, Math.sin(t) * r]; for (const [r, sg] of [[0.98, 1], [0.8, -1]]) K.quad(p(a, r, 1.62), p(a, r, 1.8), p(b, r, 1.8), p(b, r, 1.62), [0, sg * Math.cos(m), sg * Math.sin(m)], 98, 98.2, 98.2, 98, 0.75); for (const [x, nx] of [[1.62, -1], [1.8, 1]]) K.quad(p(a, 0.8, x), p(b, 0.8, x), p(b, 0.98, x), p(a, 0.98, x), [nx, 0, 0], 98.4, 98.4, 98.6, 98.6, 0.8); }
      const g = this.wheel = new THREE.Group(), m = new THREE.Mesh(K.build(), mats.arch); g.name = 'low-town-wheel'; m.castShadow = true; const [x, z] = worksAt(0, -0.32); g.position.set(x, W.deck + 3.25, z); g.rotation.y = W.yaw; g.add(m); this.drum = m; group.add(g); }
    // the trough, and the cords it hangs on (they lengthen: their own mesh, stretched)
    { const K = new Blocks(), T = TROUGH; for (const [x, z, hx, hz] of [[-T.hx + 0.08, 0, 0.08, T.hz], [T.hx - 0.08, 0, 0.08, T.hz], [0, -T.hz + 0.08, T.hx, 0.08], [0, T.hz - 0.08, T.hx, 0.08]]) K.box(x, z, hx, hz, 0, -T.h, 0, { h: 92.4, ch: 0.03, bottom: true }); K.box(0, 0, T.hx, T.hz, 0, -T.h, -T.h + 0.12, { h: 92, ch: 0, bottom: true }); for (const z of [-0.8, 0.8]) K.box(0, z, T.hx + 0.05, 0.07, 0, -0.5, -0.36, { h: 90.35, ch: 0.02, bottom: true });
      const m = this.trough = new THREE.Mesh(K.build(), mats.arch); m.name = 'low-town-trough'; m.castShadow = true; const [x, z] = worksAt(T.lx, T.lz); m.position.set(x, T.top, z); m.rotation.y = W.yaw; group.add(m); this._tx = x; this._tz = z;
      const L = new Blocks(); for (const s of [-1, 1]) for (const q of [-1, 1]) { const a = [s * 0.05, 1, q * 0.06], b = [s * 0.45, 0, q * 0.8]; for (const [dx, dz, n] of [[0.022, 0, [0, 0, 1]], [0, 0.022, [1, 0, 0]]]) L.quad([a[0] - dx, a[1], a[2] - dz], [a[0] + dx, a[1], a[2] + dz], [b[0] + dx, b[1], b[2] + dz], [b[0] - dx, b[1], b[2] - dz], n, 0, 0, 0, 0); }
      const gm = L.build(); this.cords = new THREE.Mesh(gm, new THREE.MeshLambertMaterial({ color: '#5a4836', side: THREE.DoubleSide })); this.cords.name = 'low-town-cords'; this.cords.position.set(x, T.top, z); this.cords.rotation.y = W.yaw; group.add(this.cords); }
    { const m = this.pegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.9, 8), new THREE.MeshStandardMaterial({ color: '#b98a66', roughness: 0.85 })); m.name = 'low-town-peg'; m.castShadow = true; const [x, z] = worksAt(1.25, -0.22); m.position.set(x, W.deck + 1.2, z); m.rotation.set(Math.PI / 2, 0, 0); m.rotation.z = -W.yaw; group.add(m); this.pegAt = new THREE.Vector3(x, W.deck + 1.15, z); }
    this._streams(group, ground); void ROW; void mergeSed; void bins; void strata;
  }
  _sideSign(b) { const ox = b.x - C.x, oz = b.z - C.z; return -b.uz * ox + b.ux * oz > 0 ? 1 : -1; }
  _poseBoard(i) {
    const b = BOARDS[i], k = this.anim[i], e = k * k * (3 - 2 * k), up = Math.sin(Math.PI * clamp01(k)) * 0.62, x = lerp(b.x, b.lx + b.px * 0.29, e), z = lerp(b.z, b.lz + b.pz * 0.29, e);
    this._e.set(0, b.yaw + e * Math.PI / 2, 0); this._q.setFromEuler(this._e); this._p.set(x, GUTTER_Y.floor + 0.26 + up, z); this._m.compose(this._p, this._q, this._one); this.boards.setMatrixAt(i, this._m); this.boards.instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------------------------ the running water: the gutter's, and what it spills
  _streams(group, ground) {
    const pos = [], a = [], idx = [], Y = GUTTER_Y, strip = (P, hw, kind, v0 = 0) => {   // P: [x, y, z, across x, across z]
      let s = v0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[Math.max(0, i - 1)]; if (i) s += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); for (const sg of [-1, 1]) { pos.push(p[0] + p[3] * hw * sg, p[1], p[2] + p[4] * hw * sg); a.push(sg, s, kind, i && Math.abs(p[1] - q[1]) > 0.4 * Math.hypot(p[0] - q[0], p[2] - q[2]) ? 1 : 0); } if (i) { const o = pos.length / 3 - 4; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } };
    { const n = Math.ceil(GUTTER_L / 2), P = []; for (let i = 0; i <= n; i++) { const p = gutterAt(GUTTER_L * i / n), q0 = gutterAt(Math.max(0, GUTTER_L * i / n - 0.8)), q1 = gutterAt(Math.min(GUTTER_L, GUTTER_L * i / n + 0.8)), l = Math.hypot(q1.x - q0.x, q1.z - q0.z) || 1; P.push([p.x, Y.water, p.z, (q1.z - q0.z) / l, -(q1.x - q0.x) / l]); } strip(P, 0.19, 0); }
    // out over each board's lip
    { const b = BOARDS[0], u = [b.ux, b.uz], S = this.basins; strip([0, 0.3, 0.72, 0.86].map((d, i) => [b.lx + b.px * d, [Y.water, Y.water - 0.01, Y.water - 0.03, S[0].y][i], b.lz + b.pz * d, u[0], u[1]]), 0.2, 1);
      for (let i = 0; i < 3; i++) { const q = S[i], w = 0.54; strip([-1, 1].map((d) => [q.x + u[0] * w * d, q.y, q.z + u[1] * w * d, b.px, b.pz]), 0.4, 1, i * 2); if (i < 2) strip([[q.x + u[0] * 0.5, q.y + 0.005, q.z + u[1] * 0.5, b.px, b.pz], [q.x + u[0] * 0.78, q.y - 0.01, q.z + u[1] * 0.78, b.px, b.pz], [q.x + u[0] * 0.86, S[i + 1].y, q.z + u[1] * 0.86, b.px, b.pz]], 0.16, 1); } }
    for (const i of [1, 2]) { const b = BOARDS[i], P = [], u = [b.ux, b.uz]; P.push([b.lx, Y.water, b.lz, ...u], [b.lx + b.px * 0.5, Y.water - 0.01, b.lz + b.pz * 0.5, ...u]);
      if (i === 1) { for (let k = 1; k <= 7; k++) { const t = k / 7 * 0.74; P.push([b.lx + b.px * (0.5 + t * 1.1), Y.water - 4.9 * t * t, b.lz + b.pz * (0.5 + t * 1.1), ...u]); } }
      else for (let k = 1; k <= 14; k++) { const d = 0.5 + k * 0.45, x = b.lx + b.px * d, z = b.lz + b.pz * d; P.push([x, Math.min(Y.water - 0.02 * k, ground(x, z) + 0.05), z, ...u]); }
      strip(P, i === 1 ? 0.2 : 0.24, i + 1); }
    // off the gutter's end, into the trough
    { const e = gutterAt(GUTTER_L), P = []; for (let k = 0; k <= 5; k++) { const t = k / 5 * 0.36; P.push([e.x + e.ux * t * 0.9, Y.water - 4.9 * t * t, e.z + e.uz * t * 0.9, e.uz, -e.ux]); } strip(P, 0.17, 4); }
    { const T = TROUGH, u = [Math.sin(WORKS.yaw), Math.cos(WORKS.yaw)]; strip([-1, 1].map((d) => [this._tx + u[0] * (T.hz - 0.14) * d, 0, this._tz + u[1] * (T.hz - 0.14) * d, u[1], -u[0]]), T.hx - 0.13, 5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(C.x, -75, C.z), 62);
    const L = this.site.lake.U; const U = this.U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTime: L.uTime, uDay: L.uDay, uHor: L.uHor, uZen: L.uZen, uSunDir: L.uSunDir, uSun: L.uSun, uFront: { value: 0 }, uOn: { value: [0, 0, 0, 0, 0] }, uBasin: { value: -99 } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
      vertexShader: `attribute vec4 aK; uniform float uOn[5]; uniform float uBasin; varying vec4 vK; varying vec3 vW; varying float vOn;
        #include <fog_pars_vertex>
        void main() { vK = aK; vec3 p = position; int k = int(aK.z + 0.5); vOn = k == 0 ? 1.0 : k == 1 ? uOn[0] : k == 2 ? uOn[1] : k == 3 ? uOn[2] : k == 4 ? uOn[3] : 1.0; if (k == 5) p.y = uBasin; vW = p; vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `uniform float uTime, uDay, uFront; uniform vec3 uHor, uZen, uSun, uSunDir; varying vec4 vK; varying vec3 vW; varying float vOn;
        #include <common>
        #include <fog_pars_fragment>
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        void main() { float on = vOn; if (vK.z < 0.5) on = smoothstep(uFront, uFront - 0.8, vK.y); if (on < 0.02) discard;
          float still = step(4.5, vK.z), sp = mix(1.9, 5.0, vK.w) * (1.0 - still * 0.9), s = vn(vec2(vK.x * 2.2 + vK.y * 0.13, vK.y * 2.6 - uTime * sp)) * 0.6 + vn(vec2(vK.x * 5.0, vK.y * 5.5 - uTime * sp * 1.6)) * 0.4;
          vec3 V = normalize(cameraPosition - vW), N = normalize(vec3((s - 0.5) * 0.5, 1.0, (vn(vW.xz * 6.0 + uTime) - 0.5) * 0.4)); float f = pow(1.0 - max(dot(N, V), 0.0), 3.0), gl = pow(max(dot(reflect(-V, N), uSunDir), 0.0), 90.0);
          vec3 col = mix(vec3(0.16, 0.26, 0.23) * (0.12 + 0.88 * uDay), mix(uHor, uZen, 0.4), clamp(f + 0.12, 0.0, 1.0)); float str = smoothstep(0.52, 0.78, s); col += uHor * str * (0.10 + 0.5 * vK.w) * (0.15 + 0.85 * uDay) + uSun * gl * 0.9 * uDay;
          float a = (mix(0.55, 0.42 + 0.4 * str, vK.w) + f * 0.3 + gl) * on * (vK.w > 0.5 ? smoothstep(1.0, 0.7, abs(vK.x) + (s - 0.5) * 0.4) : 1.0);
          gl_FragColor = vec4(col, clamp(a, 0.0, 0.95));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` });
    const m = new THREE.Mesh(g, mat); m.name = 'low-town-streams'; m.renderOrder = 6; group.add(m);
  }

  // ------------------------------------------------------------------ what he does
  register(I, game, opened) {
    this.game = game; const S = this.site;
    this.items = BOARDS.map((b) => I.add({ id: 'low-town-board-' + b.i, position: new THREE.Vector3(b.x, GUTTER_Y.top + 0.7, b.z), radius: 1.6, prompt: 'Move the board across', enabled: !this.set[b.i], onInteract: () => {
      game.controller.startInteract(this.items[b.i].position, 1.1, () => { if (this.set[b.i]) return; this.set[b.i] = true; this.items[b.i].enabled = false; this.save(); V.board(game.sound, this.items[b.i].position);
        const first = this.target > b.s && this.front >= b.s - 1, T = [
          ['The gutter', 'The board lifts out of the run and fits the gap beside it. The water stops falling into the basins and goes on, round the edge of the lake.'],
          ['Over the slip', 'The bank has gone from under the gutter here, and the gutter has stayed where it was put. You move the board across, and the water goes on over the gap.'],
          ['The last board', 'The water turns the corner and goes out along the causeway to the works.']][b.i];
        S.toast(T[0], first ? T[1] : 'The board fits the gap beside it. The run is dry here. The water is being turned out somewhere before this.', 7); });
    } }));
    this.item = I.add({ id: 'low-town-peg', position: this.pegAt, radius: 1.9, prompt: 'Draw the peg', enabled: !opened, onInteract: () => {
      game.controller.startInteract(this.pegAt, this.full ? 1.4 : 1.0, () => {
        if (this.open) return;
        if (!this.full) { V.creak(game.sound, this.pegAt, 0.6); this._jolt = 1; S.toast('The gate', this.front >= GUTTER_L - 0.5 ? 'The trough is filling. The peg is still tight in its hole.' : 'A peg through the post keeps the wheel from turning, and it will not come. The gate hangs on one end of the cords, down the shaft. On the other hangs a stone trough, out over the water, empty. The gutter comes along the causeway and ends just above it, dry.', 8); return; }
        this.start();
      });
    } });
    if (opened) { this.set = [true, true, true]; for (const it of this.items) it.enabled = false; for (let i = 0; i < 3; i++) { this.anim[i] = 1; this._poseBoard(i); } this.front = GUTTER_L; this.fill = 1; this.full = this.open = true; this.sunk = 1; this.gate = 1; this.t = 99; this._lay(true); }
    else this.front = this.target;
    this._pose(0);
  }
  start() {
    const g = this.game; this.open = true; this.item.enabled = false; this.t = 0; this.view = 7; V.peg(g.sound, this.pegAt); if (g.cam) g.cam.shake = Math.max(g.cam.shake, 0.05); if (g.input) g.input.rumble(0.6, 0.6, 220);
    this.onOpen();
  }
  /** The peg, drawn: lying on the deck by the post. */
  _lay(now) { const m = this.pegMesh, [x, z] = worksAt(1.9, -1.0); if (now) { m.position.set(x, WORKS.deck + 0.06, z); m.rotation.set(Math.PI / 2, 0, 0.7); } }

  update(dt, ctx) {
    const S = ctx.sound, p = ctx.pos, target = this.target, g = this.game;
    // the water, along to wherever a board turns it out
    if (this.front < target) this.front = Math.min(target, this.front + RUN * dt); else if (this.front > target) this.front = target;
    for (let i = 0; i < 3; i++) { const k = this.set[i] ? 1 : 0; if (this.anim[i] !== k) { this.anim[i] = clamp(this.anim[i] + Math.sign(k - this.anim[i]) * dt * 1.7, 0, 1); this._poseBoard(i); } }
    const at_ = this.stop, on = this.U.uOn.value; this.U.uFront.value = this.front;
    for (let i = 0; i < 3; i++) { const w = i === at_ && this.front >= BOARDS[i].s - 0.8 ? 1 : 0; on[i] += (w - on[i]) * Math.min(1, dt * (w ? 4 : 2.2)); }
    { const w = this.front >= GUTTER_L - 0.2 && !this.open ? 1 : 0; on[3] += (w - on[3]) * Math.min(1, dt * 5); if (w && this.fill < 1) { this.fill = Math.min(1, this.fill + dt / FILL); this.sunk = 0.045 * this.fill; if (this.fill >= 1) { this.full = true; V.creak(S, this.trough.position, 1.2); this._jolt = 1; if (Math.hypot(p.x - WORKS.x, p.z - WORKS.z) < 40) this.site.toast('The trough', 'The trough takes the water, and fills, and the cords go tight. Now it is as heavy as the gate, and a little more.', 6); } } }
    // the peg out: the trough goes down, the wheel round, the gate up
    if (this.open && this.t < 40) {
      const t0 = this.t; this.t += dt; const u = clamp01((this.t - 0.5) / 8), e = u * u * (3 - 2 * u); this.sunk = lerp(0.045, 1, e); this.gate = smoothstep(1.2, 8.2, this.t);
      { const f = clamp01(this.t / 0.5), [x, z] = worksAt(1.9, -1.0), m = this.pegMesh; m.position.set(lerp(this.pegAt.x, x, f), WORKS.deck + lerp(1.2, 0.06, f * f), lerp(this.pegAt.z, z, f)); m.rotation.z = -WORKS.yaw + f * 2.6; }
      if (u > 0 && u < 1 && ((this.sunk * 34) | 0) !== this._tooth) { this._tooth = (this.sunk * 34) | 0; V.ratchet(S, this.wheel.position); }
      if (t0 < 1.2 && this.t >= 1.2) { V.gate(S, ctx.pos); if (g.cam) g.cam.shake = Math.max(g.cam.shake, 0.09); if (g.input) g.input.rumble(0.8, 0.3, 700); }
      if (this.t > 1.2 && this.t < 7 && g.cam) g.cam.shake = Math.max(g.cam.shake, 0.012);
    }
    // his eyes go to it, unless he is looking somewhere himself
    if (this.view > 0 && g && g.cam) { this.view -= dt; if (g.cam.idleLook > 0.5 && this.t > 1.6) { const a = Math.atan2(C.x - 3 - p.x, C.z - 16 - p.z); g.cam.yaw += angleDiff(g.cam.yaw, a) * (1 - Math.exp(-1.1 * dt)); g.cam.pitch += (0.2 - g.cam.pitch) * (1 - Math.exp(-1.2 * dt)); } }
    this._pose(dt);
    if ((this._s -= dt) <= 0) { this._s = 0.55; const near = this._near(p, Math.min(this.front, GUTTER_L)); if (near.d < 9) V.run(S, near, 1 - near.d / 12); }
  }
  /** The running water nearest him (for its sound). */
  _near(p, to) { let b = 1e9; const N = this._n || (this._n = { x: 0, y: -73.8, z: 0, d: 0 }); for (const q of GUTTER) { if (q.s > to) break; const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < b) { b = d; N.x = q.x; N.z = q.z; } } N.d = Math.sqrt(b); return N; }
  _pose(dt) {
    this._jolt = Math.max(0, (this._jolt || 0) - dt * 1.6); const T = TROUGH, sway = Math.sin((this.U.uTime.value || 0) * 1.1) * 0.012 + Math.sin(this._jolt * 20) * this._jolt * 0.03, y = T.top - this.sunk * T.drop;
    this.trough.position.y = y; this.trough.rotation.z = sway; this.cords.position.y = y - 0.1; this.cords.scale.y = BEAM - y + 0.1; this.drum.rotation.x = -this.sunk * 13 + Math.sin(this._jolt * 24) * this._jolt * 0.05;
    this.gateMesh.position.y = COURT - 0.05 + GATE_UP * this.gate * (1 - this.shut); this.U.uBasin.value = this.fill > 0.02 ? y - 0.16 - (1 - this.fill) * 0.55 : -99;
  }
}
void at;
