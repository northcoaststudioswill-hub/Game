// The crew: Scouts and Techs that spot a shapeshifter, chase, strike, net, jam, and go down after a few hits.
const scout = { type: 'crew', role: 'scout', at: [0, 0, -8], route: [[0, -8], [0, -12]] };
const tech = { type: 'crew', role: 'tech', at: [6, 0, -14], route: [[6, -14]] };
const CFG = { things: [scout], missions: [], triggers: [] };
module.exports = { query: '?', tests: [
  { name: 'a scout ignores a normal person, but a transformation sets him off and he chases', config: CFG, run: async (t) => {
    await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.crewMembers()[0].mode) === 'patrol', 'still on patrol');
    await t.ev(() => greybox.kit.transform('shiba')); await t.step(1.5);
    const m = await t.ev(() => greybox.kit.crewMembers()[0].mode);
    t.ok(m === 'chase' || m === 'alert', 'alerted: ' + m);
    const d0 = await t.ev(() => greybox.kit.crewMembers()[0].c.state.pos.distanceTo(greybox.kit.hero.state.pos));
    await t.step(1.5);
    const d1 = await t.ev(() => greybox.kit.crewMembers()[0].c.state.pos.distanceTo(greybox.kit.hero.state.pos));
    t.ok(d1 < d0 - 2, 'closing in: ' + d0.toFixed(1) + ' -> ' + d1.toFixed(1));
  } },
  { name: 'his strike is telegraphed, then knocks her', config: CFG, run: async (t) => {
    await t.ev(() => { const c = greybox.kit.crewMembers()[0].c; c.crewMember.mode = 'chase'; c.crewMember.target = greybox.kit.hero; greybox.gb.motion.teleport(c, 0, 0, -1.4); });
    let wind = false, hit = false;
    for (let i = 0; i < 40 && !hit; i++) {
      await t.step(0.05);
      const r = await t.ev(() => { const S = greybox.kit.crewMembers()[0].c.crewMember, P = greybox.kit.hero.state; return { atk: S.atk && !S.atk.done, hit: !!(P.act && (P.act.type === 'bonk' || P.act.type === 'stumble')) || greybox.kit.hero.rd.on }; });
      wind = wind || r.atk; hit = r.hit;
    }
    t.ok(wind && hit, 'wound up, then hit her: ' + JSON.stringify({ wind, hit }));
  } },
  { name: 'three hits and a scout stays down', config: CFG, run: async (t) => {
    const out = await t.ev(() => {
      const c = greybox.kit.crewMembers()[0].c, M = greybox.gb.motion;
      for (let i = 0; i < 3; i++) { M.knock(c, 1, 0, false); greybox.test.step(30); c.state.act = null; greybox.test.step(5); }
      greybox.test.step(400);
      return { out: greybox.kit.crewMembers()[0].out, rd: c.rd.on };
    });
    t.ok(out.out && out.rd, 'out cold: ' + JSON.stringify(out));
  } },
  { name: 'a tech sends a drone; tracked on the ground, she gets netted and mashes free', config: { things: [tech], missions: [], triggers: [] }, run: async (t) => {
    await t.ev(() => { greybox.kit.hero.lastPowerT = greybox.gb.time.t; greybox.kit.teleport(6, 0, -1); }); await t.step(0.5);
    await t.ev(() => { greybox.kit.hero.lastPowerT = greybox.gb.time.t; }); await t.step(1);
    t.ok(await t.ev(() => greybox.kit.drones()) === 1, 'a drone is up');
    let netted = false;
    for (let i = 0; i < 20 && !netted; i++) { await t.step(0.5); netted = await t.ev(() => !!(greybox.kit.hero.state.act && greybox.kit.hero.state.act.type === 'netted')); }
    t.ok(netted, 'netted');
    for (let i = 0; i < 7; i++) { await t.key('Space'); await t.step(0.05); }
    t.ok(await t.ev(() => !(greybox.kit.hero.state.act && greybox.kit.hero.state.act.type === 'netted')), 'ripped free');
  } },
  { name: 'a jammer blocks powers and transformations', config: { things: [tech], missions: [], triggers: [] }, run: async (t) => {
    await t.ev(() => { const c = greybox.kit.crewMembers()[0].c; greybox.gb.crew.JAM.pos.copy(greybox.kit.hero.state.pos); greybox.gb.crew.JAM.on = true; greybox.gb.crew.JAM.t = 1; });
    await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.jammed()), 'jammed');
    await t.key('KeyN'); await t.step(1);
    t.ok(await t.ev(() => greybox.kit.form()) === 'human', 'no transformation while jammed');
  } }
] };
