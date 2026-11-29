// blind review round, batch 5: the first time an edge fills, a line says what it does; the pre-fight card says where each missing
// preparation comes from; a shin and then the whole leg count as one limb; Pip does not say "still alive" before the first fight
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('[data-cls=rogue]'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; });
  R.pipBefore = await p.evaluate(() => G.FOLK.pip.hi());
  // the pre-fight card
  R.prep = await p.evaluate(() => { G.ui.close(); G.ui.pit(); document.querySelector('[data-under]').click(); const t = (document.querySelector('#panel .prep-off') || {}).textContent || ''; return t; });
  // into the fight: fill the edge twice, cut a shin then the same leg, then the other arm
  R.fight = await p.evaluate(() => { for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99;
    document.getElementById('toast').textContent = ''; for (let i = 0; i < 3; i++) G.edge.gain(F.P, 'parry'); const t1 = document.getElementById('toast').textContent;
    F.P.edge = 0; document.getElementById('toast').textContent = ''; for (let i = 0; i < 3; i++) G.edge.gain(F.P, 'parry'); const t2 = document.getElementById('toast').textContent;
    const s0 = (G.state.stats || {}).sever || 0; const api = F.eggApi; api.sever(F.E, 'shinL', F.P, 0); api.sever(F.E, 'legL', F.P, 0); api.sever(F.E, 'handR', F.P, 0); const s1 = (G.state.stats || {}).sever || 0;
    return { first: t1, second: t2, limbs: s1 - s0 }; });
  R.pipAfter = await p.evaluate(() => { G.state.wins = { grubb: 1 }; return G.FOLK.pip.hi(); });
  console.log(JSON.stringify(R));
  const ok = /^Openings full: /.test(R.fight.first) && R.fight.second === '' && R.fight.limbs === 2 && /\(/.test(R.prep) && !/Still alive/.test(R.pipBefore) && /Still alive/.test(R.pipAfter);
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
