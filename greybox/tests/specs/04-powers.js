// Druid powers: snare and root launch.
module.exports = { tests: [
  { name: 'Command snares a pedestrian in front of her', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(60, 0.15, 20); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; const p = greybox.peds.find((q) => !q.role && !q.off); window.PD = p; p.pos.set(60, 0.15, 23); });
    await t.frames(1); await t.ev(() => PD.pos.set(60, 0.15, 23));
    await t.key('KeyG'); await t.step(1);
    t.ok(await t.ev(() => PD.state === 'snared' || PD.snare > 0), 'pedestrian snared: ' + await t.ev(() => PD.state));
  } },
  { name: 'crouch + Command launches her up', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); window.__top = 0; greybox.kit.onUpdate(() => { __top = Math.max(__top, greybox.player.pos.y); }); });
    await t.step(0.5);
    await t.page.keyboard.down('KeyC'); await t.step(0.3); await t.key('KeyG'); await t.page.keyboard.up('KeyC');
    await t.step(2);
    t.ok(await t.ev(() => __top) > 3, 'launch peak ' + (await t.ev(() => __top)).toFixed(2) + ' m');
  } }
] };
