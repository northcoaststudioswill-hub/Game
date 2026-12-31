export default async ({ page, shot, sleep }) => {
  await page.setViewportSize({ width: 960, height: 540 }); await sleep(2500); await shot('b0-title'); await page.evaluate(() => { window.__step = .15; __nfa.start(); }); await sleep(4000); await shot('b1-up');
  for (let i = 0; i < 4; i++) { await page.keyboard.press('KeyJ'); await sleep(900); if (i === 1) await shot('b2-punch'); } await sleep(1200); await shot('b3-after'); await page.keyboard.press('KeyE'); await sleep(1600); await shot('b4-held'); await page.keyboard.press('KeyE'); await sleep(2200); await shot('b5-worn');
  console.log(await page.evaluate(() => JSON.stringify({ m: __nfa.G.mode, worn: Object.keys(__nfa.G.player.rooms), held: __nfa.G.player.held?.type, step: __nfa.G.flags.step, loose: Object.keys(__nfa.W.loose).length, bots: __nfa.G.bots.length, broken: [...__nfa.broken], ...__nfa.cost() })));
};
