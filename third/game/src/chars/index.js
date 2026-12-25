// STUB by Leader. Pip replaces this.
import * as THREE from 'three';
export default function create(G) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.4, 1), new THREE.MeshStandardMaterial({ color: 0x141214 })); G.scene.add(m); return { frame() { m.position.copy(G.player.pos).y += .9; } }; }
