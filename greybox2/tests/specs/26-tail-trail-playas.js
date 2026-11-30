// The Shiba's stretchy tail, the motion trail, and playing as any character.
const CFG = { things: [
  { type: 'prop', kind: 'beachball', at: [0, 0, -5] },
  { type: 'box', at: [0, 0, -12], size: [8, 7, 1] },
  { type: 'character', design: { name: 'Walker', body: 'woman' }, at: [5, 0, 0], brain: 'idle' },
  { type: 'character', design: { species: 'spider', name: 'Spider' }, at: [-5, 0, 0], brain: 'idle' }
], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'as a Shiba: T grabs the ball over her back, T throws it, crouch pops one', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; greybox.kit.transform('shiba'); }); await t.step(1.2);
    await t.key('KeyT'); await t.step(0.8);
    const r = await t.ev(() => greybox.kit.tailState());
    t.ok(r.holding === 'beachball' && (r.state === 'hold' || r.state === 'reel'), 'holding the ball: ' + JSON.stringify(r));
    const by = await t.ev(() => greybox.kit.props().find((p) => p.kind === 'beachball').pos.y);
    t.ok(by > 0.4, 'up over her back (y ' + by.toFixed(2) + ')');
    await t.key('KeyT'); await t.step(0.3);
    const v = await t.ev(() => { const b = greybox.kit.props().find((p) => p.kind === 'beachball'); return { held: !!b.carried, v: Math.hypot(b.vel.x, b.vel.z) }; });
    t.ok(!v.held && v.v > 5, 'thrown: ' + JSON.stringify(v));
    await t.step(2);
    await t.ev(() => { const b = greybox.kit.props().find((p) => p.kind === 'beachball'); b.pos.set(0, 0, -3); b.vel.set(0, 0, 0); greybox.kit.teleport(0, 0, 0); });
    await t.key('KeyT'); await t.step(0.8);
    await t.key('KeyC'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.props().find((p) => p.kind === 'beachball').popped > 0), 'popped');
  } },
  { name: 'jump and T hooks the wall ahead: she swings on it, reels up and lets go', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; greybox.kit.transform('shiba'); }); await t.step(1.2);
    await t.ev(() => { greybox.kit.props().find((p) => p.kind === 'beachball').pos.set(20, 0, 20); greybox.kit.teleport(0, 0, -7); }); await t.step(0.2);
    await t.key('Space'); await t.step(0.1); await t.key('KeyT'); await t.step(0.6);
    t.ok(await t.ev(() => greybox.kit.tailState().state) === 'hook', 'hooked');
    const y0 = await t.ev(() => greybox.kit.hero.state.pos.y);
    await t.down('Space'); await t.step(0.8); await t.up('Space');
    const y1 = await t.ev(() => greybox.kit.hero.state.pos.y);
    t.ok(y1 > y0 + 0.5, 'reeled up: ' + y0.toFixed(2) + ' -> ' + y1.toFixed(2));
    await t.key('KeyT'); await t.step(0.6);
    t.ok(await t.ev(() => greybox.kit.tailState().state) === 'idle', 'let go');
  } },
  { name: 'the big tail slams the ground and sends the walker flying', run: async (t) => {
    await t.ev(() => { greybox.kit.transform('shiba'); greybox.kit.teleport(3.5, 0, 0); greybox.kit.hero.state.yaw = Math.PI / 2; }); await t.step(1.2);
    await t.key('KeyK'); await t.step(0.6);
    await t.key('KeyC');
    let flown = false;
    for (let i = 0; i < 20 && !flown; i++) { await t.step(0.05); flown = await t.ev(() => greybox.kit.characters().find((c) => c.name === 'Walker').rd.on); }
    t.ok(flown, 'the walker went flying');
  } },
  { name: 'Backslash leaves a motion trail', run: async (t) => {
    await t.key('Backslash');
    await t.hold('KeyW', 0.8);
    t.ok(await t.ev(() => greybox.kit.trailCopies()) >= 5, 'copies behind her');
    await t.key('Backslash'); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.trailCopies()) === 0, 'off');
  } },
  { name: '] plays as the nearest character; the spider climbs; back to herself', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-3, 0, 0)); await t.step(0.2);
    await t.key('BracketRight'); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.playing().name) === 'Spider', 'playing the spider');
    const x0 = await t.ev(() => greybox.kit.playing().state.pos.x);
    await t.hold('KeyA', 1);
    const x1 = await t.ev(() => greybox.kit.playing().state.pos.x);
    t.ok(Math.abs(x1 - x0) > 1, 'it moves on player one\'s controls');
    t.ok(await t.ev(() => greybox.kit.hero.player) === -1, 'the hero waits');
    await t.ev(() => greybox.kit.playAs()); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.playing() === greybox.kit.hero && greybox.kit.characters().find((c) => c.name === 'Spider').player === -1), 'back to herself');
  } }
] };
