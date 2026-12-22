// Sculpted vegetation + stone. Shapes are glazed and smooth, never faceted.
// Each generator returns a Group "prototype"; world scatter turns prototypes into InstancedMeshes.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { weldNormals } from '../render/surfaces.js';
import { part, group, sphere, cyl, cone, capsule, lathe, cached, torus, dome } from './geo.js';
import { rng, pick, TAU, noise2 } from '../core/util.js';

/** Smooth lumpy stone: displaced sphere with recomputed smooth normals. */
export function stoneGeo(seed, lump = 0.25) {
  return cached('stone' + seed + lump, () => {
    const g = new THREE.SphereGeometry(1, 22, 14); const p = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = noise2(v.x * 1.3 + seed, v.z * 1.3 + v.y, seed) * lump + noise2(v.x * 3 + v.y, v.z * 3, seed + 3) * lump * 0.3; v.multiplyScalar(1 + n); v.y = v.y < 0 ? v.y * 0.4 : v.y; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return weldNormals(g);
  });
}

export const TREE_KINDS = ['round', 'cone', 'palm', 'mushroom', 'blossom', 'willow'];
export function createTree(cfg = {}) {
  const c = Object.assign({ kind: 'round', seed: 1, leaf: null, trunk: 'clay', size: 1 }, cfg);
  const r = rng(c.seed);
  const root = new THREE.Group();
  const trunkM = M('wood', c.trunk);
  const leaf = c.leaf || pick(r, c.kind === 'cone' ? ['pine', 'fern'] : c.kind === 'blossom' ? ['blush', 'rose', 'butter'] : ['moss', 'fern', 'sage']);
  const leafM = M('vegetation', leaf);
  const s = c.size * (0.85 + r() * 0.35);
  if (c.kind === 'round' || c.kind === 'blossom') {
    const h = 2.6 * s;
    part(root, lathe([[0.32 * s, 0], [0.24 * s, 0.25], [0.2 * s, h * 0.6], [0.16 * s, h]], 12, 'trunk' + s.toFixed(2)), trunkM);
    const n = 3 + Math.floor(r() * 3);
    part(root, sphere(1.5 * s, 20, 14), leafM, { p: [0, h + 0.8 * s, 0], s: [1, 0.88, 1] });
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r(); part(root, sphere((0.8 + r() * 0.4) * s, 16, 12), leafM, { p: [Math.cos(a) * 1.1 * s, h + (0.3 + r() * 0.9) * s, Math.sin(a) * 1.1 * s] }); }
    if (c.kind === 'blossom') for (let i = 0; i < 6; i++) { const a = r() * TAU; part(root, sphere(0.14 * s, 8, 6), M('ceramic', 'white'), { p: [Math.cos(a) * 1.45 * s, h + (0.6 + r()) * s, Math.sin(a) * 1.45 * s] }); }
  } else if (c.kind === 'cone') {
    const h = 1.0 * s;
    part(root, cyl(0.18 * s, 0.26 * s, h * 1.6, 10), trunkM, { p: [0, h * 0.8, 0] });
    for (let i = 0; i < 4; i++) {
      const rr = (1.7 - i * 0.36) * s, y = h + i * 1.05 * s;
      part(root, lathe([[0.001, 0], [rr, 0.12 * s], [rr * 0.92, 0.36 * s], [rr * 0.35, 1.2 * s], [0.001, 1.38 * s]], 18, 'conelayer'), leafM, { p: [0, y, 0], s: [1, 1, 1] });
    }
  } else if (c.kind === 'palm') {
    const h = 4.2 * s, bend = (r() - 0.5) * 0.4;
    let prev = root;
    for (let i = 0; i < 6; i++) { const seg = group(prev, { p: [0, i ? h / 6 : 0, 0], r: [bend * 0.25, 0, bend * 0.15] }); part(seg, cyl(0.17 * s - i * 0.012, 0.21 * s - i * 0.012, h / 6 + 0.05, 10), trunkM, { p: [0, h / 12, 0] }); part(seg, torus(0.2 * s - i * 0.012, 0.035, 6, 12), M('wood', 'sand'), { p: [0, 0.02, 0], r: [Math.PI / 2, 0, 0] }); prev = seg; }
    const crown = group(prev, { p: [0, h / 6, 0] });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const f = group(crown, { r: [0, a, 0] }); part(f, capsule(0.28 * s, 1.6 * s, 4, 10), leafM, { p: [0, 0, 1.0 * s], r: [1.15 + r() * 0.3, 0, 0], s: [1, 1, 0.32] }); }
    part(crown, sphere(0.3 * s, 10, 8), M('ceramic', 'clay'));
  } else if (c.kind === 'mushroom') {
    const h = 2.2 * s;
    part(root, lathe([[0.4 * s, 0], [0.25 * s, 0.4], [0.22 * s, h]], 14, 'mush' + s.toFixed(2)), M('porcelain', 'cream'));
    part(root, dome(1.3 * s, 0, TAU, 0, Math.PI / 2, 22, 12), M('enamel', pick(r, ['terracotta', 'coral', 'lilac', 'mustard'])), { p: [0, h, 0], s: [1, 0.6, 1] });
    part(root, cyl(1.28 * s, 1.1 * s, 0.1, 22), M('porcelain', 'cream'), { p: [0, h, 0] });
    for (let i = 0; i < 5; i++) { const a = r() * TAU, d = r() * 0.9; part(root, sphere(0.13 * s, 8, 6), M('porcelain', 'white'), { p: [Math.cos(a) * d * s, h + Math.sqrt(1 - d * d) * 0.75 * s, Math.sin(a) * d * s], s: [1, 0.4, 1] }); }
  } else if (c.kind === 'willow') {
    const h = 2.8 * s;
    part(root, lathe([[0.4 * s, 0], [0.26 * s, 0.4], [0.22 * s, h]], 12, 'willow' + s.toFixed(2)), trunkM);
    part(root, sphere(1.6 * s, 18, 12), leafM, { p: [0, h + 0.5 * s, 0], s: [1, 0.7, 1] });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; part(root, capsule(0.32 * s, 1.6 * s, 4, 8), leafM, { p: [Math.cos(a) * 1.35 * s, h - 0.3 * s, Math.sin(a) * 1.35 * s], s: [1, 1, 0.55], r: [0, -a, 0] }); }
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.userData.radius = 0.45 * s;
  return root;
}

