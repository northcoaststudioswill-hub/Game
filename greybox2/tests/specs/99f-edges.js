// Glowing edges on block tops that drop away; dark where a neighbour is level; brighter when she is near.
const cfg = (x) => Object.assign({ missions: [], triggers: [], things: [
  { type: 'box', at: [0, 0, 6], size: [4, 4, 4] },     // a tall block: four open sides
  { type: 'box', at: [4, 0, 6], size: [4, 4, 4] }      // a level neighbour: the shared side stays dark
] }, x);
module.exports = { query: '?', tests: [
  { name: 'tall tops glow on open sides only', config: cfg({ edges: true }), run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(3); return { runs: greybox.kit.edgeRuns(), runsAll: greybox.gb.edges.ST.runs.map((q) => [q.x, q.z, q.len].map((v) => +v.toFixed(2))) }; });
    // two blocks side by side: top and bottom strips on each (4) plus the two outer ends (2)
    t.ok(r.runs === 6, 'runs: ' + JSON.stringify(r));
    t.ok(!r.runsAll.some((q) => Math.abs(q[0] - 2) < 0.2), 'no strip on the shared side');
  } },
  { name: 'off by default on a hand-made level; turned on by kit', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(3); const a = greybox.kit.edgeRuns(); greybox.kit.edgeGlow(true); greybox.test.step(2); return [a, greybox.kit.edgeRuns()]; });
    t.ok(r[0] === 0 && r[1] === 6, 'runs: ' + r);
  } },
  { name: 'standing near an edge lights it up', config: cfg({ edges: true }), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, E = greybox.gb.edges.ST; greybox.test.step(3); k.teleport(-1.5, 4.1, 7.6); greybox.test.seconds(0.6);
      const lit = E.runs.map((q) => q.lit); return { max: Math.max(...lit), min: Math.min(...lit) }; });
    t.ok(r.max > 0.5 && r.min < 0.1, 'lit: ' + JSON.stringify(r));
  } },
  { name: 'skycourse maps glow by themselves', config: { missions: [], triggers: [], generate: { kind: 'skycourse', seed: 3 } }, run: async (t) => {
    const n = await t.ev(() => { greybox.test.step(5); return greybox.kit.edgeRuns(); });
    t.ok(n > 10, 'runs: ' + n);
  } }
] };
