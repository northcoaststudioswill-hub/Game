// The moments that matter, one shot each. ONLY=a,b picks. From game/: node ../../../infra/playtest.mjs . ../shots --script ../look.mjs
export default async ({ page, shot, sleep }) => {
  const only = process.env.ONLY?.split(','); await sleep(1200); await page.evaluate(() => { if (__off.G.mode === 'title') { document.getElementById('start')?.click(); if (__off.G.mode === 'title') __off.start(); } }); await sleep(500);
  const put = (x, z, tx, tz, pitch = .2) => page.evaluate(async ([x, z, tx, tz, pitch]) => { const n = await import('./js/nav.js'), g = __off.G, p = g.player; __off.tp(x, z); p._cx = x; p._cz = z; p.y = n.heightAt(x, z); p.sand = z < -5; p.hp = p.maxHp; p.yaw = Math.atan2(tx - x, tz - z); const c = __off.mods.camera.cam; c.yaw = p.yaw; c.pitch = pitch; }, [x, z, tx, tz, pitch]);
  const sim = (s) => page.evaluate((s) => { const g = __off.G, p = g.player, x = p.x, z = p.z; p.invuln = true; p.passive = true; __off.sim(s, () => { p.x = x; p.z = z; }); }, s), st = () => page.evaluate(() => { const g = __off.G, t = g.trip; return JSON.stringify({ ph: t.phase, left: t.left | 0, gap: t.gap | 0, place: t.place, night: +t.night.toFixed(2), foes: g.enemies.filter((e) => e.kind !== 'bot').length, broken: [...__off.broken], ...__off.cost() }); });
  const S = {
    leaving: async () => { await put(0, 5, 0, -40); await sim(23.5); }, sea: async () => { await put(0, 40, 0, 0, .3); await sim(12); }, bay: async () => { await put(3, 14, 12, 6, .3); await sim(1); }, bridge: async () => { await put(0, 44, 0, 60, .1); await sim(1); },
    docked: async () => { await sim(80); await put(0, -30, 0, 30, .12); await sim(2); }, town: async () => { await put(0, -40, 0, -80, .15); await sim(.5); },
    missed: async () => { await page.evaluate(() => { __off.trip.left = 0; }); await put(2, -14, 0, 30, .1); await sim(22.6); }, night: async () => { await sim(26); await put(2, -22, 6, -60, .2); await sim(.5); },
  };
  for (const k in S) { if (!only || only.includes(k)) await S[k](); if (!only || only.includes(k)) { await sleep(700); await shot('m-' + k); console.log(k, await st()); } }
};