export function createShrub(cfg = {}) {
  const c = Object.assign({ seed: 1, leaf: null, flowers: null, size: 1 }, cfg);
  const r = rng(c.seed); const root = new THREE.Group();
  const leafM = M('vegetation', c.leaf || pick(r, ['moss', 'fern', 'sage']));
  const n = 3 + Math.floor(r() * 3), s = c.size;
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * 0.5 * s; part(root, sphere((0.45 + r() * 0.3) * s, 14, 10), leafM, { p: [Math.cos(a) * d, (0.35 + r() * 0.25) * s, Math.sin(a) * d] }); }
  if (c.flowers) for (let i = 0; i < 7; i++) { const a = r() * TAU, d = (0.35 + r() * 0.35) * s; part(root, sphere(0.09 * s, 8, 6), M('ceramic', c.flowers), { p: [Math.cos(a) * d, (0.55 + r() * 0.35) * s, Math.sin(a) * d] }); }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}
export function createFlowers(cfg = {}) {
  const c = Object.assign({ seed: 1, color: 'coral', count: 6 }, cfg);
  const r = rng(c.seed); const root = new THREE.Group();
  for (let i = 0; i < c.count; i++) {
    const x = (r() - 0.5) * 1.2, z = (r() - 0.5) * 1.2, h = 0.25 + r() * 0.3;
    part(root, cyl(0.015, 0.02, h, 5), M('vegetation', 'fern'), { p: [x, h / 2, z], cast: false });
    part(root, sphere(0.07, 8, 6), M('ceramic', c.color), { p: [x, h, z], s: [1, 0.6, 1], cast: false });
    part(root, sphere(0.03, 6, 4), M('ceramic', 'butter'), { p: [x, h + 0.035, z], cast: false });
  }
  return root;
}
export function createGrass(cfg = {}) {
  const c = Object.assign({ seed: 1, color: 'fern' }, cfg);
  const r = rng(c.seed); const root = new THREE.Group();
  for (let i = 0; i < 5; i++) part(root, cone(0.06, 0.45 + r() * 0.3, 5), M('vegetation', c.color), { p: [(r() - 0.5) * 0.3, 0.2, (r() - 0.5) * 0.3], r: [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5], cast: false });
  return root;
}
export function createRock(cfg = {}) {
  const c = Object.assign({ seed: 1, color: 'stone', size: 1, moss: true, kind: 'boulder' }, cfg);
  const r = rng(c.seed); const root = new THREE.Group();
  const sx = c.size * (0.8 + r() * 0.6), sy = c.size * (0.5 + r() * 0.5), sz = c.size * (0.8 + r() * 0.6);
  part(root, stoneGeo(c.seed % 7), M('stone', c.color), { p: [0, sy * 0.25, 0], s: [sx, sy, sz], r: [0, r() * TAU, 0] });
  if (c.moss) part(root, stoneGeo((c.seed + 3) % 7, 0.15), M('vegetation', 'moss'), { p: [0, sy * 0.55, 0], s: [sx * 0.75, sy * 0.4, sz * 0.75] });
  if (c.kind === 'cluster') for (let i = 0; i < 3; i++) part(root, stoneGeo((c.seed + i) % 7), M('stone', c.color), { p: [(r() - 0.5) * sx * 2, 0, (r() - 0.5) * sz * 2], s: sx * 0.45 });
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.userData.radius = Math.max(sx, sz) * 0.9;
  return root;
}
/** Glowing crystal cluster (glowstone veins, ancient energy). */
export function createCrystal(cfg = {}) {
  const c = Object.assign({ seed: 1, color: 'glow', size: 1 }, cfg);
  const r = rng(c.seed); const root = new THREE.Group();
  const m = glowM(c.color, 'crystal');
  for (let i = 0; i < 6; i++) {
    const h = (0.6 + r() * 1.2) * c.size;
    const g = part(root, cone(0.18 * c.size, h, 6), m, { p: [(r() - 0.5) * 0.8 * c.size, h / 2 - 0.1, (r() - 0.5) * 0.8 * c.size], r: [(r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7] });
    g.castShadow = false;
  }
  part(root, stoneGeo(2), M('stone', 'slate'), { s: [0.8 * c.size, 0.4 * c.size, 0.8 * c.size] });
  return root;
}
