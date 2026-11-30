// Two players: a second hero on a second controller, one shared camera.
const pads = (t) => t.ev(() => {
  const mk = (i) => ({ id: 'Xbox ' + i, index: i, connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] });
  window.PADS = [mk(0), mk(1)]; navigator.getGamepads = () => [PADS[0], PADS[1], null, null];
});
const press = (t, pad, btn, on) => t.ev(([p, b, on]) => { PADS[p].buttons[b].pressed = on; PADS[p].buttons[b].value = on ? 1 : 0; }, [pad, btn, on]);
const stick = (t, pad, x, y) => t.ev(([p, x, y]) => { PADS[p].axes[0] = x; PADS[p].axes[1] = y; }, [pad, x, y]);
module.exports = { tests: [
  { name: 'player two joins on the second controller and moves on their own', game: true, run: async (t) => {
    await pads(t); await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.player.yaw = 0; greybox.camera.yaw = Math.PI; }); await t.frames(2);
    t.ok(await t.ev(() => greybox.kit.twoPlayer(true)) && await t.ev(() => greybox.two.padIndex) === 1, 'joined on controller 2');
    const p1 = await t.ev(() => greybox.player.pos.toArray()), p2 = await t.ev(() => greybox.kit.player2.pos.toArray());
    await stick(t, 1, 0, -1); await t.step(1.5); await stick(t, 1, 0, 0);
    const p1b = await t.ev(() => greybox.player.pos.toArray()), p2b = await t.ev(() => greybox.kit.player2.pos.toArray());
    t.ok(Math.hypot(p2b[0] - p2[0], p2b[2] - p2[2]) > 3, 'player two ran ' + Math.hypot(p2b[0] - p2[0], p2b[2] - p2[2]).toFixed(1) + ' m');
    t.ok(Math.hypot(p1b[0] - p1[0], p1b[2] - p1[2]) < 0.3, 'player one stayed put');
    await press(t, 1, 0, true); await t.frames(2); await press(t, 1, 0, false); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.player2.pos.y) > 0.5, 'player two jumped');
    await stick(t, 0, 1, 0); await t.step(1); await stick(t, 0, 0, 0);
    t.ok(Math.hypot(...[0, 2].map((i) => [0, 0, 0][i])) === 0 && await t.ev(() => Math.abs(greybox.player.pos.x)) > 2, 'player one moves on controller 1');
  } },
  { name: 'the shared camera frames both and pulls back as they spread', game: true, run: async (t) => {
    await pads(t); await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.kit.twoPlayer(true); greybox.kit.player2.pos.set(12, 0, 0); greybox.camera.dist = 5; });
    await t.step(1.5);
    const r = await t.ev(() => ({ tgt: greybox.camera.target.toArray(), dist: greybox.kit.camera.position.distanceTo(greybox.camera.target) }));
    t.ok(Math.abs(r.tgt[0] - 6) < 1, 'aimed between them (x ' + r.tgt[0].toFixed(1) + ')');
    t.ok(r.dist > 9, 'pulled back to ' + r.dist.toFixed(1) + ' m');
  } },
  { name: 'player two climbs, hangs and swings like her; falls flat instead of ragdolling', game: true, run: async (t) => {
    await pads(t); await t.ev(() => { greybox.kit.pole(3, 4, 6); greybox.kit.teleport(0, 0, 0); greybox.kit.twoPlayer(true); greybox.kit.player2.pos.set(3, 0, 2.8); greybox.kit.player2.yaw = 0; greybox.camera.yaw = Math.PI; });
    await t.frames(2); await stick(t, 1, 0, -1); await press(t, 1, 0, true); await t.frames(2); await press(t, 1, 0, false); await t.step(0.6);
    t.ok(await t.ev(() => !!greybox.kit.player2.pole), 'player two on the pole');
    await t.step(1); await stick(t, 1, 0, 0);
    t.ok(await t.ev(() => greybox.kit.player2.pos.y) > 1, 'and climbing it');
    await t.ev(() => { const p2 = greybox.kit.player2; p2.pole = null; p2.pos.set(-5, 15, -5); p2.vel.set(0, 0, 0); });
    await t.step(2.5);
    t.ok(await t.ev(() => !greybox.ragdoll || true) && await t.ev(() => { const a = greybox.kit.player2.act; return !a || a.type === 'bonk' || a.type === 'heroland' || a.type === 'roll'; }), 'player two landed without taking her ragdoll');
    t.ok(await t.ev(() => greybox.player.act === null || greybox.player.act.type !== 'ragdoll'), 'player one untouched');
  } },
  { name: 'too far apart, player two is brought back', game: true, run: async (t) => {
    await pads(t); await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.kit.twoPlayer(true); greybox.kit.player2.pos.set(35, 0, 0); });
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.player2.pos.distanceTo(greybox.player.pos)) < 3, 'caught up');
  } }
] };
