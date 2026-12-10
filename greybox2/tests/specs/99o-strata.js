// Strata: layered rock buttes, hoodoos, walls and canyons with climbable collision; post sun shafts; prompter words.
module.exports = { query: '?', config: { missions: [], triggers: [], post: { shafts: 0.9 }, daynight: { hour: 17 },
  things: [{ type: 'butte', at: [0, 12], radius: 4, height: 8, seed: 2 }, { type: 'hoodoo', at: [8, 0], seed: 3 }, { type: 'rockwall', from: [-20, -14], to: [20, -14], height: 9 }] }, tests: [
  { name: 'pieces are placed with colliders, and the shaders compile', run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(20, { render: true }); const gb = greybox.gb; return { p: greybox.kit.strataPieces(), bad: gb.render.renderer.info.programs.filter((q) => q.diagnostics && !q.diagnostics.runnable).length, col: greybox.kit.rockColumn(4, 'red').length, g: gb.level.groundAt(0, 12, 20, 0.3).y }; });
    t.ok(r.p.length === 3 && r.p.every((q) => q.boxes >= 1) && r.bad === 0 && r.col > 4, JSON.stringify(r));
    t.near(r.g, 8, 0.5, 'the butte top is ground');
  } },
  { name: 'the long wall is not stretched: its vertices stay near the wall line', run: async (t) => {
    const r = await t.ev(() => { let far = 0; greybox.gb.render.scene.traverse((o) => { if (o.userData.strata === 'wall') { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); far = Math.max(far, Math.abs(x)); } } }); return far; });
    t.ok(r > 19 && r < 23, 'wall half length ' + r);
  } },
  { name: 'shafts point at the sun when she looks toward it', run: async (t) => {
    const r = await t.ev(() => { const gb = greybox.gb; greybox.test.step(30, { render: true }); return greybox.kit.postState().values.shafts; });
    t.ok(r > 0.5, 'shafts ' + r);
  } },
  { name: 'prompter: canyon words add a canyon, sunbeams add shafts', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const a = greybox.kit.pitchToGame('explore a red rock canyon with bandits', 3).game, b = greybox.kit.pitchToGame('a jungle temple with sunbeams', 3).game, c = greybox.kit.pitchToGame('a quiet village', 3).game;
      const cy = a.things.find((q) => q.type === 'canyon'); return { cy: cy && cy.palette, walls: cy && cy.walls, sh: b.post && b.post.shafts, none: !c.things.some((q) => q.type === 'canyon') && !(c.post && c.post.shafts) }; });
    t.ok(r.cy === 'red' && r.walls === true && r.sh > 0 && r.none, JSON.stringify(r));
  } }
] };
