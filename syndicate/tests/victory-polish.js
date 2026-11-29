// after a win: the takings count up on the results card to their real values; the stands throw things onto the sand after the killing
// blow; and a finisher already seen gets to the results sooner than the first time
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  const win = () => p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99;
    let thrown = 0; const em = G.gfx.emit; G.gfx.emit = function (x, y, z) { if (Math.hypot(x, z) > 9) thrown++; return em.apply(this, arguments); };
    F.forceSit = 'none'; F.forceAlt = null; const r0 = Math.random; Math.random = () => 0.99; try { F.E.hp = 1; F.koEntity(F.E); } finally { Math.random = r0; }
    let t = 0; while (F.active && t++ < 1500) F.update(1 / 30); G.gfx.emit = em; F.forceSit = null; return { frames: t, thrown, early: [...document.querySelectorAll('#panel .rewards b')].map(e => e.textContent).join(' ') }; });
  R.first = await win(); await p.waitForTimeout(80); R.mid = await p.evaluate(() => [...document.querySelectorAll('#panel .rewards b')].map(e => e.textContent).join(' ')); await p.waitForTimeout(1200); R.final = await p.evaluate(() => [...document.querySelectorAll('#panel .rewards b')].map(e => e.textContent).join(' '));
  await p.evaluate(() => { const o = document.querySelector('#panel #ok'); o && o.click(); G.ui.close(); }); await p.waitForTimeout(200);
  R.second = await win();
  console.log(JSON.stringify(R));
  const ok = R.first.thrown > 10 && R.mid !== R.final && R.final === R.first.early && R.second.frames < R.first.frames;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
