// First check: boots, the ramp, run aboard, the beach leaves. node ../../../infra/playtest.mjs . ../shots --script ../boot.mjs (from game/)
export default async ({ page, shot, sleep }) => {
  await sleep(1500); await page.evaluate(() => { window.__step = .2; document.getElementById('start')?.click(); __off.G.mode === 'title' && __off.start(); }); await sleep(1200); await shot('b-1');
  const st = () => page.evaluate(() => { const g = __off.G, p = g.player, t = g.trip; return JSON.stringify({ mode: g.mode, ph: t.phase, left: +t.left.toFixed(1), gap: t.gap | 0, ramp: +t.ramp.toFixed(2), p: [p.x.toFixed(1), p.y.toFixed(1), p.z.toFixed(1)], hp: p.hp | 0, bots: g.bots.map((b) => (b.name || '?')[0] + (b.z > -5 ? '+' : '-') + (b.dead ? 'x' : '')).join(' '), foes: g.enemies.length, nodes: Object.keys(__off.W.nodes).length, boxes: Object.keys(__off.W.boxes).length, broken: [...__off.broken], ...__off.cost() }); });
  console.log(await st()); await page.keyboard.down('KeyW'); for (let i = 0; i < 16; i++) { await sleep(900); if (i % 4 === 1) { console.log(await st()); await shot('b-' + (2 + (i >> 2))); } } await page.keyboard.up('KeyW');
};
