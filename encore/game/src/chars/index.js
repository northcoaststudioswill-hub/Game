// STUB by Leader. Pip replaces this.
import * as THREE from 'three';
export default function create(G) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 2.6), new THREE.MeshStandardMaterial({ color: 0x15131a })); G.scene.add(m); return { creature() { return { object: new THREE.Mesh(new THREE.CylinderGeometry(.4, .6, 1.8), G.art.material('china')), set() { }, dispose() { } }; }, frame() { m.position.copy(G.player.pos).y += .9; m.rotation.y = G.player.yaw; } }; }
