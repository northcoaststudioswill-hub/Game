// The ten small things the Makers left off the roads (plan.js FINDS): what each is, what he does there, and what it
// does. Each is built with the rock it stands in, or alone (forms.js). A find once made is kept ('unwritten.low.finds'):
// the first time mends him a little; after that it can be done again for its own sake, and stays as he left it.
//
//   finds.list   { id, name, text, at (Vector3), found }      finds.found   a Set of ids

import { fired } from '../../world/close.js';
import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, noise2, easeInOutSine, easeOutCubic } from '../../core/math.js';
import { ROW, mergeSed, stratify, gridSurface } from '../../world/strata.js';
import { prism, rect, revolve, wallStrip } from '../../world/sedgen.js';
import { glowSprite } from '../../gameplay/lightLines.js';
import { REGION } from '../../character/anatomy.js';
import { FINDS, MARKS, LONE, FENCE, CAIRNS } from './plan.js';
import { BROW, LIP, browEdge, washLine } from './ground.js';
import { boulder, mass, oval } from './rock.js';
import { FALLS } from './wash.js';
import { finAt, hoodAt, SEAT, seatY } from './marks.js';

const STORE = 'unwritten.low.finds', SOWN = 'unwritten.low.sown', MEND = 30, V3 = THREE.Vector3;
const GLAZE = '#5f9c95', SLIP = '#d8c49a', CLAY = '#b98a62', DARK = '#3b2c22', PALE = '#dccbab';

