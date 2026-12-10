// Traps: warn, strike, rest; step plates; chains; disarming; foes are hurt too.
module.exports = { query: '?', tests: [
  { name: 'a timed spike trap warns, then hurts whoever stands on it', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'trap', kind: 'spikes', id: 's', area: [-1, 2, 1, 4], every: 1, tell: 0.6 }] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; k.teleport(0, 0, 3); const seen = []; greybox.gb.on('trapTell', (id) => seen.push('tell:' + id)); greybox.gb.on('trapStrike', (id) => seen.push('strike:' + id));
      greybox.test.seconds(1.2); const mid = k.health().hp; greybox.test.seconds(1.2); return { seen, mid, end: k.health().hp }; });
    t.ok(r.seen[0] === 'tell:s' && r.seen[1] === 'strike:s', 'tell then strike: ' + r.seen);
    t.ok(r.mid === 100 && r.end < 100, 'hurt only on the strike: ' + JSON.stringify(r));
  } },
  { name: 'a step plate fires a chain; a disarmable trap can be switched off in its tell', config: { modules: { health: true }, missions: [], triggers: [], things: [
      { type: 'trap', kind: 'shock', id: 'a', area: [-1, 4, 1, 6], step: true, tell: 0.5 }, { type: 'trap', kind: 'flame', id: 'b', area: [3, 4, 5, 6], after: 'a', tell: 0.4 },
      { type: 'trap', kind: 'crusher', id: 'c', area: [-6, -6, -4, -4], every: 1, tell: 1.5, disarm: true }] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, ev = []; greybox.gb.on('trapStrike', (id) => ev.push(id));
      greybox.test.seconds(0.5); const quiet = ev.length; k.teleport(0, 0, 5); greybox.test.seconds(1.5); return { quiet, ev: ev.slice() }; });
    t.ok(r.quiet === 0 && r.ev.includes('a') && r.ev.includes('b'), 'plate and chain: ' + JSON.stringify(r));
    await t.ev(() => greybox.kit.teleport(-5, 0, -3.2));
    const s = await t.ev(() => { const st = () => greybox.kit.traps().find((q) => q.id === 'c').state; for (let i = 0; i < 60 && st() === 'tell'; i++) greybox.test.seconds(0.1); for (let i = 0; i < 60 && st() !== 'tell'; i++) greybox.test.seconds(0.1); greybox.test.seconds(0.2); return st(); });
    await t.key('KeyE'); await t.step(0.2);
    const after = await t.ev(() => greybox.kit.traps().find((q) => q.id === 'c').state);
    t.ok(s === 'tell' && after === 'off', 'disarmed in its tell: ' + s + ' -> ' + after);
  } },
  { name: 'darts and the blade hurt foes as well', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'trap', kind: 'blade', id: 'bl', area: [5, -1, 7, 1], every: 0.5, tell: 0.1 }, { type: 'enemy', kind: 'grunt', at: [6, 0, 0] }] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, e = greybox.gb.enemies.ENEMIES[0]; k.teleport(-8, 0, -8); greybox.gb.phase('think', () => { e.intent.world = true; e.intent.wx = e.intent.wz = 0; });
      const h0 = e.hp ? e.hp.hp : greybox.gb.health.hp(e).hp; greybox.test.seconds(2); return { h0, h1: greybox.gb.health.hp(e).hp }; });
    t.ok(r.h1 < r.h0, 'foe hurt: ' + JSON.stringify(r));
  } },
  { name: 'traps along the way sit on the route; prompt words and Change it add them', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'checkpoint', at: [0, 0, 0], id: 'start' }, { type: 'flag', at: [0, 0, 30] }, { type: 'box', at: [0, 1, 15], size: [8, 2, 1] }, { type: 'traplines', n: 4, seed: 3 }] }, run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => { const T = greybox.gb.traps.TR; return { n: T.length, walk: T.every((q) => greybox.kit.navWalkable(q.cx, q.cz)), spread: T.map((q) => Math.round(q.cz)), disarm: T.filter((q) => q.it).length }; });
    t.ok(r.n >= 3 && r.walk && r.disarm === 1, 'on the route: ' + JSON.stringify(r));
    const p = await t.ev(() => { const a = greybox.gb.pitch.planFromText('a temple full of traps and treasure'); return { traps: !!a.traps }; });
    t.ok(p.traps, 'prompt: ' + JSON.stringify(p));
  } }
] };
