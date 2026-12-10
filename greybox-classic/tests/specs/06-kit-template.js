// A new game from the template: building blocks, its trigger, and the four hero bodies.
const body = (name, height) => ({ name: 'hero body: ' + name, game: true, config: { hero: { body: name } }, run: async (t) => {
  await t.ev(() => greybox.kit.teleport(0, 0, 0)); await t.step(1);
  const top = await t.ev(() => greybox.nodes.headTop.getWorldPosition(new THREE.Vector3()).y);
  t.near(top, height, 0.06, name + ' stands ' + height + ' m tall');
} });
module.exports = { tests: [
  { name: 'building blocks are built and the people walk their route', game: true, run: async (t) => {
    const a = await t.ev(() => greybox.peds.filter((p) => !p.off).map((p) => ({ x: p.pos.x, z: p.pos.z })));
    await t.step(3);
    const moved = await t.ev((a) => greybox.peds.filter((p) => !p.off).filter((p, i) => Math.hypot(p.pos.x - a[i].x, p.pos.z - a[i].z) > 1).length, a);
    t.ok(moved >= 5, moved + ' of 6 pedestrians moved');
    t.ok(await t.ev(() => greybox.city.pieces.length) >= 5, 'kit pieces listed for swapping');
    t.ok(await t.ev(() => greybox.critters.some((c) => !c.off && !c.cfg.hero && c.c.id === 'spider')), 'the spawned spider is there');
  } },
  { name: 'the goal trigger fires when she reaches the platform', game: true, run: async (t) => {
    await t.ev(() => greybox.kit.teleport(8, 1.5, 6)); await t.step(0.5);
    t.ok(/You made it/.test(await t.ev(() => document.getElementById('toast').textContent)), 'toast from the trigger');
  } },
  body('woman', 1.69), body('man', 1.81), body('child', 1.22), body('elder', 1.66)
] };
