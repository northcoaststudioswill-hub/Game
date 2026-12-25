// Game flow. Owned by the Leader. One building, two phases: 'up' (smash your way to the cup) and 'down' (carry it out whole).
import * as THREE from 'three';
export function createGame(G) {
  const cp = { pos: new THREE.Vector3(), yaw: 0 };
  const fresh = () => ({ till: 0, broken: 0, foes: 0, falls: 0, time: 0, bestRampage: 0, items: {}, cupCracks: 0 });   // items: {type: count} for the receipt
  const game = {
    state: 'boot',               // boot | title | playing | paused | dead | cutscene | ending
    levelId: null, level: null, phase: 'up', floor: 0, checkpoint: cp, stats: fresh(),
    setState(s) { if (s === game.state) return; const from = game.state; game.state = s; G.events.emit('state', { state: s, from }); },
    async load(id, { floor = 0, phase = 'up', keepState = false, keepStats = false } = {}) {
      G.events.emit('level:unload', { id: game.levelId });
      for (const s of G.systems) s.levelEnd?.();
      for (const e of [...G.entities]) G.removeEntity(e);
      if (game.level) G.scene.remove(game.level.root);
      game.levelId = id; game.phase = phase; game.floor = floor; G.time.scale = 1; G.time.freeze = 0; if (!keepStats) game.stats = fresh();
      const level = game.level = await G.world.build(id);     // see ARCHITECTURE.md for the shape
      G.scene.add(level.root); level.root.updateMatrixWorld(true);
      G.physics.setStatic(level.colliders); for (const m of level.movers || []) G.physics.addMover(m);
      const sp = level.floors?.[floor]?.spawn || level.spawn; cp.pos.copy(sp.pos); cp.yaw = sp.yaw || 0;
      for (const s of G.systems) s.levelStart?.(level);
      for (const def of level.entities || []) G.spawn(def);
      G.player.teleport(cp.pos, cp.yaw); G.cam?.snap?.();
      if (!G.TEST) { G.loading = true; try { await G.art.compile?.(); } catch (e) { console.warn('compile', e); } finally { G.loading = false; } }
      G.events.emit('level:start', { id, level }); G.events.emit('floor', { floor, phase, first: true });
      if (!keepState) game.setState('playing');
      return level;
    },
    setFloor(i) { if (i === game.floor) return; game.floor = i; G.events.emit('floor', { floor: i, phase: game.phase }); },
    setPhase(p) { if (p === game.phase) return; game.phase = p; G.events.emit('phase', { phase: p }); },
    setCheckpoint(pos, yaw = 0) { cp.pos.copy(pos); cp.yaw = yaw; G.events.emit('checkpoint', { pos: cp.pos }); },
    ring(type, value, n = 1) { const s = game.stats; s.till += value; s.broken += n; s.items[type] = (s.items[type] || 0) + n; },   // stock calls this for every breakage
    die(reason) { if (game.state !== 'playing') return; game.stats.falls++; game.setState('dead'); game._respawn = 1.2; G.events.emit('player:death', { reason, pos: G.player.pos.clone() }); },
    finish() { const b = G.save.data.best, s = game.stats; b.till = Math.max(b.till || 0, s.till); b.time = Math.min(b.time || 1e9, s.time); b.cup = Math.min(b.cup ?? 9, s.cupCracks); b.done = true; G.save.write(); game.setState('ending'); G.events.emit('ending', { stats: s }); },
    step(dt) {
      if (game.state === 'playing') game.stats.time += dt;
      if (game.state === 'dead' && (game._respawn -= dt) <= 0) { G.player.teleport(cp.pos, cp.yaw); G.player.revive(); G.cam?.snap?.(); game.setState('playing'); G.events.emit('player:respawn', {}); }
    },
  };
  return game;
}
