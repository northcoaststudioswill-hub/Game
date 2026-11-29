// a gentler on-ramp: the creator's last page asks Blood On/Off; ability text in the creator reads in words, with the dice one press
// away; a new fighter's Guildmaster shows five doors, and the rest appear when there is something behind them
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip');
  R.arts = await p.evaluate(() => { document.querySelector('[data-step="4"]').click(); const t = () => [...document.querySelectorAll('#panel .bopt .g')].map(e => e.textContent).join(' | '); const plain = t(); document.getElementById('dice').click(); const withDice = t(); document.getElementById('dice').click(); return { plainHasDice: /\dd\d/.test(plain), diceShown: /\dd\d/.test(withDice), sample: plain.slice(0, 120) }; });
  R.gore = await p.evaluate(() => { document.querySelector('[data-step="5"]').click(); const g = document.getElementById('gore'); const before = g.textContent; g.click(); const after = document.getElementById('gore').textContent; document.getElementById('go').click(); return { before, after, state: G.state.gore }; });
  await p.evaluate(() => { const o = document.getElementById('ok'); o && o.click(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; });
  const tiles = () => p.evaluate(() => { G.ui.close(); G.ui.sheet(); const t = [...document.querySelectorAll('#panel .gm-tiles > button')].filter(e => e.style.display !== 'none').map(e => (e.querySelector('b') || {}).textContent); G.ui.close(); return t; });
  R.newTiles = await tiles();
  await p.evaluate(() => { const st = G.state; st.wins = { grubb: 1 }; st.hero.level = 3; st.fallen = [{ name: 'Someone' }]; st.respect = 2000; });
  R.laterTiles = await tiles();
  console.log(JSON.stringify(R));
  const ok = !R.arts.plainHasDice && R.arts.diceShown && R.gore.before === 'On' && R.gore.after === 'Off' && R.gore.state === false && R.newTiles.length === 5 && R.laterTiles.length >= 8;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
