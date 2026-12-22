// FOLK PARTS: what the townsfolk and their pets are made of (js/townsfolk.js, js/pets.js).
// Every species' ears and muzzle, every hat, outfit and thing to carry is a numbered part (`kind`), drawn as its own small
// instanced mesh (KitSet), so a crowd in thirty outfits only costs the parts that are on somebody near the camera.
import THREE from './three.js';
import { toon, outline } from './materials.js';

// ------------------------------------------------------------------ shapes: [geometry, colour, tint]
// tint 0: the colour as painted; 1: times the person's fur; 2: times their accent colour
const W = 0xffffff, INK = 0x1a1220, CREAM = 0xf6ead6, PINK = 0xe89a9a;
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); return g.translate(x, y, z); };
const sph = (r, sx = 1, sy = 1, sz = 1, a = 9, b = 6) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz);
const dome = (r, a = 11, b = 4) => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, Math.PI / 2);
const cyl = (a, b, h, n = 10, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
const cone = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cap = (r, l, n = 7) => new THREE.CapsuleGeometry(r, l, 2, n);
const tor = (R, r, n = 14, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, 4, Math.min(12, n), arc);
const disc = (r, n = 10) => new THREE.CircleGeometry(r, n);
const lathe = (pts, n = 12) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);

// parts: [[kind, [geometry, colour, tint], …], …] → one geometry with `color`, `kind` and `tint`
export function kit(parts) {
  const flat = []; for (const [kind, ...list] of parts) for (const [g, hex = W, tint = 0] of list) flat.push([g.index ? g : g, kind, new THREE.Color(hex), tint]);
  let nv = 0, ni = 0; for (const [g] of flat) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), K = new Float32Array(nv), T = new Float32Array(nv), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let v = 0, i = 0;
  for (const [g, kind, c, tint] of flat) {
    const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3);
    for (let k = 0; k < n; k++) { C[(v + k) * 3] = c.r; C[(v + k) * 3 + 1] = c.g; C[(v + k) * 3 + 2] = c.b; K[v + k] = kind; T[v + k] = tint; }
    if (g.index) for (let k = 0; k < g.index.count; k++) I[i++] = g.index.array[k] + v; else for (let k = 0; k < n; k++) I[i++] = v + k; v += n;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setAttribute('kind', new THREE.BufferAttribute(K, 1)); out.setAttribute('tint', new THREE.BufferAttribute(T, 1)); out.setIndex(new THREE.BufferAttribute(I, 1));
  out.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3); return out;
}

// parts with `tint` take the instance's fur or accent colour (aAcc)
function tinted(mat) {
  const was = mat.onBeforeCompile, k0 = mat.customProgramCacheKey.call(mat);
  mat.onBeforeCompile = (sh, r) => { was.call(mat, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float tint; attribute vec3 aAcc;').replace('#include <color_vertex>', '#include <color_vertex>\n vColor.xyz = tint < 0.5 ? color.xyz : tint < 1.5 ? color.xyz * instanceColor.xyz : color.xyz * aAcc;'); };
  mat.customProgramCacheKey = () => k0 + '|kit'; return mat;
}
let _mat; const kitMat = () => _mat ||= tinted(toon(0xffffff, { cache: false, vc: true })), PLAIN = new THREE.Color(1, 1, 1);

// one small instanced mesh per kind of part; only the kinds somebody nearby is wearing cost anything. Each frame:
// start(), put(kind, matrix, fur, accent, near) for everything on show (near ones first: they get the ink line), finish()
export class KitSet {
  constructor(scene, parts, cap, ink = true) {
    this.k = {}; this.list = parts.map(([kind, ...list]) => {
      const geo = kit([[0, ...list]]), mk = (m) => { const im = new THREE.InstancedMesh(geo, m, cap); im.frustumCulled = im.castShadow = im.receiveShadow = im.visible = false; im.count = 0; scene.add(im); return im; }; geo.deleteAttribute('kind'); const acc = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); geo.setAttribute('aAcc', acc);
      const im = mk(kitMat()); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); const line = ink ? mk(outline(0.013)) : null; if (line) line.instanceMatrix = im.instanceMatrix; return this.k[kind] = { im, line, acc, n: 0, near: 0, cap };
    });
  }
  start() { for (const q of this.list) q.n = q.near = 0; }
  put(kind, M, fur = PLAIN, acc = PLAIN, near = false) { const q = this.k[kind]; if (!q || q.n >= q.cap) return; const i = q.n++; q.im.setMatrixAt(i, M); q.im.instanceColor.setXYZ(i, fur.r, fur.g, fur.b); q.acc.setXYZ(i, acc.r, acc.g, acc.b); if (near) q.near = q.n; }
  finish() { for (const q of this.list) { const { im, line, n } = q; im.visible = n > 0; im.count = n; if (n) im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = q.acc.needsUpdate = true; if (line) { line.visible = q.near > 0; line.count = q.near; } } }
}

