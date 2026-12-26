export default async ({ page, shot, sleep }) => {
  await page.setViewportSize({ width: 560, height: 340 }); await sleep(1500); await page.evaluate(() => document.getElementById('start')?.click()); await sleep(700);
  const r = await page.evaluate(async () => {
    const o = __off, a = o.G.player, B = o.mods.base, out = []; o.give({ wood: 900, scrap: 80, fibre: 60, metal: 300, stone: 300, alloy: 90, charge: 2 });
    let spot = null; for (const [x, z] of [[9, 126], [-9, 129], [18, 120], [0, 120], [30, 129], [-21, 120]]) { a.x = x; a.z = z + 5; const c = B.canPlace(a, 'foundation', x, z, 0); out.push(x + ',' + z + ' ' + c); if (c === true) { spot = [x, z]; break; } }
    if (!spot) return out; const plan = B.blueprint(spot[0], spot[1], 2, 0); for (const s of plan) { a.x = s.x + .3; a.z = s.z + 1; const p = B.place(a, s.k, s.x, s.z, s.r); if (typeof p === 'string') out.push(s.k + ': ' + p); }
    const P = Object.values(o.W.pieces).filter((p) => p.plot === a.plot); for (const p of P) if (p.k === 'wall' && p.x > spot[0]) { a.x = p.x; a.z = p.z; B.upgrade(a, p); }
    a.x = spot[0]; a.z = spot[1] + 6; a.yaw = Math.PI; out.push('pieces ' + P.length + ' all ' + Object.keys(o.W.pieces).length + ' ' + JSON.stringify(o.cost())); window.__spot = spot; return out;
  });
  console.log(r.join('\n')); await sleep(1500); await shot('hut-1');
  await page.evaluate(() => { const o = __off, a = o.G.player; a.x = __spot[0] + 8; o.G.building = 'foundation'; }); await sleep(900); await shot('hut-ghost'); console.log(await page.evaluate(() => JSON.stringify(__off.mods.base.building)));
  await page.evaluate(() => { const o = __off, a = o.G.player; o.mods.base.setBuilding(''); a.x = __spot[0]; a.z = __spot[1] + 3; a.yaw = Math.PI; }); await sleep(900);
  await page.keyboard.press('KeyE'); await sleep(700); console.log('door open', await page.evaluate(() => Object.values(__off.W.pieces).filter((p) => p.k === 'door' && p.plot === 14).map((p) => p.open).join())); await shot('hut-door');
  await page.evaluate(() => __off.mods.save.write()); await page.reload(); await sleep(1800); await page.evaluate(() => document.getElementById('start')?.click()); await sleep(900);
  console.log('after reload', await page.evaluate(() => Object.values(__off.W.pieces).filter((p) => p.plot === 14).length + ' ' + JSON.stringify(__off.G.player.inv)), 'broken', await page.evaluate(() => [...__off.broken].join())); await page.evaluate(() => { __away(8); }); await sleep(900); console.log(await page.evaluate(() => JSON.stringify(__off.mods.save.away.lines.map((l) => l.s)))); await shot('hut-away');
};
