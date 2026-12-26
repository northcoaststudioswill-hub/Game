export default async ({ page, shot, sleep }) => {
  await sleep(2200); await page.evaluate(() => { __off.start(); window.__hour = .3; }); await sleep(600); await page.evaluate(() => __off.mods.options.openOptions()); await sleep(400);
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); await sleep(300); await shot('o-options');
  console.log(await page.evaluate(() => JSON.stringify([__off.G.mode, localStorage.getItem('offseason.options'), __off.G.camera.fov]))); await page.keyboard.press('Escape'); await sleep(300); console.log(await page.evaluate(() => __off.G.mode));
};
