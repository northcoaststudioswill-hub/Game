// Toon: banded light patched into the materials, ink via post, impact frames on big hits; prompter words.
module.exports = { query: '?', config: { missions: [], triggers: [], toon: true, modules: { health: true }, things: [{ type: 'enemy', kind: 'brute', boss: true, at: [0, 0, 6] }] }, tests: [
  { name: 'materials are patched and compile; ink is on', run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(30, { render: true }); const gb = greybox.gb; return { s: greybox.kit.toonState(), bad: gb.render.renderer.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length, post: greybox.kit.postState() }; });
    t.ok(r.s.on && r.s.patched > 5 && r.bad === 0 && r.post.on && r.post.values.edge > 0.2, JSON.stringify(r));
  } },
  { name: 'a hit on the boss flashes one impact frame, then it clears', run: async (t) => {
    const r = await t.ev(() => { const gb = greybox.gb, k = greybox.kit; greybox.test.step(10); const boss = gb.character.ALL.find((c) => c.enemy && c.enemy.boss);
      gb.health.damage(boss, 5, k.hero); greybox.test.step(1); const a = k.postState().values.impact; gb.health.damage(boss, 5, k.hero); greybox.test.step(30); return { a, b: k.postState().values.impact, n: k.toonState().impacts }; });
    t.ok(r.a === 1 && r.b === 0 && r.n === 1, JSON.stringify(r));
  } },
  { name: 'the prompter turns it on for anime words', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => [greybox.kit.pitchToGame('an anime sword adventure in a castle', 2).game.toon, greybox.kit.pitchToGame('a quiet village', 2).game.toon]);
    t.ok(r[0] === true && !r[1], JSON.stringify(r));
  } }
] };
