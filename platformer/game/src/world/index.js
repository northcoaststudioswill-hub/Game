// World (Moss): builds a level from levels/<id>.js with the kit, runs its movers, owns pickup and device spawners.
import * as THREE from 'three';
import { createKit } from './kit.js';
import { registerProps, createPearls } from './props.js';
import { registerDevices } from './devices.js';
import { createGoal } from './goal.js';
export default function create(G) {
  const pearls = createPearls(G); registerProps(G, pearls); registerDevices(G); const light = createGoal(G); let level = null, t0 = 0;
  return {
    pearls,
    async build(id) {
      const mod = await import(`./levels/${id}.js`), K = createKit(G, mod.seed || 11), info = mod.default(K, G) || {};
      K.bake(info.cell); const pos = info.spawn.pos.isVector3 ? info.spawn.pos.clone() : new THREE.Vector3(...info.spawn.pos);
      return Object.assign({ id, name: id, killY: -30, mood: id, ceilingY: 90 }, info, { root: K.root, spawn: { pos, yaw: info.spawn.yaw || 0 }, colliders: K.colliders, movers: K.movers, entities: K.entities, cameraZones: K.cameraZones, pearls: K.pearls, updaters: K.updaters, obstacles: K.obstacles, kit: K });
    },
    levelStart(l) { level = l; t0 = G.time.t; pearls.load(l.pearls || []); G.game.stats.pearlsTotal = pearls.total; light.start(l); },
    levelEnd() { level = null; light.stop(); pearls.clear(); },
    get time() { return G.time.t - t0; },
    step(dt) { if (!level) return; const t = G.time.t - t0; for (const u of level.updaters || []) u(t, dt); pearls.step(dt); },
    frame(dt, real) { pearls.frame(dt); light.frame(real ?? dt); },
  };
}
