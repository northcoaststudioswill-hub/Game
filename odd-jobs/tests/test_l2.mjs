// Level 2 + polish tests (level unlock, Will, all L2 missions, ramps, damage, phone) + screenshots
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const ROOT = '/workspace/games/odd-jobs', SS = ROOT + '/screenshots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const fails = []; const check = (n, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info !== '' ? ' ' + JSON.stringify(info) : '')); if (!ok) fails.push(n); };
async function mk(vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: !!touch, isMobile: !!touch });
  const ext = []; await ctx.route(u => !/^(file:|data:|blob:|about:)/.test(u.protocol), r => { ext.push(r.request().url()); r.abort(); });
  const p = await ctx.newPage(); const logs = [];
  p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); }); p.on('pageerror', e => logs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(1500); return { ctx, p, logs, ext };
}
const hold = async (p, key, ms) => { await p.keyboard.down(key); await p.waitForTimeout(ms); await p.keyboard.up(key); };
{
  const { ctx, p, logs, ext } = await mk({ width: 1280, height: 800 });
  await p.click('#tNew'); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
  // street lore shot on foot near Gas-N-Go
  await p.evaluate(() => { __oj.tp(-96, 8); }); await p.waitForTimeout(800); await p.screenshot({ path: SS + '12-toon-street-lore.png' });
  // level 2 locked until level 1 done
  check('chapter 1 (Zeke) at start, no level select in pause menu', await p.evaluate(() => { __oj.pauseMenu(); const ok = __oj.S.level === 1 && !document.getElementById('mLvl'); __oj.closePanel(); return ok; }));
  await p.evaluate(() => { __oj.S.mDone = 8; __oj.switchStar(); }); await p.waitForTimeout(500); await p.evaluate(() => __oj.skipTalk());
  check('chapter 2 unlocks in place after the Zeke finale', await p.evaluate(() => __oj.S.level === 2 && __oj.S.story === 8));
  check('level 2 active, Will playable', await p.evaluate(() => __oj.S.level === 2 && __oj.car.type === 'willcar' && __oj.S.mDone === 0));
  await p.evaluate(() => { __oj.tp(116, 26); }); await p.waitForTimeout(900);
  await p.screenshot({ path: SS + '13-l2-will-cast-toon.png' });
  // run every L2 mission start, complete some with real conditions
  await p.evaluate(() => __oj.startMission(0)); await p.waitForTimeout(400);
  check('L2 m1 sprouts', await p.evaluate(() => __oj.MS && __oj.MS.m.id === 'sprouts'));
  await p.evaluate(() => { for (const it of __oj.MS.d.items) __oj.tp(it.x, it.z); }); await p.waitForTimeout(100);
  for (let k = 0; k < 16; k++) { const i = k % 8; await p.evaluate(i => { const it = __oj.MS && __oj.MS.d.items[i]; if (it && !it.got) __oj.tp(it.x, it.z); }, i); await p.waitForTimeout(200); }
  check('L2 m1 completes by collecting', await p.evaluate(() => __oj.S.mDone >= 1), await p.evaluate(() => __oj.S.mDone));
  await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => __oj.startMission(1)); await p.waitForTimeout(400);
  await p.evaluate(() => { __oj.tp(160, 30, 0); }); await hold(p, 'KeyW', 700); await p.screenshot({ path: SS + '14-l2-carry-louie.png' });
  for (const [x, z] of [[170, 40], [270, 90], [120, 110]]) { await p.evaluate(([x, z]) => __oj.tp(x, z), [x, z]); await p.waitForTimeout(250); }
  check('L2 louie sniff stops', await p.evaluate(() => __oj.MS && __oj.MS.d.stop === 3), await p.evaluate(() => __oj.MS && __oj.MS.d.stop));
  await p.evaluate(() => __oj.tp(182, -170)); await p.waitForTimeout(300);
  check('L2 louie delivered', await p.evaluate(() => __oj.S.mDone >= 2));
  await p.evaluate(() => __oj.skipTalk());
  // stunt: real ramp jump
  await p.evaluate(() => __oj.startMission(2)); await p.waitForTimeout(300);
  await p.evaluate(() => { const r = __oj.RAMPS[4]; __oj.tp(r[0] - Math.sin(r[2]) * 40, r[1] - Math.cos(r[2]) * 40, r[2]); });
  await p.keyboard.down('KeyW'); let maxY = 0, shot = false;
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(100); const y = await p.evaluate(() => __oj.car.y || 0); maxY = Math.max(maxY, y); if (y > 2.5 && !shot) { shot = true; await p.screenshot({ path: SS + '15-ramp-jump.png' }); } }
  await p.keyboard.up('KeyW'); await p.waitForTimeout(1500);
  check('ramp launches car into the air', maxY > 1.8, maxY);
  check('stunt counts a landed jump', await p.evaluate(() => __oj.MS && __oj.MS.d.n >= 1), await p.evaluate(() => __oj.MS && __oj.MS.d.n));
  await p.evaluate(() => { __oj.win(); }); await p.evaluate(() => __oj.skipTalk());
  for (let i = 3; i < 8; i++) { await p.evaluate(i => __oj.startMission(i), i); await p.waitForTimeout(500); const id = await p.evaluate(() => __oj.MS && __oj.MS.m.id); check('L2 mission ' + (i + 1) + ' starts (' + id + ')', !!id); if (i === 4) { await p.evaluate(() => { const t = __oj.MS.d.t; __oj.tp(t.x - Math.sin(t.yaw) * 9, t.z - Math.cos(t.yaw) * 9, t.yaw); }); await hold(p, 'KeyW', 900); await p.screenshot({ path: SS + '16-l2-bootleg-wreck.png' }); } if (i === 7) { await p.evaluate(() => __oj.tp(230, 136)); await p.waitForTimeout(1500); check('finale starts Todd chase after lens', await p.evaluate(() => __oj.HR.chase)); await p.screenshot({ path: SS + '17-l2-finale-night-chase.png' }); } await p.evaluate(() => __oj.win()); await p.waitForTimeout(150); await p.evaluate(() => __oj.skipTalk()); }
  check('L2 complete, story moves on to chapter 3 in place', await p.evaluate(() => __oj.S.story === 16 && __oj.S.level === 3));
  await p.evaluate(() => __oj.closePanel());
  // races L2
  await p.evaluate(() => __oj.startRace(1)); await p.waitForTimeout(600);
  check('L2 race with rivals', await p.evaluate(() => __oj.MS && __oj.MS.d.opps.length === 3)); await hold(p, 'KeyW', 1200);
  await p.evaluate(() => { __oj.win(); __oj.skipTalk(); });
  // damage visuals + repair
  await p.evaluate(() => { __oj.damage(80); }); await hold(p, 'KeyW', 1200);
  check('damaged car smokes + dents', await p.evaluate(() => __oj.car.dmgStage >= 3 && __oj.car.hp < 30), await p.evaluate(() => [__oj.car.dmgStage, __oj.car.hp]));
  await p.screenshot({ path: SS + '18-car-damage-smoke.png' });
  await p.evaluate(() => { __oj.S.coins = 100; __oj.carShop('garage'); }); await p.waitForTimeout(200); await p.click('#pRep'); await p.waitForTimeout(200);
  check('garage repair restores car', await p.evaluate(() => __oj.car.hp === 100 && !__oj.car.dmgStage));
  await p.evaluate(() => __oj.closePanel());
  // save + reload keeps level 2
  await p.evaluate(() => __oj.closePanel()); await p.reload(); await p.waitForTimeout(1500); await p.click('#tContinue'); await p.waitForTimeout(500);
  check('continue resumes the story (fresh single save)', await p.evaluate(() => __oj.S.story === 16 && __oj.S.level === 3));
  check('L2 desktop no console errors', logs.length === 0, logs.slice(0, 4));
  check('L2 desktop no network', ext.length === 0);
  await ctx.close();
}
{
  const { ctx, p, logs } = await mk({ width: 390, height: 844 }, true);
  await p.tap('#tNew'); await p.waitForTimeout(300); await p.evaluate(() => { __oj.skipTalk(); __oj.setChapter(2); __oj.skipTalk(); __oj.startMission(5); });
  await p.waitForTimeout(400); await p.evaluate(() => __oj.tp(220, -22)); await p.waitForTimeout(900);
  const ov = await p.evaluate(() => { const a = document.getElementById('arrow').getBoundingClientRect(), g = document.getElementById('gig').getBoundingClientRect(); return a.top >= g.bottom - 1; });
  check('phone: objective arrow below mission panel', ov);
  await p.screenshot({ path: SS + '19-phone-l2.png' });
  check('phone L2 no console errors', logs.length === 0, logs.slice(0, 4));
  await ctx.close();
}
await b.close();
console.log(fails.length ? 'FAILED: ' + fails.join(', ') : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
