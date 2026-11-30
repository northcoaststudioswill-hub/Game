// The controller's shared buttons, as in v22: d-pad up locks on when someone is near (else the first emote), d-pad right
// is the next item when she carries any (else the second emote), LB tapped is the power and held transforms.
const CFG = { things: [{ type: 'character', design: { name: 'Guard', body: 'man' }, at: [0, 0, -30], brain: 'idle' }], missions: [], triggers: [] };
const padSetup = (t) => t.ev(() => {
  const btns = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
  window.__pad = { id: 'Xbox (test)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: btns, axes: [0, 0, 0, 0] };
  navigator.getGamepads = () => [window.__pad, null, null, null];
});
const press = async (t, i, secs) => { await t.ev((i) => { window.__pad.buttons[i].pressed = true; window.__pad.buttons[i].value = 1; }, i); await t.step(secs || 0.1); await t.ev((i) => { window.__pad.buttons[i].pressed = false; window.__pad.buttons[i].value = 0; }, i); await t.step(0.1); };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'd-pad up: an emote with nobody near; lock on with the guard in reach', run: async (t) => {
    await padSetup(t); await t.ev(() => { greybox.gb.camera.cam.yaw = 0; }); await t.step(0.3);
    await press(t, 12);
    const r = await t.ev(() => ({ act: greybox.kit.hero.state.act && greybox.kit.hero.state.act.type, lock: !!greybox.kit.lockTarget() }));
    t.ok(r.act === 'emote' && !r.lock, 'emote 1 when nobody is near: ' + JSON.stringify(r));
    await t.ev(() => { greybox.kit.hero.state.act = null; greybox.kit.teleport(0, 0, -24); }); await t.step(0.3);
    await press(t, 12);
    t.ok(await t.ev(() => { const o = greybox.kit.lockTarget(); return o && o.name; }) === 'Guard', 'locked on to the guard');
  } },
  { name: 'd-pad right: an emote empty-handed; the next item when she carries some', run: async (t) => {
    await padSetup(t); await t.step(0.3);
    await press(t, 15);
    t.ok(await t.ev(() => greybox.kit.hero.state.act && greybox.kit.hero.state.act.type) === 'emote', 'emote 2 empty-handed');
    await t.ev(() => { greybox.kit.hero.state.act = null; greybox.kit.give('bat'); greybox.kit.give('shield', false); }); await t.step(0.5);
    const a = await t.ev(() => greybox.kit.held());
    await press(t, 15); await t.step(0.5);
    const b = await t.ev(() => greybox.kit.held());
    t.ok(a !== b, 'next item: ' + a + ' -> ' + b);
  } },
  { name: 'LB tapped is the power (nothing to snare); LB held transforms', run: async (t) => {
    await padSetup(t); await t.ev(() => { greybox.gb.camera.cam.yaw = 0; greybox.kit.teleport(0, 0, -27); window.TOASTS = []; greybox.kit.on('toast', (x) => TOASTS.push(x)); }); await t.step(0.3);
    await press(t, 4, 0.1);
    t.ok(await t.ev(() => greybox.kit.snared().length) === 1, 'the tap snared the guard');
    await press(t, 4, 0.8); await t.step(1);
    t.ok(await t.ev(() => greybox.kit.form()) !== 'human', 'the hold transformed her: ' + await t.ev(() => greybox.kit.form()));
  } }
] };
