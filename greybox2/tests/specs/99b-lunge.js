// Swings step toward the foe in front; heavies throw a shock cone.
const cfg = (x) => Object.assign({ missions: [], triggers: [], modules: { health: true }, things: [{ type: 'enemy', at: [0, 0, 3.2] }] }, x);
module.exports = { query: '?', tests: [
  { name: 'a swing with a foe ahead steps in but stops short of them', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb, h = k.hero; k.give('baton'); greybox.test.seconds(0.3); k.teleport(0, 0, 0); h.state.yaw = 0;
      const e = g.enemies.ENEMIES[0]; e.state.pos.set(0, 0, 3.2); e.brain = (c) => { c.intent.mx = c.intent.my = 0; }; greybox.test.seconds(0.05); const z0 = h.state.pos.z; k.useItem(); greybox.test.seconds(0.3); return { z0, z1: h.state.pos.z, ez: e.state.pos.z }; });
    t.ok(r.z1 - r.z0 > 0.5 && r.ez - r.z1 > 0.9, 'step: ' + JSON.stringify(r));
  } },
  { name: 'a heavy throws a cone that pushes the foe back', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb, h = k.hero; greybox.test.seconds(0.3); k.teleport(0, 0, 0); h.state.yaw = 0; greybox.test.seconds(0.05);
      const e = g.enemies.ENEMIES[0], z0 = e.state.pos.z; let hits = -1; g.on('shock', (c, l) => { hits = l.length; }); g.emit('swing', h, 'heavy'); const cones = k.lungeCones(); greybox.test.seconds(0.6); return { hits, cones, z0, z1: e.state.pos.z, after: k.lungeCones() }; });
    t.ok(r.hits === 1 && r.cones === 1 && r.after === 0 && r.z1 > r.z0 + 0.3, 'cone: ' + JSON.stringify(r));
  } },
  { name: 'a wall stops the step', config: cfg({ things: [{ type: 'box', at: [0, 0, 1.2], size: [4, 2, 0.4] }] }), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb, h = k.hero; greybox.test.seconds(0.3); k.teleport(0, 0, 0.4); h.state.yaw = 0; greybox.test.seconds(0.05); g.emit('swing', h, 'heavy'); greybox.test.seconds(0.4); return h.state.pos.z; });
    t.ok(r < 1.0, 'wall: ' + r);
  } }
] };
