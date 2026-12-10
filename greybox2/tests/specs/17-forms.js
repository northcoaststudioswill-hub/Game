// Shapeshifting: a person becomes a creature with a morph, moves as one, and comes back; her things wait in a pile.
module.exports = { query: '?boot=blank', tests: [
  { name: 'N turns her into a Shiba with a morph, and she runs as one', run: async (t) => {
    await t.step(0.3);
    await t.key('KeyN');
    const mid = await t.ev(() => ({ morph: !!greybox.kit.hero.morph, form: greybox.kit.form(), vis: greybox.kit.hero.rig.visible }));
    t.ok(mid.morph && mid.form === 'shiba' && !mid.vis, 'morphing into a shiba: ' + JSON.stringify(mid));
    await t.step(1);
    t.ok(await t.ev(() => !greybox.kit.hero.morph && greybox.kit.hero.rig.visible), 'the morph finished');
    const x0 = await t.ev(() => greybox.kit.hero.state.pos.z);
    await t.hold(['KeyW', 'ShiftLeft'], 1);
    t.ok(await t.ev(() => greybox.kit.hero.state.pos.z) - x0 > 3, 'galloping');
  } },
  { name: 'U brings her back; her bat waits in a pile and comes back to her', run: async (t) => {
    await t.ev(() => greybox.kit.give('bat')); await t.step(0.2);
    await t.key('KeyN'); await t.step(1);
    const r = await t.ev(() => ({ form: greybox.kit.form(), world: greybox.kit.worldItems().length }));
    t.ok(r.form === 'shiba' && r.world === 1, 'the bat dropped: ' + JSON.stringify(r));
    await t.key('KeyU'); await t.step(1);
    const r2 = await t.ev(() => ({ form: greybox.kit.form(), held: greybox.kit.held(), joints: greybox.kit.hero.jointList.length }));
    t.ok(r2.form === 'human' && r2.held === 'bat' && r2.joints === 81, 'herself, bat back in hand: ' + JSON.stringify(r2));
  } },
  { name: 'every form in turn, and a flying one flies', run: async (t) => {
    const seen = [];
    for (let i = 0; i < 6; i++) { await t.key('KeyN'); await t.step(1); seen.push(await t.ev(() => greybox.kit.form())); }
    t.ok(seen.join(',') === 'shiba,spider,rat,snake,eagle,ocelot', 'all six: ' + seen.join(','));
    await t.key('Space'); await t.step(0.3); await t.key('Space'); await t.down('Space'); await t.step(1.5); await t.up('Space');
    t.ok(await t.ev(() => greybox.kit.hero.state.state === 'fly' && greybox.kit.hero.state.pos.y > 2), 'the ocelot flies');
  } }
] };
