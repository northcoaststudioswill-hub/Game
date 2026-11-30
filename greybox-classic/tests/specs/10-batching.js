// Batching draws the same scene in far fewer calls.
const calls = async (t) => { await t.ev(() => greybox.kit.teleport(0, 0, 0)); await t.step(2); await t.ev(() => greybox.test.step(1, { render: true })); return t.ev(() => greybox.kit.renderStats()); };
let off = null;
module.exports = { tests: [
  { name: 'draw calls without batching (reference)', config: { batching: false, quality: 'high' }, run: async (t) => { off = await calls(t); t.ok(off.drawCalls > 300, 'reference ' + off.drawCalls); } },
  { name: 'batching cuts draw calls by more than half', config: { quality: 'high' }, run: async (t) => {
    const on = await calls(t);
    t.ok(on.staticCells > 20 && on.mergedMeshes > 300, 'static level merged: ' + JSON.stringify(on));
    t.ok(off && on.drawCalls < off.drawCalls * 0.5, on.drawCalls + ' calls vs ' + (off && off.drawCalls));
  } },
  { name: 'quality tiers change the shadow map only', run: async (t) => {
    const r = await t.ev(() => { const out = {}; for (const q of ['low', 'medium', 'high']) { greybox.kit.quality(q); out[q] = greybox.kit.scene.children.find((o) => o.isDirectionalLight).shadow.mapSize.x; } return out; });
    t.ok(r.low === 512 && r.medium === 1024 && r.high === 2048, JSON.stringify(r));
  } }
] };
