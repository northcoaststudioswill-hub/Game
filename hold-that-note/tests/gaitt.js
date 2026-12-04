const { chromium } = require('playwright'); const fs = require('fs');
// node tests/gaitt.js <prefix>  -> close-ups (test photo camera) of a person walking, a dog trotting, the partner running in 2P; checks the legs swing
(async () => { const pre = process.argv[2] || '/home/user/pipehollow/pt-gait'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph);
  const keep = () => p.evaluate(() => { const H = window.__ph; if (H.G.state === 'paused') H.resumeGame(); document.getElementById('hud').style.visibility = 'hidden'; });
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.interT = 999; const c = H.CAST.erin; c.home = [c.x + 40, c.z + 2]; c.st = 'walk';
    H.G.photo = { p: () => [c.x + 1.2, 1.6, c.z + 4.2], l: () => [c.x, 1.0, c.z], fov: 38 }; });
  const swings = []; for (let i = 0; i < 4; i++) { await keep(); await p.waitForTimeout(450); swings.push(await p.evaluate(() => { const pr = window.__ph.CAST.erin.g.children[0].userData.parts; return [pr.legL.rotation.x, pr.armL.rotation.x].map(v => +v.toFixed(2)); })); await p.screenshot({ path: pre + '-walk' + i + '.png' }); }
  await p.evaluate(() => { const H = window.__ph, c = H.CAST.louie; H.G.photo = { p: () => [c.x + Math.cos(c.ang + .5) * 3, 1.0, c.z + Math.sin(c.ang + .5) * 3], l: () => [c.x, .45, c.z], fov: 40 }; });
  for (let i = 0; i < 2; i++) { await keep(); await p.waitForTimeout(450); await p.screenshot({ path: pre + '-dog' + i + '.png' }); }
  const dog = await p.evaluate(() => { const pr = window.__ph.CAST.louie.g.children[0].userData.parts; return [pr.legLF.rotation.x, pr.legRF.rotation.x].map(v => +v.toFixed(2)); });
  // 2P: a fake pad drives player 2 straight ahead while player 1's photo camera watches its legs
  const p2 = await b.newPage({ viewport: { width: 900, height: 600 } }); p2.on('pageerror', e => errs.push(e.message));
  await p2.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p2.addInitScript(() => { const pad = { id: 'Xbox Wireless Controller', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad]; window.__pad = pad; });
  await p2.goto('file:///home/user/pipehollow/index.html'); await p2.waitForFunction(() => window.__ph);
  await p2.evaluate(() => { const H = window.__ph; H.SET.players = '2'; H.startGame(); H.G.interT = 999; const q = H.PL[1]; q.yaw = Math.PI / 2; H.G.photo = { p: () => [q.pos.x - 1.2, q.pos.y + 1.6, q.pos.z + 4.6], l: () => [q.pos.x, q.pos.y + .9, q.pos.z], fov: 40 }; });
  await p2.waitForTimeout(1200); await p2.evaluate(() => { window.__pad.axes[1] = -1; });
  let av; const legs = []; for (let i = 0; i < 4; i++) { await p2.evaluate(() => { const H = window.__ph; if (H.G.state === 'paused') H.resumeGame(); document.getElementById('hud').style.visibility = 'hidden'; }); await p2.waitForTimeout(400);
    av = await p2.evaluate(() => { const q = window.__ph.PL[1]; return { sp: +Math.hypot(q.vel.x, q.vel.z).toFixed(1), leg: +q.avatar.children[0].userData.parts.legL.rotation.x.toFixed(2), g: q.grounded }; }); legs.push(av.leg); await p2.screenshot({ path: pre + '-coop' + i + '.png' }); }
  if (!(Math.max(...legs) - Math.min(...legs) > .2)) errs.push('partner legs not swinging ' + JSON.stringify(legs));
  if (!swings.some(s => Math.abs(s[0]) > .15)) errs.push('cast legs not swinging ' + JSON.stringify(swings)); if (!(Math.abs(dog[0]) > .1 || Math.abs(dog[1]) > .1)) errs.push('dog legs still ' + dog);
  console.log(JSON.stringify({ errs, swings, dog, av })); await b.close(); })();
