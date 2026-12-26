// Game flow. Owned by the Leader. One open plain, three walkers in any order, one ending.
import * as THREE from 'three';
export function createGame(G) {
  const cp = { pos: new THREE.Vector3(), yaw: 0 };
  const fresh = () => ({ time: 0, deaths: 0, loops: 0, biggest: 0, longest: 0, caught: {}, walkers: [] });
  const game = {
    state: 'boot',               // boot | title | playing | paused | dead | cutscene | ending
    levelId: null, level: null, checkpoint: cp, stats: fresh(), sun: 1,   // sun 1 = first evening light, 0 = on the horizon
    setState(s) { if (s === game.state) return; const from = game.state; game.state = s; G.events.emit('state', { state: s, from }); },
    async load(id, { at = null, walkers = 0, keepState = false, keepStats = false } = {}) {
      G.events.emit('level:unload', { id: game.levelId }); for (const s of G.systems) s.levelEnd?.(); for (const e of [...G.entities]) G.removeEntity(e);
      if (game.level) G.scene.remove(game.level.root); G.time.scale = 1; G.time.freeze = 0; game.levelId = id; if (!keepStats) game.stats = fresh(); game.sun = 1 - walkers * .3;
      const level = game.level = await G.world.build(id); G.scene.add(level.root); level.root.updateMatrixWorld(true);   // shape: see ARCHITECTURE.md
      G.physics.setStatic(level.colliders); for (const m of level.movers || []) G.physics.addMover(m);
      const sp = level.places?.find(p => p.name === at) || level.spawn; cp.pos.copy(sp.pos); cp.yaw = sp.yaw || 0;
      for (const s of G.systems) s.levelStart?.(level); for (const def of level.entities || []) G.spawn(def);
      for (let i = 0; i < walkers; i++) G.foes.fell?.(i);          // debug and resume: this many already lie down
      cp.pos.y = G.ground.height(cp.pos.x, cp.pos.z) + .05; G.player.teleport(cp.pos, cp.yaw); G.cam?.snap?.();
      if (!G.TEST) { G.loading = true; try { await G.art.compile?.(); } catch (e) { console.warn('compile', e); } finally { G.loading = false; } }
      G.events.emit('level:start', { id, level }); G.events.emit('sun', { v: game.sun }); if (!keepState) game.setState('playing'); return level;
    },
    setCheckpoint(pos, yaw = 0) { cp.pos.copy(pos); cp.yaw = yaw; G.events.emit('fire', { pos: cp.pos }); },
    down(name) { if (game.stats.walkers.includes(name)) return; game.stats.walkers.push(name); game.sun = 1 - game.stats.walkers.length * .3; G.events.emit('walker:down', { name }); G.events.emit('sun', { v: game.sun }); },
    die() {   // she turns to salt: the statue stays, you wake at the last fire
      if (game.state !== 'playing' || G.night?.on) return; game.stats.deaths++; const p = G.player, s = { x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: p.yaw, state: p.lastState || 'skate' };
      (G.save.data.statues ??= []).push(s); if (G.save.data.statues.length > 24) G.save.data.statues.shift(); G.save.write(); game.setState('dead'); game._respawn = 3.2; G.events.emit('statue', { pos: p.pos.clone(), s });
    },
    finish() { const b = G.save.data.best; G.save.data.run = null; b.done = true; b.time = Math.min(b.time || 1e9, game.stats.time); G.save.write(); game.setState('ending'); G.events.emit('ending', { stats: game.stats }); },
    // ---- go on later (Echo): saved at every fire and whenever a walker lies down. The ground you made stays made.
    restoring: false,
    saveRun() { if (game.levelId !== 'plain' || game.restoring || G.night?.on || !['playing', 'cutscene'].includes(game.state)) return; G.save.data.run = { v: 1, cp: [cp.pos.x, cp.pos.y, cp.pos.z, cp.yaw], stats: JSON.parse(JSON.stringify(game.stats)), ground: G.ground.save?.() }; G.save.write(); },
    async resume(run = G.save.data.run) {
      if (!run) return game.load('plain'); await game.load('plain', { keepState: true }); game.restoring = true;
      try {
        G.ground.load?.(run.ground); for (const n of run.stats.walkers) G.foes.walkers?.find(w => w.name === n)?.fell?.();
        game.stats = Object.assign(fresh(), JSON.parse(JSON.stringify(run.stats))); game.sun = 1 - run.stats.walkers.length * .3; cp.pos.set(run.cp[0], Math.max(run.cp[1], G.ground.height(run.cp[0], run.cp[2]) + .05), run.cp[2]); cp.yaw = run.cp[3]; G.player.teleport(cp.pos, cp.yaw); G.time.freeze = 0; G.cam?.snap?.();
      } finally { game.restoring = false; }
      G.events.emit('sun', { v: game.sun }); G.events.emit('resume', { run }); game.setState('playing');
    },
    step(dt) {
      if (game.state === 'playing') game.stats.time += dt;
      if (game.state === 'dead' && (game._respawn -= dt) <= 0) { G.player.teleport(cp.pos, cp.yaw); G.player.revive(); G.cam?.snap?.(); game.setState('playing'); G.events.emit('player:respawn', {}); }
    },
  };
  for (const e of ['fire', 'walker:down', 'left']) G.events.on(e, () => game.saveRun());
  return game;
}
