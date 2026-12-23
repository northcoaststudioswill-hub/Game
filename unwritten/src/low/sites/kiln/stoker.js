// The Stoker: what the Makers fed the top of the kiln with. A pole as long as the chamber is wide from its middle to its
// wall, hung over a post that stands in the hearth, a charging fork of fired clay at the long end and a clay weight on
// a rope at the short one, so that one hand could have worked it. It is still working. It minds the hearth; when he
// comes in it minds him.
//
// Everything about it is the see-saw: the fork up is the weight down, where he can reach it. What it does:
//   slam   the fork goes up, waits, comes down along its line. Step aside; or strike it as it falls, and it is
//          thrown up and the weight comes down on the floor. The fork lies stuck after: it can be struck.
//   sweep  the fork is laid on the floor, drawn back, and dragged round. Jump it. Worn low it comes back again.
//   toss   a forkful of coals thrown to where he is going. They lie burning.
//   stoke  wood let into the hearth, and the hearth's heat thrown out along the floor. Get off from it, or over it;
//          or drop a damper first. The hearth stays too hot to stand by for a while.
//   A damper struck (two, either side of the flue) cuts the draught: the hearth sinks, and it leaves him and reaches up to
//   put the slab back, its weight on the floor. That is when it is open.

import * as THREE from 'three';
import { clamp, clamp01, lerp, angleDiff, easeInOutCubic, makeRng, TAU } from '../../../core/math.js';
import { ROW } from '../../../world/strata.js';
import { prism, circle, revolve } from '../../../world/sedgen.js';
import { paint, mergeGeos } from '../../../meru/life/shapes.js';
import { Puffs } from '../../../descent/life/puffs.js';
import { STOKER as K } from './stokerConfig.js';
import { CH, onEll, wx, wz, toS, toP, ellR } from './plan.js';
import { block, brickH } from './geo.js';
import { KilnLink, strikeable } from './foe.js';
import * as V from './voices.js';

const C5 = CH[5], CX = wx(C5.s, 0), CZ = wz(C5.s, 0), FY = C5.f, AIR = { air: 1, climb: 1, hang: 1, plunge: 1 };
const DAMP = [-0.4, 0.4].map((th) => { const q = onEll(C5, th, 1.0); return { th, s: q.s, p: q.p, x: wx(q.s, q.p), z: wz(q.s, q.p), yaw: Math.atan2(wx(q.s, q.p) - CX, wz(q.s, q.p) - CZ) }; });
const COALS = 12, MARKS = 6;
/** Thinned out where it stands right before the eye. */
const THIN = `#include <clipping_planes_fragment>
  { float nk = smoothstep(0.9, 2.4, length(vViewPosition)); vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float b = (mod(q.x * 2.0 + q.y * 3.0 + floor(q.x * 0.5) + floor(q.y * 0.5) * 2.0, 4.0) * 4.0 + mod(q.x + q.y * 2.0, 4.0) + 0.5) / 16.0; if (b > nk + 0.02) discard; }`;

/** What stands of it: brick into `br`, dressed stone into `dr` (build.js merges them with the rest), and their colliders. */
export function hearthParts(world, br, dr) {
  const S = world.strata, C = world.collision, tag = 'low-kiln';
  // what stands: the hearth's ring, the post in it, the flue's two mouths with the slots over them, two stacks of billets
  br.push(revolve(S, { x: CX, y: 0, z: CZ, row: ROW.WOOD, nu: 40, nv: 6, profile: (v) => [[2.12, FY - 0.2], [2.1, FY + 0.3], [2.06, FY + 0.68], [1.95, FY + 0.78], [1.8, FY + 0.72], [1.74, FY + 0.5], [1.7, FY + 0.2]][Math.round(v * 6)], coord: (p) => brickH(p.y * 0.6 + 0.2), amp: 0.05, erosion: 0.04 }));
  br.push(prism(S, { row: ROW.WOOD, outline: circle(CX, CZ, 0.62, 14), y0: FY, y1: FY + 1.7, rowH: 0.14, amp: 0.05, scale: (v) => 1.25 - v * 0.32, coord: (p) => brickH(p.y * 0.8) }));
  dr.push(prism(S, { row: ROW.ARCH, outline: circle(CX, CZ, 0.66, 14), y0: FY + 1.66, y1: FY + 1.95, rowH: 0.14, amp: 0.02, coord: (p) => p.y * 1.2 }));
  C.addCylinder({ x: CX, z: CZ, r: 2.1, y0: FY - 1, y1: FY + 0.95, walkable: false, climbable: false, blocksCamera: false, tag }); C.addCylinder({ x: CX, z: CZ, r: 0.7, y0: FY - 1, y1: FY + 2.2, walkable: false, climbable: false, blocksCamera: false, tag });
  for (const D of DAMP) {
    const s = D.s, p = D.p, g = 0.95;
    for (const sd of [-1, 1]) { dr.push(block(S, s - 0.35, s + 1.1, p + sd * g - 0.24, p + sd * g + 0.24, FY - 0.3, FY + 4.1, { c0: sd })); C.addBox({ x: wx(s + 0.35, p + sd * g), z: wz(s + 0.35, p + sd * g), hx: 0.75, hz: 0.26, yaw: 0.216, y0: FY - 1, y1: FY + 4.1, walkable: false, climbable: false, blocksCamera: false, tag }); }
    dr.push(block(S, s - 0.42, s + 0.9, p - g - 0.42, p + g + 0.42, FY + 4.05, FY + 4.55, { c0: 2 }));
    C.addBox({ x: wx(s + 0.5, p), z: wz(s + 0.5, p), hx: 0.5, hz: 0.8, yaw: 0.216, y0: FY - 1, y1: FY + 4.3, walkable: false, climbable: false, tag });
  }
}

