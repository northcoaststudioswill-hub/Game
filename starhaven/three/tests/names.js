// Starhaven 3D Chapter 1: catching the names still glowing in the ash and giving each back to whoever lost it (their
// street wakes), the first mural (stars placed by her hand), and its name. Usage: node starhaven/three/tests/names.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/lamps'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a).catch(() => null);
  const shot = n => page.screenshot({ path: `${out}/${n}.png` }).catch(() => {});
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f, a).catch(() => false)) return true; await page.waitForTimeout(150); } return false; };
  const log = {};
  await ev(() => { SH.test.auto = true; SH.test.hold = 10; SH.test.pageHold = 30; SH.test.fast = true; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev(() => SH.story.jumpCh1()); await until(() => SH.story.lead != null && !SH.story.busy, 120000);
  // straight to the square
  await ev(() => { const c = SH.actors.npcs.find(n => n.id === 'caelum'), p = SH.actors.player; SH.story.lead = 5; c.walkTo = null; c.pos.set(500, 0, 38); p.pos.set(500, 0, 35); });
  await until(() => SH.flags.ch1Square && !SH.story.busy, 40000); await ev(() => { SH.test.hold = 30; });
  const OWN = ['dusk1', 'dusk2', 'dusk3', 'dusk4'];
  for (let i = 0; i < 4; i++) {
    if (i === 0) { await ev(() => { const n = SH.star.names[0], p = SH.actors.player; p.pos.set(n.g.position.x - 1, 0, n.g.position.z - 3.5); p.yaw = 0.3; SH.cam.snapBehind(); }); await page.waitForTimeout(900); await shot('01-a-name-glowing'); }
    await ev((i) => { const n = SH.star.names[i], p = SH.actors.player; SH.test.hold = i === 0 ? 700 : 30; p.pos.set(n.g.position.x, 0, n.g.position.z); }, i);
    await until((i) => SH.story.carry && SH.story.carry.has(i) && !SH.story.busy, 30000, i);
    if (i === 0) { await page.waitForTimeout(500); await shot('02-carrying'); }
    await ev(([i, id]) => { const n = SH.actors.npcs.find(q => q.id === id), p = SH.actors.player; p.pos.set(n.pos.x + Math.sin(n.yaw) * 1.4, 0, n.pos.z + Math.cos(n.yaw) * 1.4); SH.cam.snapBehind(); SH.test.step(2); SH.story.interact(); }, [i, OWN[i]]);
    if (i === 0) { await until(() => document.getElementById('d-name').textContent === 'TAMSIN', 20000); await page.waitForTimeout(300); await shot('03-tamsin'); }
    await until(() => !SH.story.busy, 40000);
  }
  log.given = await ev(() => SH.story.given); log.lit = await ev(() => SH.star.lamps.filter(l => l.lit).length);
  await ev(() => { const p = SH.actors.player; p.pos.set(500, 0, -30); p.yaw = 0; SH.cam.snapBehind(); SH.cam.yaw = 0; document.getElementById('hud').style.visibility = 'hidden'; }); await page.waitForTimeout(1200); await shot('04-road-woken');
  await ev(() => { document.getElementById('hud').style.visibility = ''; const p = SH.actors.player; p.pos.set(500, 0, 47.5); p.yaw = 0; SH.cam.snapBehind(); SH.test.hold = 30; SH.test.choice = 1; SH.story.interact(); });
  await until(() => SH.story.busy && SH.cam.mode === 'cine' && SH.actors.player.pose === 'cheer', 30000); await page.waitForTimeout(1200); await shot('05-mural-painting'); await page.waitForTimeout(2600); await shot('05b-mural-lifting');
  await until(() => SH.flags.mural, 20000); await page.waitForTimeout(600); await shot('06-mural-done');
  await until(() => SH.flags.muralName, 30000); log.mural = await ev(() => SH.flags.mural); log.name = await ev(() => SH.flags.muralName);
  await ev(() => { SH.test.hold = 1500; }); await page.waitForTimeout(800); await shot('07-after');
  console.log(JSON.stringify(log)); console.log('errors', errs.slice(0, 6)); await b.close();
})();
