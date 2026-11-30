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
  } }
] };
