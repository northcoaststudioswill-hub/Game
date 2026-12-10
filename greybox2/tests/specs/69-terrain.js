// Terrain: a height map under the level. Hills, a lake, cliffs that are walls, flats for towns, things lifted onto it.
const HILLS = { seed: 4, area: [-40, -40, 40, 40], hills: 0.8, rough: 0.4, water: 0.35, cliffs: 0, flats: [[-6, -6, 6, 6]] };
module.exports = { query: '?', config: { terrain: HILLS, things: [{ type: 'box', at: [10, 0, 10], size: [2, 1, 2] }, { type: 'pickup', what: 'coin', at: [-14, 0, 12] }], missions: [], triggers: [] }, tests: [
  { name: 'the same numbers give the same land; hills rise, a lake sits in the low ground, the start is flat', run: async (t) => {
    const r = await t.ev(() => {
      const L = greybox.gb.level, k = greybox.kit, T = greybox.gb.terrain;
      let hi = -99, lo = 99, wet = 0, n = 0;
      for (let x = -38; x <= 38; x += 2) for (let z = -38; z <= 38; z += 2) { const h = L.heightAt(x, z); hi = Math.max(hi, h); lo = Math.min(lo, h); if (L.inWater(x, z)) wet++; n++; }
      const a = T.heights({ seed: 4, hills: 0.8 }), b = T.heights({ seed: 4, hills: 0.8 }), c = T.heights({ seed: 5, hills: 0.8 });
      const flat = [L.heightAt(-5, -5), L.heightAt(5, 5), L.heightAt(0, 0), L.heightAt(-5, 5)];
      return { hi, lo, wet: wet / n, same: a.h.join() === b.h.join(), diff: a.h.join() !== c.h.join(), flat, water: L.terrain.water };
    });
    t.ok(r.same && r.diff, 'seeded ' + JSON.stringify({ same: r.same, diff: r.diff }));
    t.ok(r.hi > 5 && r.lo < -0.4 && r.water && r.wet > 0.05 && r.wet < 0.5, 'hills and a lake ' + JSON.stringify(r));
    t.ok(Math.max(...r.flat) - Math.min(...r.flat) < 0.05 && r.flat[0] > -0.3, 'flat start ' + JSON.stringify(r.flat));
  } },
  { name: 'the hero stands on the hills, a block and a coin at ground level are lifted onto them', run: async (t) => {
    await t.step(0.5);
    const r = await t.ev(() => {
      const L = greybox.gb.level, k = greybox.kit, h = k.hero;
      // find a dry spot on a hill and stand there
      let best = null; for (let x = -30; x <= 30; x += 3) for (let z = -30; z <= 30; z += 3) { const y = L.heightAt(x, z); if (Math.hypot(...L.gradAt(x, z)) < 0.4 && (!best || y > best[2])) best = [x, z, y]; }
      greybox.gb.motion.teleport(h, best[0], best[2] + 2, best[1]);
      return best;
    });
    await t.step(1.5);
    const p = await t.ev(() => { const L = greybox.gb.level, h = greybox.kit.hero, s = greybox.gb.placed(); const box = s.find((q) => q.spec.type === 'box' && q.spec.at[0] === 10).handle.solid; const coin = greybox.kit.pickups()[0];
      return { y: h.state.pos.y, ground: L.heightAt(h.state.pos.x, h.state.pos.z), boxY0: box.y0, under: Math.min(L.heightAt(9, 9), L.heightAt(11, 11), L.heightAt(9, 11), L.heightAt(11, 9)), coinY: coin && (coin.y !== undefined ? coin.y : coin.pos && coin.pos.y), coinGround: L.heightAt(-14, 12) }; });
    t.ok(r[2] > 2, 'a hill to stand on ' + JSON.stringify(r));
    t.near(p.y, p.ground, 0.25, 'on the hill ' + JSON.stringify(p));
    t.near(p.boxY0, p.under, 0.3, 'block on the lowest ground under it ' + JSON.stringify(p));
  } },
  { name: 'cliffs are walls: walking into a steep step stops you; gentle slopes can be walked up', config: { terrain: { seed: 2, area: [-40, -40, 40, 40], hills: 1, rough: 0.3, cliffs: 1 }, things: [], missions: [], triggers: [] }, run: async (t) => {
    const r = await t.ev(() => {
      const L = greybox.gb.level;
      // find a cliff: a steep spot with low ground beside it
      for (let x = -30; x <= 30; x += 0.5) for (let z = -30; z <= 30; z += 0.5) {
        const g = L.gradAt(x, z), s = Math.hypot(g[0], g[1]);
        if (s > 2.5 && L.heightAt(x, z) > 1) { const ux = g[0] / s, uz = g[1] / s; return { x, z, ux, uz, s }; }
      }
      return null;
    });
    t.ok(r, 'found a cliff');
    if (!r) return;
    // stand below it, facing it, and walk in
    const start = await t.ev((c) => {
      const L = greybox.gb.level, h = greybox.kit.hero, x = c.x - c.ux * 3, z = c.z - c.uz * 3;
      greybox.gb.motion.teleport(h, x, L.heightAt(x, z) + 0.5, z); h.state.yaw = Math.atan2(c.ux, c.uz);
      greybox.gb.camera.cam.yaw = h.state.yaw + Math.PI;
      h.moves = Object.assign({}, h.moves, { can: Object.assign({}, h.moves && h.moves.can, { climb: false }) });   // a body that cannot climb (climbers go up cliffs: spec 72)
      return { x, z, y: L.heightAt(x, z), top: L.heightAt(c.x + c.ux * 1.5, c.z + c.uz * 1.5) };
    }, r);
    await t.step(0.6);
    await t.hold('KeyW', 2.5);
    const end = await t.ev(() => { const s = greybox.kit.hero.state.pos; return { x: s.x, y: s.y, z: s.z }; });
    t.ok(end.y < start.top - 0.8, 'stopped at the foot of the cliff ' + JSON.stringify({ start, end }));
  } },
  { name: 'water in the low ground: walk in and swim', run: async (t) => {
    const w = await t.ev(() => { const L = greybox.gb.level; let deep = null; for (let x = -36; x <= 36; x++) for (let z = -36; z <= 36; z++) { const h = L.heightAt(x, z); if (h < -1.8 && (!deep || h < deep[2])) deep = [x, z, h]; } return deep; });
    t.ok(w, 'a deep spot');
    if (!w) return;
    await t.ev((d) => greybox.gb.motion.teleport(greybox.kit.hero, d[0], 0.5, d[1]), w);
    await t.step(2);
    const s = await t.ev(() => { const h = greybox.kit.hero; return { swim: !!h.state.swim || !!(h.move && h.move.P && h.move.P.swim), y: h.state.pos.y, wet: !!greybox.gb.level.inWater(h.state.pos.x, h.state.pos.z) }; });
    t.ok(s.wet && s.y > w[2] + 0.3 && s.y < 0, 'swimming, not on the bed ' + JSON.stringify({ s, w }));
  } },
  { name: 'the prompter: nature words make hills and lakes, a pet comes along, Change it flattens or adds water', config: { things: [], missions: [], triggers: [] }, run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, p = k.pitchPlan('a third-person game where you have a creature companion and walk around an open area with nature');
      const out = k.pitchBuild(p, 7), th = out.game.things, ter = th.find((s) => s.type === 'terrain'), dog = th.find((s) => s.type === 'dog');
      const mtn = k.pitchPlan('explore the mountains with cliffs and a lake'), town = k.pitchPlan('a cozy village'), flat = k.changePlan(p, 'make it flat, no water');
      const wolf = k.pitchPlan('a dungeon crawl with my loyal wolf'), noPet = k.pitchPlan('fight wolves in the forest');
      return { area: p.area, hasTer: !!ter, onFirst: th.indexOf(ter) < th.indexOf(th.find((s) => s.type === 'floor')), dog: dog && dog.species, dogOn: out.game.modules.dog,
        log: out.log.map((l) => l.tool), mtn: mtn.area, town: town.area, flat: flat.plan.area, did: flat.did, wolf: wolf.companion, noPet: noPet.companion || null };
    });
    t.ok(r.area.hills > 0.4 && r.area.water > 0 && r.hasTer && r.onFirst, 'hills under the explore area ' + JSON.stringify(r));
    t.ok(r.dog === 'shiba' && r.dogOn && r.log.includes('Companion'), 'a companion ' + JSON.stringify(r));
    t.ok(r.mtn.hills === 1 && r.mtn.cliffs >= 0.7 && r.mtn.water >= 0.5 && !r.town.hills, 'words ' + JSON.stringify({ mtn: r.mtn, town: r.town }));
    t.ok(r.flat.hills === 0 && r.flat.water === 0 && r.did.length === 2, 'change it ' + JSON.stringify(r.flat) + JSON.stringify(r.did));
    t.ok(r.wolf && r.wolf.species === 'shiba' && r.wolf.size > 1 && !r.noPet, 'wolf pet, not wolf foes ' + JSON.stringify({ wolf: r.wolf, noPet: r.noPet }));
  } },
  { name: 'the Area sheet: Hills puts land under the area; towns and the start stay flat; Keep keeps it', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, L = greybox.gb.level;
      k.areaPreview({ seed: 3, hills: 0.9, water: 0.3, density: 0.8 });
      const on = L.terrain.on, b = greybox.gb.placed().filter((q) => q.spec.type === 'building').map((q) => q.spec.area);
      const flatB = b.map((a) => { const hs = [L.heightAt(a[0], a[1]), L.heightAt(a[2], a[3]), L.heightAt(a[0], a[3]), L.heightAt(a[2], a[1])]; return Math.max(...hs) - Math.min(...hs); });
      const wetTrees = greybox.gb.placed().filter((q) => q.spec.type === 'tree' && L.inWater(q.spec.at[0], q.spec.at[2])).length;
      const n = k.areaKeep(), still = L.terrain.on;
      const hero = k.hero.state.pos;
      return { on, nB: b.length, worst: Math.max(0, ...flatB), wetTrees, n, still, heroAbove: hero.y - L.heightAt(hero.x, hero.z) };
    });
    t.ok(r.on && r.still && r.n > 20, 'terrain on and kept ' + JSON.stringify(r));
    t.ok(r.nB > 2 && r.worst < 0.6 && r.wetTrees === 0, 'flat plots, dry trees ' + JSON.stringify(r));
    t.ok(r.heroAbove > -0.1 && r.heroAbove < 1, 'hero at the start on the land ' + JSON.stringify(r));
  } },
] };
