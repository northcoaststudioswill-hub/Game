// The side panel: the followed quest on the left, a feed of notifications, and the buttons to press right now.
const CFG = { modules: { sidepanel: true }, economy: { currency: 'Gold' },
  quests: [{ id: 'q', title: 'Clean up', goals: [{ collect: 'coin', n: 10 }, { flag: 'done' }] }],
  things: [{ type: 'pickup', what: 'coin', at: [0, 0, 3], n: 4 }, { type: 'pickup', what: 'coin', at: [0, 0, 5], n: 3 },
    { type: 'shop', at: [-6, 0, 0], yaw: 1.5708, name: 'Market' }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'the followed quest sits on the left with its goals and counts; the old corner tracker is hidden', run: async (t) => {
    await t.step(0.3);
    const r = await t.ev(() => ({ side: document.querySelector('#side .sq').textContent, shown: !document.querySelector('#side .sq').hidden,
      old: getComputedStyle(document.getElementById('questtrack')).display }));
    t.ok(r.shown && /Clean up/.test(r.side) && /0\/10/.test(r.side) && r.old === 'none', JSON.stringify(r));
  } },
  { name: 'coins add up into one line; toasts go to the feed instead of the middle', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0, 3)); await t.step(0.3);
    await t.ev(() => greybox.kit.teleport(0, 0, 5)); await t.step(0.3);
    const r = await t.ev(() => ({ feed: greybox.kit.sideFeed(), toast: getComputedStyle(document.getElementById('toast')).display, card: document.querySelector('#side .sq').textContent }));
    t.ok(r.feed.includes('+7 Gold') && r.feed.filter((f) => /Gold/.test(f)).length === 1, 'one coin line: ' + JSON.stringify(r.feed));
    t.ok(/7\/10/.test(r.card), 'the quest counted: ' + r.card);
    await t.ev(() => greybox.kit.toast('Checkpoint'));
    t.ok((await t.ev(() => greybox.kit.sideFeed()))[0] === 'Checkpoint' && r.toast === 'none', 'toast in the feed, not the middle');
  } },
  { name: 'buttons show for the device in use; what you can use comes first', run: async (t) => {
    const keys = await t.ev(() => { greybox.gb.input.setDevice('kbm'); greybox.test.step(2); return document.querySelector('#side .sb').innerHTML; });
    t.ok(/<kbd>Space<\/kbd><span>jump/.test(keys) && /Shift/.test(keys), 'keyboard caps: ' + keys.slice(0, 200));
    const pad = await t.ev(() => { greybox.gb.input.setDevice('pad'); greybox.test.step(2); return document.querySelector('#side .sb').innerHTML; });
    t.ok(/class="pad pA">A</.test(pad), 'controller A in green: ' + pad.slice(0, 200));
    await t.ev(() => { greybox.gb.input.setDevice('kbm'); greybox.kit.teleport(-4.6, 0, 0); greybox.kit.hero.state.yaw = -Math.PI / 2; }); await t.step(0.4);
    const use = await t.ev(() => document.querySelector('#side .sb .b.use') && document.querySelector('#side .sb .b.use').textContent);
    t.ok(/E\s*Shop: Market/.test(use || ''), 'interact first: ' + use);
  } },
  { name: 'a game sets its own buttons, labels and notes; the panel can be switched off', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.sideButtons(['roll']); k.sideLabel('roll', 'dodge'); k.notify('Boss incoming', { kind: 'warn' }); greybox.test.step(2);
      const html = document.querySelector('#side .sb').textContent, feed = k.sideFeed()[0];
      k.sidePanel(false); greybox.test.step(1);
      return { html, feed, hidden: document.getElementById('side').hidden, toastBack: getComputedStyle(document.getElementById('toast')).display !== 'none' || document.getElementById('toast').hidden };
    });
    t.ok(/dodge/.test(r.html) && !/jump/.test(r.html) && r.feed === 'Boss incoming' && r.hidden, JSON.stringify(r));
  } },
  { name: 'its look: sliders, colours and choices change it at once, stay on the device, and copy into the game file', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.sideStyleSheet(true);
      const size = document.querySelector('#sideStyle input[data-k=size]'); size.value = '16'; size.dispatchEvent(new Event('input', { bubbles: true }));
      const acc = document.querySelector('#sideStyle input[data-k=accent]'); acc.value = '#5ad1ff'; acc.dispatchEvent(new Event('input', { bubbles: true }));
      const op = document.querySelector('#sideStyle input[data-k=opacity]'); op.value = '0.3'; op.dispatchEvent(new Event('input', { bubbles: true }));
      const f = document.querySelector('#sideStyle select[data-k=font]'); f.value = 'mono'; f.dispatchEvent(new Event('change', { bubbles: true }));
      k.sideStyle({ feedMax: 2, width: 9999 });
      k.notify('a'); k.notify('b'); k.notify('c');
      const side = document.getElementById('side'), cs0 = getComputedStyle(side), cs = { fontSize: cs0.fontSize, fontFamily: cs0.fontFamily, width: cs0.width };
      const stored = JSON.parse(localStorage.getItem('greybox2-sidestyle:' + (greybox.gb.game.title || 'greybox')));
      document.querySelector('#sideStyle [data-a=copy]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      const file = greybox.gb.config.sidepanel.style;
      document.querySelector('#sideStyle [data-a=reset]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      return { font: cs.fontSize, family: cs.fontFamily, width: cs.width, feed: k.sideFeed().length, stored, file, after: k.sideStyle().size };
    });
    t.ok(parseFloat(r.font) >= 14 && /mono/i.test(r.family) && parseFloat(r.width) >= 316, 'live: ' + JSON.stringify([r.font, r.family, r.width]));
    t.ok(r.feed === 2 && r.stored.accent === '#5ad1ff' && r.stored.opacity === 0.3, 'kept: ' + JSON.stringify(r.stored));
    t.ok(r.file.size === 16 && r.file.font === 'mono' && r.after === 12.5, 'copied into the game file, then reset: ' + JSON.stringify(r.file));
    await t.ev(() => { localStorage.removeItem('greybox2-sidestyle:' + (greybox.gb.game.title || 'greybox')); });
  } }
] };
