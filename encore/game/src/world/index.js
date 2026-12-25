// STUB by Leader: one grey floor per storey with an atrium hole. Moss replaces this.
import * as THREE from 'three';
export default function create(G) {
  return { async build(id) {
    const root = new THREE.Group(), colliders = [], floors = [], stock = [], V = (x, y, z) => new THREE.Vector3(x, y, z); const box = (x, y, z, w, h, d, m, s) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material(m)); o.position.set(x, y, z); o.userData.surface = s; root.add(o); colliders.push(o); };
    for (let f = 0; f < 5; f++) { const y = f * 11; if (f === 0) box(0, -.5, 0, 72, 1, 54, 'marble', 'marble'); else { box(-24, y - .5, 0, 24, 1, 54, 'wood_light', 'wood'); box(24, y - .5, 0, 24, 1, 54, 'wood_light', 'wood'); box(0, y - .5, 17.5, 24, 1, 19, 'wood_light', 'wood'); box(0, y - .5, -17.5, 24, 1, 19, 'wood_light', 'wood'); }
      floors.push({ name: ['Tableware', 'Toys and dolls', 'Garden', 'Lamps and clocks', 'The Gallery'][f], y, spawn: { pos: V(0, y + .1, 22), yaw: Math.PI }, bounds: [-36, -27, 36, 27], centre: V(0, y, -18) }); }
    root.updateMatrixWorld(true); return { id, root, spawn: floors[0].spawn, floors, colliders, movers: [], entities: [], stock, windows: [], killY: -20, cameraZones: [] };
  } };
}
