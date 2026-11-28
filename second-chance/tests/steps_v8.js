// v0.8: the new skeleton in motion: fidgets, the lean into a turn, strafing and backing off on a lock, the Hollows circling.
// (For single poses on a plain backdrop use steps_poses.js and steps_cast.js.)
module.exports = async (page, shot) => {
  const ev = f => page.evaluate(f);
  await ev(() => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: 'ember', e_alley: 1, tip_power: 1, co_done: 1 }, path: 'ember', rank: 1, echoes: 0, time: 0 })); SC.settings.tips = false; SC.ui.closeMenu(); SC.story.load(); });
  await page.waitForTimeout(900);
  await ev(() => { SC.manual = true; window.STEP = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); SC.gfx.render(); };
    window.CAM = (dx, dy, dz, ty, fov) => { const p = SC.player; SC.cam.cine(new THREE.Vector3(p.pos.x + dx, p.pos.y + dy, p.pos.z + dz), new THREE.Vector3(p.pos.x, p.pos.y + ty, p.pos.z), fov); };
    SC.debug.warp(0.6, 0, 36); SC.player.yaw = Math.PI; });
  // idle, then the first fidget (looking at the marked arm)
  await ev(() => { CAM(1.1, 1.4, -2.6, 1.15, 40); STEP(30); }); await shot('v8-01-idle');
  await ev(() => { STEP(150); CAM(1.1, 1.4, -2.6, 1.15, 40); STEP(34); }); await shot('v8-02-fidget-arm');
  await ev(() => { const p = SC.player; p.fid = { fn: SC.pose.fidgetCollar, dur: 2.2, k: 0 }; STEP(30); }); await shot('v8-03-fidget-collar');
  await ev(() => { const p = SC.player; p.fid = { fn: (t, k) => SC.pose.shrug(k), dur: 1.5, k: 0 }; STEP(18); }); await shot('v8-04-shrug');
  // running, and the lean into a turn
  await ev(() => { SC.cam.endCine(0.01); SC.player.fid = null; SC.input.script = { x: 0, y: 1 }; STEP(20); }); await shot('v8-05-run');
  await ev(() => { SC.input.script = { x: 1, y: 0.2 }; STEP(5); }); await shot('v8-06-turn');
  await ev(() => { SC.input.script = null; STEP(20); });
  // a Hollow to lock on to: strafe left, right, and back away
  await ev(() => { SC.debug.warp(0.6, 0, 37); SC.player.yaw = Math.PI; const e = SC.spawnEnemy("hollow", 0.6, 0, 32.5, null); e.cool = 99; window.FOE = e; SC.combat.passive = true; STEP(40); SC.cam.toggleLock(); STEP(20); });
  await ev(() => { SC.input.script = { x: 1, y: 0 }; STEP(16); }); await shot('v8-07-strafe-right');
  await ev(() => { SC.input.script = { x: -1, y: 0 }; STEP(22); }); await shot('v8-08-strafe-left');
  await ev(() => { SC.input.script = { x: 0, y: -1 }; STEP(14); }); await shot('v8-09-backpedal');
  await ev(() => { SC.input.script = null; STEP(12); });
  // the Hollows: circling with their faces to you
  await ev(() => { SC.cam.toggleLock(); SC.spawnEnemy("knifer", 2, 0, 33, null).cool = 99; SC.spawnEnemy("bruiser", -1, 0, 33, null).cool = 99; STEP(110); }); await shot('v8-14-circling');
  const rep = await ev(() => ({ bones: SC.player.model.mesh.skeleton.bones.length, strafe: SC.player.strafe, foes: SC.enemies.length }));
  console.log('V8', JSON.stringify(rep));
};
