// Building generator: rounded sculpted architecture with enamel roofs, brass fittings and glowing windows.
// createBuilding(cfg) → { root, door:{x,z}, work:{x,z}, size:[w,d], height }
import * as THREE from 'three';
import { M, glowM, col, nightGlow } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, cone, dome, arch, lathe } from './geo.js';
import { rng, pick } from '../core/util.js';

const winCache = new Map();
/** Window glass: tinted by day, warm lamplight at night. */
function windowM(tint = '#86B6B4') {
  if (!winCache.has(tint)) {
    const m = new THREE.MeshStandardMaterial({ color: tint, emissive: '#FFC979', emissiveIntensity: 0.05, roughness: 0.12, metalness: 0.2, envMapIntensity: 1.6 });
    nightGlow.add(m); winCache.set(tint, m);
  }
  return winCache.get(tint);
}
const fade = (c, k) => '#' + col(c).lerp(col('bone'), k).getHexString();

export const EMBLEMS = ['cup', 'gear', 'scroll', 'leaf', 'bread', 'bed', 'parcel', 'star', 'eye', 'house', 'wrench', 'fish'];
function emblem(parent, type, color) {
  const m = M('enamel', color);
  const g = group(parent);
  if (type === 'cup') { part(g, cyl(0.16, 0.12, 0.22, 16), m, { r: [Math.PI / 2, 0, 0] }); part(g, torus(0.07, 0.025, 6, 12), m, { p: [0.17, 0, 0] }); }
  else if (type === 'gear') { part(g, torus(0.14, 0.05, 8, 20), m); for (let i = 0; i < 8; i++) part(g, roundedBox(0.07, 0.08, 0.05, 0.02), m, { p: [Math.cos(i * 0.785) * 0.2, Math.sin(i * 0.785) * 0.2, 0], r: [0, 0, i * 0.785] }); }
  else if (type === 'scroll') { part(g, roundedBox(0.3, 0.22, 0.04, 0.02), m); part(g, cyl(0.04, 0.04, 0.36, 10), m, { p: [0, 0.12, 0], r: [0, 0, Math.PI / 2] }); }
  else if (type === 'leaf') part(g, sphere(0.18, 14, 10), m, { s: [0.6, 1, 0.25], r: [0, 0, 0.5] });
  else if (type === 'bread') part(g, sphere(0.2, 14, 10), m, { s: [1.2, 0.65, 0.4] });
  else if (type === 'bed') { part(g, roundedBox(0.36, 0.12, 0.05, 0.03), m); part(g, sphere(0.07, 8, 6), m, { p: [-0.13, 0.08, 0] }); }
  else if (type === 'parcel') { part(g, roundedBox(0.28, 0.24, 0.05, 0.03), m); part(g, roundedBox(0.04, 0.26, 0.06, 0.01), M('brass')); }
  else if (type === 'star') for (let i = 0; i < 5; i++) part(g, cone(0.06, 0.2, 8), m, { p: [Math.sin(i * 1.2566) * 0.09, Math.cos(i * 1.2566) * 0.09, 0], r: [0, 0, -i * 1.2566] });
  else if (type === 'eye') { part(g, sphere(0.2, 14, 10), m, { s: [1.2, 0.6, 0.3] }); part(g, sphere(0.08, 10, 8), M('ink'), { p: [0, 0, 0.05] }); }
  else if (type === 'house') { part(g, roundedBox(0.26, 0.2, 0.05, 0.02), m, { p: [0, -0.05, 0] }); part(g, cone(0.22, 0.16, 4), m, { p: [0, 0.12, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.25] }); }
  else if (type === 'wrench') { part(g, roundedBox(0.06, 0.34, 0.04, 0.02), m, { r: [0, 0, 0.6] }); part(g, torus(0.07, 0.03, 6, 12, 4.5), m, { p: [0.11, 0.14, 0], r: [0, 0, 0.3] }); }
  else if (type === 'fish') { part(g, sphere(0.16, 12, 8), m, { s: [1.3, 0.6, 0.3] }); part(g, cone(0.1, 0.14, 8), m, { p: [-0.24, 0, 0], r: [0, 0, Math.PI / 2] }); }
  return g;
}

