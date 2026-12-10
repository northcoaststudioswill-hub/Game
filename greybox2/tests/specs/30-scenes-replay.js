// Cutscenes (shots, lines, moves; made from the sheet; started by a trigger) and replays (record, ghost, watch).
const CFG = { things: [{ type: 'character', design: { name: 'Guard', body: 'man' }, at: [4, 0, 0], brain: 'idle' }], missions: [],
  triggers: [{ when: { enter: [-12, -12, -8, -8] }, do: [{ scene: 'intro' }] }, { when: { sceneDone: 'intro' }, do: [{ toast: 'After the scene' }] }],
  scenes: { intro: { shots: [
    { cam: [0, 3, 8], look: [0, 1, 0], time: 1, lines: [{ who: 'Radio', text: 'Here they come' }], moves: [{ who: 'Guard', to: [4, -4] }] },
    { cam: [6, 2, 2], look: [4, 1, -2], time: 1.5, emote: { who: 'me', name: 'wave' } }] } } };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'a scene plays its shots: camera, lines, the guard walks; her controls wait; then it ends', run: async (t) => {
    await t.ev(() => greybox.kit.playScene('intro'));
    await t.ev(() => greybox.test.step(30, { render: true }));
    const r = await t.ev(() => ({ on: greybox.kit.scenePlaying(), shot: greybox.kit.sceneShot(), cam: greybox.kit.camera3d.position.toArray().map((v) => +v.toFixed(1)) }));
    t.ok(r.on === 'intro' && r.shot === 0 && Math.abs(r.cam[2] - 8) < 1.5, 'shot 1: ' + JSON.stringify(r));
    const z0 = await t.ev(() => greybox.kit.hero.state.pos.z);
    await t.hold('KeyW', 0.5);
    t.near(await t.ev(() => greybox.kit.hero.state.pos.z), z0, 0.05, 'her controls wait during the scene');
    await t.step(2.5);
    const g = await t.ev(() => greybox.kit.characters().find((c) => c.name === 'Guard').state.pos.toArray());
    t.ok(g[2] < -2.5, 'the guard walked to his mark: ' + g.map((v) => v.toFixed(1)));
    t.ok(await t.ev(() => greybox.kit.scenePlaying()) === null, 'over');
    await t.hold('KeyW', 0.5);
    t.ok(await t.ev(() => greybox.kit.hero.state.pos.z) > z0 + 0.5, 'her controls are back');
  } },
  { name: 'a trigger starts the scene, and another fires when it is done', run: async (t) => {
    await t.ev(() => { window.TOASTS = []; greybox.kit.on('toast', (x) => TOASTS.push(x)); greybox.kit.teleport(-10, 0, -10); });
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.scenePlaying()) === 'intro', 'started by walking in');
    await t.key('Escape'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.scenePlaying() === null && TOASTS.includes('After the scene')), 'skipped, and the after-trigger fired');
  } },
  { name: 'the scene sheet: a new scene, a shot from the camera, a move; Play', run: async (t) => {
    await t.key('F4');
    const tap = (a) => t.ev((a) => document.querySelector('#scenesheet [data-a="' + a + '"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), a);
    await tap('new'); await tap('shot'); await tap('move');
    const s = await t.ev(() => greybox.kit.exportGame().scenes.scene1);
    t.ok(s && s.shots.length === 1 && s.shots[0].cam.length === 3 && s.shots[0].moves.length === 1, 'made: ' + JSON.stringify(s));
    await tap('play'); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.scenePlaying()) === 'scene1', 'playing it');
  } },
  { name: 'record a run, race its ghost, and watch it back', run: async (t) => {
    await t.key('F6');
    t.ok(await t.ev(() => greybox.kit.recording()), 'recording');
    await t.hold('KeyW', 1.5);
    await t.key('F6');
    const rec = await t.ev(() => greybox.kit.recorded());
    t.ok(rec && rec.seconds > 1.3, 'recorded: ' + JSON.stringify(rec));
    await t.ev(() => greybox.kit.teleport(0, 0, 0)); await t.step(0.2);
    await t.key('F7'); await t.step(1);
    const g = await t.ev(() => ({ on: greybox.kit.ghostOn(), at: greybox.kit.ghostAt().toArray() }));
    t.ok(g.on && g.at[2] > 1, 'the ghost runs ahead: ' + JSON.stringify(g));
    await t.key('F7');
    await t.key('F8'); await t.ev(() => greybox.test.step(30));
    const w = await t.ev(() => ({ t: greybox.kit.watching(), frozen: greybox.gb.frozen }));
    t.ok(w.frozen && w.t > 0.5, 'watching with the world held: ' + JSON.stringify(w));
    await t.key('Escape');
    t.ok(await t.ev(() => greybox.kit.watching() === null && !greybox.gb.frozen), 'stopped watching');
  } }
] };
