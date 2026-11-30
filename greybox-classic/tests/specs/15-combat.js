// Combat movement: lock-on and strafing, dodge, lunge, breakfall.
const setup = (t, dz) => t.ev((dz) => { greybox.kit.teleport(60, 0.15, 20); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; const p = greybox.peds.find((q) => !q.role && !q.off); window.PD = p; window.HOLD = [60, 0.15, 20 + dz]; p.pos.set(...HOLD);
  greybox.kit.onUpdate(() => { if (window.HOLD && PD.state !== 'down') { PD.pos.set(...HOLD); PD.vel.set(0, 0, 0); } }); }, dz);
module.exports = { tests: [
  { name: 'lock on: she squares up and strafes round them', run: async (t) => {
    await setup(t, 6); await t.step(0.3);
    await t.key('CapsLock'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.lock.target && greybox.lock.target.o === PD), 'locked on to the person');
    const d0 = await t.ev(() => greybox.player.pos.distanceTo(PD.pos));
    await t.hold('KeyD', 1.2);
    const r = await t.ev(() => { const P = greybox.player; return { d: P.pos.distanceTo(PD.pos), face: Math.cos(P.yaw - Math.atan2(PD.pos.x - P.pos.x, PD.pos.z - P.pos.z)), x: P.pos.x }; });
    t.ok(Math.abs(r.x - 60) > 1.5, 'moved sideways (' + r.x.toFixed(2) + ')');
    t.ok(r.face > 0.95, 'still facing them (' + r.face.toFixed(3) + ')');
    t.ok(Math.abs(r.d - d0) < 1.8, 'circling at about the same distance (' + d0.toFixed(1) + ' -> ' + r.d.toFixed(1) + ')');
  } },
  { name: 'a dodge sidesteps and a knock in the middle of it misses', run: async (t) => {
    await setup(t, 6); await t.step(0.3); await t.key('CapsLock');
    await t.down('KeyA'); await t.key('KeyQ'); await t.up('KeyA');
    const r = await t.ev(() => { const P = greybox.player; const was = P.act && P.act.type; greybox.knock(0, -1, false); return { was, now: P.act && P.act.type, inv: greybox.lock.invuln }; });
    t.ok(r.was === 'dodge' && r.now === 'dodge', 'dodging, and the knock missed: ' + JSON.stringify(r));
    await t.step(0.5);
    t.ok(await t.ev(() => Math.abs(greybox.player.pos.x - 60)) > 0.8, 'sidestepped ' + (await t.ev(() => Math.abs(greybox.player.pos.x - 60))).toFixed(2) + ' m');
  } },
  { name: 'from 4 m a lunge closes in and knocks them down', run: async (t) => {
    await setup(t, 4); await t.step(0.3); await t.key('CapsLock'); await t.step(0.1);
    await t.key('KeyF'); await t.step(1);
    t.ok(await t.ev(() => PD.state) === 'down', 'knocked down by the lunge: ' + await t.ev(() => PD.state));
  } },
  { name: 'knocked back, Q breakfalls into a roll', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.act = null; greybox.knock(0, -1, false); });
    await t.step(0.2); await t.key('KeyQ');
    t.ok(await t.ev(() => greybox.player.act && greybox.player.act.type) === 'roll', 'rolled out of it');
    await t.step(0.7);
    t.ok(await t.ev(() => !greybox.player.act || greybox.player.act.type !== 'bonk'), 'back up');
  } }
] };