// ------------------------------------------------------------------ plain made things: colour in the vertices
let _mats = null;
const mats = () => _mats || (_mats = {
  clay: fired(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide })), glaze: fired(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, side: THREE.DoubleSide }), 0.45),
  water: new THREE.MeshStandardMaterial({ color: '#4f7f7a', roughness: 0.12, transparent: true, opacity: 0.86 }), dark: new THREE.MeshBasicMaterial({ color: '#120d0a' }),
  drop: new THREE.MeshStandardMaterial({ color: '#cfeee6', roughness: 0.1, emissive: '#3b6b64', emissiveIntensity: 0.4 }),
});
function paint(g, fn) { const p = g.attributes.position, c = new Float32Array(p.count * 3), q = new THREE.Color(), v = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (typeof fn === 'string') q.set(fn); else fn(v, q); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
/** Merges painted geometries (indexed or not). */
function join(L) {
  let nv = 0, ni = 0; for (const g of L) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, i = 0;
  for (const g of L) { const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); C.set(g.attributes.color.array, v * 3); const q = g.index ? g.index.array : null, m = q ? q.length : n; for (let k = 0; k < m; k++) I[i + k] = v + (q ? q[k] : k); v += n; i += m; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
const move = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(s, s, s)); g.applyMatrix4(_m); return g; };
const _m = new THREE.Matrix4(), _v = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new V3();
const add = (B, geo, mat, cast = true, parent = B.group) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
/** A listening jar, h tall: narrow foot, belly, a short neck; teal, a band of slip. */
function jar(h, seed) {
  const r = h * 0.36, pts = [[0.5, 0], [0.62, 0.05], [0.95, 0.34], [1, 0.52], [0.86, 0.72], [0.52, 0.86], [0.46, 0.92], [0.6, 1], [0.5, 1], [0.38, 0.9], [0.3, 0.8]].map(([a, b]) => new THREE.Vector2(a * r, b * h));
  const t = 0.9 + 0.2 * noise2(seed, 1.5); return paint(new THREE.LatheGeometry(pts, 14), (v, q) => { const y = v.y / h; q.set(y < 0.07 ? CLAY : Math.abs(y - 0.63) < 0.035 ? SLIP : GLAZE).multiplyScalar(t * (0.86 + 0.2 * y)); });
}
/** A piece off one: curved, glazed outside. */
function sherd(s, seed) {
  const g = new THREE.LatheGeometry([0, 1, 2, 3, 4, 5].map((i) => new THREE.Vector2(0.17 + 0.045 * Math.sin(i / 5 * Math.PI), i / 5 * 0.2)), 7, 0, 0.8 + 0.4 * noise2(seed, 3)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.01 || y > 0.19) p.setY(i, y + (y < 0.01 ? 1 : -1) * 0.04 * noise2(i * 1.7, seed)); }
  g.translate(0, 0, -0.18); g.rotateX(Math.PI / 2 - 0.3); g.computeVertexNormals(); g.scale(s, s, s);
  return paint(g, (v, q) => q.set(Math.abs(v.z - 0.1 * s) < 0.018 * s ? SLIP : GLAZE));
}
/** A small open hand, its fingers up (+y), as thin as paint. */
function hand(s) {
  const L = [], a = (x, y, l, w, r) => { const g = new THREE.CapsuleGeometry(w, l, 2, 7); g.rotateZ(r); g.translate(x, y, 0); L.push(g); };
  { const g = new THREE.CapsuleGeometry(0.36, 0.2, 3, 10); g.translate(0, 0, 0); L.push(g); }
  a(-0.3, 0.78, 0.4, 0.1, 0.18); a(-0.1, 0.9, 0.5, 0.105, 0.05); a(0.12, 0.86, 0.46, 0.105, -0.06); a(0.33, 0.7, 0.34, 0.095, -0.2); a(0.52, 0.18, 0.32, 0.11, -0.9);
  const g = join(L.map((q) => paint(q, DARK))); g.scale(s, s, s * 0.05); g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ each of them
/** build(B, f): a generator; sets f.at (what his hand goes to) and f.radius. act(f, game): his hand has arrived.
 *  tick(f, dt, ctx): every frame while it is near. set(f): put as he left it (found before). */
const DO = {
  basin: {
    *build(B, f) {
      const x = MARKS.slots.x, z = MARKS.slots.z + 0.3, y = B.y(x, z), R = 1.35;
      B.arch.push(revolve(B.strata, { x, z, nu: 30, nv: 14, row: ROW.ARCH, amp: 0.016, erosion: 0.02, seed: 1201, fullH: true, coord: (p) => (p.y - y) * 1.1 + 2.1, profile: (v, o) => { const P = PROF, k = v * (P.length - 1), i = Math.min(P.length - 2, k | 0), t = k - i; o[0] = R * lerp(P[i][0], P[i + 1][0], t); o[1] = y + lerp(P[i][1], P[i + 1][1], t); return o; } }));
      B.C.addCylinder({ x, z, r: R + 0.02, y0: y - 1, y1: y + 0.66, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' });
      f.water = add(B, new THREE.CircleGeometry(R * 0.8, 26).rotateX(-Math.PI / 2), mats().water, false); f.water.position.set(x, y + 0.43, z);
      f.ring = add(B, new THREE.RingGeometry(0.9, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e9fff8', transparent: true, opacity: 0, depthWrite: false }), false); f.ring.position.set(x, y + 0.44, z); f.ringT = 9;
      yield;
      // the channel, in from the west mouth: two low kerbs and a dark bed between them, broken where feet have crossed it
      const M = MARKS.slots, way = [[-21, 1.2], [-18.5, 2.3], [-14.5, 2.2], [-12.7, 0], [-11.9, -4], [-11.3, -7.6], [-8.6, -10.3], [-4.6, -10.6], [-1.4, -9.2], [-0.4, -6], [-0.1, -1.0]].map(([a, b]) => [M.x + a, M.z + b]), P = [];
      for (let i = 0; i + 1 < way.length; i++) { const g = (k) => way[clamp(k, 0, way.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), n = Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.55); for (let k = 0; k < n; k++) { const t = k / n, h = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); P.push([h(0), h(1)]); } }
      const co = (p) => (p.y - B.y(p.x, p.z)) * 1.6 + 2.35;
      for (let s = 0; s + 4 < P.length; s += 11) {
        const Q = P.slice(s, Math.min(P.length, s + 11 - (noise2(s, 4) > 0.55 ? 1 : 0) + 1)), side = (o) => Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o]; });
        const y0 = Math.min(...Q.map((p) => B.y(p[0], p[1]))) - 0.2;
        for (const o of [-0.2, 0.2]) B.arch.push(wallStrip(B.strata, { row: ROW.ARCH, path: side(o), thickness: 0.13, y0, top: (t, X, Z) => B.y(X, Z) + 0.17 + 0.025 * noise2(X * 3, Z * 3), rowH: 0.4, amp: 0.008, erosion: 0.02, seed: 1210 + s, coord: co }));
        B.floor.push(wallStrip(B.strata, { row: ROW.FLOOR, path: side(0), thickness: 0.28, y0, top: (t, X, Z) => B.y(X, Z) + 0.05, rowH: 0.6, amp: 0, erosion: 0, coord: () => 1.12 }));
        yield;
      }
      f.at.set(x, y + 0.6, z); f.radius = 2.5; f.c = [x, y + 0.45, z];
    },
    reach(f, p) { const dx = p.x - f.c[0], dz = p.z - f.c[2], l = Math.hypot(dx, dz) || 1; f.hand.set(f.c[0] + dx / l * 0.95, f.c[1], f.c[2] + dz / l * 0.95); },
    act(f, g) { f.ringT = 0; f.ring.position.x = f.hand.x; f.ring.position.z = f.hand.z; plink(g, f.hand, 1); },
    tick(f, dt, c) { f.ringT += dt; const t = f.ringT; f.ring.visible = t < 1.8; if (t < 1.8) { const s = 0.1 + 0.42 * easeOutCubic(t / 1.8); f.ring.scale.set(s, 1, s); f.ring.material.opacity = 0.5 * (1 - t / 1.8); } f.water.position.y = f.c[1] + 0.003 * Math.sin(c.time * 1.1); },
  },

  load: {
    // a hand cart with its near wheel gone down in the bed's soft floor, its jars still packed; one broken beside it
    *build(B, f) {
      const L = washLine(), P = LONE.load; let i = 0, bd = 1e9; L.forEach((p, k) => { const d = Math.hypot(p.x - P.x, p.z - P.z); if (d < bd) { bd = d; i = k; } });
      const p = L[i], x = p.x + 1.2 * p.tz, z = p.z - 1.2 * p.tx, y = B.y(x, z), yaw = Math.atan2(p.tx, p.tz) + 0.34, S = B.strata;
      const g = f.cart = new THREE.Group(); g.position.set(x, y - 0.2, z); g.rotation.set(0.1, yaw, -0.2, 'YXZ'); B.group.add(g);
      const W = [], st = (row, geo, m) => stratify(geo, S, { row, amp: 0.01, erosion: 0.012, coord: m, fullH: true });
      // bed, rails, shafts (all of their fired clay and old wood)
      for (let k = 0; k < 5; k++) W.push(prism(S, { row: ROW.WOOD, outline: rect(-0.52 + k * 0.26, 0, 0.12, 1.05), y0: 0.62, y1: 0.7, rowH: 0.1, maxSeg: 0.7, amp: 0.004, erosion: 0.01, seed: 1230 + k, coord: (q) => q.z * 0.16 + k * 0.7 }));
      for (const s of [-1, 1]) { W.push(prism(S, { row: ROW.WOOD, outline: rect(s * 0.66, -0.35, 0.05, 1.55), y0: 0.56, y1: 0.78, rowH: 0.12, maxSeg: 0.8, amp: 0.004, erosion: 0.01, seed: 1236 + s, coord: (q) => q.y * 1.2 + 3 + s })); for (const w of [-0.95, 0, 0.95]) W.push(prism(S, { row: ROW.WOOD, outline: rect(s * 0.66, w, 0.035, 0.035), y0: 0.76, y1: 1.2, rowH: 0.2, amp: 0.003, erosion: 0.008, seed: 1240 + w, coord: (q) => q.y + 1.7 })); W.push(prism(S, { row: ROW.WOOD, outline: rect(s * 0.66, 0, 0.03, 1.02), y0: 1.16, y1: 1.23, rowH: 0.1, maxSeg: 0.8, amp: 0.003, erosion: 0.008, seed: 1244, coord: (q) => q.y * 2 + 5 })); }
      yield;
      const wheel = (sx) => { const R = 0.62, w = gridSurface(26, 8, (u, v, o) => { const a = u * TAU, Q = [[0.07, 0.11], [0.2, 0.11], [0.24, 0.05], [0.8, 0.045], [0.84, 0.075], [1, 0.07], [1, -0.07], [0.84, -0.075], [0.07, -0.1]], q = Q[Math.round(v * 8)]; return o.set(sx + q[1], 0.56 + Math.sin(a) * q[0] * R, Math.cos(a) * q[0] * R); }, { wrapU: true, flip: true }); return st(ROW.ARCH, w, (q) => Math.hypot(q.y - 0.56, q.z) * 2.2 + 1.4); };
      const A = [wheel(-0.86), wheel(0.86), prism(S, { row: ROW.ARCH, outline: rect(0, 0, 0.92, 0.06), y0: 0.5, y1: 0.62, rowH: 0.12, maxSeg: 0.6, amp: 0.004, erosion: 0.01, coord: (q) => q.x * 0.6 + 4 })];
      add(B, mergeSed(W), B.mats.wood, true, g); add(B, mergeSed(A), B.mats.arch, true, g);
      const J = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { if (a === 2 && b === 1) continue; J.push(move(jar(0.52, a * 4 + b), -0.4 + a * 0.4, 0.7, -0.72 + b * 0.48, 0.05 * (noise2(a, b) - 0.5), a * 2 + b, 0.06 * (noise2(b, a + 4) - 0.5))); }
      add(B, join(J), mats().glaze, true, g);
      // the one that went over, and where it lies: on the low side
      const lx = Math.cos(yaw), lz = -Math.sin(yaw), T = []; for (const [a, b, s, k] of [[1.5, 0.5, 1.3, 1], [1.75, 0.05, 1.0, 2], [1.35, -0.2, 0.9, 3], [1.95, 0.55, 0.8, 4]]) { const X = x + lx * a + Math.sin(yaw) * b, Z = z + lz * a + Math.cos(yaw) * b; T.push(move(sherd(s, k), X, B.y(X, Z) + 0.05, Z, 0, k * 2.1, 0)); }
      { const X = x + lx * 1.55 - Math.sin(yaw) * 0.55, Z = z + lz * 1.55 - Math.cos(yaw) * 0.55, h = B.y(X, Z), s = f.take = add(B, sherd(1.5, 7), mats().glaze); s.position.set(X, h + 0.06, Z); s.rotation.y = 0.8; f.at.set(X, h + 0.1, Z); }
      add(B, join(T), mats().glaze);
      B.C.addBox({ x, z, hx: 0.95, hz: 1.3, yaw, y0: y - 1, y1: y + 1.15, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' });
      f.radius = 1.7;
    },
    act(f, g) { f.take.visible = false; f.done = true; if (g.sound && g.sound.ready) g.sound.sherd(f.at); }, set(f) { f.take.visible = false; f.done = true; },
  },

  sight: {
    // a slab stood on end near the edge, a hole through it at the height of an eye
    *build(B, f) {
      const x = BROW.x - 1, z = browEdge(x) + 5.2, y = B.y(x, z), H = 2.5, eye = 1.58, S = B.strata, n = 40, out = (u) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c) / 0.66, Math.abs(s) / (s > 0 ? H - eye : eye + 0.5)); return [c * k * (1 - 0.06 * Math.max(0, s)), eye + s * k]; }, inn = (u) => [Math.cos(u * TAU) * 0.085, eye + Math.sin(u * TAU) * 0.085], T = 0.2, G = [];
      const skin = (f0, f1, nv, z0, z1, flip) => G.push(stratify(gridSurface(n, nv, (u, v, o) => { const a = f0(u), b = f1(u), t = Math.pow(v, 0.8); return o.set(x + lerp(a[0], b[0], t), y + lerp(a[1], b[1], t), z + lerp(z0, z1, v)); }, { wrapU: true, flip }), S, { row: ROW.ARCH, amp: 0.014, erosion: 0.02, seed: 1250, coord: (p) => (p.y - y) * 0.8 + 1.2, axisFree: true }));
      skin(inn, out, 5, T, T, false); skin(inn, out, 5, -T, -T, true); skin(out, out, 2, T, -T, false); skin(inn, inn, 2, T, -T, true);
      B.arch.push(...G);
      B.C.addBox({ x, z, hx: 0.68, hz: 0.22, y0: y - 1, y1: y + H, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' });
      // the step before it, worn hollow by who stood there
      B.arch.push(prism(S, { row: ROW.ARCH, outline: rect(x, z + 0.95, 0.6, 0.36), y0: y - 0.7, top: (X) => y + 0.12 - 0.05 * Math.exp(-(((X - x) / 0.3) ** 2)), rowH: 0.1, maxSeg: 0.14, amp: 0.006, erosion: 0.012, seed: 1255, capRings: 5, coord: (p) => p.y * 1.3 + 0.4 }));
      f.at.set(x, y + eye, z + 0.1); f.radius = 1.8; f.T = 99;
      // what it shows: a line of light standing over each thing he has not found
      f.lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
        vertexShader: 'varying vec2 vUv; varying float vN; void main(){ vUv = uv; vec4 c = modelMatrix * instanceMatrix * vec4(0., position.y, 0., 1.); vec4 m = viewMatrix * c; float w = length(instanceMatrix[0].xyz); m.x += position.x * w * max(1., -m.z * 0.012); vN = smoothstep(8., 40., -m.z); gl_Position = projectionMatrix * m; }',
        fragmentShader: 'varying vec2 vUv; varying float vN; uniform float uA; void main(){ float d = abs(vUv.x - 0.5) * 2.; float c = exp(-d * d * 40.), a = clamp(c + 0.45 * exp(-d * d * 6.) * (1. - d), 0., 1.) * smoothstep(1., 0.3, vUv.y) * uA * vN; gl_FragColor = vec4(mix(vec3(0.05, 0.42, 0.40), vec3(0.75, 1., 0.92), c * c), a); }' }), FINDS.length);
      f.lights.frustumCulled = false; f.lights.visible = false; f.lights.renderOrder = 5; f.forms.group.add(f.lights);
      yield;
    },
    act(f, g) {
      f.T = 0; let n = 0; const F = f.forms.finds; for (const q of F.list) { if (q.found || q === f) continue; const [x, z] = q.where; _m.compose(_v.set(x, f.forms.low.land.groundAt(x, z) - 0.5, z), _q.identity(), _s.set(2.4, 42, 1)); f.lights.setMatrixAt(n++, _m); }
      f.lights.count = n; f.lights.instanceMatrix.needsUpdate = true; if (g.sound && g.sound.ready) { g.sound.settle(f.at, 4); }
    },
    late(f, dt) { if (f.T > 22 || !f.lights) return; f.T += dt; const a = smoothstep(0, 1.6, f.T) * (1 - smoothstep(16, 21, f.T)); f.lights.material.uniforms.uA.value = a; f.lights.visible = a > 0.004 && f.lights.count > 0; },
  },

  wheel: {
    // between the last two fins, out of the wind: a potter's wheel, and a jar on it that was never finished
    *build(B, f) {
      const [x, z] = finAt(12.55, 0.6), y = B.y(x, z), S = B.strata, g = f.wheel = new THREE.Group(); g.position.set(x, y, z); B.group.add(g);
      const drum = (r, y0, y1, seed, co) => revolve(S, { x: 0, z: 0, nu: 28, nv: 7, row: ROW.ARCH, amp: 0.008, erosion: 0.014, seed, profile: (v, o) => { const P = [[0, y0], [r * 0.94, y0], [r, y0 + 0.02], [r, y1 - 0.02], [r * 0.95, y1], [r * 0.4, y1], [r * 0.2, y1], [0, y1]], q = P[Math.round(v * 7)]; o[0] = q[0]; o[1] = q[1]; return o; }, coord: co });
      add(B, mergeSed([drum(0.56, 0.1, 0.24, 1260, (p) => Math.hypot(p.x, p.z) * 1.6 + Math.atan2(p.z, p.x) * 0.02 + 3), drum(0.06, 0.24, 0.64, 1261, (p) => p.y), drum(0.27, 0.64, 0.7, 1262, (p) => Math.hypot(p.x, p.z) * 2.4 + 0.3)]), B.mats.arch, true, g);
      yield;
      // the jar: raw clay, a groove climbing it that stops short, no rim: its wall ends where his hands left it
      const Hh = 0.42, n = 40, m = 26, jarG = gridSurface(n, m * 2, (u, v, o) => { const a = u * TAU, side = v < 0.5 ? 0 : 1, t = side ? 2 - v * 2 : v * 2, h = t * (Hh - 0.02 - 0.02 * noise2(Math.cos(a) * 2 + 4, Math.sin(a) * 2)), turn = t * 9 - u, groove = t < 0.72 ? 0.008 * Math.cos(TAU * turn) : 0.004 * Math.cos(TAU * t * 3 + a), r = 0.1 + 0.09 * Math.sin(Math.min(1, t * 1.05) * 2.5) + groove - side * 0.014; return o.set(Math.cos(a) * r, 0.7 + h, Math.sin(a) * r); }, { wrapU: true, flip: true });
      jarG.computeVertexNormals(); f.jar = add(B, paint(jarG, (v, q) => { const t = (v.y - 0.7) / Hh, a = Math.atan2(v.z, v.x); q.set(CLAY).lerp(_c.set(PALE), 0.35 + 0.3 * Math.sin(a * 2 + t * 5)).multiplyScalar(t < 0.72 ? 0.84 + 0.16 * Math.cos(TAU * (t * 9 - a / TAU)) : 0.95); }), mats().clay, true, g);
      yield;
      // the seat, the bowl of slip dried to a skin, a rib laid on the edge
      const [sx, sz] = finAt(11.55, 1.2), [bx, bz] = finAt(12.7, 1.75), sy = B.y(sx, sz), by = B.y(bx, bz);
      B.stone.push(mass(S, { poly: oval(sx, sz, 0.36, 0.3, 0.4, 5, 0.2, 8), y0: sy - 0.3, top: (X, Z) => sy + 0.42 - 0.05 * Math.exp(-((X - sx) ** 2 + (Z - sz) ** 2) * 14), seg: 0.24, amp: 0.02, erosion: 0.02, fracture: 0.02, minBed: 0.2, dome: -0.02, rings: 3, seed: 1265 }));
      const bowl = new THREE.LatheGeometry([[0, 0.02], [0.12, 0.02], [0.2, 0.12], [0.215, 0.13], [0.2, 0.13], [0.17, 0.085], [0, 0.08]].map((q) => new THREE.Vector2(q[0], q[1])), 18); bowl.computeVertexNormals();
      add(B, join([move(paint(bowl, (v, q) => q.set(v.y > 0.075 && Math.hypot(v.x, v.z) < 0.172 ? PALE : CLAY)), bx, by, bz), move(paint(new THREE.SphereGeometry(0.07, 10, 5).scale(1, 0.16, 0.55), SLIP), bx + 0.2, by + 0.14, bz, 0, 0.6, 0.1)]), mats().clay);
      B.C.addCylinder({ x, z, r: 0.5, y0: y - 1, y1: y + 0.75, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' });
      for (const [u, v, r, s] of [[11.1, 8.7, 0.95, 121], [12.9, -8.4, 1.0, 122]]) { const [X, Z] = finAt(u, v), h = B.y(X, Z); B.stone.push(boulder(B.strata, X, h, Z, r, s)); B.C.addCylinder({ x: X, z: Z, r: r * 0.95, y0: h - 1, y1: h + 1.2, climbable: true, tag: 'low-find' }); }
      f.at.set(x, y + 0.72, z); f.radius = 1.9; f.w = 0; f.hum = 0;
      yield;
    },
    act(f, g) { f.w = 7.5; f.hum = 0; const S = g.sound; if (S && S.ready) { const o = S._out(f.at, 0.7); if (o) { S._noise(o, { dur: 0.5, type: 'bandpass', freq: 240, q: 1.1, gain: 0.3, attack: 0.08, brown: true }); S._noise(o, { t: 0.1, dur: 4.5, type: 'lowpass', freq: 320, q: 0.6, gain: 0.16, attack: 0.5, brown: true, sweep: 0.5 }); S._tone(o, { t: 0.2, freq: 146, dur: 5, gain: 0.03, attack: 0.7, glide: 0.75 }); } } },
    tick(f, dt) { if (f.w <= 0) return; f.w = Math.max(0, f.w - dt * (0.32 + 0.05 * f.w)); f.wheel.rotation.y += f.w * dt; f.jar.rotation.z = 0.006 * f.w / 7.5; },
  },

  post: {
    // a doorway, and nothing else of the house: two jambs, a lintel, the sill, a few flags of the floor
    *build(B, f) {
      const P = LONE.post, S = B.strata, c = Math.cos(P.yaw), s = Math.sin(P.yaw), at = (a, b) => [P.x + a * c + b * s, P.z - a * s + b * c], y = Math.max(B.y(...at(-0.8, 0)), B.y(...at(0.8, 0))) + 0.05;
      for (const k of [-1, 1]) { const [x, z] = at(k * 0.86, 0); B.arch.push(prism(S, { row: ROW.ARCH, outline: rect(x, z, 0.24, 0.27, P.yaw), y0: y - 1.2, y1: y + 2.3, rowH: 0.12, maxSeg: 0.2, amp: 0.02, erosion: 0.03, fracture: 0.04, seed: 1270 + k, coord: (p) => (p.y - y) * 0.6 + 2.2 })); B.C.addBox({ x, z, hx: 0.25, hz: 0.28, yaw: P.yaw, y0: y - 2, y1: y + 2.6, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' }); }
      { const [x, z] = at(0.06, 0); B.arch.push(prism(S, { row: ROW.ARCH, outline: rect(x, z, 1.32, 0.3, P.yaw + 0.02), y0: y + 2.3, y1: y + 2.64, rowH: 0.09, maxSeg: 0.3, amp: 0.02, erosion: 0.03, fracture: 0.04, seed: 1273, coord: (p) => (p.y - y) * 0.7 + 5.1 })); }
      { const [x, z] = at(0, 0); B.floor.push(prism(S, { row: ROW.FLOOR, outline: rect(x, z, 0.62, 0.34, P.yaw), y0: y - 0.4, top: (X, Z) => { const a = (X - x) * c - (Z - z) * s; return y + 0.07 - 0.05 * Math.exp(-((a / 0.26) ** 2)); }, rowH: 0.2, maxSeg: 0.14, amp: 0.006, erosion: 0.012, capRings: 4, seed: 1274, coord: (p) => p.y * 2 + 0.6, capCoord: (p) => ((p.x - x) * s + (p.z - z) * c) * 0.8 + 2.2 })); }
      yield;
      const r = makeRng(1275); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (r() < 0.34 + 0.1 * j) continue; const a = -1.65 + i * 1.08 + r.range(-0.06, 0.06), b = -0.95 - j * 1.0, [x, z] = at(a, b), h = B.y(x, z); B.floor.push(prism(S, { row: ROW.FLOOR, outline: rect(x, z, 0.5, 0.45, P.yaw + r.range(-0.08, 0.08)), y0: h - 0.12, y1: h + r.range(0.0, 0.06), rowH: 0.2, maxSeg: 1, amp: 0.005, erosion: 0.012, seed: 1280 + i * 4 + j, chamfer: 0.03, coord: (p) => p.y * 3 + i, capCoord: (p) => (p.x * c - p.z * s) * 0.4 + i * 2.1 + j })); }
      // the foot of the wall, both ways, going under the sand
      for (const k of [-1, 1]) { const Q = []; for (let i = 0; i <= 12; i++) Q.push(at(k * (1.12 + i * 0.22), 0.06 * Math.sin(i))); B.arch.push(wallStrip(S, { row: ROW.ARCH, path: Q, thickness: 0.4, y0: y - 1, top: (t, X, Z) => lerp(y + (k > 0 ? 0.95 : 0.6), B.y(X, Z) - 0.12, Math.pow(t, 0.7)) + 0.09 * Math.floor(3 * noise2(X * 1.7, Z * 1.7)) * (1 - t), rowH: 0.16, amp: 0.02, erosion: 0.04, fracture: 0.05, seed: 1290 + k, coord: (p) => (p.y - y) * 0.6 + 2.2 })); }
      yield;
      // the marks, on the inside of the west jamb: nine cuts, and the hand by the lowest
      const L = []; let h = 0.74; for (let i = 0; i < 9; i++) { L.push(paint(new THREE.BoxGeometry(0.006, 0.014, 0.15 + 0.03 * noise2(i, 2)).translate(0, h, 0.05), DARK)); h += 0.098 - 0.0042 * i; }
      const q = hand(0.062); q.rotateY(Math.PI / 2); q.translate(0.001, 0.74, -0.13); L.push(q);
      const g = add(B, join(L), mats().clay, false), [mx, mz] = at(-0.86 + 0.24 + 0.022, 0); g.position.set(mx, y, mz); g.rotation.y = P.yaw;
      f.at.set(mx, y + 1.15, mz); f.radius = 1.6;
    },
    act(f, g) { if (g.sound && g.sound.ready) g.sound.settle(f.at, 2); },
  },

  turn: {
    // up on the broad rock: two hollows, a slab between them cut with two rows of cups, and pebbles in the cups
    *build(B, f) {
      const [x, z] = hoodAt(SEAT.u, SEAT.v), y = seatY(), S = B.strata, yaw = 0.5, c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
      B.floor.push(prism(S, { row: ROW.FLOOR, outline: rect(x, z, 0.82, 0.36, yaw), y0: y - 0.1, y1: y + 0.2, rowH: 0.1, maxSeg: 0.3, amp: 0.008, erosion: 0.014, seed: 1300, coord: (p) => p.y * 2.2, capCoord: (p) => 0.35 + 0.4 * Math.abs((p.x - x) * s + (p.z - z) * c), capRings: 3 }));
      for (const k of [-1, 1]) { const [X, Z] = at(0.05 * k, k * 0.98); B.stone.push(mass(S, { poly: oval(X, Z, 0.5, 0.36, yaw, 3 + k, 0.14, 9), y0: y - 0.3, top: (p, q) => y + 0.26 - 0.12 * Math.exp(-((p - X) ** 2 + (q - Z) ** 2) * 9), seg: 0.26, amp: 0.015, erosion: 0.02, fracture: 0.01, minBed: 0.2, dome: -0.03, rings: 4, seed: 1302 + k })); B.C.addCylinder({ x: X, z: Z, r: 0.4, y0: y - 0.5, y1: y + 0.24, blocksCamera: false, climbable: false, tag: 'low-find' }); }
      B.C.addBox({ x, z, hx: 0.82, hz: 0.36, yaw, y0: y - 0.5, y1: y + 0.2, blocksCamera: false, climbable: false, tag: 'low-find' });
      yield;
      f.cups = []; const L = []; for (let i = 0; i < 12; i++) { const row = i < 6 ? 1 : -1, a = i < 6 ? -0.62 + i * 0.248 : 0.62 - (i - 6) * 0.248, [X, Z] = at(a, row * 0.16); f.cups.push([X, y + 0.205, Z]); L.push(paint(new THREE.CircleGeometry(0.088, 14).rotateX(-Math.PI / 2).translate(X, y + 0.2065, Z), (v, q) => q.set(Math.hypot(v.x - X, v.z - Z) < 0.01 ? '#2c2019' : '#6b5140'))); }
      add(B, join(L), mats().clay, false);
      f.n = [4, 0, 3, 5, 1, 4, 2, 6, 0, 3, 4, 3]; f.next = 3; f.sow = null;
      f.peb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.032, 1).scale(1, 0.72, 0.86), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 36); f.peb.castShadow = true; f.peb.receiveShadow = true; B.group.add(f.peb); f.peb.frustumCulled = false;
      const r = makeRng(1310), q = new THREE.Color(); for (let i = 0; i < 36; i++) f.peb.setColorAt(i, q.set(r.pick(['#d9cbb0', '#8d6a52', '#6f9a92', '#b9835f', '#4c3d33'])));
      f.at.set(x, y + 0.3, z); f.radius = 1.9; DO.turn.lay(f); yield;
    },
    set(f) { try { const q = JSON.parse(localStorage.getItem(SOWN) || 'null'); if (q && q[0].length === 12 && q[0].reduce((a, b) => a + b, 0) <= 36) { f.n = q[0]; f.next = q[1]; DO.turn.lay(f); } } catch (e) { /* as it was laid */ } },
    where(f, cup, k) { const c = f.cups[cup], a = k * 2.4 + cup, d = k ? 0.022 + 0.012 * Math.sqrt(k) : 0.012; return _v.set(c[0] + Math.cos(a) * d, c[1] + 0.018 + (k > 3 ? 0.03 : 0), c[2] + Math.sin(a) * d); },
    lay(f) { let i = 0; f.n.forEach((n, cup) => { for (let k = 0; k < n; k++) { _m.compose(DO.turn.where(f, cup, k), _q.setFromEuler(_e.set(0, i * 1.3, 0)), _s.set(1, 1, 1)); f.peb.setMatrixAt(i++, _m); } }); f.last = i; if (!f.sow) { f.peb.count = i; } f.peb.instanceMatrix.needsUpdate = true; },
    // he takes up what is in one cup and lays it one by one round the others, as it is played
    act(f, g) { if (f.sow) return; let c = f.next; for (let k = 0; k < 12 && !f.n[c]; k++) c = (c + 1) % 12; const n = f.n[c]; f.n[c] = 0; f.sow = { from: c, left: n, cup: c, t: 0, p: new V3(...f.cups[c]) }; f.g = g; DO.turn.lay(f); },
    tick(f, dt) {
      const W = f.sow; if (!W) return; W.t += dt; const st = 0.34, a = W.t / st, to = (W.cup + 1) % 12, c0 = f.cups[W.cup], c1 = f.cups[to];
      // (what is still in his hand goes along over the cups)
      const k = easeInOutSine(clamp01(a)); for (let i = 0; i < W.left; i++) { _m.compose(_v.set(lerp(c0[0], c1[0], k) + 0.02 * Math.cos(i * 2.4), c0[1] + 0.07 + 0.05 * Math.sin(k * Math.PI) + 0.012 * i, lerp(c0[2], c1[2], k) + 0.02 * Math.sin(i * 2.4)), _q.identity(), _s.set(1, 1, 1)); f.peb.setMatrixAt(f.last + i, _m); } f.peb.count = f.last + W.left; f.peb.instanceMatrix.needsUpdate = true;
      if (a >= 1) { W.t = 0; W.cup = to; f.n[to]++; W.left--; tick(f.g, f.at, 900 + 60 * (to % 5)); if (!W.left) { f.next = (to + 1) % 12; f.sow = null; try { localStorage.setItem(SOWN, JSON.stringify([f.n, f.next])); } catch (e) { /* storage unavailable */ } } DO.turn.lay(f); }
    },
  },

  split: {
    see: 200,
    // a great block with a line drawn across it, and wedges set along the line; all but the last driven home
    *build(B, f) {
      const P = LONE.split, y = B.y(P.x, P.z), S = B.strata; f.half = [];
      for (const k of [-1, 1]) {
        const g = new THREE.Group(); g.position.set(P.x, y - 0.3, P.z); g.rotation.y = P.yaw; const o = k < 0 ? [[0, -1.35], [0, 1.3], [-1.3, 1.45], [-2.5, 0.9], [-2.7, -0.5], [-1.5, -1.5]] : [[0, 1.3], [0, -1.35], [1.2, -1.55], [2.35, -1.0], [2.6, 0.5], [1.4, 1.5]];
        // (its own coordinates: the colours are the ones the beds would have where it stands; the cut face kept true)
        const c = Math.cos(P.yaw), s = Math.sin(P.yaw), wy = (p) => p.y + y - 0.3 + S.warp(P.x + p.x * c + p.z * s, p.y + y, P.z - p.x * s + p.z * c);
        const geo = mass(S, { poly: o, ease: 0, y0: -0.5, top: (X, Z) => 2.35 - 0.1 * Math.abs(X) + 0.08 * Z, seg: 0.55, amp: 0.1, erosion: 0.14, fracture: 0.14, minBed: 0.3, dome: 0.05, seed: 1320 + k, inset: (v, a, q) => (Math.abs(q.x) < 0.02 ? 0 : 0.35 * v * v) }), pa = geo.attributes.position, sa = geo.attributes.aSed;
        for (let i = 0; i < pa.count; i++) { if (Math.abs(pa.getX(i)) < 0.34 && pa.getY(i) < 2.2) { pa.setX(i, k * 0.006); sa.setY(i, 0.97); } else if (pa.getX(i) * k < 0) pa.setX(i, k * 0.006); sa.setX(i, wy(_v.fromBufferAttribute(pa, i))); } geo.computeVertexNormals();
        add(B, geo, B.mats.stone, true, g); B.group.add(g); f.half.push(g); yield;
      }
      // the drawn line and the wedges along it
      const W = [], L = []; for (let i = 0; i < 7; i++) { const w = i - 3, G = prism(S, { row: ROW.ARCH, outline: rect(0, 0, 0.045, 0.1), y0: -0.24, y1: 0.16, rowH: 0.1, amp: 0.004, erosion: 0.008, seed: 1330 + i, coord: (p) => p.y * 1.6 + 1.4 + i }); G.translate(0, 2.42 + 0.08 * w * 0.37, w * 0.37); if (i === 5) f.last = add(B, G, B.mats.arch, true, f.half[1]); else W.push(G); L.push(paint(new THREE.BoxGeometry(0.03, 0.012, 0.2).translate(0, 2.4 + 0.08 * w * 0.37 + 0.02, (w + 0.5) * 0.37), DARK)); }
      add(B, mergeSed(W), B.mats.arch, true, f.half[1]); add(B, join(L), mats().clay, false, f.half[1]); f.last.position.y = 0.2;
      f.box = [-1, 1].map((k) => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); return B.C.addBox({ x: P.x + k * 1.28 * c, z: P.z - k * 1.28 * s, hx: 1.28, hz: 1.38, yaw: P.yaw, y0: y - 1, y1: y + 2.0, walkable: false, climbable: false, tag: 'low-find' }); });
      f.o = [P.x, P.z, Math.cos(P.yaw), Math.sin(P.yaw)]; f.t = -1; f.open = 0;
      // where he can reach it: its south end, low enough there
      { const [X, Z] = [P.x + 1.75 * Math.sin(P.yaw), P.z + 1.75 * Math.cos(P.yaw)]; f.at.set(X, y + 1.5, Z); } f.radius = 1.7;
    },
    set(f) { f.open = 1; f.t = -1; f.done = true; f.last.position.y = 0; DO.split.pose(f); },
    pose(f) { const k = f.open; f.half.forEach((h, i) => { const s = i ? 1 : -1; h.position.x = f.o[0] + s * 0.52 * k * f.o[2]; h.position.z = f.o[1] - s * 0.52 * k * f.o[3]; h.rotation.z = -s * 0.13 * k; const b = f.box[i], d = s * (1.28 + 0.6 * k); b.x = f.o[0] + d * f.o[2]; b.z = f.o[1] - d * f.o[3]; }); },
    act(f, g) { if (f.t < 0 && !f.open) { f.t = 0; f.hit = 0; f.g = g; } },
    tick(f, dt) {
      if (f.t < 0) return; f.t += dt; const g = f.g, S = g.sound, T = [0, 0.42, 0.84];
      if (f.hit < 3 && f.t >= T[f.hit]) { f.last.position.y = 0.2 - 0.067 * (f.hit + 1); if (S && S.ready) { const o = S._out(f.at, 0.9); if (o) { const q = 620 * Math.pow(1.19, f.hit); S._noise(o, { dur: 0.04, type: 'bandpass', freq: q * 2.4, q: 2, gain: 0.5 }); S._tone(o, { freq: q, dur: 0.5, gain: 0.16 }); S._tone(o, { freq: q * 2.31, dur: 0.24, gain: 0.05 }); } } if (g.input) g.input.rumble(0.3, 0.4, 60); f.hit++; }
      if (f.t > 1.5 && f.hit === 3) { f.hit = 4; if (S && S.ready) { const o = S._out(f.at, 1); if (o) { S._noise(o, { dur: 0.09, type: 'highpass', freq: 900, q: 0.7, gain: 0.6 }); S._noise(o, { t: 0.05, dur: 1.5, type: 'lowpass', freq: 260, q: 0.7, gain: 0.8, attack: 0.05, brown: true, sweep: 0.5 }); S._tone(o, { t: 0.04, freq: 74, dur: 0.9, gain: 0.3, glide: 0.6 }); } } if (g.input) g.input.rumble(0.8, 0.4, 260); if (g.rings) g.rings.spawn(_v.set(f.o[0], f.at.y - 1.4, f.o[1]).clone(), UP, 2.2); }
      if (f.t > 1.5) { const t = f.t - 1.5; f.open = t < 0.12 ? 0.06 * t / 0.12 : lerp(0.06, 1, easeInOutSine(clamp01((t - 0.12) / 1.5))) + 0.03 * Math.sin(clamp01((t - 1.6) / 0.5) * Math.PI); if (t > 2.2) { f.open = 1; f.t = -1; f.done = true; } DO.split.pose(f); }
    },
  },

  drop: {
    // under the lip of the falls one drop still comes, and the cup it has worn
    *build(B, f) {
      const F = FALLS(), [x, z] = F.cup, y = B.y(x, z), S = B.strata, R = 0.5;
      B.stone.push(mass(S, { poly: oval(x, z, R, R * 0.92, 0.3, 9, 0.16, 10), ease: 1, y0: y - 0.4, top: y + 0.5, seg: 0.34, amp: 0.04, erosion: 0.05, fracture: 0.05, minBed: 0.2, dome: 0, rings: 2, seed: 1340, inset: (v) => 0.02 * v }));
      const g = new THREE.LatheGeometry([[0.11, -0.02], [0.145, 0.045], [0.18, 0.06], [0.25, 0.045], [0.315, 0.0], [0.33, -0.06]].map((q) => new THREE.Vector2(q[0], q[1])), 20); g.computeVertexNormals(); add(B, paint(g, (v, q) => q.set(PALE).multiplyScalar(0.8 + 2.4 * v.y)).translate(x, y + 0.49, z), mats().glaze, false);
      const w = add(B, new THREE.CircleGeometry(0.15, 16).rotateX(-Math.PI / 2), mats().water, false); w.position.set(x, y + 0.525, z);
      f.ring = add(B, new THREE.RingGeometry(0.75, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f0fffa', transparent: true, opacity: 0, depthWrite: false }), false); f.ring.position.set(x, y + 0.53, z);
      f.drop = add(B, new THREE.SphereGeometry(0.03, 8, 6), mats().drop, false); f.y0 = F.floor + LIP.roof - 0.07; f.y1 = y + 0.53; f.drop.position.set(x, f.y0, z);
      B.C.addCylinder({ x, z, r: R * 0.95, y0: y - 1, y1: y + 0.55, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' });
      f.t = 3; f.rt = 9; f.wait = null; f.at.set(x, y + 0.8, z); f.radius = 1.7; yield;
    },
    act(f, g) { f.wait = g; if (f.t < 5.6) f.t = 5.6; },
    tick(f, dt, c) {
      // it gathers, hangs, lets go: seven seconds from one to the next
      f.t += dt; f.rt += dt; const grow = clamp01((f.t - 1.5) / 4.6), fall = f.t - 6.4; f.drop.scale.setScalar(0.25 + 0.75 * grow); f.drop.visible = f.t > 1.5;
      if (fall > 0) { const y = f.y0 - 0.5 * 9.8 * fall * fall, end = f.wait ? f.y1 + 0.28 : f.y1; f.drop.scale.set(0.8, 1.3, 0.8); f.drop.position.y = y; if (y <= end) { f.t = 0; f.rt = 0; f.drop.position.y = f.y0; const S = c.sound; if (S && S.ready) plink({ sound: S }, f.at, f.wait ? 0.6 : 1); f.wait = null; } } else f.drop.position.y = f.y0 - 0.03 * grow;
      f.ring.visible = f.rt < 0.9; if (f.ring.visible) { const s = 0.02 + 0.13 * f.rt / 0.9; f.ring.scale.set(s, 1, s); f.ring.material.opacity = 0.6 * (1 - f.rt / 0.9); }
    },
  },

  flue: {
    // the top of a chimney, standing out of the dune
    *build(B, f) {
      const P = LONE.flue, S = B.strata, yaw = 0.35, y = B.y(P.x, P.z), c = Math.cos(yaw), s = Math.sin(yaw), H = 1.05, at = (a, b) => [P.x + a * c + b * s, P.z - a * s + b * c];
      for (const [a, b, hx, hz, d] of [[0, 0.36, 0.5, 0.13, 0], [0, -0.36, 0.5, 0.13, 0.13], [0.37, 0, 0.13, 0.23, 0.02], [-0.37, 0, 0.13, 0.23, 0.06]]) { const [x, z] = at(a, b); B.arch.push(prism(S, { row: ROW.ARCH, outline: rect(x, z, hx, hz, yaw), y0: y - 1, y1: y + H - d, rowH: 0.1, maxSeg: 0.26, amp: 0.014, erosion: 0.025, fracture: 0.03, seed: 1350 + a * 9 + b * 5, coord: (p) => (p.y - y) * 0.9 + 3.3 })); }
      { const m = add(B, new THREE.PlaneGeometry(0.7, 0.7).rotateX(-Math.PI / 2), mats().dark, false); m.position.set(P.x, y + 0.42, P.z); m.rotation.y = yaw; }
      // the slab that kept the rain out, slid half off and leaning
      { const [x, z] = at(0.8, 0.1), g = prism(S, { row: ROW.ARCH, outline: rect(0, 0, 0.55, 0.52), y0: -0.05, y1: 0.05, rowH: 0.05, maxSeg: 0.3, amp: 0.01, erosion: 0.015, seed: 1356, coord: (p) => p.y * 2 + 0.7, capCoord: (p) => Math.max(Math.abs(p.x), Math.abs(p.z)) * 1.1 }), m = add(B, g, B.mats.arch); m.position.set(x, B.y(x, z) + 0.42, z); m.rotation.set(0, yaw, -1.02, 'YXZ'); B.C.addBox({ x, z, hx: 0.3, hz: 0.5, yaw, y0: y - 1, y1: y + 0.8, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' }); }
      B.C.addBox({ x: P.x, z: P.z, hx: 0.5, hz: 0.5, yaw, y0: y - 1, y1: y + H, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' });
      f.peb = add(B, new THREE.IcosahedronGeometry(0.045, 1), mats().drop.clone()); f.peb.material.color.set('#8d6a52'); f.peb.material.emissiveIntensity = 0; f.peb.material.roughness = 0.8; f.peb.visible = false; f.t = -1;
      f.at.set(P.x, y + H + 0.12, P.z); f.radius = 1.9; f.top = y + H; yield;
    },
    act(f, g) { f.t = 0; f.g = g; f.said = false; f.peb.visible = true; const S = g.sound; if (S && S.ready) { const o = S._out(f.at, 0.8), far = S._out(f.at, 0.5); if (o && far) {
      // it knocks once on the way down, and then, a good while after, the floor
      S._noise(o, { t: 0.45, dur: 0.03, type: 'bandpass', freq: 1500, q: 2, gain: 0.3 }); S._noise(far, { t: 0.82, dur: 0.03, type: 'bandpass', freq: 1100, q: 2, gain: 0.2 });
      for (const [t, k] of [[1.75, 1], [2.02, 0.5], [2.2, 0.3], [2.32, 0.2]]) { S._tone(far, { t, freq: 1174, dur: 1.5 * k + 0.2, gain: 0.1 * k }); S._tone(far, { t, freq: 1174 * 2.74, dur: 0.5 * k + 0.1, gain: 0.03 * k }); S._noise(far, { t, dur: 0.02, type: 'bandpass', freq: 2600, q: 2, gain: 0.2 * k }); }
      S._noise(far, { t: 2.42, dur: 0.9, type: 'bandpass', freq: 700, q: 1.4, gain: 0.09, attack: 0.02, sweep: 0.6 }); } } },
    tick(f, dt) { if (f.t < 0) return; f.t += dt; const y = f.top + 0.3 - 0.5 * 9.8 * f.t * f.t; f.peb.position.set(f.at.x + 0.02, y, f.at.z); if (y < f.top - 0.6) f.peb.visible = false; if (f.t > 3.4) f.t = -1; },
    delay: 3.1,
  },

  trials: {
    see: 90,
    // a dressed face let into the foot of the needle, and the trial glazes set in it
    *build(B, f) {
      const M = MARKS.needle, a = 2.62, S = B.strata, ux = Math.cos(a), uz = Math.sin(a), yaw = Math.atan2(ux, uz), d = 7.35, x = M.x + ux * d, z = M.z + uz * d, y = B.y(x + ux * 0.6, z + uz * 0.6), W = 1.75, H = 1.95, c = Math.cos(yaw), s = Math.sin(yaw);
      B.arch.push(prism(S, { row: ROW.ARCH, outline: rect(x - ux * 0.7, z - uz * 0.7, W + 0.2, 0.86, yaw), y0: y - 1, y1: y + 0.52, rowH: 0.13, maxSeg: 0.3, amp: 0.02, erosion: 0.03, fracture: 0.03, seed: 1360, coord: (p) => (p.y - y) * 0.6 + 1.0 }));
      B.stone.push(mass(S, { poly: rect(x - ux * 0.95, z - uz * 0.95, W + 0.3, 1.0, yaw), ease: 0, y0: y + 0.5, top: y + 0.5 + H, seg: 0.6, amp: 0.02, erosion: 0.03, fracture: 0.0, minBed: 0.4, dome: 0.15, seed: 1361 }));
      B.C.addBox({ x: x - ux * 0.8, z: z - uz * 0.8, hx: W + 0.3, hz: 1.0, yaw, y0: y - 1, y1: y + 2.6, walkable: false, climbable: false, tag: 'low-find' });
      yield;
      // eleven rows of nineteen and one that stops: from raw brown through ash and moss to the jars' own
      const NX = 19, NY = 9, n = NX * (NY - 1) + 8, T = new THREE.InstancedMesh(new THREE.BoxGeometry(0.128, 0.128, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.22 }), n), q = new THREE.Color(), r = makeRng(1366), K = ['#6b4a33', '#8a6a42', '#97835a', '#8c9168', '#6f8d6a', '#5b8f83', '#5f9c95'].map((h) => new THREE.Color(h));
      for (let i = 0; i < n; i++) { const u = i % NX, v = Math.floor(i / NX), t = i / (n - 1), k = t * (K.length - 1), j = Math.min(K.length - 2, k | 0), X = (u - (NX - 1) / 2) * 0.166 + r.range(-0.006, 0.006), Y = y + 2.26 - v * 0.176; q.copy(K[j]).lerp(K[j + 1], k - j); if (i < n - 1) { q.offsetHSL(r.range(-0.02, 0.02), r.range(-0.07, 0.06), r.range(-0.05, 0.05)); } T.setColorAt(i, q); _m.compose(_v.set(x + X * c + 0.075 * ux, Y, z - X * s + 0.075 * uz), _q.setFromEuler(_e.set(0, yaw, r.range(-0.03, 0.03))), _s.set(1, 1, 1)); T.setMatrixAt(i, _m); if (i === n - 1) f.at.set(_v.x, _v.y, _v.z); }
      T.receiveShadow = true; T.name = 'low-trials'; B.group.add(T); T.computeBoundingSphere(); f.T = T; f.i = n - 1; f.t = 9; f.radius = 1.9; yield;
    },
    act(f, g) { f.t = 0; if (g.sound && g.sound.ready) g.sound.sherd(f.at, true); },
  },
};
const PROF = [[1.0, -0.3], [1.0, 0], [1.02, 0.1], [0.97, 0.2], [0.98, 0.5], [1.04, 0.56], [1.04, 0.66], [0.98, 0.7], [0.86, 0.68], [0.82, 0.6], [0.8, 0.4], [0.7, 0.25], [0.4, 0.16], [0, 0.14]], UP = new V3(0, 1, 0), _c = new THREE.Color();
function plink(g, at, k) { const S = g.sound; if (!S || !S.ready) return; const o = S._out(at, 0.7 * k); if (!o) return; S._tone(o, { freq: 1250, dur: 0.09, gain: 0.16, glide: 1.9 }); S._tone(o, { t: 0.05, freq: 820, dur: 0.7, gain: 0.05, glide: 1.02 }); S._noise(o, { dur: 0.03, type: 'bandpass', freq: 3200, q: 2, gain: 0.05 }); }
function tick(g, at, f) { const S = g && g.sound; if (!S || !S.ready) return; const o = S._out(at, 0.5); if (!o) return; S._noise(o, { dur: 0.025, type: 'bandpass', freq: f * 2, q: 3, gain: 0.35 }); S._tone(o, { freq: f, dur: 0.07, gain: 0.08 }); }

// ------------------------------------------------------------------ all of them
export class Finds {
  constructor(forms) {
    this.forms = forms; this.found = new Set(); this.game = null; this.I = null; this._w = [];
    this.list = FINDS.map((d) => { const P = LONE[d.id] || MARKS[d.mark]; return { ...d, at: new V3(), hand: new V3(), where: [P.x, P.z], radius: 1.8, state: 0, near: false, done: false, item: null, glow: null, forms, build: (B) => this._build(d.id, B) }; });
    this._read();
  }
  get(id) { return this.list.find((f) => f.id === id); }
  _read() { this.found.clear(); try { for (const id of JSON.parse(localStorage.getItem(STORE) || '[]')) this.found.add(id); } catch (e) { /* none saved */ } for (const f of this.list) f.found = this.found.has(f.id); }
  /** The finds that belong to a unit. */
  of(mark) { const L = this.list.filter((f) => f.mark === mark); return L.length ? L : null; }
  *_build(id, B) {
    // (what is drawn on its own, and not with the rock, goes in a group of its own: put away past where it can be made out)
    const f = this.get(id), G = B.group; f.group = B.group = new THREE.Group(); f.group.name = 'low-find-' + id; G.add(f.group); yield* DO[id].build(B, f); f.glow = glowSprite('#fff6df', '#e0b25a'); f.glow.scale.setScalar(0.9); f.glow.position.copy(f.at); f.glow.position.y += 0.12; f.glow.material.uniforms.uA.value = 0; B.group.add(f.glow); B.group = G; f.where = [f.at.x, f.at.z]; f.state = 2;
  }
  register(I, game) { this.I = I; this.game = game; this._read(); for (const f of this.list) { f.item = null; if (f.state === 2) this.stand(f); } }
  /** Built: his to reach for now, and put as he left it. */
  stand(f) {
    f.near = true; if (f.found && DO[f.id].set) DO[f.id].set(f);
    if (!this.I || f.item) return;
    f.item = this.I.add({ id: 'low-find-' + f.id, position: f.at, radius: f.radius, prompt: f.prompt, enabled: !f.done, onInteract: () => {
      const g = this.game, D = DO[f.id]; f.hand.copy(f.at); if (D.reach) D.reach(f, g.controller.pos);
      if (g.controller.startInteract(f.hand, D.time || 1.5, () => { D.act(f, g); if (f.done) f.item.enabled = false; this._w.push([D.delay || (f.id === 'split' ? 3 : 0.7), f]); }) === false) return;
    } });
  }
  _tell(f) {
    const g = this.game, first = !f.found; if (f.done && f.item) f.item.enabled = false;
    if (first) {
      f.found = true; this.found.add(f.id); try { localStorage.setItem(STORE, JSON.stringify([...this.found])); } catch (e) { /* storage unavailable */ }
      const P = g.player.health; if (P.current > 0) g.player.heal(Math.min(MEND, P.max - P.current)); g.character.surge(REGION.TORSO, 0.55, 1.8); if (g.post) g.post.pulse('song', 0.35);
      if (g.rings) g.rings.spawn(f.at.clone(), UP, 0.8);
    }
    if (g.hud) g.hud.toast(f.name, f.text, first ? 8 : 5); if (g.hud && first) g.hud.notice('Off the road', f.name, `${this.found.size} of ${this.list.length}, in the Low Country`, '#e0b25a', 5);
  }
  away(f) { f.near = false; }
  update(dt, ctx) {
    const p = ctx.pos; if (this._w.length) for (const w of this._w.slice()) if ((w[0] -= dt) <= 0) { this._w.splice(this._w.indexOf(w), 1); this._tell(w[1]); }
    for (const f of this.list) {
      const D = DO[f.id]; if (D.late && f.state === 2) D.late(f, dt); if (f.state !== 2) continue;
      const d = Math.hypot(p.x - f.at.x, p.z - f.at.z); f.group.visible = d < (D.see || 58); if (d > 46) continue;
      if (D.tick) D.tick(f, dt, ctx);
      // a glint that catches the eye from a way off, and goes as he comes to it
      const a = f.found ? 0 : clamp01((40 - d) / 16) * clamp01((d - 2) / 5) * (0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(ctx.time * 1.6 + f.at.x)), 5)) * 0.7; f.glow.visible = a > 0.01; f.glow.material.uniforms.uA.value = a;
    }
  }

  // ---------------------------------------------------------------- what leads to two of them
  /** The fence the dune has taken: each post shorter than the one before. */
  *fence(B) {
    const S = B.strata; let i = 0; for (const [x, z] of FENCE) { const h = [1.7, 1.5, 1.35, 1.05, 0.85, 0.55, 0.36, 0.2][i], y = B.y(x, z), r = 0.13, lx = 0.05 * (noise2(i, 3) - 0.5) * 3, g = prism(S, { row: ROW.ARCH, outline: rect(x, z, r, r, 0.6 + 0.2 * noise2(i, 9)), y0: y - 0.5, y1: y + h, rowH: 0.12, maxSeg: 0.3, amp: 0.014, erosion: 0.02, seed: 1400 + i, coord: (p) => (p.y - y - h) * 0.8 + 4.2 }), pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) pa.setX(k, pa.getX(k) + lx * (pa.getY(k) - y)); B.arch.push(g); if (h > 0.5) B.C.addCylinder({ x: x + lx * h / 2, z, r: r * 1.2, y0: y - 1, y1: y + h, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' }); if (++i % 3 === 0) yield; }
  }
  /** Flat stones piled by hand, one more on each than the last could hold. */
  *cairns(B) {
    let i = 0; for (const [x, z] of CAIRNS) {
      let y = B.y(x, z) - 0.05, r = 0.46; const n = 4 + (i % 2), y0 = y; for (let k = 0; k < n; k++) { const h = 0.24 - k * 0.02; B.stone.push(boulder(B.strata, x + 0.06 * (noise2(i, k * 2.1) - 0.5) * 2, y, z + 0.06 * (noise2(k * 1.9, i) - 0.5) * 2, r, 140 + i * 7 + k, { sy: h / r / 2, sink: k ? 0.02 : 0.2, stretch: 1.12 })); y += h * (k ? 0.92 : 0.74); r *= 0.8; }
      B.C.addCylinder({ x, z, r: 0.44, y0: y0 - 1, y1: y, walkable: false, climbable: false, blocksCamera: false, tag: 'low-find' }); if (++i % 2 === 0) yield;
    }
  }
}
