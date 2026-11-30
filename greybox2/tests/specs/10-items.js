// Items: picked up, held, swung, aimed, fired and thrown, by any character; they hit props, people and breakables.
const at = (t, x, y, z, yaw) => t.ev(([x, y, z, yaw]) => { greybox.kit.teleport(x, y, z); greybox.kit.player.yaw = yaw; greybox.kit.camera.yaw = yaw + Math.PI; }, [x, y, z, yaw || 0]);
module.exports = { query: '?boot=blank', tests: [
  { name: 'pick up a bat from the floor; it sits in her hand', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'item', item: 'bat', at: [0, 0, 0.9] }));
    await at(t, 0, 0, 0); await t.step(0.3);
    t.ok(/Pick up the bat/.test(await t.ev(() => document.getElementById('prompt').textContent)), 'offered');
    await t.key('KeyE'); await t.step(0.3);
    const r = await t.ev(() => ({ held: greybox.kit.held(), parent: greybox.kit.hero.items.hand.root.parent.name }));
    t.ok(r.held === 'bat' && r.parent === 'handR', 'in her right hand: ' + JSON.stringify(r));
  } },
  { name: 'a swing knocks a crate and breaks a fence; F swings instead of kicking', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.give('bat'); k.place({ type: 'prop', kind: 'crate', at: [0.3, 0, 1.0] }); k.place({ type: 'breakable', at: [-0.6, 0, 1.1], size: [0.8, 1.4, 0.2], strength: 4 }); });
    await at(t, 0, 0, 0); await t.step(0.3);
    const c0 = await t.ev(() => greybox.kit.props()[0].pos.clone());
    for (let i = 0; i < 4; i++) { await t.key('KeyF'); await t.step(0.6); }
    const r = await t.ev(() => ({ moved: greybox.kit.props()[0].pos.distanceTo(new greybox.kit.THREE.Vector3(0.3, 0, 1)), broken: greybox.gb.levelkit.LK.breaks[0].broken, act: greybox.kit.player.act }));
    t.ok(r.moved > 0.5, 'the crate went flying: ' + r.moved.toFixed(2));
    t.ok(r.broken, 'the fence broke');
  } },
  { name: 'a bow drawn with aim and fired hits someone down range', run: async (t) => {
    await t.ev(() => { greybox.kit.give('bow'); window.__dummy = greybox.kit.makeCharacter({ body: 'man', at: [0, 0, 8], brain: (c) => { c.intent.world = true; c.intent.wx = c.intent.wz = 0; } }); });
    await at(t, 0, 0, 0); await t.step(0.3);
    await t.ev(() => { greybox.kit.camera.pitch = 0.05; });
    await t.ev(() => { greybox.gb.phase('think', () => { greybox.kit.hero.intent.aim = window.__aimNow; }); window.__aimNow = true; });
    await t.step(1.2);
    t.ok(await t.ev(() => greybox.kit.hero.items.draw) > 0.8, 'drawn');
    await t.ev(() => greybox.kit.useItem()); await t.step(1);
    const r = await t.ev(() => ({ act: __dummy.state.act && __dummy.state.act.type, rd: __dummy.rd.on, stuck: greybox.gb.items.IW.shots.some((s) => s.stuck && s.stuck.o === __dummy) }));
    t.ok(r.act === 'bonk' || r.rd || r.stuck, 'the arrow hit him: ' + JSON.stringify(r));
  } },
  { name: 'Tab cycles through what she carries, and T throws the held item', run: async (t) => {
    await t.ev(() => { greybox.kit.give('baton', false); greybox.kit.give('pipe', false); });
    await t.key('Tab'); await t.step(0.1);
    const a = await t.ev(() => greybox.kit.held());
    await t.key('Tab'); await t.step(0.1);
    const b = await t.ev(() => greybox.kit.held());
    t.ok(a && b && a !== b, 'cycled: ' + a + ' -> ' + b);
    await t.key('KeyT'); await t.step(1.5);
    const r = await t.ev(() => ({ held: greybox.kit.held(), world: greybox.kit.worldItems().length }));
    t.ok(!r.held && r.world === 1, 'thrown away: ' + JSON.stringify(r));
  } },
  { name: 'another character can carry and use items too', run: async (t) => {
    await t.ev(() => { window.__mate = greybox.kit.makeCharacter({ body: { body: 'man', items: ['bat'] }, at: [3, 0, 0], brain: (c) => { c.intent.world = true; c.intent.wx = c.intent.wz = 0; } }); });
    await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.inventory(__mate)[0] === 'bat'), 'his design carries a bat');
    await t.ev(() => { greybox.kit.draw('bat', __mate); greybox.kit.useItem(__mate); });
    await t.step(0.2);
    t.ok(await t.ev(() => !!(__mate.items.act && __mate.items.act.type === 'swing')), 'he swings it');
  } }
] };
