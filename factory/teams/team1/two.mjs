export default async ({ page, page2, shot, sleep }) => {
  const go = (p, x, z) => p.evaluate(([x, z]) => { document.getElementById('start').click(); const G = __game.G; G.flags.step = 9; G.flags.sawMast = 1; G.flags.firstDeath = 1; __game.mods.build.setHearth(x, z); G.scrap = 50; const b = __game.mods.build.base; b.pieces.push({ i: 1, k: 'wall', x, z: z + 2, r: 0, hp: 100 }, { i: 2, k: 'wall', x: x + 2, z, r: 1, hp: 100 }); __game.mods.build.setBase(b); __game.mods.build.dirty.base = true; __game.teleport(x, z - 3); }, [x, z]);
  await go(page, 8, 132); await go(page2, -34, 126); await sleep(2500);
  await page2.evaluate(() => __game.teleport(-20, 122)); await page2.evaluate(() => __game.kill()); await sleep(500);
  await page.evaluate(() => { __game.teleport(-14, 124); __game.mods.camera.cam.yaw = -1.57; }); await sleep(5000); await shot('t1-peer');
  const s = (p) => p.evaluate(() => JSON.stringify({ n: __game.G.name, uid: __game.G.uid, m: __game.G.mode, scrap: __game.G.scrap, walk: __game.G.walkers.map(w => w.kind + ':' + w.pose + ':' + w.x.toFixed(0)), foes: __game.G.enemies.filter(e => e.huskId).map(e => e.name), mine: __game.mods.husks.mine.length, peers: __game.mods.net.peerList().length, last: __game.G.lastDead?.name, gate: __game.G.gateUntil }));
  console.log(await s(page)); console.log(await s(page2));
  await page.evaluate(() => { const e = __game.G.enemies.find(e => e.huskId); if (e) { e.dead = true; __game.emit('enemyDied', { enemy: e }); } __game.emit('bossDied', { id: 'ferryman' }); }); await sleep(2500);
  console.log(await s(page)); console.log(await s(page2)); await shot('t2-after', page2);
};
