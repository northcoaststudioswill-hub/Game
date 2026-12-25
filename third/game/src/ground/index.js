// STUB by Leader: flat. Juno replaces this.
import * as THREE from 'three';
export default function create(G) { const base = (x, z) => G.game?.level?.base?.(x, z) || 0; return { shapes: [], height: base, normal: () => new THREE.Vector3(0, 1, 0), surface: () => 'salt', cutable: () => true, loose() { }, raise() { }, drop() { }, raycast() { return null; }, save() { return null; }, load() { } }; }
