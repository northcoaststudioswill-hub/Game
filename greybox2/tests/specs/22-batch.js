// Batching: fewer draw calls, the same picture; things that move leave their merged cell; raycasts still find things.
module.exports = { tests: [
  { name: 'far fewer draw calls once things settle, and the ground probe still hits level blocks', run: async (t) => {
    await t.ev(() => greybox.kit.batching(false)); await t.ev(() => greybox.test.step(2, { render: true }));
    const off = await t.ev(() => greybox.kit.renderStats().calls);
    await t.ev(() => greybox.kit.batching(true)); await t.ev(() => greybox.test.step(150, { render: true }));
    const on = await t.ev(() => greybox.kit.batchStats());
    t.ok(on.drawCalls < off * 0.6 && on.mergedMeshes > 20, 'draw calls ' + off + ' -> ' + on.drawCalls + ' ' + JSON.stringify(on));
    const y = await t.ev(() => greybox.gb.level.probeDown(8, 5, 6));
    t.near(y, 1.5, 0.05, 'ray hits the merged deck');
  } },
  { name: 'a crate that moves leaves its cell and is drawn where it is', run: async (t) => {
    await t.ev(() => greybox.test.step(150, { render: true }));
    const r = await t.ev(() => {
      const p = greybox.kit.props().find((q) => q.kind === 'bigcrate'); const m = p.mesh;
      const before = !!(m && m.userData._b && m.userData._b.cell);
      p.vel.set(6, 4, 0); greybox.test.step(30, { render: true });
      const after = !!(m && m.userData._b && m.userData._b.cell);
      return { has: !!m, before, after };
    });
    t.ok(r.has && r.before && !r.after, 'merged while still, out once it moves: ' + JSON.stringify(r));
  } }
] };
