// STUB by Leader. Moss replaces this.
import * as THREE from 'three'; import { height } from './shape.js';
export default function create(G) {
  const S = 400, N = 24, tiles = new Map(), root = new THREE.Group(); G.scene.add(root);
  const L = { height, places: [], solids: [], country: z => Math.max(0, Math.min(3, Math.floor(-z / 10000))), kind: () => 'grass', normal(x, z, o) { const e = 1; return o.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); },
    near(p, r = 30) { const d = p.y - height(p.x, p.z); return { d, point: new THREE.Vector3(p.x, p.y - d, p.z), what: 'ground' }; },
    frame() { const p = G.flight.pos, cx = Math.round(p.x / S), cz = Math.round(p.z / S), keep = new Set(); for (let i = -4; i <= 4; i++) for (let j = -8; j <= 2; j++) { const k = (cx + i) + ',' + (cz + j); keep.add(k); if (!tiles.has(k)) { const g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2), a = g.attributes.position, ox = (cx + i) * S, oz = (cz + j) * S; for (let q = 0; q < a.count; q++) a.setY(q, height(ox + a.getX(q), oz + a.getZ(q))); g.computeVertexNormals(); const m = new THREE.Mesh(g, G.art.material('grass')); m.position.set(ox, 0, oz); m.receiveShadow = true; root.add(m); tiles.set(k, m); } } for (const [k, m] of tiles) if (!keep.has(k)) { root.remove(m); m.geometry.dispose(); tiles.delete(k); } } };
  return L;
}
