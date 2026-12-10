// Animation layers: feet on the ground, looking and reaching, falling and getting up.
const soles = (t) => t.ev(() => {
  const n = greybox.kit.nodes, V = greybox.kit.THREE.Vector3, y = (k) => n[k].getWorldPosition(new V()).y;
  return { L: Math.min(y('heelL'), y('footL')), R: Math.min(y('heelR'), y('footR')), pelvis: y('pelvis') };
});
module.exports = { query: '?boot=blank', tests: [
  { name: 'standing at the lip of a step, each foot stands on its own ground', run: async (t) => {
    await t.ev(() => { greybox.kit.box(2, 0, 0, 4, 0.3, 4); greybox.kit.teleport(0.07, 0.3, 0); greybox.kit.player.yaw = 0; });
    await t.step(1);
    const s = await soles(t);
    t.near(s.R, 0.025, 0.05, 'the foot over the edge reaches the floor (' + JSON.stringify(s) + ')');
    t.near(s.L, 0.325, 0.05, 'the other foot stays on the step');
  } },
  { name: 'on flat ground nothing changes', run: async (t) => {
    await t.step(1);
    const s = await soles(t);
    t.near(s.L, 0.025, 0.03, 'left sole on the floor'); t.near(s.R, 0.025, 0.03, 'right sole on the floor');
  } },
  { name: 'walking up stairs, no foot goes into a step', run: async (t) => {
    await t.ev(() => { for (let i = 0; i < 8; i++) greybox.kit.box(0, 0, 2 + i * 0.4 + 0.2, 3, 0.25 * (i + 1), 0.4); greybox.kit.teleport(0, 0, 0); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.down('KeyW');
    let worst = 0;
    for (let i = 0; i < 50; i++) {
      await t.frames(2);
      const r = await t.ev(() => {
        const n = greybox.kit.nodes, V = greybox.kit.THREE.Vector3, gb = greybox.gb;
        let w = 0;
        for (const S of ['L', 'R']) { const p = n['foot' + S].getWorldPosition(new V()); const g = gb.motion.groundBelow({ pos: new V(p.x, p.y + 0.3, p.z) }, 0.02, 0); w = Math.max(w, g - p.y); }
        return w;
      });
      worst = Math.max(worst, r);
    }
    await t.up('KeyW');
    t.ok(worst < 0.09, 'deepest a foot went into a step: ' + worst.toFixed(3) + ' m');
  } }
,
  { name: 'a hand reaches for a crate within reach, and her head turns to it', run: async (t) => {
    await t.ev(() => { greybox.kit.place({ type: 'prop', kind: 'crate', at: [0.55, 0, 0.75] }); greybox.kit.teleport(0, 0, 0); greybox.kit.player.yaw = 0; });
    const hand = () => t.ev(() => { const n = greybox.kit.nodes, V = greybox.kit.THREE.Vector3, c = greybox.kit.props()[0].pos, tgt = new V(c.x, c.y + 0.9, c.z);
      return Math.min(n.handL.getWorldPosition(new V()).distanceTo(tgt), n.handR.getWorldPosition(new V()).distanceTo(tgt)); });
    await t.step(1);
    const near = await hand();
    await t.ev(() => greybox.kit.props()[0].pos.set(9, 0, 9)); await t.step(1);
    const away = await t.ev(() => { const n = greybox.kit.nodes, V = greybox.kit.THREE.Vector3, tgt = new V(0.55, 0.9, 0.75);
      return Math.min(n.handL.getWorldPosition(new V()).distanceTo(tgt), n.handR.getWorldPosition(new V()).distanceTo(tgt)); });
    t.ok(near < away - 0.15, 'the hand went towards it: ' + near.toFixed(2) + ' m away vs ' + away.toFixed(2) + ' resting');
  } }
,
  { name: 'holding a direction through a big drop rolls out of it instead of going down', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 9, 0); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.down('KeyW');
    let roll = false, rag = false;
    for (let i = 0; i < 60; i++) { await t.frames(2); const r = await t.ev(() => [greybox.kit.player.act && greybox.kit.player.act.type, greybox.kit.hero.rd.on]); roll = roll || r[0] === 'roll'; rag = rag || r[1]; }
    await t.up('KeyW');
    t.ok(roll && !rag, 'rolled out (roll ' + roll + ', ragdoll ' + rag + ')');
  } },
  { name: 'without steering the same drop puts her down, and she gets up', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 9, 0); });
    let rag = false; for (let i = 0; i < 60; i++) { await t.frames(2); rag = rag || await t.ev(() => greybox.kit.hero.rd.on); }
    t.ok(rag, 'went down');
    await t.step(6);
    t.ok(await t.ev(() => !greybox.kit.hero.rd.on && !greybox.kit.player.act), 'up again');
  } },
  { name: 'a medium drop at a walk lands hands first', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 0, 4, 2.4, 4); greybox.kit.teleport(0, 2.4, 1.5); greybox.kit.player.yaw = 0; greybox.kit.camera.yaw = Math.PI; });
    await t.step(0.3);
    await t.down('KeyZ'); await t.up('KeyZ'); await t.frames(1);   // walking pace
    await t.down('KeyW');
    let plant = false; for (let i = 0; i < 60 && !plant; i++) { await t.frames(2); plant = await t.ev(() => { const a = greybox.kit.player.act; return !!(a && a.type === 'handplant'); }); }
    await t.up('KeyW');
    t.ok(plant, 'hands first');
    const hand = await t.ev(() => { greybox.test.step(8); const V = greybox.kit.THREE.Vector3; return greybox.kit.nodes.handL.getWorldPosition(new V()).y; });
    t.ok(hand < 0.35, 'palms near the ground: ' + hand.toFixed(2));
  } }
] };
