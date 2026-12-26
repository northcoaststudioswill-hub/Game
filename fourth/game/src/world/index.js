// World (Moss): the town, its moving things, and the sea that throws you back.
import * as THREE from 'three';
import town, { SEA } from './town.js';
export default function create(G) {
  let level = null, t = 0, here = [null, null]; const wet = [0, 0], v = new THREE.Vector3();
  const flat = id => { const root = new THREE.Group(), o = new THREE.Mesh(new THREE.BoxGeometry(120, 1, 120), G.art.material('stone')); o.position.y = -.5; o.receiveShadow = true; root.add(o); const colliders = [o]; for (const [x, y, z, w, h, d] of [[-12, 0, -10, 8, 4, 8], [4, 0, -16, 8, 6, 8], [18, 0, -8, 8, 8, 8]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material('wall')); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; root.add(b); colliders.push(b); } return { id, root, spawn: { pos: new THREE.Vector3(0, .1, 8), yaw: Math.PI }, places: [], colliders, movers: [], entities: [], updaters: [], spots: [], paths: [], balconies: [], bounds: 60, killY: -15 }; };
  G.events.on('bounce', e => level?.honk?.(e.pos));
  return {
    SEA, get time() { return t; },
    async build(id, seed) { if (id === 'gym') return flat(id); const K = town(G, seed); K.bake(); return { id, root: K.root, spawn: K.spawn, places: K.places, colliders: K.colliders, movers: K.movers, entities: K.entities, updaters: K.updaters, spots: K.spots, paths: K.paths, balconies: K.balconies, honk: K.honk, bounds: 150, killY: -12, sea: SEA }; },
    levelStart(l) { level = l; t = 0; here = [null, null]; wet[0] = wet[1] = 0; }, levelEnd() { level = null; },
    step(dt) {
      if (!level) return; t += dt; for (const u of level.updaters) u(t, dt);
      for (const q of G.duo.both || [G.duo.a, G.duo.b]) {
        wet[q.i] -= dt; if (level.sea != null && q.pos.y < level.sea - .5 && wet[q.i] <= 0) { // out you go: back towards the nearest dry ground, wet and laughing
          wet[q.i] = .6; const back = level.dry?.(q.pos) || v.set(Math.max(-34, Math.min(34, q.pos.x)), 0, Math.max(-70, Math.min(20, q.pos.z))); v.copy(back).sub(q.pos); const T = 1.25, sp = Math.hypot(v.x, v.z), k = sp > 26 ? 26 / sp : 1; v.set(v.x / T * k, 15, v.z / T * k); G.events.emit('splash', { i: q.i, pos: q.pos.clone() }); q.pos.y = level.sea - .3; if (G.duo.launch) G.duo.launch(q.i, v.clone()); else q.vel.copy(v); }
        let p = null; for (const c of level.places) if (Math.abs(q.pos.y - c.pos.y) < 5 && Math.hypot(q.pos.x - c.pos.x, q.pos.z - c.pos.z) < c.r) { p = c.name; break; } if (p !== here[q.i]) { here[q.i] = p; if (p) G.events.emit('place', { i: q.i, name: p }); }
      }
    },
  };
}
