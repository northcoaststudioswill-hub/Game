// The crew use the level (a gate's lever, a door), disarm a guard, drop what they hold; the eagle carries a person.
const gate = [
  { type: 'box', at: [-9.3, 0, -6], size: [17.4, 3, 0.4] }, { type: 'box', at: [9.3, 0, -6], size: [17.4, 3, 0.4] },
  { type: 'door', at: [0, -6], alongX: true, lock: 'switch:g1', id: 'gate' },
  { type: 'switch', at: [3, 0, -9], id: 'g1' }
];
module.exports = { query: '?', tests: [
  { name: 'a scout chasing her pulls the lever of the gate between them, and comes through', config: { things: gate.concat([{ type: 'crew', role: 'scout', at: [0, 0, -12] }]), missions: [], triggers: [] }, run: async (t) => {
    await t.ev(() => { const c = greybox.kit.crewMembers()[0].c; c.crewMember.mode = 'chase'; c.crewMember.target = greybox.kit.hero; greybox.gb.crew.hostile && 0; greybox.kit.teleport(0, 0, -2); });
    let on = false;
    for (let i = 0; i < 24 && !on; i++) { await t.step(0.5); on = await t.ev(() => greybox.gb.levelkit.LK.switches[0].on); }
    t.ok(on, 'pulled the lever');
    let through = false;
    for (let i = 0; i < 20 && !through; i++) { await t.step(0.5); through = await t.ev(() => greybox.kit.crewMembers()[0].c.state.pos.z > -5); }
    t.ok(through, 'came through the gate: ' + JSON.stringify(await t.ev(() => { const c = greybox.kit.crewMembers()[0].c, S = c.crewMember; return [S.mode, c.state.pos.toArray().map((v) => +v.toFixed(1)), !!S.lever, !!S.viaDoor, S.stuckT, c.state.act && c.state.act.type]; })));
  } },
  { name: 'a scout can knock a bat out of her guard; hit hard, he drops his baton', config: { things: [{ type: 'crew', role: 'scout', at: [0, 0, -1.4], item: 'baton' }], missions: [], triggers: [] }, run: async (t) => {
    await t.ev(() => greybox.kit.give('bat')); await t.step(0.3);
    await t.page.mouse.move(400, 225); await t.page.mouse.down({ button: 'right' });   // hold aim: her bat up in guard
    await t.step(0.4);
    t.ok(await t.ev(() => greybox.gb.items.guarding(greybox.kit.hero)), 'guarding');
    let disarmed = false;
    for (let k = 0; k < 16 && !disarmed; k++) {
      disarmed = await t.ev(() => {
        const c = greybox.kit.crewMembers()[0].c, S = c.crewMember, h = greybox.kit.hero;
        greybox.kit.teleport(0, 0, 0); h.state.act = null; S.atk = null; greybox.test.step(30);   // back on her feet, guard up again
        if (!greybox.gb.items.guarding(h)) return false;
        S.mode = 'chase'; S.target = h; S.atk = { kind: 'strike', t: 0, windup: 0.01 };
        greybox.gb.motion.teleport(c, 0, 0, -1.4); greybox.test.step(3);
        return !greybox.kit.held();
      });
    }
    await t.page.mouse.up({ button: 'right' });
    t.ok(disarmed, 'disarmed (35% a strike)');
    const dropped = await t.ev(() => { const c = greybox.kit.crewMembers()[0].c; greybox.gb.motion.ragdoll(c, 5, 3, 0); greybox.test.step(5); return !(c.items && c.items.hand); });
    t.ok(dropped, 'a heavy hit: he dropped his baton');
  } },
  { name: 'the eagle grabs a person walking below and carries them; Command again drops them', config: { things: [{ type: 'walkers', route: [[0, -4], [0.1, -4]], count: 1 }], missions: [], triggers: [] }, run: async (t) => {
    await t.ev(() => greybox.kit.transform('eagle')); await t.step(1.2);
    await t.ev(() => { greybox.kit.teleport(0, 3, -2); greybox.kit.hero.creature.state = 'fly'; }); await t.step(0.1);
    await t.key('KeyG'); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.pedestrians()[0].state) === 'carried', 'carried');
    await t.ev(() => { greybox.kit.hero.creature.pos.set(6, 6, 6); }); await t.step(0.3);
    const p = await t.ev(() => greybox.kit.pedestrians()[0].pos.toArray());
    t.ok(Math.hypot(p[0] - 6, p[2] - 6) < 1 && p[1] > 3, 'hanging below the eagle: ' + p.map((v) => v.toFixed(1)));
    await t.key('KeyG'); await t.step(1.5);
    t.ok(await t.ev(() => ['down', 'up'].includes(greybox.kit.pedestrians()[0].state) && greybox.kit.pedestrians()[0].pos.y < 0.5), 'dropped: down on the ground');
  } }
] };
