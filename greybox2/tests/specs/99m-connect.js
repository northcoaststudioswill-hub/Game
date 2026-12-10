// The prompter switches today's kits on from words: a sprung boss, personas on the cast, gestures in talks, the quality tiers.
module.exports = { query: '?', config: { missions: [], triggers: [], things: [] }, tests: [
  { name: 'a boss word adds one sprung boss, and "boss" no longer makes every foe a brute', run: async (t) => {
    const r = await t.ev(() => { const g = greybox.kit.pitchToGame('a dark dungeon full of skeletons and a final boss', 3).game, en = g.things.filter((q) => q.type === 'enemy');
      const g2 = greybox.kit.pitchToGame('giant beetles swarm the farm', 3).game;
      return { boss: en.filter((q) => q.boss).length, brutes: en.filter((q) => q.kind === 'brute' && !q.boss).length, n: en.length, g2: g2.things.filter((q) => q.boss).length }; });
    t.ok(r.boss === 1 && r.brutes === 0 && r.n > 3 && r.g2 === 0, JSON.stringify(r));
  } },
  { name: 'talkers get personas and gesture on their lines', run: async (t) => {
    const r = await t.ev(() => { const g = greybox.kit.pitchToGame('a little village with an elder and a merchant', 4).game;
      return Object.values(g.cast).map((c) => c.persona); });
    t.ok(r.includes('elder') && r.includes('brisk'), JSON.stringify(r));
  } },
  { name: 'a talk line makes the speaker gesture', config: { missions: [], triggers: [], things: [{ type: 'npc', name: 'Bo', at: [0, 0, 2], dialogue: 'bo' }], dialogues: { bo: { start: 'a', nodes: { a: { text: 'Welcome! Come this way.' } } } } }, run: async (t) => {
    const r = await t.ev(() => { const got = []; greybox.gb.on('gesture', (c, n) => got.push(n)); greybox.test.step(5); const D = greybox.gb.dialogue, ok = D.talk('bo', D.NPCS[0]); greybox.test.step(3); return { ok, got }; });
    t.ok(r.got.includes('beckon'), JSON.stringify(r));
  } },
  { name: 'quality tiers set the sharpness', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, rd = greybox.gb.render.renderer, out = {}; for (const q of ['low', 'medium', 'high']) { k.setQuality(q); out[q] = rd.getPixelRatio(); } k.setQuality('auto'); return { out, dpr: devicePixelRatio }; });
    t.ok(r.out.low <= r.out.medium && r.out.medium <= r.out.high && r.out.low <= 1.25, JSON.stringify(r));
  } }
] };
