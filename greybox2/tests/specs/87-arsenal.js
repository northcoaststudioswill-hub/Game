// Arsenal: weapons that fire by themselves and grow; xp sparks and level-up cards; weapon crates.
const ring = (n, r) => Array.from({ length: n }, (_, i) => ({ type: 'enemy', kind: 'grunt', at: [Math.cos(i / n * 6.283) * r, 0, Math.sin(i / n * 6.283) * r] }));
module.exports = { query: '?', tests: [
  { name: 'every kind fires and hurts foes near her', config: { modules: { health: true }, missions: [], triggers: [], things: ring(6, 3.5) }, run: async (t) => {
    const kinds = await t.ev(() => greybox.kit.weaponKinds());
    t.ok(kinds.length === 16, 'kinds: ' + kinds.join());
    const res = {};
    for (const k of kinds) {
      res[k] = await t.ev((k) => { const S = greybox.gb.arsenal.S; S.clear();
        for (const r of greybox.gb.placed()) if (r.spec.type === 'enemy') greybox.kit.unplace(r.spec);
        for (let i = 0; i < 6; i++) greybox.kit.place({ type: 'enemy', kind: 'grunt', at: [Math.cos(i) * 3.5, 0, Math.sin(i) * 3.5] });
        const E = greybox.gb.enemies.ENEMIES.filter((e) => !e.off); greybox.kit.teleport(0, 0, 0);
        const hero = greybox.kit.hero; hero.state.vel.x = 3;   // the trail needs her moving
        greybox.kit.addWeapon(k, 3); const before = E.reduce((a, e) => a + greybox.gb.health.hp(e).hp, 0);
        for (let i = 0; i < 8; i++) { hero.state.vel.x = 3; greybox.test.seconds(0.5); }
        return Math.round(before - E.reduce((a, e) => a + greybox.gb.health.hp(e).hp, 0)); }, k);
    }
    const quiet = Object.keys(res).filter((k) => !(res[k] > 0));
    t.ok(!quiet.length, 'all hurt something: ' + JSON.stringify(res));
  } },
  { name: 'weapons from the game file; crates give and level them', config: { modules: { health: true }, missions: [], triggers: [], arsenal: { weapons: ['orbit', { kind: 'nova', level: 2 }] }, things: [{ type: 'weaponcrate', kind: 'orbit', at: [0, 0, 2] }, { type: 'weaponcrate', kind: 'mines', at: [0, 0, 4] }] }, run: async (t) => {
    const a = await t.ev(() => greybox.kit.weapons());
    t.ok(a.length === 2 && a[1].level === 2, 'start: ' + JSON.stringify(a));
    await t.ev(() => greybox.kit.teleport(0, 0, 2)); await t.step(0.3);
    await t.ev(() => greybox.kit.teleport(0, 0, 4)); await t.step(0.3);
    const b = await t.ev(() => greybox.kit.weapons());
    t.ok(b.length === 3 && b[0].level === 2 && b[2].kind === 'mines', 'crates: ' + JSON.stringify(b));
  } },
  { name: 'with xp, foes drop sparks; enough of them level her up and a card picks a weapon', config: { modules: { health: true }, missions: [], triggers: [], arsenal: { weapons: ['aura'], xp: true }, things: ring(6, 3) }, run: async (t) => {
    await t.ev(() => { for (const e of greybox.gb.enemies.ENEMIES) greybox.gb.health.damage(e, 999, greybox.kit.hero); });
    const a = await t.ev(() => greybox.kit.arsenalXP());
    await t.step(1.5);
    const b = await t.ev(() => ({ xp: greybox.kit.arsenalXP(), card: !!document.querySelector('.gb-levelup') && getComputedStyle(document.querySelector('.gb-levelup')).display, frozen: greybox.gb.frozen }));
    await t.ev(() => greybox.kit.pickCard(0));
    const c = await t.ev(() => ({ w: greybox.kit.weapons(), frozen: greybox.gb.frozen }));
    t.ok(a.drops === 6 && b.xp.level === 2 && b.card === 'flex' && b.frozen, 'level up: ' + JSON.stringify({ a, b }));
    t.ok(!c.frozen && (c.w.length === 2 || c.w[0].level === 2), 'picked: ' + JSON.stringify(c));
  } },
  { name: 'prompt words give auto weapons with xp; Change it adds and removes them', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, pi = greybox.gb.pitch; const g = k.pitchToGame('a survivors-like horde game in a graveyard', 3); const game = g.game || g;
      const P = pi.planFromText('a dungeon with goblins'); const a = k.changePlan(P, 'add auto weapons'); const b = k.changePlan(a.plan, 'remove the auto weapons');
      return { file: game.arsenal, health: game.modules.health, foes: game.things.filter((q) => q.type === 'enemy').length, a: a.plan.arsenal, b: b.plan.arsenal }; });
    t.ok(r.file && r.file.xp && r.file.weapons[0] === 'orbit' && r.health && r.foes >= 4, 'in the game: ' + JSON.stringify(r));
    t.ok(r.a === true && r.b === false, 'change it: ' + JSON.stringify(r));
  } }
] };
