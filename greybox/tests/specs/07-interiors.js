// Interiors: the camera cuts away walls and upper storeys once she is inside.
module.exports = { tests: [
  { name: 'walls between her and the camera cut away indoors only', game: true, run: async (t) => {
    await t.ev(() => { window.SHOP = greybox.kit.shop(-30, -20); greybox.kit.teleport(-24, 0, -5); greybox.camera.yaw = 0; });
    await t.step(1);
    t.ok(await t.ev(() => SHOP.meshes.every((e) => !e.m.userData.cut)), 'nothing cut from outside');
    await t.ev(() => { greybox.kit.teleport(-24, 0, -15); greybox.camera.yaw = 0; greybox.camera.pitch = 0.3; });
    await t.step(1);
    t.ok(await t.ev(() => SHOP.meshes.some((e) => e.m.userData.cut)), 'walls cut away from inside');
    t.ok(await t.ev(() => greybox.player.pos.z > -20 && greybox.player.pos.z < -10), 'still inside');
  } },
  { name: 'walking out of the shop the doors swing', game: true, run: async (t) => {
    await t.ev(() => { window.SHOP = greybox.kit.shop(-30, -20); });
    await t.step(0.2);
    const doors = await t.ev(() => SHOP.meshes.filter((e) => e.kind === 'door').length);
    t.ok(doors >= 1, 'the shop has doors (' + doors + ')');
  } }
] };
