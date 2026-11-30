// Momentum and feel: carving turns, slopes, rolls and jumps that keep speed, the hero landing.
const G = { game: true };
const speed = (t) => t.ev(() => Math.hypot(greybox.player.vel.x, greybox.player.vel.z));
const start = (t, x, z) => t.ev(([x, z]) => { greybox.kit.teleport(x, 0, z); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; }, [x, z]);
module.exports = { tests: [
  Object.assign({ name: 'a hard turn at a sprint carves and keeps the speed', run: async (t) => {
    await start(t, -10, -30); await t.step(0.2);
    await t.down('ShiftLeft'); await t.down('KeyW'); await t.step(2);
    await t.up('KeyW'); await t.down('KeyD');
    let low = 99; for (let i = 0; i < 10; i++) { await t.frames(3); low = Math.min(low, await speed(t)); }
    const yaw = await t.ev(() => greybox.player.yaw);
    await t.up('KeyD'); await t.up('ShiftLeft');
    t.ok(low > 5.5, 'speed through the turn stays above 5.5 (low ' + low.toFixed(2) + ')');
    t.ok(Math.abs(yaw) > 0.8, 'and she turned (' + yaw.toFixed(2) + ' rad)');
  } }, G),
  Object.assign({ name: 'running downhill is faster than on the flat', run: async (t) => {
    await start(t, 20, -30); await t.step(0.2); await t.hold('KeyW', 2); const flat = await speed(t);
    await t.ev(() => { greybox.kit.box(-20, 0, 25, 6, 4, 6); greybox.kit.ramp(-20, 0, 12, 6, 4, 20, '+z'); greybox.kit.teleport(-20, 4, 26); greybox.player.yaw = Math.PI; greybox.camera.yaw = 0; });
    await t.step(0.3); await t.hold('KeyW', 2.2); const down = await speed(t);
    t.ok(down > flat * 1.15, 'downhill ' + down.toFixed(2) + ' vs flat ' + flat.toFixed(2));
  } }, G),
  Object.assign({ name: 'a roll out of a sprint keeps the speed', run: async (t) => {
    await start(t, -10, -30); await t.step(0.2);
    await t.down('ShiftLeft'); await t.down('KeyW'); await t.step(2); await t.key('KeyQ'); await t.step(0.45);
    const sp = await speed(t); await t.up('KeyW'); await t.up('ShiftLeft');
    t.ok(sp > 6, 'still ' + sp.toFixed(2) + ' m/s near the end of the roll');
  } }, G),
  Object.assign({ name: 'letting go of the stick mid-jump keeps the jump going', run: async (t) => {
    await start(t, -10, -30); await t.step(0.2);
    await t.down('ShiftLeft'); await t.down('KeyW'); await t.step(1.8); await t.key('Space'); await t.up('KeyW'); await t.up('ShiftLeft');
    await t.step(0.4);
    t.ok(await speed(t) > 5.5, 'air speed ' + (await speed(t)).toFixed(2));
  } }, G),
  Object.assign({ name: 'a big drop standing still ends in a hero landing', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 4.5, -20)); let seen = false;
    for (let i = 0; i < 40 && !seen; i++) { await t.frames(3); seen = await t.ev(() => !!greybox.player.act && greybox.player.act.type === 'heroland'); }
    t.ok(seen, 'hero landing');
    await t.step(1.2);
    t.ok(await t.ev(() => !greybox.player.act || greybox.player.act.type !== 'heroland'), 'and back up');
  } }, G)
] };
