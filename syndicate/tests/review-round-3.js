// blind review round, batch 3: a potion pressed while stunned is drunk when the stun ends; View on a controller shows every place
// name; the first-fight tip speaks to a controller; How to Play opens with three plain lines and keeps the rest folded away
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { const btn = () => ({ pressed: false, touched: false, value: 0 }); window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) }; navigator.getGamepads = () => [window.__pad]; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  // How to Play
  R.how = await p.evaluate(() => { document.getElementById('bHow').click(); const c = document.querySelector('#panel .card'); const r = { basics: c.querySelectorAll('h3 + ul.perks li').length, folded: c.querySelectorAll('details').length, openTips: [...c.querySelectorAll('details')].filter(d => d.open).length }; document.querySelector('#panel #x').click(); return r; });
  for (const s of ['#bNew', '.c-skip', '#go']) { await p.evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(200); }
  await p.evaluate(() => { const o = document.getElementById('ok'); o && o.click(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: window.__pad })); });
  const press = async (i, ms = 200) => { await p.evaluate(i => { const b = window.__pad.buttons[i]; b.pressed = true; b.value = 1; window.__pad.timestamp++; }, i); await p.waitForTimeout(ms); await p.evaluate(i => { const b = window.__pad.buttons[i]; b.pressed = false; b.value = 0; window.__pad.timestamp++; }, i); await p.waitForTimeout(250); };
  await p.waitForTimeout(800); await press(0); await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); });
  const allOn = () => p.evaluate(() => ({ on: document.body.classList.contains('allplaces'), label: (document.getElementById('tbPlaces') || {}).textContent }));
  R.placesBefore = await allOn(); await press(8, 300); await p.waitForTimeout(600); R.placesAfter = await allOn(); R.mid = await p.evaluate(() => ({ open: G.ui.isOpen(), talk: !!G.talk, scene: G.scene, dicing: !!G.dicing, h2: 0 })); await p.evaluate(() => { if (G.talk) G.talkApi.skip(); G.ui.close(); }); await press(8, 300); await p.waitForTimeout(600); R.placesBack = await allOn();
  // first-fight tip on a pad
  R.tip = await p.evaluate(() => { G.input.usingPad = true; G.ui.close(); G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } return document.getElementById('toast').textContent; });
  // stunned, press potion: it waits, then is drunk
  R.pot = await p.evaluate(() => { const F = G.fight, P = F.P; for (let i = 0; i < 80; i++) F.update(1 / 30); F.E.ai.react = 99; P.hp = Math.round(P.maxHp * 0.4); const n0 = P.potions, h0 = P.hp;
    P.st.stun = { t: 0.6 }; G.input.pressed.push('potion'); for (let i = 0; i < 6; i++) F.update(1 / 30); const during = P.potions;
    for (let i = 0; i < 60; i++) F.update(1 / 30); return { n0, during, after: P.potions, healed: P.hp > h0 }; });
  console.log(JSON.stringify(R));
  const ok = R.how.basics === 3 && R.how.folded >= 2 && R.how.openTips === 0 && !R.placesBefore.on && R.placesAfter.on && !R.placesBack.on && /View/.test(R.placesBefore.label || '') && /^X to strike/.test(R.tip) && R.pot.during === R.pot.n0 && R.pot.after === R.pot.n0 - 1;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
