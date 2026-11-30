// David's other vessel: once you are an Enforcer and have met David, Corin Ashvale is waiting in the empty pit the next time you come to the
// market; after that Corin is on the pit's card, off the Ledger, at real stakes; beating them pays and David has a word about it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.before = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); const st = G.state; Object.assign(st, { toured: 1, respect: 4000, wins: { grubb: 2 } }); G.ui.hub(); return null; });
  await p.waitForTimeout(1500); R.noDavid = await p.evaluate(() => ({ met: !!G.state.vesselMet, talk: !!G.talk }));
  await p.evaluate(() => { if (G.talk) G.talkApi.skip(); G.ui.close(); G.state.davidMet = 1; G.ui.hub(); G.ui.close(); }); await p.waitForTimeout(1600);
  R.meet = await p.evaluate(() => { const said = []; for (let k = 0; k < 10 && G.talk; k++) { G.talkApi.next(); said.push((document.querySelector('.tk-text') || {}).textContent || ''); G.talkApi.next(); } if (G.talk) G.talkApi.skip(); return { met: !!G.state.vesselMet, said: said.join(' ').slice(0, 160) }; });
  R.fight = await p.evaluate(() => { G.ui.close(); G.ui.pit(); const b2 = document.querySelector('#vsl'); if (!b2) return 'no row'; b2.click(); const g = document.querySelector('#panel #go'); g && g.click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); }
    const F = G.fight; if (!F.active) return 'no fight'; for (let i = 0; i < 90; i++) F.update(1 / 30); const name = F.E.name, coin0 = G.state.coin; F.E.hp = 1; F.koEntity(F.E); let t = 0; while (F.active && t++ < 1500) F.update(1 / 30);
    return { name, won: (G.state.wins || {}).vessel, coin: G.state.coin - coin0, david: !!document.querySelector('#panel .vessel-david') }; });
  console.log(JSON.stringify(R));
  const ok = !R.noDavid.met && R.meet.met && /vessel|Vessel|other one/i.test(R.meet.said) && R.fight.name === 'Corin Ashvale' && R.fight.won === 1 && R.fight.coin > 100 && R.fight.david;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
