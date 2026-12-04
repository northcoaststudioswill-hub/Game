const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => { const pre = process.argv[2], dev = process.argv[3]; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(dev ? { ...devices[dev] } : { viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync('/home/user/pipehollow/tests/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph); await p.waitForTimeout(1500);
  if (dev) await p.touchscreen.tap(10, 10);
  await p.click('#startbtn'); let k = 0;
  while (k < 120) { await p.waitForTimeout(4000); const s = await p.evaluate(() => { const H = window.__ph; return { st: H.G.state, i: H.MOVIE.i, t: +H.MOVIE.st.toFixed(1), T: +H.MOVIE.t.toFixed(1), cap: document.getElementById('mcap').innerText.replace(/\n/g, ' | '), card: document.getElementById('mcard').className, props: H.MOVIE.props.length, foes: H.foes.length, fps: window.__fps }; });
    console.log(JSON.stringify(s)); await p.screenshot({ path: pre + '-' + String(k).padStart(3, '0') + '.png' }); k++; if (s.st !== 'movie') break; }
  console.log(JSON.stringify(errs)); await b.close(); })();
