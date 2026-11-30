// The level editor: freeze, pick by tapping, move, size, turn, add, delete, undo, and the game file follows.
const CFG = { things: [{ type: 'box', at: [0, 0, -6], size: [2, 1, 2] }, { type: 'prop', kind: 'crate', at: [4, 0, -4] }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'F2 freezes the world and shows the cursor; F2 again plays', run: async (t) => {
    await t.key('F2');
    const r = await t.ev(() => ({ on: greybox.kit.editing(), frozen: greybox.gb.frozen, panel: !document.getElementById('editor').hidden }));
    t.ok(r.on && r.frozen && r.panel, 'editing: ' + JSON.stringify(r));
    await t.key('F2');
    t.ok(await t.ev(() => !greybox.kit.editing() && !greybox.gb.frozen), 'playing again');
  } },
  { name: 'tap the box to pick it; the stick moves it in 0.5 m steps; sizes and turns; undo', run: async (t) => {
    await t.key('F2');
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; greybox.kit.editCursor(0, 0, -6); greybox.test.step(60, { render: true }); });
    const xy = await t.ev(() => { const v = new greybox.kit.THREE.Vector3(0, 0.5, -6).project(greybox.kit.camera3d); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
    await t.page.mouse.click(xy[0], xy[1]); await t.frames(2);
    t.ok(await t.ev(() => { const s = greybox.kit.editSelected(); return s && s.type === 'box'; }), 'picked the box by tapping');
    await t.hold('KeyD', 0.5);
    const at = await t.ev(() => greybox.kit.editSelected().at);
    t.ok(Math.hypot(at[0], at[2] + 6) >= 1 && at[0] % 0.5 === 0 && at[2] % 0.5 === 0, 'moved in grid steps: ' + at);
    await t.ev(() => { greybox.kit.editSize('h', 1); greybox.kit.editTurn(); });
    const s = await t.ev(() => greybox.kit.exportGame().things.find((q) => q.type === 'box'));
    t.ok(s.size[1] === 2, 'taller in the game file: ' + JSON.stringify(s.size));
    const solid = await t.ev(() => greybox.gb.level.solids.some((q) => Math.abs(q.y1 - 2) < 0.01 && q.x1 - q.x0 === 2));
    t.ok(solid, 'and in the world (a 2 m tall block)');
    await t.ev(() => { greybox.kit.editUndo(); greybox.kit.editUndo(); });
    const back = await t.ev(() => greybox.kit.exportGame().things.find((q) => q.type === 'box').size[1]);
    t.ok(back === 1, 'undone');
  } },
  { name: 'add a trampoline and a person at the cursor, delete the crate, keep it on the device', run: async (t) => {
    await t.ev(() => greybox.kit.edit(true));
    const n0 = await t.ev(() => greybox.kit.exportGame().things.length);
    await t.ev(() => { greybox.kit.editAdd('trampoline'); greybox.kit.editAdd('character'); });
    const r = await t.ev(() => ({ n: greybox.kit.exportGame().things.length, chars: greybox.kit.characters().length }));
    t.ok(r.n === n0 + 2 && r.chars >= 2, 'added: ' + JSON.stringify(r));
    await t.ev(() => { greybox.kit.editPick(greybox.kit.config.things.find((q) => q.type === 'prop')); greybox.kit.editDelete(); });
    t.ok(await t.ev(() => !greybox.kit.exportGame().things.some((q) => q.type === 'prop') && greybox.kit.props().length === 0), 'crate gone');
    await t.ev(() => greybox.kit.editKeep());
    const kept = await t.ev(() => JSON.parse(localStorage.getItem('greybox-draft')).things.map((q) => q.type));
    t.ok(kept.includes('trampoline') && !kept.includes('prop'), 'kept: ' + kept);
    await t.page.goto(t.page.url().split('?')[0] + '?boot=draft');
    await t.page.waitForFunction(() => window.greybox && window.greybox.test);
    t.ok(await t.ev(() => greybox.kit.exportGame().things.some((q) => q.type === 'trampoline')), 'opened the kept draft');
  } }
] };
