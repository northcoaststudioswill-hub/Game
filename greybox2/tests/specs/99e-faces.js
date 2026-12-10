// Live faces on the block skull.
const cfg = (x) => Object.assign({ missions: [], triggers: [], modules: { health: true }, things: [] }, x);
module.exports = { query: '?', config: cfg({}), tests: [
  { name: 'faces follow what happens: hurt, talking, down', run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, g = greybox.gb, h = k.hero; greybox.test.seconds(0.3); const calm = k.faceOf(h);
      g.health.damage(h, 10, 'hazard'); greybox.test.seconds(0.1); const hurt = k.faceOf(h); greybox.test.seconds(1.5);
      g.character.say(h, 'Hello there, how are you', 2); greybox.test.seconds(0.2); const talk = k.faceOf(h); greybox.test.seconds(3);
      k.setFace(h, 'shock', 1); greybox.test.seconds(0.1); const forced = k.faceOf(h);
      g.health.damage(h, 999, 'hazard'); greybox.test.seconds(1.2); const ko = k.faceOf(h);
      return { calm, hurt, talk, forced, ko, temper: k.temperOf(h), names: k.faceNames().length }; });
    t.ok(r.hurt === 'hurt' || r.hurt === 'worry' || r.hurt === 'fume', 'hurt: ' + JSON.stringify(r));
    t.ok(r.talk === 'talk' && r.forced === 'shock' && r.ko === 'ko' && r.names >= 20, 'faces: ' + JSON.stringify(r));
  } },
  { name: 'picture', config: cfg({ things: [{ type: 'enemy', at: [1.2, 0, 1.6] }, { type: 'enemy', at: [-1.2, 0, 1.6] }] }), run: async (t) => {
    await t.ev(() => { const k = greybox.kit, g = greybox.gb, h = k.hero; greybox.test.seconds(0.3); for (const e of g.enemies.ENEMIES) { e.brain = (c) => { c.intent.mx = c.intent.my = 0; }; e.state.yaw = Math.PI; }
      const E = g.enemies.ENEMIES; k.setFace(E[0], 'mad', 9); k.setFace(E[1], 'dizzy', 9); k.setFace(h, 'happy', 9); h.state.yaw = Math.PI;
      g.camera.cam.yaw = 0; g.camera.cam.pitch = 0.15; g.camera.cam.dist = 3.2; greybox.test.step(30, { render: true }); });
    await t.page.screenshot({ path: '/tmp/claude-0/-home-user/99ffb2e8-4fc4-5d64-a1ca-55513997f178/scratchpad/faces.png' }); t.ok(true, '');
  } }
] };
