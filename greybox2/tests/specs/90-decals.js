// Decals: footprints in snow, sand and mud; scorch marks where blasts land; old ones fade away.
module.exports = { query: '?', tests: [
  { name: 'walking on a snow floor leaves prints; on plain ground none', config: { missions: [], triggers: [], things: [{ type: 'floor', area: [-4, -20, 4, 0], material: 'snow' }] }, run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0, -2)); await t.step(2.5);
    await t.hold('KeyW', 0.1);
    await t.ev(() => { greybox.kit.hero.state.yaw = Math.PI; }); await t.hold('KeyS', 1.6);
    const a = await t.ev(() => ({ n: greybox.kit.decalCount().prints, soft: !!greybox.gb.decals.softAt(0, -5), hard: !!greybox.gb.decals.softAt(10, 10) }));
    t.ok(a.soft && !a.hard, 'snow here, not there: ' + JSON.stringify(a));
    await t.ev(() => { for (let i = 0; i < 6; i++) greybox.gb.emit('footfall', { x: 0, y: 0, z: -5 - i }, 1); });
    const b = await t.ev(() => greybox.kit.decalCount().prints);
    await t.ev(() => greybox.gb.emit('footfall', { x: 10, y: 0, z: 10 }, 1));
    const c = await t.ev(() => greybox.kit.decalCount().prints);
    t.ok(b >= 6 && c === b, 'prints: ' + JSON.stringify([a.n, b, c]));
  } },
  { name: 'a blast leaves a scorch that fades', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    await t.ev(() => greybox.gb.emit('blast', 3, 3, 2));
    const a = await t.ev(() => greybox.kit.decalCount().round);
    await t.step(65);
    const b = await t.ev(() => greybox.kit.decalCount().round);
    t.ok(a === 1 && b === 0, 'scorch: ' + a + ' then ' + b);
  } }
] };
