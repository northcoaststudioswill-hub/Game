// Flow: winning when the quests are done, lives and game over, a timer, portals to places and levels and back.
const Q = [{ id: 'get', title: 'Get the coin', goals: [{ collect: 'coin', n: 1 }] }];
const base = (extra) => Object.assign({ modules: { flow: true, health: true }, missions: [], triggers: [], things: [] }, extra || {});
const shown = () => getComputedStyle(document.getElementById('gbFlow')).display === 'flex';
module.exports = { query: '?', tests: [
  { name: 'finishing every quest shows the win card with the time and stats', config: base({ quests: Q, things: [{ type: 'pickup', what: 'coin', at: [0, 0.5, 2] }] }), run: async (t) => {
    await t.step(0.5);
    t.ok(!(await t.ev(shown)), 'no card yet');
    await t.ev(() => greybox.kit.teleport(0, 0.2, 2)); await t.step(0.5);
    await t.ev(() => new Promise((r) => setTimeout(r, 1400)));
    const r = await t.ev(() => ({ on: getComputedStyle(document.getElementById('gbFlow')).display, text: document.getElementById('gbFlow').textContent, f: greybox.kit.flow(), frozen: greybox.gb.frozen }));
    t.ok(r.on === 'flex' && r.f.won && r.frozen && /You did it/.test(r.text) && /Quests1 of 1/.test(r.text), JSON.stringify(r));
    await t.ev(() => Array.from(document.querySelectorAll('#gbFlow button')).find((b) => /Keep/.test(b.textContent)).click());
    t.ok(await t.ev(() => !greybox.gb.frozen && getComputedStyle(document.getElementById('gbFlow')).display === 'none'), 'keep exploring closes it');
  } },
  { name: 'out of lives: game over; try again brings her back with full lives', config: base({ flow: { lives: 2 } }), run: async (t) => {
    await t.step(0.2);
    for (let i = 0; i < 2; i++) { await t.ev(() => greybox.kit.kill()); await t.step(3.5); }
    await t.ev(() => new Promise((r) => setTimeout(r, 1100)));
    const r = await t.ev(() => ({ f: greybox.kit.flow(), text: document.getElementById('gbFlow').textContent }));
    t.ok(r.f.lost && r.f.lives === 0 && /Game over/.test(r.text), JSON.stringify(r.f));
    await t.ev(() => document.querySelector('#gbFlow button.main').click()); await t.step(0.5);
    const a = await t.ev(() => ({ f: greybox.kit.flow(), hp: greybox.kit.health() }));
    t.ok(!a.f.lost && a.f.lives === 2 && !a.hp.dead, JSON.stringify(a));
  } },
  { name: 'a timer counts down and loses at zero, or wins when surviving is the goal', config: base({ flow: { timer: 3, survive: true } }), run: async (t) => {
    await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.flow().timeLeft <= 2 && greybox.kit.flow().timeLeft >= 1 && !greybox.kit.flow().won), 'counting');
    await t.step(2);
    t.ok(await t.ev(() => greybox.kit.flow().won), 'survived');
  } },
  { name: 'a portal takes her to a place; a level portal swaps the things and the way back restores the world', config: base({
    things: [{ type: 'portal', at: [0, 0, 4], to: [20, 0, 20], label: 'Over there' }, { type: 'portal', at: [-6, 0, 4], to: 'cave' }, { type: 'box', at: [10, 0, 10], size: [2, 2, 2] }],
    levels: [{ id: 'cave', title: 'The cave', spawn: [0, 0.2, 0], things: [{ type: 'box', at: [5, 0, 5], size: [1, 3, 1], color: '#ff0000' }, { type: 'portal', at: [0, 0, -6], to: 'world' }] }] }), run: async (t) => {
    await t.ev(() => greybox.kit.teleport(0, 0.2, 4)); await t.step(0.3);
    await t.ev(() => new Promise((r) => setTimeout(r, 700))); await t.step(0.2);
    const p = await t.ev(() => greybox.kit.hero.state.pos);
    t.ok(Math.hypot(p.x - 20, p.z - 20) < 1, 'went to the place: ' + p.x.toFixed(1) + ',' + p.z.toFixed(1));
    await t.ev(() => greybox.kit.teleport(-6, 0.2, 4)); await t.step(0.3);
    await t.ev(() => new Promise((r) => setTimeout(r, 700))); await t.step(0.2);
    const c = await t.ev(() => ({ lvl: greybox.kit.flow().level, types: greybox.gb.placed().map((q) => q.spec.type), file: greybox.gb.game.things.length }));
    t.ok(c.lvl === 'cave' && c.types.filter((x) => x === 'box').length === 1 && c.file === 3, 'in the cave: ' + JSON.stringify(c));
    await t.ev(() => greybox.kit.teleport(0, 0.2, -6)); await t.step(0.3);
    await t.ev(() => new Promise((r) => setTimeout(r, 700))); await t.step(0.2);
    const w = await t.ev(() => ({ lvl: greybox.kit.flow().level, n: greybox.gb.placed().length, pos: greybox.kit.hero.state.pos }));
    t.ok(w.lvl === 'world' && w.n === 3 && Math.hypot(w.pos.x + 6, w.pos.z - 6.2) < 1.5, 'back beside the portal: ' + JSON.stringify(w));
  } }
] };
