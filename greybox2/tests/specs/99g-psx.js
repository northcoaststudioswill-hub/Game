// PS1 wobble: vertices snap to a coarse grid; off unless asked; the shaders still compile with see-through on top.
const cfg = (x) => Object.assign({ missions: [], triggers: [], things: [{ type: 'box', at: [0, 0, 4], size: [2, 2, 2] }] }, x);
const bad = () => (greybox.gb.render.renderer.info.programs || []).filter((p) => p.diagnostics && !p.diagnostics.runnable).length;
module.exports = { query: '?', tests: [
  { name: 'off by default', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(3); return greybox.kit.psxState(); });
    t.ok(!r.on && r.patched === 0 && r.snap[1] === 0, JSON.stringify(r));
  } },
  { name: 'on: every material patched, snap grid set, shaders compile', config: cfg({ psx: { res: 200 } }), run: async (t) => {
    const r = await t.ev((src) => { greybox.test.step(3, { render: true }); greybox.test.seconds(2.5); greybox.test.step(2, { render: true });
      const s = greybox.kit.psxState(); return Object.assign(s, { bad: eval(src)() }); }, '(' + bad.toString() + ')');
    t.ok(r.on && r.patched > 10 && r.snap[1] === 100 && r.bad === 0, JSON.stringify(r));
  } },
  { name: 'the prompter turns it on for ps1 words', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const g = greybox.kit.pitchToGame('a ps1 horror game in a dark forest', 3).game; return [g.psx, g.post && g.post.look]; });
    t.ok(r[0] === true && r[1] === 'retro', JSON.stringify(r));
  } }
] };
