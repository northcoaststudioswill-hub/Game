// The quick wheel, barks with no repeats, and the winter touches (aurora, breath).
module.exports = { query: '?', tests: [
  { name: 'the wheel opens, slows time, lists items and emotes, and picks', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; k.give('baton'); greybox.test.seconds(0.3); let added = 0; k.wheelAdd('Call the dog', () => added++, { icon: '🐕' });
      const opened = k.wheel(); const scale = greybox.gb.time.scale, items = k.wheelItems(), shown = !document.querySelector('.gb-wheel').hidden;
      const i = items.indexOf('Call the dog'); k.wheelPick(i); const after = { scale: greybox.gb.time.scale, hidden: document.querySelector('.gb-wheel').hidden };
      k.wheel(); k.wheelPick(items.indexOf('Wave')); greybox.test.seconds(0.2);
      return { opened, scale, items, shown, added, after, act: k.hero.state.act && k.hero.state.act.name }; });
    t.ok(r.opened && r.shown && r.scale < 0.3, 'open and slow: ' + JSON.stringify(r));
    t.ok(r.items.includes('Baton') && r.items.includes('Wave') && r.added === 1, 'items, extras, emotes: ' + JSON.stringify(r.items));
    t.ok(r.after.scale === 1 && r.after.hidden && r.act === 'wave', 'closed and acted: ' + JSON.stringify(r));
  } },
  { name: 'the quote key opens it; a number picks', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    await t.key('Quote'); const a = await t.ev(() => !document.querySelector('.gb-wheel').hidden);
    await t.page.keyboard.press('Digit1'); const b = await t.ev(() => document.querySelector('.gb-wheel').hidden);
    t.ok(a && b, 'key: ' + a + ' ' + b);
  } },
  { name: 'barks: one at a time, never the same line twice in a row', config: { modules: { health: true }, barks: { hurt: ['A', 'B', 'C'], gap: 0, chance: 1 }, missions: [], triggers: [], things: [] }, run: async (t) => {
    const said = await t.ev(() => { const k = greybox.kit, out = []; for (let i = 0; i < 9; i++) { out.push(k.bark('hurt')); greybox.test.seconds(0.1); } return out; });
    let rep = 0; for (let i = 1; i < said.length; i++) if (said[i] === said[i - 1]) rep++;
    const each = ['A', 'B', 'C'].map((x) => said.slice(0, 3).filter((y) => y === x).length);
    t.ok(rep === 0 && each.join() === '1,1,1', 'no repeats until the pool runs out: ' + said.join());
    const r = await t.ev(() => { const k = greybox.kit; greybox.test.seconds(5); const n0 = k.barkSaid().length; k.damage(k.hero, 5, { state: {} }); greybox.test.seconds(0.1); return k.barkSaid().length - n0; });
    t.ok(r === 1, 'a hit barks: ' + r);
  } },
  { name: 'cold places: breath clouds, and northern lights at night', config: { cold: true, daynight: { hour: 23, run: false }, missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; let most = 0; for (let i = 0; i < 8; i++) { greybox.test.seconds(0.5); most = Math.max(most, k.particleCount().soft); } return { cold: k.cold(), parts: most > 0, sky: greybox.gb.winter.mesh.visible }; });
    t.ok(r.cold && r.parts && r.sky, 'winter: ' + JSON.stringify(r));
    const d = await t.ev(() => { greybox.kit.setHour(12); greybox.test.seconds(8); return greybox.gb.winter.mesh.visible; });
    t.ok(!d, 'gone by day');
  } }
] };
