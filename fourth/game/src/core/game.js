// Game flow. Owned by the Leader. One town, one afternoon, one photograph, again.
import * as THREE from 'three';
export function createGame(G) {
  const fresh = seed => ({ seed, time: 0, catches: 0, throws: 0, longest: 0, highest: 0, tugs: 0, pins: 0, freed: [0, 0] });
  const game = {
    state: 'boot',               // boot | title | join | playing | paused | cutscene | photograph
    levelId: null, level: null, stats: fresh(1), sun: 0, seed: 1,   // sun 0 = noon, 1 = sunset
    setState(s) { if (s === game.state) return; const from = game.state; game.state = s; G.events.emit('state', { state: s, from }); },
    async load(id, { at = null, seed, keepState = false } = {}) {
      G.events.emit('level:unload', { id: game.levelId }); for (const s of G.systems) s.levelEnd?.(); for (const e of [...G.entities]) G.removeEntity(e);
      if (game.level) G.scene.remove(game.level.root); G.time.scale = 1; G.time.freeze = 0; game.levelId = id; game.seed = seed ?? (Math.random() * 1e9 | 0) + 1; game.stats = fresh(game.seed); game.sun = +(G.params.get('sun') || 0);
      const level = game.level = await G.world.build(id, game.seed); G.scene.add(level.root); level.root.updateMatrixWorld(true);   // shape: see ARCHITECTURE.md
      G.physics.setStatic(level.colliders); for (const m of level.movers || []) G.physics.addMover(m);
      const sp = level.places?.find(p => p.name === at) || level.spawn;
      for (const s of G.systems) s.levelStart?.(level); for (const def of level.entities || []) G.spawn(def);
      G.duo.teleport(sp.pos, sp.yaw || 0); G.cam?.snap?.();
      if (!G.TEST) { G.loading = true; try { await G.art.compile?.(); } catch (e) { console.warn('compile', e); } finally { G.loading = false; } }
      G.events.emit('level:start', { id, level, seed: game.seed }); if (!keepState) game.setState('playing'); return level;
    },
    again() { return game.load(game.levelId || 'town'); },
    photograph() { if (game.state === 'photograph') return; game.setState('photograph'); G.events.emit('photograph', { step: 'begin', score: G.loot.score?.() }); },   // Pip poses, Echo prints, Echo saves to the album
    step(dt) { if (game.state === 'playing') game.stats.time += dt; },
  };
  return game;
}