export class Stoker {
  constructor(site) {
    this.site = site; this.link = new KilnLink(this); this.hp = K.hp; this.awake = false; this.beaten = false; this.state = 'tend'; this.t = 0;
    this.yaw = Math.atan2(-1, 0.2); this.lift = K.rest; this.w = 0; this.cd = 1; this.last = ''; this.stokeCd = 6; this.toldAt = -9; this.told = false; this.dir = 1; this.away = 0; this.flash = 0;
    this.heat = 0; this.hotT = 0; this.hotTick = 0; this.ring = null; this.swung = false; this.near = 0; this.rng = makeRng(5150);
    this.weight = new THREE.Vector3(CX, FY + 1, CZ); this.tip = new THREE.Vector3(CX, FY + 3, CZ); this._p = new THREE.Vector3(); this._q = new THREE.Vector3(); this._bob = 0; this._bobV = 0; this.J = { x: 0, z: 0, vx: 0, vz: 0, l: 0, vl: 0, w: 0, vw: 0 };
    this.damp = DAMP.map((d, i) => ({ ...d, i, y: 0, want: 0, spent: 0, target: strikeable('low-damper-' + i, d.x, FY + 1.5, d.z, 0.8, () => this._damper(i)) }));
    this.coals = Array.from({ length: COALS }, () => ({ on: false, fly: 0, x: 0, y: 0, z: 0, x0: 0, y0: 0, z0: 0, t: 0, life: 0, tick: 0, k: 1 }));
    this.stats = { slam: 0, sweep: 0, toss: 0, stoke: 0, damped: 0, turned: 0, hits: 0, took: 0 };
  }
  // ---- what the game's blows ask (foe.js)
  get alive() { return this.awake && !this.beaten; }
  get forkOpen() { return this.state === 'slamStuck'; }
  get _onFork() { const c = this.link.controller; if (!this.forkOpen || !c) return false; const p = c.pos; return Math.hypot(p.x - this.tip.x, p.z - this.tip.z) < Math.hypot(p.x - this.weight.x, p.z - this.weight.z); }
  get cx() { return this._onFork ? this.tip.x : this.weight.x; } get cz() { return this._onFork ? this.tip.z : this.weight.z; }
  get y0() { return this._onFork ? FY : this.weight.y - 0.7; } get top() { return this._onFork ? FY + 0.8 : this.weight.y + 0.7; }
  get grounded() { return this.weight.y < FY + 0.95; }
  _S() { const S = this.site.game && this.site.game.sound; return S && S.ready ? S : null; }

  struck(p, dx, dz, power, ray = false) {
    if (this.beaten) return false; let k = 0;
    const W = this.weight, r = ray ? 1.4 : K.weightR + 0.35;
    if (Math.hypot(p.x - W.x, p.z - W.z) < r && Math.abs(p.y - W.y) < 1.05) k = this.state === 'choke' || this.state === 'turned' ? K.openK : K.weightK;
    else if (this.forkOpen) {
      // anywhere along the pole's last few metres, where it lies on the floor
      const ex = p.x - CX, ez = p.z - CZ, sx = Math.sin(this.yaw), sz = Math.cos(this.yaw), a = ex * sx + ez * sz, b = Math.abs(ex * sz - ez * sx); if (a > 4.6 && a < K.L + 0.8 && b < 1.15 && p.y < FY + 1.9) k = K.forkK;
    }
    if (!k) return false;
    this.hp -= (ray ? 1.6 * power / 2.2 : power) * k; this.flash = 1; this.stats.hits++; this._bobV += 2.4;
    // (drawn only) the weight goes off along the blow and comes back, spinning on its rope, and the pole feels it from end to end; the fork, struck where it lies, leaps
    { const J = this.J, q = Math.min(2, 0.55 + 0.45 * power), l = Math.hypot(dx, dz) || 1, onW = Math.hypot(p.x - W.x, p.z - W.z) < Math.hypot(p.x - this.tip.x, p.z - this.tip.z); if (onW) { J.vx += dx / l * 2.3 * q; J.vz += dz / l * 2.3 * q; J.vw += ((this.stats.hits & 1) ? 3 : -3) * q; { const o = ((this.stats.hits & 1) ? 3.3 : -3.3) * q; J.vy = Math.max(J.vy || 0, 0) + 2.3 * q; /* (along the blow it goes behind him: to the side and up he can see it) */ J.vx += -dz / l * o; J.vz += dx / l * o; } J.vl -= 0.75 * q; if (this.bv) this.bv.vy -= 2.4 * q; } else { J.vl += 0.3 * q; if (this.bv) this.bv.vy += 4.2 * q; } }
    if (this.puffs) this.puffs.spawn(p.x, p.y, p.z, 6, 0.9, dx * 0.7, dz * 0.7, 0.8); const S = this._S(); if (S) V.weightStruck(S, p, k > 1);
    if (!this.awake) this.wake();
    if (this.hp <= 0.05) { this.hp = 0; this.link.felled(); this._beat(); }
    return true;
  }
  _damper(i) {
    const D = this.damp[i]; if (this.beaten || D.want || D.spent > 0) return false;
    D.want = 1; const S = this._S(); if (S) V.damperFall(S, this._p.set(D.x, FY + 1, D.z)); this.site.told('damper'); if (this.puffs) this.puffs.spawn(D.x, FY + 0.3, D.z, 12, 1.2, 0, 0, 1.2);
    this.stats.damped++; this.heat = 0; this.hotT = 0; this.ring = null; this.site.heat.damped = 7;
    if (!this.awake) this.wake(); this.dampI = i; this.enter('choke'); const A = this.site.game; if (A) A.cam.shake = Math.max(A.cam.shake, 0.06); return true;
  }

