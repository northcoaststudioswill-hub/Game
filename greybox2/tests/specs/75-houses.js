// Houses: solid walls, a roof she can walk up, the door towards the path, a footing on hills, and taking one away.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
module.exports = { query: '?', tests: [
  { name: 'every style builds, with solid walls and its own decorations', config: base([]), run: async (t) => {
    const r = await t.ev(() => greybox.kit.houseStyles().map((st, i) => { const h = greybox.gb.place({ type: 'house', style: st, at: [i * 12 - 40, 20], seed: i }); return [st, h.style, h.parts.length, h.deco.geometry.attributes.position.count]; }));
    t.ok(r.length === 8 && r.every((q) => q[0] === q[1] && q[2] >= 3 && q[3] > 50), JSON.stringify(r));
  } },
  { name: 'she cannot walk through a wall, and can stand on the gable roof', config: base([{ type: 'house', style: 'cottage', area: [-3, 4, 3, 9], face: 'n', seed: 2 }]), run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.gb.camera.cam.yaw = Math.PI; });
    await t.hold('w', 2);
    const z = await t.ev(() => greybox.kit.hero.state.pos.z);
    t.ok(z < 4, 'stopped at the wall: z ' + z.toFixed(2));
    const ramps = await t.ev(() => greybox.gb.level.solids.filter((s) => s.ramp).length);
    t.ok(ramps === 2, 'two roof ramps: ' + ramps);
    await t.ev(() => greybox.kit.teleport(0, 7, 5.5)); await t.step(1.5);
    const y = await t.ev(() => greybox.kit.hero.state.pos.y);
    t.ok(y > 3, 'standing on the roof at y ' + y.toFixed(2));
  } },
  { name: 'without a face the door turns to the nearest path', config: base([{ type: 'floor', area: [-20, -1, 20, 1], material: 'cobble' }, { type: 'house', area: [-3, 3, 3, 8], seed: 1 }, { type: 'house', area: [-3, -8, 3, -3], seed: 2 }]), run: async (t) => {
    const f = await t.ev(() => greybox.gb.placed().filter((q) => q.spec.type === 'house').map((q) => q.handle.face));
    t.ok(f[0] === 's' && f[1] === 'n', 'faces: ' + f);
  } },
  { name: 'on a hillside it sits on a stone footing, not floating or buried', config: base([{ type: 'house', style: 'house', area: [6, 6, 14, 12], seed: 3 }], { terrain: { seed: 5, hills: 0.8 } }), run: async (t) => {
    const r = await t.ev(() => { const h = greybox.gb.placed().find((q) => q.spec.type === 'house').handle, L = greybox.gb.level, hs = [[6, 6], [14, 6], [6, 12], [14, 12]].map((q) => L.heightAt(q[0], q[1])); return { foot: h.parts[0].solid.y0, wall: h.parts[1].solid.y0, lo: Math.min(...hs), hi: Math.max(...hs) }; });
    t.ok(r.foot <= r.lo && r.wall >= r.hi && r.wall - r.hi < 0.3, JSON.stringify(r));
  } },
  { name: 'taking a house away removes its walls, roof and decorations', config: base([{ type: 'house', style: 'shop', at: [0, 10], seed: 1 }]), run: async (t) => {
    const before = await t.ev(() => greybox.gb.level.solids.length);
    await t.ev(() => greybox.gb.unplace(greybox.gb.placed().find((q) => q.spec.type === 'house').spec));
    const after = await t.ev(() => [greybox.gb.level.solids.length, greybox.gb.render.scene.children.filter((m) => m.geometry && m.material && m.material.vertexColors && m.material.side === THREE.DoubleSide).length]);
    t.ok(after[0] < before - 3 && after[1] === 0, before + ' -> ' + after);
  } }
] };
