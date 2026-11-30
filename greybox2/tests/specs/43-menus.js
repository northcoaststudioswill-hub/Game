// Menus: the title screen holds the world still; pause, save slots, load, settings that stick, credits.
const CFG = { title: 'Menu Test', modules: { menus: true }, menus: { subtitle: 'A test', credits: ['Made by the tests'] },
  things: [{ type: 'checkpoint', at: [0, 0, 4], id: 'cp' }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'the title shows at start and the world waits; New game lets it go', run: async (t) => {
    await t.ev(() => { for (const k of ['auto', 'slot1', 'slot2', 'slot3']) greybox.kit.clearSave(k); });
    const r = await t.ev(() => ({ menu: greybox.kit.menu(), text: document.getElementById('gbmenu').textContent, frozen: greybox.gb.frozen }));
    t.ok(r.menu === 'title' && r.frozen && /Menu Test/.test(r.text) && /New game/.test(r.text) && !/Continue/.test(r.text), JSON.stringify(r));
    const p = await t.ev(() => greybox.kit.hero.state.pos.toArray());
    await t.hold('KeyW', 0.5);
    const q = await t.ev(() => greybox.kit.hero.state.pos.toArray());
    t.ok(Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.01, 'she did not move behind the title');
    await t.ev(() => document.querySelector('#gbmenu [data-a=new]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    t.ok(await t.ev(() => greybox.kit.menu() === null && !greybox.gb.frozen), 'playing');
  } },
  { name: 'Escape pauses; save to a slot; the title then offers Continue', run: async (t) => {
    await t.ev(() => greybox.kit.closeMenu());
    await t.ev(() => greybox.kit.teleport(5, 0, 5)); await t.step(0.2);
    await t.key('Escape'); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.menu()) === 'pause', 'paused');
    const tap = (sel) => t.ev((s) => document.querySelector('#gbmenu ' + s).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), sel);
    await tap('[data-a=save]'); await tap('[data-a="slot:2"]');
    t.ok(await t.ev(() => greybox.kit.hasSave('slot2')), 'saved in slot 2');
    await tap('[data-a=back]'); t.ok(await t.ev(() => greybox.kit.menu()) === 'pause', 'back to pause');
    await tap('[data-a=resume]');
    await t.ev(() => greybox.kit.teleport(-5, 0, -5)); await t.step(0.2);
    await t.ev(() => greybox.kit.openMenu('title'));
    t.ok(/Continue/.test(await t.ev(() => document.getElementById('gbmenu').textContent)), 'Continue shows');
    await tap('[data-a=continue]'); await t.step(0.1);
    const pos = await t.ev(() => greybox.kit.hero.state.pos.toArray());
    t.ok(Math.abs(pos[0] - 5) < 0.3 && Math.abs(pos[2] - 5) < 0.3 && await t.ev(() => greybox.kit.menu()) === null, 'back where she saved: ' + pos.map((v) => v.toFixed(1)));
    await t.ev(() => greybox.kit.clearSave('slot2'));
  } },
  { name: 'settings change and stick; credits list the game file', run: async (t) => {
    await t.ev(() => greybox.kit.openMenu('settings'));
    const tap = (sel) => t.ev((s) => document.querySelector('#gbmenu ' + s).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), sel);
    const look0 = await t.ev(() => greybox.gb.settings.input.values.touchLook);
    await tap('[data-a="volume:-"]'); await tap('[data-a="look:+"]'); await tap('[data-a="look:+"]'); await tap('[data-a="dist:+"]');
    const r = await t.ev(() => ({ s: greybox.kit.menuSettings(), look: greybox.gb.settings.input.values.touchLook, dist: greybox.gb.settings.camera.values.dist, stored: localStorage.getItem('greybox2-menus:Menu Test') }));
    t.ok(r.s.volume === 0.5 && r.s.look === 1.2 && Math.abs(r.look - look0 * 1.2) < 1e-6 && r.dist > 4.6, JSON.stringify(r));
    t.ok(/"look":1.2/.test(r.stored), 'kept on the device');
    await t.ev(() => localStorage.removeItem('greybox2-menus:Menu Test'));
    await t.ev(() => greybox.kit.openMenu('credits'));
    t.ok(/Made by the tests/.test(await t.ev(() => document.getElementById('gbmenu').textContent)), 'credits');
  } }
] };
