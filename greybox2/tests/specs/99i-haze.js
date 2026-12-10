// Haze: low mist in the material shaders; low pixels get more than high ones; off unless asked; prompter words.
const bad = () => (greybox.gb.render.renderer.info.programs || []).filter((p) => p.diagnostics && !p.diagnostics.runnable).length;
module.exports = { query: '?', tests: [
  { name: 'off by default', config: { missions: [], triggers: [] }, run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(3); return greybox.kit.hazeState(); });
    t.ok(!r.on && r.patched === 0 && r.k === 0, JSON.stringify(r));
  } },
  { name: 'on: materials patched, shaders compile, eases in and out', config: { missions: [], triggers: [], haze: { density: 1.2 } }, run: async (t) => {
    const r = await t.ev((src) => { greybox.test.step(3, { render: true }); greybox.test.seconds(3); greybox.test.step(2, { render: true }); const a = greybox.kit.hazeState();
      greybox.kit.haze(false); greybox.test.seconds(4); return { a, b: greybox.kit.hazeState(), bad: eval(src)() }; }, '(' + bad.toString() + ')');
    t.ok(r.a.on && r.a.patched > 10 && r.a.k > 1.1 && r.bad === 0, JSON.stringify(r));
    t.ok(!r.b.on && r.b.k < 0.01, 'fades out: ' + JSON.stringify(r.b));
  } },
  { name: 'the prompter adds mist for misty words', config: { missions: [], triggers: [] }, run: async (t) => {
    const r = await t.ev(() => [greybox.kit.pitchToGame('explore a misty marsh full of frogs', 2).game.haze, greybox.kit.pitchToGame('a sunny beach', 2).game.haze]);
    t.ok(r[0] === true && !r[1], JSON.stringify(r));
  } }
] };
