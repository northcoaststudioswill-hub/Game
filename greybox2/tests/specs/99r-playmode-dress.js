// Play mode hides the building tools and dead pad buttons; dressed walkers; fur on creatures.
module.exports = { query: '?', config: { missions: [], triggers: [], modules: { playmode: true, dog: true }, playmode: { hide: ['power'] },
  walkers: { dressed: true }, creatures: { fur: true },
  things: [{ type: 'walkers', route: [[4, 4], [10, 4], [10, 10]], count: 3 }, { type: 'dog', at: [3, 0, 3] }] }, tests: [
  { name: 'tools are hidden from the menu and the keyboard; dead pad buttons hide', run: async (t) => {
    await t.step(0.2);
    const r = await t.ev(() => { const hid = (id) => { const b = document.getElementById(id); return !b || b.style.display === 'none' || b.hidden; };
      const k = greybox.kit, ed = greybox.gb.input.bindings().find((b) => b.name === 'edit');
      return { tune: hid('bTune'), edit: hid('b-edit'), power: hid('b-power'), jump: !hid('b-jump'), editKeys: ed ? ed.keys.length : 0, journal: !hid('b-journal'), stats: document.getElementById('stats').style.display }; });
    t.ok(r.tune && r.edit && r.power && r.jump && r.editKeys === 0 && r.journal && r.stats === 'none', JSON.stringify(r));
  } },
  { name: 'playmode(false) brings the tools back', run: async (t) => {
    await t.step(0.2);
    const r = await t.ev(() => { greybox.kit.playmode(false); const ed = greybox.gb.input.bindings().find((b) => b.name === 'edit'); return { keys: ed ? ed.keys.length : 0, tune: document.getElementById('bTune').style.display }; });
    t.ok(r.keys > 0 && r.tune === '', JSON.stringify(r));
  } },
  { name: 'dressed walkers: hair, clothes colours, thick limbs', run: async (t) => {
    await t.step(0.5);
    const r = await t.ev(() => { const W = greybox.gb.walkers, p = W.PEDS[0]; const hair = greybox.gb.render.scene.children.find((o) => o.isInstancedMesh && o.geometry.parameters && o.geometry.parameters.phiLength && o.count === W.PEDS.length);
      return { n: W.PEDS.length, dress: !!(p && p.dress && p.dress.top), hair: !!hair }; });
    t.ok(r.n === 3 && r.dress && r.hair, JSON.stringify(r));
  } },
  { name: 'fur: the dog is built from coat-coloured masses, no side-coloured joints', run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => { const d = greybox.kit.dogs()[0], c = d.creature || d, cols = new Set();
      const root = (c.rig || c.root || (c.parts && c.parts.rig)); let n = 0;
      (root || greybox.gb.render.scene).traverse((o) => { if (o.isMesh && o.material && o.material.color) { cols.add(o.material.color.getHex()); n++; } });
      return { n, blue: cols.has(0x3d95ff), red: cols.has(0xff5a52), coat: cols.has(0xc9783a) }; });
    t.ok(r.n > 20 && !r.blue && !r.red && r.coat, JSON.stringify(r));
  } }
] };
