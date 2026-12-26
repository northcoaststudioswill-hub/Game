export default async ({ page, page2, shot, sleep, ctx, mk }) => {
  const E = (f, a) => page.evaluate(f, a);
  await E(() => __game.start()); await sleep(700);
  await E(() => { __game.G.settings.x = 1; __game.give(300); __game.tp(-44, 44); __game.G.enemies.length = 0; }); await sleep(400);
  await page.keyboard.press('KeyB'); await sleep(400); await shot('p1-build');
  await page.keyboard.press('Enter'); await sleep(300);
  for (const [dx, dz, key] of [[0, -6, '2'], [3, -6, '2'], [-3, -6, '3'], [4, 1, '4'], [-4, 1, '5'], [5, 4, '6']]) { await E(([x, z]) => { __game.tp(-44 + x, 44 + z); __game.G.player.a = Math.PI; }, [dx, dz + 3]); await page.keyboard.press(key); await sleep(120); await page.keyboard.press('Enter'); await sleep(150); }
  console.log('structures', await E(() => [...__game.G.structures.values()].map((s) => s.type + '@' + s.x + ',' + s.z).join(' ')));
  await E(() => { __game.tp(-44, 49); }); await sleep(900); await shot('p2-built'); await page.keyboard.press('KeyB'); await sleep(300); await shot('b3-done');
  await sleep(2500);
  console.log('p1', await E(() => JSON.stringify({ uid: __game.G.uid, scrap: __game.G.player.scrap, name: __game.G.player.name, online: __game.G.online, inter: [...__game.G.interact.keys()].filter((k) => k[0] === 'b').length })));
  await page.reload(); await sleep(1500); await E(() => __game.start()); await sleep(1200);
  console.log('reloaded', await E(() => __game.G.player.scrap + ' ' + __game.G.structures.size + ' mode ' + __game.G.mode));
  await E(() => { __game.away(8); }); await sleep(1000); await shot('p4-report');
  await page.keyboard.press('Enter'); await sleep(500);
  console.log('after', await E(() => JSON.stringify({ mode: __game.G.mode, st: [...__game.G.structures.values()].map((s) => s.type + ':' + Math.round(s.hp)) })));
  await E(() => { __game.tp(-44, 48); __game.raid(); }); await sleep(9000); await shot('b5-raid');
  console.log('raid', await E(() => JSON.stringify(__game.G.enemies.filter((e) => e.raid).map((e) => [e.kind, e.x | 0, e.z | 0, e.state, e.goal && e.goal.id]))));
};
