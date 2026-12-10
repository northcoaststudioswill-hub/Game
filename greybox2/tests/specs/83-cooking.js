// Cooking: what grows (vegetables, apples, honey, herbs) cooks at a campfire into food that heals and sells for more.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'the campfire cooks the best food she has the makings of', config: base([{ type: 'decor', kind: 'campfire', at: [0, 3] }, { type: 'garden', kind: 'herbs', area: [6, -4, 14, 2] }], { modules: { health: true } }), run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => {
      const k = greybox.kit, I = greybox.gb.interact.LIST, cook = I.find((q) => q.name === 'Cook'), herbs = I.filter((q) => q.name === 'Herbs');
      const before = cook.when(k.hero);
      k.giveGood('apple', 2); k.giveGood('honey', 1); k.giveGood('vegetable', 2);
      const p1 = cook.prompt(); cook.use(k.hero); const p2 = cook.prompt(); cook.use(k.hero); const after = cook.when(k.hero);
      herbs[0].use(k.hero); const g = k.goods();
      return { before, p1, p2, after, g, herbs: herbs.length, fire: greybox.gb.economy.RECIPES.filter((q) => q.at === 'fire').map((q) => q.make), pieHeal: greybox.gb.economy.GOODS.pie.heal };
    });
    t.ok(!r.before && /pie/.test(r.p1) && /soup/.test(r.p2) && !r.after, 'cooks pie, then soup: ' + JSON.stringify(r));
    t.ok(r.g.pie === 1 && r.g.soup === 1 && !r.g.apple && !r.g.vegetable && r.g.herb === 2 && r.herbs >= 2, 'goods: ' + JSON.stringify(r.g));
    t.ok(r.fire.length === 4 && r.pieHeal > 50, JSON.stringify(r));
  } },
  { name: 'villagers ask for cooked food when there is a fire and the makings', config: base([{ type: 'walkers', route: [[-6, 6], [6, 6]], count: 6, opts: { talk: true } }, { type: 'decor', kind: 'campfire', at: [0, -6] }, { type: 'garden', kind: 'vegetables', area: [8, -4, 16, 2] }]), run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => { const k = greybox.kit; for (let i = 0; i < 6; i++) { k.villagerTalk(i); k.endTalk(); } return k.villagers().map((v) => v.errand && v.errand.kind === 'bring' ? v.errand.good : v.errand && v.errand.kind); });
    t.ok(r.includes('soup'), JSON.stringify(r));
  } }
] };
