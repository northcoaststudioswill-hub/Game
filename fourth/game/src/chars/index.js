// STUB by Leader. Pip replaces this.
import * as THREE from 'three';
export default function create(G) { const m = [0xe8443a, 0x2aa889].map((c, i) => { const o = new THREE.Mesh(i ? new THREE.CapsuleGeometry(.32, 1.2) : new THREE.SphereGeometry(.75), new THREE.MeshStandardMaterial({ color: c })); G.scene.add(o); return o; }), line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe8443a })); G.scene.add(line); return { frame() { G.duo.both.forEach((q, i) => m[i].position.copy(q.pos).y += .85); line.geometry.setFromPoints(G.duo.arm.points); } }; }
