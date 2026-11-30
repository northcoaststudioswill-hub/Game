// couch versus: from the title, player one and player two each pick a Ledger fighter; player two's pad drives the other fighter (strike,
// dodge); the bout is to the yield and saves nothing; a rematch starts again, and back at the title the real fighter is untouched
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; const mk = i => ({ id: 'Pad ' + i + ' (STANDARD GAMEPAD)', index: i, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) }); window.__pads = [mk(0), mk(1)]; navigator.getGamepads = () => window.__pads; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.r = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); const real = G.state.hero.name, saved0 = localStorage.getItem('underground_syndicate_v2'); G.ui.title(); const out = { button: !!document.getElementById('bVersus') };
    document.getElementById('bVersus').click(); const picks = document.querySelectorAll('#panel [data-vi]'); out.roster = picks.length; picks[0].click(); document.querySelectorAll('#panel [data-vi]')[2].click();
    const F = G.fight; out.active = F.active; out.names = [F.P.name, F.E.name]; out.p2 = !!F.p2; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.x = F.P.x + 70; F.E.y = F.P.y;
    const pad = window.__pads[1], press = (i, on) => { pad.buttons[i].pressed = on; pad.buttons[i].value = on ? 1 : 0; pad.timestamp++; };
    press(2, true); F.update(1 / 30); press(2, false); F.update(1 / 30); out.strike = F.E.state; for (let i = 0; i < 30; i++) F.update(1 / 30);
    press(0, true); F.update(1 / 30); press(0, false); F.update(1 / 30); out.dodge = F.E.state; for (let i = 0; i < 30; i++) F.update(1 / 30);
    pad.axes[0] = 1; const x0 = F.E.x; for (let i = 0; i < 20; i++) F.update(1 / 30); pad.axes[0] = 0; out.moved = Math.round(Math.abs(F.E.x - x0) + Math.abs(F.E.y));
    F.E.hp = 1; F.koEntity(F.E); let t = 0; while (F.active && t++ < 900) F.update(1 / 30); out.card = (document.querySelector('#panel h1') || {}).textContent; out.limbs = Object.keys(F.E.lost || {}).length;
    document.getElementById('vr').click(); out.rematch = F.active; F.P.hp = 1; F.koEntity(F.P); t = 0; while (F.active && t++ < 900) F.update(1 / 30); out.card2 = (document.querySelector('#panel h1') || {}).textContent;
    document.getElementById('vt').click(); out.back = { hero: !!document.getElementById('bCont') && JSON.parse(localStorage.getItem('underground_syndicate_v2')).hero.name === real, guest: !!G.guest, reserved: G.padReserved, saveSame: localStorage.getItem('underground_syndicate_v2') === saved0, title: !!document.getElementById('bNew') };
    return out; });
  console.log(JSON.stringify(R));
  const r = R.r, ok = r.button && r.roster >= 6 && r.active && r.p2 && /wind|recover/.test(r.strike) && r.dodge === 'dodge' && r.moved > 20 && r.card === 'Player One' && r.limbs === 0 && r.rematch && r.card2 === 'Player Two' && r.back.hero && !r.back.guest && r.back.reserved == null && r.back.saveSame && r.back.title;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
