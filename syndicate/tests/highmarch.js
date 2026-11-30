// Highmarch: the Long Stair offers a way up once you are Bloodied and every few bouts; a noble's duel is to first blood (the foe yields at a
// third lost, no limbs, a fat purse, the stake back), David's errand strikes a soul off your debt; the sand and blood settings come back after
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.r = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); const st = G.state; Object.assign(st, { toured: 1, coin: 100, respect: 10, wins: { grubb: 3 } }); const out = {};
    G.ui.stair(); out.lowRank = !document.querySelector('#hmgo') && /Up to Highmarch/.test(document.querySelector('#panel').innerText); G.ui.close();
    st.respect = 1500; G.ui.stair(); out.button = !!document.querySelector('#hmgo'); document.querySelector('#hmgo').click(); out.errandHidden = !document.querySelector('#hmerr'); document.querySelector('#hmduel').click();
    const F = G.fight; out.started = F.active; out.gore = st.gore; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99; const coin0 = st.coin; F.E.hp = Math.round(F.E.maxHp * 0.6); let t = 0; while (F.active && t++ < 600) F.update(1 / 30);
    out.duel = { ended: !F.active, card: (document.querySelector('#panel h2') || {}).textContent, coin: st.coin - coin0, goreBack: st.gore !== false, limbs: Object.keys(F.E.lost || {}).length };
    G.ui.close(); G.ui.stair(); out.cooldown = !document.querySelector('#hmgo'); G.ui.close();
    st.wins.grubb += 3; st.signed = 1; st.soulDebt = 2; G.ui.stair(); document.querySelector('#hmgo').click(); out.errandShown = !!document.querySelector('#hmerr'); document.querySelector('#hmerr').click(); for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99; F.E.hp = Math.round(F.E.maxHp * 0.6); t = 0; while (F.active && t++ < 600) F.update(1 / 30);
    out.errand = { card: (document.querySelector('#panel h2') || {}).textContent, debt: st.soulDebt }; return out; });
  console.log(JSON.stringify(R));
  const r = R.r, ok = r.lowRank && r.button && r.errandHidden && r.started && r.gore === false && r.duel.ended && /Yields/.test(r.duel.card) && r.duel.coin > 30 && r.duel.goreBack && r.duel.limbs === 0 && r.cooldown && r.errandShown && r.errand.debt === 1 && /Strongroom/.test(r.errand.card);
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
