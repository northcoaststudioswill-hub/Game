// Shapeshifting: every form and back, in motion.
module.exports = { tests: [
  { name: 'N cycles through all six beast forms, U returns to human', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); });
    await t.step(0.5);
    const seen = [];
    for (let i = 0; i < 6; i++) { await t.key('KeyN'); await t.step(1.5); seen.push(await t.ev(() => greybox.player.form)); }
    t.ok(JSON.stringify(seen) === JSON.stringify(['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot']), 'forms in order: ' + seen.join(','));
    await t.key('KeyU'); await t.step(1.5);
    t.ok(await t.ev(() => greybox.player.form === 'human' && !greybox.morph.on), 'human again');
  } },
  { name: 'transforming does not stop her running', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(-20, 0, -30); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; });
    await t.page.keyboard.down('KeyW'); await t.step(1);
    await t.key('KeyN'); await t.step(0.3);
    const v = await t.ev(() => greybox.morph.on ? Math.hypot(greybox.player.vel.x, greybox.player.vel.z) : -1);
    await t.page.keyboard.up('KeyW');
    t.ok(v > 1, 'still moving mid-morph (' + v.toFixed(2) + ' m/s)');
  } }
] };
