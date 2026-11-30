// Economy: money and goods, pickups, loot from enemies, shops, crafting, and the save keeping it all.
const CFG = { modules: { health: true }, economy: { currency: 'Gold', start: 5, goods: { potion: { label: 'Potion', price: 10, heal: 40 } } },
  things: [{ type: 'pickup', what: 'coin', at: [0, 0, 3], n: 7 }, { type: 'pickup', what: 'herb', at: [3, 0, 0], n: 2 },
    { type: 'shop', at: [-6, 0, 0], yaw: Math.PI / 2, name: 'Market', sells: ['potion', 'bat'] }, { type: 'workbench', at: [6, 0, -6] },
    { type: 'enemy', kind: 'brute', at: [0, 0, -12], route: [] }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'walking over a coin pile and some herbs fills the wallet and the pouch', run: async (t) => {
    t.ok(await t.ev(() => greybox.kit.money()) === 5, 'starts with 5');
    await t.ev(() => greybox.kit.teleport(0, 0, 3)); await t.step(0.3);
    await t.ev(() => greybox.kit.teleport(3, 0, 0)); await t.step(0.3);
    const r = await t.ev(() => ({ m: greybox.kit.money(), g: greybox.kit.goods(), hud: document.querySelector('#hud .counter') && document.querySelector('#hud .counter').textContent }));
    t.ok(r.m === 12 && r.g.herb === 2, JSON.stringify(r));
    t.ok(/Gold\s*12/.test(r.hud), 'the corner shows it: ' + r.hud);
  } },
  { name: 'two herbs make a potion at the workbench; a potion heals', run: async (t) => {
    await t.ev(() => greybox.kit.giveGood('herb', 2));
    t.ok(await t.ev(() => greybox.kit.canCraft('potion')), 'can craft');
    t.ok(await t.ev(() => greybox.kit.craft('potion')) && (await t.ev(() => greybox.kit.goods())).potion === 1, 'made a potion');
    t.ok(!(await t.ev(() => greybox.kit.canCraft('potion'))), 'out of herbs');
    await t.ev(() => greybox.kit.damage(null, 50)); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.useGood('potion')), 'drank it');
    t.ok(await t.ev(() => greybox.kit.health().hp) === 90, 'healed to 90');
  } },
  { name: 'the shop opens from its counter; buy an item, sell a good back', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-4.6, 0, 0); greybox.kit.hero.state.yaw = -Math.PI / 2; }); await t.step(0.3);
    await t.key('KeyE'); await t.step(0.2);
    t.ok(await t.ev(() => !document.getElementById('shopSheet').hidden), 'the shop sheet is open');
    await t.ev(() => greybox.kit.giveGood('gem', 1));
    const r = await t.ev(() => { greybox.kit.earn(7); const a = greybox.kit.buy('potion'); const b = greybox.kit.money(); const s = greybox.kit.sell('gem'); return { a, b, s, m: greybox.kit.money(), inv: greybox.kit.inventory() }; });
    t.ok(r.a && r.b === 2 && r.s && r.m === 14, JSON.stringify(r));
    t.ok(!(await t.ev(() => greybox.kit.buy('bat'))), 'cannot afford the bat');
    await t.ev(() => { greybox.kit.earn(20); greybox.kit.buy('bat'); greybox.kit.closeShop(); });
    t.ok((await t.ev(() => greybox.kit.inventory())).includes('bat'), 'the bat is hers');
  } },
  { name: 'a fallen brute drops coins that fly to her', run: async (t) => {
    const before = await t.ev(() => greybox.kit.money());
    await t.ev(() => { const e = greybox.kit.enemies()[0].c; greybox.kit.kill(e); });
    await t.step(1.2);
    const n = await t.ev(() => greybox.kit.pickups().filter((p) => p.what === 'coin').length);
    t.ok(n >= 1, n + ' coin pieces on the ground');
    const at = await t.ev(() => greybox.kit.enemies()[0].c.state.pos.toArray());
    await t.ev((a) => greybox.kit.teleport(a[0], 0, a[2]), at); await t.step(1.5);
    for (const p of await t.ev(() => greybox.kit.pickups().filter((q) => q.what === 'coin').map((q) => q.at))) { await t.ev((a) => greybox.kit.teleport(a[0], a[1], a[2]), p); await t.step(0.6); }
    t.ok(await t.ev(() => greybox.kit.money()) >= before + 6, 'picked up the loot');
  } },
  { name: 'the save keeps the wallet and the pouch', run: async (t) => {
    await t.ev(() => { greybox.kit.giveGood('scrap', 3); greybox.kit.save('eco'); });
    const m = await t.ev(() => greybox.kit.money());
    await t.ev(() => { greybox.kit.spend(greybox.kit.money()); greybox.kit.takeGood('scrap', 3); });
    t.ok(await t.ev(() => greybox.kit.money()) === 0, 'spent');
    await t.ev(() => greybox.kit.load('eco')); await t.step(0.1);
    const r = await t.ev(() => ({ m: greybox.kit.money(), g: greybox.kit.goods() }));
    t.ok(r.m === m && r.g.scrap === 3, JSON.stringify(r) + ' vs ' + m);
    await t.ev(() => greybox.kit.clearSave('eco'));
  } }
] };
