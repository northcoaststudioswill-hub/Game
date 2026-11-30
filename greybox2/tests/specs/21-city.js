// The city content pack: v22's city east of the yard, with traffic lights, traffic and pedestrians.
module.exports = { query: '?', config: { modules: { city: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'the city is built east of the yard, and the room grows to hold it', run: async (t) => {
    const r = await t.ev(() => ({ pieces: greybox.kit.cityPieces().length, room: greybox.kit.room(), names: greybox.kit.cityPieces().map((g) => g.name) }));
    t.ok(r.pieces > 80 && r.room.x1 === 140, 'pieces ' + r.pieces + ', room to ' + r.room.x1);
    t.ok(r.names.includes('building:Office tower') && r.names.includes('crane:Tower crane'), 'named pieces');
    await t.ev(() => greybox.kit.teleport(65, 0.2, 16)); await t.step(1);
    t.ok(await t.ev(() => greybox.kit.district()) === 'Downtown', 'Downtown');
    t.near(await t.ev(() => greybox.kit.hero.state.pos.y), 0.15, 0.03, 'standing on the pavement');
  } },
  { name: 'the lights cycle and the traffic drives', run: async (t) => {
    const a = await t.ev(() => ({ l: greybox.kit.trafficLights(), cars: greybox.kit.cars().map((c) => c.pos.toArray()) }));
    await t.step(12);
    const b = await t.ev(() => ({ l: greybox.kit.trafficLights(), cars: greybox.kit.cars().map((c) => c.pos.toArray()) }));
    const moved = a.cars.filter((p, i) => Math.hypot(p[0] - b.cars[i][0], p[2] - b.cars[i][2]) > 5).length;
    t.ok(a.l.northSouth === 'green' && b.l.crossStreet === 'green', 'lights: ' + JSON.stringify([a.l, b.l]));
    t.ok(a.cars.length === 11 && moved >= 5, moved + ' of ' + a.cars.length + ' vehicles drove');
  } },
  { name: 'people walk the blocks, get knocked flat and get up again', run: async (t) => {
    const a = await t.ev(() => greybox.kit.pedestrians().map((p) => p.pos.toArray()));
    await t.step(3);
    const b = await t.ev(() => greybox.kit.pedestrians().map((p) => [p.pos.toArray(), p.state]));
    const walked = a.filter((p, i) => Math.hypot(p[0] - b[i][0][0], p[2] - b[i][0][2]) > 1).length;
    t.ok(a.length === 20 && walked >= 12, walked + ' of ' + a.length + ' walked');
    t.ok(b.every((q) => q[0][1] < 1), 'everyone walks at street level: ' + Math.max(...b.map((q) => q[0][1])).toFixed(2));
    await t.ev(() => greybox.kit.knockPedestrian(greybox.kit.pedestrians()[0], 3, 3, 0));
    await t.step(1);
    t.ok(await t.ev(() => greybox.kit.pedestrians()[0].state) === 'down', 'knocked flat');
    await t.step(3.5);
    t.ok(await t.ev(() => greybox.kit.pedestrians()[0].state) === 'walk', 'up and walking again');
  } },
  { name: 'step out in front of a fast car and it hits her', run: async (t) => {
    await t.ev(() => greybox.kit.set('city', 'reaction', 1.5));   // a sleepy driver
    let hit = false;
    for (let i = 0; i < 20 && !hit; i++) {
      await t.ev(() => {   // just ahead of the fastest car on a north-south street
        const c = greybox.gb.city.CARS.filter((q) => !q.off && q.lane.axis === 'z' && q.kind === 'car').sort((a, b) => b.v - a.v)[0];
        const front = c.s + c.lane.dir * (c.L / 2 + 1.2);
        greybox.kit.teleport(c.lane.c, 0, front);
      });
      for (let k = 0; k < 10 && !hit; k++) { await t.step(0.1); hit = await t.ev(() => greybox.kit.hero.rd.on); }
    }
    t.ok(hit, 'knocked into a ragdoll by the car');
  } },
  { name: 'roots snare a pedestrian, who runs when they let go', run: async (t) => {
    await t.ev(() => { const p = greybox.kit.pedestrians()[5]; greybox.gb.camera.cam.yaw = 0; greybox.kit.teleport(p.pos.x, p.pos.y, p.pos.z + 3); });
    await t.ev(() => greybox.kit.power()); await t.step(0.2);
    const s = await t.ev(() => greybox.kit.pedestrians().filter((p) => p.state === 'snared').length);
    t.ok(s === 1, 'one snared');
    await t.step(4.2);
    t.ok(await t.ev(() => greybox.kit.pedestrians().filter((p) => p.state === 'snared').length) === 0, 'free again');
  } },
  { name: 'a beast sends people running', run: async (t) => {
    const p = await t.ev(() => { const p = greybox.kit.pedestrians()[3]; return p.pos.toArray(); });
    await t.ev((p) => greybox.kit.place({ type: 'character', design: { species: 'spider' }, at: [p[0] + 2, 0.15, p[2]], brain: 'idle' }), p);
    await t.step(0.5);
    t.ok(await t.ev(() => greybox.kit.pedestrians()[3].state) === 'flee', 'fleeing the spider');
  } }
] };
