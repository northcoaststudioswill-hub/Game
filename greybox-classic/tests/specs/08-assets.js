// The asset swap path: a rigged model on the hero, view modes, models in place of props and buildings.
module.exports = { tests: [
  { name: 'a Mixamo-named model follows her skeleton while she runs', run: async (t) => {
    await t.ev(() => greybox.kit.attachModel('hero', 'examples/test-person.glb', { boneMap: 'mixamo' }).then((R) => { window.R = R; }));
    t.ok(await t.ev(() => R.pairs.length) === 22, 'all 22 named bones paired');
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; });
    await t.hold(['ShiftLeft', 'KeyW'], 1.2);
    const off = await t.ev(() => { const V = () => new THREE.Vector3(), n = greybox.nodes, g = (b) => R.model.getObjectByName(b).getWorldPosition(V());
      return { hand: g('LeftHand').distanceTo(n.wristL.getWorldPosition(V())), foot: g('RightFoot').distanceTo(n.ankleR.getWorldPosition(V())), hips: g('Hips').distanceTo(n.pelvis.getWorldPosition(V())) }; });
    t.ok(off.hand < 0.1 && off.foot < 0.1 && off.hips < 0.01, 'model on the joints: ' + JSON.stringify(off));
  } },
  { name: '0 flips model / skeleton / both; a beast form hides her model', run: async (t) => {
    await t.ev(() => greybox.kit.attachModel('hero', 'examples/test-person.glb', { boneMap: 'mixamo' }).then((R) => { window.R = R; }));
    await t.key('Digit0'); await t.frames(2);
    t.ok(await t.ev(() => greybox.assets.view === 'skeleton' && !R.model.visible), 'skeleton view');
    await t.key('Digit0'); await t.frames(2);
    t.ok(await t.ev(() => greybox.assets.view === 'both' && R.model.visible), 'both');
    await t.key('Digit0'); await t.key('KeyN'); await t.step(1.5);
    t.ok(await t.ev(() => greybox.player.form !== 'human' && !R.model.visible), 'hidden as a beast');
  } },
  { name: 'a model replaces a prop and rides on it', run: async (t) => {
    const n = await t.ev(async () => { const p = greybox.props.find((q) => q.kind === 'crate'); await greybox.kit.swapPiece(p, 'examples/test-crate.glb'); return p.mesh.children.length; });
    t.ok(n >= 1, 'model carried by the prop');
  } },
  { name: 'a model on an interior shows outside, the grey rooms inside', game: true, run: async (t) => {
    await t.ev(async () => { window.SHOP = greybox.kit.shop(-30, -20); window.M = await greybox.kit.swapPiece(SHOP, 'examples/test-crate.glb', { stretch: true }); greybox.kit.teleport(-36, 0, -26); });
    await t.step(0.5);
    t.ok(await t.ev(() => M.visible && SHOP.meshes.every((e) => !e.m.visible)), 'outside: model only');
    await t.ev(() => greybox.kit.teleport(-24, 0, -15)); await t.step(0.5);
    t.ok(await t.ev(() => !M.visible && SHOP.meshes.some((e) => e.m.visible)), 'inside: grey rooms');
  } }
] };
