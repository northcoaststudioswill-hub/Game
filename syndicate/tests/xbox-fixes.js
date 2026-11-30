// fixes from the Xbox playtest, driven live by two simulated pads: B closes How to Play and focus goes back to it; B leaves the opening
// film and the first creator page; LB / RB put focus on the page, not the tab bar; in Couch Versus player two picks on their own pad
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [], R = {};
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); const mk = i => ({ index: i, connected: true, mapping: 'standard', id: 'Xbox ' + i + ' (STANDARD GAMEPAD)', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = [mk(0), mk(1)]; navigator.getGamepads = () => window.PADS; });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
  const press = async (i, ms = 120, pad = 0) => { await p.evaluate(([i, k]) => { PADS[k].buttons[i] = { pressed: true, value: 1 }; }, [i, pad]); await p.waitForTimeout(ms); await p.evaluate(([i, k]) => { PADS[k].buttons[i] = { pressed: false, value: 0 }; }, [i, pad]); await p.waitForTimeout(450); };
  const S = () => p.evaluate(() => ({ scene: G.scene, focus: document.activeElement && (document.activeElement.id || document.activeElement.textContent.trim().slice(0, 24)), inTabs: !!(document.activeElement && document.activeElement.closest('.bsteps')), boot: !!G.bootSkip, h2: (document.querySelector('#panel h2') || {}).textContent }));
  for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bHow'); })) break; }
  await p.evaluate(() => { if (G.cine.active) G.cine.skip(); G.ui.title(); G.input.usingPad = true; }); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('bHow').focus()); await press(0); R.how = (await S()).h2; await press(1); R.afterHow = (await S()).focus;
  await p.evaluate(() => document.getElementById('bNew').focus()); await press(0); await p.waitForTimeout(400); R.film = (await S()).scene; await press(1); await p.waitForTimeout(300); R.filmBack = (await S()).scene;
  await p.evaluate(() => document.getElementById('bNew').focus()); await press(0); await p.waitForTimeout(400); await press(0, 2200); await p.waitForTimeout(600); R.create = (await S()).scene;
  R.bk = await p.evaluate(() => (document.getElementById('bk') || {}).textContent);
  await press(5); R.rb = await S(); await press(4); await press(1); await p.waitForTimeout(300); R.createBack = (await S()).scene;
  await p.evaluate(() => document.getElementById('bVersus').focus()); await press(0); R.p1h2 = (await S()).h2;
  await press(0); R.p2h2 = (await S()).h2; R.reserved = await p.evaluate(() => G.padReserved);
  const f0 = (await S()).focus; await press(15, 120, 0); R.pad1Moved = (await S()).focus !== f0; await press(15, 120, 1); R.pad2Moved = (await S()).focus !== f0;
  await press(0, 120, 1); await p.waitForTimeout(800); R.bout = await p.evaluate(() => ({ active: G.fight.active, p2: !!G.fight.p2, reserved: G.padReserved }));
  console.log(JSON.stringify(R));
  const ok = /How to Play/i.test(R.how || '') && R.afterHow === 'bHow' && R.film === 'cine' && R.filmBack === 'title' && R.create === 'create' && R.bk === 'Back to title' && !R.rb.inTabs && R.createBack === 'title' && /Player 2/.test(R.p2h2 || '') && R.reserved === 0 && !R.pad1Moved && R.pad2Moved && R.bout.active && R.bout.p2 && R.bout.reserved === 1;
  console.log((ok ? 'PASS' : 'FAIL') + ' ERRORS ' + errs.length, errs.slice(0, 3).join(' | ')); await b.close(); })();
