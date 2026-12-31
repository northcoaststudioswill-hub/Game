// Every picture preset, seen running on this machine: ferry leaving, from the beach.
export default async ({ page, shot, sleep }) => {
  await sleep(1200); await page.keyboard.press('Enter'); await sleep(600);
  await page.evaluate(() => { window.__blind = true; __off.G.flags.sailed = true; __off.G.trip.wait = 99; const p = __off.G.player; p.x = 30; p.z = -14; __off.sim(23); __off.mods.camera.cam.yaw = -.5; });
  for (const q of (process.env.Q || 'medium,ultra').split(',')) { await page.evaluate((q) => { __off.mods.post.choose(q); window.__blind = false; }, q); await sleep(9000); let took = 'picture'; try { await shot('g-' + q); } catch { took = 'too slow for a picture here'; } console.log(q, took, await page.evaluate(() => { const b = __off.G.budget?.() || {}; return JSON.stringify({ gfx: __off.G.gfx, now: b.gfx, tris: b.tris, calls: b.calls, ms: b.ms, broken: [...__off.broken] }); })); }
};
