// Game flow: states, level loading, checkpoints, run stats. Owned by the Leader.
import * as THREE from 'three';
export const LEVELS = ['mesas', 'wrecks', 'deep', 'cathedral', 'hermit'];
export const BONUS = ['peal'];   // opens after the credits, outside the unlock order
export function createGame(G) {
  G.BONUS = BONUS;
  const cp = { pos: new THREE.Vector3(), yaw: 0 };
  const game = {
    state: 'boot',               // boot | title | playing | paused | dead | cutscene | clear | ending
    levelId: null, level: null, checkpoint: cp,
    stats: { pearls: 0, pearlsTotal: 0, relics: [false, false, false], time: 0, deaths: 0, bestChain: 0 },
    setState(s) { if (s === game.state) return; const from = game.state; game.state = s; G.events.emit('state', { state: s, from }); },
    async startLevel(id, { keepState = false } = {}) {
      const shapes = new Set(); G.scene.traverse(o => { if (o.geometry) shapes.add(o.geometry); });   // creatures and dressing leave the scene but not the graphics card: 47 shapes at every change of place (tools/gate-back.mjs)
      G.events.emit('level:unload', { id: game.levelId });
      for (const s of G.systems) s.levelEnd?.();
      for (const e of [...G.entities]) G.removeEntity(e);
      G.targets.clear();
      if (game.level) { G.scene.remove(game.level.root); game.level.root.traverse(o => o.geometry?.dispose()); }
      game.levelId = id; G.time.scale = 1; G.time.freeze = 0;
      game.stats = { pearls: 0, pearlsTotal: 0, relics: [false, false, false], time: 0, deaths: 0, bestChain: 0 };
      const level = game.level = await G.world.build(id);      // {id,name,root,spawn:{pos,yaw},killY,mood,colliders,movers,entities:[defs]}
      G.scene.add(level.root); level.root.updateMatrixWorld(true);
      G.physics.setStatic(level.colliders);
      for (const m of level.movers || []) G.physics.addMover(m);
      cp.pos.copy(level.spawn.pos); cp.yaw = level.spawn.yaw || 0;
      for (const s of G.systems) s.levelStart?.(level);
      for (const def of level.entities || []) G.spawn(def);
      G.player.teleport(cp.pos, cp.yaw); G.cam?.snap?.();
      if (!G.TEST) { G.loading = true; try { await G.art.compile?.(); } catch (e) { console.warn('compile', e); } finally { G.loading = false; } }   // compile shaders off the main thread before the first draw
      G.scene.traverse(o => { if (o.geometry) shapes.delete(o.geometry); }); for (const g of shapes) g.dispose();   // whoever is still wanted is laid on the card again by itself
      G.events.emit('level:start', { id, level });
      if (!keepState) game.setState('playing');
      return level;
    },
    setCheckpoint(pos, yaw = 0) { cp.pos.copy(pos); cp.yaw = yaw; G.events.emit('checkpoint', { pos: cp.pos }); },
    die(reason) {
      if (game.state !== 'playing') return;
      game.stats.deaths++; game.setState('dead'); G.events.emit('player:death', { reason, pos: G.player.pos.clone() });
      game._respawn = 1.1;
    },
    collect(kind, i) {
      if (kind === 'pearl') game.stats.pearls++; else if (kind === 'relic') game.stats.relics[i] = true;
      G.events.emit('collect', { kind, index: i, pearls: game.stats.pearls });
    },
    completeLevel() {
      if (game.state !== 'playing' && game.state !== 'cutscene') return;
      if (G.journey?.far()) return void G.events.emit('level:done', { id: game.levelId });   // a level behind a door leads back into the town
      const n = LEVELS.indexOf(game.levelId), S = G.save.data, old = S.levels[game.levelId] || {}, st = game.stats;
      S.levels[game.levelId] = { done: true, pearls: Math.max(old.pearls || 0, st.pearls), pearlsTotal: st.pearlsTotal, relics: st.relics.map((r, i) => r || !!old.relics?.[i]), time: Math.min(old.time || 1e9, st.time), chain: Math.max(old.chain || 0, st.bestChain) };
      S.unlocked = Math.max(S.unlocked, Math.min(LEVELS.length, n + 2)); G.save.write();
      game.setState(n === LEVELS.length - 1 ? 'ending' : 'clear');
      G.events.emit('level:clear', { id: game.levelId, stats: st, next: LEVELS[n + 1] || null });
    },
    step(dt) {
      if (game.state === 'playing') game.stats.time += dt;
      if (game.state === 'dead' && (game._respawn -= dt) <= 0) {
        G.player.teleport(cp.pos, cp.yaw); G.player.revive(); G.cam?.snap?.(); game.setState('playing'); G.events.emit('player:respawn', {});
      }
    },
  };
  return game;
}
