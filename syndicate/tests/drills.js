// the practice corner: the dummy offers Train and three drills; each drill counts what it is about (clean combos, parries, perfect
// dodges) for thirty seconds, keeps a best score, hurts nobody, and comes back to the hideout with a result card
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.card = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; G.ui.hideout(); G.ui.close(); G.ROOM_USE.dummy[1]({}, { x: 0, z: 0 }); return { train: !!document.querySelector('#panel #dtrain'), drills: document.querySelectorAll('#panel [data-drill]').length }; });
  const run = kind => p.evaluate(kind => { G.ui.close(); document.querySelector('[data-drill="' + kind + '"]') || G.ROOM_USE.dummy[1]({}, { x: 0, z: 0 }); document.querySelector('[data-drill="' + kind + '"]').click(); const F = G.fight, In = G.input; let n = 0, minHp = 1, pressed = 0;
    while (F.active && n++ < 4000) { const P = F.P, E = F.E; if (kind === 'rhythm') { P.x = E.x - 50; P.y = E.y; P.aim = 0; if (P.state === 'idle' && !In.tapAtk) In.tapAtk = true; }
      else { if (Math.hypot(P.x - E.x, P.y - E.y) > 90) { P.x = E.x - 70; P.y = E.y; } if (E.state === 'wind' && E.t < (kind === 'parry' ? 0.1 : 0.12) && E.t > 0.02 && pressed !== E.act) { pressed = E.act; In.pressed.push(kind === 'parry' ? 'parry' : 'dodge'); } }
      F.update(1 / 30); minHp = Math.min(minHp, P.hp / P.maxHp); }
    const D = G.drills.get(); return { ended: !F.active, card: (document.querySelector('#panel h2') || {}).textContent, minHp: +minHp.toFixed(2), best: (G.state.drills || {})[kind] || 0, scene: G.scene }; }, kind);
  R.rhythm = await run('rhythm'); await p.evaluate(() => { const x = document.querySelector('#panel #x'); x && x.click(); });
  R.parry = await run('parry'); await p.evaluate(() => { const x = document.querySelector('#panel #x'); x && x.click(); });
  R.dodge = await run('dodge');
  console.log(JSON.stringify(R));
  const ok = R.card.train && R.card.drills === 3 && ['rhythm', 'parry', 'dodge'].every(k => R[k].ended && R[k].best >= 1 && /\d+ /.test(R[k].card || '') && R[k].minHp >= 0.5 && R[k].scene === 'hideout');
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
