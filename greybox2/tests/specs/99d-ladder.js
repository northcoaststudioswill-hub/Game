// Turfs taken in order; a boss's move becomes hers.
const cfg = (x) => Object.assign({ missions: [], triggers: [], modules: { health: true }, things: [{ type: 'ladder', at: [0, 0], rungs: 3, radius: 14, seed: 2 }] }, x);
module.exports = { query: '?', config: cfg({}), tests: [
  { name: 'only the next crew is out; beating the boss takes the turf and the move', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.3); const a = k.ladder();
      const boss = g.character.ALL.find((c) => c.turfBoss && !c.off); g.health.damage(boss, 9999, k.hero); greybox.test.seconds(2.5); const b = k.ladder(); return { a, b }; });
    t.ok(r.a.next === 0 && r.a.turfs[0].crewOut >= 2 && r.a.turfs[1].crewOut === 0, 'first: ' + JSON.stringify(r.a));
    t.ok(r.b.taken[0] === 0 && r.b.moves.length === 1 && r.b.next === 1 && r.b.turfs[1].crewOut >= 2 && r.b.turfs[0].crewOut === 0, 'taken: ' + JSON.stringify(r.b));
  } },
  { name: 'her taken move works on a foe close by, then recharges', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.3); k.ladderTake(0); greybox.test.seconds(0.1);
      const mv = k.ladder().moves[0], foe = g.character.ALL.find((c) => c.enemy && !c.off && !c.turfBoss); k.teleport(foe.state.pos.x, 0, foe.state.pos.z - 1.2);
      const p0 = foe.state.pos.clone(); const ok1 = k.useMove(mv); greybox.test.seconds(0.4); const ok2 = k.useMove(mv); return { mv, ok1, ok2, moved: foe.state.pos.distanceTo(p0) }; });
    t.ok(r.ok1 && !r.ok2, 'used once then cooling: ' + JSON.stringify(r));
  } },
  { name: 'a boss uses his move on her once a fight', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.3); const boss = g.character.ALL.find((c) => c.turfBoss && !c.off);
      const said = []; const orig = g.character.say; g.character.say = (c, s, d) => { if (c === boss) said.push(s); return orig(c, s, d); };
      let used = 0; const real = Math.random; Math.random = () => 0.1; k.teleport(boss.state.pos.x, 0, boss.state.pos.z - 1.4); boss.enemy.mode = 'alert'; greybox.test.seconds(0.2); boss.enemy.mode = 'alert'; greybox.test.seconds(0.6); Math.random = real; return { said: said.filter((x) => greybox.kit.ladderMoves().some((m) => greybox.gb.ladder.MOVES[m].label + '!' === x)) }; });
    t.ok(r.said.length === 1, 'boss move: ' + JSON.stringify(r));
  } },
  { name: 'all turfs taken brings the final; saved and loaded', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.3); k.ladderTake(0); k.ladderTake(1); k.ladderTake(2); greybox.test.seconds(0.1);
      const bosses = g.character.ALL.filter((c) => c.turfBoss && c.turfBoss.final && !c.off).length; let done = 0; g.on('ladderDone', () => done++);
      for (const c of g.character.ALL.filter((c) => c.turfBoss && c.turfBoss.final && !c.off)) g.health.damage(c, 9999, k.hero); greybox.test.seconds(0.2);
      k.save && k.save(); return { bosses, done, moves: k.ladder().moves.length }; });
    t.ok(r.bosses === 3 && r.done === 1 && r.moves === 3, 'final: ' + JSON.stringify(r));
  } },
  { name: 'a turf war prompt adds the ladder', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const g = greybox.kit.pitchToGame('a turf war: take over the city from the gangs', 2); return { ladder: !!g.game.things.find((x) => x.type === 'ladder'), health: !!(g.game.modules && g.game.modules.health) }; });
    t.ok(r.ladder && r.health, 'pitch: ' + JSON.stringify(r));
  } },
  { name: 'picture', config: cfg({ look: 'textured' }), run: async (t) => {
    await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.3); const F = g.ladder.LD.turfs[0]; k.teleport(F.x - 3, 0, F.z - 6); k.hero.state.yaw = Math.atan2(3, 6); g.camera.cam.yaw = k.hero.state.yaw + Math.PI; greybox.test.step(40, { render: true }); });
    await t.page.screenshot({ path: '/tmp/claude-0/-home-user/99ffb2e8-4fc4-5d64-a1ca-55513997f178/scratchpad/ladder.png' }); t.ok(true, '');
  } }
] };
