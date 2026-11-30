// Interiors (walk in, the storeys above hide, doors swing) and goals (rings and flags).
const CFG = { things: [
  { type: 'interior', preset: 'walkup', at: [10, -10], floors: 3 },
  { type: 'ring', at: [0, 1.2, -4], r: 1.5 },
  { type: 'flag', at: [-6, 0, 0] },
  { type: 'flag', at: [-9, 0, 0] }
], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'walk in through the door: inside, the floors above are hidden; the stairs go up', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(22.3, 0, -12)); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.inside()) === null, 'outside');
    const open0 = await t.ev(() => greybox.gb.interiors.DOORS[0] && greybox.gb.interiors.DOORS.reduce((m, d) => Math.max(m, d.open), 0));
    await t.hold('KeyW', 0.9);
    const r = await t.ev(() => { const I = greybox.gb.interiors.INTERIORS[0]; return { inside: greybox.kit.inside(), hidden: I.meshes.filter((e) => !e.m.visible).length, door: greybox.gb.interiors.DOORS.reduce((m, d) => Math.max(m, d.open), 0) }; });
    t.ok(r.inside === 'walk-up' && r.hidden > 10, 'inside, upper storeys hidden: ' + JSON.stringify(r));
    t.ok(r.door > 0.5 && r.door > open0, 'the door swung open');
    // up the switchback stairs to the next storey
    await t.ev(() => greybox.kit.teleport(21.7, 0, -9.2)); await t.step(0.2);
    await t.hold('KeyW', 2.5);
    const y = await t.ev(() => greybox.kit.hero.state.pos.y);
    t.ok(y > 1.5, 'climbing the stairs: y ' + y.toFixed(2));
  } },
  { name: 'pass through a ring and reach the flags: counted, and the last one cheers', run: async (t) => {
    await t.ev(() => greybox.kit.clearGoals());
    await t.ev(() => greybox.kit.teleport(0, 0, -2.5)); await t.step(0.2);
    await t.hold('KeyS', 0.6);
    t.ok(await t.ev(() => greybox.kit.goals().rings) === 1, 'the ring');
    await t.ev(() => greybox.kit.teleport(-6, 0, 0.4)); await t.step(0.3);
    await t.ev(() => greybox.kit.teleport(-9, 0, 0.4)); await t.step(0.3);
    const g = await t.ev(() => greybox.kit.goals());
    t.ok(g.flags === 2 && g.totalFlags === 2, 'both flags: ' + JSON.stringify(g));
  } }
] };
