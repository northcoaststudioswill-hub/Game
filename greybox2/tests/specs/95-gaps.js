// Named gaps and big-jump tricks.
module.exports = { query: '?', tests: [
  { name: 'a jump from a gap\'s take-off box into its landing box scores its name', config: { missions: [], triggers: [], things: [{ type: 'gap', name: 'Test Gap', from: [-1.5, -1, 1.5, 1.5], to: [-1.5, 2, 1.5, 7], points: 300 }] }, run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.teleport(0, 0, -2); k.hero.state.yaw = 0; greybox.gb.render.camera.position.set(0, 2, -6); greybox.test.seconds(0.5); window.GAPS_SEEN = []; greybox.gb.on('gap', (n, p) => window.GAPS_SEEN.push(n + ':' + p)); });
    await t.page.keyboard.down('KeyW'); await t.step(0.45); await t.page.keyboard.down('Space'); await t.step(0.15); await t.page.keyboard.up('Space'); await t.step(1.2); await t.page.keyboard.up('KeyW'); await t.step(0.5);
    const r = await t.ev(() => ({ seen: window.GAPS_SEEN, list: greybox.kit.gaps(), score: greybox.kit.gapScore(), z: greybox.kit.hero.state.pos.z }));
    t.ok(r.seen.includes('Test Gap:300') && r.list[0].found && r.score >= 300, 'named gap: ' + JSON.stringify(r));
  } },
  { name: 'a long drop landed on her feet scores Drop in', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, seen = []; greybox.gb.on('gap', (n) => seen.push(n)); greybox.test.seconds(0.3); k.teleport(0, 6, 0); greybox.test.seconds(3); return seen; });
    t.ok(r.includes('Drop in'), 'drop: ' + JSON.stringify(r));
  } }
] };
