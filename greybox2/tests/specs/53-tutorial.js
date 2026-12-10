// Tutorial: tips when they matter, gone when done, once per device; guided steps with the arrow.
const CFG = { tutorial: { tips: [{ id: 'hello', text: 'Welcome to the yard', when: { start: true }, seconds: 2 }] },
  things: [{ type: 'pickup', what: 'coin', at: [0, 0, 6] }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'tips come one at a time, with the right button, and go when the player does it', run: async (t) => {
    await t.ev(() => { greybox.kit.resetTips(); greybox.gb.input.setDevice('kbm'); }); await t.step(1);
    t.ok((await t.ev(() => greybox.kit.tipShowing()))?.id === 'hello', 'the game\'s own start tip first');
    await t.step(3);
    const m = await t.ev(() => ({ tip: greybox.kit.tipShowing(), html: document.getElementById('tip').innerHTML }));
    t.ok(m.tip && m.tip.id === 'move' && /WASD/.test(m.html), 'move tip with WASD: ' + JSON.stringify(m.tip));
    await t.hold('KeyW', 1.5); await t.step(0.3);
    const j = await t.ev(() => ({ tip: greybox.kit.tipShowing(), html: document.getElementById('tip').innerHTML }));
    t.ok(j.tip && j.tip.id === 'jump' && /Space/.test(j.html), 'moving cleared it; jump next: ' + JSON.stringify(j.tip));
    await t.key('Space'); await t.step(0.8);
    t.ok((await t.ev(() => greybox.kit.tipShowing() ? greybox.kit.tipShowing().id : null)) !== 'jump', 'jumping cleared it');
  } },
  { name: 'a tip seen once stays seen; on a controller the A button is drawn', run: async (t) => {
    const r = await t.ev(() => { greybox.gb.input.setDevice('pad'); greybox.test.step(400); return { tip: greybox.kit.tipShowing(), html: document.getElementById('tip').innerHTML }; });
    t.ok(!r.tip || r.tip.id !== 'hello', 'hello not again');
    await t.ev(() => greybox.kit.tip('Press to jump', 'jump', 3)); await t.step(0.1);
    t.ok(/class="pad pA">A</.test(await t.ev(() => document.getElementById('tip').innerHTML)), 'A in green');
  } },
  { name: 'guided steps: walk to the marker with the arrow, then jump, then done', config: { tutorial: { tips: false, steps: [{ text: 'Walk to the marker', until: { reach: [0, 0, 6], radius: 2 } }, { text: 'Jump', until: 'jump' }] } }, run: async (t) => {
    await t.step(0.5);
    const a = await t.ev(() => ({ s: greybox.kit.tutorialStep(), arrow: getComputedStyle(document.getElementById('hudarrow')).display }));
    t.ok(a.s.i === 0 && a.arrow === 'block', JSON.stringify(a));
    await t.ev(() => greybox.kit.teleport(0, 0, 5.5)); await t.step(0.8);
    t.ok((await t.ev(() => greybox.kit.tutorialStep())).i === 1, 'step two');
    await t.key('Space'); await t.step(0.8);
    t.ok(await t.ev(() => greybox.kit.tutorialStep() === null), 'done');
  } }
] };
