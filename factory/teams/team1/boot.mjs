// Boot check: start, walk, swing, report cost. Run it before you leave a file.
export default async ({ page, shot, sleep }) => {
  await sleep(1500); await page.evaluate(() => document.getElementById('start')?.click()); await sleep(800); await shot('boot-1');
  await page.keyboard.down('KeyW'); await sleep(900); await page.keyboard.up('KeyW'); for (let i = 0; i < 3; i++) { await page.keyboard.press('KeyJ'); await sleep(450); } await shot('boot-2');
  console.log(await page.evaluate(() => JSON.stringify({ mode: __off.G.mode, x: +__off.G.player.x.toFixed(1), z: +__off.G.player.z.toFixed(1), inv: __off.G.player.inv, foes: __off.G.enemies.length, nodes: __off.mods.actions.nodes?.length, broken: [...__off.broken], ...__off.cost() })));
};