// ------------------------------------------------------------------ people: heads (origin at the feet, head centre 1.44)
export const HEAD_Y = 1.44, SPECIES = ['cat', 'dog', 'bear', 'mouse', 'fox', 'pig', 'duck', 'sheep']; // kinds 1–8
const two = (f) => [-1, 1].flatMap((s) => f(s));
const muzzle = (r = 0.115, z = 0.19, sx = 1.15, sy = 0.78, hex = CREAM) => [sph(r, sx, sy, 1), hex].map((g, i) => (i ? g : at(g, 0, 1.375, z)));
const nose = (y, z, r = 0.035, hex = INK) => [at(sph(r, 1.3, 0.85, 0.8, 7, 5), 0, y, z), hex];
export const gearParts = () => [
  [1, ...two((s) => [[at(cone(0.085, 0.19), 0.15 * s, 1.68, 0, 0, 0, -0.25 * s), W, 1], [at(cone(0.05, 0.12, 5), 0.148 * s, 1.67, 0.035, 0, 0, -0.25 * s), PINK]]), muzzle(), nose(1.42, 0.3, 0.028, PINK)],
  [2, ...two((s) => [[at(sph(0.09, 0.55, 1.6, 1.05, 9, 6), 0.265 * s, 1.44, -0.01, 0, 0, 0.18 * s), 0xb0a090, 1]]), [at(sph(0.115, 1, 0.8, 1.35), 0, 1.38, 0.23), CREAM], nose(1.435, 0.37, 0.042)],
  [3, ...two((s) => [[at(sph(0.085, 1, 1, 0.6, 9, 6), 0.18 * s, 1.64, 0), W, 1], [at(sph(0.05, 1, 1, 0.5, 7, 5), 0.18 * s, 1.64, 0.035), CREAM]]), muzzle(0.12, 0.19), nose(1.425, 0.305, 0.04)],
  [4, ...two((s) => [[at(sph(0.135, 1, 1, 0.28, 12, 7), 0.215 * s, 1.64, -0.03, 0, -0.25 * s), W, 1], [at(sph(0.095, 1, 1, 0.2, 10, 6), 0.215 * s, 1.64, 0.0, 0, -0.25 * s), PINK]]), [at(cone(0.1, 0.24, 9), 0, 1.38, 0.28, Math.PI / 2), W, 1], nose(1.385, 0.4, 0.034, PINK)],
  [5, ...two((s) => [[at(cone(0.09, 0.27), 0.15 * s, 1.71, 0, 0, 0, -0.18 * s), W, 1], [at(cone(0.05, 0.12), 0.166 * s, 1.795, 0, 0, 0, -0.18 * s), 0x3a2a2a], [at(sph(0.1, 0.8, 0.8, 0.8, 8, 6), 0.13 * s, 1.36, 0.13), CREAM]]), [at(cone(0.1, 0.27, 9), 0, 1.385, 0.31, Math.PI / 2 + 0.08), CREAM], nose(1.385, 0.45, 0.032)],
  [6, ...two((s) => [[at(cone(0.08, 0.15, 5), 0.17 * s, 1.655, 0.05, 0.9, 0, -0.35 * s), W, 1], [at(disc(0.016, 6), 0.03 * s, 1.4, 0.3105), 0x8a4a50]]), [at(cyl(0.075, 0.085, 0.09, 12), 0, 1.4, 0.265, Math.PI / 2), 0xf0c0b8, 1]],
  [7, [at(sph(0.1, 1.15, 0.36, 1.5, 10, 5), 0, 1.405, 0.28), 0xffa030], [at(sph(0.085, 1.05, 0.3, 1.25, 9, 4), 0, 1.36, 0.25), 0xe88420], ...[-0.35, 0, 0.35].map((a) => [at(cap(0.028, 0.1, 5), Math.sin(a) * 0.08, 1.72, -0.02, -0.3, 0, -a), W, 1])],
  [8, ...[[0, 1.68, 0.02, 0.13], [-0.13, 1.63, 0, 0.11], [0.13, 1.63, 0, 0.11], [0, 1.6, -0.15, 0.14], [-0.17, 1.52, -0.1, 0.1], [0.17, 1.52, -0.1, 0.1], [0, 1.45, -0.2, 0.12]].map(([x, y, z, r]) => [at(sph(r, 1, 1, 1, 6, 4), x, y, z), 0xf4efe4]), ...two((s) => [[at(sph(0.075, 1.5, 0.6, 0.7, 8, 5), 0.275 * s, 1.48, 0.02, 0, 0, -0.35 * s), W, 1]]), muzzle(0.1, 0.2, 1.05, 0.8, 0xe8d8c4), nose(1.41, 0.295, 0.03)],
  // hats and hair (accent colour)
  [20, [at(dome(0.268), 0, 1.475, -0.01), W, 2], [at(cyl(0.17, 0.17, 0.025, 12).scale(1, 1, 1.15), 0, 1.5, 0.21, 0.12), 0xd8d0d0, 2], [at(sph(0.025, 1, 0.7, 1, 6, 4), 0, 1.742, -0.01), W, 2]],
  [21, [at(dome(0.272), 0, 1.48, -0.01), W, 2], [at(tor(0.262, 0.038, 16), 0, 1.5, -0.01, Math.PI / 2), 0xd0c8d0, 2], [at(sph(0.055, 1, 1, 1, 8, 6), 0, 1.77, -0.01), CREAM]],
  [22, [at(sph(0.27, 1, 0.9, 1, 12, 7), 0, 1.5, -0.05), 0x5a4436], [at(sph(0.11, 1, 0.9, 1, 9, 6), 0, 1.78, -0.08), 0x5a4436], [at(tor(0.075, 0.02, 10), 0, 1.72, -0.07, Math.PI / 2), W, 2]],
  [23, [at(cyl(0.42, 0.44, 0.025, 18), 0, 1.57, 0, -0.08), 0xf0d48a], [at(dome(0.24), 0, 1.57, -0.005), 0xf0d48a], [at(cyl(0.246, 0.25, 0.05, 14, true), 0, 1.6, -0.005), W, 2]],
  [24, [at(dome(0.28), 0, 1.485, 0), 0xffc23a], [at(cyl(0.33, 0.33, 0.025, 16), 0, 1.495, 0.03), 0xffc23a], [at(box(0.05, 0.05, 0.46), 0, 1.75, 0), 0xffe08a]],
  [25, [at(tor(0.268, 0.022, 14, Math.PI), 0, 1.47, 0), 0x2a2430], ...two((s) => [[at(cyl(0.075, 0.075, 0.06, 10), 0.268 * s, 1.45, 0, 0, 0, Math.PI / 2), W, 2]])],
  [26, [at(cyl(0.21, 0.19, 0.17, 12), 0, 1.72, -0.02), W], [at(cyl(0.192, 0.192, 0.045, 12, true), 0, 1.66, -0.02), W, 2]],
  [27, ...two((s) => [[at(sph(0.075, 1.2, 0.8, 0.5, 8, 5), 0.08 * s, 1.72, 0.05, 0, 0, 0.35 * s), W, 2]]), [at(sph(0.035, 1, 1, 1, 6, 5), 0, 1.71, 0.08), W, 2]],
  [28, [at(dome(0.275), 0, 1.46, -0.015, -0.18), W, 2], ...two((s) => [[at(cone(0.05, 0.15, 5), 0.045 * s, 1.23, 0.17, Math.PI, 0, 0.4 * s), W, 2]])],
  [29, ...[-1.1, -0.7, -0.3, 0.1, 0.5].map((a) => [at(cone(0.055, 0.2, 5), 0, 1.44 + Math.cos(a) * 0.29, Math.sin(a) * 0.3, a), W, 2])],
  [30, [at(dome(0.285, 12, 6), 0, 1.45, -0.02, -0.12), 0x7a4a2e], [at(sph(0.26, 1.08, 1.15, 0.6, 11, 7), 0, 1.36, -0.13), 0x7a4a2e], [at(sph(0.05, 1.5, 0.7, 0.8, 6, 4), 0.19, 1.61, 0.1), W, 2]],
  [31, [at(dome(0.268), 0, 1.475, -0.01), W, 2], [at(cyl(0.16, 0.16, 0.025, 12), 0, 1.5, -0.23, -0.1), 0xd8d0d0, 2]], // the cap, backwards
  [32, [at(tor(0.262, 0.022, 14, Math.PI), 0, 1.47, 0), 0x2a2430], ...two((s) => [[at(sph(0.075, 1, 3.0, 0.45, 9, 7), 0.225 * s, 1.88, -0.02, 0, 0, -0.42 * s), 0x6b4b9f], [at(sph(0.045, 1, 3.4, 0.3, 7, 6), 0.225 * s, 1.88, 0.012, 0, 0, -0.42 * s), 0xff7a96]])], // Kip's ears, out of a sofa (js/rep.js)
  // eyewear
  [35, ...two((s) => [[at(tor(0.066, 0.01, 12), 0.092 * s, 1.475, 0.262, 0, 0.32 * s), 0x3a2a30]]), [at(box(0.05, 0.012, 0.012), 0, 1.48, 0.275), 0x3a2a30]],
  [36, ...two((s) => [[at(sph(0.078, 1, 0.85, 0.35, 9, 6), 0.092 * s, 1.475, 0.235, 0, 0.32 * s), 0x1c1826]]), [at(box(0.06, 0.02, 0.015), 0, 1.49, 0.268), 0x1c1826]],
];
// faces: the eyes and mouth change with what a person's doing
const eyeAt = (g, s, z = 0) => at(g, 0.09 * s, 1.475, 0.234 + z, -0.1, 0.34 * s);
export const faceParts = () => [
  [1, ...two((s) => [[eyeAt(disc(0.05).scale(0.86, 1.2, 1), s), 0xfffaf0], [eyeAt(disc(0.03, 8).scale(0.9, 1.15, 1).translate(-0.008 * s, -0.002, 0), s, 0.006), INK], [eyeAt(disc(0.01, 6).translate(0.004, 0.016, 0), s, 0.011), W]])], // open
  [2, ...two((s) => [[eyeAt(box(0.085, 0.014, 0.01), s), INK]])], // shut
  [3, ...two((s) => [[eyeAt(tor(0.04, 0.0095, 8, Math.PI), s, 0.002).translate(0, -0.02, 0), INK]])], // happy
  [4, ...two((s) => [[eyeAt(disc(0.064).scale(0.9, 1.2, 1), s), 0xfffaf0], [eyeAt(disc(0.022, 7), s, 0.006), INK]])], // startled
  [10, [at(tor(0.036, 0.007, 7, 2.2), 0, 1.352, 0.296, 0.25, 0, Math.PI + 0.47), INK]], // smile
  [11, [at(sph(0.045, 1.1, 0.95, 0.5, 9, 6), 0, 1.325, 0.275), 0x5a1f2c]], // talking
  [12, [at(sph(0.034, 0.9, 1.25, 0.5, 8, 6), 0, 1.32, 0.278), 0x5a1f2c]], // oh!
];

