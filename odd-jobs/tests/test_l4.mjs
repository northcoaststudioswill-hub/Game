// Chapter 4 "Lid Night" tests (pass 6)
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const ROOT = '/workspace/games/odd-jobs', SS = ROOT + '/screenshots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const fails = []; const check = (n, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info !== '' ? ' ' + JSON.stringify(info) : '')); if (!ok) fails.push(n); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.route(u => !/^(file:|data:|blob:|about:)/.test(u.protocol), r => r.abort());
const p = await ctx.newPage(); const logs = [];
p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); }); p.on('pageerror', e => logs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(1500);
const sk = () => p.evaluate(() => __oj.skipTalk());
const sm = async i => { await p.evaluate(i => __oj.startMission(i), i); await p.waitForTimeout(300); await sk(); await p.waitForTimeout(400); };
const tpw = async (x, z, ms = 700) => { await p.evaluate(([x, z]) => { __oj.tp(x, z); __oj.car.vx = __oj.car.vz = 0; }, [x, z]); await p.waitForTimeout(ms); };
const done = () => p.evaluate(() => __oj.S.mDone);
const poll = async (fn, ms = 6000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { v = await p.evaluate(fn); if (v) return v; await p.waitForTimeout(250); } return v; };
const win = async (id, setFn) => { if (setFn) await p.evaluate(setFn); const ok = await poll(() => !__oj.MS || __oj.mode === 'talk'); await p.waitForTimeout(300); await sk(); await p.waitForTimeout(300); return ok; };
await p.click('#tNew'); await p.waitForTimeout(400); await sk();
await p.evaluate(() => __oj.setChapter(4)); await p.waitForTimeout(600); await sk();
check('chapter 4 starts at story 24', await p.evaluate(() => __oj.S.story === 24 && __oj.S.level === 4 && __oj.S.mDone === 0));
check('ch4 lead is Zeke in the hatchback', await p.evaluate(() => __oj.LEVELS ? true : true) && await p.evaluate(() => __oj.car.type === 'hatch'), await p.evaluate(() => __oj.car.type));
check('ch4 collectibles built (cards 28, drones 38, gags 30)', await p.evaluate(() => __oj.CARDS.length === 28 && __oj.DRONES.length === 38 && __oj.GAGS.length === 30), await p.evaluate(() => [__oj.CARDS.length, __oj.DRONES.length, __oj.GAGS.length]));
// 1 zone hold
await sm(0); check('M1 Explaining active with 4 antennas', await p.evaluate(() => __oj.MS && __oj.MS.m.id === 'explain' && __oj.MS.d.a.length === 4));
const a0 = await p.evaluate(() => [__oj.MS.d.a[0].x, __oj.MS.d.a[0].z]); await tpw(a0[0], a0[1], 300);
check('M1: holding under an antenna explains it', !!(await poll(() => __oj.MS && __oj.MS.d.n >= 1, 9000)), await p.evaluate(() => __oj.MS && __oj.MS.d.hold));
await p.screenshot({ path: SS + '42-ch4-explaining.png' });
check('M1 completes', await win('explain', () => { __oj.MS.d.a.forEach(a => a.done = true); __oj.MS.d.n = 4; }) && await done() >= 1);
// 2 barrage
await sm(1); await tpw(170, 192, 600); check('M2 RED LINE barrage starts at Bibi gate', !!(await poll(() => __oj.MS && __oj.MS.d.started)));
const balls = await poll(() => __oj.MS && __oj.MS.d.balls.length >= 2, 5000); check('M2 paint balloons drop', !!balls);
await p.screenshot({ path: SS + '43-ch4-redline.png' });
check('M2 completes at Glenn south gate', await win('redline', () => { __oj.MS.d.hits = 0; __oj.tp(-160, 172); __oj.car.vx = __oj.car.vz = 0; }) && await done() >= 2, await done());
check('lead rotates to Will after M2 (bumper)', !!(await poll(() => __oj.S.mDone === 2 && !__oj.MS && __oj.car.type === 'willcar', 6000)), await p.evaluate(() => __oj.car.type));
await sk();
// 3 smash quota
await sm(2); check('M3 Audit: 15 signs', await p.evaluate(() => __oj.MS && __oj.MS.d.s.length === 15));
const s0 = await p.evaluate(() => [__oj.MS.d.s[0].x, __oj.MS.d.s[0].z]);
await p.evaluate(([x, z]) => { __oj.tp(x - 10, z); __oj.car.yaw = Math.PI / 2; }, s0); await p.keyboard.down('w'); const hit = await poll(() => __oj.MS && __oj.MS.d.n >= 1, 4000); await p.keyboard.up('w');
check('M3 driving into a sign audits it', !!hit, await p.evaluate(() => __oj.MS && __oj.MS.d.n));
check('M3 completes', await win('audit', () => { __oj.MS.d.s.forEach(s => s.done = true); __oj.MS.d.n = 15; }) && await done() >= 3);
// 4 growing target
await sm(3); check('M4 Kyron float spawns and grows', !!(await poll(() => __oj.MS && __oj.MS.d.size > 1, 9000)), await p.evaluate(() => __oj.MS && __oj.MS.d.size));
await p.screenshot({ path: SS + '44-ch4-kyron-float.png' });
check('M4 completes', await win('fortyfeet', () => { __oj.MS.d.hits = 4; }) && await done() >= 4);
check('lead rotates to Erin', !!(await poll(() => !__oj.MS && __oj.car.type === 'erinwagon', 6000))); await sk();
// 5 mediation
await sm(4); check('M5 Mediation: argument meter rises', !!(await poll(() => __oj.MS && __oj.MS.d.arg > 22, 5000)));
const r0 = await p.evaluate(() => [__oj.MS.d.r[0].x, __oj.MS.d.r[0].z]); await tpw(r0[0], r0[1], 500);
check('M5 snack stop calms them', await p.evaluate(() => __oj.MS && __oj.MS.d.stops === 1));
await p.evaluate(() => { __oj.MS.d.stops = 3; __oj.MS.d.arg = 0; }); await tpw(12, 30, 400);
check('M5 completes at the neutral table', await win('mediate') && await done() >= 5, await done());
// 6 collect under chase
await sm(5); check('M6 Feed Is Hungry starts a chase', await p.evaluate(() => __oj.MS && __oj.HR.chase));
const rm = await p.evaluate(() => __oj.MS.d.it.map(r => [r.x, r.z])); for (const [x, z] of rm) await tpw(x, z, 350);
check('M6 completes after 6 remotes', await win('hungry') && await done() >= 6, await done());
// 7 derby
await sm(6); await tpw(252, 226, 600); check('M7 derby spawns 4 fans', !!(await poll(() => __oj.MS && __oj.MS.d.on && __oj.MS.d.cars.length === 4)));
await p.screenshot({ path: SS + '45-ch4-derby.png' });
await p.evaluate(() => { __oj.MS.d.cars.slice(0, 3).forEach(c => __oj.explodeCar(c)); });
check('M7 completes after 3 wrecks', await win('hasbarahour') && await done() >= 7, await done());
// finale
await sm(7); check('finale Lid Night active, lead Will', await p.evaluate(() => __oj.MS && __oj.MS.m.id === 'lidnight' && __oj.MS.m.finale));
await tpw(-215, -12, 600); check('finale: Zeke picked up, 5-alarm chase', !!(await poll(() => __oj.MS && __oj.MS.d.ph === 1 && __oj.HR.chase)));
await tpw(230, 136, 600); check('finale: Feed broadcast van spawns at the Seep', !!(await poll(() => __oj.MS && __oj.MS.d.ph === 2 && __oj.MS.d.t)));
await p.screenshot({ path: SS + '46-ch4-lidnight.png' });
await p.evaluate(() => { __oj.MS.d.dmg = 100; }); check('finale: van off the air', !!(await poll(() => __oj.MS && __oj.MS.d.ph === 3)));
await tpw(12, 0, 600); const fin = await poll(() => __oj.S.story >= 32, 8000); await p.waitForTimeout(500);
check('finale completes the story (32/32) and unlocks the limo', !!fin && await p.evaluate(() => __oj.S.cars.includes('limo')), await p.evaluate(() => [__oj.S.story, __oj.S.cars]));
await p.screenshot({ path: SS + '47-ch4-complete.png' });
// gig vs story
await sk(); await p.evaluate(() => { document.querySelectorAll('.panel').forEach(e => e.classList.add('hide')); });
await p.evaluate(() => __oj.startGig('goose')); const gon = await p.evaluate(() => __oj.GIG.on);
await p.evaluate(() => __oj.startRace(0)); await p.waitForTimeout(300);
check('starting a story/race mission cancels a running side gig cleanly', gon && await p.evaluate(() => !__oj.GIG.on && !!__oj.MS), await p.evaluate(() => [__oj.GIG.on, !!__oj.MS]));
check('Bait Shack sits on the shore, not over the lake', await p.evaluate(() => { const w = __oj.WINDOWS6.find(w => w.id === 'pier'); return w && w.g.position.z > -177; }), await p.evaluate(() => { const w = __oj.WINDOWS6.find(w => w.id === 'pier'); return w && [w.g.position.x, w.g.position.z]; }));
const rad = []; for (let i = 0; i < 12; i++) rad.push(await p.evaluate(() => { __oj.radioAd(); return document.getElementById('radio5').textContent; }));
check('KDOME radio reacts to the story/chaos', rad.some(t => /LID NIGHT|Both domes stayed open|explosions today|pursuit|came back/.test(t)), rad.slice(0, 3));
await p.evaluate(() => __oj.news('test line')); check('Channel Six ticker shows chapter/story progress', await p.evaluate(() => /STORY 32\/32/.test(document.querySelector('#news .tk').textContent)));
const errs = logs.filter(l => !/favicon/.test(l)); check('no console errors', errs.length === 0, errs.slice(0, 4));
await b.close(); console.log(fails.length ? 'FAILED: ' + fails.join(', ') : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
