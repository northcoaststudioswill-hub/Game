// a defeat says what did it: the move that did most of the damage, its share, and one piece of advice about that move
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  const lose = (heavy) => p.evaluate(heavy => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.wins = { grubb: 1 }; G.state.toured = 1; G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); }
    const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99; const ab = Object.assign({}, G.ABILITIES[F.E.basic], heavy ? { heavy: 1, name: 'Overhead Smash' } : {}); F.P.iframe = 0;
    for (let i = 0; i < 4; i++) { F.P.state = 'idle'; F.P.iframe = 0; F.P.guard = 0; F.hitTest(F.E, F.P, ab, {}); }
    F.P.hp = 1; F.koEntity(F.P); let t = 0; while (F.active && t++ < 900) F.update(1 / 30);
    const c = document.querySelector('#panel .cause'); return c ? c.innerText : (document.querySelector('#panel') || {}).innerText.slice(0, 200); }, heavy);
  R.heavy = await lose(true);
  await p.evaluate(() => { const o = document.querySelector('#panel #ok'); o && o.click(); G.ui.close(); if (G.talk) G.talkApi.skip(); for (let i = 0; i < 5 && G.ui.isOpen(); i++) { const b = document.querySelector('#panel .big, #panel #x'); b && b.click(); } G.ui.close(); }); await p.waitForTimeout(300);
  R.basic = await lose(false);
  console.log(JSON.stringify(R));
  const ok = /Overhead Smash/.test(R.heavy) && /cannot be knocked out of/.test(R.heavy) && /%/.test(R.heavy) && /ordinary swings|range|red mark|stuns|winding/.test(R.basic);
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
