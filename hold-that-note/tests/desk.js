const { chromium } = require('playwright'); const fs = require('fs');
// node desk.js out fov1 "{vm1 overrides}" weapon
(async () => {
  const [out, fov, vm, w] = [process.argv[2], process.argv[3], process.argv[4] || '{}', +(process.argv[5] || 1)];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.evaluate(([f, v, w]) => { const H = window.__ph; Object.assign(H.VM1, eval('(' + v + ')')); H.SET.fov1 = f; H.SET.players = '1'; H.startGame(); H.PL[0].hp = 1e6; H.PL[0].weapon = w; }, [fov, vm, w]);
  await p.waitForTimeout(4500); await p.screenshot({ path: out }); console.log(JSON.stringify({ errs })); await b.close();
})();
