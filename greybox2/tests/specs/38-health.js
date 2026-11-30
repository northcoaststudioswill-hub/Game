// Health: hits and falls hurt, hazards burn, hearts heal, invincibility after a hit, death and coming back.
const CFG = { modules: { health: true }, health: { players: 100, others: 40, respawn: 2 },
  things: [{ type: 'character', design: { name: 'Guard', body: 'man' }, at: [0, 0, -3], brain: 'idle' },
    { type: 'box', at: [10, 0, 10], size: [3, 12, 3] }, { type: 'hazard', area: [-12, -2, -8, 2], kind: 'fire', dps: 40 }, { type: 'heart', at: [6, 0, 0], amount: 30 },
    { type: 'checkpoint', at: [0, 0, 6], id: 'cp' }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'a knock hurts, a heavy one more; right after, she is invincible for a moment', run: async (t) => {
    await t.step(0.2);
    const r = await t.ev(() => {
      const h = greybox.kit.hero, M = greybox.gb.motion;
      M.knock(h, 1, 0, false); const a = greybox.kit.health().hp;
      M.knock(h, 1, 0, true); const b = greybox.kit.health().hp;   // inside the invincible moment: nothing
      greybox.test.step(70); M.knock(h, 1, 0, true); greybox.test.step(5); const c = greybox.kit.health().hp;
      return { a, b, c };
    });
    t.ok(r.a === 92 && r.b === 92 && r.c === 72, 'hp: ' + JSON.stringify(r));
  } },
  { name: 'a fall from 12 m hurts; fire burns while she stands in it; a heart heals', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(10, 12.1, 10)); await t.step(0.3);
    await t.hold('KeyW', 1.5); await t.step(1.5);
    const fall = await t.ev(() => greybox.kit.health().hp);
    t.ok(fall < 100 && fall > 0, 'the fall hurt: ' + fall);
    await t.ev(() => { greybox.kit.heal(); greybox.kit.teleport(-10, 0, 0); }); await t.step(1);
    const fire = await t.ev(() => greybox.kit.health().hp);
    t.ok(fire < 70 && fire > 50, 'burning in the fire for a second: ' + fire);
    await t.ev(() => greybox.kit.teleport(6, 0, 0)); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.health().hp) > fire + 25, 'the heart healed her');
  } },
  { name: 'at 0 she goes down, then comes back at the checkpoint with full health', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0, 6)); await t.step(0.5);   // touches the checkpoint
    await t.ev(() => { greybox.kit.teleport(4, 0, -6); greybox.kit.kill(); }); await t.step(0.5);
    const d = await t.ev(() => ({ dead: greybox.kit.health().dead, limp: greybox.kit.hero.rd.on }));
    t.ok(d.dead && d.limp, 'down: ' + JSON.stringify(d));
    await t.step(2.5);
    const r = await t.ev(() => ({ h: greybox.kit.health(), pos: greybox.kit.hero.state.pos.toArray(), limp: greybox.kit.hero.rd.on }));
    t.ok(!r.h.dead && r.h.hp === 100 && !r.limp && Math.hypot(r.pos[0], r.pos[2] - 6) < 1, 'back at the checkpoint: ' + JSON.stringify(r));
  } },
  { name: 'others die and stay down: a guard kicked to 0', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0, -1.8)); await t.step(0.2);
    for (let i = 0; i < 8; i++) { await t.ev(() => { const g = greybox.kit.characters().find((c) => c.name === 'Guard'); greybox.gb.motion.knock(g, 0, -1, true); }); await t.step(0.4); }
    const r = await t.ev(() => greybox.kit.health(greybox.kit.characters().find((c) => c.name === 'Guard')));
    t.ok(r.dead, 'the guard is down: ' + JSON.stringify(r));
    await t.step(5);
    t.ok(await t.ev(() => greybox.kit.health(greybox.kit.characters().find((c) => c.name === 'Guard')).dead), 'and stays down');
  } }
] };
