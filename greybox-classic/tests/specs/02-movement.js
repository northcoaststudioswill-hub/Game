// Walking, sprinting, jumping and landing on the hero rig.
const spot = (t) => t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; });
const dist = (t, a) => t.ev((a) => Math.hypot(greybox.player.pos.x - a.x, greybox.player.pos.z - a.z), a);
module.exports = { tests: [
  { name: 'walk and sprint: sprinting covers more ground', run: async (t) => {
    await spot(t); await t.step(0.5);
    let a = await t.ev(() => ({ ...greybox.player.pos }));
    await t.hold('KeyW', 2); const jog = await dist(t, a);
    await spot(t); await t.step(0.5);
    a = await t.ev(() => ({ ...greybox.player.pos }));
    await t.hold(['ShiftLeft', 'KeyW'], 2); const run = await dist(t, a);
    t.ok(jog > 3, 'jogs over 3 m in 2 s (' + jog.toFixed(2) + ')');
    t.ok(run > jog * 1.3, 'sprint goes further (' + run.toFixed(2) + ' vs ' + jog.toFixed(2) + ')');
  } },
  { name: 'jump rises and lands', run: async (t) => {
    await spot(t); await t.step(0.5);
    await t.ev(() => { window.__top = 0; greybox.kit.onUpdate(() => { __top = Math.max(__top, greybox.player.pos.y); }); });
    await t.key('Space'); await t.step(1.5);
    const r = await t.ev(() => ({ top: __top, grounded: greybox.player.grounded }));
    t.ok(r.top > 0.8, 'jump height ' + r.top.toFixed(2));
    t.ok(r.grounded, 'back on the ground');
  } },
  { name: 'a big drop is survived and she gets up', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 9, -30); });
    await t.step(6);
    const r = await t.ev(() => ({ y: greybox.player.pos.y, grounded: greybox.player.grounded }));
    t.near(r.y, 0, 0.2, 'on the floor');
    t.ok(r.grounded, 'standing again');
  } }
] };
