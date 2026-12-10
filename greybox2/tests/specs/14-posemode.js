// Pose mode: the world freezes, joints of any character turn, and a saved pose plays as emote 9.
module.exports = { query: '?boot=blank', tests: [
  { name: 'P freezes the world; WASD turns the picked joint', run: async (t) => {
    await t.ev(() => { window.__w = greybox.kit.makeCharacter({ body: 'man', at: [3, 0, 0], brain: (c) => { c.intent.world = true; c.intent.wx = 1; c.intent.wz = 0; } }); });
    await t.step(0.3);
    await t.key('KeyP');
    const x0 = await t.ev(() => __w.state.pos.x);
    const r0 = await t.ev(() => greybox.gb.posemode.PM.on && document.getElementById('poseSheet').hidden === false);
    await t.hold('KeyD', 0.5);
    const r = await t.ev(() => { const pm = greybox.gb.posemode; const c = greybox.kit.characters()[pm.PM.ci]; return { x: __w.state.pos.x, rot: c.jointList[pm.PM.idx].rotation.y }; });
    t.ok(r0, 'pose mode open');
    t.near(r.x, x0, 0.001, 'the walker froze');
    t.ok(Math.abs(r.rot) > 0.3, 'the joint turned: ' + r.rot.toFixed(2));
    await t.key('KeyP'); await t.step(0.3);
    t.ok(await t.ev(() => __w.state.pos.x) > x0 + 0.2, 'and the world goes on after');
  } },
  { name: 'a saved pose plays as emote 9 and is in the game file', run: async (t) => {
    await t.key('KeyP');
    await t.ev(() => { const pm = greybox.gb.posemode; pm.select(0, greybox.kit.hero.jointList.findIndex((j) => j.name === 'shoulderL')); });
    await t.hold('KeyW', 0.6);
    await t.ev(() => document.querySelector('#poseSheet [data-a="save"]').click());
    await t.key('KeyP'); await t.step(0.5);
    await t.key('Digit9'); await t.step(0.5);
    const r = await t.ev(() => ({ act: greybox.kit.player.act && greybox.kit.player.act.name, file: !!(greybox.kit.exportGame().poses || {}).human, sh: greybox.kit.nodes.shoulderL.rotation.x }));
    t.ok(r.act === 'mine' && r.file, 'striking it, and saved in the file: ' + JSON.stringify(r));
    t.ok(Math.abs(r.sh) > 0.4, 'the shoulder holds the saved turn: ' + r.sh.toFixed(2));
  } }
] };
