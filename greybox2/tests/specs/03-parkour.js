// Parkour (ported from greybox v22 tests): ledge hang, shimmy, pull up, drop, drop-hang, wall-run, kong vault, slide to stand.
const G = { query: '?boot=blank' };   // an empty room
const at = (t, x, z, yaw) => t.ev(([x, z, yaw]) => { greybox.kit.teleport(x, 0, z); greybox.kit.player.yaw = yaw; greybox.kit.camera.yaw = yaw + Math.PI; }, [x, z, yaw || 0]);
module.exports = { tests: [
  Object.assign({ name: 'a jump at a high ledge catches it; shimmy; pull up', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 12, 8, 2.4, 4); }); await at(t, 0, 9.4); await t.step(0.3);
    await t.down('KeyW'); await t.key('Space'); await t.step(0.3); await t.up('KeyW'); await t.step(0.3);
    t.ok(await t.ev(() => !!greybox.kit.player.hang), 'hanging from the ledge');
    const x0 = await t.ev(() => greybox.kit.player.pos.x);
    await t.hold('KeyD', 0.8);
    t.ok(Math.abs(await t.ev(() => greybox.kit.player.pos.x) - x0) > 0.6, 'shimmied along it');
    await t.key('KeyW', 0.1); await t.step(1);
    t.near(await t.ev(() => greybox.kit.player.pos.y), 2.4, 0.1, 'pulled up on top');
  } }, G),
  Object.assign({ name: 'from a hang, crouch lets go', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 12, 8, 2.4, 4); }); await at(t, 0, 9.4); await t.step(0.3);
    await t.down('KeyW'); await t.key('Space'); await t.step(0.3); await t.up('KeyW'); await t.step(0.3);
    await t.step(0.3); await t.key('KeyC'); await t.step(1);
    t.ok(await t.ev(() => !greybox.kit.player.hang && greybox.kit.player.pos.y < 0.1), 'dropped to the floor');
  } }, G),
  Object.assign({ name: 'crouch-walking off a roof edge lowers her into a hang', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 12, 8, 3, 4); greybox.kit.teleport(0, 3, 12.8); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.step(0.4); await t.key('KeyC'); await t.step(0.2);
    await t.hold('KeyW', 1.5);
    const h = await t.ev(() => greybox.kit.player.hang && { y: greybox.kit.player.pos.y, nz: greybox.kit.player.hang.nz });
    t.ok(!!h && h.nz === 1, 'hanging on the far edge: ' + JSON.stringify(h));
  } }, G),
  Object.assign({ name: 'jumping at speed beside a wall she runs along it, then kicks off', run: async (t) => {
    await t.ev(() => { greybox.kit.box(22, 0, 10, 1, 4, 16); }); await at(t, 21.2, -2); await t.step(0.3);   // clear of the template's walkers
    await t.down('ShiftLeft'); await t.down('KeyW'); await t.step(1.4);
    await t.key('Space'); await t.step(0.25);
    if (!(await t.ev(() => !!greybox.kit.player.wallrun || !greybox.kit.player.grounded))) { await t.key('Space'); await t.step(0.25); }   // a missed press: once more
    const run = await t.ev(() => !!greybox.kit.player.wallrun);
    const y = await t.ev(() => greybox.kit.player.pos.y);
    await t.key('Space'); await t.step(0.1);
    const v = await t.ev(() => ({ x: greybox.kit.player.vel.x, y: greybox.kit.player.vel.y }));
    await t.up('KeyW'); await t.up('ShiftLeft');
    t.ok(run, 'wall-running');
    t.ok(y > 0.6, 'up off the ground (' + y.toFixed(2) + ')');
    t.ok(v.x < -2 && v.y > 3, 'kicked off away from the wall: ' + JSON.stringify(v));
  } }, G),
  Object.assign({ name: 'sprinting at deep low cover: a kong vault over it', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 6, 4, 1, 2.6); }); await at(t, 0, -4); await t.step(0.3);
    await t.down('ShiftLeft'); await t.down('KeyW');
    let kong = false;
    for (let i = 0; i < 30 && !kong; i++) { await t.frames(4); kong = await t.ev(() => !!(greybox.kit.player.vault && greybox.kit.player.vault.kong)); }
    await t.step(1); await t.up('KeyW'); await t.up('ShiftLeft');
    t.ok(kong, 'kong vault');
    t.ok(await t.ev(() => greybox.kit.player.pos.z) > 7.4, 'landed beyond the cover at z ' + (await t.ev(() => greybox.kit.player.pos.z)).toFixed(2));
  } }, G),
  Object.assign({ name: 'a slide flows straight back into the run', run: async (t) => {
    await at(t, 0, -20); await t.step(0.3);
    await t.down('ShiftLeft'); await t.down('KeyW'); await t.step(1.5);
    await t.key('KeyC'); await t.step(1.1);
    const sp = await t.ev(() => Math.hypot(greybox.kit.player.vel.x, greybox.kit.player.vel.z));
    await t.up('KeyW'); await t.up('ShiftLeft');
    t.ok(sp > 5, 'still running after the slide (' + sp.toFixed(2) + ' m/s)');
  } }, G)
] };
