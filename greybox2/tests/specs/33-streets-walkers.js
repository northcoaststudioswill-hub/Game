// City pieces on any level, walkers on any level, and v22's kit helpers (spawnCritter, securityTech, area triggers).
const CFG = { things: [
  { type: 'building', area: [10, 10, 18, 18], height: 9, pipes: [['s', 2]], roof: [[3, 3, 'ac']] },
  { type: 'car', at: [4, 8] }, { type: 'tree', at: [-6, 8] }, { type: 'lamp', at: [-3, 8] },
  { type: 'walkers', route: [[-10, -10], [10, -10], [10, -14], [-10, -14]], count: 5 }
], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'a building, a car, a tree and a lamp on a plain level; climb the building\'s drainpipe to its roof', run: async (t) => {
    const r = await t.ev(() => ({ pieces: greybox.kit.cityPieces().map((g) => g.name.split(':')[0]), top: greybox.gb.level.solids.some((s) => Math.abs(s.y1 - 9.15) < 0.01 && s.x0 === 10) }));
    t.ok(['building', 'car', 'tree', 'street lamp'].every((k) => r.pieces.includes(k)) && r.top, 'placed: ' + r.pieces.join(', '));
    await t.ev(() => greybox.kit.teleport(12, 0, 8.6)); await t.step(0.3);
    await t.hold('KeyW', 6);
    t.ok(await t.ev(() => greybox.kit.hero.state.pos.y) > 8, 'on the roof by the pipe');
  } },
  { name: 'the editor can pick a building and delete it: its collision goes too', run: async (t) => {
    await t.ev(() => { greybox.kit.edit(true); greybox.kit.editPick(greybox.kit.config.things[0]); greybox.kit.editDelete(); });
    const r = await t.ev(() => ({ top: greybox.gb.level.solids.some((s) => Math.abs(s.y1 - 9.15) < 0.01 && s.x0 === 10), pieces: greybox.kit.cityPieces().filter((g) => g.name.startsWith('building')).length }));
    t.ok(!r.top && r.pieces === 0, 'gone: ' + JSON.stringify(r));
    await t.ev(() => greybox.kit.editUndo());
    t.ok(await t.ev(() => greybox.kit.cityPieces().some((g) => g.name.startsWith('building'))), 'undo brings it back');
  } },
  { name: 'walkers on a plain level walk their route, and get knocked over', run: async (t) => {
    const a = await t.ev(() => greybox.kit.pedestrians().map((p) => p.pos.toArray()));
    await t.step(3);
    const b = await t.ev(() => greybox.kit.pedestrians().map((p) => p.pos.toArray()));
    t.ok(a.length === 5 && a.filter((p, i) => Math.hypot(p[0] - b[i][0], p[2] - b[i][2]) > 1).length >= 4, 'walking');
    t.ok(b.every((p) => p[2] < -9 && p[2] > -15), 'on their route');
    await t.ev(() => greybox.kit.knockPedestrian(greybox.kit.pedestrians()[0], 3, 3, 0)); await t.step(0.5);
    t.ok(await t.ev(() => greybox.kit.pedestrians()[0].state) === 'down', 'knocked over');
  } },
  { name: 'v22 helpers: spawnCritter, securityTech, kit.bench, and an area trigger calling code', run: async (t) => {
    const r = await t.ev(() => {
      greybox.kit.spawnCritter('eagle', 5, 0, -5); greybox.kit.securityTech([[0, 20], [10, 20]]); greybox.kit.bench(0, 4, true);
      window.IN = 0; window.OUT = 0;
      greybox.kit.trigger({ x0: -2, x1: 2, z0: -22, z1: -18 }, () => { window.IN++; }, () => { window.OUT++; }, true);
      return { eagle: greybox.kit.characters().some((c) => c.creature && c.creature.id === 'eagle'), tech: greybox.kit.crewMembers().some((m) => m.role === 'tech'), seat: greybox.kit.config.things.some((q) => q.type === 'seat') };
    });
    t.ok(r.eagle && r.tech && r.seat, 'made: ' + JSON.stringify(r));
    await t.ev(() => greybox.kit.teleport(0, 0, -20)); await t.step(0.2);
    await t.ev(() => greybox.kit.teleport(0, 0, 0)); await t.step(0.2);
    t.ok(await t.ev(() => window.IN === 1 && window.OUT === 1), 'entered and left');
  } }
] };
