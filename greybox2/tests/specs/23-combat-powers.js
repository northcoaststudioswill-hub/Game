// Combat (lock-on, dodge, lunge, breakfall) and powers (snare, launch, wall, vine, form commands).
const guard = { type: 'character', design: { name: 'Guard', body: 'man' }, at: [0, 0, -4], brain: 'idle' };
module.exports = { query: '?', config: { things: [guard, { type: 'box', at: [0, 0, -14], size: [8, 6, 1] }], missions: [], triggers: [] }, tests: [
  { name: 'lock on with Caps Lock: she squares up to him and strafes round', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; }); await t.step(0.3);
    await t.key('CapsLock'); await t.step(0.1);
    t.ok(await t.ev(() => { const o = greybox.kit.lockTarget(); return o && o.name; }) === 'Guard', 'locked on to the guard');
    await t.hold('KeyD', 1);
    const r = await t.ev(() => { const P = greybox.kit.hero.state, g = greybox.kit.characters().find((c) => c.name === 'Guard').state.pos; return { yaw: P.yaw, want: Math.atan2(g.x - P.pos.x, g.z - P.pos.z), x: P.pos.x }; });
    t.ok(Math.abs(Math.atan2(Math.sin(r.yaw - r.want), Math.cos(r.yaw - r.want))) < 0.3 && Math.abs(r.x) > 1, 'facing him while strafing: ' + JSON.stringify(r));
    await t.key('CapsLock'); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.lockTarget()) === null, 'let go');
  } },
  { name: 'locked on: Q dodges (untouchable), F from range lunges in and kicks', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; }); await t.step(0.3);
    await t.key('CapsLock'); await t.step(0.1);
    await t.key('KeyQ');
    const d = await t.ev(() => ({ act: greybox.kit.hero.state.act && greybox.kit.hero.state.act.type, inv: greybox.kit.hero.combat.invuln }));
    t.ok(d.act === 'dodge' && d.inv > 0, 'dodging: ' + JSON.stringify(d));
    await t.step(0.6);
    await t.ev(() => greybox.kit.teleport(0, 0, 0)); await t.step(0.2);
    await t.key('KeyF');
    t.ok(await t.ev(() => greybox.kit.hero.state.act && greybox.kit.hero.state.act.type) === 'lunge', 'lunging');
    let kicked = false;
    for (let i = 0; i < 20 && !kicked; i++) { await t.step(0.05); kicked = await t.ev(() => greybox.kit.hero.state.act && greybox.kit.hero.state.act.type === 'kick'); }
    const gap = await t.ev(() => { const g = greybox.kit.characters().find((c) => c.name === 'Guard').state.pos; return greybox.kit.hero.state.pos.distanceTo(g); });
    t.ok(kicked && gap < 2, 'closed in and kicked (gap ' + gap.toFixed(2) + ')');
  } },
  { name: 'G aimed at him: roots snare him where he stands', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; }); await t.step(0.3);
    await t.key('KeyG'); await t.step(0.2);
    const r = await t.ev(() => ({ held: greybox.kit.snared().map((o) => o.name), cd: greybox.kit.powerState().snare }));
    t.ok(r.held.includes('Guard') && r.cd > 2, 'snared: ' + JSON.stringify(r));
    await t.ev(() => { const g = greybox.kit.characters().find((c) => c.name === 'Guard'); g.state.vel.set(5, 0, 0); });
    await t.step(0.5);
    t.near(await t.ev(() => greybox.kit.characters().find((c) => c.name === 'Guard').state.pos.x), 0, 0.05, 'he stays put');
    await t.step(4);
    t.ok(await t.ev(() => greybox.kit.snared().length) === 0, 'let go after 4 s');
  } },
  { name: 'crouch + G launches her up; sprint + G grows a root wall', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(10, 0, 10)); await t.step(0.3);
    await t.down('KeyC'); await t.step(0.2); await t.key('KeyG'); await t.up('KeyC');
    let top = 0;
    for (let i = 0; i < 15; i++) { await t.step(0.05); top = Math.max(top, await t.ev(() => greybox.kit.hero.state.pos.y)); }
    t.ok(top > 3.5, 'launched to ' + top.toFixed(2));
    await t.step(2);
    await t.down('KeyW'); await t.down('ShiftLeft'); await t.step(0.6); await t.key('KeyG'); await t.step(0.6); await t.up('KeyW'); await t.up('ShiftLeft');
    t.ok(await t.ev(() => greybox.kit.rootWalls()) === 1, 'a root wall');
    const w = await t.ev(() => { const s = greybox.gb.powers.WALLS[0].solid; return [s.y0, s.y1]; });
    t.ok(w[0] === 0 && w[1] > 1.5, 'it stands on the ground and grows up: ' + JSON.stringify(w));
  } },
  { name: 'in the air, G casts the vine at the wall ahead and reels her in', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; greybox.kit.teleport(3, 0, -8); }); await t.step(0.3);
    await t.key('Space'); await t.step(0.15); await t.key('KeyG');
    const states = [];
    for (let i = 0; i < 20; i++) { await t.step(0.05); states.push(await t.ev(() => greybox.kit.powerState().vining)); }
    const z = await t.ev(() => greybox.kit.hero.state.pos.z);
    t.ok(states.includes('pull') && z < -11, 'pulled to the wall: z ' + z.toFixed(2) + ' ' + [...new Set(states)].join(','));
  } },
  { name: 'as an ocelot, G pounces and bowls him over', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; greybox.kit.teleport(0, 0, 4); greybox.kit.hero.state.yaw = Math.PI; }); await t.step(0.2);
    await t.ev(() => greybox.kit.transform('ocelot')); await t.step(1.2);
    await t.ev(() => { greybox.kit.hero.state.yaw = Math.PI; });
    await t.key('KeyG');
    let down = false;
    for (let i = 0; i < 30 && !down; i++) { await t.step(0.05); down = await t.ev(() => { const g = greybox.kit.characters().find((c) => c.name === 'Guard'); return g.rd.on || (g.state.act && g.state.act.type === 'bonk'); }); }
    t.ok(down, 'the guard went over');
  } }
] };
