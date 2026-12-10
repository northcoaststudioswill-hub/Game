// Climbing cliffs on the land: walk into a rock face to grab it, climb up it, pull over the top; let go with crouch.
const cfg = { modules: {}, things: [], missions: [], triggers: [] };
// a cliff (rise `k` per metre) between z 0 and z 0 + 10 / k, flat on top at 10 m
const land = (k) => `(() => { const n = 80, h = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const z = -40 + j; h[j * (n + 1) + i] = Math.max(0, Math.min(10, z * ${k})); }
  greybox.gb.level.setTerrain({ x0: -40, z0: -40, cell: 1, nx: n, nz: n, h }); })()`;
const state = () => greybox.kit.hero && (() => { const P = greybox.kit.hero.state; return { climb: !!(P.climb && P.climb.terrain), y: +P.pos.y.toFixed(2), z: +P.pos.z.toFixed(2), grounded: P.grounded, mantle: !!P.mantle }; })();
module.exports = { query: '?', config: cfg, tests: [
  { name: 'walk into a cliff: she grabs it, climbs it and pulls herself over the top', run: async (t) => {
    await t.ev(new Function(land(2))); await t.step(0.2);
    await t.ev(() => { greybox.kit.teleport(0, 0, -1.5); greybox.kit.hero.state.yaw = 0; greybox.gb.camera.cam.yaw = Math.PI; }); await t.step(0.3);
    await t.hold('KeyW', 1.4);
    const a = await t.ev(state);
    t.ok(a.climb, 'on the rock: ' + JSON.stringify(a));
    await t.hold('KeyW', 3);
    const b = await t.ev(state);
    t.ok(b.climb && b.y > 3, 'climbing up: ' + JSON.stringify(b));
    await t.hold('KeyW', 7); await t.step(0.8);
    const c = await t.ev(state);
    t.ok(!c.climb && c.y > 9.5 && c.z > 5, 'over the top: ' + JSON.stringify(c));
  } },
  { name: 'crouch lets go; jump kicks off the rock', run: async (t) => {
    await t.ev(new Function(land(2))); await t.step(0.2);
    await t.ev(() => { greybox.kit.teleport(0, 0, -1.5); greybox.kit.hero.state.yaw = 0; greybox.gb.camera.cam.yaw = Math.PI; }); await t.step(0.3);
    await t.hold('KeyW', 2.5);
    t.ok((await t.ev(state)).climb, 'climbing');
    await t.key('KeyC'); await t.step(1.5);
    const a = await t.ev(state);
    t.ok(!a.climb && a.y < 0.5, 'let go and dropped: ' + JSON.stringify(a));
    await t.hold('KeyW', 2.5);
    await t.key('Space'); await t.step(0.15);
    const b = await t.ev(() => { const P = greybox.kit.hero.state; return { climb: !!P.climb, vz: P.vel.z }; });
    t.ok(!b.climb && b.vz < -2, 'kicked off backwards: ' + JSON.stringify(b));
  } },
  { name: 'a gentle hill is walked up, not climbed', run: async (t) => {
    await t.ev(new Function(land(0.5))); await t.step(0.2);
    await t.ev(() => { greybox.kit.teleport(0, 0, -1.5); greybox.kit.hero.state.yaw = 0; greybox.gb.camera.cam.yaw = Math.PI; }); await t.step(0.3);
    let climbed = false;
    for (let i = 0; i < 10; i++) { await t.hold('KeyW', 0.3); climbed = climbed || (await t.ev(state)).climb; }
    const a = await t.ev(state);
    t.ok(!climbed && a.y > 1, 'walked up it: ' + JSON.stringify(a));
  } }
] };
