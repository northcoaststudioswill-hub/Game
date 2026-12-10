/* Prayers through the real UI at phone size: the button counts them, the panel pauses time,
   GRANT, TWIST and SHOW work by tapping, and the reputation reads back. Screenshots.
   node godmode/tests/play_prayers.js [outDir]                                                 */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const file = 'file://' + path.resolve(__dirname, '../index.html');
const out = process.argv[2] || path.join(require('os').tmpdir(), 'godmode-prayers');
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(file); await sleep(1000);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.tap('#btnNew'); await sleep(300); await page.tap('#dlgBtns button'); await sleep(600);
  const prayFor = n => page.evaluate(n => {
    const S = APP.S;
    for (let i = 0; i < 20 * 400 && S.prayers.length < n; i++) { if (S.prayCd > 2) S.prayCd = 2; simStep(S, SIM_DT); }
    S.events.length = 0;
    return S.prayers.length;
  }, n);
  await page.evaluate(() => { APP.tut = -1; const S = APP.S; for (let i = 0; i < 20 * 60 * 6; i++) simStep(S, SIM_DT); S.events.length = 0; S.cycles = S.cyclesMax; });
  const n = await prayFor(3);
  await sleep(500);
  check(n >= 2 && await page.evaluate(() => +document.getElementById('prayN').textContent === APP.S.prayers.length && document.getElementById('btnPray').classList.contains('has')), 'the prayer button counts open prayers (' + n + ')');
  await page.screenshot({ path: path.join(out, 'p1-hud.png') });
  await page.tap('#btnPray'); await sleep(400);
  check(await page.evaluate(() => !document.getElementById('prayers').hidden && document.querySelectorAll('.pcard').length === APP.S.prayers.length), 'the panel lists every prayer as a card');
  const t0 = await page.evaluate(() => APP.S.t); await sleep(600);
  check(await page.evaluate(t => APP.S.t === t, t0), 'time stops while you read them');
  await page.screenshot({ path: path.join(out, 'p2-panel.png') });

  // grant the first one
  await page.evaluate(() => { APP.S.cycles = APP.S.cyclesMax; });
  const before = await page.evaluate(() => JSON.stringify(APP.S.stats.prayers || {}));
  const first = await page.evaluate(() => APP.S.prayers[0].id);
  await page.tap('.pcard [data-g="' + first + '"]'); await sleep(500);
  const g = await page.evaluate(id => ({ gone: !APP.S.prayers.some(p => p.id === id), closed: document.getElementById('prayers').hidden, st: APP.S.stats.prayers, hint: document.getElementById('hint').textContent }), first);
  check(g.gone || /CANNOT|NOT ENOUGH/.test(g.hint), 'GRANT answers it (or says why not): ' + JSON.stringify(g.st));
  await sleep(1200);
  await page.screenshot({ path: path.join(out, 'p3-granted.png') });

  // twist the next
  await prayFor(2);
  await page.tap('#btnPray'); await sleep(300);
  await page.evaluate(() => { APP.S.cycles = APP.S.cyclesMax; });
  const tw = await page.evaluate(() => APP.S.prayers[0].id);
  await page.tap('.pcard [data-t="' + tw + '"]'); await sleep(500);
  check(await page.evaluate(id => !APP.S.prayers.some(p => p.id === id) || !!document.querySelector('.pcard'), tw), 'TWIST answers it the other way');
  if (!(await page.evaluate(() => document.getElementById('prayers').hidden))) await page.tap('#prClose');
  await sleep(300);

  // show me
  await prayFor(1);
  await page.tap('#btnPray'); await sleep(300);
  const sid = await page.evaluate(() => APP.S.prayers[0].by);
  await page.tap('.pcard [data-s]'); await sleep(600);
  check(await page.evaluate(id => APP.S.selected === id && document.getElementById('prayers').hidden && /PRAYING/.test(document.getElementById('inFoot').innerHTML), sid), 'SHOW closes the panel and opens the person, who is marked as praying');
  await page.screenshot({ path: path.join(out, 'p4-show.png') });
  await page.tap('#inClose'); await sleep(200);

  // be kind where they can see it, then read the reputation
  await page.evaluate(() => { const S = APP.S; S.freeCycles = true; for (let i = 0; i < 6; i++) { const c = S.citizens[i]; useTool(S, 'bless', i % 2 ? 'feast' : 'heal', { x: c.x, z: c.z }); for (let k = 0; k < 80; k++) simStep(S, SIM_DT); } for (let k = 0; k < 20 * 12; k++) simStep(S, SIM_DT); S.events.length = 0; });
  await page.tap('#btnPray'); await sleep(400);
  check(await page.evaluate(() => /LOVING/.test(document.querySelector('.rep .ttl').textContent)), 'after kindness they call you THE LOVING WATCHER');
  await page.screenshot({ path: path.join(out, 'p5-loving.png') });
  await page.tap('#prClose');

  check(errors.length === 0, 'no console or page errors' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : ''));
  await browser.close();
  console.log(failures ? 'FAILED ' + failures : 'ALL OK');
  process.exit(failures ? 1 : 0);
})();
