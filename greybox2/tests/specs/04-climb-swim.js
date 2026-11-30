// Swimming and climbing (ported from greybox v22 tests): 3D swimming, breath, the dash stroke; poles, bars and ladders.
const G = { query: '?boot=blank' };   // an empty room
const lake = (t) => t.ev(() => { greybox.kit.pool(22, 14, 38, 38, 7); greybox.kit.teleport(30, -1.2, 26); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; greybox.kit.camera.pitch = 0.9; });
module.exports = { query: '?boot=blank', tests: [
  { name: 'underwater she swims down where the camera looks', run: async (t) => {
    await lake(t); await t.step(0.5);
    t.ok(await t.ev(() => greybox.kit.player.swim), 'swimming');
    await t.hold('KeyC', 0.6); await t.hold('KeyW', 2);
    t.ok(await t.ev(() => greybox.kit.player.pos.y) < -3, 'down to ' + (await t.ev(() => greybox.kit.player.pos.y)).toFixed(2) + ' m');
  } },
  { name: 'a long dive runs out of air and sends her up', run: async (t) => {
    await t.ev(() => { greybox.kit.set('motion', 'breath', 1); }); await lake(t); await t.step(0.3);
    await t.ev(() => { window.GASP = false; greybox.gb.phase('ui', () => { if (greybox.kit.player.gasp) GASP = true; }); });
    await t.hold('KeyC', 1.8);
    t.ok(await t.ev(() => GASP), 'ran out of air');
    await t.step(2);
    t.ok(await t.ev(() => greybox.kit.player.pos.y) > -2, 'pushed back up to ' + (await t.ev(() => greybox.kit.player.pos.y)).toFixed(2));
  } },
  { name: 'Q underwater is a strong stroke', run: async (t) => {
    await lake(t); await t.step(0.3); await t.hold('KeyC', 0.8);
    await t.key('KeyQ');
    t.ok(await t.ev(() => greybox.kit.player.vel.length()) > 4, 'burst ' + (await t.ev(() => greybox.kit.player.vel.length())).toFixed(2) + ' m/s');
  } },
  Object.assign({ name: 'a pole: grab with a jump, climb, spin round, leap off', run: async (t) => {
    await t.ev(() => { greybox.kit.pole(0, 4, 6); greybox.kit.teleport(0, 0, 2.8); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.step(0.3); await t.down('KeyW'); await t.key('Space'); await t.step(0.3);
    t.ok(await t.ev(() => !!greybox.kit.player.pole), 'on the pole');
    await t.step(1); await t.up('KeyW');
    t.ok(await t.ev(() => greybox.kit.player.pos.y) > 1.5, 'climbed to ' + (await t.ev(() => greybox.kit.player.pos.y)).toFixed(2));
    const a0 = await t.ev(() => greybox.kit.player.pole.a); await t.hold('KeyD', 0.6);
    t.ok(Math.abs(await t.ev(() => greybox.kit.player.pole.a) - a0) > 1, 'spun round it');
    await t.key('Space');
    t.ok(await t.ev(() => !greybox.kit.player.pole && Math.hypot(greybox.kit.player.vel.x, greybox.kit.player.vel.z) > 4), 'leapt off');
  } }, G),
  Object.assign({ name: 'a bar: jump to it, pump the swing, let go and fly', run: async (t) => {
    await t.ev(() => { greybox.kit.bar(0, 2.5, 6, 3, true); greybox.kit.teleport(0, 0, 6); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.step(0.3); await t.key('Space'); await t.down('KeyW');
    let on = false; for (let i = 0; i < 20 && !on; i++) { await t.frames(3); on = await t.ev(() => !!greybox.kit.player.bar); }
    t.ok(on, 'caught the bar');
    let amp = 0; for (let i = 0; i < 60; i++) { await t.frames(3); amp = Math.max(amp, await t.ev(() => greybox.kit.player.bar ? Math.abs(greybox.kit.player.bar.th) : 0)); }
    t.ok(amp > 0.8, 'swing amplitude ' + amp.toFixed(2) + ' rad');
    for (let i = 0; i < 40; i++) { await t.frames(1); if (await t.ev(() => greybox.kit.player.bar && greybox.kit.player.bar.w * greybox.kit.player.bar.th > 0 && Math.abs(greybox.kit.player.bar.th) < 0.3)) break; }
    await t.up('KeyW'); await t.key('Space');
    t.ok(await t.ev(() => !greybox.kit.player.bar && greybox.kit.player.vel.length() > 4), 'flew off at ' + (await t.ev(() => greybox.kit.player.vel.length())).toFixed(2));
  } }, G),
  Object.assign({ name: 'a ladder: walk into it and climb up and over', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 7.5, 3, 4, 3); greybox.kit.ladder(0, 5.95, 4, true); greybox.kit.teleport(0, 0, 4.5); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.step(0.3); await t.hold('KeyW', 0.6);
    t.ok(await t.ev(() => !!greybox.kit.player.climb), 'on the ladder');
    await t.hold('KeyW', 2.2); await t.step(0.6);
    t.near(await t.ev(() => greybox.kit.player.pos.y), 4, 0.15, 'up on top');
  } }, G)
] };
