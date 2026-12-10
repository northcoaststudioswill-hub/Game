// Materials: floors and textures drawn in code; blocks take them, floors lay them, the generator uses them.
module.exports = { query: '?', config: { things: [], missions: [], triggers: [], floor: 'grass' }, tests: [
  { name: 'every material draws; a block in a material sounds like it; a floor patch comes and goes', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, gb = greybox.gb, names = k.materials(), bad = names.filter((n) => { const m = gb.materials.material(n); return !m || !m.map || m.map.image.width !== 16; });
      const b = k.place({ type: 'box', at: [3, 0, 3], size: [2, 1, 2], material: 'planks' });
      const solid = gb.level.solids.find((q) => q.x0 === 2 && q.z0 === 2), wood = solid && solid.surface, tex = b.mesh.material.map && b.mesh.material.map.image.width;
      const n0 = gb.level.levelMeshes.length, f = k.place({ type: 'floor', area: [-6, -6, -2, -2], material: 'sand' }), n1 = gb.level.levelMeshes.length; gb.unplace(f);
      const wholeFloor = gb.placed().some((q) => q.spec.type === 'floor' && q.spec.material === 'grass');
      return { n: names.length, bad, wood, tex, n0, n1, n2: gb.level.levelMeshes.length, wholeFloor };
    });
    t.ok(r.n >= 18 && !r.bad.length, JSON.stringify(r));
    t.ok(r.wood === 'wood' && r.tex === 16 && r.n1 === r.n0 + 1 && r.n2 === r.n0 && r.wholeFloor, JSON.stringify(r));
  } },
  { name: 'generated levels come in their own materials, and the start and finish keep their colours', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, out = {};
      for (const kind of ['keep', 'maze', 'island', 'arena', 'obstacle']) {
        const s = k.levelSpecs(kind, { seed: 2 }), mats = new Set(s.filter((q) => q.material).map((q) => q.material));
        out[kind] = { floor: (s.find((q) => q.type === 'floor') || {}).material, mats: [...mats], orange: s.some((q) => q.color === '#ffb020' && !q.material) || kind !== 'obstacle' };
      }
      return out;
    });
    t.ok(r.keep.floor === 'stone' && r.maze.mats.includes('hedge') && r.island.mats.includes('grass') && r.island.mats.includes('sand') && r.arena.floor === 'sand' && r.obstacle.orange, JSON.stringify(r));
  } },
] };
