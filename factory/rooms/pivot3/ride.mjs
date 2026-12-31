// The first ninety seconds with real keys: run to the house, ride the wave, hook a neighbour, haul, board, loot, and come down somewhere new.
export default async ({ page, shot, sleep }) => {
  const E = (f, a) => page.evaluate(f, a); await page.setViewportSize({ width: 640, height: 360 }); await sleep(2500); await E(() => { window.__step = .1; __off.start(); }); await sleep(500);
  const st = async (n) => console.log(n.padEnd(14), await E(() => { const o = __off, p = o.G.player, h = o.W.houses[14], L = o.mods.line?.lines || []; const near = Object.values(o.W.houses).filter((q) => q !== h).map((q) => [q.plot, Math.hypot(q.x - h.x, q.z - h.z) | 0]).sort((a, b) => a[1] - b[1])[0]; return JSON.stringify({ t: o.G.t | 0, tide: o.W.tide.name, h: [h.state, h.x | 0, +h.y.toFixed(1), h.z | 0], deck: p.deck, swim: !!p.swim, hp: p.hp | 0, near, lines: L.map((l) => (l.by.name || l.by.id) + ':' + l.state + ':' + JSON.stringify(l.to && (l.to.plot ?? Object.keys(l.to)[0]))).join(), broken: [...o.broken].join() }); }));
  await st('wake'); await page.keyboard.down('KeyW'); for (let i = 0; i < 40; i++) { await sleep(250); if (await E(() => __off.G.player.deck === 14)) break; } await page.keyboard.up('KeyW'); await st('ran');
  if (await E(() => __off.G.player.deck !== 14)) await E(() => __off.mods.house.board(__off.G.player, __off.W.houses[14]));
  for (let i = 0; i < 60 && (await E(() => __off.W.tide.name)) !== 'high'; i++) await sleep(400); await sleep(1500); await st('afloat'); await shot('r1');
  for (let k = 0; k < 6; k++) {
    await E(() => { const o = __off, p = o.G.player, h = o.W.houses[14], q = Object.values(o.W.houses).filter((q) => q !== h).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; window.__q = q.plot; const b = o.mods.house.bounds(q); o.mods.camera.cam.yaw = Math.atan2(b.cx - p.x, b.cz - p.z); o.mods.camera.cam.pitch = .02; }); await sleep(500);
    if (await E(() => { const q = __off.W.houses[__q], p = __off.G.player; return Math.hypot(q.x - p.x, q.z - p.z) < 38; })) { await page.keyboard.down('KeyJ'); await sleep(9000); await page.keyboard.up('KeyJ'); await st('hauled'); await shot('r2'); if (await E(() => __off.G.player.deck != null && __off.G.player.deck !== 14)) break; } else await sleep(1500);
  }
  await st('end'); await shot('r3');
};
