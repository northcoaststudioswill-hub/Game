// Abilities: the game file says what players start with; kit.unlock / kit.lock change it in play; kit.onUpdate runs game code.
module.exports = { query: '?', config: { things: [{ type: 'character', design: { name: 'Guard', body: 'man' }, at: [0, 0, -4], brain: 'idle' }], missions: [], triggers: [],
  abilities: { shifts: ['legs'], forms: ['shiba'], powers: ['launch'] } }, tests: [
  { name: 'only what the game file gives: legs yes, wings no; the shiba but not the eagle; launch but not snare', run: async (t) => {
    const a = await t.ev(() => greybox.kit.abilities());
    t.ok(a.includes('shift:legs') && !a.includes('shift:wings') && a.includes('form:shiba') && !a.includes('form:eagle') && a.includes('power:launch') && !a.includes('power:snare'), 'abilities: ' + a);
    await t.key('KeyO'); await t.step(0.2);
    t.ok(await t.ev(() => !greybox.kit.shifts().wings), 'wings locked');
    await t.ev(() => { greybox.gb.camera.cam.yaw = 0; }); await t.key('KeyG'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.snared().length) === 0, 'no snare');
    await t.key('KeyN'); await t.step(1.2);
    t.ok(await t.ev(() => greybox.kit.form()) === 'shiba', 'shiba allowed');
    await t.key('KeyN'); await t.step(1.2);
    const f2 = await t.ev(() => greybox.kit.form());
    t.ok(f2 === 'human' || f2 === 'shiba', 'no locked form to go to: ' + f2);
  } },
  { name: 'unlock the snare and the wings in play; lock the legs', run: async (t) => {
    await t.ev(() => { greybox.kit.unlock('power', 'snare'); greybox.kit.unlock('shift', 'wings'); greybox.kit.lock('shift', 'legs'); greybox.gb.camera.cam.yaw = 0; });
    await t.key('KeyG'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.snared().length) === 1, 'snared him');
    await t.key('KeyO'); await t.step(0.2);
    t.ok(await t.ev(() => greybox.kit.shifts().wings), 'wings');
    await t.key('KeyL'); await t.step(0.2);
    t.ok(await t.ev(() => !greybox.kit.shifts().legs), 'legs locked now');
  } },
  { name: 'kit.onUpdate runs a game\'s own code every frame', run: async (t) => {
    await t.ev(() => { window.N = 0; greybox.kit.onUpdate(() => { window.N++; }); });
    await t.step(0.5);
    t.ok(await t.ev(() => window.N) === 30, 'called every frame: ' + await t.ev(() => window.N));
  } }
] };
