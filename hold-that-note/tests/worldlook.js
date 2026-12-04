const { chromium } = require('playwright'); const fs = require('fs');
// node tests/worldlook.js <prefix> [file] [shots-json]  -> an overhead map and close-ups of props around the arena (photo camera, HUD hidden, no Reedkin)
(async () => { const pre = process.argv[2] || '/home/user/pipehollow/pt-world', F = process.argv[3] || 'index.html'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/' + F); await p.waitForFunction(() => window.__ph);
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.SET.quality = 'high'; H.startGame(); H.G.interT = 999; H.PL[0].hp = 1e6; });
  const shots = [['map', [0, 150, 20], [0, 0, 2], 55], ['desmond', [33, 3, -6], [38.6, .8, -1.2], 45], ['yukon', [-19, 3, 8], [-26, 1.4, 2.2], 45], ['gary', [25, 2.5, -20], [29, .8, -16], 45],
    ['mort', [5, 13, -14], [11.5, 10.8, -23], 40], ['sav', [8, 2.6, 23], [12.8, 1.6, 29.6], 45], ['kael', [3, 2.6, -13], [5.6, 1, -18.8], 45], ['truck', [-9, 3.2, 15], [-15.6, 1.4, 22.4], 45],
    ['ring0', [0, 3, 14], [0, 3, 60], 60], ['ring1', [0, 3, 14], [50, 3, 30], 60], ['ring2', [0, 3, 14], [60, 3, -20], 60], ['ring3', [0, 3, -30], [40, 3, -60], 60], ['ring4', [0, 3, -30], [-40, 3, -60], 60], ['ring5', [0, 3, 14], [-60, 3, -10], 60], ['ring6', [0, 3, 14], [-50, 3, 40], 60], ['ring7', [0, 3, -30], [0, 3, -90], 60]];
  if (process.argv[4]) shots.splice(0, shots.length, ...JSON.parse(process.argv[4])); // optional: your own [[name, pos, look, fov], ...]
  for (const [n, pp, l, fov] of shots) { await p.evaluate(([pp, l, fov]) => { const H = window.__ph; if (H.G.state === 'paused') H.resumeGame(); H.G.photo = { p: pp, l, fov }; document.getElementById('hud').style.visibility = 'hidden'; }, [pp, l, fov]); await p.waitForTimeout(900); await p.screenshot({ path: pre + '-' + n + '.png' }); }
  console.log(JSON.stringify({ errs })); await b.close(); })();
