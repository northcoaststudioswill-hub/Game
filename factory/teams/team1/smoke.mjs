export default async ({ page, shot, sleep }) => {
  const st = async () => console.log(await page.evaluate(() => JSON.stringify([__game.G.mode, +__game.G.player.x.toFixed(1), +__game.G.player.z.toFixed(1), __game.G.enemies.length])));
  await page.evaluate(() => document.getElementById('start').click()); await sleep(500); await st();
  await page.keyboard.down('KeyW'); await sleep(1500); await page.keyboard.up('KeyW'); await st(); await shot('02-play');
  await page.evaluate(() => __game.kill()); await sleep(400); await st(); await sleep(4500); await st();
};
