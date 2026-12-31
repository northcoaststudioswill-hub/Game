// Rock without a browser: builds a level in plain node and answers how much room there is on the water. Used by tide-places.mjs (Ivo)
import { registerHooks } from 'module'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import fs from 'fs';
const game = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game'), V = p => pathToFileURL(path.join(game, 'vendor', p)).href;
registerHooks({
  resolve(s, c, n) { if (s === 'three') return { url: V('three.module.js'), format: 'module', shortCircuit: true }; if (s === 'three-mesh-bvh') return { url: V('three-mesh-bvh.js'), format: 'module', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: V('jsm/' + s.slice(13)), format: 'module', shortCircuit: true }; return n(s, c); },
  load(u, c, n) { if (u.startsWith('file:') && u.endsWith('.js') && u.includes('/game/')) return { format: 'module', source: fs.readFileSync(fileURLToPath(u), 'utf8'), shortCircuit: true }; return n(u, c); },
});
const THREE = await import('three'), { MeshBVH } = await import('three-mesh-bvh'), { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
export { THREE };
export async function rock(id) {
  const { createKit } = await import(pathToFileURL(path.join(game, 'src/world/kit.js')).href), mod = await import(pathToFileURL(path.join(game, `src/world/levels/${id}.js`)).href);
  const G = { art: { material: () => new THREE.MeshBasicMaterial(), prop: () => new THREE.Group() }, quality: 'low', THREE, events: { on: () => () => { }, emit() { } }, world: { time: 0 }, scene: new THREE.Group(), entities: [], targets: { list: [], add: t => t }, spawners: {} }, K = createKit(G, mod.seed || 11), info = mod.default(K, G);
  const gs = K.parts.filter(p => p.collide).map(p => { const g = p.geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); return g; }), all = mergeGeometries(gs), bvh = new MeshBVH(all), ray = new THREE.Ray();
  // [distance, seen from inside] of the nearest rock from a point, or [max, false]
  const hit = (x, y, z, dx, dy, dz, max) => { ray.origin.set(x, y, z); ray.direction.set(dx, dy, dz); const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, max); return h ? [h.distance, h.face.normal.dot(ray.direction) > 0] : [max, false]; };
  const D = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);
  // room on the water at height y: 0 = rock or too shallow, else the free radius up to max
  const room = (x, z, y, max = 6, deep = 1.1, air = 3.2) => { const d = hit(x, y + .3, z, 0, -1, 0, 200); if (d[1] || d[0] < deep + .3) return 0; const u = hit(x, y + .3, z, 0, 1, 0, 40); if (u[1] || u[0] < air) return 0; let m = max; for (const h of [.2, 1.6]) for (const [a, b] of D) { const r = hit(x, y + h, z, a, 0, b, max); if (r[1]) return 0; m = Math.min(m, r[0]); } return m; };
  return { K, info, hit, room, ground: (x, z, from = 200) => from - hit(x, from, z, 0, -1, 0, 400)[0], gongs: K.entities.filter(e => e.type === 'gong').map(e => e.pos.toArray ? e.pos.toArray() : e.pos) };
}
