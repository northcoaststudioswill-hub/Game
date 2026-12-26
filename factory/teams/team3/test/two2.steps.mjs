export default async ({ page, page2, shot, sleep }) => {
  for (const p of [page, page2]) { await p.setViewportSize({ width: 480, height: 300 }); await p.evaluate(() => { __game.start(); __game.give(300); __game.G.player.safe = 1e9; }); }
  await sleep(800); await page.evaluate(() => __game.tp(-44, 44)); await sleep(300);
  await page.keyboard.press('KeyB'); await sleep(250); await page.keyboard.press('Enter'); await sleep(200); await page.keyboard.press('Escape');
  await page2.evaluate(() => { __game.tp(-43.5, 45); __game.G.enemies.length = 0; __game.G.player.hp = 20; }); await sleep(4000);
  console.log('stranger site', await page2.evaluate(() => JSON.stringify([...__game.G.structures.values()].map((s) => [s.type, s.ownerName, s.lit])) + ' | ' + [...__game.G.interact.values()].filter((i) => i.id.startsWith('b:')).map((i) => i.label()))); await shot('s1-site', page2);
  await page2.evaluate(() => [...__game.G.interact.values()].find((i) => i.id.startsWith('b:')).act()); await sleep(3000);
  console.log('p2 hp', await page2.evaluate(() => __game.G.player.hp), 'owner:', await page.evaluate(() => document.body.innerText.replace(/\n+/g, ' / ').slice(0, 300)));
  // boss
  await page.evaluate(() => __game.tp(-68, -8)); await sleep(2500); await page2.evaluate(() => __game.tp(-66, -7)); await sleep(3500);
  const look = () => { const e = __game.G.enemies.find((q) => q.boss); return e ? [e.id, e.x.toFixed(1), e.z.toFixed(1), Math.round(e.hp), e.state, e.move, !!e.remote, e.awake].join() : 'none'; };
  for (let i = 0; i < 3; i++) { console.log('p1', await page.evaluate(look), '| p2', await page2.evaluate(look)); await sleep(1200); }
  for (let i = 0; i < 4; i++) { await page2.evaluate(async () => { const { hurtEnemy } = await import('./src/enemies.js'); hurtEnemy(__game.G.enemies.find((q) => q.boss), 60, __game.G.player, 'heavy'); }); await sleep(300); } await sleep(700);
  console.log('after p2 hits 240: p1', await page.evaluate(look), '| p2', await page2.evaluate(look)); await shot('s2-boss', page2);
  await page.close(); await sleep(4500); console.log('p1 left: p2', await page2.evaluate(look));
};
