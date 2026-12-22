// Geometry kit shared by every generator. Soft, sculpted primitives + merging utilities.
import * as THREE from 'three';
import { surfaceUV } from '../render/surfaces.js';

const gcache = new Map();
/** Cache geometry by key so repeated parts share GPU buffers. */
export function cached(key, make) { let g = gcache.get(key); if (!g) { g = make(); gcache.set(key, g); } return g; }

/** Rounded box with analytic normals (seamless soft edges). With no seg given, the corner detail follows the corner
 *  radius: a few-millimetre round (book spines, clock ticks, rug stripes) can't show a curve from the game camera, so
 *  it gets 1 step instead of 3, which is 108 triangles instead of 588. Phones draw the difference. */
export function roundedBox(w, h, d, r = 0.1, seg) {
  if (seg === undefined) seg = r < 0.02 ? 1 : r < 0.06 ? 2 : 3;
  if (segK < 0.75) seg = 1; else if (segK < 1 && seg > 2) seg = 2;
  return cached(`rb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)},${seg}`, () => {
    r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
    const g = new THREE.BoxGeometry(w, h, d, seg * 2 + 1, seg * 2 + 1, seg * 2 + 1);
    const p = g.attributes.position, n = g.attributes.normal;
    const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
    const v = new THREE.Vector3(), c = new THREE.Vector3();
    // Re-space grid vertices so rounded corners get most of the vertices.
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const remap = (x, half, inner) => { const s = Math.sign(x), a = Math.abs(x) / half; return s * (a < 0.34 ? a / 0.34 * inner * 0.999 : inner + (a - 0.34) / 0.66 * (half - inner)); };
      v.set(remap(v.x, w / 2, ix), remap(v.y, h / 2, iy), remap(v.z, d / 2, iz));
      c.set(THREE.MathUtils.clamp(v.x, -ix, ix), THREE.MathUtils.clamp(v.y, -iy, iy), THREE.MathUtils.clamp(v.z, -iz, iz));
      const dir = v.clone().sub(c);
      if (dir.lengthSq() < 1e-10) dir.fromBufferAttribute(n, i); dir.normalize();
      v.copy(c).addScaledVector(dir, r);
      p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, dir.x, dir.y, dir.z);
    }
    return g;
  });
}
/** Segment counts are scaled while lowPoly() runs, for copies only ever seen from far off. */
let segK = 1;
/** True while building a lighter copy, for shapes that pick their own step counts. */
export const lowSeg = () => segK < 0.75;
const lp = (n, min) => (segK === 1 ? n : Math.max(min, Math.round(n * segK)));
/** Build with fewer segments: the far copy of a tree or bush, 80 m and more away, where a phone can't show a
 *  curve finer than a few steps. Geometry made inside is cached under its own segment counts. */
