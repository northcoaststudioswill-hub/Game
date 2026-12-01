// Props, prop sets and poses brought in from the other games.
module.exports = { query: '?', config: { things: [], missions: [], triggers: [] }, tests: [
  { name: 'a prop and a set place, collide and come out cleanly', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, gb = greybox.gb, n0 = gb.level.solids.length, props = k.libraryProps(), sets = k.propSets();
      const id = props.find((q) => q.cat === 'furniture').id;
      const a = k.place({ type: 'piece', prop: id, at: [5, 0, 5], turn: 1 }), n1 = gb.level.solids.length;
      gb.unplace(a); const n2 = gb.level.solids.length;
      const b = k.place({ type: 'pieceset', set: sets[0].id, at: [-8, 0, -8] }), n3 = gb.level.solids.length;
      gb.unplace(b);
      return { props: props.length, sets: sets.length, n0, n1, n2, n3, n4: gb.level.solids.length };
    });
    t.ok(r.props > 150 && r.sets > 10, 'counts ' + JSON.stringify(r));
    t.ok(r.n1 > r.n0 && r.n2 === r.n0 && r.n3 > r.n0 && r.n4 === r.n0, JSON.stringify(r));
  } },
  { name: 'a library pose is held by the hero until she moves', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, list = k.libraryPoses('humanoid'), h = k.hero;
      greybox.test.step(10);
      const before = h.nodes.shoulderR.rotation.toArray().slice(0, 3).map((v) => Math.round(v * 100) / 100);
      const ok = k.strikePose(list[0].id);
      greybox.test.step(30);
      const after = h.nodes.shoulderR.rotation.toArray().slice(0, 3).map((v) => Math.round(v * 100) / 100);
      return { n: list.length, dog: k.libraryPoses('shiba').length, ok, before, after, act: h.state.act && h.state.act.name };
    });
    t.ok(r.n > 50 && r.dog > 5 && r.ok && r.act === 'mine' && JSON.stringify(r.before) !== JSON.stringify(r.after), JSON.stringify(r));
  } },
] };