export function createBuilding(cfg) {
  const c = Object.assign({
    w: 8, d: 7, floors: 1, floorH: 3.3, roof: 'gable', wall: 'ivory', trim: 'teal', roofColor: 'terracotta', door: 'midnight', glass: '#86B6B4',
    window: 'arch', awning: null, sign: null, emblem: null, chimney: false, porch: false, planters: true, lamps: true, condition: 1, seed: 1, counter: false, tower: false,
  }, cfg);
  const r = rng(c.seed);
  const worn = 1 - c.condition;
  const wallC = fade(c.wall, worn * 0.6), trimC = fade(c.trim, worn * 0.7), roofC = fade(c.roofColor, worn * 0.5);
  const root = new THREE.Group(); root.name = 'building';
  const H = c.floors * c.floorH;
  const W = c.w, D = c.d;
  // foundation
  part(root, roundedBox(W + 0.6, 0.6, D + 0.6, 0.22), M('stone', 'stone'), { p: [0, 0.1, 0] });
  // walls
  part(root, roundedBox(W, H, D, Math.min(0.6, W * 0.08)), M('porcelain', wallC), { p: [0, 0.4 + H / 2, 0] });
  // floor bands & cornice
  for (let f = 1; f <= c.floors; f++) part(root, roundedBox(W + 0.2, 0.22, D + 0.2, 0.1), M('enamel', trimC), { p: [0, 0.4 + f * c.floorH - (f === c.floors ? 0 : 0.05), 0] });
  part(root, roundedBox(W + 0.16, 0.5, D + 0.16, 0.2), M('ceramic', trimC), { p: [0, 0.55, 0] }); // skirting
  // roof
  const top = 0.4 + H;
  const roofM = M('roof', roofC);
  if (c.roof === 'gable') {
    const s = new THREE.Shape(); const hw = W / 2 + 0.55, rh = Math.min(W * 0.42, 3.4);
    s.moveTo(-hw, 0); s.quadraticCurveTo(-hw * 0.55, rh * 0.62, 0, rh); s.quadraticCurveTo(hw * 0.55, rh * 0.62, hw, 0); s.lineTo(-hw, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: D + 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3, curveSegments: 16 });
    g.translate(0, 0, -(D + 0.7) / 2); g.computeVertexNormals();
    part(root, g, roofM, { p: [0, top + 0.05, 0] });
    part(root, cyl(0.16, 0.16, D + 1.0, 14), M('brass'), { p: [0, top + rh + 0.12, 0], r: [Math.PI / 2, 0, 0] });
    // gable porthole
    part(root, cyl(0.42, 0.42, 0.15, 24), windowM(c.glass), { p: [0, top + rh * 0.4, D / 2 + 0.33], r: [Math.PI / 2, 0, 0] });
    part(root, torus(0.42, 0.07, 8, 24), M('brass'), { p: [0, top + rh * 0.4, D / 2 + 0.42] });
  } else if (c.roof === 'dome') {
    part(root, roundedBox(W + 0.3, 0.35, D + 0.3, 0.15), M('enamel', trimC), { p: [0, top + 0.1, 0] });
    part(root, dome(1, 0, Math.PI * 2, 0, Math.PI / 2, 32, 12), roofM, { p: [0, top + 0.25, 0], s: [Math.min(W, D) * 0.45, Math.min(W, D) * 0.4, Math.min(W, D) * 0.45] });
    part(root, cyl(0.12, 0.2, 0.8, 12), M('brass'), { p: [0, top + 0.25 + Math.min(W, D) * 0.4 + 0.3, 0] });
    part(root, sphere(0.25, 14, 10), M('brass'), { p: [0, top + 0.25 + Math.min(W, D) * 0.4 + 0.8, 0] });
  } else if (c.roof === 'barrel') {
    part(root, cyl(1, 1, 1, 32, false), roofM, { p: [0, top, 0], r: [0, 0, Math.PI / 2], s: [Math.min(D / 2 + 0.4, 3) * 0.55, W + 0.7, (D / 2 + 0.4)] });
  } else if (c.roof === 'cone') {
    part(root, cone(Math.max(W, D) * 0.68, Math.max(W, D) * 0.75, 28), roofM, { p: [0, top + Math.max(W, D) * 0.37, 0] });
    part(root, sphere(0.22), M('brass'), { p: [0, top + Math.max(W, D) * 0.76, 0] });
  } else { // flat with parapet
    part(root, roundedBox(W + 0.3, 0.6, D + 0.3, 0.2), M('roof', roofC), { p: [0, top + 0.2, 0] });
  }
  // windows
  const winM = windowM(c.glass), frameM = M(worn > 0.5 ? 'ceramic' : 'brass', worn > 0.5 ? 'bone' : undefined);
  const placeWin = (x, y, z, ry, kind) => {
    const g = group(root, { p: [x, y, z], r: [0, ry, 0] });
    if (kind === 'round') { part(g, cyl(0.5, 0.5, 0.12, 24), winM, { r: [Math.PI / 2, 0, 0] }); part(g, torus(0.5, 0.08, 8, 24), frameM, { p: [0, 0, 0.06] }); }
    else if (kind === 'arch') { part(g, arch(1.0, 1.6, 0.1), winM, { p: [0, -0.8, 0] }); part(g, arch(1.2, 1.75, 0.08), M('enamel', trimC), { p: [0, -0.85, -0.03] }); part(g, roundedBox(1.3, 0.12, 0.25, 0.05), M('enamel', trimC), { p: [0, -0.85, 0.08] }); }
    else { part(g, roundedBox(1.2, 1.3, 0.1, 0.08), winM); part(g, roundedBox(1.36, 1.46, 0.06, 0.1), frameM, { p: [0, 0, -0.03] }); part(g, roundedBox(0.06, 1.3, 0.14, 0.02), frameM); }
    if (worn > 0.6 && r() < 0.5) { part(g, roundedBox(1.4, 0.18, 0.06, 0.03), M('wood', 'clay'), { p: [0, 0.1, 0.1], r: [0, 0, 0.3] }); part(g, roundedBox(1.4, 0.18, 0.06, 0.03), M('wood', 'clay'), { p: [0, -0.3, 0.12], r: [0, 0, -0.25] }); }
    if (c.condition > 0.6 && r() < 0.35) { for (const s of [-1, 1]) part(g, roundedBox(0.4, 1.4, 0.06, 0.05), M('enamel', trimC), { p: [s * 0.85, 0, 0.05] }); }
  };
  for (let f = 0; f < c.floors; f++) {
    const y = 0.4 + f * c.floorH + c.floorH * 0.58;
    const nx = Math.max(1, Math.floor((W - 1.5) / 2.6));
    for (let i = 0; i < nx; i++) {
      const x = (i - (nx - 1) / 2) * (W - 1.2) / Math.max(1, nx);
      if (f === 0 && Math.abs(x) < 1.3) continue; // door
      placeWin(x, y, D / 2 + 0.03, 0, c.window);
      placeWin(x, y, -D / 2 - 0.03, Math.PI, c.window === 'arch' ? 'rect' : c.window);
    }
    const nz = Math.max(1, Math.floor((D - 1.5) / 2.8));
    for (let i = 0; i < nz; i++) { const z = (i - (nz - 1) / 2) * (D - 1.4) / Math.max(1, nz); placeWin(W / 2 + 0.03, y, z, Math.PI / 2, 'round'); placeWin(-W / 2 - 0.03, y, z, -Math.PI / 2, 'round'); }
  }
  // door
  const dz = D / 2;
  const dg = group(root, { p: [0, 0.4, dz + 0.02] });
  part(dg, arch(1.7, 2.75, 0.2), M('enamel', trimC), { p: [0, 0, -0.04] });
  part(dg, arch(1.35, 2.5, 0.16), M('wood', fade(c.door, worn * 0.5)), { p: [0, 0, 0.03] });
  part(dg, sphere(0.07, 10, 8), M('brass'), { p: [0.45, 1.15, 0.14] });
  part(dg, cyl(0.25, 0.25, 0.05, 20), winM, { p: [0, 1.9, 0.12], r: [Math.PI / 2, 0, 0] });
  part(root, roundedBox(2.4, 0.25, 1.2, 0.1), M('stone', 'stone'), { p: [0, 0.18, dz + 0.6] });
  if (c.lamps) for (const s of [-1, 1]) {
    const lg = group(root, { p: [s * 1.35, 2.6, dz + 0.25] });
    part(lg, roundedBox(0.12, 0.3, 0.2, 0.04), M('brass'), { p: [0, 0, -0.1] });
    part(lg, sphere(0.16, 12, 10), glowM('ember', 'lamp'), { p: [0, -0.05, 0.08] });
    part(lg, cyl(0.1, 0.18, 0.1, 12), M('brass'), { p: [0, 0.12, 0.08] });
  }
  // awning + counter (shops) – residents physically work here
  if (c.awning) {
    const ag = group(root, { p: [0, 0.4 + c.floorH * 0.92, dz + 0.9] });
    const n = Math.round(W * 1.2);
    for (let i = 0; i < n; i++) {
      part(ag, cyl(0.5, 0.5, W / n + 0.01, 12, false), M('enamel', i % 2 ? c.awning : 'cream'), { p: [(i - (n - 1) / 2) * W / n, 0, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 1.9] }).geometry;
    }
    ag.rotation.x = 0; ag.scale.set(1, 0.55, 1);
    for (const s of [-1, 1]) part(root, cyl(0.06, 0.06, c.floorH * 0.92, 10), M('brass'), { p: [s * (W / 2 - 0.2), 0.4 + c.floorH * 0.46, dz + 1.6] });
  }
  if (c.counter) {
    part(root, roundedBox(2.6, 1.0, 0.8, 0.15), M('wood', c.trim === 'midnight' ? 'clay' : 'cream'), { p: [W * 0.25 + 0.5, 0.75, dz + 1.7] });
    part(root, roundedBox(2.8, 0.1, 0.95, 0.04), M('enamel', trimC), { p: [W * 0.25 + 0.5, 1.28, dz + 1.7] });
    for (let i = 0; i < 3; i++) part(root, sphere(0.14, 10, 8), M('ceramic', ['coral', 'butter', 'moss', 'sky'][Math.floor(r() * 4)]), { p: [W * 0.25 - 0.2 + i * 0.6, 1.42, dz + 1.7] });
  }
  if (c.sign) {
    const sg = group(root, { p: [W / 2 - 0.2, 0.4 + c.floorH * 0.95, dz + 0.5] });
    part(sg, cyl(0.04, 0.04, 1.0, 8), M('brass'), { p: [0.4, 0.25, 0], r: [0, 0, Math.PI / 2] });
    part(sg, cyl(0.55, 0.55, 0.12, 28), M('enamel', c.sign), { p: [0.9, -0.3, 0], r: [Math.PI / 2, 0, 0] });
    part(sg, torus(0.55, 0.06, 8, 28), M('brass'), { p: [0.9, -0.3, 0] });
    if (c.emblem) { const e = emblem(sg, c.emblem, 'cream'); e.position.set(0.9, -0.3, 0.1); const e2 = emblem(sg, c.emblem, 'cream'); e2.position.set(0.9, -0.3, -0.1); e2.rotation.y = Math.PI; }
  }
  if (c.chimney) { part(root, roundedBox(0.8, 2.2, 0.8, 0.15), M('ceramic', 'clay'), { p: [W * 0.28, top + 1.2, -D * 0.2] }); part(root, roundedBox(1.0, 0.25, 1.0, 0.08), M('darkMetal'), { p: [W * 0.28, top + 2.3, -D * 0.2] }); }
  if (c.planters) for (const s of [-1, 1]) {
    const pg = group(root, { p: [s * (W / 2 - 0.7), 0.4, dz + 0.65] });
    part(pg, lathe([[0.001, 0], [0.4, 0], [0.48, 0.45], [0.42, 0.5], [0.001, 0.48]], 18, 'planter'), M('ceramic', trimC));
    if (worn < 0.5) for (let i = 0; i < 4; i++) part(pg, sphere(0.16, 10, 8), M('vegetation', i % 2 ? 'fern' : pick(r, ['coral', 'butter', 'lilac'])), { p: [(r() - 0.5) * 0.4, 0.6 + r() * 0.15, (r() - 0.5) * 0.3] });
  }
  if (c.porch) {
    part(root, roundedBox(W * 0.7, 0.3, 2.4, 0.1), M('wood', 'clay'), { p: [0, 0.3, dz + 1.3] });
    part(root, roundedBox(1.8, 0.22, 0.6, 0.06), M('stone', 'stone'), { p: [0, 0.11, dz + 2.8] }); // a low step up onto the porch
    for (const s of [-1, 1]) part(root, cyl(0.12, 0.14, 3.0, 12), M('enamel', trimC), { p: [s * W * 0.32, 1.9, dz + 2.3] });
    part(root, roundedBox(W * 0.75, 0.25, 2.8, 0.1), M('enamel', roofC), { p: [0, 3.45, dz + 1.3], r: [0.12, 0, 0] });
  }
  if (c.tower) {
    const tg = group(root, { p: [-W / 2 + 0.8, 0, -D / 2 + 0.8] });
    part(tg, cyl(1.2, 1.3, H + 3, 24), M('porcelain', wallC), { p: [0, 0.4 + (H + 3) / 2, 0] });
    part(tg, cone(1.6, 2.4, 24), roofM, { p: [0, 0.4 + H + 3 + 1.2, 0] });
    part(tg, torus(1.22, 0.1, 8, 24), M('brass'), { p: [0, 0.4 + H + 2.4, 0], r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; part(tg, cyl(0.35, 0.35, 0.1, 18), winM, { p: [Math.sin(a) * 1.22, 0.4 + H + 1.6, Math.cos(a) * 1.22], r: [Math.PI / 2, 0, a], }).lookAt(0, 0.4 + H + 1.6, 0); }
  }
  // worn details: cracks/patches
  if (worn > 0.5) for (let i = 0; i < 5; i++) part(root, roundedBox(0.5 + r() * 0.7, 0.3 + r() * 0.4, 0.05, 0.1), M('porcelain', 'bone'), { p: [(r() - 0.5) * (W - 1), 1 + r() * (H - 1.5), D / 2 + 0.02] });
  return { root, door: { x: 0, z: dz + 1.3 }, work: { x: W * 0.25 + 0.5, z: dz + 2.5 }, size: [W, D], height: top, cfg: c };
}
