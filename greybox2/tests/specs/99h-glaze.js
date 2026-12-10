// Glazed toy look: level pieces become porcelain/enamel/wood glazes with a rim; textured blocks map by name; prompter words.
const cfg = (x) => Object.assign({ missions: [], triggers: [], things: [
  { type: 'box', at: [0, 0, 5], size: [3, 3, 3] }, { type: 'box', at: [5, 0, 5], size: [2, 1, 2], material: 'planks' }, { type: 'box', at: [-5, 0, 5], size: [1, 1, 1], color: '#e03030' } ] }, x);
const names = () => greybox.gb.level.solids.slice(-3).map((s) => s.mesh.material.name || '');
module.exports = { query: '?', tests: [
  { name: 'glazed look dresses walls, named textures and bright marks', config: cfg({ look: 'glazed', glaze: { palette: 'coast' } }), run: async (t) => {
    const r = await t.ev((src) => { greybox.test.step(3); return { st: greybox.kit.glazeState(), n: eval(src)() }; }, '(' + names.toString() + ')');
    t.ok(r.st.on && r.st.palette === 'coast' && r.st.swapped > 3, JSON.stringify(r.st));
    t.ok(/^glaze:porcelain/.test(r.n[0]) && r.n[1] === 'glaze:wood|clay' && /^glaze:enamel\|#e03030/i.test(r.n[2]), JSON.stringify(r.n));
  } },
  { name: 'off by default; turned on and off by kit', config: cfg({}), run: async (t) => {
    const r = await t.ev((src) => { const f = eval(src); greybox.test.step(3); const a = f(); greybox.kit.glazeLook(true, 'forest'); const b = f(); greybox.kit.glazeLook(false); return [a, b, f()]; }, '(' + names.toString() + ')');
    t.ok(!/glaze/.test(r[0].join()) && r[1].every((n) => /^glaze:/.test(n)) && !/glaze/.test(r[2].join()), JSON.stringify(r));
  } },
  { name: 'toy words pick it in the prompter', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const g = greybox.kit.pitchToGame('a toy beach with little figurines', 2).game; return [g.look, g.glaze && g.glaze.palette]; });
    t.ok(r[0] === 'glazed' && r[1] === 'coast', JSON.stringify(r));
  } }
] };
