// Collision world: one merged static BVH plus rigid movers with their own BVH. Owned by Juno.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { TUNE } from './metrics.js';
const V = () => new THREE.Vector3();
const ONE = new THREE.Vector3(1, 1, 1);

// Bake meshes (plain or instanced) into one BVH expressed relative to `inv` (null = world space). Every vertex remembers its mesh.
function bake(meshes, inv) {
  const parts = []; let nv = 0, ni = 0;
  for (const m of meshes) {
    if (!m?.geometry?.attributes?.position) continue; m.updateWorldMatrix(true, false);
    const g = m.geometry, nI = g.index ? g.index.count : g.attributes.position.count, start = g.drawRange?.start || 0, cnt = Math.min(nI - start, g.drawRange?.count ?? Infinity);
    for (let k = 0, n = m.isInstancedMesh ? m.count : 1; k < n; k++) {
      const M = new THREE.Matrix4(); if (m.isInstancedMesh) { m.getMatrixAt(k, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
      if (inv) M.premultiply(inv); parts.push({ m, g, M, start, cnt }); nv += g.attributes.position.count; ni += cnt;
    }
  }
  if (!ni) return null;
  const pos = new Float32Array(nv * 3), idx = new Uint32Array(ni), owner = new Uint16Array(nv), list = [], v = V(); let a = 0, b = 0;
  for (const { m, g, M, start, cnt } of parts) {
    let id = list.indexOf(m); if (id < 0) id = list.push(m) - 1; const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); pos[(a + i) * 3] = v.x; pos[(a + i) * 3 + 1] = v.y; pos[(a + i) * 3 + 2] = v.z; owner[a + i] = id; }
    for (let i = 0; i < cnt; i++) idx[b + i] = a + (g.index ? g.index.getX(start + i) : start + i);
    a += p.count; b += cnt;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  return { bvh: new MeshBVH(geo, { maxLeafTris: 8 }), index: geo.index, owner, list, geo };
}

export default function create(G) {
  let stat = null, early = null, last = 1 / 90; const movers = new Set();
  const ray = new THREE.Ray(), lray = new THREE.Ray(), seg = new THREE.Line3(), lseg = new THREE.Line3(), box = new THREE.Box3(), tp = V(), cp = V(), d = V(), down = new THREE.Vector3(0, -1, 0), o = V(), tmp = V(), n0 = V(), e1 = V(), e2 = V(), sp = V(), sq = new THREE.Quaternion();
  const meshOf = (set, tri) => set.list[set.owner[set.index.getX(tri * 3)]];

  function rayset(set, m, r, max, skip) {
    // walks past skipped meshes (one-way, camIgnore) instead of stopping at them
    let far = max, best = null, off = 0; const R = lray.copy(r); if (m) R.applyMatrix4(m.inv);
    for (let i = 0; i < 6; i++) {
      const h = set.bvh.raycastFirst(R, THREE.DoubleSide, 0, far - off); if (!h) return null;
      const mesh = meshOf(set, h.faceIndex);
      if (skip && skip(mesh)) { off += h.distance + .01; if (off >= far) return null; R.origin.addScaledVector(R.direction, h.distance + .01); continue; }
      const n = h.face.normal.clone(); if (n.dot(R.direction) > 0) n.negate(); const p = h.point.clone();
      if (m) { n.transformDirection(m.cur); p.applyMatrix4(m.cur); }
      best = { point: p, normal: n, distance: h.distance + off, mover: m, mesh }; break;
    }
    return best;
  }
  const rigid = (obj, M) => { obj.updateWorldMatrix(true, false); obj.matrixWorld.decompose(sp, sq, tmp); return M.compose(sp, sq, ONE); };
  const P = {
    movers,
    // the ground of the next place, baked while this one still stands (world.prepare). Used only if it is the very same list (Moss)
    prepare(meshes) { early = { meshes, set: bake(meshes || [], null) }; },
    setStatic(meshes) { stat?.geo.dispose(); movers.clear(); stat = early && early.meshes === meshes ? early.set : bake(meshes || [], null); early = null; P.triangles = stat ? stat.index.count / 3 : 0; },
    addMover(m) {
      m.velocity ??= V(); m.cur = rigid(m.object, new THREE.Matrix4()); m.prev = m.cur.clone(); m.inv = m.cur.clone().invert(); m.delta = new THREE.Matrix4(); m.vd = new THREE.Matrix4(); m.vdt = 1 / 90; m.fs = false;
      m.set = bake(m.colliders?.length ? m.colliders : [m.object], m.inv); m.box = new THREE.Box3(); if (m.set) m.set.geo.computeBoundingSphere();
      if (m.set) { m.reach = m.set.geo.boundingSphere.radius; m.center = m.set.geo.boundingSphere.center; m.wc = V().copy(m.center).applyMatrix4(m.cur); }
      if (m.oneWay) for (const c of m.colliders || []) c.userData.oneWay = true;
      movers.add(m); return m;
    },
    removeMover(m) { movers.delete(m); },
    // Pick up where owners have put their movers since the last call. dt = sim time that passed.
    sync(dt) {
      if (dt > 0) last = dt;
      for (const m of movers) {
        m.prev.copy(m.cur); rigid(m.object, m.cur); m.inv.copy(m.cur).invert(); m.delta.copy(m.prev).invert().premultiply(m.cur);
        const a = m.cur.elements, b = m.prev.elements; m.moved = false; for (let i = 0; i < 15; i++) if (Math.abs(a[i] - b[i]) > 1e-7) { m.moved = true; break; }
        // The frame() sync eats the last slice's motion, so the first step after it sees no movement: keep the velocity from before.
        if (!(dt > 0 && !m.moved && m.fs)) { m.vdt = dt || last; m.vd.copy(m.delta); m.velocity.set(a[12] - b[12], a[13] - b[13], a[14] - b[14]).divideScalar(m.vdt); }
        m.fs = dt === 0;
        m.wc?.copy(m.center).applyMatrix4(m.cur);
      }
    },
    // Velocity of the mover's surface at a world point (includes turning).
    pointVelocity(m, p, out) { out.copy(p).applyMatrix4(m.vd).sub(p).divideScalar(m.vdt); return m.cap ? out.clampLength(0, m.cap) : out; },   // cap: the most a mover gives away to somebody who jumps off (Dov: a yard's tip runs 30 m/s)
    raycast(origin, dir, max = 100, skip = null) {
      ray.origin.copy(origin); ray.direction.copy(dir).normalize(); let best = stat ? rayset(stat, null, ray, max, skip) : null;
      for (const m of movers) {
        if (m.enabled === false || !m.set) continue; tmp.copy(m.wc).sub(ray.origin); const along = Math.max(0, Math.min(max, tmp.dot(ray.direction)));
        if (tmp.addScaledVector(ray.direction, -along).lengthSq() > m.reach * m.reach) continue;
        const h = rayset(m.set, m, ray, best ? best.distance : max, skip); if (h) best = h;
      }
      return best;
    },
    groundAt(x, y, z, maxDrop = 50) { return P.raycast(o.set(x, y, z), down, maxDrop); },
    // Push a vertical capsule (feet at pos) out of everything solid. Returns null when free. `contacts`, if given, collects {normal, depth, mover, mesh}.
    capsule(pos, radius = .45, height = 1.5, contacts = null) {
      seg.start.set(pos.x, pos.y + radius, pos.z); seg.end.set(pos.x, pos.y + Math.max(radius + .001, height - radius), pos.z);
      let touched = false, mover = null; const nrm = V(), sx = seg.start.x, sy = seg.start.y, sz = seg.start.z;
      const against = (set, m) => {
        lseg.copy(seg); if (m) { lseg.start.applyMatrix4(m.inv); lseg.end.applyMatrix4(m.inv); } const s0 = tmp.copy(lseg.start), hx = s0.x, hy = s0.y, hz = s0.z; let any = false;
        box.makeEmpty().expandByPoint(lseg.start).expandByPoint(lseg.end).expandByScalar(radius);
        set.bvh.shapecast({
          intersectsBounds: b => b.intersectsBox(box),
          intersectsTriangle: (tri, i) => {
            const dist = tri.closestPointToSegment(lseg, tp, cp); if (dist >= radius) return false;
            const mesh = meshOf(set, i); if (mesh.userData.oneWay || mesh.userData.ghost) return false;
            if (dist > 1e-5) d.copy(cp).sub(tp).divideScalar(dist); else { e1.subVectors(tri.b, tri.a); e2.subVectors(tri.c, tri.a); d.crossVectors(e1, e2).normalize(); }
            const depth = radius - dist; if (depth < 1e-4) return false;
            lseg.start.addScaledVector(d, depth); lseg.end.addScaledVector(d, depth); box.min.addScaledVector(d, depth); box.max.addScaledVector(d, depth); any = true;
            n0.copy(d); if (m) n0.transformDirection(m.cur); nrm.addScaledVector(n0, depth);
            contacts?.push({ normal: n0.clone(), depth, mover: m, mesh }); return false;
          },
        });
        if (!any) return; touched = true; if (m) mover = m;
        d.set(lseg.start.x - hx, lseg.start.y - hy, lseg.start.z - hz); if (m) { const l = d.length(); if (l > 0) d.transformDirection(m.cur).multiplyScalar(l); }
        seg.start.add(d); seg.end.add(d);
      };
      if (stat) against(stat, null);
      for (const m of movers) if (m.enabled !== false && m.set && m.wc.distanceToSquared(seg.start) < (m.reach + height + .5) ** 2) against(m.set, m);
      if (!touched) return null;
      return { push: V().set(seg.start.x - sx, seg.start.y - sy, seg.start.z - sz), normal: nrm.normalize(), mover };
    },
    levelEnd() { movers.clear(); },
    step(dt) { P.sync(dt); G.player?.carry?.(dt); },
    frame() { P.sync(0); G.player?.carry?.(0); },            // so nobody is drawn one slice behind the platform they stand on
  };
  P.tune = TUNE; return P;
}