  build(group) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); this.matW = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: '#ffb27a', emissiveIntensity: 0 });

    // the pole and its fork, along +z from the pivot, in the arm's own frame
    const cy = (r0, r1, len, z, c, jit = 0.16, n = 9) => { const g = new THREE.CylinderGeometry(r1, r0, len, n, 3); g.rotateX(Math.PI / 2); g.translate(0, 0, z); return paint(g, c, jit, (len * 100) | 0); };
    const bx = (w, h, d, x, y, z, c, j = 0.1) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, c, j, 3); };
    const P = [cy(0.23, 0.13, 6.7, 3.35, '#c09a68'), cy(0.2, 0.25, 3.1, -1.55, '#a9835a')];
    for (const z of [-2.7, -2.5, -0.5, -0.36, 0.36, 0.5, 2.4, 4.6, 6.0, 6.14]) P.push(cy(0.27 - Math.max(0, z) * 0.014, 0.27 - Math.max(0, z) * 0.014, 0.1, z, '#5b3f2e', 0.1, 9));                       // rope whippings
    P.push(bx(0.34, 0.3, 0.9, 0, 0, 6.6, '#e0cda4')); P.push(bx(1.5, 0.2, 0.24, 0, 0, 7.0, '#4f978d'));
    for (const x of [-0.66, 0, 0.66]) { const g = new THREE.CylinderGeometry(0.045, 0.1, 1.6, 6, 4); g.rotateX(Math.PI / 2); g.translate(x, 0, 7.8); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const e = clamp01((q.getZ(i) - 7) / 1.6); q.setY(i, q.getY(i) + 0.22 * Math.sin(e * Math.PI) * -1 + e * 0.1); } g.computeVertexNormals(); P.push(paint(g, '#e6d5ae', 0.08, 8)); }
    this.arm = new THREE.Group(); this.arm.rotation.order = 'YXZ'; // (the pole gives: it is a long tree. uBend: how far its far end is behind the middle of it, up and across)
    this.bend = { value: new THREE.Vector2() }; const matP = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, emissive: '#ffb27a', emissiveIntensity: 0 }); this.matP = matP;
    matP.onBeforeCompile = (sh) => { sh.uniforms.uBend = this.bend; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uBend;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float bq = position.z / 8.0; bq *= bq; transformed.xy += uBend.yx * bq; }'); sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', THIN); }; mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', THIN); };
    const pole = new THREE.Mesh(mergeGeos(P), matP); pole.castShadow = pole.receiveShadow = true; pole.name = 'low-stoker-pole'; this.arm.add(pole);
    // the forked head it turns in, with a cap over
    const Y = [bx(0.2, 1.15, 0.5, -0.4, -0.05, 0, '#8c4a35'), bx(0.2, 1.15, 0.5, 0.4, -0.05, 0, '#8c4a35'), bx(1.06, 0.26, 0.6, 0, -0.55, 0, '#7a3f2d')]; const pin = new THREE.CylinderGeometry(0.09, 0.09, 1.2, 8); pin.rotateZ(Math.PI / 2); Y.push(paint(pin, '#4b8d84', 0.05, 2));
    this.yoke = new THREE.Mesh(mergeGeos(Y), mat); this.yoke.name = 'low-stoker-yoke'; this.yoke.castShadow = true;
    // the coals it carries on the tines
    const lump = (n, r, seed, flat = 0.5) => { const q = makeRng(seed), L = []; for (let i = 0; i < n; i++) { const g = new THREE.IcosahedronGeometry(0.1 + q() * 0.13, 0), a = q() * TAU, d = Math.sqrt(q()) * r; g.rotateX(q() * 3); g.rotateY(q() * 3); g.translate(Math.cos(a) * d, (1 - d / r) * flat * q() + 0.05, Math.sin(a) * d); L.push(paint(g, q() > 0.4 ? '#ff7a26' : q() > 0.4 ? '#ffb04a' : '#5a2417', 0.3, i + 1)); } return mergeGeos(L); };
    this.matC = new THREE.MeshBasicMaterial({ vertexColors: true }); this.load = new THREE.Mesh(lump(12, 0.7, 9, 0.35), this.matC); this.load.position.set(0, 0.08, 7.7); this.load.scale.setScalar(0.001); this.arm.add(this.load); this.load.name = 'low-stoker-load';
    this.bed = new THREE.InstancedMesh(lump(26, 1.2, 21, 0.3), this.matC, COALS); this.bed.frustumCulled = false; this.bed.name = 'low-stoker-coals'; this.bed.count = 0; this._o = new THREE.Object3D();
    // the weight: a great clay bob on a rope, a band of glaze round its belly
    const L = [[0.0, -0.62], [0.3, -0.6], [0.52, -0.4], [0.62, -0.05], [0.56, 0.28], [0.34, 0.5], [0.16, 0.58], [0.16, 0.74], [0.0, 0.76]], wg = new THREE.LatheGeometry(L.map(([r, y]) => new THREE.Vector2(r, y)), 18), n = wg.attributes.position.count, co = new Float32Array(n * 3), a = new THREE.Color('#a4573d'), b = new THREE.Color('#4f978d'), d = new THREE.Color('#e3d3ae');
    for (let i = 0; i < n; i++) { const y = wg.attributes.position.getY(i), c = y > -0.45 && y < 0.1 ? b : y >= 0.1 && y < 0.4 ? d : a; co.set([c.r, c.g, c.b], i * 3); } wg.setAttribute('color', new THREE.BufferAttribute(co, 3)); wg.deleteAttribute('uv');
    this.bob = new THREE.Mesh(wg, this.matW); this.bob.castShadow = true; this.bob.name = 'low-stoker-weight';
    const rope = new THREE.CylinderGeometry(0.045, 0.045, 1, 6); rope.translate(0, -0.5, 0); this.rope = new THREE.Mesh(paint(rope, '#cbb28a', 0.15, 4), mat); this.rope.name = 'low-stoker-rope';
    // the slabs in the flue's mouths
    const sl = mergeGeos([paint(new THREE.BoxGeometry(0.22, 2.6, 1.42).translate(0, 1.3, 0), '#9c5a42', 0.1, 6), paint(new THREE.BoxGeometry(0.26, 0.24, 1.5).translate(-0.02, 1.35, 0), '#4f978d', 0.06, 7), paint(new THREE.TorusGeometry(0.2, 0.05, 5, 12).rotateY(Math.PI / 2).translate(-0.18, 0.75, 0), '#cbb28a', 0.1, 8)]);
    this.slabs = new THREE.InstancedMesh(sl, mat, 2); this.slabs.castShadow = true; this.slabs.frustumCulled = false; this.slabs.name = 'low-dampers'; group.add(this.slabs);
    // the heat thrown out along the floor
    this.ringM = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ uniforms: { uT: this.site.world.shared.uTime, uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT; uniform float uA; varying vec2 vUv; float h(float x) { return fract(sin(x * 91.7) * 4375.5); } float n(float x) { float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); }
        void main() { float x = vUv.x * 60.0, k = 0.45 + 0.55 * n(x + uT * 3.0) * n(x * 2.3 - uT * 5.0) * 2.0, a = smoothstep(k, 0.0, vUv.y) * uA; if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.95, 0.2, 0.04), vec3(1.0, 0.75, 0.35), a) * a * 1.6, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.ringM.visible = false; this.ringM.position.set(CX, FY + 0.02, CZ); this.ringM.renderOrder = 6; this.ringM.name = 'low-stoker-heat';
    // what falls on the floor before the thing itself does: the pole's shadow drawing in under it, the light of coals coming down
    { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(MARKS * 3), 3));
      this.markM = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { uT: this.site.world.shared.uTime }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: 'attribute vec3 aM; varying vec3 vM; varying vec2 vQ; void main() { vM = aM; vQ = position.xz * 2.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float uT; varying vec3 vM; varying vec2 vQ; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
          void main() { vec4 c; float k = vM.y, go = vM.z;
            if (vM.x < 0.5) { float e = 1.0 - abs(vQ.x), n = min(1.0 - abs(vQ.y), 0.08) / 0.08, w = mix(1.0, 0.34, k); float g = vn(vec2(vQ.x * 5.0, vQ.y * 22.0 + uT * 1.5)); e += (g - 0.5) * 0.10; float sh = smoothstep(w, w * 0.45, abs(vQ.x)) * n, rim = smoothstep(0.0, 0.06, e) * smoothstep(0.30, 0.04, e) * n * (0.15 + 1.1 * g); c = vec4(mix(vec3(0.045, 0.02, 0.012), vec3(1.0, 0.62, 0.26), clamp(rim * go * 1.4, 0.0, 1.0)), sh * (0.24 + 0.52 * k) + rim * (0.16 * k + 0.50 * go)); }
            else { float an = atan(vQ.y, vQ.x), g = vn(vec2(an * 7.0, uT * 2.0)) * 0.6 + vn(vec2(an * 19.0, -uT * 3.0)) * 0.4, r = length(vQ) + (g - 0.5) * 0.06, rim = smoothstep(1.0, 0.95, r) * smoothstep(0.80, 0.93, r), in1 = smoothstep(1.0, 0.0, r); float f = 0.85 + 0.15 * sin(uT * 23.0 + vQ.x * 5.0); c = vec4(mix(vec3(0.95, 0.28, 0.06), vec3(1.0, 0.72, 0.34), rim), (rim * (0.15 + 0.40 * go) * (0.2 + 1.2 * g) + in1 * in1 * 0.55 * k + smoothstep(0.03, 0.0, abs(r - mix(1.0, 0.12, k))) * 0.5 * step(r, 1.0) * go) * f); }
            if (c.a < 0.01) discard; gl_FragColor = c;
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` }), MARKS); this.markM.count = 0; this.markM.frustumCulled = false; this.markM.renderOrder = 5; this.markM.name = 'low-stoker-marks'; group.add(this.markM); }
    this.arm.position.set(CX, FY + K.pivot, CZ); this.yoke.position.set(CX, FY + K.pivot, CZ);
    group.add(this.arm, this.yoke, this.bob, this.rope, this.bed, this.ringM); this.puffs = new Puffs(group, 140, '#e6c49a'); this._pose(0);
  }
  attach(game) { this.link.attach(game); this._dampers(game); }
  _dampers(game) { if (!Array.isArray(game.cairns)) return; for (const D of this.damp) if (!game.cairns.includes(D.target)) game.cairns.push(D.target); }

  wake() {
    if (this.awake || this.beaten) return; this.awake = true; this.away = 0; this.cd = 0.4; this.stokeCd = 7; this.enter('notice'); const S = this._S(); if (S) V.poleCreak(S, this.arm.position, 1.3); this.site.told('wake');
  }
  /** Back to its work, whole (he rested, came apart, or went away). */
  reset() {
    if (this.beaten) return; this.awake = false; this.hp = K.hp; this.heat = 0; this.hotT = 0; this.ring = null; this.cd = 1; this.last = ''; this.link.clear(); this.enter('tend');
    for (const q of this.coals) q.on = false; for (const D of this.damp) { D.want = 0; D.spent = 0; }
  }
  /** Laid down for good (he came back to a kiln that is out). */
  still() { this.beaten = true; this.awake = false; this.state = 'still'; this.lift = K.down; this.yaw = this.restYaw; this.hp = 0; for (const D of this.damp) { D.want = 0; D.target.on = false; } if (this.arm) this._pose(0); }
  get restYaw() { return DAMP[0].yaw + 2.2; }
  _beat() { this.beaten = true; this.ring = null; this.enter('last'); this.w = 0; for (const D of this.damp) D.target.on = false; this.y1 = this.yaw; const e = angleDiff(this.yaw, this.restYaw); this.y2 = e < 0 ? e + TAU : e; this.y2 += TAU * 0.0; this.site.stilled(); }

  enter(s) { this.state = s; this.t = 0; this.told = false; this.swung = false; this.lift0 = this.lift; this.yaw0 = this.yaw; }
  get worn() { return this.hp < K.hp * K.low; }
  get k() { return this.worn ? K.fast : 1; }
  _to(lift, dt, rate) { this.lift += (lift - this.lift) * (1 - Math.exp(-dt * rate)); }
  _face(yaw, dt, v) { const d = angleDiff(this.yaw, yaw), m = clamp(d * 3, -v, v); this.w += (m - this.w) * Math.min(1, dt * 5); this.yaw += this.w * dt; return d; }
  /** How high the pole is over the floor, r out along it. */
  _poleY(r) { return K.pivot + Math.sin(this.lift) * r; }
  _tell() { this.told = true; this.toldAt = this.link.clock; const S = this._S(); if (S) V.poleCreak(S, this.tip, 1.2); this.flashTip = 1; }

  update(dt, ctx) {
    const c = ctx.c, P = ctx.pos, game = this.site.game; this.link.update(dt, c);
    if ((this._ens = (this._ens || 0) - dt) <= 0 && game) { this._ens = 0.6; this._dampers(game); }
    this.t += dt; this.flash = Math.max(0, this.flash - dt * 4); this.flashTip = Math.max(0, (this.flashTip || 0) - dt * 3);
    const dx = P.x - CX, dz = P.z - CZ, r = Math.hypot(dx, dz), s = toS(P.x, P.z), p = toP(P.x, P.z), inside = ellR(C5, s, p) < 0.97 && P.y > FY - 0.6 && P.y < FY + 5;
    this.near = inside ? r : 99; const him = Math.atan2(dx, dz);
    if (!this.beaten) {
      if (!this.awake) { if (inside && r < K.wakeR && c && c.state !== 'dead') this.wake(); }
      else if (!inside) { if ((this.away += dt) > K.leaveS) this.reset(); } else this.away = 0;
      this.stokeCd -= dt; if (this.hotT > 0) this.hotT -= dt; this.heat += ((this.hotT > 0 ? 1 : 0) - this.heat) * Math.min(1, dt * 2);
    } else this.heat *= Math.exp(-dt);
    const f = this['_' + this.state]; if (f) f.call(this, dt, him, r, P, c, inside);
    // too near the hearth while it is hot
    if (this.awake && this.hotT > 0 && this.hotT < K.stoke.hotS - 0.6 && inside && r < K.stoke.hotR) { if ((this.hotTick -= dt) <= 0) { this.hotTick = 0.8; this.link.burn(K.stoke.hotDmg); this.site.told('hot'); } } else this.hotTick = 0.35;
    if (this.ring) this._ring(dt, r, P, c, inside);
    this._coals(dt, P, c, inside);
    for (const D of this.damp) { D.spent = Math.max(0, D.spent - dt); const v = D.want ? 9 : 1.6; D.y += clamp(D.want - D.y, -v * dt * 0.6, v * dt * 0.6); D.target.on = !this.beaten && !D.want && D.spent <= 0; }
    this._pose(dt); if (this.puffs) this.puffs.update(dt);
    // the weight is a thing in the way
    if (inside && c) { const W = this.weight, wx0 = P.x - W.x, wz0 = P.z - W.z, d = Math.hypot(wx0, wz0); if (d < 0.92 && d > 0.01 && W.y - 0.6 < P.y + 1.6) { this._q.copy(P); this._q.x += wx0 / d * (0.92 - d) * Math.min(1, dt * 14); this._q.z += wz0 / d * (0.92 - d) * Math.min(1, dt * 14); this.site.world.collision.resolve(this._q, 0.33, 1.72, 0.2); P.x = this._q.x; P.z = this._q.z; } }
  }

  // ---- at its work: a billet in, the coals raked, round again
  _tend(dt) {
    const u = (this.t % 14) / 14, at = [DAMP[0].yaw + Math.PI * 0.72, DAMP[0].yaw + Math.PI * 1.1]; const k = u < 0.5 ? 0 : 1; this._face(at[k], dt, 0.35);
    const q = (u * 2) % 1; this._to(q > 0.55 && q < 0.72 ? K.down * 0.7 : q > 0.8 ? 0.2 : 0.02, dt, 1.4);
    if (q > 0.8 && !this._fed) { this._fed = true; const S = this._S(); if (S) V.poleCreak(S, this.arm.position, 0.5); } if (q < 0.5) this._fed = false;
  }
  _notice(dt, him) { this._to(0.3, dt, 3); this._face(him, dt, 1.4); if (this.t > 1.3) this.enter('hunt'); }
  _hunt(dt, him, r, P, c) {
    this._to(K.rest + 0.04 * Math.sin(this.t * 2.2), dt, 3.5); const d = Math.abs(this._face(him, dt, this.worn ? K.turnLow : K.turn)); this.cd -= dt; if (this.cd > 0 || this.away > 0.5) return;
    // the first that suits, not the same twice running where it can be helped
    const L = this.last, pick = (n) => { this.last = n; this.stats[n]++; this.enter(n + 'Wind'); };
    if (this.stokeCd <= 0) { this.stokeCd = K.stoke.every; return pick('stoke'); }
    if (d < 0.9 && r > 2.6 && L !== 'slam' && this.rng() < 0.55) return pick('slam');
    if (r > 5.6 && L !== 'toss' && this.rng() < 0.6) return pick('toss');
    if (d < 0.5 && r > 2.6 && L !== 'slam') return pick('slam');
    if (L !== 'sweep' && this.rng() < 0.6) { this.dir = angleDiff(this.yaw, him) >= 0 ? 1 : -1; return pick('sweep'); }
    if (d < 0.5 && r > 2.6) return pick('slam'); if (r > 3.6) return pick('toss'); this.cd = 0.3; void c; void P;
  }
  // ---- the slam
  _slamWind(dt, him) {
    const Q = K.slam, W = Q.wind * this.k; this._to(this.told ? K.up + 0.07 + 0.012 * Math.sin(this.t * 60) : K.up, dt, this.told ? 14 : 4.2); if (!this.told) this._face(him, dt, 1.0); else this.w *= Math.exp(-dt * 10);
    // grit comes off the pole along the line it will fall on
    if (this.puffs && this.t > 0.35 && (this._pt = (this._pt || 0) - dt) < 0) { this._pt = 0.045; const e = 3 + this.rng() * 5.4; this.puffs.spawn(CX + Math.sin(this.yaw) * e, FY + 0.12, CZ + Math.cos(this.yaw) * e, 1, 0.35, 0, 0, 0.6); }
    if (!this.told && this.t > W - Q.tell) this._tell(); if (this.t >= W) this.enter('slamFall');
  }
  _slamFall(dt, him, r, P, c, inside) {
    const Q = K.slam, u = clamp01(this.t / Q.fall); this.lift = lerp(this.lift0, K.down, u * u); if (u < 1) return;
    const S = this._S(), T = this.tip; this._pose(0); if (S) V.forkFall(S, T); this._bobV -= 3; if (this.puffs) { this.puffs.spawn(T.x, FY + 0.1, T.z, 14, 1.8, 0, 0, 1.2); for (let e = 3; e < 7.6; e += 0.9) for (const q of [-1, 1]) this.puffs.spawn(CX + Math.sin(this.yaw) * e, FY + 0.08, CZ + Math.cos(this.yaw) * e, 2, 0.6, Math.cos(this.yaw) * q * 1.6, -Math.sin(this.yaw) * q * 1.6, 0.8); }
    const G = this.site.game; if (G) { G.cam.shake = Math.max(G.cam.shake, 0.09 * clamp01(1.4 - this._dist(P, T) / 12)); G.rings && G.rings.spawn(this._q.set(T.x, FY + 0.05, T.z), UP, 1.8); }
    this.enter('slamStuck');
    if (this.worn) for (const e of [4.6, 6.2, 7.8]) this._drop(CX + Math.sin(this.yaw) * e, CZ + Math.cos(this.yaw) * e, 0.62, 2.6);
    if (!inside) return; const dx = P.x - CX, dz = P.z - CZ, a = dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw), b = dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw);
    if (a > Q.r0 && a < K.L + 0.75 && Math.abs(b) < (a > 6 ? Q.halfTip : Q.half) + 0.2 && P.y < FY + 1.6) {
      const at = this._p.set(CX + Math.sin(this.yaw) * a - Math.cos(this.yaw) * Math.sign(b || 1) * 0.4, FY + 0.8, CZ + Math.cos(this.yaw) * a + Math.sin(this.yaw) * Math.sign(b || 1) * 0.4);
      const R = this.link.hurt(at, Q.dmg, Q.push, this._q.set(CX + Math.sin(this.yaw) * (a + 0.01), FY + 1, CZ + Math.cos(this.yaw) * (a + 0.01)), this.toldAt, 'stoker');
      if (R === 'parried') { this.stats.turned++; this.enter('turned'); this.site.told('turned'); } else if (R === 'hit') this.stats.took++;
    }
  }
  _slamStuck(dt) { this.w = 0; this.lift = K.down + 0.055 * Math.exp(-this.t * 8) * Math.abs(Math.sin(this.t * 20)) + Math.sin(this.t * 34) * 0.012 * clamp01((this.t - 0.9) * 2); if (this.t > K.slam.stuck * (this.worn ? 0.85 : 1)) { this.enter('rec'); this.recS = 0.5; const S = this._S(); if (S) V.poleCreak(S, this.tip, 0.9); } }
  _turned(dt) { if (!this.swung && this.weight.y < FY + 0.68) { this.swung = true; if (this.puffs) this.puffs.spawn(this.weight.x, FY + 0.08, this.weight.z, 16, 1.7, 0, 0, 1.1); this.J.vw += 4; }
    this.w *= Math.exp(-dt * 6); this.yaw += this.w * dt; this._to(K.up + 0.04, dt, 12); if (this.t > K.turned.dur) { this.enter('rec'); this.recS = 0.4; } }
  _rec(dt, him) { this._to(K.rest, dt, 4); this._face(him, dt, 0.4); if (this.t > (this.recS || 0.5)) { this.enter('hunt'); this.cd = K.gap * this.k; } }
  // ---- the sweep
  _sweepWind(dt) {
    const Q = K.sweep, W = Q.wind * this.k, u = clamp01(this.t / W); this._to(K.down + 0.012, dt, 5); this.yaw = this.yaw0 - this.dir * Q.back * easeInOutCubic(u); if (this.puffs && u > 0.3 && (this._pt = (this._pt || 0) - dt) < 0) { this._pt = 0.05; const e = 3 + this.rng() * 5; this.puffs.spawn(CX + Math.sin(this.yaw) * e, FY + 0.05, CZ + Math.cos(this.yaw) * e, 1, 0.4, 0, 0, 0.7); }
    if (!this.told && this.t > W - 0.36) { this._tell(); const S = this._S(); if (S) V.forkScrape(S, this.tip, 0.5); } if (this.t >= W) { this.pass = 1; this._go(Q.turn); }
  }
  _go(turn) { this.enter('sweepGo'); this.sw = turn; const S = this._S(); if (S) V.forkScrape(S, this.tip, K.sweep.dur); this.prevYaw = this.yaw; }
  _sweepGo(dt, him, r, P, c, inside) {
    const Q = K.sweep, D = Q.dur * (this.sw / Q.turn), u = clamp01(this.t / D), e = u < 0.18 ? u * u / 0.36 * 0.6 : 0; this.lift = K.down + 0.012;
    const f = u * u * (3 - 2 * u); void e; this.prevYaw = this.yaw; this.yaw = this.yaw0 + this.dir * this.sw * f; this.w = this.dir * this.sw / D * 6 * u * (1 - u);
    if (this.puffs && (this._pt = (this._pt || 0) - dt) < 0) { this._pt = 0.035; const T = this.tip, e = 3 + this.rng() * 4.6, q = this.dir * 1.5; this.puffs.spawn(T.x, FY + 0.05, T.z, 2, 0.8, Math.cos(this.yaw) * q, -Math.sin(this.yaw) * q, 0.7); this.puffs.spawn(CX + Math.sin(this.yaw) * e, FY + 0.05, CZ + Math.cos(this.yaw) * e, 1, 0.7, Math.cos(this.yaw) * q, -Math.sin(this.yaw) * q, 0.6); }
    if (!this.swung && inside && r > Q.r0 && r < K.L + 0.7 && c) {
      const a = angleDiff(this.prevYaw, him) * this.dir, b = angleDiff(this.yaw, him) * this.dir, g = 0.28 / r; if (a > -g && b < g && a < 1.6 && b > -1.6) {
        const py = FY + this._poleY(r), feet = P.y; if (feet < py - 0.32 && feet + 1.6 > py - 0.1) { this.swung = true; const n = this.dir; const at = this._p.set(P.x - Math.cos(this.yaw) * n, P.y, P.z + Math.sin(this.yaw) * n); if (this.link.hurt(at, Q.dmg, Q.push, null, -9, 'stoker') === 'hit') this.stats.took++; }
        else if (AIR[c.state]) this.site.told('jumped');
      } }
    if (u >= 1) { if (this.worn && this.pass === 1) { this.pass = 2; this.enter('sweepTurn'); } else { this.enter('rec'); this.recS = Q.rec; } }
  }
  _sweepTurn(dt) { this.w = 0; this.lift = K.down + 0.012; if (!this.told && this.t > 0.05) this._tell(); if (this.t > K.sweep.wait) { this.dir = -this.dir; this._go(K.sweep.again); } }
  // ---- the toss
  _tossWind(dt, him) {
    const Q = K.toss, W = Q.wind * this.k, u = this.t / W; this._to(u < 0.55 ? K.down * 0.75 : K.down * 0.95, dt, 6); this.loadK = clamp01(u * 1.8); this._face(him, dt, 1.6); if (!this.told && this.t > W - Q.tell) this._tell(); if (this.t >= W) this.enter('tossGo');
  }
  _tossGo(dt, him, r, P, c) {
    const Q = K.toss, u = clamp01(this.t / 0.3); this.lift = lerp(this.lift0, K.up * 0.8, 1 - (1 - u) ** 2);
    if (!this.swung && u > 0.55) {
      this.swung = true; this.loadK = 0; const S = this._S(); if (S) V.coalsThrown(S, this.tip); const n = this.worn ? 3 : 1, v = c && c.vel, lx = P.x + (v ? v.x : 0) * Q.fly * Q.lead, lz = P.z + (v ? v.z : 0) * Q.fly * Q.lead;
      for (let i = 0; i < n; i++) { let x = lx - CX, z = lz - CZ; const a = (i - (n - 1) / 2) * Q.fan, ca = Math.cos(a), sa = Math.sin(a), X = x * ca + z * sa, Z = -x * sa + z * ca; x = X; z = Z; const d = Math.hypot(x, z) || 1, m = clamp(d, 3.0, 8.6) / d; this._throw(CX + x * m, CZ + z * m); }
    }
    if (this.t > 0.55) { this.enter('rec'); this.recS = Q.rec; }
  }
  _free() { let best = this.coals[0], o = -1; for (const q of this.coals) { if (!q.on) return q; if (q.t > o) { o = q.t; best = q; } } return best; }
  _throw(x, z) { const q = this._free(), T = this.tip; q.on = true; q.fly = K.toss.fly; q.x = x; q.z = z; q.x0 = T.x; q.y0 = T.y; q.z0 = T.z; q.t = 0; q.life = K.toss.burnS; q.k = 1; q.tick = 0; const G = this.site.game; if (G && G.rings) { this._q.set(x, FY + 0.06, z); G.rings.spawn(this._q, UP, K.toss.r); } }
  _drop(x, z, k, life) { const q = this._free(); q.on = true; q.fly = 0; q.x = x; q.y = FY; q.z = z; q.t = 0; q.life = life; q.k = k; q.tick = 0.4; }
  _coals(dt, P, c, inside) {
    let n = 0; const O = this._o, Q = K.toss; if (!this.bed) return;
    for (const q of this.coals) {
      if (!q.on) continue; q.t += dt; let k = q.k, x = q.x, y = FY, z = q.z;
      if (q.fly > 0) {
        const u = q.t / q.fly; if (u >= 1) { q.fly = 0; q.t = 0; q.tick = 0.45; const S = this._S(); if (S) V.coalsLand(S, this._p.set(q.x, FY, q.z)); if (this.puffs) this.puffs.spawn(q.x, FY + 0.1, q.z, 10, 1.6, 0, 0, 0.9);
          if (inside && Math.hypot(P.x - q.x, P.z - q.z) < Q.r && P.y < FY + 1.5 && this.link.hurt(this._p.set(q.x, FY, q.z), Q.dmg, Q.push, null, -9, 'stoker') === 'hit') this.stats.took++; }
        else { x = lerp(q.x0, q.x, u); z = lerp(q.z0, q.z, u); y = lerp(q.y0, FY, u) + 4 * u * (1 - u) * 1.7; k = 0.5; }
      } else {
        if (q.t > q.life) { q.on = false; continue; } k *= clamp01((q.life - q.t) * 1.2); if (inside && P.y < FY + 0.3 && Math.hypot(P.x - q.x, P.z - q.z) < Q.burnR * q.k + 0.1) { if ((q.tick -= dt) <= 0) { q.tick = Q.tick; this.link.burn(Q.burn); } } else q.tick = Math.max(q.tick, 0.12);
      }
      O.position.set(x, y, z); O.rotation.set(0, q.x * 3, 0); O.scale.set(k, k * (q.fly > 0 ? 1.8 : 1), k); O.updateMatrix(); this.bed.setMatrixAt(n++, O.matrix);
    }
    if (n || this.bed.count) { this.bed.count = n; this.bed.instanceMatrix.needsUpdate = true; } void c;
  }
  // ---- the hearth fed
  _stokeWind(dt, him) {
    const Q = K.stoke, W = Q.wind * this.k, u = this.t / W; this._face(him, dt, 0.25); this._to(0.16 + 0.1 * Math.sin(u * TAU * 3) * (1 - u), dt, 9); this.heat = Math.max(this.heat, u * 0.8);
    if (!this.swung && u > 0.25) { this.swung = true; const S = this._S(); if (S) V.hearthFed(S, this.arm.position); this.site.told('stoke'); }
    if (this.puffs && u > 0.2 && (this._pt = (this._pt || 0) - dt) < 0) { this._pt = 0.05; const a = this.rng() * TAU, e = 3.4 + this.rng() * 3.4, v = 2.2 + 2.4 * u; this.puffs.spawn(CX + Math.sin(a) * e, FY + 0.12 + this.rng() * 0.5, CZ + Math.cos(a) * e, 1, 0.12, -Math.sin(a) * v, -Math.cos(a) * v, 0.9); }
    if (!this.told && this.t > W - Q.tell) this._tell();
    if (this.t >= W) { this.ring = { r: Q.r0, prev: Q.r0, max: this.worn ? Q.r1Low : Q.r1, hit: false }; this.hotT = Q.hotS; this.heat = 1.3; const S = this._S(); if (S) V.hearthFlare(S, this.arm.position); const G = this.site.game; if (G) G.cam.shake = Math.max(G.cam.shake, 0.08); this.enter('rec'); this.recS = Q.rec; }
  }
  _ring(dt, r, P, c, inside) {
    const R = this.ring, Q = K.stoke; R.prev = R.r; R.r += Q.v * dt; if (!R.hit && inside && r > R.prev - 0.35 && r <= R.r + 0.25) { if (P.y < FY + Q.h) { R.hit = true; if (this.link.hurt(this._p.set(CX, FY, CZ), Q.dmg, Q.push, null, -9, 'stoker') === 'hit') this.stats.took++; } }
    if (R.r >= R.max) { this.ring = null; this.ringM.visible = false; }
  }
  // ---- the damper down: it leaves him, and goes to put it back
  _choke(dt, him, r, P, c) {
    const Q = K.choke, D = this.damp[this.dampI]; this._to(this.t < Q.go ? 0.2 : K.up + 0.05 + 0.02 * Math.sin(this.t * 5), dt, this.t < Q.go ? 4 : 5); const d = this._face(D.yaw, dt, this.t < 1.6 ? 3.2 : 1.2); void d; void him; void r; void P; void c;
    if (!this.swung && this.t > Q.go + Q.dur) { this.swung = true; D.want = 0; D.spent = Q.spent; const E = this.damp[1 - this.dampI]; E.spent = Math.max(E.spent, Q.other); const S = this._S(); if (S) V.slabLift(S, this._p.set(D.x, FY + 1, D.z), 1.2); this.site.heat.damped = Math.min(this.site.heat.damped, 0.5); }
    if (this.t > Q.go + Q.dur + Q.back) { this.enter('hunt'); this.cd = K.gap * this.k; this.stokeCd = Math.max(this.stokeCd, 6); this.last = ''; }
  }
  // ---- the last of it: once round, slowly, raking the coals level, and the fork laid down
  _last(dt) { const u = clamp01(this.t / 5.5), f = u * u * (3 - 2 * u); this._to(u < 0.12 ? 0.12 : K.down + 0.01, dt, 2.2); this.yaw = this.y1 + this.y2 * f; if (this.puffs && u > 0.15 && u < 0.95 && (this._pt = (this._pt || 0) - dt) < 0) { this._pt = 0.09; this.puffs.spawn(this.tip.x, FY + 0.05, this.tip.z, 2, 0.5, 0, 0, 0.9); } if (!this.swung && u > 0.14) { this.swung = true; const S = this._S(); if (S) V.forkScrape(S, this.tip, 4.6); } if (u >= 1) { this.state = 'still'; const S = this._S(); if (S) V.poleCreak(S, this.arm.position, 0.7); } }

  /** The pole's give: its far end comes after the near, and goes past. */
  _give(dt) {
    const B = this.bv || (this.bv = { y: 0, x: 0, vy: 0, vx: 0, l: this.lift, a: this.yaw }); if (dt <= 0) { B.l = this.lift; B.a = this.yaw; return; }
    const wl = clamp((this.lift - B.l) / dt, -6, 6), wa = clamp(angleDiff(B.a, this.yaw) / dt, -5, 5); B.l = this.lift; B.a = this.yaw; const h = Math.min(dt, 1 / 30);
    B.vy += ((-wl * 0.13 - B.y) * 190 - B.vy * 7) * h; B.y = clamp(B.y + B.vy * h, -0.55, 0.6); B.vx += ((-wa * 0.17 - B.x) * 120 - B.vx * 7) * h; B.x = clamp(B.x + B.vx * h, -0.6, 0.6);
    // (lying on the floor, it cannot give downward)
    if (this.lift < K.down + 0.05 && B.y < 0) { B.y = 0; if (B.vy < 0) B.vy *= -0.35; }
    this.bend.value.set(B.y, B.x); this.load.position.set(B.x * 0.92, 0.08 + B.y * 0.92, 7.7); this.matP.emissiveIntensity = 0.28 * (this.flashTip || 0);
  }
  /** On the floor, before it lands: where the pole will lie; where coals are coming down; how far the hearth will reach. */
  _marks() {
    const M = this.markM, O = this._o, A = M.geometry.attributes.aM; let n = 0; const s = this.state, put = (kind, x, z, yaw, w, l, k, go) => { if (n >= MARKS) return; O.position.set(x, FY + 0.045 + n * 0.004, z); O.rotation.set(0, yaw, 0); O.scale.set(w, 1, l); O.updateMatrix(); M.setMatrixAt(n, O.matrix); A.setXYZ(n, kind, k, go); n++; };
    if (s === 'slamWind' || s === 'slamFall') { const Q = K.slam, u = s === 'slamFall' ? 1 : clamp01(this.t / (Q.wind * this.k)), m = (Q.r0 + K.L + 0.75) / 2, faint = 0.12 + 0.3 * u;      // (its edges show from the start, and burn once it is decided)
      put(0, CX + Math.sin(this.yaw) * m, CZ + Math.cos(this.yaw) * m, this.yaw, Q.halfTip * 2 + 0.3, K.L + 0.75 - Q.r0, u, this.told || s === 'slamFall' ? 1 : faint); }
    if (s === 'stokeWind') { const Q = K.stoke, u = clamp01(this.t / (Q.wind * this.k)), R = this.worn ? Q.r1Low : Q.r1; put(1, CX, CZ, 0, R * 2, R * 2, u * 0.55, u * 0.7 + (this.told ? 0.3 : 0)); }
    for (const q of this.coals) if (q.on && q.fly > 0) put(1, q.x, q.z, 0, K.toss.r * 2, K.toss.r * 2, clamp01(q.t / q.fly), 1);
    if (n || M.count) { M.count = n; M.instanceMatrix.needsUpdate = true; A.needsUpdate = true; }
  }
  _dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
  _pose(dt) {
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), cl = Math.cos(this.lift), sl = Math.sin(this.lift), py = FY + K.pivot;
    this.tip.set(CX + sy * cl * K.L, Math.max(FY + 0.1, py + sl * K.L), CZ + cy * cl * K.L);
    const ex = CX - sy * cl * K.S, ey = py - sl * K.S, ez = CZ - cy * cl * K.S;
    // the weight on its rope: hangs, swings out as the pole turns, sits down on the floor when the rope is slack
    this._bobV += (-this._bob * 46 - this._bobV * 5) * dt; this._bob += this._bobV * dt; const lag = clamp(this.w * 0.22, -0.7, 0.7);
    this.weight.set(ex + cy * -lag * -1 + 0, Math.max(FY + 0.64, ey - K.rope - 0.62 + Math.abs(lag) * 0.2 + this._bob * 0.12), ez - sy * lag * 1);
    if (!this.arm) return; this._give(dt); this._marks();
    // the rest is only drawn: what it is struck with goes through it, and stuck, or reaching, or thrown up, it is never still
    const J = this.J, h = Math.min(dt, 1 / 30), sat = this.weight.y < FY + 0.7, wj = sat ? 81 : 38; J.vx += (-J.x * wj - J.vx * (sat ? 4.5 : 1.7)) * h; J.vz += (-J.z * wj - J.vz * (sat ? 4.5 : 1.7)) * h; J.x += J.vx * h; J.z += J.vz * h; J.vy = (J.vy || 0) + (-(J.y || 0) * 120 - (J.vy || 0) * 7) * h; J.y = (J.y || 0) + J.vy * h; J.vl += (-J.l * 150 - J.vl * 5) * h; J.l += J.vl * h; J.vw += (-J.w * 30 - J.vw * 2.2) * h; J.w += J.vw * h;
    let a = J.l, hop = 0, tip = 0, bow = 0; const st = this.state, t = this.t;
    if (st === 'slamStuck') { const e = t > 0.3 ? Math.max(0, Math.sin((t - 0.3) * 12.5)) : 0; a += 0.034 * e; bow = -0.25 * e; hop = -0.1 * e; }                      // it heaves at the tines; they hold
    else if (st === 'choke' && t > K.choke.go + 0.5 && !this.swung) { const q = (t - K.choke.go) * 7.4, g = clamp01((t - K.choke.go - 0.5) * 2); a += 0.075 * g * Math.sin(q); hop = 0.17 * g * Math.max(0, -Math.sin(q)); tip = 0.16 * g * Math.sin(q * 0.5); }     // up at the slab with the fork, and again, the weight dragged about under it
    else if (st === 'turned') { const g = clamp01((K.turned.dur - t) * 4) * (0.25 + 0.75 * Math.exp(-t * 1.6)); a += 0.075 * g * Math.sin(t * 9); hop = 0.12 * g * Math.max(0, -Math.sin(t * 9)); tip = 0.24 * g * Math.sin(t * 6.3); }
    if (bow) this.bend.value.x += bow; const lf = this.lift + a, ca = Math.cos(lf), ex1 = CX - sy * ca * K.S, ey1 = py - Math.sin(lf) * K.S, ez1 = CZ - cy * ca * K.S;
    this.arm.rotation.set(-lf, this.yaw, 0); this.yoke.rotation.y = this.yaw; const B = this.bob.position.copy(this.weight); B.y += Math.max(hop, FY + 0.6 - B.y);
    // sat on the floor it rocks where it sits; hung, it swings
    if (sat) { B.x += J.x * 0.35; B.z += J.z * 0.35; B.y += Math.min(0.16, Math.hypot(J.x, J.z) * 0.4); } else { B.x += J.x; B.z += J.z; B.y += Math.min(0.3, (J.x * J.x + J.z * J.z) * 0.4); }
    B.y += Math.max(0, J.y);
    { const k = sat ? 1.15 : 0.55; this.bob.rotation.set(this._bob * 0.3 + (J.x * sy + J.z * cy) * k, this.yaw + J.w, lag * 0.5 - (J.x * cy - J.z * sy) * k + tip); } const W = this.bob.position, d = Math.hypot(ex1 - W.x, ey1 - W.y - 0.72, ez1 - W.z); this.rope.position.set(ex1, ey1, ez1); this._q.set(W.x - ex1, W.y + 0.72 - ey1, W.z - ez1).normalize(); this.rope.quaternion.setFromUnitVectors(DOWN, this._q); this.rope.scale.set(1, Math.max(0.05, d), 1);
    this.matW.emissiveIntensity = this.flash * 0.9 + (this.alive && this.grounded && (this.state === 'choke' || this.state === 'turned') ? 0.18 + 0.1 * Math.sin(this.t * 7) : 0);
    this.loadS = (this.loadS || 0) + (Math.max(this.loadK || 0, this.worn && this.alive ? 0.6 : 0) - (this.loadS || 0)) * Math.min(1, dt * 10); this.load.scale.setScalar(Math.max(0.001, this.loadS)); this.load.visible = this.loadS > 0.02;
    const y0 = this.damp[0].y + this.damp[1].y * 3; if (y0 !== this._sy) { this._sy = y0; const O = this._o; for (const D of this.damp) { O.position.set(D.x, FY + 1.25 - D.y * 1.25, D.z); O.rotation.set(0, 0.216, 0); O.scale.setScalar(1); O.updateMatrix(); this.slabs.setMatrixAt(D.i, O.matrix); } this.slabs.instanceMatrix.needsUpdate = true; }
    const R = this.ring, m = this.ringM; m.visible = !!R; if (R) { m.scale.set(R.r, 1.25, R.r); m.material.uniforms.uA.value = clamp01((R.max - R.r) / 1.2) * 0.9; }
  }
}
const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
