// David has ten pieces to tell now, five more after the first five; they come out one at a time, in order, then stop; and his revive
// lines have grown for both the signed and the unsigned
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  const R = await p.evaluate(() => { const st = G.state, O = G.oracle; st.davidLore = 0; const got = []; let q; while ((q = O.loreNext(st))) got.push(q[0].slice(0, 30)); return { n: O.lore(st).length, got: got.length, distinct: new Set(got).size, sixth: got[5], tenth: got[9], after: O.loreNext(st) }; });
  console.log(JSON.stringify(R));
  const ok = R.n === 10 && R.got === 10 && R.distinct === 10 && /clocks/.test(R.sixth) && R.after === null;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
