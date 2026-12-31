// World (Moss): builds a level from levels/<id>.js with the kit, runs its movers, owns pickup and device spawners.
import * as THREE from 'three';
import { createKit } from './kit.js';
import { registerProps, createPearls } from './props.js';
import { registerDevices } from './devices.js';
import { createGoal } from './goal.js';
import { createThread } from './thread.js';
import createSeam from './seam.js';
import createWind from './wind.js';
import { thin, twins } from '../art/thin.js';
import { crowd } from '../art/crowd.js';
import { shade } from '../art/shade.js';
export default function create(G) {
  G.wind = createWind(G); /* the wood of masts turns when he rings; asleep unless a place says wind: true (Dov) */ G.seam = createSeam(G); const pearls = createPearls(G); registerProps(G, pearls); registerDevices(G); const light = createGoal(G), thread = createThread(G); let level = null, t0 = 0, off = []; const EARLY = new Set(['mesas', 'wrecks', 'deep', 'cathedral', 'hermit']);
  // a place in three bites: what stands in it, what is drawn of it, what one bumps into
  const load = async id => { const m = await import(`./levels/${id}.js`); await m.ready?.(); return m; }, bite = () => new Promise(r => setTimeout(r, G.TEST ? 0 : 90)); let ready = null, wanted = null;
  const lay = (id, mod) => { const K = createKit(G, mod.seed || 11), info = mod.default(K, G) || {}; return { K, info }; };
  return {
    pearls, thread,
    // The next place, built while the picture still has something else to do (result card, title). Nothing of it is in the scene. build() takes it if it is asked for the same one, otherwise it is forgotten
    async prepare(id) {
      if (!EARLY.has(id)) return;   // the endless climb writes itself straight into the running game while it is built: never early. For the others: node tools/prepare-check.mjs, all twenty orders
      if (wanted === id || ready?.id === id || G.tideMode) return; wanted = id; const mine = () => wanted === id && !G.loading && !G.tideMode;
      try { const mod = await load(id); await bite(); if (!mine()) return; const w = lay(id, mod); await bite(); if (!mine()) return; w.K.bake(w.info.cell); await bite(); if (!mine()) return; G.physics.prepare?.(w.K.colliders); ready = { id, ...w }; } catch (e) { console.warn('prepare', id, e); } finally { if (wanted === id) wanted = null; }
    },
    get prepared() { return ready?.id || null; },
    async build(id) {
      const early = !G.tideMode && ready?.id === id ? ready : null; ready = null; wanted = null; const { K, info } = early || lay(id, await load(id)); if (!early) K.bake(info.plan && G.params.get('thin') !== '0' ? 45 : info.cell); const works = info.plan && G.params.get('thin') !== '0' ? thin(K, G) : null;   // a whole town in few draws; ?thin=0 as before (Rae)
      const pos = info.spawn.pos.isVector3 ? info.spawn.pos.clone() : new THREE.Vector3(...info.spawn.pos);
      return Object.assign({ id, name: id, killY: -30, mood: id, ceilingY: 90 }, info, { root: K.root, spawn: { pos, yaw: info.spawn.yaw || 0 }, colliders: K.colliders, movers: K.movers, entities: K.entities, cameraZones: K.cameraZones, pearls: K.pearls, updaters: K.updaters, works, obstacles: K.obstacles, kit: K });
    },
    levelStart(l) { level = l; G.wind.start(l); G.twins = l.plan && G.params.get('thin') !== '0' ? twins(G) : null; G.crowd = G.twins && G.params.get('crowd') !== '0' ? crowd(G) : null;   // what moves, drawn together; ?crowd=0 as before (Rae)
      if (G.twins && G.renderer?.shadowMap?.shades) G.renderer.shadowMap.shades.plain = shade(G); t0 = G.time.t; off = (l.kit?.ears || []).map(([n, f]) => G.events.on(n, f)); pearls.load(l.pearls || []); G.game.stats.pearlsTotal = pearls.total; light.start(l); thread.start(l); },
    levelEnd() { level = null; G.wind.stop(); G.twins?.stop(); G.twins = null; G.crowd?.stop(); G.crowd = null; { const s = G.renderer?.shadowMap?.shades; s?.plain?.stop(); if (s) s.plain = null; } if (G.renderer?.shadowMap?.shades) G.renderer.shadowMap.shades.now = null; off.forEach(f => f()); off = []; light.stop(); thread.stop(); pearls.clear(); },
    get time() { return G.time.t - t0; },
    step(dt) { if (!level) return; G.wind.step(dt); const t = G.time.t - t0; for (const u of level.updaters || []) u(t, dt); pearls.step(dt); thread.step(dt); },
    frame(dt, real) { G.wind.frame(dt); G.twins?.frame(); level?.works?.(); G.renderer?.shadowMap?.shades?.plain?.frame(); G.seam.painted(); pearls.frame(dt); light.frame(real ?? dt); thread.frame(real ?? dt); },
  };
}
