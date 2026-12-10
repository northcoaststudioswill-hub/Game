// The HUD: health bars, damage numbers, bars over the hurt, counters, the objective arrow and the minimap.
const CFG = { modules: { health: true }, hud: { minimap: true },
  things: [{ type: 'character', design: { name: 'Guard', body: 'man' }, at: [0, 0, -4], brain: 'idle' }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'her health bar follows her health; a hit shows a number; a hurt guard gets a bar', run: async (t) => {
    await t.step(0.2);
    const a = await t.ev(() => document.querySelector('#hud .bar b').textContent);
    await t.ev(() => { greybox.gb.camera.cam.yaw = Math.PI; greybox.gb.motion.knock(greybox.kit.hero, 1, 0, true); greybox.gb.motion.knock(greybox.kit.characters().find((c) => c.name === 'Guard'), 0, -1, false); });
    await t.ev(() => greybox.test.step(6, { render: true }));
    const r = await t.ev(() => ({ bar: document.querySelector('#hud .bar b').textContent, width: document.querySelector('#hud .bar i').style.width, nums: [...document.querySelectorAll('.hudnum')].map((e) => e.textContent), foes: document.querySelectorAll('.hudfoe').length }));
    t.ok(a === '100 / 100' && r.bar === '80 / 100' && parseFloat(r.width) === 80, 'bar: ' + a + ' -> ' + r.bar);
    t.ok(r.nums.includes('-20') && r.nums.includes('-8'), 'numbers: ' + r.nums);
    t.ok(r.foes === 1, 'a bar over the guard');
    await t.step(1.5);
    t.ok(await t.ev(() => document.querySelectorAll('.hudnum').length) === 0, 'numbers fade away');
  } },
  { name: 'counters, the objective arrow with its distance, and the minimap', run: async (t) => {
    await t.ev(() => { greybox.kit.hudCounter('coins', 'Coins', 7); greybox.kit.hudObjective([0, 0, 30], 'Gate'); });
    await t.ev(() => greybox.test.step(2, { render: true }));
    const r = await t.ev(() => ({ c: document.querySelector('#hud .counter').textContent, arrow: document.getElementById('hudarrow').textContent, shown: document.getElementById('hudarrow').style.display, map: !!document.querySelector('#hud canvas') }));
    t.ok(r.c === 'Coins 7' && /Gate · 30 m/.test(r.arrow) && r.shown === 'block' && r.map, JSON.stringify(r));
    await t.ev(() => { greybox.kit.hudCounter('coins', 'Coins', null); greybox.kit.hudObjective(null); greybox.kit.hudMinimap(false); greybox.test.step(1); });
    t.ok(await t.ev(() => !document.querySelector('#hud .counter') && document.getElementById('hudarrow').style.display === 'none' && !document.querySelector('#hud canvas')), 'all can be taken away');
  } }
] };
