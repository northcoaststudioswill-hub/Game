// Accessibility: text size, colour assistance, captions, easy mode, tap to hold, re-mapped buttons, less motion.
module.exports = { query: '?', config: { modules: { health: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'text size, colours and less motion change the page at once and are kept on the device', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.resetAccess(); const w0 = document.getElementById('info').getBoundingClientRect().width;
      k.setAccess('textScale', 1.5); k.setAccess('colors', 'deutan'); k.setAccess('lessMotion', true);
      greybox.gb.camera.cam.shake = 0.5; greybox.test.step(2);
      const zoom = [...document.querySelectorAll('style')].some((q) => /#hud, #side.*zoom: 1.5/.test(q.textContent)) ? 1.5 : 1, filt = getComputedStyle(document.getElementById('view')).filter;
      const stored = JSON.parse(localStorage.getItem('greybox2-access'));
      return { zoom, filt, shake: greybox.gb.camera.cam.shake, stored };
    });
    t.ok(r.zoom > 1.3 && /gbcb-deutan/.test(r.filt) && r.shake === 0, JSON.stringify(r));
    t.ok(r.stored.textScale === 1.5 && r.stored.colors === 'deutan', 'kept');
    await t.ev(() => greybox.kit.resetAccess());
  } },
  { name: 'captions write sounds on screen with their direction', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.resetAccess(); k.setAccess('captions', true);
      const h = k.hero.state.pos; greybox.gb.camera.cam.yaw = Math.PI; greybox.test.step(2);
      greybox.gb.emit('sound', 'bonk', 1, { x: h.x - 6, y: h.y, z: h.z });   // what sfx() reports
      greybox.gb.emit('sound', 'bonk', 1, { x: h.x - 6, y: h.y, z: h.z });
      greybox.gb.emit('sound', 'footstep', 1, null);
      const caps = [...document.querySelectorAll('#captions div')].map((d) => d.textContent);
      k.resetAccess(); return caps;
    });
    t.ok(r.length === 1 && /\[thud ×2\] [←→]/.test(r[0]), JSON.stringify(r));
  } },
  { name: 'easy mode halves harm; tap to hold keeps sprinting after one tap', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.resetAccess(); k.setAccess('easy', true); k.damage(null, 20); const hp = k.health().hp; k.setAccess('easy', false);
      k.setAccess('tapToHold', true); greybox.gb.input.one._queue.add('sprint'); greybox.test.step(1); const held1 = greybox.gb.input.one.held('sprint');
      greybox.test.step(30); const held2 = greybox.gb.input.one.held('sprint');
      greybox.gb.input.one._queue.add('sprint'); greybox.test.step(1); const held3 = greybox.gb.input.one.held('sprint');
      k.resetAccess(); return { hp, held1, held2, held3 };
    });
    t.ok(r.hp === 90 && r.held1 && r.held2 && !r.held3, JSON.stringify(r));
  } },
  { name: 'a button is re-mapped: tap Change, press the new key, and it works', run: async (t) => {
    await t.ev(() => { greybox.kit.resetAccess(); greybox.kit.accessSheet(true); const b = document.querySelector('#accessSheet [data-a=key][data-n=jump]'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    t.ok(/Press the new key/.test(await t.ev(() => document.getElementById('accessSheet').textContent)), 'waiting for a key');
    await t.key('KeyK'); await t.step(0.1);
    const r = await t.ev(() => ({ b: greybox.gb.input.bindings().find((q) => q.name === 'jump').keys, label: document.querySelector('#accessSheet [data-a=key][data-n=jump]').textContent, stored: JSON.parse(localStorage.getItem('greybox2-access')).remap }));
    t.ok(r.b[0] === 'KeyK' && r.label === 'K' && r.stored.jump.keys[0] === 'KeyK', JSON.stringify(r));
    await t.ev(() => document.querySelector('#accessSheet header button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    const y0 = await t.ev(() => greybox.kit.hero.state.pos.y);
    await t.key('KeyK'); await t.step(0.25);
    t.ok((await t.ev(() => greybox.kit.hero.state.pos.y)) > y0 + 0.3, 'K jumps now');
    await t.ev(() => greybox.kit.resetAccess());
  } }
] };
