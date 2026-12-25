// STUB by Leader. Moss replaces this.
import * as THREE from 'three';
export default function create(G) {
  return { async build(id) {
    const root = new THREE.Group(), colliders = []; const box = (x, y, z, w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material(m)); o.position.set(x, y, z); root.add(o); colliders.push(o); };
    box(0, -1, 0, 60, 2, 60, 'sand'); box(6, 1, -8, 5, 2, 5, 'coral_a'); box(12, 2, -14, 5, 4, 5, 'coral_b'); box(0, 2, -22, 8, 4, 8, 'rock'); root.updateMatrixWorld(true);
    return { id, name: id, root, spawn: { pos: new THREE.Vector3(0, .1, 8), yaw: Math.PI }, killY: -20, mood: id, colliders, movers: [], entities: [], cameraZones: [] };
  } };
}
