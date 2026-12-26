// World (Moss): builds the plain, its fires and its edge.
import * as THREE from 'three';
import plain, { base, EDGE } from './plain.js';
import { registerDevices } from './devices.js';
export default function create(G) {
  registerDevices(G); let level = null, t = 0, here = null, still = 0, tick = 2; const CLIMB = new Set(['works', 'signal', 'trestle', 'bones', 'rock', 'towers', 'crown', 'table-view', 'heron-view', 'rib-view', 'glove', 'ribbon', 'blades', 'scarf', 'chair']), seen = new Set(); const out = new THREE.Vector3();
  return {
    base, get time() { return t; },
    async build(id) {
      if (id === 'gym') { const root = new THREE.Group(); return { id, root, spawn: { pos: new THREE.Vector3(0, 0, 0), yaw: Math.PI }, places: [], colliders: [], movers: [], fires: [], base: () => 0, uncut: [], scars: [], entities: [], cameraZones: [], bounds: 450 }; }
      const info = plain(G), K = info.K; K.bake(); return { id, root: K.root, colliders: K.colliders, movers: K.movers, places: K.places, fires: K.fires, uncut: K.uncut, scars: K.scars, views: K.views, entities: K.entities, updaters: K.updaters, cameraZones: [], name: info.name, spawn: info.spawn, base, bounds: EDGE };
    },
    levelStart(l) { level = l; t = 0; here = null; seen.clear(); }, levelEnd() { level = null; },
    // the edge does not stop you, it leans on you: ground climbs, wind turns you round
    step(dt) { if (!level) return; t += dt; for (const u of level.updaters || []) u(t, dt); const P = G.player, r = Math.hypot(P.pos.x, P.pos.z); if (level.id === 'plain' && r > EDGE - 24 && G.game.state === 'playing') { const k = Math.min(1, (r - EDGE + 24) / 40); out.set(-P.pos.x / r, 0, -P.pos.z / r); P.vel.addScaledVector(out, 34 * k * dt); }
      // a climbing place can never be used up: near it only the two newest shapes stay, older ones grow back once she is clear of them
      if ((tick -= dt) < 0 && G.ground.heal) { tick = .7; for (const q of level.places) { if (!CLIMB.has(q.name)) continue; const near = G.ground.shapes.filter(s => (s.kind === 'pillar' || s.kind === 'pit') && !s.healing && s.k >= 1 && s.by === 'ansa' && Math.hypot(s.centre.x - q.pos.x, s.centre.z - q.pos.z) < 36 + s.r * .5); for (const s of near.slice(0, -2)) if (s.age > 6 && !G.ground.inside(s.poly, P.pos.x, P.pos.z) && Math.hypot(P.pos.x - s.centre.x, P.pos.z - s.centre.z) > s.r + 6) G.ground.heal(s, 5); } }
      if (G.game.state === 'playing') { let p = null; for (const q of level.places) if (Math.hypot(P.pos.x - q.pos.x, P.pos.z - q.pos.z) < q.r && Math.abs(P.pos.y - q.pos.y) < 7) { p = q.name; break; } if (p !== here) { here = p; if (p) G.events.emit('place', { name: p }); }
        const v = level.views?.[here]; if (v && !seen.has(here) && P.grounded && P.speed < 5) { if ((still += dt) > .5) { seen.add(here); still = 0; const [x, z, r] = v; G.cam.focus?.({ pos: out.set(x, base(x, z), z).clone(), dist: r * 1.15, height: r * 1.5, time: 4.2 }); G.events.emit('scar', { name: here }); } } else still = 0; } },
  };
}
