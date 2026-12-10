// Two players drifting apart split the screen; coming back together joins it.
module.exports = { query: '?', config: { missions: [], triggers: [], look: 'textured', things: [{ type: 'box', at: [0, 0, 8], size: [2, 2, 2], material: 'brick' }, { type: 'box', at: [24, 0, 4], size: [2, 3, 2], material: 'wood' }] }, tests: [
  { name: 'far apart splits, close joins, and player two moves by their own view', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; k.addPlayer(); greybox.test.step(30);
      const c = k.playerChar(2), a = k.splitView(); g.motion.teleport(c, 24, 0, 0); greybox.test.step(60, { render: true });
      const b = k.splitView(), yaw = c.camYaw, labelHidden = true;
      return { a, b, yaw, draw: !!g.render.getDraw(), far: g.players.TETHER.far, cpos: c.state.pos.x };
    });
    t.ok(!r.a.split && r.b.split && r.b.k === 1 && r.draw && r.yaw != null && r.cpos > 20, 'split: ' + JSON.stringify(r));
    await t.page.screenshot({ path: '/tmp/claude-0/-home-user/99ffb2e8-4fc4-5d64-a1ca-55513997f178/scratchpad/split.png' });
    const q = await t.ev(() => { const k = greybox.kit, g = greybox.gb, c = k.playerChar(2); g.motion.teleport(c, 2, 0, 0); greybox.test.step(60, { render: true }); return { s: k.splitView(), draw: !!g.render.getDraw(), yaw: c.camYaw, far: g.players.TETHER.far }; });
    t.ok(!q.s.split && q.s.k === 0 && !q.draw && q.yaw == null && q.far === 28, 'joined: ' + JSON.stringify(q));
  } },
  { name: 'a screen look keeps the shared camera', config: { post: { look: 'film' } }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; k.addPlayer(); greybox.test.step(30); g.motion.teleport(k.playerChar(2), 24, 0, 0); greybox.test.step(30, { render: true }); return k.splitView(); });
    t.ok(!r.split, 'post on: ' + JSON.stringify(r));
  } }
] };
