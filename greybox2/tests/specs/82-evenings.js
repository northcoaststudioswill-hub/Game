// Evenings: lit windows, lamps and fires at night; villagers walk home and come back out; stalls close.
const things = [{ type: 'house', area: [4, 8, 10, 13], face: 's', seed: 3 }, { type: 'house', area: [-10, 8, -4, 13], face: 's', seed: 5 },
  { type: 'walkers', route: [[-8, 3], [8, 3]], count: 4, opts: { talk: true } }, { type: 'lamp', at: [0, 5] }, { type: 'lamp', at: [12, 2] },
  { type: 'decor', kind: 'campfire', at: [-14, 0] }, { type: 'decor', kind: 'stall', at: [0, -4] }];
module.exports = { query: '?', tests: [
  { name: 'at night the windows, lamps and fires light, villagers go home, stalls close; in the morning all comes back', config: { missions: [], triggers: [], things, daynight: { hour: 12, run: false }, evenings: {} }, run: async (t) => {
    await t.step(0.5);
    const day = await t.ev(() => ({ e: greybox.kit.evening(), win: greybox.kit.houseLights(), doors: greybox.kit.houseDoors() }));
    await t.ev(() => greybox.kit.setHour(23));
    await t.step(25);
    const night = await t.ev(() => { const k = greybox.kit, V = greybox.gb.villagers.V, shop = greybox.gb.economy.SHOPS.find((q) => q.spec.bare);
      return { e: k.evening(), win: k.houseLights(), away: V.filter((v) => v.p.away).map((v) => v.role), out: V.filter((v) => !v.p.away).map((v) => v.role), shut: /closed/.test(shop.it.prompt()), out2: k.pedestrians().length }; });
    await t.ev(() => greybox.kit.setHour(8));
    await t.step(1);
    const morn = await t.ev(() => ({ e: greybox.kit.evening(), win: greybox.kit.houseLights(), out: greybox.kit.pedestrians().length, walking: greybox.gb.villagers.V.filter((v) => v.p.state === 'walk').length }));
    t.ok(!day.e.lit && !day.win && day.doors.length === 2 && day.e.lamps === 2, 'day: ' + JSON.stringify(day));
    t.ok(night.e.lit && night.win && night.e.bulbs && night.e.lights >= 2 && night.shut, 'lights at night: ' + JSON.stringify(night));
    t.ok(night.away.length === 3 && night.out.join() === 'Lamplighter' && night.out2 === 1, 'home at night: ' + JSON.stringify(night));
    t.ok(!morn.e.lit && !morn.win && morn.out === 4, 'morning: ' + JSON.stringify(morn));
  } }
] };
