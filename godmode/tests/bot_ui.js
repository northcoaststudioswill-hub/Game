/* Monkey bot: taps at random across the whole interface at phone size for a few minutes:
   the dock, every palette, the inspector, LIFE and its tabs, prayers, the pause menu, dialogs, the world
   (taps, drags, pinches). After every action it checks: no page errors, the page has not scrolled,
   the simulation still runs when nothing is open, and no screen is stuck open.
   node godmode/tests/bot_ui.js [minutes=4] [seed=1]                                                   */
const { chromium } = require('playwright');
const path = require('path');
const file = 'file://' + path.resolve(__dirname, '../index.html');
const MIN = +(process.argv[2] || 4);
let seed = +(process.argv[3] || 1);
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = {};
const flag = (k, d) => { if (!problems[k]) { problems[k] = { n: 0, d }; console.log('PROBLEM: ' + k + ' | ' + d); } problems[k].n++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })).newPage();
  page.on('pageerror', e => flag('page error: ' + String(e).slice(0, 120), ''));
  page.on('console', m => { if (m.type() === 'error') flag('console error: ' + m.text().slice(0, 120), ''); });
  await page.goto(file); await sleep(1000);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.tap('#btnNew'); await sleep(300); await page.tap('#dlgBtns button'); await sleep(600);
  await page.evaluate(() => { const S = APP.S; for (let i = 0; i < 20 * 60 * 8; i++) simStep(S, SIM_DT); S.events.length = 0; S.cycles = S.cyclesMax; });
  const t0 = Date.now();
  let actions = 0, lastSimT = 0, stillFor = 0;
  const counts = {};
  while (Date.now() - t0 < MIN * 60000) {
    const st = await page.evaluate(() => ({
      mode: APP.mode, menu: APP.menuOpen, dlg: APP.dlgOpen, life: APP.lifeOpen, pray: APP.prayOpen, t: APP.S.t, hidden: APP.hidden,
      scrollX: window.scrollX, scrollY: window.scrollY, docW: document.documentElement.scrollWidth,
      buttons: [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (e === b || b.contains(e)); }).map(b => ({ id: b.id, txt: b.textContent.trim().slice(0, 16), x: b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2, y: b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2 }))
    }));
    if (st.scrollX || st.scrollY) flag('page scrolled', st.scrollX + ',' + st.scrollY);
    if (st.docW > 392) flag('page wider than the screen', '' + st.docW);
    const open = st.menu || st.dlg || st.life || st.pray;
    if (st.mode === 'play' && !open) {
      if (st.t === lastSimT) { stillFor++; if (stillFor > 6) flag('simulation stopped with nothing open', 't=' + st.t); } else stillFor = 0;
    } else stillFor = 0;
    lastSimT = st.t;
    if (open && !st.buttons.length) flag('a screen is open with no button to press', JSON.stringify({ menu: st.menu, dlg: st.dlg, life: st.life, pray: st.pray }));

    // choose an action: mostly buttons when a screen is open, a mix otherwise
    const r = rnd();
    const avoid = /Erase|ERASE|Title screen/;
    if (st.mode === 'title') { await page.tap('#btnContinue').catch(() => page.tap('#btnNew')); await sleep(400); counts.title = (counts.title || 0) + 1; continue; }
    if (open || r < 0.55) {
      const bs = st.buttons.filter(b => !avoid.test(b.txt));
      if (bs.length) { const b = bs[(rnd() * bs.length) | 0]; await page.touchscreen.tap(b.x, b.y); counts[b.id || b.txt] = (counts[b.id || b.txt] || 0) + 1; }
    } else if (r < 0.8) {
      await page.touchscreen.tap(20 + rnd() * 350, 240 + rnd() * 420); counts.worldTap = (counts.worldTap || 0) + 1;
    } else if (r < 0.92) {
      const x = 60 + rnd() * 270, y = 300 + rnd() * 300;
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + (rnd() - 0.5) * 160, y + (rnd() - 0.5) * 160, { steps: 6 }); await page.mouse.up();
      counts.drag = (counts.drag || 0) + 1;
    } else {
      const cdp = await page.context().newCDPSession(page);
      const cx = 195, cy = 450, d0 = 60 + rnd() * 40, d1 = 30 + rnd() * 140;
      const tp = d => [{ x: cx - d / 2, y: cy, id: 1 }, { x: cx + d / 2, y: cy, id: 2 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(d0) });
      for (let k = 1; k <= 5; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(d0 + (d1 - d0) * k / 5) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      counts.pinch = (counts.pinch || 0) + 1;
    }
    actions++;
    await sleep(120 + rnd() * 250);
    if (actions % 60 === 0) await page.evaluate(() => { APP.S.cycles = APP.S.cyclesMax; });
  }
  const end = await page.evaluate(() => ({ t: APP.S.t | 0, alive: APP.S.citizens.length, tools: Object.keys(APP.S.stats.tools || {}).length, prayers: APP.S.stats.prayers }));
  console.log(actions + ' actions in ' + MIN + ' min. World at t=' + end.t + 's, ' + end.alive + ' alive, ' + end.tools + ' different tools used, prayers ' + JSON.stringify(end.prayers));
  console.log('most pressed: ' + Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ' + v).join(', '));
  const n = Object.keys(problems).length;
  console.log(n ? n + ' PROBLEM(S) FOUND' : 'NO PROBLEMS FOUND');
  await browser.close();
  process.exit(n ? 1 : 0);
})();
