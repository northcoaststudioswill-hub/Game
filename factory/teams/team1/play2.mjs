// Duel, build, night, away, reload. Owner: marchetti.
export default async ({ page, shot, sleep, ctx }) => {
  const ev = (f, a) => page.evaluate(f, a), st = async (n) => console.log(n, await ev(() => { const G = __game.G; return JSON.stringify({ m: G.mode, step: G.flags.step, x: +G.player.x.toFixed(0), z: +G.player.z.toFixed(0), hp: G.player.hp | 0, scrap: G.scrap, cells: G.cells, foes: G.enemies.filter(e => e.huskId).length, mine: __game.mods.husks.mine.length, fuel: G.hearth && +G.hearth.fuel.toFixed(1), pcs: __game.mods.build.base?.pieces.length, cold: +G.cold.toFixed(2) }); }));
  const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms && !(await ev(f))) await sleep(150); };
  await ev(() => { document.getElementById('start').click(); const G = __game.G; G.flags.step = 3; G.flags.sawMast = 1; G.flags.site = 0; __game.mods.build.setHearth(8, 132); __game.teleport(30, 112); G.scrap = 40; });
  await sleep(500); await ev(() => __game.kill()); await until(() => __game.G.mode === 'play', 15000); await st('awake'); await shot('n1-awake');
  await ev(() => { const h = __game.G.walkers.find(w => w.kind === 'husk'); __game.teleport(h.x - 6, h.z + 7); }); await sleep(1500); await st('duel'); await shot('n2-duel');
  await ev(() => { const e = __game.G.enemies.find(e => e.huskId); if (e) e.hp = 5; }); for (let i = 0; i < 14 && await ev(() => __game.mods.husks.mine.length); i++) { await page.keyboard.press('KeyJ'); await sleep(350); } await st('won'); await shot('n3-won');
  if (await ev(() => __game.mods.husks.mine.length)) await ev(() => { const e = __game.G.enemies.find(e => e.huskId); if (e) { e.dead = true; __game.emit('enemyDied', { enemy: e }); } });
  await ev(() => { __game.give(150, 9); __game.teleport(8, 134.2); __game.mods.camera.cam.yaw = 0; __game.G.player.yaw = 0; }); await sleep(500);
  await page.keyboard.press('KeyB'); await sleep(500); await shot('n4-build');
  for (const y of [0, 1.57, 3.14, -1.57]) { await ev((y) => { __game.mods.camera.cam.yaw = y; __game.teleport(8, 132 + (y === 3.14 ? 1.2 : -1)); }, y); await sleep(350); await page.keyboard.press('KeyJ'); await sleep(350); } await st('built');
  await page.keyboard.press('KeyB'); await ev(() => { __game.teleport(16, 146); __game.mods.camera.cam.yaw = -2.6; __game.setHour(.8); }); await sleep(1300); await shot('n5-night'); await st('night');
  await ev(() => { __game.teleport(8, 130.2); }); await sleep(300); await page.keyboard.press('KeyE'); await sleep(500); await shot('n6-menu'); await st('menu'); await page.keyboard.press('Escape');
  await ev(() => { const s = __game.mods.save.snapshot(), h = 9 * 3600e3; s.at -= h; s.base.at -= h; s.base.fuel = 40; s.husks = [{ id: 'x-1', name: 'me', weapon: 'cutter', habits: {}, scrap: 30, cells: 1, frac: 1, hp: 60, maxHp: 60, x0: 72, z0: 74, x1: 8, z1: 132, t0: s.at + 6e5, broke: 0 }]; __game.G.flags.started = 0; for (const k of Object.keys(localStorage)) if (k.startsWith('__mockdb:data/')) localStorage.removeItem(k); localStorage.setItem('homing.save.1', JSON.stringify(s).replace('"started":0', '"started":1')); });
  await page.reload(); await sleep(1500); await shot('n7-return'); await st('return');
  await ev(() => document.getElementById('start').click()); await sleep(1500); await shot('n8-home'); await st('home');
};
