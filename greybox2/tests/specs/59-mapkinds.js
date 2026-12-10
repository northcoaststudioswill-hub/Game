// More map kinds: maze, island, tower, sky course, rooftops and the 45 obstacle courses.
module.exports = { query: '?', config: { modules: { health: true }, room: { x0: -120, x1: 120, z0: -120, z1: 120 }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'each new kind builds, the same seed gives the same level, and the start stands on something', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, out = {};
      for (const kind of ['maze', 'island', 'tower', 'skycourse', 'rooftops', 'obstacle']) {
        const a = JSON.stringify(k.levelSpecs(kind, { seed: 5 })), b = JSON.stringify(k.levelSpecs(kind, { seed: 5 }));
        k.clearGenerated();
        const g = k.generate(kind, { seed: 5, at: [0, 0] });
        greybox.test.step(30);
        const h = k.hero.state.pos, flag = greybox.gb.placed().some((q) => q.spec.type === 'flag');
        out[kind] = { n: g.count, same: a === b, flag, heroY: Math.round(h.y * 10) / 10, startY: g.start[1], fell: h.y < g.start[1] - 1 };
      }
      return out;
    });
    for (const [kind, v] of Object.entries(r)) t.ok(v.n > 15 && v.same && v.flag && !v.fell, kind + ': ' + JSON.stringify(v));
  } },
  { name: 'all 45 obstacle courses build without errors', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, list = k.obstacleCourses(), bad = [];
      for (const c of list) { try { const s = k.levelSpecs('obstacle', { course: c.id }); if (s.length < 8 || !s.some((q) => q.type === 'flag')) bad.push(c.id + ' ' + s.length); } catch (e) { bad.push(c.id + ': ' + e.message); } }
      return { n: list.length, bad };
    });
    t.ok(r.n === 45 && !r.bad.length, JSON.stringify(r));
  } },
] };
