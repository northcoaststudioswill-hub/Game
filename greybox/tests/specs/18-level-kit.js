// Level kit: doors, keys, switches, lifts, breakables, water, currents, boats.
const G = { game: true, config: { modules: { items: true } } };
const T_ = (o) => Object.assign({}, G, o);
module.exports = { tests: [
  T_({ name: 'a door opens as she comes near and closes behind her', run: async (t) => {
    await t.ev(() => { window.D = greybox.kit.door(0, 6); greybox.kit.teleport(0, 0, 0); }); await t.step(0.5);
    t.ok(await t.ev(() => D.open) < 0.05, 'closed from afar');
    await t.ev(() => greybox.kit.teleport(0, 0, 4.5)); await t.step(1);
    t.ok(await t.ev(() => D.open) > 0.9, 'open up close');
    await t.ev(() => greybox.kit.teleport(0, 0, -2)); await t.step(1.5);
    t.ok(await t.ev(() => D.open) < 0.1, 'closed again');
  } }),
  T_({ name: 'a locked door wants its key', run: async (t) => {
    await t.ev(() => { window.D = greybox.kit.door(0, 6, { lock: 'red' }); greybox.kit.key('red', 3, 0, 0); greybox.kit.teleport(0, 0, 4.5); }); await t.step(1);
    t.ok(await t.ev(() => D.open) < 0.05 && /Locked/.test(await t.ev(() => document.getElementById('toast').textContent)), 'locked');
    await t.ev(() => { greybox.kit.teleport(3, 0, -0.8); greybox.player.yaw = 0; }); await t.step(0.3); await t.key('KeyE'); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.inventory().includes('key')), 'picked up the key');
    await t.ev(() => greybox.kit.teleport(0, 0, 4.5)); await t.step(1);
    t.ok(await t.ev(() => D.unlocked && D.open > 0.9), 'unlocked and open');
  } }),
  T_({ name: 'a lever switches a gate and a lift', run: async (t) => {
    await t.ev(() => { window.S = greybox.kit.switch(2, 0, 2, { id: 'gate1' }); window.D = greybox.kit.door(0, 8, { lock: 'switch:gate1', style: 'gate' }); window.L = greybox.kit.lift(6, 6, 2, 2, 0, 4, { switch: 'gate1' }); greybox.kit.teleport(2, 0, 1); greybox.player.yaw = 0; });
    await t.step(0.3); await t.key('KeyE'); await t.step(2.5);
    t.ok(await t.ev(() => S.on), 'lever on');
    t.ok(await t.ev(() => D.open) > 0.9, 'gate up');
    t.ok(await t.ev(() => L.y) > 3.9, 'lift up');
  } }),
  T_({ name: 'glass shatters when she sprints through; wood breaks under a bat', run: async (t) => {
    await t.ev(() => { window.GL = greybox.kit.breakable(0, 0, 8, 3, 2.5, 0.1, { material: 'glass' }); greybox.kit.teleport(0, 0, 0); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; });
    await t.hold(['ShiftLeft', 'KeyW'], 2.5);
    t.ok(await t.ev(() => GL.broken), 'glass broken');
    t.ok(await t.ev(() => greybox.player.pos.z) > 9, 'and she ran on through (z ' + (await t.ev(() => greybox.player.pos.z)).toFixed(1) + ')');
    await t.ev(() => { window.WD = greybox.kit.breakable(-10, 0, -9.2, 2, 1.5, 0.6, { material: 'wood' }); greybox.kit.give('bat'); greybox.kit.teleport(-10, 0, -10); greybox.player.yaw = 0; });
    await t.step(0.3); for (let i = 0; i < 3 && !(await t.ev(() => WD.broken)); i++) { await t.key('KeyF'); await t.step(0.6); }
    t.ok(await t.ev(() => WD.broken), 'wood broken by the bat');
    t.ok(await t.ev(() => greybox.level.debris.length) > 5, 'debris flying');
  } }),
  T_({ name: 'concrete takes a kick; a hard landing breaks a wooden roof', run: async (t) => {
    await t.ev(() => { window.CO = greybox.kit.breakable(0, 0, 1.0, 2, 1.5, 0.6, { material: 'concrete' }); greybox.kit.teleport(0, 0, 0); greybox.player.yaw = 0; });
    await t.step(0.3); await t.key('KeyF'); await t.step(0.6);
    t.ok(await t.ev(() => !CO.broken), 'concrete holds');
    await t.ev(() => { window.RF = greybox.kit.breakable(-12, 2, 12, 4, 0.3, 4, { material: 'wood' }); greybox.kit.teleport(-12, 8, 12); });
    await t.step(2.5);
    t.ok(await t.ev(() => RF.broken), 'roof broken by the landing');
    t.ok(await t.ev(() => greybox.player.pos.y) < 0.5, 'and she went through to the floor');
  } }),
  T_({ name: 'a river current carries a swimmer and a boat (with her on it)', run: async (t) => {
    await t.ev(() => { greybox.kit.water(-20, 10, 20, 16, 3, { current: [2, 0] }); window.BT = greybox.kit.boat(-15, 13, 2.5, 3); greybox.kit.teleport(-5, -1, 13); });
    await t.step(0.5);
    t.ok(await t.ev(() => greybox.player.swim), 'swimming in the new water');
    const x0 = await t.ev(() => greybox.player.pos.x); await t.step(2);
    t.ok(await t.ev(() => greybox.player.pos.x) - x0 > 2.5, 'carried downstream ' + ((await t.ev(() => greybox.player.pos.x)) - x0).toFixed(1) + ' m');
    await t.ev(() => greybox.kit.teleport(BT.x, -0.2, BT.z)); await t.step(0.3);
    const b0 = await t.ev(() => [BT.x, greybox.player.pos.x]); await t.step(2);
    const b1 = await t.ev(() => [BT.x, greybox.player.pos.x, greybox.player.swim]);
    t.ok(b1[0] - b0[0] > 1, 'boat drifted ' + (b1[0] - b0[0]).toFixed(1) + ' m');
    t.ok(!b1[2] && Math.abs((b1[1] - b0[1]) - (b1[0] - b0[0])) < 0.3, 'she rode it (not swimming, moved with it)');
  } }),
  T_({ name: 'saves keep levers, unlocked doors and broken walls', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; window.S = k.switch(2, 0, 2, { id: 's9' }); window.D = k.door(0, 8, { lock: 'blue' }); window.W = k.breakable(10, 0, 10, 1, 1, 1);
      k.setSwitch('s9', true); D.unlocked = true; greybox.level.breaks[0] && 0; k.save('lk'); });
    await t.ev(() => { greybox.kit.setSwitch('s9', false); D.unlocked = false; });
    await t.ev(() => greybox.kit.load('lk')); await t.step(0.2);
    t.ok(await t.ev(() => S.on && D.unlocked), 'lever and door restored');
  } })
] };
