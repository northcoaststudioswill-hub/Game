// Quests: goals that count, a tracked quest on screen, rewards, chains, the journal, achievements that outlast saves.
const CFG = { modules: { health: true }, economy: { start: 0 },
  quests: [
    { id: 'pests', title: 'Pest control', text: 'Clear the yard.', goals: [{ defeat: 'grunt', n: 2 }, { collect: 'herb', n: 2 }], reward: { money: 20, unlock: ['shift:wings'] } },
    { id: 'walk', title: 'A walk', after: 'pests', goals: [{ reach: [10, 0, 10], radius: 2 }, { event: 'waved' }] }
  ],
  achievements: [{ id: 'first', title: 'First foe', when: { stat: 'defeated', n: 1 } }, { id: 'hello', title: 'Hello', when: { event: 'waved' } }],
  abilities: { shifts: ['legs'] },
  things: [{ type: 'enemy', kind: 'grunt', at: [0, 0, -14] }, { type: 'enemy', kind: 'grunt', at: [4, 0, -14] }, { type: 'pickup', what: 'herb', at: [-4, 0, 0], n: 2 }],
  missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'the first quest starts by itself and shows its goals on screen', run: async (t) => {
    await t.ev(() => greybox.kit.resetProgress()); await t.step(0.2);
    const r = await t.ev(() => ({ q: greybox.kit.quests(), track: document.getElementById('questtrack').textContent, shown: !document.getElementById('questtrack').hidden }));
    t.ok(r.q[0].state === 'active' && r.q[1].state === 'hidden', JSON.stringify(r.q.map((q) => q.state)));
    t.ok(r.shown && /Pest control/.test(r.track) && /0\/2/.test(r.track), r.track);
  } },
  { name: 'defeats and pickups count; done pays out, unlocks wings, starts the next; an achievement pops', run: async (t) => {
    await t.ev(() => greybox.kit.resetProgress()); await t.step(0.2);
    await t.ev(() => greybox.kit.kill(greybox.kit.enemies()[0].c)); await t.step(0.2);
    const a = await t.ev(() => ({ q: greybox.kit.quests()[0].goals[0].have, ach: greybox.kit.achievements() }));
    t.ok(a.q === 1 && a.ach.find((x) => x.id === 'first').got, JSON.stringify(a));
    await t.ev(() => greybox.kit.kill(greybox.kit.enemies()[1].c)); await t.ev(() => greybox.kit.teleport(-4, 0, 0)); await t.step(0.6);
    const b = await t.ev(() => ({ q: greybox.kit.quests().map((q) => q.state), m: greybox.kit.money(), ab: greybox.kit.abilities() }));
    t.ok(b.q[0] === 'done' && b.q[1] === 'active', JSON.stringify(b.q));
    t.ok(b.m >= 20 && b.ab.includes('shift:wings'), JSON.stringify(b));
  } },
  { name: 'a place to reach gets the arrow; an event goal; the journal lists it all', run: async (t) => {
    await t.ev(() => { greybox.kit.resetProgress(); greybox.kit.completeQuest('pests'); }); await t.step(0.2);
    t.ok(await t.ev(() => getComputedStyle(document.getElementById('hudarrow')).display) === 'block', 'the arrow shows');
    await t.ev(() => greybox.kit.teleport(10, 0, 10)); await t.step(0.3);
    await t.ev(() => greybox.gb.emit('waved')); await t.step(0.1);
    const r = await t.ev(() => ({ q: greybox.kit.quests()[1].state, ach: greybox.kit.achievements().filter((a) => a.got).length, track: document.getElementById('questtrack').hidden }));
    t.ok(r.q === 'done' && r.ach === 1 && r.track, JSON.stringify(r));
    await t.key('KeyJ'); await t.step(0.1);
    const j = await t.ev(() => ({ open: !document.getElementById('journal').hidden, text: document.getElementById('journal').textContent }));
    t.ok(j.open && /Pest control/.test(j.text) && /Achievements 1\/2/.test(j.text) && /quests 2/.test(j.text), j.text.slice(0, 300));
  } },
  { name: 'quests ride in the save; achievements and forever-unlocks outlast it', run: async (t) => {
    await t.ev(() => { greybox.kit.resetProgress(); greybox.kit.save('q'); greybox.kit.completeQuest('pests'); greybox.kit.achieve('hello'); greybox.kit.unlockForever('form', 'eagle'); });
    await t.ev(() => greybox.kit.load('q')); await t.step(0.1);
    const r = await t.ev(() => ({ q: greybox.kit.quests()[0].state, ach: greybox.kit.achievements().find((a) => a.id === 'hello').got, f: greybox.kit.forever() }));
    t.ok(r.q === 'active' && r.ach && r.f.includes('form:eagle'), JSON.stringify(r));
    await t.ev(() => { greybox.kit.clearSave('q'); greybox.kit.resetProgress(); });
  } }
] };
