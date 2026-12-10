// Tactics: turn-based fights: turn order, the token row (bloom / flop / clean), the move ring, foe turns, win.
module.exports = { query: '?', config: { missions: [], triggers: [], tactics: { start: 'none' }, modules: { health: true },
  things: [{ type: 'enemy', kind: 'grunt', at: [0, 0, 4] }, { type: 'enemy', kind: 'archer', at: [5, 0, 7] }] }, tests: [
  { name: 'a fight starts with everyone near; she goes first; the row predicts the outcome', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; greybox.test.step(5); const ok = k.tacticsStart(); greybox.test.step(2); const s = k.tactics();
      return { ok, s, pv: [0, 1, 2].map((i) => k.tacticsPreview(i)), bar: !!document.querySelector('#gb-tactics button') }; });
    t.ok(r.ok && r.s.on && r.s.turn === 'hero' && r.s.units.length === 3 && r.bar, JSON.stringify(r.s));
    t.ok(r.s.row[0] === 'blade' && r.pv[0].outcome === 'bloom' && r.pv[1].outcome === 'ok', JSON.stringify(r.pv));
  } },
  { name: 'she cannot walk past her ring', run: async (t) => {
    await t.ev(() => { greybox.test.step(5); greybox.kit.tacticsStart(); greybox.test.step(2); });
    await t.hold('s', 3);
    const r = await t.ev(() => { const p = greybox.kit.hero.state.pos; return Math.hypot(p.x, p.z); });
    t.ok(r <= 6.3, 'walked ' + r);
  } },
  { name: 'a bloom strike hurts more, the token moves to the back, foes take their turns and hit back', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, gb = greybox.gb; greybox.test.step(5); k.tacticsStart(); greybox.test.step(2);
      const foe = gb.character.ALL.find((c) => c.enemy && c.name === 'grunt'); const h = k.hero; h.state.pos.x = foe.state.pos.x; h.state.pos.z = foe.state.pos.z - 1.2; greybox.test.step(2);
      const hp0 = k.health(foe).hp, out = k.tacticsUse(0), hp1 = k.health(foe).hp, row = k.tactics().row; k.tacticsEnd(); const h0 = k.health(h).hp;
      greybox.test.seconds ? greybox.test.seconds(9) : greybox.test.step(540); const s = k.tactics();
      return { out, hit: hp0 - hp1, row, s, h0, h1: k.health(h).hp }; });
    t.ok(r.out === 'bloom' && r.hit >= 15 && r.row[r.row.length - 1] === 'blade', JSON.stringify(r));
    t.ok(r.h1 < r.h0 && r.s.round >= 2, JSON.stringify(r.s) + ' ' + r.h0 + '>' + r.h1);
  } },
  { name: 'a flop halves; beating every foe ends it as won', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, gb = greybox.gb; let done = null; gb.on('tacticsDone', (x) => { done = x; }); greybox.test.step(5); k.tacticsStart(); greybox.test.step(2);
      const T = gb.tactics.F, u = k.hero.tac; u.row.unshift('FLOP'); const foe = gb.character.ALL.find((c) => c.enemy && c.name === 'grunt'); k.hero.state.pos.x = foe.state.pos.x; k.hero.state.pos.z = foe.state.pos.z - 1.2; greybox.test.step(2);
      const pv = k.tacticsPreview(0); const flopRowBefore = u.row.length; k.tacticsUse(0); const flopGone = u.row.length === flopRowBefore - 1;
      for (const c of T.units) if (c.enemy) { gb.health.hp(c).inv = 0; gb.health.damage(c, 999, k.hero); } greybox.test.step(5); k.tacticsEnd(); greybox.test.step(120);
      return { pv, flopGone, done, on: k.tactics().on }; });
    t.ok(r.pv.outcome === 'flop' && r.pv.dmg <= 7 && r.flopGone && r.done === 'won' && !r.on, JSON.stringify(r));
  } },
  { name: 'prompter: turn-based words switch it on', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => [greybox.kit.pitchToGame('a turn-based dungeon crawl with skeletons', 3).game.tactics, greybox.kit.pitchToGame('a dungeon crawl with skeletons', 3).game.tactics]);
    t.ok(r[0] === true && !r[1], JSON.stringify(r));
  } }
] };
