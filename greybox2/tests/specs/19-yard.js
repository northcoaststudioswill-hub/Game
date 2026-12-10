// The training yard content pack: v22's yard as things, on when a game asks for it.
module.exports = { query: '?', config: { modules: { yard: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'the yard is placed, and stays out of the game file', run: async (t) => {
    const r = await t.ev(() => ({ n: greybox.kit.yardThings().length, pools: greybox.gb.level.POOLS.length, saved: greybox.kit.exportGame().things.length, movers: greybox.gb.level.MOVERS.length }));
    t.ok(r.n > 100 && r.pools === 2 && r.saved === 0 && r.movers === 2, 'placed: ' + JSON.stringify(r));
  } },
  { name: 'up the stairs onto the 2 m deck', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(6, 0, 2.5)); await t.step(0.3);
    await t.hold('KeyW', 2.2);
    const p = await t.ev(() => greybox.kit.hero.state.pos.toArray());
    t.ok(p[1] > 1.9 && p[2] > 7.4, 'on the deck: ' + p.map((v) => v.toFixed(2)));
  } },
  { name: 'the lake is deep enough to swim and dive in', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(32, 0, 20)); await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.hero.state.swim), 'swimming in the lake');
  } },
  { name: 'the trampoline throws her high', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-25, 1.5, 6));
    let top = 0;
    for (let i = 0; i < 40; i++) { await t.step(0.05); top = Math.max(top, await t.ev(() => greybox.kit.hero.state.pos.y)); }
    t.ok(top > 4, 'bounced to ' + top.toFixed(2));
  } },
  { name: 'the elevator carries her up to its deck', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(8, 0.5, -15));
    await t.step(6);
    const y = await t.ev(() => greybox.kit.hero.state.pos.y);
    t.ok(y > 6, 'riding up: ' + y.toFixed(2));
  } }
] };
