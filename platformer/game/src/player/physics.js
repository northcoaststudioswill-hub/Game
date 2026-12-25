// STUB by Leader. Juno replaces this.
import * as THREE from 'three';
export default function create(G) {
  let meshes = []; const movers = new Set(), rc = new THREE.Raycaster(), n = new THREE.Vector3(), o = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
  const P = { movers, setStatic(m) { meshes = m; movers.clear(); }, addMover(m) { m.velocity ??= new THREE.Vector3(); movers.add(m); return m; }, removeMover(m) { movers.delete(m); },
    raycast(origin, dir, max = 100) { rc.set(origin, dir); rc.far = max; const all = meshes.concat(...[...movers].map(m => m.colliders)); const h = rc.intersectObjects(all, false)[0]; return h ? { point: h.point, normal: n.copy(h.face.normal).transformDirection(h.object.matrixWorld).clone(), distance: h.distance, mesh: h.object, mover: null } : null; },
    groundAt(x, y, z, d = 50) { return P.raycast(o.set(x, y, z), down, d); }, capsule() { return null; } };
  return P;
}
