// Save, checkpoints, missions and triggers, including missions and triggers written as data in the game file.
const at = (t, x, y, z) => t.ev(([x, y, z]) => greybox.kit.teleport(x, y, z), [x, y, z]);
module.exports = { query: '?boot=blank', tests: [
  { name: 'a checkpoint becomes where she comes back to', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'checkpoint', at: [10, 0, 10], name: 'Hill', id: 'hill' }));
    await at(t, 10, 0, 10); await t.step(0.3);
    t.ok(/Checkpoint: Hill/.test(await t.ev(() => document.getElementById('toast').textContent)), 'touched');
    await at(t, 0, 0, 0); await t.key('KeyR'); await t.step(0.2);
    const p = await t.ev(() => greybox.kit.player.pos);
    t.ok(Math.hypot(p.x - 10, p.z - 10) < 0.5, 'reset puts her back at the checkpoint: ' + JSON.stringify(p));
    t.ok(await t.ev(() => greybox.kit.hasSave('auto')), 'and it autosaved');
  } },
  { name: 'a mission from the game file: steps, goals and a timer', query: '?', config: { missions: [{ id: 'run', title: 'Run', steps: [
    { text: 'Hear it', lines: [{ who: 'Radio', text: 'Go.', time: 0.5 }] },
    { text: 'Reach the post', goal: { reach: [6, 0, 0], radius: 1.5 } },
    { text: 'Wait', goal: { wait: 1 } }] }] }, run: async (t) => {
    await t.ev(() => greybox.kit.startMission('run'));
    await t.step(1);
    t.ok(await t.ev(() => greybox.kit.missionState('run').step) === 1, 'the lines played, on to the next step');
    await at(t, 6, 0, 0); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.missionState('run').step) === 2, 'reached');
    await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.missionState('run').state) === 'done', 'complete');
  } },
  { name: 'triggers in the game file: a lever and an area make things happen', query: '?', config: { triggers: [
    { when: { switch: 'gate', on: true }, do: [{ toast: 'The gate opens' }, { place: { type: 'box', at: [0, 0, 12], size: [1, 1, 1] } }] },
    { when: { enter: [8, 8, 12, 12] }, do: [{ give: 'bat' }] }] }, run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'switch', at: [0, 0, 1], yaw: Math.PI, id: 'gate' }));
    const n0 = await t.ev(() => greybox.gb.level.solids.length);
    await t.ev(() => greybox.kit.setSwitch('gate', true)); await t.frames(2);
    t.ok(await t.ev(() => greybox.gb.level.solids.length) === n0 + 1, 'the trigger placed a block');
    await at(t, 10, 0, 10); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.held()) === 'bat', 'walking in gave her a bat');
  } },
  { name: 'save and load bring back her place, body, items, keys and the level', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.place({ type: 'breakable', at: [0, 0, 5], size: [1, 1, 0.3], id: 'b' }); k.give('bow'); k.giveKey('red'); k.teleport(4, 0, 4);
      greybox.gb.levelkit.damage(greybox.gb.levelkit.LK.breaks[0], 99); k.data.score = 7; k.save('slot1'); });
    await t.ev(() => { const k = greybox.kit; k.teleport(-9, 0, -9); k.take('bow'); greybox.kit.hero.keys.clear(); k.data.score = 0; });
    const ok = await t.ev(() => greybox.kit.load('slot1'));
    const r = await t.ev(() => ({ x: greybox.kit.player.pos.x, inv: greybox.kit.inventory(), key: greybox.kit.hero.keys.has('red'), score: greybox.kit.data.score }));
    t.ok(ok && Math.abs(r.x - 4) < 0.01 && r.inv.includes('bow') && r.key && r.score === 7, 'restored: ' + JSON.stringify(r));
  } }
] };
