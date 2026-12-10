// Three-lane run tracks and the runner.
const cfg = (g) => ({ missions: [], triggers: [], things: [], modules: { health: true }, look: 'textured', generate: [Object.assign({ kind: 'lanes', theme: 'farm', pieces: 3, seed: 2, start: true, runner: true }, g)] });
module.exports = { query: '?', tests: [
  { name: 'the track builds and she runs down it by herself', config: cfg({}), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; greybox.test.seconds(0.5); const z0 = k.hero.state.pos.z; greybox.test.seconds(3); return { z0, z1: k.hero.state.pos.z, now: k.lanesNow() }; });
    t.ok(r.now.rows > 20 && r.now.runner, 'track: ' + JSON.stringify(r));
    t.ok(r.z1 - r.z0 > 8, 'ran: ' + JSON.stringify(r));
  } },
  { name: 'left and right change lanes', config: cfg({ pieces: 1, theme: 'hall' }), run: async (t) => {
    await t.ev(() => greybox.test.seconds(0.5));
    await t.page.keyboard.down('KeyA'); await t.step(0.1); await t.page.keyboard.up('KeyA'); await t.step(1);
    const a = await t.ev(() => ({ lane: greybox.kit.lanesNow().lane, x: greybox.kit.hero.state.pos.x }));
    await t.page.keyboard.down('KeyD'); await t.step(0.1); await t.page.keyboard.up('KeyD'); await t.step(0.1); await t.page.keyboard.down('KeyD'); await t.step(0.1); await t.page.keyboard.up('KeyD'); await t.step(1);
    const b = await t.ev(() => ({ lane: greybox.kit.lanesNow().lane, x: greybox.kit.hero.state.pos.x }));
    t.ok(a.lane !== 1 && b.lane !== a.lane && b.lane !== 1 && Math.abs(a.x - b.x) > 3, 'lanes: ' + JSON.stringify([a, b]));
  } },
  { name: 'a runner prompt builds a lane track in its theme', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const g = greybox.kit.pitchToGame('an endless runner through the sewer tunnels', 3); const q = g.game.things.find((x) => x.type === 'runtrack'); return { layout: g.plan.layout, theme: q && q.theme, runner: q && q.runner }; });
    t.ok(r.layout === 'lanes' && r.theme === 'sewer' && r.runner, 'pitch: ' + JSON.stringify(r));
  } },
  { name: 'picture', config: cfg({ theme: 'station' }), run: async (t) => {
    await t.ev(() => { greybox.test.seconds(1.5); greybox.test.step(30, { render: true }); });
    await t.page.screenshot({ path: '/tmp/claude-0/-home-user/99ffb2e8-4fc4-5d64-a1ca-55513997f178/scratchpad/lanes.png' }); t.ok(true, '');
  } }
] };
