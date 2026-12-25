// STUB by Leader. Pip replaces this.
import * as THREE from 'three';
export default function create(G) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.45, .6), new THREE.MeshStandardMaterial({ color: 0xc9962f })); G.scene.add(m); return { creature(type) { const object = new THREE.Mesh(new THREE.SphereGeometry(.7), new THREE.MeshStandardMaterial({ color: 0x884466 })); return { object, set() { }, dispose() { } }; }, frame() { m.position.copy(G.player.pos).y += .75; } }; }
