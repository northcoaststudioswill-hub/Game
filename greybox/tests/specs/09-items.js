// Items: pick up, swing, throw, shoot, block, holsters, shapeshifting with items, the rope.
const ready = (t) => t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; greybox.player.act = null; });
const crateAt = (t, z) => t.ev((z) => { const p = greybox.props.find((q) => q.kind === 'crate'); window.CR = p; p.pos.set(-20, 0, z); p.vel.set(0, 0, 0); return { ...p.pos }; }, z);
module.exports = { tests: [
  { name: 'E picks an item up from the rack', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-2, 0, 2.3); greybox.player.yaw = 0; }); await t.step(0.3);
    await t.key('KeyE'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.held()) === 'bat', 'holding the bat: ' + await t.ev(() => greybox.kit.held()));
  } },
  { name: 'a bat swing knocks a crate and a person', run: async (t) => {
    await ready(t); await t.ev(() => greybox.kit.give('bat')); const c0 = await crateAt(t, -29.2);
    await t.step(0.3); await t.key('KeyF'); await t.step(1);
    t.ok(await t.ev((c) => Math.hypot(CR.pos.x - c.x, CR.pos.z - c.z), c0) > 0.3, 'crate moved');
    await t.ev(() => { CR.pos.set(-25, 0, -25); const p = greybox.peds.find((q) => !q.role && !q.off); window.PD = p; });
    for (let i = 0; i < 20; i++) { await t.ev(() => PD.pos.set(-20.05, 0, -29.3)); await t.frames(1); }
    await t.key('KeyF'); for (let i = 0; i < 12; i++) { await t.ev(() => { if (PD.state !== 'down') PD.pos.set(-20.05, PD.pos.y, -29.3); }); await t.frames(2); }
    t.ok(await t.ev(() => PD.state) === 'down', 'person knocked down');
  } },
  { name: 'thrown baton and bow arrow hit what they are aimed at', run: async (t) => {
    await ready(t); await t.ev(() => greybox.kit.give('baton')); await crateAt(t, -26); await t.step(0.3);
    await t.key('KeyT'); await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.held() === null), 'the baton left her hand');
    t.ok(await t.ev(() => Math.abs(CR.pos.z + 26) > 0.2 || Math.abs(CR.pos.x + 20) > 0.2), 'the crate was hit by the throw');
    await ready(t); await t.ev(() => greybox.kit.give('bow')); await crateAt(t, -24); await t.step(0.3);
    await t.key('KeyF'); await t.step(2);
    t.ok(await t.ev(() => greybox.items.shots.some((s) => s.stuck && s.stuck.kind === 'prop')), 'an arrow stuck in the crate');
  } },
  { name: 'a raised shield blocks from the front, not from behind', run: async (t) => {
    await ready(t); await t.ev(() => greybox.kit.give('shield'));
    await t.page.mouse.move(400, 225); await t.page.mouse.down({ button: 'right' }); await t.step(1);
    const front = await t.ev(() => { const P = greybox.player; P.act = null; greybox.knock(-Math.sin(P.yaw), -Math.cos(P.yaw), false); return P.act ? P.act.type : 'blocked'; });
    await t.step(1.5); await t.ev(() => { greybox.player.act = null; }); await t.step(0.5);
    const back = await t.ev(() => { const P = greybox.player; P.act = null; greybox.knock(Math.sin(P.yaw), Math.cos(P.yaw), false); return P.act ? P.act.type : 'blocked'; });
    await t.page.mouse.up({ button: 'right' });
    t.ok(front === 'blocked', 'front knock blocked (' + front + ')');
    t.ok(back === 'bonk', 'back knock lands (' + back + ')');
  } },
  { name: 'holsters, Tab, and dropping everything to shapeshift', run: async (t) => {
    await ready(t); await t.ev(() => { for (const k of ['bat', 'bow', 'taser', 'phone']) greybox.kit.give(k, false); });
    const slots = await t.ev(() => greybox.items.carried.map((i) => i.slot).join(','));
    t.ok(slots === 'back0,back1,hipR,pocket', 'holster slots: ' + slots);
    await t.key('Tab'); t.ok(await t.ev(() => greybox.kit.held()) === 'bat', 'Tab draws the first');
    await t.key('KeyN'); await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.inventory().length) === 0, 'dropped them all as a beast');
    await t.key('KeyU'); await t.step(2);
    t.ok(await t.ev(() => greybox.kit.inventory().length) === 4, 'gathered them back up: ' + await t.ev(() => greybox.kit.inventory().join(',')));
  } },
  { name: 'the rope hook catches a wall and pulls her up', game: true, config: { modules: { items: true } }, run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 14, 8, 5, 1); greybox.kit.give('rope'); greybox.kit.teleport(0, 0, 9.5); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; greybox.camera.pitch = 0.1;
      window.__top = 0; greybox.kit.onUpdate(() => { __top = Math.max(__top, greybox.player.pos.y); }); });
    await t.step(0.5); await t.key('KeyF'); await t.step(3);
    t.ok(await t.ev(() => __top) > 1.5, 'pulled up to ' + (await t.ev(() => __top)).toFixed(2) + ' m');
  } }
] };
