// A creature someone plays: emotes on the number keys, crouch dives in water; the dog shakes off after a swim.
module.exports = { query: '?', config: { modules: { dog: true }, things: [{ type: 'pool', area: [-6, 4, 6, 16], depth: 4 }, { type: 'dog', at: [8, 0, 0] }], missions: [], triggers: [] }, tests: [
  { name: 'as a Shiba: 4 lies down, 6 shakes, 3 sits; moving gets up', run: async (t) => {
    await t.ev(() => greybox.kit.transform('shiba')); await t.step(1.2);
    const act = () => t.ev(() => greybox.kit.hero.creature.act && greybox.kit.hero.creature.act.name);
    await t.key('Digit4'); await t.step(0.2); t.ok(await act() === 'lie', 'lie');
    await t.key('Digit6'); await t.step(0.2); t.ok(await act() === 'shake', 'shake');
    await t.key('Digit3'); await t.step(0.2); t.ok(await act() === 'sit', 'sit');
    await t.hold('KeyW', 0.4); t.ok(await act() === null, 'moving gets up');
  } },
  { name: 'in the water, holding crouch dives under', run: async (t) => {
    await t.ev(() => greybox.kit.transform('shiba')); await t.step(1.2);
    await t.ev(() => greybox.kit.teleport(0, 0, 10)); await t.step(1.5);
    const y0 = await t.ev(() => greybox.kit.hero.creature.pos.y);
    await t.hold('KeyC', 1);
    t.ok(await t.ev(() => greybox.kit.hero.creature.pos.y) < y0 - 0.8, 'dived');
  } },
  { name: 'the dog shakes itself off when it climbs out of the water', run: async (t) => {
    await t.ev(() => { const d = greybox.kit.dogs()[0]; greybox.gb.motion.teleport(d, 0, 0, 10); greybox.kit.teleport(0, 0, 0); });
    let shook = false;
    for (let i = 0; i < 30 && !shook; i++) { await t.step(0.25); shook = await t.ev(() => { const a = greybox.kit.dogs()[0].creature.act; return !!a && a.name === 'shake'; }); }
    t.ok(shook, 'shook off the water');
  } }
] };
