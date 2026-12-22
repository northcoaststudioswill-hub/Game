// Playwright smoke + drive + mission tests and screenshots for ODD JOBS
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
import fs from 'fs';
const ROOT = '/workspace/games/odd-jobs', SS = ROOT + '/screenshots/';
fs.mkdirSync(SS, { recursive: true });
const URL = 'file://' + ROOT + '/index.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const fails = []; const check = (n, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info !== '' ? ' ' + JSON.stringify(info) : '')); if (!ok) fails.push(n); };
async function mk(vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 });
  const ext = []; await ctx.route(u => !/^(file:|data:|blob:|about:)/.test(u.protocol), r => { ext.push(r.request().url()); r.abort(); });
  const p = await ctx.newPage(); const logs = [];
  p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); }); p.on('pageerror', e => logs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await p.goto(URL); await p.waitForTimeout(1500);
  return { ctx, p, logs, ext };
}
const hold = async (p, key, ms) => { await p.keyboard.down(key); await p.waitForTimeout(ms); await p.keyboard.up(key); };
// ---------- desktop ----------
{
  const { ctx, p, logs, ext } = await mk({ width: 1280, height: 800 });
  await p.screenshot({ path: SS + '01-title.png' });
  await p.click('#tNew'); await p.waitForTimeout(500);
  check('intro dialogue opens', await p.evaluate(() => __oj.mode === 'talk'));
  await p.evaluate(() => __oj.skipTalk());
  await hold(p, 'KeyW', 800);
  check('walks on foot', await p.evaluate(() => Math.hypot(__oj.P.x + 212, __oj.P.z + 9) > 1), await p.evaluate(() => [__oj.P.x, __oj.P.z]));
  await p.keyboard.press('Space'); let jy = 0; for (let i = 0; i < 8; i++) { await p.waitForTimeout(50); jy = Math.max(jy, await p.evaluate(() => __oj.P.y)); }
  check('jumps', jy > 0.3, jy);
  await p.waitForTimeout(800);
  await p.evaluate(() => { __oj.tp(__oj.car.x + 2, __oj.car.z); }); await p.waitForTimeout(100);
  await p.keyboard.press('KeyE'); let inCar = false; for (let i = 0; i < 12 && !inCar; i++) { await p.waitForTimeout(200); inCar = await p.evaluate(() => !__oj.P.onFoot); }
  check('enters car with E', inCar);
  const p0 = await p.evaluate(() => [__oj.car.x, __oj.car.z]);
  await hold(p, 'KeyW', 2500);
  const sp = await p.evaluate(() => Math.hypot(__oj.car.vx, __oj.car.vz));
  const p1 = await p.evaluate(() => [__oj.car.x, __oj.car.z]);
  check('car moves', Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 8, { p0, p1, sp });
  await p.screenshot({ path: SS + '02-driving.png' });
  // smash props for coins + hit&run
  const before = await p.evaluate(() => __oj.S.smashed);
  await p.evaluate(() => { const pr = __oj.PROPS.find(q => !q.broken && q.type !== 'boulder' && q.id > 20); __oj.tp(pr.x, pr.z - 8, 0); __oj.car.vz = 20; });
  let sm0 = false; for (let i = 0; i < 12 && !sm0; i++) { await p.waitForTimeout(250); sm0 = await p.evaluate(b0 => __oj.S.smashed > b0, before); }
  check('prop smashed', sm0);
  await p.waitForTimeout(1500);
  check('coins collected', await p.evaluate(() => __oj.S.coins > 0), await p.evaluate(() => __oj.S.coins));
  // mission 1: drive the race-to-spot via teleports
  await p.evaluate(() => __oj.startMission(0)); await p.waitForTimeout(300);
  check('mission 1 running', await p.evaluate(() => __oj.MS && __oj.MS.m.id === 'pate'));
  await p.screenshot({ path: SS + '03-mission-pate.png' });
  await p.evaluate(() => __oj.tp(-110, 22)); await p.waitForTimeout(300);
  check('mission stage advances', await p.evaluate(() => __oj.MS && __oj.MS.d.stage === 1));
  await p.evaluate(() => __oj.tp(-205, 24)); await p.waitForTimeout(300);
  check('mission 1 completes', await p.evaluate(() => __oj.S.mDone >= 1 && !__oj.MS));
  await p.evaluate(() => __oj.skipTalk());
  // mission 2: wreck target
  await p.evaluate(() => __oj.startMission(1)); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = __oj.MS.d.t; __oj.tp(t.x - Math.sin(t.yaw) * 10, t.z - Math.cos(t.yaw) * 10, t.yaw); });
  await hold(p, 'KeyW', 1200);
  await p.screenshot({ path: SS + '04-wreck-chase.png' });
  check('wreck mission target exists', await p.evaluate(() => !!(__oj.MS && __oj.MS.d.t)));
  await p.evaluate(() => { __oj.MS.d.dmg = 100; }); await p.waitForTimeout(300);
  check('mission 2 completes', await p.evaluate(() => __oj.S.mDone >= 2));
  await p.evaluate(() => __oj.skipTalk());
  // all story missions start + finale
  for (let i = 2; i < 8; i++) { await p.evaluate(i => __oj.startMission(i), i); await p.waitForTimeout(400); const ok = await p.evaluate(() => !!__oj.MS); const id = await p.evaluate(() => __oj.MS && __oj.MS.m.id); check('mission ' + (i + 1) + ' starts (' + id + ')', ok); if (i === 3) await p.screenshot({ path: SS + '05-tail-mayor.png' }); if (i === 5) { await p.waitForTimeout(2500); await p.screenshot({ path: SS + '06-todd-chase.png' }); check('escape mission spawns cops', await p.evaluate(() => __oj.HR.cops.length === 2)); } if (i === 7) { await p.waitForTimeout(1200); await p.screenshot({ path: SS + '07-finale-night.png' }); } await p.evaluate(() => { __oj.win(); }); await p.waitForTimeout(200); await p.evaluate(() => __oj.skipTalk()); }
  check('chapter 1 complete, Will takes over in the same world', await p.evaluate(() => __oj.S.story === 8 && __oj.S.level === 2), await p.evaluate(() => __oj.S.story));
  await p.evaluate(() => __oj.closePanel());
  // hit & run chase from chaos
  await p.evaluate(() => { __oj.setHR(100); }); await p.waitForTimeout(1500);
  check('hit & run starts Todd chase', await p.evaluate(() => __oj.HR.chase && __oj.HR.cops.length === 2));
  // races
  await p.evaluate(() => __oj.startRace(0)); await p.waitForTimeout(800);
  check('street race runs with 3 rivals', await p.evaluate(() => __oj.MS && __oj.MS.d.opps.length === 3));
  await hold(p, 'KeyW', 1500); await p.screenshot({ path: SS + '08-street-race.png' });
  await p.evaluate(() => __oj.win()); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => __oj.carShop('garage')); await p.waitForTimeout(300); await p.screenshot({ path: SS + '09-garage.png' });
  await p.evaluate(() => { __oj.closePanel(); __oj.showMap(); }); await p.waitForTimeout(300); await p.screenshot({ path: SS + '10-map.png' });
  await p.evaluate(() => __oj.closePanel());
  check('save written', await p.evaluate(() => !!localStorage.getItem('oddjobs_world_v1')));
  check('desktop: no console errors', logs.length === 0, logs.slice(0, 5));
  check('desktop: no network requests', ext.length === 0, ext.slice(0, 5));
  await ctx.close();
}
// ---------- phone ----------
for (const [name, vp] of [['phone-portrait', { width: 390, height: 844 }], ['phone-landscape', { width: 844, height: 390 }]]) {
  const { ctx, p, logs, ext } = await mk(vp, true);
  await p.tap('#tNew'); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
  check(name + ': touch controls visible', await p.evaluate(() => !document.getElementById('touch').classList.contains('hide')));
  await p.evaluate(() => { __oj.tp(__oj.car.x + 2, __oj.car.z); }); await p.waitForTimeout(100);
  await p.tap('#bAct'); await p.waitForTimeout(200);
  check(name + ': ACT enters car', await p.evaluate(() => !__oj.P.onFoot));
  const box = await p.locator('#bGas').boundingBox();
  await p.evaluate(() => { const b = document.getElementById('bGas'); b.dispatchEvent(new TouchEvent('touchstart', { cancelable: true, bubbles: true, touches: [], changedTouches: [] })); });
  await p.waitForTimeout(1800);
  check(name + ': GAS drives', await p.evaluate(() => Math.hypot(__oj.car.vx, __oj.car.vz) > 5));
  await p.evaluate(() => __oj.startMission(2)); await p.waitForTimeout(800);
  await p.screenshot({ path: SS + '11-' + name + '.png' });
  const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
  check(name + ': no scrolling', !over);
  check(name + ': no console errors', logs.length === 0, logs.slice(0, 5));
  check(name + ': no network', ext.length === 0);
  await ctx.close();
}
await b.close();
console.log(fails.length ? 'FAILED: ' + fails.join(', ') : 'ALL PASS');
process.exit(fails.length ? 1 : 0);
