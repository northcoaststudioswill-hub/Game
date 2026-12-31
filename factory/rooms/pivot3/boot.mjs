export default async ({ page, shot, sleep }) => {
  await page.setViewportSize({ width: 960, height: 540 }); await sleep(2500); await shot('b0'); await page.evaluate(() => { window.__step = .15; __off.start(); }); await sleep(1500); await shot('b1');
  for (let i = 0; i < 6; i++) { await sleep(2500); console.log(await page.evaluate(() => { const o = __off, h = o.W.houses?.[14], p = o.G.player; return JSON.stringify({ t: +o.G.t.toFixed(1), tide: o.W.tide?.name, h: h && [h.state, +h.x.toFixed(1), +h.y.toFixed(1), +h.z.toFixed(1)], p: [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), p.deck, !!p.swim, p.dead], n: Object.keys(o.W.houses || {}).length, bots: o.G.bots.length }); })); if (i === 0) await page.evaluate(() => { const o = __off; o.mods.house.board(o.G.player, o.W.houses[14]); }); if (i % 2) await shot('b' + (2 + i)); }
  console.log(await page.evaluate(() => JSON.stringify([[...__off.broken], __off.cost()])));
};
