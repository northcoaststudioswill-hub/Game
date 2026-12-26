export default async ({ page, shot, sleep }) => {
  const E = (f, a) => page.evaluate(f, a); await page.setViewportSize({ width: 480, height: 300 });
  await E(() => __game.start()); await sleep(600);
  await E(() => { __game.give(200); __game.tp(-44, 44); }); await sleep(300);
  await page.keyboard.press('KeyB'); await sleep(200); await page.keyboard.press('Enter'); await sleep(200);
  await E(() => { __game.tp(-40, 47); __game.G.player.a = Math.PI; }); await page.keyboard.press('4'); await sleep(200); await page.keyboard.press('Enter'); await sleep(200); await page.keyboard.press('Escape'); await sleep(200);
  await E(() => { const s = [...__game.G.structures.values()].find((q) => q.type === 'recorder'); __game.G.interact.get('b:' + s.id).act(); });
  const t0 = Date.now(); while (Date.now() - t0 < 24000) { await page.keyboard.press('KeyJ'); await sleep(250); if (await E(() => [...__game.G.structures.values()].some((s) => s.rec))) break; }
  console.log('rec', (Date.now() - t0) / 1000, await E(() => JSON.stringify([...__game.G.structures.values()].map((s) => [s.type, s.rec && [s.rec.score, s.rec.s.length]])) + ' echoes ' + JSON.stringify(__game.G.echoes.map((e) => [e.id.slice(0, 9), e.sentry]))));
  await E(() => { __game.G.player.safe = 99; __game.tp(-44, 50); __game.raid(); }); await sleep(2500);
  const far = await E(() => __game.G.enemies.filter((e) => e.raid).length);
  await E(() => { for (const e of __game.G.enemies) if (e.raid) { e.x = -40; e.z = 38; } }); await sleep(7000); await shot('r1');
  console.log('raiders', far, await E(() => JSON.stringify(__game.G.enemies.filter((e) => e.raid).map((e) => [e.kind, e.hp, e.state, e.lastHitBy])) + ' ' + [...__game.G.structures.values()].map((s) => s.type + s.hp)));
  await E(() => { for (const e of __game.G.enemies) if (e.raid) e.dead = true; }); await sleep(3000);
  console.log('end', await E(() => __game.G.enemies.filter((e) => e.raid && !e.dead).length + ' ' + __game.G.player.scrap));
};
