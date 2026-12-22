// Building generator: rounded sculpted architecture with enamel roofs, brass fittings and glowing windows.
// createBuilding(cfg) → { root, door:{x,z}, work:{x,z}, size:[w,d], height }
import * as THREE from 'three';
import { M, glowM, col, nightGlow } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, cone, dome, arch, lathe , lowSeg } from './geo.js';
import { SHOPS, dressShop } from './shopfront.js';
import { layUV } from '../render/surfaces.js';
import { rng, pick } from '../core/util.js';

const winCache = new Map();
/** Window glass: tinted by day, warm lamplight at night. */
export const windowLights = new Map(); // building id → { m }: each building in town has its own lamps (sim/homelife.js)
function windowM(tint0 = '#86B6B4', id) {
  const tint = id ? tint0 + '|' + id : tint0;
  if (!winCache.has(tint)) {
    const m = new THREE.MeshStandardMaterial({ color: tint0, emissive: '#FFC979', emissiveIntensity: 0.05, roughness: 0.12, metalness: 0.2, envMapIntensity: 1.6 });
    nightGlow.add(m); winCache.set(tint, m); if (id) windowLights.set(id, { m });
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
  const H = c.floors * c.floorH, shop = c.shop && SHOPS[c.shop]; let solid = [];
  const W = c.w, D = c.d;
  // foundation
  part(root, roundedBox(W + 0.6, 0.6, D + 0.6, 0.22), M('stone', 'stone'), { p: [0, 0.1, 0] });
  // walls
  part(root, roundedBox(W, H, D, Math.min(0.6, W * 0.08)), M('plaster', wallC), { p: [0, 0.4 + H / 2, 0] });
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
    // courses of tiles run down each slope; the flat ends and the underside stay plain
    const run = []; for (let i = 0, px = 0, py = rh, L = 0; i <= 40; i++) { const t = 1 - i / 40, x = hw * (1 - t), y = 2 * t * (1 - t) * rh * 0.62 + t * t * rh; L += Math.hypot(x - px, y - py); px = x; py = y; run.push([x, L]); }
    const down = (x) => { const a = Math.min(39.999, Math.abs(x) / hw * 40), i = Math.floor(a); return i >= 40 ? run[40][1] : run[i][1] + (run[i + 1][1] - run[i][1]) * (a - i); };
    layUV(g, (x, y, z, nx, ny, nz) => (Math.abs(nz) > 0.9 || ny < 0 ? [-99, -99] : [z, down(x) + (x < 0 ? 40 : 0)]));
    part(root, g, roofM, { p: [0, top + 0.05, 0] });
    // gable ends: the wall carries on up inside the roof's edge, with a tie beam and a king post
    for (const sd of [1, -1]) {
      const e = new THREE.Shape(), k = 0.86; e.moveTo(-hw * k, 0.1); e.quadraticCurveTo(-hw * 0.55 * k, rh * 0.62 * k + 0.04, 0, rh * k); e.quadraticCurveTo(hw * 0.55 * k, rh * 0.62 * k + 0.04, hw * k, 0.1); e.lineTo(-hw * k, 0.1);
      const eg = new THREE.ExtrudeGeometry(e, { depth: 0.08, bevelEnabled: false, curveSegments: 14 }); eg.computeVertexNormals();
      const end = group(root, { p: [0, top + 0.05, sd * (D / 2 + 0.46)], r: [0, sd > 0 ? 0 : Math.PI, 0] });
      part(end, eg, M('plaster', wallC), { cast: false });
      part(end, roundedBox(hw * 2 * k - 0.1, 0.16, 0.14, 0.04), M('enamel', trimC), { p: [0, 0.18, 0.06], cast: false });
      { const at = 0.42 * hw, tq = 1 - at / (hw * k), py = (2 * tq * (1 - tq) * 0.62 + tq * tq) * rh * k * 1.0 - 0.02; for (const q of [-1, 1]) part(end, roundedBox(0.12, py - 0.2, 0.1, 0.03), M('enamel', trimC), { p: [q * at, 0.2 + (py - 0.2) / 2, 0.07], cast: false }); }
      part(end, cyl(0.42, 0.42, 0.1, 24), windowM(c.glass, c.lit), { p: [0, rh * 0.44, 0.08], r: [Math.PI / 2, 0, 0], cast: false }); part(end, torus(0.42, 0.07, 8, 24), M('brass'), { p: [0, rh * 0.44, 0.13], cast: false });
      part(end, roundedBox(0.84, 0.045, 0.04, 0.01), M('brass'), { p: [0, rh * 0.44, 0.14], cast: false }); part(end, roundedBox(0.045, 0.84, 0.04, 0.01), M('brass'), { p: [0, rh * 0.44, 0.14], cast: false });
    }
    part(root, cyl(0.16, 0.16, D + 1.0, 14), M('brass'), { p: [0, top + rh + 0.12, 0], r: [Math.PI / 2, 0, 0] });
  } else if (c.roof === 'dome') {
    part(root, roundedBox(W + 0.3, 0.35, D + 0.3, 0.15), M('enamel', trimC), { p: [0, top + 0.1, 0] });
    const DR = Math.min(W, D) * 0.45, dg = layUV(dome(1, 0, Math.PI * 2, 0, Math.PI / 2, 40, 14).clone(), (x, y, z) => { const th = Math.acos(Math.min(1, Math.max(0, y))); return [(Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * Math.round(Math.PI * 2 * DR / 0.46) * 0.46, th * DR]; });
    part(root, dg, roofM, { p: [0, top + 0.25, 0], s: [Math.min(W, D) * 0.45, Math.min(W, D) * 0.4, Math.min(W, D) * 0.45] });
    part(root, cyl(0.12, 0.2, 0.8, 12), M('brass'), { p: [0, top + 0.25 + Math.min(W, D) * 0.4 + 0.3, 0] });
    part(root, sphere(0.25, 14, 10), M('brass'), { p: [0, top + 0.25 + Math.min(W, D) * 0.4 + 0.8, 0] });
  } else if (c.roof === 'barrel') {
    // a vault that springs from the wall tops, with a gabled end at each side (it used to be a whole barrel, whose lower
    // half hung down over the end walls)
    const rz = D / 2 + 0.45, ry = Math.min(D / 2 + 0.4, 3) * 0.62, len = W + 0.8, NS = lowSeg() ? 12 : 22;
    const pos = [], nor = [], uv = [], idx = []; let L = 0, py = ry, pz = 0; const half = [];
    for (let i = 0; i <= NS; i++) { const a = i / NS * Math.PI / 2, y = Math.cos(a) * ry, z = Math.sin(a) * rz; L += Math.hypot(y - py, z - pz); py = y; pz = z; half.push([y, z, L]); }
    for (const sd of [1, -1]) { const o = pos.length / 3; half.forEach(([y, z, l], i) => { const ny = y / (ry * ry), nz = z / (rz * rz), m = Math.hypot(ny, nz); for (const sx of [-1, 1]) { pos.push(sx * len / 2, y, sd * z); nor.push(0, ny / m, sd * nz / m); uv.push(sx * len / 2, l + (sd < 0 ? 40 : 0)); } if (i) { const b = o + i * 2, t = b - 2; sd > 0 ? idx.push(t, b, t + 1, t + 1, b, b + 1) : idx.push(t, t + 1, b, t + 1, b + 1, b); } }); }
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); vg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); vg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); vg.setIndex(idx); vg.userData.suv = true;
    part(root, vg, roofM, { p: [0, top + 0.06, 0] });
    part(root, roundedBox(len, 0.2, rz * 2 + 0.1, 0.08), M('enamel', trimC), { p: [0, top + 0.02, 0] }); // eaves
    part(root, cyl(0.12, 0.12, len + 0.2, 12), M('brass'), { p: [0, top + ry + 0.1, 0], r: [0, 0, Math.PI / 2] });
    for (const sd of [1, -1]) {
      const e = new THREE.Shape(); e.absellipse(0, 0, rz * 0.9, ry * 0.9, 0, Math.PI, false, 0); e.lineTo(rz * 0.9, 0);
      const outer = new THREE.Shape(); outer.absellipse(0, 0, rz, ry, 0, Math.PI, false, 0); outer.lineTo(rz, 0);
      const mk = (sh, d) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 26 }); g.computeVertexNormals(); return g; };
      const end = group(root, { p: [sd * (len / 2 - 0.1), top + 0.06, 0], r: [0, sd * Math.PI / 2, 0] });
      part(end, mk(outer, 0.12), roofM); part(end, mk(e, 0.06), M('plaster', wallC), { p: [0, 0, 0.12], cast: false });
      const rw = Math.min(0.5, ry * 0.3), wy = ry * 0.42; part(end, cyl(rw, rw, 0.1, 24), windowM(c.glass, c.lit), { p: [0, wy, 0.19], r: [Math.PI / 2, 0, 0], cast: false }); part(end, torus(rw, 0.07, 8, 24), M('brass'), { p: [0, wy, 0.24], cast: false });
      // a fan of glazing bars from the window to the arch, each cut to meet it
      for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, dx = Math.cos(a), dy = Math.sin(a), A = rz * 0.9, B = ry * 0.9, qa = dx * dx / A / A + dy * dy / B / B, qb = 2 * wy * dy / B / B, qc = wy * wy / B / B - 1, far = (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa), r0 = rw + 0.06, l = far - r0; if (l > 0.12) part(end, roundedBox(l, 0.09, 0.06, 0.02), M('enamel', trimC), { p: [dx * (r0 + l / 2), wy + dy * (r0 + l / 2), 0.2], r: [0, 0, a], cast: false }); }
    }
  } else if (c.roof === 'cone') {
    const CR = Math.max(W, D) * 0.68, CH = Math.max(W, D) * 0.75, CL = Math.hypot(CR, CH);
    part(root, layUV(cone(CR, CH, 32).clone(), (x, y, z, nx, ny) => { if (ny < -0.9) return [-99, -99]; const k = (CH / 2 - y) / CH; return [(Math.atan2(z, x) + Math.PI) * CR * 0.6, k * CL]; }), roofM, { p: [0, top + Math.max(W, D) * 0.37, 0] });
    part(root, sphere(0.22), M('brass'), { p: [0, top + Math.max(W, D) * 0.76, 0] });
  } else { // flat with parapet
    part(root, roundedBox(W + 0.3, 0.6, D + 0.3, 0.2), M('roof', roofC), { p: [0, top + 0.2, 0] });
  }
  // windows
  const winM = windowM(c.glass, c.lit), frameM = M(worn > 0.5 ? 'ceramic' : 'brass', worn > 0.5 ? 'bone' : undefined);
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
      if (f || !shop) placeWin(x, y, D / 2 + 0.03, 0, c.window); // (shops have display windows instead)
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
    const lg = group(root, { p: [s * (shop ? 1.03 : 1.35), shop ? 2.95 : 2.6, dz + 0.25] });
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
    if (!shop) for (let i = 0; i < 3; i++) part(root, sphere(0.14, 10, 8), M('ceramic', ['coral', 'butter', 'moss', 'sky'][Math.floor(r() * 4)]), { p: [W * 0.25 - 0.2 + i * 0.6, 1.42, dz + 1.7] });
  }
  if (c.sign) {
    const sg = group(root, { p: [W / 2 - 0.2, 0.4 + c.floorH * 0.95, dz + 0.5] });
    part(sg, cyl(0.04, 0.04, 1.0, 8), M('brass'), { p: [0.4, 0.25, 0], r: [0, 0, Math.PI / 2] });
    part(sg, cyl(0.55, 0.55, 0.12, 28), M('enamel', c.sign), { p: [0.9, -0.3, 0], r: [Math.PI / 2, 0, 0] });
    part(sg, torus(0.55, 0.06, 8, 28), M('brass'), { p: [0.9, -0.3, 0] });
    if (c.emblem) { const e = emblem(sg, c.emblem, 'cream'); e.position.set(0.9, -0.3, 0.1); const e2 = emblem(sg, c.emblem, 'cream'); e2.position.set(0.9, -0.3, -0.1); e2.rotation.y = Math.PI; }
  }
  if (c.chimney) { part(root, roundedBox(0.8, 2.2, 0.8, 0.15), M('ceramic', 'clay'), { p: [W * 0.28, top + 1.2, -D * 0.2] }); part(root, roundedBox(1.0, 0.25, 1.0, 0.08), M('darkMetal'), { p: [W * 0.28, top + 2.3, -D * 0.2] }); }
  if (shop) solid = dressShop(root, c.shop, c, dz, windowM(c.glass, c.lit));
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
  return { root, door: { x: 0, z: dz + 1.3 }, work: { x: W * 0.25 + 0.5, z: dz + 2.5 }, size: [W, D], height: top, cfg: c, solid };
}
