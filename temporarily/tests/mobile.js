// every pop-up on phones: is the way out on screen, and can the sheet scroll to it?
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const report = [];
for (const [name, dev] of [['iphone-se', devices['iPhone SE']], ['iphone-13', devices['iPhone 13']], ['short-iframe', Object.assign({}, devices['iPhone 13'], { viewport: { width: 390, height: 560 } })], ['landscape', devices['iPhone 13 landscape']]]) {
  const ctx = await b.newContext(dev), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.waitForTimeout(500);
  const probe = async tag => { await p.waitForTimeout(250); const r = await p.evaluate(() => { const vh = innerHeight, vw = innerWidth, sh = document.getElementById('sheet'), on = document.getElementById('veil').classList.contains('on'), nx = document.getElementById('nx'), R = el => { const q = el.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.bottom)]; };
      return { vh, vw, on, sheet: sh ? R(sh) : null, scroll: sh ? [sh.scrollHeight, sh.clientHeight] : null, nx: nx ? R(nx) : null, nxOff: nx ? nx.disabled : null, title: !!document.getElementById('ng') && document.getElementById('ng').offsetParent !== null }; });
    r.tag = tag; r.dev = name; const bad = r.on && (r.sheet[1] > r.vh + 1 || r.sheet[0] < -1 || (r.nx && r.scroll[0] <= r.scroll[1] && (r.nx[1] > r.vh || r.nx[0] < 0))); r.bad = bad; report.push(r); await p.screenshot({ path: __dirname + '/../shots/M-' + name + '-' + tag + '.png' }); };
  await probe('0-title'); await p.tap('#ng'); await probe('1-pick'); await p.tap('[data-df="1"]'); await probe('2-picked'); await p.tap('#nx').catch(e => report.push({ dev: name, err: 'nx after pick: ' + e.message.split('\n')[0] }));
  await probe('3-town-start');
  await p.evaluate(() => { __tm.S.jar = 900; __tm.openTown(); }); await probe('4-townhall'); await p.evaluate(() => document.getElementById('nx').click());
  await p.evaluate(() => __tm.openMort()); await probe('5-mort'); await p.evaluate(() => document.getElementById('nx').click());
  await p.evaluate(() => __tm.openArcs()); await probe('6-arcs'); await p.evaluate(() => document.getElementById('nx').click());
  await p.evaluate(() => { const T = __tm; T.placeTower('june', 10); T.placeTower('brick', 8); T.FORCE_EV = 'crack'; T.FAST = true; T.startNight(); let g = 0; while (T.S.phase === 'night' && g++ < 400) T.run(2); T.FAST = false; T.S.phase = 'day'; T.startNight(); T.R.q = []; T.R.en = []; T.step(.05); }); await probe('7-morning');
  report.push({ dev: name, errs }); await ctx.close(); }
fs.writeFileSync(__dirname + '/../shots/mobile.json', JSON.stringify(report, null, 1)); console.log(report.map(r => r.err || (r.errs ? 'errs ' + r.errs.length : [r.dev, r.tag, 'vh', r.vh, 'sheet', r.sheet && r.sheet.join('-'), 'scroll', r.scroll && r.scroll.join('/'), 'nx', r.nx && r.nx.join('-'), r.nxOff ? 'NX-DISABLED' : '', r.bad ? 'BAD' : ''].join(' '))).join('\n')); await b.close(); })();
