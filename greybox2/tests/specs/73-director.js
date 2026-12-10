// The pacing director: waves after quiet, from out of sight; a rest with a heart when she is low; rewards ahead.
const WALL = { type: 'box', at: [0, 0, -8], size: [30, 4, 1] };
const base = (extra) => Object.assign({ modules: { health: true, director: true }, missions: [], triggers: [], things: [WALL], director: { quiet: 3, rest: 4 } }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'off by default', config: { modules: { health: true }, missions: [], triggers: [], things: [] }, run: async (t) => {
    t.ok(await t.ev(() => !greybox.kit.director), 'no director kit unless switched on');
  } },
  { name: 'after a quiet spell a small group comes from out of sight and searches for her', config: base(), run: async (t) => {
    await t.step(1);
    t.ok(await t.ev(() => greybox.kit.director().waves === 0), 'no wave yet');
    await t.step(3.5);
    const d = await t.ev(() => greybox.kit.director());
    t.ok(d.waves === 1 && d.spawned >= 1, 'a wave came: ' + JSON.stringify(d));
    const foes = await t.ev(() => greybox.kit.enemies().map((e) => {
      const h = greybox.kit.hero.state.pos, p = e.c.state.pos;
      return { d: Math.hypot(p.x - h.x, p.z - h.z), mode: e.mode, seen: greybox.gb.level.lineClear(new THREE.Vector3(h.x, h.y + 1.6, h.z), new THREE.Vector3(p.x, p.y + 1.2, p.z)) };
    }));
    t.ok(foes.length >= 1 && foes.every((f) => f.d > 15 && f.d < 32), 'far off: ' + JSON.stringify(foes));
    t.ok(foes.some((f) => /search|suspect|alert|chase/.test(f.mode)), 'coming to look: ' + foes.map((f) => f.mode));
    t.ok(await t.ev(() => !greybox.gb.game.things.some((s) => s.type === 'enemy')), 'not written into the game file');
  } },
  { name: 'a hard stretch brings a rest, and a heart turns up when she is low', config: base({ director: { quiet: 999, rest: 3 } }), run: async (t) => {
    await t.ev(() => { greybox.kit.directorNow(); greybox.kit.damage(greybox.kit.hero, 70); });
    await t.step(0.3);
    const d = await t.ev(() => greybox.kit.director());
    t.ok(d.phase === 'rest', 'resting: ' + JSON.stringify(d));
    t.ok(await t.ev(() => greybox.gb.health.HEARTS.length >= 1), 'a heart near her');
  } },
  { name: 'while she explores, a reward is put somewhere ahead', config: base({ director: { quiet: 999 } }), run: async (t) => {
    let got = 0;
    await t.ev(() => { window._rew = 0; greybox.gb.on('directorReward', () => { window._rew++; }); greybox.gb.director.D.rewardT = 0.1; });
    await t.step(2);
    got = await t.ev(() => window._rew);
    t.ok(got >= 1, 'reward placed (' + got + ')');
  } },
  { name: 'play data keeps pickups, alerts and waves for the critic', config: base({ things: [WALL, { type: 'pickup', what: 'coin', at: [0, 0.5, 1] }] }), run: async (t) => {
    await t.ev(() => { greybox.kit.directorNow(); greybox.kit.teleport(0, 0.2, 1); }); await t.step(1);
    const k = await t.ev(() => greybox.kit.playNow().events.map((e) => e.k));
    t.ok(k.includes('picked') && k.includes('wave'), 'events: ' + k.join(' '));
  } }
] };
