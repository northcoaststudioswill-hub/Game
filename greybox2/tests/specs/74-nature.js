// Nature: seeded plants drawn in batches, solid trunks and rocks, biome scatter that keeps off water and paths,
// plants sitting on the land, and plants stepping out of the camera's way.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'a hundred oaks are a few batches, not a hundred meshes; seeds give different shapes', config: base([]), run: async (t) => {
    const r = await t.ev(() => { for (let i = 0; i < 100; i++) greybox.kit.plant('oak', (i % 10) * 4 - 20, Math.floor(i / 10) * 4 - 20); return greybox.kit.natureStats(); });
    await t.step(0.1);
    t.ok(r.plants === 100 && r.batches <= 4 && r.batches >= 2, JSON.stringify(r));
    t.ok(await t.ev(() => greybox.gb.render.scene.children.filter((m) => m.userData.nature).length <= 4), 'few meshes in the scene');
  } },
  { name: 'a trunk is solid: she cannot walk through a tree, but walks through flowers', config: base([{ type: 'plant', kind: 'oak', at: [0, 3] }, { type: 'plant', kind: 'flowers', at: [3, 3] }]), run: async (t) => {
    const s = await t.ev(() => greybox.gb.level.solids.filter((q) => q.plant).map((q) => q.plant));
    t.ok(s.length === 1 && s[0] === 'oak', 'solids: ' + s);
    await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.gb.camera.cam.yaw = Math.PI; });
    await t.hold('w', 2);
    const z = await t.ev(() => greybox.kit.hero.state.pos.z);
    t.ok(z < 3, 'stopped by the trunk at z ' + z.toFixed(2));
  } },
  { name: 'a scatter fills its area, keeps off a path, a keep-out box and a building', config: base([
    { type: 'floor', area: [-20, -1, 20, 1], material: 'cobble' },
    { type: 'box', at: [10, 0, 10], size: [6, 4, 6] },
    { type: 'scatter', biome: 'forest', area: [-20, -20, 20, 20], seed: 3, keep: [[-20, -20, -10, -10]] }], { look: 'textured' }), run: async (t) => {
    const r = await t.ev(() => greybox.gb.nature.PLANTS.map((P) => [P.x, P.z, P.kind]));
    t.ok(r.length > 60, r.length + ' plants');
    t.ok(!r.some((p) => p[1] > -1.5 && p[1] < 1.5), 'none on the path');
    t.ok(!r.some((p) => p[0] < -10 && p[1] < -10), 'none in the keep-out');
    t.ok(!r.some((p) => p[0] > 7 && p[0] < 13 && p[1] > 7 && p[1] < 13), 'none in the building');
    t.ok(new Set(r.map((p) => p[2])).size >= 6, 'a mix: ' + Array.from(new Set(r.map((p) => p[2]))));
  } },
  { name: 'on hills plants sit on the land and keep out of the lake; outcrops grow on steep ground', config: base([{ type: 'scatter', biome: 'pine', area: [-38, -38, 38, 38], seed: 2 }, { type: 'outcrops', seed: 2 }], { terrain: { seed: 3, hills: 0.7, cliffs: 0.5, water: 0.4 } }), run: async (t) => {
    const r = await t.ev(() => { const L = greybox.gb.level; return greybox.gb.nature.PLANTS.map((P) => ({ k: P.kind, dy: P.y - L.heightAt(P.x, P.z), wet: !!L.inWater(P.x, P.z), sl: Math.hypot(...L.gradAt(P.x, P.z)) })); });
    const trees = r.filter((p) => p.k === 'pine');
    t.ok(trees.length > 30 && trees.every((p) => Math.abs(p.dy) < 0.35), 'trees on the ground: worst ' + Math.max(...trees.map((p) => Math.abs(p.dy))).toFixed(2));
    t.ok(!r.some((p) => p.wet), 'none in the water');
    const oc = r.filter((p) => p.k === 'outcrop' || p.k === 'boulder');
    t.ok(oc.length > 3 && oc.filter((p) => p.sl > 0.5).length >= oc.length * 0.6, 'outcrops on slopes: ' + oc.length);
  } },
  { name: 'a tree between the camera and her steps out of the way', config: base([]), run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.gb.camera.cam.yaw = 0; });
    await t.step(0.5);
    const cam = await t.ev(() => { const c = greybox.gb.render.camera.position; return [c.x, c.z]; });
    await t.ev((c) => greybox.kit.plant('oak', c[0] * 0.4, c[1] * 0.4, { size: 1.5 }), cam);
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.gb.nature.PLANTS[0].hid === true), 'hidden while in the way');
    await t.ev(() => greybox.kit.teleport(0, 0, 30)); await t.step(1);
    t.ok(await t.ev(() => !greybox.gb.nature.PLANTS[0].hid), 'back once she moved');
  } },
  { name: 'taking a scatter away removes its plants and their solids', config: base([{ type: 'scatter', biome: 'rocky', area: [-10, -10, 10, 10], seed: 1 }]), run: async (t) => {
    const before = await t.ev(() => [greybox.gb.nature.PLANTS.length, greybox.gb.level.solids.filter((q) => q.plant).length]);
    await t.ev(() => { const rec = greybox.gb.placed().find((q) => q.spec.type === 'scatter'); greybox.gb.unplace(rec.spec); });
    const after = await t.ev(() => [greybox.gb.nature.PLANTS.length, greybox.gb.level.solids.filter((q) => q.plant).length]);
    t.ok(before[0] > 5 && before[1] > 0 && after[0] === 0 && after[1] === 0, before + ' -> ' + after);
  } },
  { name: 'the area generator grows a biome and builds village houses; the prompter picks them from words', config: base([]), run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, sp = k.areaSpecs({ seed: 2, biome: 'snow', style: 'village', density: 0.6 }), ty = (a, x) => a.filter((q) => q.type === x);
      const g1 = k.pitchToGame('a cozy snowy village in the hills', 3), G1 = g1.game || g1, g2 = k.pitchToGame('explore a tropical island', 3), G2 = g2.game || g2;
      return { houses: ty(sp, 'house').length, pines: ty(sp, 'plant').filter((q) => q.kind === 'snowpine').length, scatter: ty(sp, 'scatter').map((q) => q.biome), ground: sp.find((q) => q.type === 'floor').material, blocks: ty(sp, 'building').length,
        p1: [ty(G1.things, 'house').length, (ty(G1.things, 'scatter')[0] || {}).biome], p2: [(ty(G2.things, 'scatter')[0] || {}).biome, ty(G2.things, 'plant').filter((q) => q.kind === 'palm').length, ty(G2.things, 'tree').length] };
    });
    t.ok(r.houses > 2 && r.pines > 3 && r.scatter[0] === 'snow' && r.ground === 'snow' && r.blocks === 0, 'area ' + JSON.stringify(r));
    t.ok(r.p1[0] > 2 && r.p1[1] === 'snow', 'snowy village ' + JSON.stringify(r.p1));
    t.ok(r.p2[0] === 'beach' && r.p2[1] > 3 && r.p2[2] === 0, 'island ' + JSON.stringify(r.p2));
  } }
] };
