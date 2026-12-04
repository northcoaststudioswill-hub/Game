const { chromium } = require('playwright'); const fs = require('fs');
const F = process.argv[2] || 'index.html';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/' + F); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.click('#tabs button[data-tab=how]'); await p.waitForTimeout(400);
  await p.click('#opts-sound .optbtn[data-k=calm][data-v=on]'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ calm: document.body.classList.contains('calm'), saved: JSON.parse(localStorage.getItem('ph_settings')).calm, rows: [...document.querySelectorAll('#opts-sound .optlab, #opts-sound .opthd')].map(e => e.textContent) }));
  await p.screenshot({ path: '/home/user/pipehollow/pt-comfort.png' });
  // shake 0: big shake value must not move the camera off the player
  r.cam = await p.evaluate(async () => { const H = window.__ph; H.SET.shake = 0; H.startGame(); await new Promise(r => setTimeout(r, 1500)); const P = H.PL[0]; const out = []; for (let i = 0; i < 4; i++) { P.shake = 1.5; await new Promise(r => requestAnimationFrame(r)); out.push(+(H.camera ? H.camera.position.x - P.pos.x : NaN).toFixed(4)); } H.SET.shake = 100; for (let i = 0; i < 4; i++) { P.shake = 1.5; await new Promise(r => requestAnimationFrame(r)); out.push(+(H.camera ? H.camera.position.x - P.pos.x : NaN).toFixed(4)); } return out; });
  console.log(JSON.stringify({ r, errs })); await b.close();
})();
