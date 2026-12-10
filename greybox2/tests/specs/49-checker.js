// The game checker: what will go wrong, found before anyone plays.
const BAD = { modules: { health: false, spaceships: true },
  things: [{ type: 'box', at: [0, 0, -10], size: [4, 3, 4] }, { type: 'enemy', kind: 'grunt', at: [0, 0, -10] }, { type: 'dragon', at: [3, 0, 3] },
    { type: 'door', at: [5, 8], lock: 'red' }, { type: 'key', name: 'blue', at: [2, 0.5, 2] }, { type: 'character', design: 'wizard', at: [-3, 0, 3] },
    { type: 'shop', at: [-8, 0, 0], sells: ['potion', 'laser'] }, { type: 'pickup', what: 'coin', at: [1, 0, 6], n: 3 }],
  quests: [{ id: 'a', title: 'Hunt', after: 'nope', goals: [{ defeat: 'brute', n: 2 }, { collect: 'coin', n: 50 }, { reach: [200, 0, 0] }, { craft: 'sword' }, { buy: 'bat' }] }],
  triggers: [{ when: { missionDone: 'ghost' }, do: [{ toast: 'hi' }] }], missions: [] };
module.exports = { query: '?', config: BAD, tests: [
  { name: 'a broken game: every problem is found and said plainly', run: async (t) => {
    const r = await t.ev(() => greybox.kit.checkGame());
    const has = (rx, level) => r.items.some((i) => rx.test(i.text) && (!level || i.level === level));
    t.ok(has(/module called "spaceships"/, 'error') && has(/"dragon" thing/, 'error'), 'unknown module and thing type');
    t.ok(has(/locked with the "red" key/, 'error') && has(/"blue" key opens no door/, 'tip'), 'doors and keys');
    t.ok(has(/design "wizard"/, 'error') && has(/sells "laser"/, 'error'), 'cast and shop');
    t.ok(has(/2 brutes defeated, but the level has 0/, 'error') && has(/health kit is off/, 'warn'), 'defeat goals');
    t.ok(has(/needs 50 coin, but the level has at most/) && has(/outside the level/, 'error') && has(/no recipe/, 'error') && has(/no shop sells it/, 'error') && has(/after "nope"/, 'error'), 'other quest goals');
    t.ok(has(/inside a wall or block/, 'warn') && has(/mission "ghost"/, 'error'), 'placement and triggers');
    t.ok(r.errors >= 9, r.errors + ' problems: ' + r.items.map((i) => i.text).join(' | ').slice(0, 600));
  } },
  { name: 'a sound game passes; the sheet lists findings and taking one goes there', config: { modules: { health: true }, quests: [], triggers: [],
      things: [{ type: 'checkpoint', at: [0, 0, 4] }, { type: 'enemy', kind: 'grunt', at: [6, 0, -6] }, { type: 'key', name: 'red', at: [2, 0.5, 2] }, { type: 'door', at: [5, 8], lock: 'red' }] }, run: async (t) => {
    const r = await t.ev(() => greybox.kit.checkGame());
    t.ok(r.errors === 0 && r.warnings === 0, JSON.stringify(r.items));
  } },
  { name: 'the sheet: tap a finding to go there', run: async (t) => {
    await t.key('F10'); await t.step(0.1);
    t.ok(await t.ev(() => !document.getElementById('checkSheet').hidden && /problem/.test(document.getElementById('checkSheet').textContent)), 'the sheet opens');
    await t.ev(() => { const row = [...document.querySelectorAll('#checkSheet [data-i]')].find((q) => /"dragon"/.test(q.textContent)); row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    await t.step(0.2);
    const p = await t.ev(() => greybox.kit.hero.state.pos.toArray());
    t.ok(Math.hypot(p[0] - 4.5, p[2] - 4.5) < 1, 'went to the dragon: ' + p.map((v) => v.toFixed(1)));
  } }
] };
