// Springs: bosses get sprung upper bodies, chains, glowing tells; flinch on hurt; squash on landing; settles when still.
const cfg = (x) => Object.assign({ missions: [], triggers: [], modules: { health: true }, things: [{ type: 'enemy', kind: 'brute', at: [6, 0, 8] }, { type: 'enemy', kind: 'grunt', at: [-6, 0, 8] }] }, x);
const calm = () => { for (const e of greybox.gb.enemies.ENEMIES) e.brain = (c) => { c.intent.mx = c.intent.my = 0; }; };
module.exports = { query: '?', tests: [
  { name: 'brutes are sprung with chains and glow; grunts are not', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(5); const E = greybox.gb.enemies.ENEMIES; return E.map((e) => [e.enemy.kind, greybox.kit.springState(e)]); });
    const b = r.find((q) => q[0] === 'brute'), g = r.find((q) => q[0] === 'grunt');
    t.ok(b[1] && b[1].joints >= 11 && b[1].chains === 3 && !g[1], JSON.stringify(r));
  } },
  { name: 'standing still it settles (no drift)', config: cfg({}), run: async (t) => {
    const r = await t.ev((c) => { eval(c)(); greybox.test.seconds(4); const b = greybox.gb.enemies.ENEMIES.find((e) => e.enemy.kind === 'brute'); return greybox.kit.springState(b); }, '(' + calm.toString() + ')');
    t.ok(r.lag < 0.05, 'lag ' + JSON.stringify(r));
  } },
  { name: 'a hit flinches the body and it springs back; a landing squashes', config: cfg({}), run: async (t) => {
    const r = await t.ev((c) => { eval(c)(); const g = greybox.gb, k = greybox.kit; greybox.test.seconds(2); const b = g.enemies.ENEMIES.find((e) => e.enemy.kind === 'brute');
      g.health.damage(b, 15, k.hero); let hit = null; for (let i = 0; i < 40; i++) { greybox.test.step(1); const s = k.springState(b); if (!hit || s.lag > hit.lag) hit = s; } greybox.test.seconds(2); const after = k.springState(b);
      g.emit('landed', b, 8); greybox.test.step(5); const land = k.springState(b); return { hit, after, land, hp: b.hp && b.hp.hp }; }, '(' + calm.toString() + ')');
    t.ok(r.hit.flinch > 1 && r.hit.lag > r.after.lag && r.after.lag < 0.05, 'flinch ' + JSON.stringify(r));
    t.ok(r.land.scaleY < r.after.scaleY - 0.02, 'squash ' + JSON.stringify(r.land));
  } },
  { name: 'the wind-up makes the hands glow', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const g = greybox.gb, k = greybox.kit; greybox.test.seconds(1); const b = g.enemies.ENEMIES.find((e) => e.enemy.kind === 'brute');
      k.springTell(b, 1); greybox.test.step(10); const on = k.springState(b).tell; greybox.test.seconds(3); return [on, k.springState(b).tell]; });
    t.ok(r[0] > 0.5 && r[1] < 0.2, JSON.stringify(r));
  } },
  { name: 'none turns it off; kit springs the hero', config: cfg({ springs: { who: 'none' } }), run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(5); const k = greybox.kit, b = greybox.gb.enemies.ENEMIES.find((e) => e.enemy.kind === 'brute'); const a = k.springState(b); k.springify(); greybox.test.seconds(1); return [a, k.springState(k.hero)]; });
    t.ok(r[0] === null && r[1] && r[1].joints >= 11, JSON.stringify(r));
  } }
] };
