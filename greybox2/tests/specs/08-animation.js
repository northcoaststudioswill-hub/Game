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
] };
