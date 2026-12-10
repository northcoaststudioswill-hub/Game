// The world map, launch pads, and the prompter joining places together (flow, roads, signposts).
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'the map draws the level with found places to tap; explore mode starts in fog', config: base([{ type: 'pool', area: [-6, -4, 6, 4] }, { type: 'road', pts: [[-14, 0], [14, 0]] }, { type: 'signpost', at: [10, 10], name: 'Mill' }, { type: 'box', at: [-10, 0, 10], size: [4, 3, 4] }], { map: { explore: true } }), run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => { greybox.kit.findPlace('Mill'); const url = greybox.kit.mapImage(); return { len: url.length, hits: greybox.kit.mapHits(), seen: greybox.kit.mapExplored() }; });
    t.ok(r.len > 3000 && r.seen > 0 && r.seen < 0.5, 'map drawn, part explored: ' + JSON.stringify({ len: r.len, seen: r.seen }));
    t.ok(r.hits.length === 0, 'the Mill is still in the fog');
    await t.ev(() => greybox.kit.teleport(10, 0.3, 8)); await t.step(0.3);
    const h = await t.ev(() => { greybox.kit.mapImage(); return greybox.kit.mapHits(); });
    t.ok(h.length === 1 && h[0].name === 'Mill', JSON.stringify(h));
    const px = await t.ev(() => { const c = document.createElement('canvas'); greybox.gb.worldmap.draw(c); const B = greybox.gb.worldmap.extent(); const g = c.getContext('2d'), s = c.width / (B.x1 - B.x0); const at = (x, z) => Array.from(g.getImageData(Math.round((x - B.x0) * s), Math.round((z - B.z0) * s), 1, 1).data.slice(0, 3)); return { water: at(0, 2.5), box: at(-10, 10) }; });
    t.ok(px.water[2] > px.water[0] + 40 && px.box[0] < 140, 'water is blue, the block is dark: ' + JSON.stringify(px));
  } },
  { name: 'a launch pad throws her in an arc onto a high ledge', config: base([{ type: 'box', at: [0, 0, 12], size: [6, 5, 6] }, { type: 'launchpad', at: [0, 0], to: [0, 12] }]), run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0.3, -3)); await t.step(0.3);
    await t.ev(() => greybox.kit.teleport(0, 0.1, 0)); await t.step(0.25);
    const mid = await t.ev(() => ({ fly: greybox.kit.flying(), y: greybox.kit.hero.state.pos.y }));
    await t.step(2.5);
    const p = await t.ev(() => greybox.kit.hero.state.pos);
    t.ok(mid.fly === 1 && Math.abs(p.z - 12) < 2 && p.y > 4.5, 'landed on the ledge: ' + JSON.stringify({ mid, p }));
  } },
  { name: 'the prompter joins areas with a road and signposts, and ends the game with a win card', config: base([]), run: async (t) => {
    const r = await t.ev(() => {
      const g = greybox.kit.pitchToGame('explore and collect treasure in the wilds, then find the dungeon of monsters; you have 3 lives', 4), G = g.game || g;
      const ty = (x) => G.things.filter((q) => q.type === x);
      const g2 = greybox.kit.pitchToGame('a timed arena: survive 2 minutes against zombies', 5), G2 = g2.game || g2;
      return { roads: ty('road').length, signs: ty('signpost').map((q) => q.name), flow: G.flow, mod: G.modules.flow, flow2: G2.flow, log: g.log.map((q) => q.tool).join('|') };
    });
    t.ok(r.roads === 1 && r.signs.length >= 3 && r.mod && r.flow.lives === 3 && /^quest:/.test(r.flow.win), JSON.stringify(r).slice(0, 400));
    t.ok(r.flow2 && r.flow2.timer === 120 && r.flow2.survive, 'survive 2 minutes: ' + JSON.stringify(r.flow2));
  } }
] };
module.exports.tests.push(
  { name: 'a house she can walk into: in through the door, the roof hides while she is inside', config: base([{ type: 'house', area: [-4, 2, 4, 8], style: 'cottage', face: 's', inside: true, seed: 3 }]), run: async (t) => {
    const r0 = await t.ev(() => { const h = greybox.gb.placed().find((q) => q.spec.type === 'house').handle; return { inner: !!h.inner, door: h.inner && h.inner.walls.s.filter((b) => b.solid).length }; });
    t.ok(r0.inner && r0.door === 3, JSON.stringify(r0));
    const door = await t.ev(() => { const I = greybox.gb.placed().find((q) => q.spec.type === 'house').handle.inner, s = I.walls.s.filter((b) => b.solid); return [(s[0].solid.x1 + s[1].solid.x0) / 2]; });
    await t.ev((x) => greybox.kit.teleport(x, 0.3, -1), door[0]); await t.step(0.3);
    await t.hold('KeyW', 2.2);
    const r = await t.ev(() => { const h = greybox.gb.placed().find((q) => q.spec.type === 'house').handle, p = greybox.kit.hero.state.pos; return { z: p.z, roof: h.inner.roofParts.some((b) => b.mesh.visible), deco: h.deco.visible }; });
    t.ok(r.z > 2.6 && !r.roof && !r.deco, 'inside with the roof hidden: ' + JSON.stringify(r));
  } },
  { name: 'Check game says what she cannot walk to', config: base([{ type: 'box', at: [10, 0, 6], size: [8, 3, 0.4] }, { type: 'box', at: [10, 0, 14], size: [8, 3, 0.4] }, { type: 'box', at: [6, 0, 10], size: [0.4, 3, 8] }, { type: 'box', at: [14, 0, 10], size: [0.4, 3, 8] }, { type: 'pickup', what: 'coin', at: [10, 0, 10] }, { type: 'pickup', what: 'coin', at: [-8, 0, 0] }]), run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => greybox.kit.checkGame().items.filter((i) => /walked to/.test(i.text)).map((i) => i.at));
    t.ok(r.length === 1 && Math.abs(r[0][0] - 10) < 0.1, JSON.stringify(r));
  } }
);