// ------------------------------------------------------------------ people: bodies
export const torsoGeo = () => { const g = lathe([[0.001, 0.53], [0.13, 0.55], [0.195, 0.62], [0.215, 0.74], [0.205, 0.88], [0.18, 1.02], [0.145, 1.12], [0.085, 1.19], [0.07, 1.26], [0.001, 1.27]], 12).scale(1, 1, 0.86); g.computeVertexNormals(); return g; };
const shell = (y0, y1, k, open = 0, n = 12) => { // a layer over the torso, from y0 to y1, k fatter, with an opening at the front
  const R = (y) => (y < 0.62 ? 0.185 : y < 0.74 ? 0.21 : y < 0.88 ? 0.21 : y < 1.02 ? 0.193 : y < 1.12 ? 0.163 : 0.11), pts = []; for (let i = 0; i <= 5; i++) { const y = y0 + (y1 - y0) * i / 5; pts.push(new THREE.Vector2(R(y) + k, y)); }
  return new THREE.LatheGeometry(pts, n, open / 2, Math.PI * 2 - open).scale(1, 1, 0.88);
};
export const wearParts = () => [
  // tails, by species
  [1, [at(tor(0.2, 0.032, 10, 2.6), 0.0, 0.82, -0.34, 0, Math.PI / 2, 0.2), W, 1]], [2, [at(cap(0.035, 0.18), 0, 0.78, -0.25, -0.75), W, 1]], [3, [at(sph(0.07, 1, 1, 1, 7, 5), 0, 0.68, -0.21), W, 1]], [4, [at(tor(0.24, 0.016, 10, 2.2), 0, 0.72, -0.42, 0, Math.PI / 2, 0.9), PINK]],
  [5, [at(sph(0.1, 1, 2.3, 1, 9, 7), 0, 0.74, -0.33, -0.7), W, 1], [at(sph(0.066, 1, 1.4, 1, 8, 6), 0, 0.905, -0.455, -0.7), CREAM]], [6, [at(tor(0.045, 0.014, 9), 0, 0.72, -0.22, 0.4), W, 1]], [7, [at(cone(0.09, 0.22, 6), 0, 0.72, -0.24, -1.1), W, 1]], [8, [at(sph(0.08, 1, 1, 1, 7, 5), 0, 0.7, -0.2), 0xf4efe4]],
  // tops
  [40, [at(shell(0.5, 0.98, 0.02, 3.6, 12), 0, 0, 0, 0, Math.PI), W, 2], [at(box(0.14, 0.09, 0.02), 0, 0.72, 0.212), 0xe8e0e8, 2]], // apron
  [41, [shell(0.66, 1.1, 0.022, 0.8), 0xff8a2a], [shell(0.78, 0.83, 0.027, 0.8), 0xf4ffd0], ...two((s) => [[at(box(0.045, 0.3, 0.02), 0.1 * s, 0.97, 0.19, -0.22), 0xf4ffd0]])], // hi-vis
  [43, [shell(0.56, 1.12, 0.018), W, 2], [at(tor(0.135, 0.055, 12), 0, 1.155, -0.03, Math.PI / 2 - 0.25), W, 2], [at(box(0.2, 0.1, 0.03), 0, 0.7, 0.2), 0xd8d0d8, 2]], // hoodie
  [44, [at(tor(0.115, 0.048, 12), 0, 1.175, 0.01, Math.PI / 2), W, 2], [at(box(0.085, 0.3, 0.03), 0.08, 1.0, 0.185, -0.2, 0, 0.1), W, 2]], // scarf
  [45, [at(tor(0.1, 0.025, 12), 0, 1.17, 0.01, Math.PI / 2 + 0.15), CREAM], [at(cone(0.045, 0.3, 4), 0, 0.98, 0.185, Math.PI - 0.2), W, 2], [at(sph(0.03, 1, 1, 0.7, 6, 5), 0, 1.135, 0.145), W, 2]], // shirt and tie
  [46, [shell(0.62, 0.69, 0.006), CREAM], [shell(0.78, 0.85, 0.006), CREAM], [shell(0.94, 1.01, 0.006), CREAM]], // stripes
  [47, [shell(0.54, 0.86, 0.014), 0x4a6494], [at(box(0.2, 0.18, 0.025), 0, 0.93, 0.19, -0.12), 0x4a6494], ...two((s) => [[at(box(0.04, 0.24, 0.02), 0.085 * s, 1.07, 0.15, -0.5), 0x4a6494], [at(sph(0.018, 1, 1, 0.6, 5, 4), 0.085 * s, 1.0, 0.2), 0xffd23f]])], // overalls
  [48, [shell(0.54, 1.12, 0.028, 1.0), W, 2], ...two((s) => [[at(box(0.06, 0.2, 0.02), 0.1 * s, 1.06, 0.17, -0.35, 0, 0.35 * s), 0xe0d8e0, 2]])], // open jacket
  // below the waist
  [50, [at(lathe([[0.16, 0.79], [0.238, 0.75], [0.262, 0.66], [0.315, 0.46], [0.31, 0.45]], 12).scale(1, 1, 0.92), 0, 0, 0), W, 2]], [51, [at(lathe([[0.16, 0.93], [0.244, 0.89], [0.262, 0.7], [0.29, 0.4], [0.282, 0.39]], 12).scale(1, 1, 0.9), 0, 0, 0), W, 2]],
  // on the back or across it
  [55, [at(new THREE.CapsuleGeometry(0.14, 0.12, 2, 8).scale(1.1, 1, 0.7), 0, 0.93, -0.25), W, 2], [at(box(0.2, 0.12, 0.05), 0, 0.84, -0.35), 0xd0c8d0, 2], ...two((s) => [[at(box(0.04, 0.34, 0.02), 0.1 * s, 1.0, 0.185, -0.25), 0x3a3040]])],
  [56, [at(box(0.21, 0.17, 0.08), 0.24, 0.66, 0.02, 0, Math.PI / 2 - 0.1), 0x8a5a3a], [at(box(0.035, 0.64, 0.025), 0.02, 0.94, 0.2, -0.12, 0, 0.62), 0x6a4430]],
  [57, [at(sph(0.17, 1, 1, 0.38, 12, 7), 0.1, 0.74, 0.27, 0, 0, 0.5), 0xd88a3a], [at(sph(0.13, 1, 1, 0.42, 11, 7), -0.03, 0.84, 0.27, 0, 0, 0.5), 0xd88a3a], [at(disc(0.055), 0.05, 0.775, 0.341), INK], [at(box(0.045, 0.5, 0.03), -0.24, 0.99, 0.28, 0, 0, 1.0), 0x5a3420], [at(box(0.07, 0.13, 0.035), -0.48, 1.145, 0.28, 0, 0, 1.0), 0x3a2418]], // a guitar
  [58, [at(new THREE.PlaneGeometry(0.29, 0.38), -0.143, 1.02, 0.4, -0.35, 0.22), 0xf4ecd8], [at(new THREE.PlaneGeometry(0.29, 0.38), 0.143, 1.02, 0.4, -0.35, -0.22), 0xece2ca], [at(new THREE.PlaneGeometry(0.29, 0.38), -0.143, 1.02, 0.402, 0.35, Math.PI + 0.22), 0xf4ecd8], [at(new THREE.PlaneGeometry(0.29, 0.38), 0.143, 1.02, 0.402, 0.35, Math.PI - 0.22), 0xf4ecd8], ...[0, 1, 2].map((i) => [at(new THREE.PlaneGeometry(0.2, i ? 0.02 : 0.05), 0.143, 1.12 - i * 0.07, 0.445 - i * 0.026, 0.35, Math.PI - 0.22), 0x4a4450])], // an open newspaper
  [78, [at(box(0.72, 1.95, 0.02), 0, 0.82, -0.2), W, 2], ...[0.1, 0.82, 1.54].map((y) => [at(box(0.73, 0.16, 0.022), 0, y, -0.2), CREAM])], // a beach towel, under whoever's lying on it
  [59, [at(cap(0.13, 0.2, 9), 0, 0.92, 0.29, 0, 0, Math.PI / 2 - 0.3), CREAM], [at(sph(0.1, 1, 1, 1, 9, 7), 0.16, 1.03, 0.31), 0xe8b088], [at(tor(0.09, 0.03, 10), 0.15, 1.03, 0.3, 0, 0.6), W, 2]], // a baby in a sling
];
export const legGeo = () => { const g = cyl(0.088, 0.078, 0.28, 9, true).translate(0, -0.135, 0); return g; };
export const shoeGeo = () => new THREE.SphereGeometry(0.1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.88, 1.05, 1.42).translate(0, -0.33, 0.045);
export const armGeo = () => new THREE.CapsuleGeometry(0.056, 0.17, 1, 7).translate(0, -0.115, 0);
export const handGeo = () => sph(0.07, 1, 1.05, 1, 7, 5).translate(0, -0.265, 0);
// what they're holding (origin: the palm; -y runs on down the arm, so "up" for someone holding a cup is +z)
export const heldParts = () => [
  [60, [at(box(0.075, 0.03, 0.14), 0, -0.05, 0.02), 0x1c1826], [at(new THREE.PlaneGeometry(0.06, 0.12), 0, -0.034, 0.02, -Math.PI / 2), 0xbff4ff]], // a phone
  [61, [at(cyl(0.045, 0.036, 0.12, 9), 0, -0.04, 0.05, Math.PI / 2), 0xf4efe4], [at(cyl(0.048, 0.048, 0.02, 9), 0, -0.04, 0.115, Math.PI / 2), 0x6a4430], [at(cyl(0.046, 0.042, 0.05, 9, true), 0, -0.04, 0.045, Math.PI / 2), W, 2]], // coffee
  [62, [at(box(0.24, 0.24, 0.13), 0, -0.26, 0), W, 2], ...[-0.035, 0.035].map((z) => [at(tor(0.06, 0.008, 8, Math.PI), 0, -0.14, z), CREAM]), [at(box(0.13, 0.05, 0.135), 0, -0.25, 0), CREAM]], // shopping
  [64, [at(cyl(0.014, 0.014, 1.25, 6), 0, 0, 0), 0xb88a5a], [at(cone(0.13, 0.26, 7).scale(1.2, 1, 0.55), 0, -0.68, 0), 0xe0b050]], // a broom (upright; the act places it)
  [65, [at(box(0.18, 0.02, 0.25), 0, -0.03, 0.07), 0x8a5a3a], [at(box(0.15, 0.012, 0.2), 0, -0.018, 0.06), 0xf8f4ea], [at(box(0.07, 0.03, 0.02), 0, -0.02, 0.18), 0xb8bccc]],
  [66, [at(box(0.15, 0.09, 0.1), -0.06, -0.06, 0.02), 0x2a2430], [at(cyl(0.035, 0.035, 0.06, 9), -0.06, -0.13, 0.02), 0x4a4458], [at(box(0.04, 0.03, 0.025), -0.1, -0.05, 0.08), 0xe0404a]], // a camera
  [67, [at(cone(0.04, 0.13, 7), 0, -0.04, 0.04, -Math.PI / 2), 0xd89a50], [at(sph(0.052, 1, 1, 1, 8, 6), 0, -0.04, 0.13), 0xffb8d0], [at(sph(0.042, 1, 1, 1, 8, 6), 0, -0.04, 0.195), 0xfff0c8]], // ice cream
  [68, [at(cyl(0.004, 0.004, 1.0, 4), 0, 0.5, 0), CREAM], [at(sph(0.19, 1, 1.15, 1, 12, 9), 0, 1.18, 0), W, 2], [at(cone(0.03, 0.04, 5), 0, 0.965, 0), W, 2]], // a balloon (upright)
  [69, [at(cyl(0.012, 0.012, 0.3, 5), 0, -0.04, 0.12, Math.PI / 2), 0x3a3040], [at(box(0.1, 0.012, 0.12), 0, -0.04, 0.32), 0xc8ccd8]], // a spatula
  [70, [at(cyl(0.007, 0.016, 2.3, 6), 0, 1.0, 0), 0x8a5a3a], [at(cyl(0.004, 0.004, 1.0, 3), 0, 1.65, 0, 0, 0, 0), CREAM], [at(cyl(0.04, 0.04, 0.05, 8), 0.03, 0.12, 0, 0, 0, Math.PI / 2), 0xb8bccc]], // a fishing rod (upright)
  [71, [at(box(0.2, 0.02, 0.15), -0.06, -0.05, 0.04), W, 2], [at(box(0.185, 0.02, 0.135), -0.06, -0.038, 0.04), 0xf8f4ea]], // a book
  [72, [at(cyl(0.075, 0.085, 0.14, 10), 0, -0.13, 0), 0x3f9a8a], [at(tor(0.06, 0.012, 8, Math.PI), 0, -0.05, 0), 0x3f9a8a], [at(cyl(0.014, 0.022, 0.2, 6), 0, -0.1, 0.14, -0.9), 0x3f9a8a], [at(sph(0.035, 1, 1, 1, 7, 5), 0, -0.035, 0.22), 0xffd23f]], // a watering can
  [73, [at(box(0.13, 0.32, 0.44), 0, -0.27, 0), W, 2], ...[-0.12, 0.12].map((z) => [at(box(0.14, 0.33, 0.035), 0, -0.27, z), 0x6a4430]), [at(tor(0.05, 0.013, 8, Math.PI), 0, -0.1, 0, 0, Math.PI / 2), 0x3a2418]], // a suitcase
  [74, [at(sph(0.06, 1.1, 0.7, 1.1, 9, 5), 0, -0.045, 0.045), 0xe0a050], [at(cyl(0.066, 0.066, 0.02, 9), 0, -0.045, 0.02, Math.PI / 2), 0x6a3a20], [at(cyl(0.07, 0.07, 0.012, 9), 0, -0.045, 0.008, Math.PI / 2), 0x6ac05a]], // a burger
  [75, [at(sph(0.3, 0.85, 3.4, 0.14, 12, 10), 0, 0, 0), W, 2], [at(box(0.03, 1.8, 0.075), 0, 0, 0), CREAM]], // a surfboard, stood on its tail
  [76, [at(cyl(0.02, 0.02, 1.5, 6), 0, 0, 0), 0x3a3040], [at(box(0.42, 0.05, 0.04), 0, -0.74, 0), 0x3a3040]], // a squeegee on a pole
  [77, [at(box(0.13, 0.95, 0.03), 0, 0.1, 0), W, 2], ...[-0.24, 0.44].map((y) => [at(cyl(0.03, 0.03, 0.17, 7), 0, y, 0.035, 0, 0, Math.PI / 2), 0xf4efe4])], // a skateboard, held on end
];

