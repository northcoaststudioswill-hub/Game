// Play data (heatmaps and balance) and the report-a-problem button.
const CFG = { modules: { health: true }, economy: { start: 0 },
  things: [{ type: 'pickup', what: 'coin', at: [0, 0, 4], n: 5 }, { type: 'shop', at: [-6, 0, 0], sells: ['potion'] }, { type: 'box', at: [0, 0, -3], size: [6, 2, 1] }],
  quests: [{ id: 'q', title: 'Coins', goals: [{ collect: 'coin', n: 5 }] }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'play is recorded: the trail, a death, getting stuck, quest time, money; the heatmap draws it', run: async (t) => {
    await t.ev(() => greybox.kit.clearPlayData());
    await t.ev(() => greybox.kit.teleport(0, 0, 4)); await t.step(1);
    await t.ev(() => greybox.kit.kill()); await t.step(3.5);   // down, then back at the start
    await t.ev(() => { greybox.kit.teleport(0, 0, -1.5); greybox.kit.hero.brain = (c) => { c.intent.world = true; c.intent.wx = 0; c.intent.wz = -1; }; });
    await t.step(5);
    const r = await t.ev(() => { const d = greybox.kit.playData(); return { s: d.summary, b: d.balance, trail: d.sessions[d.sessions.length - 1].trail.length, img: greybox.kit.heatmap(200).length }; });
    t.ok(r.trail > 6 && r.s.deaths === 1 && r.s.stuck >= 1, 'trail, death, stuck: ' + JSON.stringify(r.s));
    t.ok(r.s.quests.q && r.s.quests.q.done === 1 && r.s.earned === 5, 'quest and money: ' + JSON.stringify([r.s.quests, r.s.earned]));
    t.ok(/Too poor|Tight|Balanced|Generous/.test(r.b.verdict) && r.b.coins === 5 && r.img > 1000, 'balance and picture: ' + r.b.verdict);
  } },
  { name: 'the Play data sheet shows the map and the numbers', run: async (t) => {
    await t.ev(() => { greybox.kit.clearPlayData(); greybox.kit.teleport(3, 0, 3); }); await t.step(1);
    await t.ev(() => greybox.gb.input.one._queue.add('playData')); await t.step(0.1);
    const r = await t.ev(() => ({ open: !document.getElementById('playSheet').hidden, canvas: !!document.querySelector('#playSheet canvas'), text: document.getElementById('playSheet').textContent }));
    t.ok(r.open && r.canvas && /Deaths/.test(r.text) && /Economy/.test(r.text), r.text.slice(0, 200));
  } },
  { name: 'a report has the picture, the note, where the hero is and the last seconds of play', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0, 4)); await t.step(2);
    await t.ev(() => greybox.kit.toast('Something odd'));
    const R = await t.ev(() => greybox.kit.report('I fell through the floor'));
    t.ok(R.format === 'greybox-report' && R.note === 'I fell through the floor' && /^data:image/.test(R.picture), 'picture and note');
    t.ok(R.hero.pos.length === 3 && R.last20s.trail.length > 4 && R.last20s.events.some((e) => e.k === 'picked') && R.last20s.events.some((e) => e.k === 'toast'), 'where and what happened');
    t.ok(R.quests[0].state === 'done' && R.money === 5 && R.device.input, 'quests, money, device');
    t.ok(await t.ev(() => greybox.kit.reports().length >= 1 && greybox.kit.reports().slice(-1)[0].picture === '(in the file)'), 'kept on the device without the picture');
  } },
  { name: 'the report sheet freezes the moment and lets you write a note', run: async (t) => {
    await t.ev(() => greybox.kit.openReport()); await t.step(0.1);
    const r = await t.ev(() => ({ open: !document.getElementById('reportSheet').hidden, img: !!document.querySelector('#reportSheet img'), frozen: greybox.gb.frozen, note: !!document.getElementById('repNote') }));
    t.ok(r.open && r.img && r.frozen && r.note, JSON.stringify(r));
    await t.ev(() => document.querySelector('#reportSheet header button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    t.ok(!(await t.ev(() => greybox.gb.frozen)), 'closing it lets the world go again');
  } }
] };
