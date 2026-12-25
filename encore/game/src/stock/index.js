// STUB by Leader. Knox replaces this.
import * as THREE from 'three';
export default function create(G) { const push = new THREE.Vector3(); return { add() { }, collide() { push.set(0, 0, 0); return { push, broke: 0, value: 0, blocked: false, clonk: false }; }, blast() { return { broke: 0, value: 0 }; }, litterAt() { return 0; }, state() { return null; }, restore() { } }; }