// ------------------------------------------------------------------ pets: 1 dog, 2 cat; origin at the ground between the feet
const PM = 0xf4e8d4;
export const petBody = () => [[1, [at(cap(0.13, 0.3, 10), 0, 0.34, 0, Math.PI / 2), W, 1], [at(sph(0.12, 0.95, 0.9, 1.3), 0, 0.3, 0.1), PM], [at(tor(0.105, 0.018, 12), 0, 0.42, 0.19, 0.55), W, 2], [at(cyl(0.022, 0.022, 0.012, 7), 0, 0.33, 0.265, 0.6), 0xffd23f]], [2, [at(cap(0.09, 0.22, 9), 0, 0.23, 0, Math.PI / 2), W, 1], [at(sph(0.08, 0.95, 0.9, 1.2, 8, 6), 0, 0.215, 0.07), PM]]];
export const petHead = () => [ // origin: the neck
  [1, [at(sph(0.14, 1, 0.95, 1), 0, 0.09, 0.05), W, 1], [at(sph(0.07, 1, 0.8, 1.35, 9, 6), 0, 0.06, 0.19), PM], [at(sph(0.028, 1.25, 0.9, 0.8, 6, 5), 0, 0.09, 0.285), INK], ...two((s) => [[at(sph(0.055, 0.6, 1.6, 1, 7, 6), 0.13 * s, 0.09, 0.02, 0, 0, 0.25 * s), 0xa89080, 1], [at(sph(0.02, 1, 1.2, 0.6, 6, 5), 0.055 * s, 0.125, 0.17), INK]])],
  [2, [at(sph(0.105, 1.08, 0.95, 0.95), 0, 0.07, 0.03), W, 1], [at(sph(0.045, 1.2, 0.8, 1, 8, 5), 0, 0.045, 0.115), PM], [at(sph(0.013, 1.3, 0.9, 0.8, 5, 4), 0, 0.066, 0.158), PINK], ...two((s) => [[at(cone(0.042, 0.09, 5), 0.065 * s, 0.17, 0.02, 0, 0, -0.2 * s), W, 1], [at(sph(0.017, 0.9, 1.25, 0.6, 6, 5), 0.044 * s, 0.092, 0.12), 0x9adf6a], [at(sph(0.009, 0.6, 1.6, 0.6, 5, 4), 0.044 * s, 0.092, 0.13), INK]])],
  [3, [at(sph(0.05, 0.7, 0.35, 1.3, 7, 5), 0, 0.005, 0.22, 0.4), 0xf08a9a]], // tongue out
];
export const petLeg = () => [[1, [at(cap(0.04, 0.16, 6), 0, -0.13, 0), W, 1], [at(sph(0.046, 1, 0.7, 1.3, 7, 5), 0, -0.235, 0.015), PM]], [2, [at(cap(0.026, 0.1, 6), 0, -0.085, 0), W, 1], [at(sph(0.031, 1, 0.7, 1.25, 6, 4), 0, -0.15, 0.01), PM]]];
export const petTail = () => [[1, [at(cap(0.03, 0.18, 6), 0, 0.09, 0), W, 1], [at(sph(0.034, 1, 1.3, 1, 6, 5), 0, 0.2, 0), PM]], [2, [at(cap(0.019, 0.15, 6), 0, 0.075, 0), W, 1], [at(cap(0.018, 0.13, 6), 0, 0.2, 0.035, 0.6), W, 1]]];
