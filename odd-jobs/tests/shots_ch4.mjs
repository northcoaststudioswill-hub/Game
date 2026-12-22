import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const ROOT = '/workspace/games/odd-jobs', SS = ROOT + '/screenshots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.route(u => !/^(file:|data:|blob:|about:)/.test(u.protocol), r => r.abort());
const p = await ctx.newPage(); await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(1500);
const sk = () => p.evaluate(() => __oj.skipTalk());
await p.click('#tNew'); await p.waitForTimeout(400); await sk(); await p.evaluate(() => __oj.setChapter(4)); await p.waitForTimeout(600); await sk();
// bait shack
const w = await p.evaluate(() => { const w = __oj.WINDOWS6.find(w => w.id === 'pier'); return [w.g.position.x, w.g.position.z, w.g.rotation.y]; });
await p.evaluate(([x, z, ry]) => { __oj.tp(x + Math.sin(ry) * 9, z + Math.cos(ry) * 9); }, w); await p.waitForTimeout(300);
await p.evaluate(([x, z, ry]) => { __oj.car.yaw = ry + Math.PI; __oj.car.vx = __oj.car.vz = 0; }, w); await p.waitForTimeout(1500); await p.screenshot({ path: SS + '48-bait-shack-shore.png' });
// redline balloons
await p.evaluate(() => __oj.startMission(1)); await p.waitForTimeout(300); await sk(); await p.evaluate(() => { __oj.tp(170, 192); __oj.car.yaw = Math.PI; }); await p.waitForTimeout(800);
await p.keyboard.down('w'); await p.waitForTimeout(2600); await p.screenshot({ path: SS + '43-ch4-redline.png' }); await p.keyboard.up('w');
// kyron float
await p.evaluate(() => { __oj.MS && (__oj.MS.d.hits = 0); }); await p.evaluate(() => __oj.startMission(3)); await p.waitForTimeout(300); await sk();
await p.waitForTimeout(5000); await p.evaluate(() => { const c = __oj.MS.d.t; __oj.tp(c.x - Math.sin(c.yaw) * 14, c.z - Math.cos(c.yaw) * 14); __oj.car.yaw = c.yaw; __oj.car.vx = __oj.car.vz = 0; }); await p.waitForTimeout(900); await p.screenshot({ path: SS + '44-ch4-kyron-float.png' });
await p.evaluate(() => { if (__oj.MS) __oj.MS.d.hits = 4; }); await p.waitForTimeout(800); await sk(); await p.waitForTimeout(4000); await sk();
await p.evaluate(() => __oj.startMission(6)); await p.waitForTimeout(300); await sk(); await p.waitForTimeout(3500); await p.evaluate(() => { __oj.tp(252, 205); __oj.car.yaw = 0; __oj.car.vx = __oj.car.vz = 0; }); await p.waitForTimeout(3500); await p.screenshot({ path: SS + '45-ch4-derby.png' });
await b.close();