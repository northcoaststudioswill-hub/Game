// STUB by Leader. Juno replaces this.
import * as THREE from 'three';
export default function create(G) { const t = new THREE.Vector3(), look = new THREE.Vector3(); const place = k => { const m = G.duo.mid, s = Math.max(12, G.duo.arm.length * 1.6 + 8); t.set(m.x, m.y + s * .75, m.z + s); G.camera.position.lerp(t, k); look.lerp(m, k); G.camera.lookAt(look.x, look.y + 1, look.z); }; return { snap() { look.copy(G.duo.mid); place(1); }, shake() { }, focus() { }, release() { }, frame(dt, real) { place(1 - Math.exp(-6 * real)); } }; }
