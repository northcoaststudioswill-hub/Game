// The story editor: missions and triggers made from the menus, live, and in the game file.
const CFG = { things: [], missions: [], triggers: [] };
const click = (t, sel) => t.ev((s) => { const el = document.querySelector('#story ' + s); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return !!el; }, sel);
const setVal = (t, sel, v) => t.ev(([s, v]) => { const el = document.querySelector('#story ' + s); el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
module.exports = { query: '?', config: CFG, tests: [
  { name: 'a mission from the menus: a reach step, then a wait; Test starts it and walking there does the step', run: async (t) => {
    await t.key('F3');
    t.ok(await t.ev(() => !document.getElementById('story').hidden), 'the Story sheet is open');
    await click(t, '[data-a=addM]');
    await setVal(t, '[data-f=title]', 'Go north');
    await setVal(t, '[data-f=goalv]', '0, 0, 6');
    await click(t, '[data-a=addS]');
    await setVal(t, '[data-s="1"][data-f=goal]', 'wait');
    await setVal(t, '[data-s="1"][data-f=goalv]', '1');
    const m = await t.ev(() => greybox.kit.exportGame().missions[0]);
    t.ok(m.title === 'Go north' && m.steps[0].goal.reach[2] === 6 && m.steps[1].goal.wait === 1, 'in the game file: ' + JSON.stringify(m));
    await click(t, '[data-a=test]');
    t.ok(await t.ev(() => greybox.kit.activeMission()) === m.id, 'started');
    await t.ev(() => greybox.kit.teleport(0, 0, 5.5)); await t.step(0.3);
    t.ok(await t.ev((id) => greybox.kit.missionState(id).step, m.id) === 1, 'reached: on the wait step');
    await t.step(1.5);
    t.ok(await t.ev((id) => greybox.kit.missionState(id).state, m.id) === 'done', 'done');
  } },
  { name: 'a trigger from the menus: entering the area shows a message and teleports', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(30, 0, 30)); await t.step(0.1);
    await t.key('F3');
    await click(t, '[data-a=addT]');
    await setVal(t, '[data-f=whenv]', '7, 7, 13, 13');
    await setVal(t, '[data-f=dov]', 'Welcome to the corner');
    await click(t, '[data-a=addD]');
    await setVal(t, '[data-d="1"][data-f=do]', 'teleport');
    await setVal(t, '[data-d="1"][data-f=dov]', '-5, 0, -5');
    await t.key('F3');
    await t.ev(() => { window.TOASTS = []; greybox.kit.on('toast', (x) => TOASTS.push(x)); }); await t.step(0.2);
    await t.ev(() => greybox.kit.teleport(10, 0, 10)); await t.step(0.3);
    const r = await t.ev(() => ({ toasts: TOASTS, pos: greybox.kit.hero.state.pos.toArray(), trig: greybox.kit.exportGame().triggers[0] }));
    t.ok(r.toasts.includes('Welcome to the corner') && Math.abs(r.pos[0] + 5) < 0.1, 'fired: ' + JSON.stringify(r));
  } }
] };
