// Chunks that tumble and settle, splats where wet ones land, and foes that pop into cubes.
const cfg = (x) => Object.assign({ missions: [], triggers: [], things: [] }, x);
module.exports = { query: '?', tests: [
  { name: 'a burst falls, settles on the ground and fades away', config: cfg({ debris: { life: 3 } }), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; k.debrisBurst(0, 2, 4, 40, { color: '#a33' }); const n0 = k.debrisCount(); greybox.test.seconds(1.5);
      const D = greybox.gb.debris; const ys = D ? null : null; const n1 = k.debrisCount(); greybox.test.seconds(2); return { n0, n1, n2: k.debrisCount() }; });
    t.ok(r.n0 === 40 && r.n1 === 40 && r.n2 === 0, 'life: ' + JSON.stringify(r));
  } },
  { name: 'wet bursts leave splats', config: cfg({ things: [{ type: 'splatter', at: [0, 4], n: 25 }] }), run: async (t) => {
    const r = await t.ev(() => { greybox.test.seconds(2); return { s: greybox.kit.stainCount(), d: greybox.kit.debrisCount() }; });
    t.ok(r.s === 25 && r.d === 0, 'splats: ' + JSON.stringify(r));
  } },
  { name: 'with foes on, a beaten foe pops into cubes', config: cfg({ modules: { health: true }, debris: { foes: true }, things: [{ type: 'enemy', at: [0, 0, 6] }] }), run: async (t) => {
    const r = await t.ev(() => { const g = greybox.gb; greybox.test.seconds(0.3); const e = g.enemies.ENEMIES[0]; g.health.damage(e, 999, greybox.kit.hero); greybox.test.seconds(0.2); return { n: greybox.kit.debrisCount(), vis: e.rig.visible }; });
    t.ok(r.n >= 50 && r.vis === false, 'pop: ' + JSON.stringify(r));
  } },
  { name: 'picture', config: cfg({ look: 'textured', things: [{ type: 'splatter', at: [1, 4], n: 40, color: '#3a8fd8' }] }), run: async (t) => {
    await t.ev(() => { const k = greybox.kit; k.debrisBurst(-1, 1, 4, 300, { colors: ['#d94', '#a62', '#ffd060'], speed: 3 }); greybox.test.step(25, { render: true }); });
    await t.page.screenshot({ path: '/tmp/claude-0/-home-user/99ffb2e8-4fc4-5d64-a1ca-55513997f178/scratchpad/debris.png' }); t.ok(true, '');
  } }
] };
