// Dressing: decor pieces, gardens, squares, house yards; the area generator and the prompter use them from words.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'every decor kind builds; standing ones are solid, beds and ponds are walkable', config: base([]), run: async (t) => {
    const r = await t.ev(() => { const out = {}; greybox.kit.decorKinds().forEach((k, i) => { const h = greybox.kit.decor(k, -30 + (i % 9) * 6, -30 + Math.floor(i / 9) * 6); out[k] = h.solids.length; }); return out; });
    t.ok(Object.keys(r).length >= 25 && r.well === 1 && r.barrel === 1 && r.flowerbed === 0 && r.pond === 0, JSON.stringify(r));
  } },
  { name: 'a fenced vegetable garden, an orchard and a square build their parts and go away cleanly', config: base([]), run: async (t) => {
    const r = await t.ev(() => { const L = greybox.gb.level, n0 = L.solids.length;
      const g = greybox.kit.garden([-10, -6, 2, 4], 'vegetables', { fence: true }), o = greybox.kit.garden([6, -6, 20, 6], 'orchard'), q = greybox.kit.square([-12, 10, 6, 24]);
      const types = (h) => h.subs.map((x) => x.spec.type).sort().join(',');
      const out = { g: types(g), o: types(o), q: types(q), qm: q.meshes.length, mid: q.middle, grow: L.solids.length - n0 };
      for (const sp of greybox.gb.placed().slice()) if (['garden', 'square'].includes(sp.spec.type)) greybox.gb.unplace(sp.spec);
      out.after = L.solids.length - n0; return out; });
    t.ok(/fence/.test(r.g) && /floor/.test(r.g) && /plant/.test(r.o) && /seat/.test(r.q) && r.qm >= 5 && r.grow > 10 && r.after === 0, JSON.stringify(r));
  } },
  { name: 'a house with a yard gets things by its style, none in front of the door', config: base([{ type: 'house', area: [-4, 2, 4, 8], style: 'cabin', face: 's', yard: true, seed: 2 }]), run: async (t) => {
    const r = await t.ev(() => { const h = greybox.gb.placed().find((q) => q.spec.type === 'house').handle; return h.yard ? h.yard.meshes.map((m) => [Math.round(m.position.x * 10) / 10, Math.round(m.position.z * 10) / 10]) : null; });
    t.ok(r && r.length >= 1 && r.every((p) => !(p[1] < 2 && Math.abs(p[0]) < 2.5)), JSON.stringify(r));
  } },
  { name: 'the prompter reads farm, market, camp, gardens, fences, houses to enter, launch pads, portals and the map', config: base([]), run: async (t) => {
    const r = await t.ev(() => {
      const ty = (G, x) => G.things.filter((q) => q.type === x);
      const g1 = greybox.kit.pitchToGame('a cozy fenced village with a market, gardens and a farm, houses you can enter, and a camp in the woods', 7), G1 = g1.game || g1;
      const g2 = greybox.kit.pitchToGame('explore and collect treasure in uncharted lands with launch pads, then take the portal to the dungeon', 8), G2 = g2.game || g2;
      return { sq: ty(G1, 'square').length, gardens: ty(G1, 'garden').length, barn: ty(G1, 'house').some((q) => q.style === 'barn'), tents: ty(G1, 'decor').filter((q) => q.kind === 'tent').length,
        inside: ty(G1, 'house').filter((q) => q.inside).length, houses: ty(G1, 'house').length, yards: ty(G1, 'house').filter((q) => q.yard).length, fences: ty(G1, 'fence').length,
        pads: ty(G2, 'launchpad').length, portals: ty(G2, 'portal').length, roads: ty(G2, 'road').length, map: G2.map, flow: G2.modules.flow, world: g1.log.find((q) => q.tool === 'World') };
    });
    t.ok(r.sq >= 1 && r.gardens >= 3 && r.barn && r.tents === 2 && r.inside >= r.houses - 2 && r.yards >= 3 && r.fences >= 2, 'village: ' + JSON.stringify(r));
    t.ok(r.pads >= 1 && r.portals === 2 && r.roads === 0 && r.map && r.map.explore && r.flow, 'explore: ' + JSON.stringify(r));
  } }
] };
module.exports.tests.push({ name: 'Change it adds and removes the new things in plain words', config: base([]), run: async (t) => {
  const r = await t.ev(() => { const P = greybox.gb.pitch.planFromText('a cozy village'); const a = greybox.kit.changePlan(P, 'add a farm and a market, let me go inside the houses'); const b = greybox.kit.changePlan(a.plan, 'remove the market');
    return { did: a.did, w: a.plan.world, inside: a.plan.area && a.plan.area.inside, did2: b.did, m2: b.plan.world.market }; });
  t.ok(r.w.farm && r.w.market && r.inside && r.m2 === false, JSON.stringify(r));
} });
module.exports.tests.push({ name: 'using decor: harvest grows back, the stall is a shop, the campfire heals and keeps her there', config: base([{ type: 'decor', kind: 'vegpatch', at: [0, 3] }, { type: 'decor', kind: 'stall', at: [6, 3], yaw: Math.PI }, { type: 'decor', kind: 'campfire', at: [-6, 3] }], { modules: { health: true }, dressing: { growSpeed: 50 } }), run: async (t) => {
  const r = await t.ev(async () => {
    const k = greybox.kit, h = k.hero, I = greybox.gb.interact, find = (nm) => I.LIST ? I.LIST.find((q) => q.name === nm) : null;
    const veg = greybox.gb.placed().find((q) => q.spec.kind === 'vegpatch').handle, its = (hd) => hd.its || [];
    const harvest = its(veg)[0]; harvest.use(h);
    const got = k.goods ? (k.goods(h).vegetable || 0) : -1, hidden = !veg.meshes[0].getObjectByName('crop').visible, offered = harvest.when(h);
    await new Promise((res) => setTimeout(res, 1400));
    const back = veg.meshes[0].getObjectByName('crop').visible && harvest.when(h);
    const shops = greybox.gb.economy.SHOPS.filter((q) => q.spec.bare).map((q) => q.sells.length);
    k.damage(h, 50); const before = k.health(h).hp; its(greybox.gb.placed().find((q) => q.spec.kind === 'campfire').handle)[0].use(h);
    return { got, hidden, offered, back, shops, before, after: k.health(h).hp, respawn: greybox.gb.missions.SAVE.respawn };
  });
  t.ok(r.got === 3 && r.hidden && !r.offered && r.back, 'harvest: ' + JSON.stringify(r));
  t.ok(r.shops.length === 1 && r.shops[0] >= 3, 'stall shop: ' + JSON.stringify(r.shops));
  t.ok(r.after > r.before && r.respawn && Math.abs(r.respawn[0] + 4.8) < 0.5, 'campfire: ' + JSON.stringify(r));
} });
module.exports.tests.push({ name: 'villages have villagers walking their paths; "abandoned" has none', config: base([]), run: async (t) => {
  const r = await t.ev(() => { const k = greybox.kit, w = (o) => k.areaSpecs(Object.assign({ style: 'village', seed: 4 }, o)).filter((q) => q.type === 'walkers');
    const P1 = greybox.gb.pitch.planFromText('a bustling village market'), P2 = greybox.gb.pitch.planFromText('an abandoned village');
    const def = w({}), busy = w({ people: 1 }), none = w({ people: 0 });
    return { def: def.length, n: def.map((q) => q.count), busy: busy.map((q) => q.count), none: none.length, len: def[0] && def[0].route.length, p1: P1.area && P1.area.people, p2: P2.area && P2.area.people };
  });
  t.ok(r.def >= 1 && r.len >= 4 && r.none === 0 && r.busy[0] > r.n[0], JSON.stringify(r));
  t.ok(r.p1 === 1 && r.p2 === 0, 'words: ' + JSON.stringify(r));
} });
module.exports.tests.push({ name: 'prompt words: cooking, herbs and errands; villages keep a day and night clock', config: base([]), run: async (t) => {
  const r = await t.ev(() => { const k = greybox.kit, ty = (G, x) => (G.things || []).filter((q) => q.type === x);
    const g1 = k.pitchToGame('a cozy village where you cook meals and run errands for the villagers', 5), G1 = g1.game || g1;
    const g2 = k.pitchToGame('a dungeon crawl with an herbalist and errands to run', 5), G2 = g2.game || g2;
    const g3 = k.pitchToGame('a cozy village, always day', 5), G3 = g3.game || g3;
    const P = greybox.gb.pitch.planFromText('a cozy village'), c = k.changePlan(P, 'add cooking and errands, always day');
    return { fire: ty(G1, 'decor').some((q) => q.kind === 'campfire'), herbs: ty(G1, 'garden').filter((q) => q.kind === 'herbs').length, veg: ty(G1, 'garden').some((q) => q.kind === 'vegetables'),
      run1: G1.daynight && G1.daynight.run, talk2: ty(G2, 'walkers').some((q) => q.opts && q.opts.talk), herbs2: ty(G2, 'garden').some((q) => q.kind === 'herbs'), run3: G3.daynight && G3.daynight.run,
      did: c.did, cw: c.plan.world, day: c.plan.dayCycle };
  });
  t.ok(r.fire && r.herbs === 1 && r.veg && r.run1 === true, 'cook village: ' + JSON.stringify(r));
  t.ok(r.talk2 && r.herbs2 && r.run3 === false, 'errands, herbs, always day: ' + JSON.stringify(r));
  t.ok(r.cw.cook && r.cw.errands && r.day === false, 'change it: ' + JSON.stringify(r));
} });
