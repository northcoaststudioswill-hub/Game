// blind review round, batch 4: the pit gate's button wins over Pip standing beside it; a menu never opens with the controller on
// its close button, and Performance mode keeps focus on itself; each page of the creator starts on its current choice, with a pad hint;
// a tap on Attack shorter than a frame still strikes
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { const btn = () => ({ pressed: false, touched: false, value: 0 }); window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) }; navigator.getGamepads = () => [window.__pad]; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  const press = async (i, ms = 200) => { await p.evaluate(i => { const b = window.__pad.buttons[i]; b.pressed = true; b.value = 1; window.__pad.timestamp++; }, i); await p.waitForTimeout(ms); await p.evaluate(i => { const b = window.__pad.buttons[i]; b.pressed = false; b.value = 0; window.__pad.timestamp++; }, i); await p.waitForTimeout(350); };
  const focused = () => p.evaluate(() => { const a = document.activeElement; return a ? (a.id ? '#' + a.id : '') + '|' + (a.className || '') + '|' + (a.textContent || '').trim().slice(0, 24) : ''; });
  await p.evaluate(() => window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: window.__pad })));
  await press(13);
  // creator: New Fighter, skip the intro, then press A on NEXT: the next page starts on its current choice
  await p.evaluate(() => { document.getElementById('bNew').click(); }); await p.waitForTimeout(200); await p.evaluate(() => (document.querySelector('.c-skip') || { click() {} }).click()); await p.waitForTimeout(600);
  R.hint = await p.evaluate(() => !!document.querySelector('#panel .bpad')); R.scene0 = await p.evaluate(() => G.scene + ' ' + !!document.getElementById('go'));
  R.create0 = await focused(); await press(0); await press(0); await p.waitForTimeout(300); R.create1 = await focused(); R.page0 = await p.evaluate(() => (document.querySelector('#panel .bsteps .sel') || {}).textContent);
  await press(5); await p.waitForTimeout(300); R.create2 = await focused(); R.page = await p.evaluate(() => (document.querySelector('#panel .bsteps .sel') || {}).textContent);
  
  await p.evaluate(() => { (document.getElementById('go') || { click() {} }).click(); }); for (let i = 0; i < 8; i++) { const done = await p.evaluate(() => { const g = document.getElementById('go'); if (g) { g.click(); return false; } return true; }); if (done) break; await p.waitForTimeout(150); }
  await p.evaluate(() => { const o = document.getElementById('ok'); o && o.click(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; G.state.coin = 500; });
  // the Fence, close it from its ✕, open the Guildmaster: focus is not on a close button
  await p.evaluate(() => { G.ui.shop(); }); await p.waitForTimeout(500); await p.evaluate(() => { const x = document.querySelector('#panel #x, #panel .card-x'); x && x.focus(); }); R.onX = await focused();
  await p.evaluate(() => { G.ui.close(); G.ui.shop(); }); await p.waitForTimeout(600); R.reopen = await focused();
  // Performance mode: toggle with A, focus stays on it
  await p.evaluate(() => { G.ui.close(); G.ui.settings(); }); await p.waitForTimeout(500); await p.evaluate(() => (document.querySelector('#panel [data-opt=perf]') || { focus() {} }).focus()); await press(0); await p.waitForTimeout(400); R.perf = await focused();
  await p.evaluate(() => { const o = G.state.opt; if (o.perf) { o.perf = false; G.applyOpts(); } G.ui.close(); });
  // the pit gate wins over Pip
  R.gate = await p.evaluate(() => { const W = G.world, w = W.walker, pit = w.place.spots.find(s => s.label === 'The Blood Pit'); const res = []; for (const [dx, dz] of [[1.2, 0], [0, 1.2], [-1.2, 0], [0, -1.2], [0.8, 0.8]]) { w.x = pit.x + dx; w.z = pit.z + dz; w.target = null; const n = W.updateWalk(1 / 30, 99, true); res.push(n && n.label); } return res; });
  // a tap shorter than a frame
  R.tap = await p.evaluate(() => { G.ui.close(); G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99; F.E.x = F.P.x + 300;
    G.input.usingPad = false; G.input.tapAtk = true; G.input.touchAtk = false; G.input.mouse.down = false; F.update(1 / 30); F.update(1 / 30); return { state: F.P.state, act: !!F.P.act }; });
  console.log(JSON.stringify(R));
  const ok = R.hint && /sel/.test(R.create0) && /sel/.test(R.create1) && /Class/.test(R.page0) && /Blood/.test(R.page) && /sel/.test(R.create2) && /#x|card-x/.test(R.onX) && !/#x|card-x/.test(R.reopen) && /On/.test(R.perf) && R.gate.every(l => l === 'The Blood Pit') && (R.tap.act || R.tap.state !== 'idle');
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
