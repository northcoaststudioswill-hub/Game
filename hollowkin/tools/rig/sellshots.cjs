const { chromium } = require('playwright');
require('fs').mkdirSync(__dirname + '/shots/sell', { recursive: true }); const D = __dirname + '/shots/sell/';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file:///home/user/Game/hollowkin/index.html');
  await p.waitForSelector('#menu.show', { timeout: 120000 }); await p.waitForTimeout(4000);
  await p.screenshot({ path: D + 'title.png' });
  await p.click('button[data-act=new]'); await p.waitForTimeout(500);
  await p.screenshot({ path: D + 'newcolony.png' });
  await p.click('#nc-go');
  await p.waitForSelector('#hud:not(.hidden)', { timeout: 120000 }); await p.waitForTimeout(4000);
  const hud = (on) => p.evaluate((on) => { for (const e of document.querySelectorAll('#hud,#perf,#toasts,#tip,#lockhint,.toast')) e.style.visibility = on ? '' : 'hidden'; }, on);
  const look = async (name, yaw, pitch, dist, on) => {
    await p.evaluate(({ yaw, pitch, dist }) => { const g = window.game; g.tpCam.yaw = yaw; g.tpCam.pitch = pitch; if (dist) g.tpCam.distTarget = dist; }, { yaw, pitch, dist });
    await hud(on); await p.waitForTimeout(2500); await p.screenshot({ path: D + name + '.png' });
  };
  await look('hud', 0.4, 0.3, 0, true);
  for (const [i, y] of [0, 1.6, 3.1, 4.7].entries()) await look('start' + i, y, 0.22, 5, false);
  // let the colony live for ~25 minutes of sim time
  const t0 = Date.now();
  for (let k = 0; k < 30; k++) await p.evaluate(() => { const s = window.game.sim; for (let i = 0; i < 1000; i++) s.step(); });
  console.log('advance ms', Date.now() - t0);
  await p.waitForTimeout(5000);
  const info = await p.evaluate(() => { const s = window.game.sim; return { min: (s.time / 60).toFixed(1), kin: s.livingCount(), st: s.structures.map((x) => x.type + ':' + (x.stage ?? x.state ?? '')).join(' '), glass: s.creatures.filter((c) => c.alive && c.pos.x > 68).length }; });
  console.log(JSON.stringify(info));
  // possess different kin for varied shots
  const kin = await p.evaluate(() => window.game.sim.creatures.filter((c) => c.alive).map((c) => ({ id: c.id, x: +c.pos.x.toFixed(1), y: +c.pos.y.toFixed(1), z: +c.pos.z.toFixed(1) })));
  console.log(JSON.stringify(kin));
  const pick = [...kin].sort((a, b) => b.x - a.x).slice(0, 2).concat([...kin].sort((a, b) => a.x - b.x).slice(0, 1));
  for (const [j, k] of pick.entries()) {
    await p.evaluate((id) => { const g = window.game; const c = g.sim.creatures.find((x) => x.id === id); g.player.possess(c); g.snapCamera(c); }, k.id);
    await p.waitForTimeout(1500);
    for (const [i, y] of [0, 2.1, 4.2].entries()) await look(`kin${j}-${i}`, y, 0.24, 5.5, false);
  }
  await hud(true);
  await p.click('#hud-buttons button[data-act=manage]').catch((e) => console.log('manage click', e.message));
  await p.waitForTimeout(2000);
  for (const [i, xr] of [false, true].entries()) {
    await p.evaluate((xr) => { const m = window.game.manageCam; m.focusTarget.set(50, 12, 32); m.focus.copy(m.focusTarget); m.distTarget = m.dist = 60; m.pitch = 0.7; m.yaw = 0.5; const x = document.getElementById('m-xray'); x.checked = xr; x.dispatchEvent(new Event('change')); }, xr);
    await p.waitForTimeout(3500); await p.screenshot({ path: D + 'colony' + i + '.png' });
  }
  await p.evaluate(() => { const m = window.game.manageCam; m.focusTarget.set(46, 13, 32); m.focus.copy(m.focusTarget); m.distTarget = m.dist = 26; m.pitch = 0.55; m.yaw = 2.2; const x = document.getElementById('m-xray'); x.checked = false; x.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(3500); await p.screenshot({ path: D + 'colony2.png' });
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
