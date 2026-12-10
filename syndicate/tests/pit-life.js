// a live pit: the three pit events run and clean up after themselves, the crowd chants when the hype is high, and injuries
// change the numbers, carry over a lost bout and can be set at the Apothecary
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(700); await p.evaluate(() => { G.bootSkip(); G.bootSkip(); }); await p.waitForTimeout(300);
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(150);
  const R = await p.evaluate(() => { const out = {}; G.muted = true; const F = G.fight, st = G.state; st.hero.level = 4; st.wins = { grubb: 2, x: 1 }; st.respect = 60; st.toured = 1; st.kitPicked = 1;
    const go = () => { G.ui.close(); if (G.talk && G.talkApi) G.talkApi.skip(); G.scene = 'fight'; const o = Object.assign({}, G.OPPONENTS[2], { hpMul: 30 }); F.start(o); G.debugAuto = true; for (let i = 0; i < 80; i++) F.update(1 / 30); };
    const tick = () => { F.P.hp = F.P.maxHp; F.update(1 / 30); };
    const nan = () => [F.P, F.E].some(e => ![e.x, e.y, e.hp].every(Number.isFinite));
    go(); out.inFight = F.inFight();
    // the sluice
    F.pitEvent('flood'); let wade = 0; for (let i = 0; i < 300; i++) { tick(); wade = Math.max(wade, F.P.wade || 0); } out.flood = { wade: +wade.toFixed(2), after: F.P.wade || 0, still: F.pitEventNow() || null };
    for (let i = 0; i < 900 && F.pitEventNow(); i++) tick(); out.floodGone = !F.pitEventNow() && !(F.P.wade > 0);
    // the beast
    const hp0 = F.E.hp; F.pitEvent('beast'); let seen = 0; for (let i = 0; i < 960 && F.inFight(); i++) { tick(); if (F.pitEventNow() === 'beast') seen++; if (nan()) { out.nan = 1; break; } } out.beast = { frames: seen, hurt: hp0 - F.E.hp, over: !F.pitEventNow() };
    // the dark
    if (!F.inFight()) go(); const lights = []; F.E.vis && G.world.get('arena').scene.traverse(o => { if (o.isLight && o.intensity > 3 && !o.userData.lantern) lights.push([o, o.intensity]); });
    F.pitEvent('dark'); for (let i = 0; i < 90; i++) tick(); out.dark = { dim: lights.length ? +(lights[0][0].intensity / lights[0][1]).toFixed(2) : null };
    for (let i = 0; i < 400 && F.pitEventNow(); i++) tick(); out.dark.back = lights.length ? +(lights[0][0].intensity / lights[0][1]).toFixed(2) : null;
    // the crowd chants when the hype stays high
    if (!F.inFight()) go(); const c0 = F.pitTally().chants; for (let i = 0; i < 360 && F.inFight(); i++) { F.addHype(100); tick(); } out.chants = F.pitTally().chants;
    // injuries: the numbers move, a lost bout can leave one, the Apothecary sets it
    st.injuries = []; const sp0 = G.derive(st.hero, st).speed; st.injuries = [{ id: 'knee', left: 3 }]; out.kneeSpeed = +(G.derive(st.hero, st).speed / sp0).toFixed(2); st.injuries = [];
    if (!F.inFight()) go(); F.wounds = { low: 40 }; const r0 = Math.random; Math.random = () => 0.1; G.debugAuto = false; F.P.hp = 0; F.koEntity(F.P); for (let i = 0; i < 400 && F.active; i++) F.update(1 / 30); Math.random = r0;
    out.res = !!document.querySelector('#panel .card.res'); out.injLine = !!document.querySelector('#panel .card.res .injury'); out.inj = (st.injuries || []).map(q => q.id + q.left);
    G.ui.close(); st.coin = 500; st.seen = Object.assign(st.seen || {}, { apoth: 1 }); G.ui.vendor('apoth'); const hb = document.querySelector('#panel [data-heal]'); out.healBtn = !!hb; if (hb) hb.click(); out.healed = (st.injuries || []).length === 0; out.coin = st.coin;
    return out; });
  console.log(JSON.stringify(R));
  const ok = R.inFight && R.flood.wade > 0.2 && R.floodGone && R.beast.frames > 200 && R.beast.over && !R.nan && R.dark.dim !== null && R.dark.dim < 0.3 && R.dark.back > 0.95 && R.chants >= 1 && R.kneeSpeed < 0.95 && R.res && R.injLine && R.inj.length === 1 && R.healBtn && R.healed && R.coin < 500;
  console.log((ok ? 'PASS' : 'FAIL') + ' ERRORS ' + errs.length, errs.slice(0, 3).join(' | ')); await b.close(); })();
