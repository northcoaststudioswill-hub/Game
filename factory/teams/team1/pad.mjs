// Xbox controller only: a fake standard gamepad drives the whole game. No keys, no mouse, no taps. Owner: marchetti.
// Buttons: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 L3, 11 R3, 12..15 d-pad up down left right
export const fake = (page) => page.evaluate(() => {
  const P = window.__pad = { axes: [0, 0, 0, 0], down: {} , rumbles: 0 };
  navigator.getGamepads = () => [{ index: 0, id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', timestamp: performance.now(), axes: P.axes.slice(), buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: !!P.down[i], touched: !!P.down[i], value: P.down[i] ? 1 : 0 })), vibrationActuator: { type: 'dual-rumble', playEffect: async () => { P.rumbles++; return 'complete'; }, reset: async () => 'complete' } }, null, null, null];
  dispatchEvent(new Event('gamepadconnected'));
});
export default async ({ page, shot, sleep }) => {
  const ev = (f, a) => page.evaluate(f, a), tap = async (i, ms = 220) => { await ev((i) => { __pad.down[i] = 1; }, i); await sleep(ms); await ev((i) => { __pad.down[i] = 0; }, i); await sleep(260); }, stick = (a) => ev((a) => { __pad.axes = a; }, a);
  const st = async (n) => console.log(n, await ev(() => { const p = __off.G.player, f = document.activeElement; return JSON.stringify({ m: __off.G.mode, dev: __pad && document.body.className, x: +p.x.toFixed(1), z: +p.z.toFixed(1), yaw: +__off.mods.camera.cam.yaw.toFixed(2), inv: p.inv, w: p.weapon, b: __off.G.building, focus: (f?.textContent || f?.tagName || '').slice(0, 30), rum: __pad.rumbles }); }));
  await sleep(2200); await ev(() => { window.__step = .2; window.__hour = .3; }); await fake(page); await sleep(500); await st('title'); await tap(0); await sleep(700); await st('A starts');
  await stick([0, -1, 0, 0]); await sleep(1500); await stick([0, 0, 0, 0]); await st('left stick walks'); await stick([0, 0, 1, 0]); await sleep(500); await stick([0, 0, 0, 0]); await st('right stick turns');
  await ev(() => { const p = __off.G.player, q = __off.mods.actions.nodesNear(p.x, p.z, 40).filter(q => q.kind === 'trunk')[0]; __off.tp(q.x, q.z + q.r + 1); p.yaw = __off.mods.camera.cam.yaw = Math.PI; }); await sleep(300);
  await ev(() => { __pad.down[7] = 1; }); await sleep(2000); const lt = await ev(() => __off.G.player.inv.wood || 0); await ev(() => { __pad.down[7] = 0; __pad.down[5] = 1; }); await sleep(1500); await ev(() => { __pad.down[5] = 0; }); console.log('wood by holding RT', lt, 'then RB', await ev(() => __off.G.player.inv.wood || 0)); await st('chopped');
  await ev(() => __off.give({ wood: 500, stone: 100, fibre: 100, scrap: 100, rifle: 1, slug: 20 })); for (const [i, n] of [[1, 'B'], [2, 'X'], [3, 'Y'], [4, 'LB'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'], [10, 'L3'], [11, 'R3'], [8, 'View'], [9, 'Menu']]) { await tap(i); await st(n); if (n === 'View') await shot('x2-view'); if (n === 'Menu') await shot('x3-menu'); if (await ev(() => __off.G.mode !== 'play')) { await tap(13); await st('  down'); await tap(1); await st('  B closes'); } }
  console.log(await ev(() => JSON.stringify([...__off.broken])));
};
