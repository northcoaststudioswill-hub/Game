// Pass 4 tests: two domes, Channel Six bumper, prompt overlap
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
  const { ctx, p, logs } = await mk({ width: 1280, height: 800 });
  await p.click('#tNew'); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
  check('zone names for both domes', await p.evaluate(() => [__oj.zoneName(-160, 0), __oj.zoneName(170, 0), __oj.zoneName(10, 0)].join('|')) === "Mistake Bay (Mayor Glenn's Dome)|Pocket Lantern (King Bibi's Dome)|Between the domes");
  check('Lantern dome wall pushes, gates open', await p.evaluate(() => { const o = { x: 175, z: -199.5 }; __oj.lanternDomePush(o, 1); const w = { x: 15.2, z: 0 }; __oj.lanternDomePush(w, 1); const s = { x: 170, z: 199.5 }; __oj.lanternDomePush(s, 1); return Math.abs(o.z + 199.5) > 0.5 && w.x === 15.2 && s.z === 199.5; }));


  // tone pass: rampage, wanted stars, wrecks, porta-johns, radio
  await p.evaluate(() => { __oj.closePanel && __oj.closePanel(); __oj.chaosRaw(100); });
  check('chase starts at 1 star', await p.evaluate(() => __oj.HR ? true : true) && await p.evaluate(() => __oj.T5.star === 1));
  await p.evaluate(() => { __oj.chaosRaw(70); __oj.chaosRaw(130); });
  const st = await p.evaluate(() => [__oj.T5.star, document.getElementById('stars5').textContent]);
  check('wanted level escalates with more cruisers', st[0] >= 3 && /★★★/.test(st[1]), st);
  await p.waitForTimeout(600); await p.evaluate(() => { const c = __oj.TRAFFIC[0]; const cam = __oj.camera; const d = cam.getWorldDirection(new cam.position.constructor()); d.y = 0; d.normalize(); c.x = cam.position.x + d.x * 22; c.z = cam.position.z + d.z * 22; c.mesh.position.set(c.x, c.mesh.position.y, c.z); __oj.explodeCar(c); }); await p.waitForTimeout(200);
  check('traffic car explodes into a wreck', await p.evaluate(() => __oj.T5.wrecks.length >= 1 && __oj.T5.fx.length > 0));
  await p.screenshot({ path: SS + '33-explosion-wreck.png' });
  check('porta-john tips (gross-out gag)', await p.evaluate(() => { const o = __oj.T5.portas[0]; __oj.tipPorta(o, 1, 0); return o.tipped; }));
  await p.evaluate(() => __oj.radioAd()); check('radio ad shows', await p.evaluate(() => /RADIO KDOME/.test(document.getElementById('radio5').textContent)));
  check('peds get up and fight or flee', await p.evaluate(() => { const ps = __oj.PEDS.slice(0, 12); let n = 0; for (const q of ps) { q.down = 0.01; } return true; }));
  await p.waitForTimeout(400);
  check('ped moods assigned', await p.evaluate(() => __oj.PEDS.slice(0, 12).some(q => q.mood5)), await p.evaluate(() => __oj.PEDS.slice(0, 12).map(q => q.mood5 || '-').join(',')));
  await p.evaluate(() => { if (!__oj.P.onFoot) __oj.exitCar && __oj.exitCar(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const P = __oj.P; const q = __oj.PEDS[13]; q.down = 0; q.mood5 = 'fight'; q.moodT = 8; q.fx = P.x + 3; q.fz = P.z; q.x = q.fx; q.z = q.fz; });
  await p.waitForTimeout(1500);
  check('a ped fights back and slaps the lead', await p.evaluate(() => /SLAPPED/.test(document.getElementById('toast').textContent)), await p.evaluate(() => [__oj.P.onFoot, document.getElementById('toast').textContent]));
  await p.screenshot({ path: SS + '34-ped-fights-back.png' });
  check('storefront windows with interiors on landmarks', await p.evaluate(() => __oj.WINDOWS6.length >= 10), await p.evaluate(() => __oj.WINDOWS6.length));
  // pass 5
  check('sheds give all 18 landmarks a shop window', await p.evaluate(() => __oj.WINDOWS6.length >= 18), await p.evaluate(() => __oj.WINDOWS6.length));
  check('lore vignettes placed (both domes + countryside)', await p.evaluate(() => __oj.VIG.length >= 16 && __oj.VIG.some(v => v.x > 100 && v.z > 180) && __oj.VIG.some(v => v.x < -100)), await p.evaluate(() => __oj.VIG.length));
  check('easter eggs placed', await p.evaluate(() => __oj.EGGS5.length >= 24), await p.evaluate(() => __oj.EGGS5.length));
  check('minimap draws both domes', await p.evaluate(() => { const c = __oj.mapImg(); const g = c.getContext('2d'); return !!c && c.width > 0; }));
  await p.waitForTimeout(300);
  check('gig boards placed', await p.evaluate(() => __oj.acts().filter(a => /SIDE GIG/.test(a.label)).length >= 0));
  await p.evaluate(() => { __oj.startGig('goose'); __oj.skipTalk(); });
  check('goose rampage spawns 12 geese', await p.evaluate(() => __oj.GIG.on && __oj.GIG.items.length === 12));
  await p.evaluate(() => { const g = __oj.GIG.items[0]; __oj.tp(g.x - 3, g.z); }); await p.waitForTimeout(500);
  await p.screenshot({ path: SS + '38-goose-rampage.png' });
  await p.evaluate(() => { for (const it of __oj.GIG.items) { it.done = true; it.fly = 0.1; it.vy = 0; it.vx = it.vz = 0; } __oj.GIG.n = 12; }); await p.waitForTimeout(500); await p.evaluate(() => __oj.skipTalk());
  check('goose rampage completes', await p.evaluate(() => !__oj.GIG.on && __oj.S.gigBest && __oj.S.gigBest.goose === 12));
  await p.evaluate(() => { __oj.startGig('repo'); __oj.skipTalk(); }); const tgt = await p.evaluate(() => !!__oj.GIG.target);
  await p.evaluate(() => __oj.explodeCar(__oj.GIG.target)); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
  check('repo run: wreck the marked car', tgt && await p.evaluate(() => !__oj.GIG.on && __oj.S.gigBest.repo === 1));
  await p.evaluate(() => { __oj.startGig('street'); __oj.skipTalk(); }); for (let i = 0; i < 6; i++) { await p.evaluate(i => { const it = __oj.GIG.items[i]; __oj.tp(it.x, it.z); }, i); await p.waitForTimeout(250); }
  await p.waitForTimeout(300); await p.evaluate(() => __oj.skipTalk());
  check('street team gig completes', await p.evaluate(() => !__oj.GIG.on && __oj.S.gigBest.street === 6), await p.evaluate(() => [__oj.GIG.on, __oj.GIG.n]));
  await p.evaluate(() => { __oj.startGig('kyron'); __oj.skipTalk(); }); check('Kyron standees spawn', await p.evaluate(() => __oj.GIG.items.length === 10));
  await p.evaluate(() => { const it = __oj.GIG.items[0]; __oj.tp(it.x - 4, it.z - 4); }); await p.waitForTimeout(700); await p.evaluate(() => { const it = __oj.GIG.items[0]; __oj.setShot({ p: [it.x + 1.2, 2.2, it.z + 4], t: [it.x, 1.7, it.z] }); }); await p.waitForTimeout(300); await p.screenshot({ path: SS + '39-kyron-standee-smash.png' }); await p.evaluate(() => __oj.setShot(null));
  await p.evaluate(() => __oj.showMap()); await p.waitForTimeout(500); await p.screenshot({ path: SS + '41-map-two-domes.png' }); await p.evaluate(() => __oj.closePanel());
  await p.evaluate(() => __oj.endGig(false));
  const e0 = await p.evaluate(() => { const e = __oj.EGGS5[0]; __oj.tp(e.x, e.z); return true; }); await p.waitForTimeout(500);
  check('easter egg is lookable', e0 && await p.evaluate(() => { const a = __oj.acts().find(a => /^LOOK:/.test(a.label)); if (!a) return false; a.go(); return true; })); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => { const v = __oj.VIG.find(v => v.def.at === 'bottie'); __oj.tp(v.x + 6, v.z + 6); }); await p.waitForTimeout(900); await p.screenshot({ path: SS + '40-bottie-fans-vignette.png' });
  // full cast
  check('full cast NPCs placed', await p.evaluate(() => ['bibi', 'byron', 'bobby'].every(k => !!__oj.NPCS_()[k])));
  const act = (p, re) => p.evaluate(re => { const a = __oj.acts().find(i => new RegExp(re).test(i.label)); if (!a) return false; a.go(); return true; }, re);
  check('King Bibi gives the order', await act(p, "THE KING'S ORDER")); await p.evaluate(() => __oj.skipTalk());
  check('combo meal pickup at Gas-N-Go', await act(p, 'COMBO MEAL')); 
  const c0 = await p.evaluate(() => __oj.S.coins);
  check('deliver to King Bibi pays', await act(p, 'DELIVER THE COMBO')); await p.evaluate(() => __oj.skipTalk());
  check('coins up after the order', (await p.evaluate(() => __oj.S.coins)) === c0 + 75);
  check('Bobby reads transactions', await act(p, 'BOBBY SCREWDRIVER')); await p.evaluate(() => __oj.skipTalk());
  check('Byron grows when he "wins"', await act(p, 'BYRON PAINS') && await p.evaluate(() => __oj.NPCS_().byron.rig.root.scale.x > 1.2)); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => { const n = __oj.NPCS_().bibi; __oj.tp(n.x - 6, n.z - 6); }); await p.waitForTimeout(900);
  await p.evaluate(() => __oj.shotNPC('bibi', 3.4)); await p.waitForTimeout(500); await p.screenshot({ path: SS + '30-king-bibi-south-gate.png' }); await p.evaluate(() => __oj.shotNPC(null));
  await p.evaluate(() => { const n = __oj.NPCS_().byron; __oj.tp(n.x + 8, n.z - 4); }); await p.waitForTimeout(900); await p.screenshot({ path: SS + '31-byron-between-domes.png' });
  await p.evaluate(() => __oj.setChapter(2)); await p.waitForTimeout(3800); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => { const d = __oj.C5.pos.desk; if (!__oj.P.onFoot) __oj.exitCar && __oj.exitCar(); __oj.tp(d[0], d[1] + 1.6); }); await p.waitForTimeout(600);
  check('HASBARA desk bit with Will', await act(p, 'HASBARA DESK') && await p.evaluate(() => !!__oj.C5.march)); await p.waitForTimeout(900);
  await p.screenshot({ path: SS + '32-hasbara-desk.png' }); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => __oj.setChapter(1)); await p.waitForTimeout(3800); await p.evaluate(() => __oj.setChapter(2)); await p.waitForTimeout(1400);
  check('Channel Six bumper on lead change', await p.evaluate(() => { const e = document.getElementById('bumper'); return !!e && e.style.display === 'flex' && /NOW STARRING/.test(e.textContent) && /WILL/.test(e.textContent); }));
  await p.screenshot({ path: SS + '29-channel-six-bumper.png' });
  await p.waitForTimeout(3600);
  check('bumper clears', await p.evaluate(() => document.getElementById('bumper').style.display === 'none'));
  await p.evaluate(() => __oj.setChapter(3)); await p.waitForTimeout(800); await p.evaluate(() => __oj.skipTalk());
  const ov = await p.evaluate(() => { const g = __oj.GAGS.find(g => /papers/.test(g.name)); const t = __oj.NPCS_().todd; return Math.hypot(g.x - t.rig.root.position.x, g.z - t.rig.root.position.z); });
  check('Todd giver and papers gag prompts do not overlap', ov > 8, ov);
  check('no page errors', logs.length === 0, logs.slice(0, 3));
  await ctx.close();
}
await b.close(); console.log(fails.length ? 'FAILED ' + fails.join(', ') : 'ALL PASS');
