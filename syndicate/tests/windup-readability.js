// a foe's big blow reads before it lands: a heavy blow or the third of a combo winds up a beat longer, glints off the weapon,
// and its floor mark is bolder than an ordinary swing's; the player's own blows are untouched
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.r = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.wins = { grubb: 1 }; G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); }
    const F = G.fight, P = F.P, E = F.E; for (let i = 0; i < 90; i++) F.update(1 / 30); E.ai.react = 99; E.ai.aggro = 0; E.x = P.x + 60; E.y = P.y;
    let sounds = []; const s0 = G.sfx; G.sfx = n => { sounds.push(n); return s0(n); };
    const swing = (e, id) => { e.state = 'idle'; e.st = {}; e.res = 100; e.intent.queue.length = 0; e.intent.queue.push(id); F.update(1 / 60); return e.state === 'wind' && e.act ? { total: +e.act.total.toFixed(3), wind: e.act.ab.wind, big: !!e.act.big } : { state: e.state }; };
    const heavyE = swing(E, F.heavyOf(E)); for (let i = 0; i < 60; i++) F.update(1 / 30);
    const glinted = sounds.includes('glint'); sounds = [];
    E.cStep = null; const basicE = swing(E, E.basic); for (let i = 0; i < 60; i++) F.update(1 / 30);
    const heavyP = swing(P, F.heavyOf(P)); G.sfx = s0;
    return { heavyE, basicE, heavyP, glinted, glintOnBasic: sounds.includes('glint') }; });
  console.log(JSON.stringify(R));
  const r = R.r, ok = r.heavyE.big && r.glinted && !r.basicE.big && !r.glintOnBasic && !r.heavyP.big;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
