// Juice: hit-stop, weapon trails, a combo counter that rewards variety, slow motion on the last foe.
module.exports = { query: '?', tests: [
  { name: 'a blow she lands catches the world for a moment and starts a combo; repeats count less than new moves', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'enemy', kind: 'grunt', at: [0, 0, 6] }, { type: 'enemy', kind: 'grunt', at: [6, 0, 6] }] }, run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => { const k = greybox.kit, H = k.hero, e = greybox.gb.enemies.ENEMIES[0], gbh = greybox.gb.health;
      gbh.damage(e, 6, H); const s1 = greybox.gb.time.scale; greybox.test.seconds(0.2); const s2 = greybox.gb.time.scale;
      gbh.damage(e, 6, H); greybox.gb.juice.comboAdd('kick', 6); const same = k.combo();
      greybox.gb.juice.comboAdd('air hit', 6); greybox.gb.juice.comboAdd('heavy swing', 6); const varied = k.combo();
      return { s1, s2, same, varied }; });
    t.ok(r.s1 < 0.1 && r.s2 === 1, 'hit-stop: ' + r.s1 + ' then ' + r.s2);
    t.ok(r.same.names.length >= 2 && r.same.mult < 2.1 && r.varied.mult > r.same.mult + 1.5, 'variety pays: ' + JSON.stringify(r));
    await t.step(3);
    const b = await t.ev(() => greybox.kit.combo());
    t.ok(!b.on && b.best === r.varied.score && b.total === b.best, 'banked: ' + JSON.stringify(b));
  } },
  { name: 'the last foe in sight going down slows time for a moment', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'enemy', kind: 'grunt', at: [0, 0, 6] }, { type: 'enemy', kind: 'grunt', at: [4, 0, 6] }] }, run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => { const E = greybox.gb.enemies.ENEMIES, h = greybox.gb.health, H = greybox.kit.hero;
      h.damage(E[0], 999, H); greybox.test.seconds(0.3); const one = greybox.gb.time.scale;
      h.damage(E[1], 999, H); greybox.test.seconds(0.3); const last = greybox.gb.time.scale; greybox.test.seconds(1.5); return { one, last, after: greybox.gb.time.scale }; });
    t.ok(r.one === 1 && r.last < 0.5 && r.after === 1, 'slow motion only for the last: ' + JSON.stringify(r));
  } },
  { name: 'a swung bat leaves a glowing smear that fades', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    await t.ev(() => greybox.kit.give('bat')); await t.step(0.3);
    await t.ev(() => greybox.kit.useItem()); await t.step(0.25);
    const a = await t.ev(() => { const tr = greybox.gb.juice.TRAILS.get(greybox.kit.hero); return tr ? { vis: tr.m.visible, n: tr.pts.length } : null; });
    await t.step(1.5);
    const b = await t.ev(() => greybox.gb.juice.TRAILS.get(greybox.kit.hero).m.visible);
    t.ok(a && a.vis && a.n > 5 && !b, 'smear: ' + JSON.stringify(a) + ' then ' + b);
  } },
  { name: 'less motion turns hit-stop and slow motion off', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'enemy', kind: 'grunt', at: [0, 0, 6] }] }, run: async (t) => {
    const s = await t.ev(() => { greybox.gb.access.A.lessMotion = true; greybox.gb.health.damage(greybox.gb.enemies.ENEMIES[0], 999, greybox.kit.hero); greybox.test.seconds(0.05); return greybox.gb.time.scale; });
    t.ok(s === 1, 'calm: ' + s);
  } }
] };
