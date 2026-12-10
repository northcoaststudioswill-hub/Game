// Shrines, blessings and pacts; the sketch screen look.
const cfg = (x) => Object.assign({ missions: [], triggers: [], things: [] }, x);
module.exports = { query: '?', tests: [
  { name: 'touching a shrine opens three cards and a blessing changes her speed', config: cfg({ modules: { health: true }, things: [{ type: 'shrine', at: [0, 4] }] }), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; greybox.test.seconds(0.3); k.teleport(0, 0, 4); greybox.test.seconds(0.3);
      const card = document.querySelector('.gb-shrine'), n = card ? card.querySelectorAll('button').length : 0, frozen = !!greybox.gb.frozen;
      k.bless('swift'); const b = k.boons(); k.shrineCard(0); return { n, frozen, after: !!greybox.gb.frozen, b, shown: card && card.style.display }; });
    t.ok(r.n === 3 && r.frozen && !r.after && r.shown === 'none', 'card: ' + JSON.stringify(r));
    t.ok(r.b.speed > 1.1 && r.b.have.includes('Swift'), 'swift: ' + JSON.stringify(r.b));
  } },
  { name: 'a pact curses, then turns into two blessings when foes fall', config: cfg({ modules: { health: true }, boons: { pactKills: 2 } }), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.2);
      const max0 = g.health.hp(k.hero).max; k.curse('frail', ['hardy', 'swift']); const max1 = g.health.hp(k.hero).max; const p = k.boons().pact;
      g.emit('died', { enemy: {} }); g.emit('died', { enemy: {} }); greybox.test.seconds(0.1);
      return { max0, max1, max2: g.health.hp(k.hero).max, p, after: k.boons() }; });
    t.ok(r.max1 === r.max0 - 20 && r.p && r.p.curse === 'frail', 'cursed: ' + JSON.stringify(r));
    t.ok(!r.after.pact && r.max2 === r.max0 + 25 && r.after.speed > 1.1, 'kept: ' + JSON.stringify(r));
  } },
  { name: 'thick skin lowers the harm she takes', config: cfg({ modules: { health: true } }), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb; greybox.test.seconds(0.2); k.bless('skin'); greybox.test.seconds(0.1); return g.health.MOD.taken; });
    t.near(r, 0.85, 0.01, 'taken');
  } },
  { name: 'the sketch look and its prompt words', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; k.postLook('sketch'); greybox.test.seconds(2); const v = k.postState().values.sketch; const g = k.pitchToGame('a hand-drawn forest walk', 1); return { v, look: g && g.game.post && g.game.post.look }; });
    t.ok(r.v > 0.9, 'sketch on: ' + JSON.stringify(r));
    t.ok(r.look === 'sketch', 'hand-drawn picks sketch: ' + JSON.stringify(r));
  } }
] };
