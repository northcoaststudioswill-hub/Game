// Links: roads (along the ground, round walls, bridges over water), fences with gates, nature keeping off roads.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
const pos = () => greybox.kit.hero.state.pos;
module.exports = { query: '?', tests: [
  { name: 'a road over water builds a bridge she can walk across above the water', config: base([{ type: 'pool', area: [-5, -4, 5, 4] }, { type: 'road', pts: [[-14, 0], [14, 0]], width: 3 }]), run: async (t) => {
    const r = await t.ev(() => { const h = greybox.gb.placed().find((q) => q.spec.type === 'road').handle; return { bridges: h.bridges, solids: h.solids.length, top: greybox.gb.level.groundAt(0, 0, 10, 0.3, 20).y, onRoad: greybox.kit.onRoad(10, 0), off: greybox.kit.onRoad(10, 6) }; });
    t.ok(r.bridges === 1 && r.solids >= 1 && r.top > -0.2, JSON.stringify(r));
    t.ok(r.onRoad && !r.off, 'onRoad ' + r.onRoad + ' ' + r.off);
    await t.ev(() => greybox.kit.teleport(-9, 0.3, 0)); await t.step(0.3);
    await t.hold('KeyA', 5);
    const p = await t.ev(() => ({ x: greybox.kit.hero.state.pos.x, y: greybox.kit.hero.state.pos.y, wet: !!greybox.gb.level.inWater(0, 0), swim: !!greybox.kit.hero.state.swimming }));
    t.ok(p.x > 4 && !p.swim, 'crossed dry: ' + JSON.stringify(p));
  } },
  { name: 'a road from A to B goes round a wall', config: base([{ type: 'box', at: [0, 0, 0], size: [2, 3, 20] }, { type: 'road', from: [-10, 0], to: [10, 0] }]), run: async (t) => {
    await t.step(0.2);
    const r = await t.ev(() => { const h = greybox.gb.links.ROADS[0]; return { n: h.pts.length, through: h.pts.some((q) => Math.abs(q[0]) < 1 && Math.abs(q[1]) < 10), round: h.pts.some((q) => Math.abs(q[1]) > 10) }; });
    t.ok(r.n > 10 && !r.through && r.round, JSON.stringify(r));
  } },
  { name: 'walkers path round a fence through its gate, which swings open as she goes through', config: base([{ type: 'fence', area: [-4, 4, 4, 10], gate: [0, 4] }]), run: async (t) => {
    await t.step(0.2);
    const r = await t.ev(() => { const p = greybox.kit.navPath(3, 1, 3, 7) || []; return { n: p.length, gate: p.some((q) => Math.abs(q[0]) < 1.2 && Math.abs(q[1] - 4) < 1.2), wall: greybox.kit.navWalkable(3, 4) }; });
    t.ok(r.n > 1 && r.gate && !r.wall, JSON.stringify(r));
    await t.ev(() => greybox.kit.teleport(0, 0.3, 1)); await t.step(0.3);
    await t.hold('KeyW', 1);
    const g = await t.ev(() => ({ z: greybox.kit.hero.state.pos.z, open: greybox.gb.links.GATES[0].open }));
    await t.hold('KeyW', 1.5); g.z = await t.ev(() => greybox.kit.hero.state.pos.z);
    t.ok(g.z > 5 && g.open > 0.5, 'through the gate: ' + JSON.stringify(g));
  } },
  { name: 'trees keep off roads; roads and fences go when unplaced', config: base([{ type: 'road', pts: [[-20, 0], [20, 0]], width: 4 }, { type: 'scatter', biome: 'forest', area: [-20, -10, 20, 10], density: 3 }, { type: 'fence', pts: [[-5, 12], [5, 14]], style: 'stone' }]), run: async (t) => {
    const r = await t.ev(() => { const S = greybox.gb.level.solids; return { onRoad: S.filter((s) => s.plant && Math.abs((s.z0 + s.z1) / 2) < 1.6 && Math.abs((s.x0 + s.x1) / 2) < 19).length, plants: S.filter((s) => s.plant).length }; });
    t.ok(r.plants > 5 && r.onRoad === 0, JSON.stringify(r));
    const n = await t.ev(() => { const L = greybox.gb.level, before = L.solids.length; for (const q of greybox.gb.placed().slice()) if (q.spec.type === 'fence' || q.spec.type === 'road') greybox.gb.unplace(q.spec); return { before, after: L.solids.length, roads: greybox.gb.links.ROADS.length }; });
    t.ok(n.after < n.before && n.roads === 0, JSON.stringify(n));
  } }
] };
