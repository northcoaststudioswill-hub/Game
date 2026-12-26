// Things to fly close to (Moss). Every one is a mesh, and the mesh itself is what near() measures.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
export const WHAT = ['ground', 'hedge', 'poplar', 'tree', 'house', 'tower', 'bridge', 'hay', 'mill', 'fence', 'pole', 'wall', 'castle', 'viaduct', 'train', 'light', 'sail'];
const C = { hedge: 0x4c5a26, leaf: 0x5d6e2c, poplar: 0x3f5324, trunk: 0x5a4631, wall: 0xd8c9a4, white: 0xece4d0, roof: 0x9c4a2c, slate: 0x4d5560, stone: 0xa99b80, cliff: 0x9d8a6e, dark: 0x3a322a, hay: 0xcda54a, wood: 0x7a5a38, red: 0xb03a28, iron: 0x3c4246, cloth: 0xe6dcc4 }, col = new THREE.Color();
export const LITE = { on: false };                              // phones: fewer faces per hedge and tree. near() measures what is there, so the number stays honest
const cache = new Map(), unit = (k, f) => { let g = cache.get(k); if (!g) { g = f(); if (g.index) g = g.toNonIndexed(); cache.set(k, g); } return g; };
export function builder() {
  const P = [], N = [], K = [], W = []; const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(), o = new THREE.Vector3(); let what = 1, M = null;
  const B = {
    get n() { return P.length / 3; }, fresh() { const b = builder(); b.THREE = THREE; return b; }, THREE, cone6: () => unit('cone6', () => new THREE.ConeGeometry(1, 1, 6)), set what(w) { what = WHAT.indexOf(w); }, frame(x, y, z, yaw) { M = x === undefined ? null : new THREE.Matrix4().makeRotationY(yaw || 0).setPosition(x, y, z); },
    add(geo, color, x = 0, y = 0, z = 0, yaw = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal; m.compose(o.set(x, y, z), q.setFromEuler(e.set(rx, yaw, rz, 'YXZ')), s1.set(sx, sy, sz)); if (M) m.premultiply(M); nm.getNormalMatrix(m); col.set(C[color] ?? color); const r = col.r, gg = col.g, b = col.b; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); K.push(r, gg, b); W.push(what); } },
    box(x, y, z, w, h, d, c, yaw = 0, rx = 0, rz = 0) { B.add(unit('box', () => new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0)), c, x, y, z, yaw, rx, rz, w, h, d); }, cyl(x, y, z, r0, r1, h, c, n = 8) { const t = Math.round(r1 / r0 * 10) / 10; B.add(unit('cyl' + n + t, () => new THREE.CylinderGeometry(t, 1, 1, n).translate(0, .5, 0)), c, x, y, z, 0, 0, 0, r0, h, r0); },
    // a saddle roof over w (x) by d (z)
    roof(x, y, z, w, d, h, c, yaw = 0) { const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]); B.add(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), c, x, y, z, yaw); },
    blob(x, y, z, rx, ry, rz, c, det = 1, seed = 0) { if (LITE.on) det = 0; const v = Math.abs(Math.round(seed * 7)) % 6; B.add(unit('blob' + det + v, () => { const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), d = p.getZ(i), k = 1 + .13 * Math.sin(a * 5 + v) * Math.cos(b * 4 + d * 6 + v); p.setXYZ(i, a * k, b * k, d * k); } g.computeVertexNormals(); return g; }), c, x, y, z, v, 0, 0, rx, ry, rz); },
    spindle(x, y, z, r, h, c, yaw) { B.add(unit('spin', () => new THREE.LatheGeometry([[0, 0], [.7, .08], [1, .32], [.72, .72], [0, 1]].map(a => new THREE.Vector2(...a)), 6)), c, x, y, z, yaw, 0, 0, r, h, r); },
    bake() { if (!P.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aWhat', new THREE.Uint8BufferAttribute(W, 1)); const bvh = new MeshBVH(g, { maxLeafTris: 6 }); g.computeBoundingSphere(); g.computeBoundingBox(); return { geo: g, bvh, box: g.boundingBox, what: g.attributes.aWhat }; },
  };
  return B;
}
// distance from p to only those triangles whose corners lie in [from, to): one named thing out of a big mesh. box: its extent (Hana)
const tp = new THREE.Vector3();
export function closestOwn(b, p, max, from, to, box, out, only = 0) {
  if (box.distanceToPoint(p) >= max) return false; const ix = b.geo.index; let best = max, at = -1;
  b.bvh.shapecast({ boundsTraverseOrder: x => x.distanceToPoint(p), intersectsBounds: (x, leaf, score) => score < best && x.intersectsBox(box), intersectsTriangle: (t, i) => { const v = ix.getX(i * 3); if (v < from || v >= to || only && b.what.getX(v) !== only) return false; t.closestPointToPoint(p, tp); const d = tp.distanceTo(p); if (d < best) { best = d; at = v; out.point.copy(tp); } return false; } });
  if (at < 0) return false; out.d = best; out.what = WHAT[b.what.getX(at)]; return true;
}
// distance from p to a baked thing, nearer than `max`. Exact, on its own triangles. d < 0: inside
const hit = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 }, A = new THREE.Vector3(), Bb = new THREE.Vector3(), Cc = new THREE.Vector3(), nn = new THREE.Vector3(), dd = new THREE.Vector3();
export function closest(b, p, max, out) {
  if (b.box.distanceToPoint(p) >= max) return false; const r = b.bvh.closestPointToPoint(p, hit, 0, max); if (!r || r.distance >= max) return false; const ix = b.geo.index, i = r.faceIndex * 3, q = b.geo.attributes.position, i0 = ix.getX(i); A.fromBufferAttribute(q, i0); Bb.fromBufferAttribute(q, ix.getX(i + 1)); Cc.fromBufferAttribute(q, ix.getX(i + 2)); nn.subVectors(Bb, A).cross(Cc.sub(A)).normalize(); dd.subVectors(p, r.point); const k = dd.dot(nn);
  out.d = k < -.98 * r.distance ? -r.distance : r.distance; out.point.copy(r.point); if (r.distance > 1e-4 && k >= 0) out.normal.copy(dd).divideScalar(r.distance); else out.normal.copy(nn); out.what = WHAT[b.what.getX(i0)]; return true;
}
