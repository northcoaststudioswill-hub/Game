// Players two to four on controllers (virtual ones here), each a full character, with a shared camera.
const pads = (t) => t.ev(() => {
  const mk = (i) => ({ index: i, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
  window.__pads = [mk(0), mk(1), mk(2)];
  navigator.getGamepads = () => window.__pads;
  window.__press = (i, b, on) => { __pads[i].buttons[b].pressed = on; __pads[i].buttons[b].value = on ? 1 : 0; };
});
module.exports = { query: '?boot=blank', tests: [
  { name: 'a second controller joins with Menu and moves its own character', run: async (t) => {
    await pads(t); await t.frames(2);
    await t.ev(() => __press(1, 9, true)); await t.frames(2); await t.ev(() => __press(1, 9, false)); await t.frames(2);
    const r = await t.ev(() => ({ n: greybox.kit.players(), chars: greybox.kit.characters().length }));
    t.ok(r.n === 2 && r.chars === 2, 'two players: ' + JSON.stringify(r));
    const p2 = () => t.ev(() => { const P = greybox.kit.playerChar(2).state; return { x: P.pos.x, z: P.pos.z, y: P.pos.y }; });
    const a = await p2(), h0 = await t.ev(() => greybox.kit.player.pos.z);
    await t.ev(() => { __pads[1].axes[1] = -1; }); await t.step(1); await t.ev(() => { __pads[1].axes[1] = 0; });
    const b = await p2();
    t.ok(Math.hypot(b.x - a.x, b.z - a.z) > 2, 'player two ran: ' + JSON.stringify([a, b]));
    t.near(await t.ev(() => greybox.kit.player.pos.z), h0, 0.01, 'player one stayed');
    await t.ev(() => __press(1, 0, true)); await t.frames(3); await t.ev(() => __press(1, 0, false)); await t.step(0.2);
    t.ok((await p2()).y > 0.4, 'player two jumped on A');
  } },
  { name: 'four players, the camera pulls back to frame them, and one leaves by holding Menu', run: async (t) => {
    await pads(t); await t.frames(2);
    for (const i of [1, 2]) { await t.ev((i) => __press(i, 9, true), i); await t.frames(2); await t.ev((i) => __press(i, 9, false), i); await t.frames(2); }
    await t.ev(() => greybox.kit.addPlayer());
    t.ok(await t.ev(() => greybox.kit.players()) === 4, 'four players');
    const d0 = await t.ev(() => greybox.gb.render.camera.position.distanceTo(greybox.gb.camera.cam.target));
    await t.ev(() => { greybox.gb.motion.teleport(greybox.kit.playerChar(2), 12, 0, 0); greybox.gb.motion.teleport(greybox.kit.playerChar(3), -12, 0, 0); });
    await t.step(1);
    const d1 = await t.ev(() => greybox.gb.render.camera.position.distanceTo(greybox.gb.camera.cam.target));
    t.ok(d1 > d0 + 5, 'camera pulled back: ' + d0.toFixed(1) + ' -> ' + d1.toFixed(1));
    await t.ev(() => __press(1, 9, true)); await t.step(0.8); await t.ev(() => __press(1, 9, false)); await t.frames(2);
    t.ok(await t.ev(() => greybox.kit.players()) === 3, 'player two left');
  } },
  { name: 'View changes a player\'s character to the next cast design', run: async (t) => {
    await t.ev(() => greybox.kit.design('big', { name: 'Big', body: 'man', height: 2.1 }));
    await pads(t); await t.frames(2);
    await t.ev(() => __press(1, 9, true)); await t.frames(2); await t.ev(() => __press(1, 9, false)); await t.frames(2);
    const h0 = await t.ev(() => greybox.kit.playerChar(2).spec.body.height);
    await t.ev(() => __press(1, 8, true)); await t.frames(2); await t.ev(() => __press(1, 8, false)); await t.frames(2);
    const h1 = await t.ev(() => greybox.kit.playerChar(2).spec.body.height);
    t.ok(h0 !== h1, 'a different body: ' + h0 + ' -> ' + h1);
  } }
] };
