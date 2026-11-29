// Starhaven 3D wood check: the thin ice turns her back, an arrow brings the dead pine down across the creek, she
// walks over on it, and at the den the pale alpha wakes, springs, is beaten, and gives up Father's satchel.
// Usage: node starhaven/three/tests/wood.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/wood'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a);
  const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  const log = {};
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.start(); });
  await until(() => SH.story.ready, 60000);
  // walk into the creek: the ice turns her back
  await ev(() => { const f = SH.world.fallTree, p = SH.actors.player; p.pos.set(f.bx - 2, 0, f.bz + 1.5); p.yaw = Math.PI / 2; SH.cam.snapBehind(); p.auto = { x: f.bx + 9, z: f.bz + 1.5 }; p.autoSpeed = 0.5; });
  await until(() => SH.flags.sawIce, 15000); await ev(() => { SH.test.hold = 900; }); await page.waitForTimeout(500); await shot('01-thin-ice');
  await until(() => !SH.story.busy, 20000); await ev(() => { SH.test.hold = 30; SH.actors.player.auto = null; });
  log.turnedBack = await ev(() => SH.actors.player.pos.x < SH.world.fallTree.bx + 3);
  // lock the knot and shoot it
  await ev(() => { const f = SH.world.fallTree, p = SH.actors.player; p.pos.set(f.bx - 1.5, 0, f.bz + 3.5); p.yaw = Math.PI / 2; SH.cam.snapBehind(); SH.cam.yaw = 1.2; });
  await page.waitForTimeout(600); await shot('02-the-pine');
  await ev(() => { SH.cam.toggleLock(); SH.input.held.bow = true; }); log.locked = await ev(() => !!(SH.cam.lock && SH.cam.lock.isMark));
  await page.waitForTimeout(900); await shot('03-aim-knot');
  await ev(() => { SH.input.held.bow = false; }); await page.waitForTimeout(700); await shot('04-falling');
  log.bridge = await until(() => SH.flags.bridge, 8000); await page.waitForTimeout(600); await shot('05-bridge-cine');
  await until(() => !SH.story.busy, 20000);
  // across on the trunk
  await ev(() => { const f = SH.world.fallTree, p = SH.actors.player; p.pos.set(f.bx + 0.8, 0, f.bz); p.yaw = Math.PI / 2; SH.cam.snapBehind(); SH.cam.yaw = Math.PI / 2 - 0.5; p.auto = { x: f.bx + f.L + 1, z: f.bz }; p.autoSpeed = 0.5; });
  await page.waitForTimeout(2200); await shot('06-crossing'); log.onLogY = await ev(() => SH.actors.player.pos.y);
  await until(() => !SH.actors.player.auto, 15000); log.crossed = await ev(() => SH.actors.player.pos.x > SH.world.fallTree.bx + SH.world.fallTree.L - 1);
  // the den
  await ev(() => { SH.flags.invulnerable = 1; const D = SH.world.den, p = SH.actors.player; p.pos.set(D.x + Math.sin(D.r) * 19, 0, D.z + Math.cos(D.r) * 19); p.yaw = D.r + Math.PI; SH.cam.snapBehind(); });
  await page.waitForTimeout(800); await shot('07-den');
  await ev(() => { const D = SH.world.den, p = SH.actors.player; p.pos.set(D.x + Math.sin(D.r) * 15, 0, D.z + Math.cos(D.r) * 15); SH.cam.snapBehind(); });
  await until(() => SH.actors.wolves.some(w => w.boss && w.aggro), 8000); await page.waitForTimeout(500); await shot('08-alpha-wakes');
  await until(() => SH.actors.wolves.some(w => w.boss && w.state === 'crouch'), 10000); await page.waitForTimeout(250); await shot('09-alpha-springs');
  await until(() => SH.actors.wolves.some(w => w.boss && w.state === 'pant'), 10000); await shot('10-winded');
  await ev(() => { const w = SH.actors.wolves.find(q => q.boss); SH.actors.hurtWolf(w, 3, 1, 0); }); log.hpAfterPantHit = await ev(() => SH.actors.wolves.find(q => q.boss).hp);
  await ev(() => { const w = SH.actors.wolves.find(q => q.boss); SH.actors.hurtWolf(w, 99, 1, 0); });
  await until(() => SH.flags.alphaDown && !SH.story.busy, 20000);
  await ev(() => { const D = SH.world.den, p = SH.actors.player; p.pos.set(D.sx + 1.2, 0, D.sz + 1.2); SH.cam.snapBehind(); SH.test.pageHold = 1500; SH.test.hold = 30; SH.story.interact(); });
  await until(() => document.getElementById('page').classList.contains('show'), 10000); await page.waitForTimeout(300); await shot('11-satchel');
  log.silver = await until(() => SH.flags.silver, 20000);
  console.log(JSON.stringify(log));
  console.log('errors', errs.slice(0, 6)); await b.close();
})();
