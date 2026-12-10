// The crew: Scouts and the Tech fight readably, search, use doors and levers, and can be disarmed.
const G = { game: true };
const scout = (t, x, z, opts) => t.ev(([x, z, o]) => { window.SC = greybox.kit.crew('scout', x, z, o); }, [x, z, opts || {}]);
const hostile = (t) => t.ev(() => { greybox.crew.hostileT = 30; for (const p of greybox.peds) if (p.crew) { p.crew.mode = 'chase'; p.crew.lastSeen.copy(greybox.player.pos); } });   // as if radioed
module.exports = { tests: [
  Object.assign({ name: 'a Scout spots her, winds up and knocks her', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(25, 0, 25); greybox.player.yaw = Math.PI; }); await scout(t, 25, 35); await hostile(t);
    let windup = false, bonk = false;
    for (let i = 0; i < 80 && !bonk; i++) { await t.frames(3); windup = windup || await t.ev(() => !!(SC.crew.atk && SC.crew.atk.t < SC.crew.atk.windup)); bonk = await t.ev(() => !!greybox.player.act && greybox.player.act.type === 'bonk'); }
    t.ok(await t.ev(() => SC.crew.mode) === 'chase', 'chasing');
    t.ok(windup, 'a visible wind-up first');
    t.ok(bonk, 'then the strike lands');
  } }, G),
  Object.assign({ name: 'dodging the wind-up makes the strike miss', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(25, 0, 25); greybox.player.yaw = Math.PI; }); await scout(t, 25, 35); await hostile(t);
    for (let i = 0; i < 80; i++) { await t.frames(2); if (await t.ev(() => !!(SC.crew.atk && SC.crew.atk.t > 0.2))) break; }
    await t.key('CapsLock'); await t.down('KeyA'); await t.key('KeyQ'); await t.up('KeyA'); await t.step(0.8);
    t.ok(await t.ev(() => !greybox.player.act || greybox.player.act.type !== 'bonk'), 'not knocked: ' + await t.ev(() => greybox.player.act && greybox.player.act.type));
  } }, G),
  Object.assign({ name: 'a Scout takes three hits: two staggers, then down for good', run: async (t) => {
    await scout(t, 0, 1); await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.player.yaw = 0; SC.crew.mode = 'patrol'; });
    const states = [];
    for (let i = 0; i < 3; i++) { await t.ev(() => { SC.pos.set(0, 0, 0.9); greybox.player.act = null; greybox.crew.token = 9; }); await t.key('KeyF'); await t.step(0.35); states.push(await t.ev(() => SC.state + ':' + SC.hp)); await t.step(0.4); }
    t.ok(states[0].startsWith('stagger') && states[1].startsWith('stagger') && states[2].startsWith('down'), 'hits: ' + states.join(' '));
    await t.step(4);
    t.ok(await t.ev(() => SC.state === 'down' && SC.out), 'still down');
  } }, G),
  Object.assign({ name: 'her aimed stretch snatches the baton from a Scout', config: { modules: { items: true, stretch: true } }, run: async (t) => {
    await scout(t, 25, 32, { item: 'baton' }); await t.ev(() => { greybox.kit.teleport(25, 0, 25); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; greybox.camera.pitch = 0.15; SC.crew.mode = 'patrol'; SC.speed = 0; });
    await t.step(0.3); await t.ev(() => { greybox.aimInput.mouse = true; }); await t.step(0.6);
    await t.ev(() => { const c = greybox.kit.camera, d = c.getWorldDirection(new THREE.Vector3()); const k = (c.position.z < 32) ? (32 - c.position.z) / d.z : 7; const p = c.position.clone().addScaledVector(d, k); SC.pos.set(p.x, 0, 32); });
    await t.frames(1); await t.key('KeyF'); await t.step(1); await t.ev(() => { greybox.aimInput.mouse = false; });
    t.ok(await t.ev(() => greybox.kit.held()) === 'baton' && await t.ev(() => !SC.item), 'snatched: holding ' + await t.ev(() => greybox.kit.held()));
  } }, G),
  Object.assign({ name: 'out of sight, they search, then calm down', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 5, 12, 4, 1); greybox.kit.teleport(0, 0, 8); }); await scout(t, 0, 14); await hostile(t); await t.step(1);
    await t.ev(() => { greybox.crew.hostileT = 0; greybox.kit.teleport(0, 0, 0); }); await t.step(5.5);
    t.ok(await t.ev(() => SC.crew.mode) === 'search', 'searching: ' + await t.ev(() => SC.crew.mode));
    t.ok(await t.ev(() => [...document.querySelectorAll('div')].some((d) => d.textContent === '?' && d.style.display === 'block')), 'a "?" over them');
    await t.step(14);
    t.ok(await t.ev(() => SC.crew.mode) === 'patrol', 'back on patrol');
  } }, G),
  Object.assign({ name: 'chasing her they open a door, and pull the lever of a gate in their way', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.box(20, 0, 30, 8, 3, 0.4); k.box(30, 0, 30, 8, 3, 0.4); window.D = k.door(25, 30, { w: 2 }); k.teleport(25, 0, 25); });
    await scout(t, 25, 36); await hostile(t); let opened = false;
    for (let i = 0; i < 80 && !opened; i++) { await t.frames(4); opened = await t.ev(() => D.open > 0.5 && SC.pos.distanceTo(new THREE.Vector3(25, 0, 30)) < 3); }
    t.ok(opened, 'the door opened for the Scout');
  } }, Object.assign({}, G)),
  Object.assign({ name: 'a gate between them: the Scout pulls its lever', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.box(-5, 0, 6, 8, 3, 0.4); k.box(5, 0, 6, 8, 3, 0.4); window.S = k.switch(3, 0, 8.5, { id: 'g' }); window.D = k.door(0, 6, { w: 2, lock: 'switch:g', style: 'gate' }); k.teleport(0, 0, 2); });
    await scout(t, 0, 12); await hostile(t);
    for (let i = 0; i < 80 && !(await t.ev(() => S.on)); i++) await t.frames(4);
    t.ok(await t.ev(() => S.on), 'lever pulled');
  } }, G),
  Object.assign({ name: 'low cover: the Scout hops over it', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 6, 10, 1, 1); greybox.kit.teleport(0, 0, 2); window.TOP = 0; }); await scout(t, 0, 11); await hostile(t);
    await t.ev(() => greybox.kit.onUpdate(() => { TOP = Math.max(TOP, SC.pos.y); }));
    await t.step(5);
    t.ok(await t.ev(() => TOP) > 0.8, 'hopped up to ' + (await t.ev(() => TOP)).toFixed(2) + ' m');
    t.ok(await t.ev(() => SC.pos.z) < 6, 'and came over to her side');
  } }, G),
  Object.assign({ name: 'once she fights back, a Tech tases her (telegraphed)', run: async (t) => {
    await t.ev(() => { window.TC = greybox.kit.crew('tech', 25, 32); greybox.kit.teleport(25, 0, 25); greybox.crew.hostileT = 30; TC.tech.state = 'operate'; TC.tech.lastSeen.copy(greybox.player.pos); });
    let dazed = false;
    for (let i = 0; i < 100 && !dazed; i++) { await t.frames(4); dazed = await t.ev(() => !!greybox.player.act && greybox.player.act.type === 'dazed'); }
    t.ok(dazed, 'tased');
  } }, G)
] };
