// Game flow. Owned by the Leader. One building, two phases: 'up' (smash your way to the cup) and 'down' (carry it out whole).
import * as THREE from 'three';
export function createGame(G) {
  const cp = { pos: new THREE.Vector3(), yaw: 0 };
  const fresh = () => ({ till: 0, broken: 0, foes: 0, falls: 0, time: 0, bestRampage: 0, items: {}, lots: [], cupCracks: 0 });   // items: {type: count} for the receipt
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
    finish() { const b = G.save.data.best, s = game.stats; b.till = Math.max(b.till || 0, s.till); b.time = Math.min(b.time || 1e9, s.time); b.cup = Math.min(b.cup ?? 9, s.cupCracks); b.done = true; G.save.data.run = null; G.save.write(); game.setState('ending'); G.events.emit('ending', { stats: s }); },
    // ---- carry on later (Echo). Saved at every carpet and when the cup is lifted; everything broken stays broken.
    restoring: false,
    saveRun() {
      if (game.levelId !== 'store' || game.restoring || G.sale?.active || !['playing', 'cutscene'].includes(game.state)) return; const c = G.player.cup || {}, e = [...(G.foes?.encounters || [])].filter(x => x.state === 'clear').map(x => x.id);
      G.save.data.run = { v: 1, floor: Math.max(0, Math.min(4, Math.round(cp.pos.y / 11))), phase: game.phase, cp: [cp.pos.x, cp.pos.y, cp.pos.z, cp.yaw], stats: JSON.parse(JSON.stringify(game.stats)), stock: G.stock.state?.(), bills: G.world.bills?.slice(), centres: [0, 1, 2, 3, 4].filter(f => G.centreBroken?.(f)), fights: e, cup: c.held ? { cracks: c.cracks, breaks: c.breaks } : null, health: G.player.health }; G.save.write();
    },
    async resume(run = G.save.data.run) {
      if (!run) return game.load('store'); await game.load('store', { floor: run.floor, phase: run.phase, keepState: true }); game.restoring = true;
      try {
        const ok = !run.stock || G.stock.restore?.(run.stock) !== false; if (!ok) {   // the shop was refitted since that visit: break the same centrepieces and about as much stock, so nobody is locked in by an update
          console.warn('the shop has changed since this visit was saved: breaking about as much'); const its = G.stock.items, cs = run.centres || [0, 1, 2, 3, 4].filter(f => run.phase === 'down' || f < run.floor); for (const i of its) if (i.alive && cs.some(f => i.tag === 'centre' + f)) G.stock.smash(i, { quiet: true });
          const loose = its.filter(i => i.alive && !i.tag && !i.D.w && (run.phase === 'down' || i.pos.y < run.floor * 11 + 9)), want = Math.min(loose.length * .6, run.stats.broken * .8); for (let n = 0; n < want; n++) { const i = loose[Math.random() * loose.length | 0]; if (i.alive) G.stock.smash(i, { quiet: true }); }
        }
        for (const e of G.foes?.encounters || []) if (run.fights?.includes(e.id)) e.skip?.();
        cp.pos.set(run.cp[0], run.cp[1], run.cp[2]); cp.yaw = run.cp[3]; G.player.teleport(cp.pos, cp.yaw);
        const paid = () => { G.world.step?.(.4); G.world.restoreBills?.([0, 1, 2, 3, 4].map(f => Math.max(run.bills?.[f] || 0, run.phase === 'down' || f < run.floor ? G.world.quota?.[f] || 0 : 0))); G.world.step?.(.4); };
        for (let i = 0; i < 200; i++) { if (i === 8 || i === 20) paid(); G.time.t += .025; for (const e of [...G.entities]) if (G.entities.has(e)) e.step?.(.025); G.stock.step?.(.025); }   // the building catches up: centrepieces, gates, stages
        if (G.art.paint) { let n = 0; for (const it of G.stock.items || []) if (!it.alive && it.D && n < 1500 && (it.D.w || it.i % 3 === 0)) { n++; G.art.paint(it.pos0 || it.pos, .5 + Math.random() * .5, it.D.colour); } }
        if (run.cup) { G.player.cup.take?.(); G.player.cup.cracks = run.cup.cracks; G.player.cup.breaks = run.cup.breaks; } G.player.health = Math.max(2, Math.min(G.player.maxHealth, run.health || 4));
        game.stats = Object.assign(fresh(), JSON.parse(JSON.stringify(run.stats))); game.phase = run.phase; game.floor = run.floor; cp.pos.set(run.cp[0], run.cp[1], run.cp[2]); cp.yaw = run.cp[3]; G.player.teleport(cp.pos, cp.yaw); G.time.freeze = 0; G.cam?.snap?.();
      } finally { game.restoring = false; }
      G.events.emit('resume', { run }); game.setState('playing');
    },
    step(dt) {
      if (game.state === 'playing') game.stats.time += dt;
      if (game.state === 'dead' && (game._respawn -= dt) <= 0) { G.player.teleport(cp.pos, cp.yaw); G.player.revive(); G.cam?.snap?.(); game.setState('playing'); G.events.emit('player:respawn', {}); }
    },
  };
  for (const e of ['checkpoint', 'cup:take']) G.events.on(e, () => game.saveRun());
  return game;
}
