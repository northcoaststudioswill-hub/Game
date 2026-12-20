// Small shapes shared by Ahn-Meru's life: the Makers' kiln furniture (stilts, sherds set on them, the round clay
// boxes ware was fired in, witness cones), built once and instanced. Each is one geometry with its colours in
// its vertices, so a whole kind is one draw.

import * as THREE from 'three';
import { makeRng } from '../../core/math.js';

/** Paint a geometry one colour (as a vertex colour), lightly varied by `jit` per vertex. */
export function paint(g, color, jit = 0, seed = 1) {
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3), r = makeRng(seed);
  for (let i = 0; i < n; i++) { const k = 1 + (r() - 0.5) * jit; a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

/** Merge geometries (position, normal, color) into one, non-indexed. */
export function mergeGeos(geos) {
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    const m = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3);
    if (!g.attributes.normal) g.computeVertexNormals();
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.color) col.set(g.attributes.color.array, o * 3); else col.fill(1, o * 3, (o + m) * 3);
    o += m;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}

/** A kiln stilt: three arms of fired clay from a middle, each ending in a point below; standing on its points,
 *  its middle at y `lift`. Radius `r` to the points. */
export function stiltGeo(r = 0.09, color = '#d9c3a0', lift = 0.035, simple = false) {
  const gs = [];
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * Math.PI * 2;
    const arm = new THREE.BoxGeometry(r, 0.016, 0.02); arm.translate(r / 2, lift, 0); arm.rotateY(a); gs.push(paint(arm, color, 0.12, k + 3));
    const pt = new THREE.ConeGeometry(0.011, lift, 4, 1, simple); pt.rotateX(Math.PI); pt.translate(r - 0.006, lift / 2, 0); pt.rotateY(a); gs.push(paint(pt, color, 0.1, k + 9));
    if (simple) continue;   // (under a piece in a row: the points above are hidden)
    const up = new THREE.ConeGeometry(0.008, 0.018, 4, 1, true); up.translate(r - 0.006, lift + 0.016, 0); up.rotateY(a); gs.push(paint(up, color, 0.1, k + 13));
  }
  if (!simple) { const hub = new THREE.CylinderGeometry(0.02, 0.02, 0.022, 6); hub.translate(0, lift, 0); gs.push(paint(hub, color, 0.1, 21)); }
  return mergeGeos(gs);
}

/** A curved piece of a fired shell stood on its edge: part of a cylinder wall, ragged along the top. Its foot at
 *  y 0, its bow toward +z; `h` tall, `w` wide. Terracotta outside, the glaze inside. */
export function sherdGeo(h = 1, w = 0.55, seed = 7) {
  const R = 0.42, th = w / R, g = new THREE.CylinderGeometry(R, R, h, 7, 3, true, -th / 2, th);
  const p = g.attributes.position, r = makeRng(seed);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > h / 2 - 0.01) p.setY(i, y - r() * h * 0.28);          // the broken top
    p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.04));
  }
  g.translate(0, h / 2, -R * Math.cos(th / 2) + 0.02);
  g.computeVertexNormals();
  const n = p.count, col = new Float32Array(n * 3), out = new THREE.Color('#b36a45'), inn = new THREE.Color('#8fb5a6');
  for (let i = 0; i < n; i++) { const k = 0.85 + r() * 0.25; col[i * 3] = out.r * k; col[i * 3 + 1] = out.g * k; col[i * 3 + 2] = out.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // the glaze: the same wall again just inside, facing in
  const gi = g.clone(); gi.scale(0.97, 1, 0.97); const ci = gi.attributes.color;
  for (let i = 0; i < n; i++) { const k = 0.85 + r() * 0.2; ci.setXYZ(i, inn.r * k, inn.g * k, inn.b * k); }
  const ix = gi.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; }
  gi.computeVertexNormals();
  return mergeGeos([g, gi]);
}

/** A squared stone, foot at y 0. */
export function stoneGeo(sx = 0.3, sy = 0.5, sz = 0.24, color = '#9d8a72') {
  const g = new THREE.BoxGeometry(sx, sy, sz, 1, 2, 1); g.translate(0, sy / 2, 0);
  const p = g.attributes.position, r = makeRng(31);
  for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.08)); p.setZ(i, p.getZ(i) * (1 + (r() - 0.5) * 0.08)); }
  g.computeVertexNormals();
  return paint(g, color, 0.15, 5);
}

/** A saggar: the round clay box ware was fired in, a little open at the top; foot at y 0. */
export function saggarGeo(r = 0.29, h = 0.36) {
  const wall = new THREE.CylinderGeometry(r, r * 0.97, h, 10, 1, true); wall.translate(0, h / 2, 0);
  const base = new THREE.CircleGeometry(r * 0.97, 10); base.rotateX(-Math.PI / 2); base.translate(0, 0.02, 0);
  const rim = new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.045, 10, 1, true); rim.translate(0, h - 0.02, 0);
  return mergeGeos([paint(wall, '#a9764f', 0.18, 2), paint(base, '#6e4a33', 0.1, 3), paint(rim, '#c38e62', 0.1, 4)]);
}

/** A witness cone: a slender three-sided cone of clay, `h` tall from y 0, in two pieces (the body and the tip,
 *  the tip from y h * split), so it can bow at the waist. Returns { low, tip }. */
export function coneGeo(h = 0.2, split = 0.55) {
  const r = 0.024, hl = h * split, ht = h - hl, rm = r * (1 - split);
  const low = new THREE.CylinderGeometry(rm, r, hl, 3, 1); low.translate(0, hl / 2, 0);
  const tip = new THREE.CylinderGeometry(0.0015, rm, ht, 3, 1); tip.translate(0, ht / 2, 0);
  // the number stamped on its face: a darker band low down
  const lowC = paint(low, '#efe4cf', 0.06, 8), c = lowC.attributes.color, p = lowC.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < hl * 0.3) c.setXYZ(i, 0.78, 0.7, 0.6);
  return { low: lowC, tip: paint(tip, '#f3ead8', 0.05, 9), hl };
}
