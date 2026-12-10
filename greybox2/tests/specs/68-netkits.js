// The online kits on top of NCNet: sports ball, party, racing, co-op. Two or three tabs, the local transport.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function room(t, n) {   // a host and n-1 friends, each with window.TN
  const pages = [t];
  for (let i = 1; i < n; i++) pages.push(await t.twin());
  const code = await t.ev(async () => (window.TN = await NCNet.host({ game: 'kits', name: 'P0', transport: 'local' })).code);
  for (let i = 1; i < n; i++) await pages[i].ev(async ([c, i]) => { window.TN = await NCNet.join(c, { game: 'kits', name: 'P' + i, transport: 'local' }); }, [code, i]);
  await wait(400);
  return pages;
}
const all = (pages, f, a) => Promise.all(pages.map((p) => p.ev(f, a)));
module.exports = { query: '?', config: { things: [], missions: [], triggers: [] }, tests: [
  { name: 'clock and shared state: friends agree with the host\'s clock, read its state and ask for changes', run: async (t) => {
    const [a, b] = await room(t, 2);
    await all([a, b], () => { window.C = NCNet.clock(TN); window.S = NCNet.shared(TN, 'test', { n: 0 }); if (TN.isHost) S.handle('add', (d, from, st) => S.set({ n: st.n + d, by: from })); });
    await wait(1500);
    await b.ev(() => S.ask('add', 5));
    await wait(400);
    const off = await b.ev(() => ({ skew: Math.abs(C.now() - Date.now()), synced: C.synced, n: S.get().n }));
    const h = await a.ev(() => S.get());
    t.ok(off.synced && off.skew < 50, 'clock ' + JSON.stringify(off));
    t.ok(h.n === 5 && off.n === 5, 'shared ' + JSON.stringify({ h, off }));
  } },
  { name: 'sports ball: hold, throw (same arc on both), a loose ball goes to whoever grabbed first, steals are judged by the host', run: async (t) => {
    const pages = await room(t, 3), [a, b, c] = pages;
    await all(pages, () => { window.B = NCNet.ball(TN, { allowSteal: (from, holder, d) => !!(d && d.close) }); window.CH = 0; B.onChange(() => CH++); });
    await wait(1200);
    await a.ev(() => B.give(TN.peers().find((p) => p.name === 'P1').id));
    await wait(300);
    const held = await all(pages, () => B.holder() && TN.peer(B.holder()).name);
    await b.ev(() => B.hold([1, 1, 1]));
    await wait(200);
    const handOnA = await a.ev(() => B.pos());
    // P1 throws a pass; everyone sees the same arc
    await b.ev(() => B.throw([0, 1.5, 0], [4, 5, 0]));
    const mineInstant = await b.ev(() => B.loose());
    await wait(500);
    const arcs = await all(pages, () => { const p = B.pos(); return [p[0], p[1]]; });
    // P2 and P0 both grab the loose ball: P2 first
    await c.ev(() => B.grab()); await wait(30); await a.ev(() => B.grab());
    await wait(500);
    const got = await all(pages, () => TN.peer(B.holder()) && TN.peer(B.holder()).name);
    // P0 tries a steal from far (refused), then close (allowed)
    await a.ev(() => B.steal({ close: false })); await wait(400);
    const still = await a.ev(() => TN.peer(B.holder()).name);
    await a.ev(() => B.steal({ close: true })); await wait(400);
    const stolen = await all(pages, () => TN.peer(B.holder()).name);
    t.ok(held.every((n) => n === 'P1') && Math.abs(handOnA[0] - 1) < 1e-6, 'given and held ' + JSON.stringify({ held, handOnA }));
    t.ok(mineInstant, 'my throw shows at once');
    const spread = Math.max(...arcs.map((p) => p[0])) - Math.min(...arcs.map((p) => p[0]));
    t.ok(spread < 0.3 && arcs[0][0] > 1, 'same arc ' + JSON.stringify(arcs));
    t.ok(got.every((n) => n === 'P2'), 'first grab wins ' + JSON.stringify(got));
    t.ok(still === 'P2' && stolen.every((n) => n === 'P0'), 'steal judged ' + JSON.stringify({ still, stolen }));
  } },
  { name: 'party: ready-up, a timed phase that ends on the host, votes, secret roles and scores', run: async (t) => {
    const pages = await room(t, 3), [a, b, c] = pages;
    await all(pages, () => { window.P = NCNet.party(TN); window.SEEN = []; P.onPhase((ph) => SEEN.push(ph.name)); window.UP = []; if (TN.isHost) P.onTimeUp((n) => UP.push(n)); });
    await wait(900);
    await all(pages, () => P.ready());
    await wait(300);
    const ready = await a.ev(() => [P.readyCount(), P.allReady()]);
    await a.ev(() => P.start('vote', 0.6, { question: 'who?' }));
    await wait(200);
    await b.ev(() => P.vote('red')); await c.ev(() => P.vote('red')); await a.ev(() => P.vote('blue'));
    await wait(300);
    const votes = await all(pages, () => [P.voted(), P.top(), P.phase().name, P.phase().data && P.phase().data.question]);
    await wait(500);
    const up = await a.ev(() => UP);
    const roles = await a.ev(() => P.assignRoles({ imposter: 1 }, 'crew'));
    await wait(300);
    const mine = await all(pages, () => P.role());
    await a.ev(() => { const id = TN.peers().find((p) => p.name === 'P2').id; P.score(id, 3); P.score(TN.me, 1); });
    await wait(300);
    const sc = await b.ev(() => P.scores().map((s) => s.name + ':' + s.score));
    t.ok(ready[0] === 3 && ready[1], 'ready ' + JSON.stringify(ready));
    t.ok(votes.every((v) => v[0] === 3 && v[1] === 'red' && v[2] === 'vote' && v[3] === 'who?'), 'votes ' + JSON.stringify(votes));
    t.ok(JSON.stringify(up) === '["vote"]', 'timer ended on the host ' + JSON.stringify(up));
    t.ok(mine.filter((r) => r === 'imposter').length === 1 && mine.filter((r) => r === 'crew').length === 2 && Object.keys(roles).length === 3, 'roles ' + JSON.stringify(mine));
    t.ok(JSON.stringify(sc) === '["P2:3","P0:1","P1:0"]', 'scores ' + JSON.stringify(sc));
  } },
  { name: 'racing: a shared countdown, laps by checkpoints, places and finish order agree, smooth karts, bumps', run: async (t) => {
    const [a, b] = await room(t, 2);
    const CPS = [[0, 0, 3], [20, 0, 3], [20, 20, 3], [0, 20, 3]];
    await all([a, b], (cps) => { window.R = NCNet.race(TN, { checkpoints: cps, laps: 1 }); window.BUMP = []; R.onBump((v, from) => BUMP.push(v)); }, CPS);
    await wait(1200);
    await a.ev(() => R.start(0.5));
    await wait(200);
    const cd = await all([a, b], () => R.countdown());
    await wait(500);
    // both drive the loop; P1 gets there first
    const drive = (pg, path) => pg.ev((pts) => { for (const p of pts) R.me(p, [5, 0, 0], 0); return R.me(pts[pts.length - 1], [0, 0, 0], 0); }, path);
    await drive(b, [[0, 0, 0], [20, 0, 0], [20, 0, 20], [0, 0, 20], [0, 0, 0]]);
    await wait(200);
    await drive(a, [[0, 0, 0], [20, 0, 0], [20, 0, 20], [0, 0, 20], [0, 0, 0]]);
    await wait(400);
    const res = await all([a, b], () => [R.places().map((p) => p.name + '@' + p.place).join(','), R.results().map((r) => r.name).join(',')]);
    // friend's kart on my screen, then a bump: P0 drives into P1
    await b.ev(() => R.me([5, 0, 5], [0, 0, 0], 0)); await wait(200);
    const kart = await a.ev(() => { let k; for (let i = 0; i < 30; i++) k = R.karts(1 / 60)[0]; return k.p; });
    await a.ev(() => { R.me([3.6, 0, 5], [8, 0, 0], 0); window.HITS = R.bumps(1.2); });
    await wait(300);
    const hits = await a.ev(() => HITS.length), bump = await b.ev(() => BUMP);
    t.ok(cd.every((x) => x > 0 && x < 0.5) && Math.abs(cd[0] - cd[1]) < 0.1, 'countdown together ' + JSON.stringify(cd));
    t.ok(res.every((r) => r[0] === 'P1@1,P0@2' && r[1] === 'P1,P0'), 'places ' + JSON.stringify(res));
    t.ok(Math.hypot(kart[0] - 5, kart[2] - 5) < 0.2, 'friend kart ' + JSON.stringify(kart));
    t.ok(hits === 1 && bump.length === 1 && bump[0][0] > 0, 'bump ' + JSON.stringify({ hits, bump }));
  } },
  { name: 'co-op: shared stash, down and revived by a friend, host-run things take hits, waves', run: async (t) => {
    const [a, b] = await room(t, 2);
    await all([a, b], () => { window.C = NCNet.coop(TN); window.GOT = []; window.UP = []; window.W = []; C.onGot((i, n) => GOT.push(i + n)); C.onRevived((by) => UP.push(by)); C.onWave((n) => W.push(n)); });
    await wait(1000);
    await b.ev(() => C.deposit('wood', 5)); await a.ev(() => C.deposit('wood', 2));
    await wait(300);
    await b.ev(() => C.take('wood', 4)); await wait(300);
    await b.ev(() => C.take('wood', 9)); await wait(300);
    const stash = await all([a, b], () => C.stash().wood);
    const got = await b.ev(() => GOT);
    await b.ev(() => C.down(true)); await wait(300);
    const down = await a.ev(() => C.isDown(TN.peers().find((p) => !p.isMe).id));
    await a.ev(() => { const id = TN.peers().find((p) => !p.isMe).id; for (let i = 0; i < 130; i++) C.revive(id, 1 / 60, 2); });
    await wait(300);
    const rev = await b.ev(() => [C.isDown(), UP.length]);
    await a.ev(() => { C.spawn('crate1', { hp: 10, at: [1, 0, 2] }); C.wave(2, 1); });
    await wait(300);
    await b.ev(() => C.hit('crate1', 4)); await wait(300);
    const hp = await b.ev(() => C.things().crate1 && C.things().crate1.hp);
    await b.ev(() => C.hit('crate1', 6)); await wait(300);
    const gone = await all([a, b], () => !C.things().crate1);
    const wave = await b.ev(() => [W, C.waveInfo().n, C.waveInfo().left]);
    t.ok(stash.every((n) => n === 3) && JSON.stringify(got) === '["wood4"]', 'stash ' + JSON.stringify({ stash, got }));
    t.ok(down && !rev[0] && rev[1] === 1, 'revive ' + JSON.stringify({ down, rev }));
    t.ok(hp === 6 && gone.every(Boolean), 'things ' + JSON.stringify({ hp, gone }));
    t.ok(JSON.stringify(wave[0]) === '[2]' && wave[1] === 2 && wave[2] > 0 && wave[2] <= 1, 'wave ' + JSON.stringify(wave));
  } },
] };
