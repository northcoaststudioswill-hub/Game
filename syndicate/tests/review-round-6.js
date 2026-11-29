// blind review round, batch 6: a taunt is short enough to fit inside a stun; a failed street roll costs at most a third of the purse
// (a paid choice still costs its price); the studio cards say how to skip on a keyboard; a guest at Marc's table has no level or rank on show
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(400); R.skipLabel = await p.evaluate(() => (document.querySelector('.b-skip') || {}).textContent || '');
  for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  // guest
  R.guest = await p.evaluate(() => { document.getElementById('bMarc').click(); G.ui.topbar(); const tb = document.getElementById('topbar'), vis = sel => { const e = tb.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none'; }; return { rank: vis('.tb-rank'), level: vis('.tb-hero small'), coin: vis('.tb-coin') }; });
  await p.close(); const p2 = await b.newPage({ viewport: { width: 1000, height: 650 } }); p2.on('pageerror', e => errs.push(e.message)); await p2.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p2.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p2.waitForTimeout(300); if (await p2.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p2.click('#bNew'); await p2.click('.c-skip'); await p2.click('#go'); await p2.click('#ok'); await p2.waitForTimeout(200);
  // street dice: force the Honest Dice event and a natural 1 on "Throw fair"
  R.dice = await p2.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); const st = G.state, out = {};
    const run = (choice, roll, coin) => { st.coin = coin; const all = G.EVENTS, ev = all.find(e => e.title === 'Honest Dice'); G.EVENTS = [ev]; G.state.evRecent = G.EVENTS_MORE.map(e => e.title); const rnd = Math.random; try { G.ui.event(); Math.random = () => (roll - 1) / 20 + 0.001; const btn = [...document.querySelectorAll('#panel [data-c]')][choice]; btn.click(); } finally { G.EVENTS = all; Math.random = rnd; } return st.coin - coin; };
    out.failLow = run(1, 1, 40); out.failRich = run(1, 1, 400); out.win = run(1, 20, 40);
    const all = G.EVENTS, lt = all.find(e => e.title === 'The Light Beneath'); { st.coin = 100; G.EVENTS = [lt]; G.state.evRecent = G.EVENTS_MORE.map(e => e.title); try { G.ui.event(); [...document.querySelectorAll('#panel [data-c]')][1].click(); } finally { G.EVENTS = all; } out.offering = st.coin - 100; }
    G.ui.close(); return out; });
  // taunt fits inside a shield-bash stun
  R.taunt = await p2.evaluate(() => { G.ui.close(); G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99;
    F.E.st.stun = { t: 1.1 }; F.P.state = 'idle'; F.P.st = {}; G.input.pressed.push('taunt'); let t = 0; F.update(1 / 60); const s0 = F.P.state; while (F.P.state !== 'idle' && t < 3) { F.update(1 / 60); t += 1 / 60; } return { started: s0, lock: +t.toFixed(2), foeStunned: !!F.E.st.stun }; });
  console.log(JSON.stringify(R));
  const ok = /any button/i.test(R.skipLabel) && !R.guest.rank && !R.guest.level && R.guest.coin && R.dice.failLow >= -12 && R.dice.failRich === -30 && R.dice.win === 30 && R.dice.offering === -15 && R.taunt.started === 'recover' && R.taunt.lock <= 0.75 && R.taunt.foeStunned;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
