// The stretch power: swing, grab and yank, slingshot, spring legs; locked in a new game until unlocked.
const top = (t) => t.ev(() => { window.__top = -99; greybox.kit.onUpdate(() => { __top = Math.max(__top, greybox.player.pos.y); }); });
module.exports = { tests: [
  { name: 'in the air an arm stretches to a high point and she swings', run: async (t) => {
    const b = await t.ev(() => { const s = greybox.solids.filter((q) => q.y1 > 12 && q.x1 - q.x0 > 6 && q.z1 - q.z0 > 6).sort((a, c) => c.y1 - a.y1)[0]; return [s.x0, s.x1, s.z0, s.z1, s.y1]; });
    await t.ev((b) => { greybox.kit.teleport((b[0] + b[1]) / 2, 6, b[2] - 9); greybox.player.yaw = 0; greybox.player.vel.set(0, 0, 6); greybox.camera.yaw = Math.PI; }, b);
    await t.frames(1); await t.key('KeyF'); await t.step(0.4);
    const r = await t.ev(() => ({ swing: !!greybox.stretch.swing, k: greybox.stretch.arms.R.k, len: greybox.nodes.elbowR.position.length() / greybox.nodes.elbowR.userData.restP.length() }));
    t.ok(r.swing, 'swinging');
    t.ok(r.k > 3 && r.len > 3, 'the arm skeleton is stretched (k ' + r.k.toFixed(1) + ')');
    await t.step(1);
    t.ok(await t.ev(() => greybox.player.pos.y) > 1, 'held up off the ground by the arm');
    await t.key('Space'); await t.step(0.1);
    t.ok(await t.ev(() => !greybox.stretch.swing), 'jump lets go');
  } },
  { name: 'F on the ground punches a crate away from 7 m', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; const p = greybox.props.find((q) => q.kind === 'crate'); window.CR = p; p.pos.set(-20, 0, -23); p.vel.set(0, 0, 0); });
    await t.step(0.3); await t.key('KeyF'); await t.step(1.5);
    t.ok(await t.ev(() => CR.pos.z) > -22.5, 'crate knocked away to z ' + (await t.ev(() => CR.pos.z)).toFixed(2));
  } },
  { name: 'aimed F yanks a crate in', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; greybox.camera.pitch = 0.32; greybox.camera.dist = 4; const p = greybox.props.find((q) => q.kind === 'crate'); window.CR = p; p.pos.set(-19.6, 0, -23); p.vel.set(0, 0, 0); });
    await t.ev(() => { greybox.aimInput.mouse = true; }); await t.step(1);
    await t.ev(() => { const c = greybox.kit.camera, d = c.getWorldDirection(new THREE.Vector3()), k = (c.position.y - 0.4) / -d.y; const p = c.position.clone().addScaledVector(d, k > 0 && k < 15 ? k : 7); CR.pos.set(p.x, 0, p.z); CR.vel.set(0, 0, 0); window.Z0 = p.z; });
    await t.frames(2);
    await t.key('KeyF'); await t.step(0.2); await t.ev(() => { greybox.aimInput.mouse = false; }); await t.step(1.5);
    t.ok(await t.ev(() => Z0 - CR.pos.z) > 1.8, 'crate pulled in from z ' + (await t.ev(() => Z0)).toFixed(1) + ' to ' + (await t.ev(() => CR.pos.z)).toFixed(2));
  } },
  { name: 'holding F as the punch lands wraps and binds a person', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(60, 0.15, 20); greybox.player.yaw = 0; const p = greybox.peds.find((q) => !q.role && !q.off); window.PD = p; });
    for (let i = 0; i < 10; i++) { await t.ev(() => PD.pos.set(60, 0.15, 27)); await t.frames(1); }
    await t.page.keyboard.down('KeyF'); for (let i = 0; i < 20; i++) { await t.ev(() => { if (PD.state !== 'snared') PD.pos.set(60, 0.15, 27); }); await t.frames(1); } await t.page.keyboard.up('KeyF');
    t.ok(await t.ev(() => PD.state) === 'snared' && await t.ev(() => greybox.stretch.binds.length) === 1, 'bound: ' + await t.ev(() => PD.state));
    await t.step(1.5);
    t.ok(await t.ev(() => PD.state) === 'snared', 'still held after 1.5 s');
  } },
  { name: 'jumping at a plain wall she crawls up it on stretching hands', run: async (t) => {
    const b = await t.ev(() => { const s = greybox.solids.filter((q) => !q.climb && !q.ramp && !q.prop && q.y1 > 8 && q.y0 < 0.3 && q.x1 - q.x0 > 6 && q.z1 - q.z0 > 6).sort((a, c) => c.y1 - a.y1)[0]; return [s.x0, s.x1, s.z0, s.z1, s.y1]; });
    await t.ev((b) => { greybox.kit.teleport((b[0] + b[1]) / 2, 0.15, b[2] - 1); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; }, b);
    await t.step(0.3);
    await t.page.keyboard.down('KeyW'); await t.key('Space'); await t.step(0.5);
    const climbing = await t.ev(() => !!greybox.player.climb && greybox.player.climb.stretchy);
    await t.step(1.5); await t.page.keyboard.up('KeyW');
    t.ok(climbing, 'crawling the wall');
    t.ok(await t.ev(() => greybox.player.pos.y) > 3, 'climbed to ' + (await t.ev(() => greybox.player.pos.y)).toFixed(2) + ' m');
  } },
  { name: 'stilts: long legs step up onto a 1.5 m block', run: async (t) => {
    await t.ev(() => { greybox.kit.box(-20, 0, -26, 3, 1.5, 3); greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; });
    await t.key('Backquote'); await t.step(1.2);
    const tall = await t.ev(() => greybox.nodes.headTop.getWorldPosition(new THREE.Vector3()).y);
    await t.hold('KeyW', 0.55); await t.step(0.5);
    t.ok(tall > 3.1, 'head at ' + tall.toFixed(2) + ' m on stilts');
    t.near(await t.ev(() => greybox.player.pos.y), 1.5, 0.15, 'standing on the block');
  } },
  { name: 'falling 14 m she lands on her feet', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-20, 14, -30)); await t.step(2.5);
    t.ok(await t.ev(() => greybox.player.grounded && greybox.player.pos.y < 0.2), 'on the ground');
    t.ok(await t.ev(() => !greybox.player.act || greybox.player.act.type !== 'roll'), 'no ragdoll or roll needed');
  } },
  { name: 'F yanks an item off the rack into her hand', run: async (t) => {
    await t.ev(() => { for (const p of greybox.props) p.pos.set(-30, 0, -35 + Math.random()); greybox.kit.teleport(0, 0, -3); greybox.player.yaw = 0; }); await t.step(0.3);
    await t.key('KeyF'); await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.held()) !== null, 'holding ' + await t.ev(() => greybox.kit.held()));
  } },
  { name: 'crouch + F slingshots her forward and up', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; }); await top(t); await t.step(0.3);
    const z0 = await t.ev(() => greybox.player.pos.z);
    await t.page.keyboard.down('KeyC'); await t.step(0.2); await t.key('KeyF'); await t.page.keyboard.up('KeyC');
    await t.step(1.6);
    t.ok(await t.ev(() => __top) > 3, 'launched to ' + (await t.ev(() => __top)).toFixed(2) + ' m');
    t.ok(await t.ev((z0) => greybox.player.pos.z - z0, z0) > 4, 'and forward');
  } },
  { name: 'spring legs: a crouch jump goes far higher', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-20, 0, -30)); await top(t); await t.step(0.3);
    await t.page.keyboard.down('KeyC'); await t.step(0.3); await t.page.keyboard.up('KeyC'); await t.key('Space'); await t.step(0.15);
    const legs = await t.ev(() => greybox.nodes.kneeL.position.length() / greybox.nodes.kneeL.userData.restP.length());
    await t.step(2);
    t.ok(await t.ev(() => __top) > 2.2, 'spring jump to ' + (await t.ev(() => __top)).toFixed(2) + ' m');
    t.ok(legs > 1.2, 'legs stretched on take-off (' + legs.toFixed(2) + ')');
  } },
  { name: 'a new game has it only once switched on and unlocked', game: true, config: { modules: { stretch: true }, hero: { abilities: { powers: [] } } }, run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 0, 0); const p = greybox.kit.addProp('crate', 0, 0, 7); }); await t.step(0.5);
    await t.key('KeyF'); await t.step(0.5);
    t.ok(await t.ev(() => greybox.stretch.arms.R.state === 'idle' && greybox.stretch.arms.L.state === 'idle'), 'locked: no stretch');
    await t.ev(() => greybox.kit.unlock('power', 'stretch')); await t.step(0.6);
    await t.page.keyboard.down('KeyF'); await t.frames(3); await t.page.keyboard.up('KeyF');
    t.ok(await t.ev(() => greybox.stretch.arms.R.state !== 'idle' || greybox.stretch.arms.L.state !== 'idle'), 'unlocked: an arm shoots out');
  } }
] };
