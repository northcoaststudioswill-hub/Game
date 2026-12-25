// STUB by Leader. Juno replaces this.
import * as THREE from 'three';
export default function create(G) { let yaw = Math.PI; const t = new THREE.Vector3(); const place = k => { const p = G.player.pos; t.set(p.x - Math.sin(yaw) * 9, p.y + 4.5, p.z - Math.cos(yaw) * 9); G.camera.position.lerp(t, k); G.camera.lookAt(p.x, p.y + 1.6, p.z); }; return { snap() { yaw = G.player.yaw; place(1); }, shake() { }, kick() { }, focus() { }, release() { }, frame(dt, real) { yaw -= G.input.look.x * real * 3; place(1 - Math.exp(-8 * real)); } }; }
