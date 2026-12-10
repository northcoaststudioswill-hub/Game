// Hiding (tall grass, the dark), enemies spreading round her, the sled pose, and the prompter's tall grass.
const base = { modules: { health: true }, missions: [], triggers: [] };
const cfg = (things, extra) => Object.assign({}, base, { things }, extra || {});
const GRASS = { type: 'tallgrass', area: [-3, -3, 3, 3], height: 1.2 };
module.exports = { query: '?', tests: [
  { name: 'tall grass: crouched in it she is well hidden, standing less, outside not at all; the eye shows', config: cfg([GRASS, { type: 'enemy', kind: 'grunt', at: [0, 0, -30], yaw: Math.PI, post: true }]), run: async (t) => {
    await t.step(0.3);
    const stand = await t.ev(() => greybox.kit.hidden());
    await t.ev(() => { greybox.kit.hero.state.wantCrouch = true; }); await t.step(0.3);
    const crouch = await t.ev(() => greybox.kit.hidden());
    const eye = await t.ev(() => getComputedStyle(document.getElementById('gbHidden')).display);
    await t.ev(() => { greybox.kit.hero.state.wantCrouch = false; greybox.kit.teleport(10, 0, 10); }); await t.step(0.3);
    const out = await t.ev(() => greybox.kit.hidden());
    t.ok(crouch >= 0.8 && stand >= 0.4 && stand < 0.8 && out === 0, 'crouched ' + crouch + ', standing ' + stand + ', outside ' + out);
    t.ok(eye !== 'none', 'the Hidden eye shows: ' + eye);
    t.ok(await t.ev(() => greybox.kit.inGrass(0, 0) && greybox.gb.hiding.PATCHES[0].mesh.count > 100), 'blades drawn');
  } },
  { name: 'crouched in the grass, an enemy 10 m off looking her way does not see her; out of it, it does', config: cfg([GRASS, { type: 'enemy', kind: 'grunt', at: [0, 0, -10], yaw: 0, post: true }]), run: async (t) => {
    await t.ev(() => { greybox.kit.hero.state.wantCrouch = true; }); await t.step(2);
    const hid = await t.ev(() => greybox.kit.enemies()[0]);
    t.ok(hid.mode === 'guard' && hid.suspicion === 0, 'unseen: ' + hid.mode + ' ' + hid.suspicion);
    await t.ev(() => { greybox.kit.hero.state.wantCrouch = false; greybox.kit.teleport(0, 0, -4); }); await t.step(1.5);
    t.ok(['alert', 'chase', 'suspect'].includes(await t.ev(() => greybox.kit.enemies()[0].mode)), 'seen out in the open');
  } },
  { name: 'at night she is harder to see, unless she stands in the light of a glow', config: cfg([{ type: 'glow', at: [10, 3, 0], radius: 10 }], { daynight: { hour: 23, run: false } }), run: async (t) => {
    await t.step(0.5);
    const dark = await t.ev(() => greybox.kit.hidden());
    await t.ev(() => greybox.kit.teleport(10, 0, 0)); await t.step(0.3);
    const lit = await t.ev(() => greybox.kit.hidden());
    t.ok(dark > 0.35 && lit < 0.05, 'dark ' + dark + ', in the light ' + lit);
  } },
  { name: 'the ones waiting their turn spread round her instead of bunching up', config: cfg([0, 1, 2, 3].map((i) => ({ type: 'enemy', kind: 'grunt', at: [i * 1.2 - 2, 0, -6], yaw: 0, group: 'g' }))), run: async (t) => {
    await t.ev(() => { for (const e of greybox.kit.enemies()) { e.c.enemy.mode = 'chase'; e.c.enemy.target = greybox.kit.hero; e.c.enemy.cool = 9; } });
    for (let i = 0; i < 30; i++) { await t.step(0.1); await t.ev(() => { greybox.kit.heal(); greybox.kit.teleport(0, 0, 0); }); }
    const a = await t.ev(() => greybox.kit.enemies().map((e) => Math.atan2(e.c.state.pos.x, e.c.state.pos.z)));
    let spread = 0;
    for (const x of a) for (const y of a) spread = Math.max(spread, Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y))));
    t.ok(spread > 2, 'round her (largest angle apart ' + spread.toFixed(2) + ' rad): ' + a.map((x) => x.toFixed(2)));
  } },
  { name: 'sledding pose: arms out, sat back', config: cfg([]), run: async (t) => {
    await t.ev(() => { const nx = 40, h = new Float32Array(41 * 41); for (let j = 0; j <= 40; j++) for (let i = 0; i <= nx; i++) h[j * 41 + i] = Math.max(0, Math.min(10, -40 + i * 2)) * 0.35; greybox.gb.level.setTerrain({ x0: -40, z0: -40, cell: 2, nx, nz: 40, h }); });
    await t.step(0.2);
    await t.ev(() => { greybox.kit.teleport(10, 6, 0); }); await t.step(0.3);
    await t.ev(() => { const P = greybox.kit.hero.state; P.yaw = -Math.PI / 2; P.vel.set(-5, 0, 0); P.act = { type: 'slide', t: 0, dur: 0.85, v0: 5 }; });
    await t.step(0.6);
    const r = await t.ev(() => { const N = greybox.kit.hero.nodes, P = greybox.kit.hero.state; return { hill: !!(P.act && P.act.hill), arm: Math.abs(N.shoulderL.rotation.z) }; });
    t.ok(r.hill && r.arm > 0.6, 'sledding with arms out: ' + JSON.stringify(r));
  } },
  { name: 'the prompter: a sneaking prompt gets tall grass on the way to the foes', config: cfg([]), run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, p = k.pitchPlan('sneak past the bandit camp in the hills without being seen'), out = k.pitchBuild(p, 5), th = out.game.things;
      return { grass: th.filter((s) => s.type === 'tallgrass').length, foes: th.filter((s) => s.type === 'enemy').length, log: out.log.map((l) => l[0] || l.what || l).join(',') };
    });
    t.ok(r.grass >= 2 && r.foes >= 1, 'grass ' + r.grass + ', foes ' + r.foes + ' (' + r.log + ')');
  } }
] };