export function lowPoly(fn, k = 0.5) { const was = segK; segK = k; try { return fn(); } finally { segK = was; } }
export const sphere = (r = 1, ws = 20, hs = 14) => { ws = lp(ws, 6); hs = lp(hs, 4); return cached(`sp${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)); };
export const capsule = (r, len, cs = 6, rs = 14) => { cs = lp(cs, 1); rs = lp(rs, 5); return cached(`cap${r.toFixed(3)},${len.toFixed(3)},${cs},${rs}`, () => new THREE.CapsuleGeometry(r, len, cs, rs)); };
export const cyl = (rt, rb, h, s = 18, open = false) => { s = lp(s, 5); return cached(`cy${rt},${rb},${h},${s},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, s, 1, open)); };
export const torus = (r, t, rs = 10, ts = 24, arc = Math.PI * 2) => { rs = lp(rs, 3); ts = lp(ts, 6); return cached(`to${r},${t},${rs},${ts},${arc.toFixed(3)}`, () => new THREE.TorusGeometry(r, t, rs, ts, arc)); };
export const cone = (r, h, s = 16) => { s = lp(s, 4); return cached(`co${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s)); };
/** Lathe from [[radius, y], ...]. */
export const lathe = (pts, seg = 24, key) => { seg = lp(seg, 5); return cached('la' + (key || JSON.stringify(pts)) + seg, () =>
  new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0001), y)), seg)); };
/** Partial sphere (domes, hair caps). */
export const dome = (r, phiStart = 0, phiLen = Math.PI * 2, thStart = 0, thLen = Math.PI / 2, ws = 24, hs = 12) => {
  ws = lp(ws, 6); hs = lp(hs, 3);
  return cached(`do${r},${phiStart.toFixed(2)},${phiLen.toFixed(2)},${thStart.toFixed(2)},${thLen.toFixed(2)},${ws},${hs}`, () =>
    new THREE.SphereGeometry(r, ws, hs, phiStart, phiLen, thStart, thLen)); };

/** Rounded rectangle shape for extrusions (vehicle bodies, panels, signs). */
export function roundRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** Extrude a smooth 2D profile (side silhouette) along Z with soft bevels. */
export function profileSolid(points, depth, bevel = 0.12, key) {
  return cached('ps' + (key || JSON.stringify(points)) + depth + bevel, () => {
    const shape = new THREE.Shape();
    const v = points.map(([x, y]) => new THREE.Vector2(x, y));
    shape.moveTo(v[0].x, v[0].y);
    shape.splineThru(v.slice(1).concat([v[0]]));
    const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: 4, curveSegments: 28 });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    g.computeVertexNormals();
    return g;
  });
}
export function arch(w, h, depth, key) {
  return cached('ar' + w + h + depth + (key || ''), () => {
    const s = new THREE.Shape(); const r = w / 2;
    s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.lineTo(-r, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 16 });
    g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
  });
}

/** Convenience: add a mesh to parent. opts: p:[x,y,z], r:[x,y,z], s: number|[x,y,z], name, shadow */
export function part(parent, geo, mat, o = {}) {
  const m = new THREE.Mesh(surfaceUV(geo, mat, Array.isArray(o.s) ? o.s : undefined), mat);
  if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
  if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s !== undefined) Array.isArray(o.s) ? m.scale.set(o.s[0], o.s[1], o.s[2]) : m.scale.setScalar(o.s);
  if (o.name) m.name = o.name;
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  parent.add(m);
  return m;
}
export function group(parent, o = {}) {
  const g = new THREE.Group();
  if (o.p) g.position.set(o.p[0], o.p[1], o.p[2]);
  if (o.r) g.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s !== undefined) Array.isArray(o.s) ? g.scale.set(o.s[0], o.s[1], o.s[2]) : g.scale.setScalar(o.s);
  if (o.name) g.name = o.name;
  if (parent) parent.add(g);
  return g;
}

// ---- Merging ----------------------------------------------------------------------------
function prepGeo(g) {
  const out = g.clone(); // indices kept: shared corners are shaded once instead of once per triangle
  for (const k of Object.keys(out.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') out.deleteAttribute(k);
  if (!out.attributes.uv) out.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2));
  if (!out.attributes.normal) out.computeVertexNormals();
  return out;
}
/** Merge position/normal/uv geometries into one. Indexed input stays indexed (a non-indexed piece gets a plain
 *  0,1,2... index), because a phone's GPU shades each shared corner once. Unrolled, a sphere shades every corner
 *  about five times over, and the merged town and trees carry that on every frame. */
export function mergeGeometries(list) {
  let n = 0, ni = 0; const indexed = list.some((g) => g.index);
  for (const g of list) { n += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const idx = indexed ? (n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)) : null;
  let o = 0, io = 0;
  for (const g of list) {
    const c = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
    if (idx) { if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + o; io += a.length; } else { for (let i = 0; i < c; i++) idx[io + i] = i + o; io += c; } }
    o += c;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (idx) m.setIndex(new THREE.BufferAttribute(idx, 1));
  m.computeBoundingSphere(); m.userData.suv = list.every((g) => g.userData.suv); // surface coordinates survive being merged again
  return m;
}
/**
 * Bake every static mesh under `root` into one mesh per material (relative to `root`).
 * Meshes flagged userData.keep (animated, interactive) are left alone.
 */
export function bakeStatic(root, { shadows = true } = {}) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const byMat = new Map(); const remove = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return;
    let p = o.parent, skip = false; while (p && p !== root) { if (p.userData.keep) skip = true; p = p.parent; }
    if (skip) return;
    const g = prepGeo(surfaceUV(o.geometry, o.material)); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid + (o.castShadow ? 'c' : 'n');
    if (!byMat.has(key)) byMat.set(key, { mat: o.material, cast: o.castShadow, geos: [] });
    byMat.get(key).geos.push(g); remove.push(o);
  });
  for (const o of remove) o.parent.remove(o);
  for (const { mat, cast, geos } of byMat.values()) {
    const m = new THREE.Mesh(mergeGeometries(geos), mat);
    m.castShadow = shadows && cast; m.receiveShadow = true; m.matrixAutoUpdate = false;
    root.add(m);
    for (const g of geos) g.dispose();
  }
  // prune empty groups
  const empties = []; root.traverse((o) => { if (o !== root && !o.isMesh && o.children.length === 0 && !o.userData.keep) empties.push(o); });
  for (const e of empties) e.parent && e.parent.remove(e);
  return root;
}

/** Merge the meshes that move together: everything of one material directly on the same joint becomes one mesh. The joints stay
 *  free to animate, so a creature can carry far more detail for fewer draw calls. `root` must not be
 *  animated yet. Groups marked userData.fold are only there to place things, and fold into their parent. */
export function bakeJoints(root) {
  root.updateMatrixWorld(true);
  const joints = [root]; root.traverse((o) => { if (o !== root && !o.isMesh) if (!o.userData.fold) joints.push(o); });
  for (const j of joints) {
    const by = new Map(), all = [], inv = new THREE.Matrix4().copy(j.matrixWorld).invert();
    const walk = (o) => { for (const c of o.children) if (c.isMesh && !c.isInstancedMesh) { all.push(c); const k = c.material.uuid + (c.castShadow ? 'c' : 'n'); if (!by.has(k)) by.set(k, []); by.get(k).push(c); walk(c); } else if (c.userData.fold) walk(c); };
    walk(j); if (all.length < 2) continue;
    const made = [];
    for (const list of by.values()) {
      const geos = list.map((m) => { const g = prepGeo(surfaceUV(m.geometry, m.material)); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); return g; });
      const m = new THREE.Mesh(geos.length > 1 ? mergeGeometries(geos) : geos[0], list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; made.push(m);
    }
    for (const m of all) m.parent && m.parent.remove(m);
    for (const c of [...j.children]) if (c.userData.fold) j.remove(c);
    j.add(...made);
  }
  return root;
}
