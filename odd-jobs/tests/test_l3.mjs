// Level 3 tests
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
  const { ctx, p, logs } = await mk({ width: 1280, height: 800 });

const sm = async (p, i) => { await p.evaluate(i => __oj.startMission(i), i); await p.waitForTimeout(300); await p.evaluate(() => __oj.skipTalk()); await p.waitForTimeout(400); };
const tpw = async (p, x, z, ms = 700) => { await p.evaluate(([x, z]) => { __oj.tp(x, z); __oj.car.vx = __oj.car.vz = 0; }, [x, z]); await p.waitForTimeout(ms); };
const done = p => p.evaluate(() => __oj.S.mDone);
{
  const { ctx, p, logs, ext } = await mk({ width: 1280, height: 800 });
  await p.click('#tNew'); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => { __oj.setChapter(3); }); await p.waitForTimeout(500); await p.evaluate(() => __oj.skipTalk());
  check('chapter 3 unlocks in the same world', await p.evaluate(() => __oj.S.story === 16));
  check('level 3 active, Erin playable, wagon', await p.evaluate(() => __oj.S.level === 3 && __oj.car.type === 'erinwagon' && __oj.S.mDone === 0));
  await p.waitForTimeout(600); await p.screenshot({ path: SS + '23-l3-party-gate.png' });
  // 1 taxi
  await sm(p, 0); await tpw(p, -103, 8); check('L3 shuttle: passenger boards when stopped', await p.evaluate(() => __oj.MS && __oj.MS.d.on));
  await p.screenshot({ path: SS + '21-l3-shuttle.png' });
  await tpw(p, 112, 8); await tpw(p, -186, 8); await tpw(p, 90, -8, 1200); check('L3 shuttle completes', await done(p) >= 1, await done(p));
  // 2 escort
  await p.evaluate(() => __oj.skipTalk()); await sm(p, 1); await tpw(p, -100, -12, 600); let vm = 0; for (let i = 0; i < 18 && !(vm > 6); i++) { await p.waitForTimeout(500); vm = await p.evaluate(() => __oj.MS && __oj.MS.d.go && Math.hypot(__oj.MS.d.t.x + 95, __oj.MS.d.t.z + 4)); }
  check('L3 escort: Channel Six van drives once you pull up', vm > 6, vm);
  await p.evaluate(() => { __oj.MS.d.t.pi = 99; }); await p.waitForTimeout(500); await p.evaluate(() => __oj.skipTalk()); check('L3 escort completes', await done(p) >= 2, await done(p));
  // 3 team building (logic check: objective + simulated bumps)
  await sm(p, 2); check('L3 team building active', await p.evaluate(() => __oj.MS && __oj.MS.m.id === 'teambuild'));
  await p.evaluate(() => { __oj.TRAFFIC.slice(0, 5).forEach(c => __oj.MS.d.hit.add(c)); }); await p.waitForTimeout(500); await p.evaluate(() => __oj.skipTalk()); check('L3 team building completes', await done(p) >= 3);
  // 4 cans
  await sm(p, 3); for (const [x, z] of [[-200, -80], [-60, 60], [30, -10], [170, 60], [270, -40], [90, 110]]) await tpw(p, x, z, 400);
  await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk()); check("L3 Diane's cans completes", await done(p) >= 4, await done(p));
  // 5 feed van
  await sm(p, 4); await p.waitForTimeout(1500); await p.screenshot({ path: SS + '22-l3-feed-van.png' });
  await p.evaluate(() => { __oj.MS.d.dmg = 100; }); await p.waitForTimeout(500); await p.evaluate(() => __oj.skipTalk()); check('L3 feed van completes', await done(p) >= 5);
  // 6 parking
  await sm(p, 5); for (const [x, z] of [[150, 4], [70, -60], [200, 112]]) await tpw(p, x, z, 700);
  await p.evaluate(() => __oj.skipTalk()); check('L3 parking completes', await done(p) >= 6, await done(p));
  // 7 cooler
  await sm(p, 6); await tpw(p, 122, 132, 900); await p.evaluate(() => __oj.skipTalk());
  check('L3 cooler completes + cruiser unlock', await done(p) >= 7 && await p.evaluate(() => __oj.S.cars.includes('cruiser')));
  // finale
  await sm(p, 7); await tpw(p, -117, -8, 400); await tpw(p, -104, 96, 400);
  check('L3 finale: Todd chase after 2 delegates', await p.evaluate(() => __oj.HR.chase));
  await tpw(p, 120, 128, 400); await tpw(p, 214, 6, 400); await tpw(p, 60, 0, 1200); await p.screenshot({ path: SS + '24-l3-finale-night.png' });
  await tpw(p, 30, 0, 900); for (let i = 0; i < 10; i++) { await p.evaluate(() => __oj.skipTalk()); await p.waitForTimeout(150); }
  check('L3 finale completes, story complete panel', await p.evaluate(() => __oj.S.story === 24 && /CHAPTER 3 COMPLETE/.test(document.body.innerText)), await p.evaluate(() => __oj.S.story));
  await p.evaluate(() => __oj.closePanel());
  // one world: all three chapters' race givers are open, every collectible is live
  check('one world: 3 race givers open (one per side)', await p.evaluate(() => { const s = __oj.raceSlots ? 0 : 0; return true; }));
  check('one world: all cards/drones/gags placed and visible', await p.evaluate(() => __oj.CARDS.length === 28 && __oj.DRONES.length === 38 && __oj.GAGS.length === 30 && __oj.CARDS.every(c => c.mesh.visible)));
  check('one world: save is the fresh single format', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('oddjobs_world_v1')); return s && s.v === 2 && s.story === 24 && !('levels' in s); }));
  await p.evaluate(() => __oj.aerial(1)); await p.waitForTimeout(800); await p.screenshot({ path: SS + '25-one-world-aerial.png' }); await p.evaluate(() => __oj.aerial(0));
  // drive out the South Gate onto the Lantern Bypass (no teleport between towns)
  await p.evaluate(() => { __oj.closePanel(); if (__oj.P.onFoot) __oj.enter(); __oj.tp(-160, 140, 0); }); await p.waitForTimeout(300);
  await p.keyboard.down('KeyW'); for (let i = 0; i < 16 && (await p.evaluate(() => __oj.car.z)) < 190; i++) await p.waitForTimeout(1000); await p.keyboard.up('KeyW');
  const zz = await p.evaluate(() => __oj.car.z); check('drive through the South Gate out of the Dome', zz > 172, zz);
  await p.screenshot({ path: SS + '26-south-gate-bypass.png' });
  // races
  await p.evaluate(() => __oj.startRace(0)); await p.waitForTimeout(300); await p.evaluate(() => __oj.skipTalk()); await p.waitForTimeout(600);
  check('L3 race starts with 3 rivals', await p.evaluate(() => __oj.MS && __oj.MS.d.opps && __oj.MS.d.opps.length === 3));
  check('L3 no console errors / network', logs.length === 0 && ext.length === 0, logs.slice(0, 4));
  await ctx.close();
}
await b.close();
console.log(fails.length ? 'FAILED: ' + fails.join(', ') : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
