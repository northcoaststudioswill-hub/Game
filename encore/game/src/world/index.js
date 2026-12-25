// World (Moss): builds a place with the kit and runs its moving parts. Places: store.js, and any levels/<id>.js with the same signature.
import * as THREE from 'three';
import { createKit } from './kit.js';
import { registerDevices } from './devices.js';
export default function create(G) {
  registerDevices(G); let level = null, t0 = 0, below = 0;
  return {
    async build(id) {
      if (id === 'gym') return (await import('./gym.js')).default(G);
      const mod = await (id === 'store' ? import('./store.js') : import(`./levels/${id}.js`)), K = createKit(G), info = mod.default(K, G) || {}, floorRoots = K.bake(), sp = info.spawn || { pos: new THREE.Vector3(0, .1, 0), yaw: Math.PI };
      return Object.assign({ id, killY: -20, mood: 'morning', floors: [{ name: id, y: 0, spawn: sp, bounds: [-40, -40, 40, 40], centre: new THREE.Vector3() }] }, info, { spawn: sp, root: K.root, floorRoots, colliders: K.colliders, movers: K.movers, entities: K.entities, stock: K.stock, windows: K.windows, cameraZones: K.cameraZones, solids: K.solids, updaters: K.updaters });
    },
    levelStart(l) { level = l; t0 = G.time.t; if (l.mood) G.art.mood?.(l.mood); },
    levelEnd() { level = null; },
    get time() { return G.time.t - t0; },
    step(dt) { if (!level) return; level.update?.(G.time.t); for (const u of level.updaters || []) u(G.time.t - t0, dt); const P = G.player; if (level.id === 'store' && P?.grounded && G.game.state === 'playing') { const f = Math.max(0, Math.min(4, Math.floor((P.pos.y + 1.5) / 11))); if (Math.abs(P.pos.y - f * 11) < 1.6) G.game.setFloor(f); } },
  };
}
