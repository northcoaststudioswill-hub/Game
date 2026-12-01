// Characters from the owner's games (by look, without their details) and the extra bones they bring.
module.exports = { query: '?', config: { things: [], missions: [], triggers: [] }, tests: [
  { name: 'every character from the library is in the catalogue with no names from the guard list', run: async (t) => {
    const r = await t.ev(() => {
      const all = greybox.kit.catalogue({ cat: 'characters' }), guard = ['Will', 'Erin', 'Louie', 'Kael', 'Wren', 'Bibi', 'Bottie', 'Corbin', 'Ruby', 'Marcus', 'Bessie', 'Tender', 'Kira', 'Flow', 'Zaclon', 'Zachlon'];
      const named = all.filter((e) => guard.some((w) => new RegExp('\\b' + w + '\\b').test(e.label + ' ' + e.what)));
      return { n: all.length, hum: all.filter((e) => e.tags.includes('humanoid')).length, cre: all.filter((e) => e.tags.includes('creature')).length, withExtras: all.filter((e) => /with (wings|tail|ears|hair|cape|horns|antennae)/.test(e.what)).length, named: named.map((e) => e.label) };
    });
    t.ok(r.n > 400 && r.hum > 250 && r.cre > 100 && r.withExtras > 20 && !r.named.length, JSON.stringify(r));
  } },
  { name: 'a character with wings, a tail and hair: they build onto the skeleton, fold at rest and beat in the air', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, c = k.place({ type: 'character', at: [3, 0, 3], brain: 'idle', design: { body: 'woman', extras: { wings: { kind: 'feather', span: 1.8 }, tail: { kind: 'fluffy', length: 0.7 }, hair: { kind: 'ponytail', length: 0.5 } } } });
      greybox.test.step(10);
      const parts = k.extras(c), S = greybox.gb.extras.ON.get(c), wing = S.parts.find((p) => p.kind === 'wing');
      const rest = wing.obj.rotation.y; c.state.pos.y += 6; c.state.grounded = false; greybox.test.step(0.15); const air = wing.obj.rotation.y;
      return { parts, rest, air };
    });
    t.ok(r.parts.filter((p) => p === 'wing').length === 2 && r.parts.includes('tail') && r.parts.includes('hair') && Math.abs(r.rest) > Math.abs(r.air), JSON.stringify(r));
  } },
] };
