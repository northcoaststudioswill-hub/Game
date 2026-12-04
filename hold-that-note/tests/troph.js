const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const r = await p.evaluate(async () => { const H = window.__ph, S = H.STUDIO, P = H.PL[0]; H.SET.players = '1'; H.startGame(); H.G.interT = 1e9; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } P.hp = 1e6;
    for (const bm of S.beams) H.studioShot({ kind: 'lamp', ref: bm }, bm.wp.clone(), P);
    for (let i = 0; i < 3; i++) { S.crew[i].downT = 0; H.studioShot({ kind: 'crew', ref: S.crew[i] }, S.crew[i].g.position.clone(), P); }
    H.G.pick = [{ f() {}, id: 'x' }]; H.startAds(); for (let k = 0; k < 4; k++) { H.AD.t = 99; await new Promise(r => setTimeout(r, 400)); }
    return { got: Object.keys(H.G.ach), ad: H.AD.on }; });
  console.log(JSON.stringify({ r, errs })); await b.close();
})();
