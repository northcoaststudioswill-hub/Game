// Weather and day/night: the sky follows the hour, night lights, shop hours, night creatures, rain, storms, fog, snow.
const CFG = { modules: { health: true }, daynight: { hour: 12, dayMinutes: 2 }, weather: { now: 'clear' },
  things: [{ type: 'glow', at: [2, 3, 2] }, { type: 'shop', at: [-5, 0, 0], name: 'Inn', hours: [8, 20], sells: ['potion'] },
    { type: 'enemy', kind: 'biter', at: [10, 0, 10], time: 'night' }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'the day runs: noon is bright, the evening falls to night, lights come on, night creatures come out', run: async (t) => {
    const noon = await t.ev(() => ({ sun: greybox.gb.render.sun.intensity, sky: greybox.gb.render.sky.air.getHexString(), glow: greybox.gb.weather.GLOWS[0].light.intensity, out: !greybox.gb.enemies.ENEMIES[0].off }));
    await t.ev(() => greybox.kit.setHour(22)); await t.step(0.3);
    const night = await t.ev(() => ({ sun: greybox.gb.render.sun.intensity, sky: greybox.gb.render.sky.air.getHexString(), glow: greybox.gb.weather.GLOWS[0].light.intensity, out: !greybox.gb.enemies.ENEMIES[0].off, night: greybox.kit.isNight() }));
    t.ok(noon.sun > 1.4 && night.sun < 0.3 && night.night, 'sun: ' + noon.sun + ' -> ' + night.sun);
    t.ok(noon.glow < 0.1 && night.glow > 1, 'night light: ' + noon.glow + ' -> ' + night.glow);
    t.ok(!noon.out && night.out, 'the night creature comes out at night');
    const h0 = await t.ev(() => greybox.kit.hour()); await t.step(5);
    const h1 = await t.ev(() => greybox.kit.hour());
    t.ok(Math.abs(((h1 - h0 + 24) % 24) - 1) < 0.1, 'a 2-minute day: 5 s is an hour (' + h0 + ' -> ' + h1 + ')');
  } },
  { name: 'a shop keeps its hours', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, sh = greybox.gb.economy.SHOPS[0];
      k.setHour(10); const open = sh.it.prompt(); k.setHour(23); const shut = sh.it.prompt();
      return { open, shut };
    });
    t.ok(/Shop: Inn/.test(r.open) && /closed \(opens 8:00\)/.test(r.shut), JSON.stringify(r));
  } },
  { name: 'rain falls around the camera and dims the day; fog closes in; a storm flashes; snow drifts', run: async (t) => {
    const before = await t.ev(() => ({ sun: greybox.gb.render.sun.intensity, far: greybox.gb.render.sky.fog.far }));
    await t.ev(() => greybox.kit.setWeather('rain', true)); await t.step(0.5);
    const rain = await t.ev(() => ({ on: greybox.gb.weather && greybox.gb.render.scene.children.some((o) => o.isLineSegments && o.visible), sun: greybox.gb.render.sun.intensity, far: greybox.gb.render.sky.fog.far }));
    t.ok(rain.on && rain.sun < before.sun * 0.7 && rain.far < before.far, JSON.stringify([before, rain]));
    await t.ev(() => greybox.kit.setWeather('fog', true)); await t.step(0.2);
    t.ok((await t.ev(() => greybox.gb.render.sky.fog.far)) < 40, 'fog');
    await t.ev(() => { greybox.kit.setWeather('storm', true); greybox.gb.weather.W.thunderT = 0; }); await t.step(0.1);
    t.ok(await t.ev(() => greybox.gb.weather.W.flash > 0), 'lightning');
    await t.ev(() => greybox.kit.setWeather('snow', true)); await t.step(0.3);
    t.ok(await t.ev(() => greybox.gb.render.scene.children.some((o) => o.isPoints && o.visible)), 'snow');
  } }
] };
