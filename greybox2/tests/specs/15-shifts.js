// Partial shifts: cat legs, glide wings, gecko grip and the balance tail, on any person.
const jumpTop = async (t) => { await t.key('Space'); let top = 0; for (let i = 0; i < 40; i++) { await t.frames(2); top = Math.max(top, await t.ev(() => greybox.kit.player.pos.y)); } return top; };
module.exports = { query: '?boot=blank', tests: [
  { name: 'cat legs: she jumps higher', run: async (t) => {
    await t.step(0.3);
    const a = await jumpTop(t);
    await t.key('KeyL'); await t.step(1.5);
    const b = await jumpTop(t);
    t.ok(b > a * 1.25, 'higher: ' + a.toFixed(2) + ' -> ' + b.toFixed(2));
  } },
  { name: 'glide wings: holding jump while falling glides', run: async (t) => {
    await t.key('KeyO'); await t.step(1.5);
    await t.ev(() => greybox.kit.teleport(0, 12, 0)); await t.frames(2);
    await t.down('Space'); await t.down('KeyW'); await t.step(1.5);
    const r = await t.ev(() => ({ vy: greybox.kit.player.vel.y, glide: greybox.kit.player.glide, y: greybox.kit.player.pos.y }));
    await t.up('Space'); await t.up('KeyW');
    t.ok(r.glide && r.vy > -3 && r.y > 4, 'gliding down slowly: ' + JSON.stringify(r));
  } },
  { name: 'gecko grip: a plain wall climbs', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 0, 3, 4, 4, 1); greybox.kit.teleport(0, 0, 1.6); greybox.kit.camera.yaw = Math.PI; });
    await t.key('KeyI'); await t.step(1.5);
    await t.hold('KeyW', 0.6);
    t.ok(await t.ev(() => !!greybox.kit.player.climb), 'climbing it');
  } },
  { name: 'balance tail: crouch in the air hooks it over a bar and she swings', run: async (t) => {
    await t.ev(() => { greybox.kit.box(0, 2.6, 0, 4, 0.3, 0.3); greybox.kit.teleport(0, 0, 0.6); });
    await t.key('KeyY'); await t.step(1.5);
    await t.key('Space'); await t.step(0.25); await t.key('KeyC'); await t.step(0.5);
    const hang = await t.ev(() => !!greybox.kit.player.tailHang);
    t.ok(hang, 'hanging by the tail');
    await t.key('Space'); await t.step(0.2);
    t.ok(await t.ev(() => !greybox.kit.player.tailHang), 'jump lets go');
  } }
] };
