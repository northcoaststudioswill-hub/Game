// Level generator: dungeons, towns, courses and arenas from a seed, as ordinary things the editor can change.
const CFG = { modules: { health: true }, things: [], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'the same seed gives the same level; another seed a different one', run: async (t) => {
    const r = await t.ev(() => {
      const a = JSON.stringify(greybox.kit.levelSpecs('dungeon', { seed: 3, at: [120, 0] })), b = JSON.stringify(greybox.kit.levelSpecs('dungeon', { seed: 3, at: [120, 0] }));
      const c = JSON.stringify(greybox.kit.levelSpecs('dungeon', { seed: 4, at: [120, 0] }));
      return { same: a === b, diff: a !== c, kinds: greybox.kit.levelKinds() };
    });
    t.ok(r.same && r.diff && ['dungeon', 'town', 'course', 'arena'].every((k) => r.kinds.includes(k)), JSON.stringify(r));
  } },
  { name: 'a dungeon: walls, a start, enemies, a locked last room with its key, a flag; she stands in the first room', run: async (t) => {
    const g = await t.ev(() => greybox.kit.generate('dungeon', { seed: 5, at: [120, 0] }));
    await t.step(0.5);
    const r = await t.ev((g) => {
      const specs = greybox.gb.placed().map((q) => q.spec).filter((s) => s.gen === g.id), n = (ty) => specs.filter((s) => s.type === ty).length;
      const h = greybox.kit.hero.state.pos;
      return { walls: n('box'), enemies: n('enemy'), door: n('door'), key: n('key'), flag: n('flag'), inFile: greybox.gb.game.things.filter((s) => s.gen === g.id).length, total: specs.length,
        h: [h.x, h.y, h.z], room: greybox.kit.room() };
    }, g);
    t.ok(g.rooms >= 5 && r.walls > 20 && r.enemies >= 3 && r.flag === 1, JSON.stringify(r));
    t.ok(r.door === 1 && r.key === 1, 'locked door and its key');
    t.ok(r.inFile === r.total && r.room.x1 >= 144, 'in the game file, room grown');
    t.ok(Math.abs(r.h[0] - g.start[0]) < 0.5 && Math.abs(r.h[2] - g.start[2]) < 0.5 && r.h[1] < 0.5, 'she starts in the first room');
    await t.hold('KeyW', 1.5);
    t.ok(await t.ev(() => greybox.kit.hero.state.pos.y) < 0.5, 'still on the floor (not on top of a wall)');
  } },
  { name: 'a course climbs; its pieces stand where it says; clear takes them all away', run: async (t) => {
    const g = await t.ev(() => greybox.kit.generate('course', { seed: 2, at: [-120, 0] }));
    await t.step(0.3);
    t.ok(g.top > 2 && g.count > 15, JSON.stringify(g));
    const top = await t.ev(() => greybox.gb.level.groundAt(greybox.kit.hero.state.pos.x, greybox.kit.hero.state.pos.z, 3, 0, 1).y);
    t.near(top, 0.4, 0.05, 'standing on the start pad');
    const n = await t.ev(() => greybox.kit.clearGenerated());
    t.ok(n === g.count && await t.ev(() => greybox.gb.game.things.length) === 0, 'removed ' + n);
  } },
  { name: 'a town and an arena build too (with the kits they use)', run: async (t) => {
    const a = await t.ev(() => greybox.kit.generate('town', { seed: 1, at: [0, 140], start: false }));
    const b = await t.ev(() => greybox.kit.generate('arena', { seed: 1, at: [-140, -140] }));
    await t.step(0.5);
    const r = await t.ev(() => ({ b: greybox.gb.placed().filter((q) => q.spec.type === 'building').length, en: greybox.kit.enemies().length }));
    t.ok(a.blocks >= 4 && r.b >= 6, 'town: ' + JSON.stringify([a, r]));
    t.ok(b.count > 20 && r.en >= 3, 'arena: ' + JSON.stringify(b));
  } },
  { name: 'the game file can ask for a level at start (built, not written in)', config: { generate: { kind: 'arena', seed: 9, at: [0, 0], start: true } }, run: async (t) => {
    await t.step(0.2);
    const r = await t.ev(() => ({ n: greybox.gb.placed().filter((q) => q.spec.gen === 'arena:9').length, file: greybox.gb.game.things.length }));
    t.ok(r.n > 15 && r.file === 0, JSON.stringify(r));
  } }
] };
module.exports.tests.push({ name: 'arena foes and hearts start clear of cover; nothing to pick up under the trader', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
  const r = await t.ev(() => { const k = greybox.kit, bad = [], under = [];
    for (let seed = 1; seed <= 40; seed++) { const s = k.levelSpecs('arena', { seed }), boxes = s.filter((q) => q.type === 'box');
      for (const e of s.filter((q) => q.type === 'enemy' || q.type === 'heart')) if (boxes.some((q) => Math.abs(e.at[0] - q.at[0]) < q.size[0] / 2 + 0.3 && Math.abs(e.at[2] - q.at[2]) < q.size[2] / 2 + 0.3)) bad.push(seed + ':' + e.type); }
    for (const seed of [9, 19]) { const g = k.pitchToGame('explore the wilds and collect gems, buy from a trader', seed), G = g.game || g, sh = (G.things || []).find((q) => q.type === 'shop');
      if (sh) for (const q of G.things) if (q.type === 'pickup' && Math.hypot(q.at[0] - sh.at[0], q.at[q.at.length === 2 ? 1 : 2] - sh.at[2]) < 1.5) under.push(seed); }
    return { bad, under }; });
  t.ok(!r.bad.length && !r.under.length, JSON.stringify(r));
} });
