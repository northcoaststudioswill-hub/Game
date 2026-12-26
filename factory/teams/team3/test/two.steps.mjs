export default async ({ page, page2, shot, sleep }) => {
  for (const p of [page, page2]) await p.setViewportSize({ width: 360, height: 240 });
  for (const p of [page, page2]) await p.evaluate(() => { __game.start(); });
  await sleep(1500);
  await page.evaluate(() => { __game.G.player.scrap = 55; __game.tp(-44, 44); });
  await page2.evaluate(() => { __game.tp(-41, 46); __game.G.enemies.length = 0; }); await sleep(2500);
  console.log('p2 sees', await page2.evaluate(() => JSON.stringify(__game.G.peers.map((a) => [a.name, a.x | 0, a.z | 0, a.state]))));
  await sleep(5000); await page.evaluate(() => { __game.G.player.hp = 1; __game.G.player.heat = 0; }); await sleep(1500);
  console.log('p1', await page.evaluate(() => __game.G.mode + ' scrap ' + __game.G.player.scrap + ' echoes ' + __game.G.echoes.length + ' save ' + Object.keys(localStorage).filter((k) => k.startsWith('nsl.save')).map((k) => { const p = JSON.parse(localStorage[k]).player; return p && p.name + ':' + p.scrap + ':dead=' + p.dead; }).join(' ')));
  await sleep(4000);
  console.log('p2 echoes', await page2.evaluate(() => JSON.stringify(__game.G.echoes.map((e) => [e.rec.name, e.rec.scrap, e.mine, e.rec.cause, e.rec.locked])))); await shot('t1-p2', page2);
  await page.reload(); await sleep(1500); await page.evaluate(() => __game.start()); await sleep(1500);
  await page.evaluate(() => { const e = __game.G.echoes.find((q) => q.mine) || { x: -44, z: 44 }; __game.tp(e.x, e.z); }); await sleep(1800);
  console.log('p1 back', await page.evaluate(() => __game.G.player.scrap + ' mine ' + __game.G.echoes.filter((e) => e.mine).length));
  await page.evaluate(() => { const e = __game.G.echoes.find((q) => q.mine); __game.G.interact.get('echo:' + e.id).act(); }); await sleep(1500);
  console.log('p1 took', await page.evaluate(() => __game.G.player.scrap + ' mine ' + __game.G.echoes.filter((e) => e.mine).length), 'p2 now', await page2.evaluate(() => __game.G.echoes.filter((e) => !e.rec.sentry && e.rec.scrap > 0).length));
};
