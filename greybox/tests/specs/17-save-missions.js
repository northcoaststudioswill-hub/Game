// Save and load, checkpoints, missions.
module.exports = { tests: [
  { name: 'save and load bring back place, items, unlocks and game data', run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.teleport(-20, 0, -30); k.give('bat'); k.give('taser', false); k.lock('power', 'snare'); k.data = { coins: 5 }; });
    await t.step(0.3);
    await t.ev(() => greybox.kit.save('test'));
    await t.ev(() => { const k = greybox.kit; k.teleport(10, 0, 10); k.take('bat'); k.take('taser'); k.unlock('power', 'snare'); k.data = { coins: 0 }; });
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.load('test')), 'loaded');
    await t.step(0.3);
    const r = await t.ev(() => ({ x: greybox.player.pos.x, z: greybox.player.pos.z, inv: greybox.kit.inventory().join(','), held: greybox.kit.held(), snare: greybox.kit.abilities().includes('power:snare'), coins: greybox.kit.data.coins }));
    t.ok(Math.abs(r.x + 20) < 0.3 && Math.abs(r.z + 30) < 0.3, 'back where she saved: ' + r.x.toFixed(1) + ',' + r.z.toFixed(1));
    t.ok(r.inv === 'bat,taser' && r.held === 'bat', 'items back: ' + r.inv + ' holding ' + r.held);
    t.ok(r.snare === false, 'locked power stays locked');
    t.ok(r.coins === 5, 'game data back: ' + r.coins);
  } },
  { name: 'a checkpoint saves, and falling out brings her back to it', game: true, run: async (t) => {
    await t.ev(() => { greybox.kit.clearSave('auto'); greybox.kit.checkpoint(6, 0, 6, { name: 'Test' }); greybox.kit.teleport(6, 0, 5.5); });
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.hasSave('auto')), 'auto-saved at the checkpoint');
    await t.ev(() => greybox.kit.teleport(-10, -30, -10)); await t.step(0.3);
    const p = await t.ev(() => greybox.player.pos.toArray());
    t.ok(Math.hypot(p[0] - 6, p[2] - 6) < 0.3 && p[1] > -1, 'respawned at the checkpoint: ' + p.map((v) => v.toFixed(1)).join(','));
  } },
  { name: 'a mission runs its steps: reach, pick up, a check, dialogue', game: true, config: { modules: { items: true } }, run: async (t) => {
    await t.ev(() => { const k = greybox.kit; window.EV = []; for (const e of ['missionStart', 'missionStep', 'missionDone']) k.on(e, (id, s) => EV.push(e + (s !== undefined ? s : '')));
      window.FLAG = false;
      k.mission({ id: 'm1', title: 'Test run', steps: [
        { text: 'Go to the corner', goal: { reach: [8, 0, 8], radius: 2 }, time: 30 },
        { text: 'Grab the bat', items: [['bat', 9, 0, 9]], goal: { pickup: 'bat' } },
        { text: 'Do the thing', goal: { check: () => window.FLAG } },
        { text: 'Listen', lines: [{ who: 'Radio', text: 'Nice work.', time: 0.5 }, { who: 'me', text: 'Thanks.', time: 0.5 }] }
      ] });
      k.startMission('m1'); });
    await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.activeMission()) === 'm1', 'mission active');
    t.ok(await t.ev(() => !document.querySelector('body > div[style*="translateX(-50%)"]').hidden), 'objective panel showing');
    await t.ev(() => greybox.kit.teleport(8, 0, 8)); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.missionState('m1').step) === 1, 'reached: on to step 2');
    await t.ev(() => { greybox.kit.teleport(9, 0, 8.2); greybox.player.yaw = 0; }); await t.step(0.3); await t.key('KeyE'); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.missionState('m1').step) === 2, 'picked up: step 3 (' + await t.ev(() => greybox.kit.inventory().join(',')) + ')');
    await t.ev(() => { window.FLAG = true; }); await t.step(0.2);
    await t.step(1.5);
    const st = await t.ev(() => greybox.kit.missionState('m1'));
    t.ok(st.state === 'done', 'mission done: ' + JSON.stringify(st));
    t.ok(await t.ev(() => EV.join(' ')) === 'missionStart missionStep0 missionStep1 missionStep2 missionStep3 missionDone', 'events: ' + await t.ev(() => EV.join(' ')));
  } },
  { name: 'a timed step runs out and the mission fails', game: true, run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.mission({ id: 'm2', title: 'Hurry', steps: [{ text: 'Far away', goal: { reach: [30, 0, 30] }, time: 1 }] }); k.startMission('m2'); });
    await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.missionState('m2').state) === 'failed', 'failed on time');
  } },
  { name: 'the showcase mission starts at its post', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-30, 0, -18.5)); await t.step(0.5);
    t.ok(await t.ev(() => greybox.kit.activeMission()) === 'demo', 'demo mission started');
  } }
] };
