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
