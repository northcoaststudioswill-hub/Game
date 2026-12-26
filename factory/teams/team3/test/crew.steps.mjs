export default async ({ page, shot, sleep }) => {
  await page.evaluate(() => { __game.start(); __game.G.player.safe = 1e9; }); await sleep(500);
  for (const [n, x, z] of [['c1', 13, 39], ['c2', 33, -19], ['c3', 32, 44]]) { await page.evaluate(([x, z]) => { __game.tp(x, z); __game.G.enemies.length = 0; }, [x, z]); await sleep(3200); await shot(n); console.log(n, await page.evaluate(() => [...__game.G.interact.values()].filter((i) => /crew|tape/.test(i.id)).map((i) => i.label()).join('; ') + ' echoes ' + __game.G.echoes.map((e) => e.rec.name).join())); }
  await page.evaluate(() => { const i = __game.G.interact.get('crew:camp4'); i.act(); }); await sleep(400); console.log(await page.evaluate(() => __game.G.player.scrap + ' ' + document.querySelector('.slip')?.innerText));
};
