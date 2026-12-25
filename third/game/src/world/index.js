// World (Moss): builds the plain, its fires and its edge.
import * as THREE from 'three';
import plain, { base, EDGE } from './plain.js';
import { registerDevices } from './devices.js';
export default function create(G) {
  registerDevices(G); let level = null, t = 0, here = null, still = 0; const seen = new Set(); const out = new THREE.Vector3();
  return {
    base, get time() { return t; },
    async build(id) {
      if (id === 'gym') { const root = new THREE.Group(); return { id, root, spawn: { pos: new THREE.Vector3(0, 0, 0), yaw: Math.PI }, places: [], colliders: [], movers: [], fires: [], base: () => 0, uncut: [], scars: [], entities: [], cameraZones: [], bounds: 450 }; }
      const info = plain(G), K = info.K; K.bake(); return { id, root: K.root, colliders: K.colliders, movers: K.movers, places: K.places, fires: K.fires, uncut: K.uncut, scars: K.scars, views: K.views, entities: K.entities, updaters: K.updaters, cameraZones: [], name: info.name, spawn: info.spawn, base, bounds: EDGE };
    },
    levelStart(l) { level = l; t = 0; here = null; seen.clear(); }, levelEnd() { level = null; },
    // the edge does not stop you, it leans on you: ground climbs, wind turns you round
    step(dt) { if (!level) return; t += dt; for (const u of level.updaters || []) u(t, dt); const P = G.player, r = Math.hypot(P.pos.x, P.pos.z); if (level.id === 'plain' && r > EDGE - 24 && G.game.state === 'playing') { const k = Math.min(1, (r - EDGE + 24) / 40); out.set(-P.pos.x / r, 0, -P.pos.z / r); P.vel.addScaledVector(out, 34 * k * dt); }
      if (G.game.state === 'playing') { let p = null; for (const q of level.places) if (Math.hypot(P.pos.x - q.pos.x, P.pos.z - q.pos.z) < q.r && Math.abs(P.pos.y - q.pos.y) < 7) { p = q.name; break; } if (p !== here) { here = p; if (p) G.events.emit('place', { name: p }); }
        const v = level.views?.[here]; if (v && !seen.has(here) && P.grounded && P.speed < 5) { if ((still += dt) > .5) { seen.add(here); still = 0; const [x, z, r] = v; G.cam.focus?.({ pos: out.set(x, base(x, z), z).clone(), dist: r * 1.15, height: r * 1.5, time: 4.2 }); G.events.emit('scar', { name: here }); } } else still = 0; } },
  };
}
