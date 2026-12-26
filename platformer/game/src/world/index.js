// World (Moss): builds a level from levels/<id>.js with the kit, runs its movers, owns pickup and device spawners.
import * as THREE from 'three';
import { createKit } from './kit.js';
import { registerProps, createPearls } from './props.js';
import { registerDevices } from './devices.js';
import { createGoal } from './goal.js';
import createSeam from './seam.js';
export default function create(G) {
  G.seam = createSeam(G); const pearls = createPearls(G); registerProps(G, pearls); registerDevices(G); const light = createGoal(G); let level = null, t0 = 0;
  // a place in three bites: what stands in it, what is drawn of it, what one bumps into
  const load = id => import(`./levels/${id}.js`), bite = () => new Promise(r => setTimeout(r, G.TEST ? 0 : 90)); let ready = null, wanted = null;
  const lay = (id, mod) => { const K = createKit(G, mod.seed || 11), info = mod.default(K, G) || {}; return { K, info }; };
  return {
    pearls,
    // The next place, built while the picture still has something else to do (result card, title). Nothing of it is in the scene. build() takes it if it is asked for the same one, otherwise it is forgotten
    async prepare(id) {
      if (!G.params?.has('prepare')) return;   // OFF since 06:49 (Pip): the Cathedral built early lacked a floor and eight pearls. On again only when all five are proven whole
      if (wanted === id || ready?.id === id || G.tideMode) return; wanted = id; const mine = () => wanted === id && !G.loading && !G.tideMode;
      try { const mod = await load(id); await bite(); if (!mine()) return; const w = lay(id, mod); await bite(); if (!mine()) return; w.K.bake(w.info.cell); await bite(); if (!mine()) return; G.physics.prepare?.(w.K.colliders); ready = { id, ...w }; } catch (e) { console.warn('prepare', id, e); } finally { if (wanted === id) wanted = null; }
    },
    get prepared() { return ready?.id || null; },
    async build(id) {
      const early = !G.tideMode && ready?.id === id ? ready : null; ready = null; wanted = null; const { K, info } = early || lay(id, await load(id)); if (!early) K.bake(info.cell); const pos = info.spawn.pos.isVector3 ? info.spawn.pos.clone() : new THREE.Vector3(...info.spawn.pos);
      return Object.assign({ id, name: id, killY: -30, mood: id, ceilingY: 90 }, info, { root: K.root, spawn: { pos, yaw: info.spawn.yaw || 0 }, colliders: K.colliders, movers: K.movers, entities: K.entities, cameraZones: K.cameraZones, pearls: K.pearls, updaters: K.updaters, obstacles: K.obstacles, kit: K });
    },
    levelStart(l) { level = l; t0 = G.time.t; pearls.load(l.pearls || []); G.game.stats.pearlsTotal = pearls.total; light.start(l); },
    levelEnd() { level = null; light.stop(); pearls.clear(); },
    get time() { return G.time.t - t0; },
    step(dt) { if (!level) return; const t = G.time.t - t0; for (const u of level.updaters || []) u(t, dt); pearls.step(dt); },
    frame(dt, real) { G.seam.painted(); pearls.frame(dt); light.frame(real ?? dt); },
  };
}
