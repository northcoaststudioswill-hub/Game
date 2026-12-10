// phone pass from the touch playtest: top-bar buttons and the pause pill are fingertip-sized, place names do not sit under the objective
// line, and the title fits a phone held on its side
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [], R = {};
  const ctx = await b.newContext({ ...devices['iPhone 13'] }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 30; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.evaluate(() => { document.getElementById('bNew').click(); G.cine.skip(); }); await p.waitForTimeout(600); await p.evaluate(() => document.getElementById('go').click()); await p.waitForTimeout(400);
  await p.evaluate(() => { const ok = document.getElementById('ok'); ok && ok.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); }); await p.waitForTimeout(1500);
  R.top = await p.evaluate(() => ['tbPlaces', 'tbMute'].map(id => { const e = document.getElementById(id); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  R.overlap = await p.evaluate(() => { const ob = document.getElementById('objective'); if (!ob || !ob.offsetParent) return 'no objective'; const o = ob.getBoundingClientRect(); return [...document.querySelectorAll('#tags .tag')].filter(t => t.style.display !== 'none' && t.offsetParent && +getComputedStyle(t).opacity > 0.05).map(t => t.getBoundingClientRect()).filter(r => r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top).length; });
  await p.evaluate(() => { G.ui.title(); }); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
  R.land = await p.evaluate(() => [...document.querySelectorAll('.title-wrap .menu button')].map(e => { const r = e.getBoundingClientRect(); return [e.id, Math.round(r.bottom), Math.round(r.height)]; }));
  await p.screenshot({ path: 'tests/phone-pass.png' });
  console.log(JSON.stringify(R));
  const ok = R.top.every(t => t && t[0] >= 44 && t[1] >= 44) && (R.overlap === 0 || R.overlap === 'no objective') && R.land.length >= 4 && R.land.every(x => x[1] <= 390 && x[2] >= 44);
  console.log((ok ? 'PASS' : 'FAIL') + ' ERRORS ' + errs.length, errs.slice(0, 3).join(' | ')); await b.close(); })();
