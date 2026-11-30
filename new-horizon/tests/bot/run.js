const { chromium } = require('playwright');
const fs = require('fs');
const MIN = +(process.argv[2] || 15);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  await p.route('**/three@0.149.0/build/three.min.js', r => r.fulfill({ path: process.env.THREE_JS || __dirname + '/../../node_modules/three/build/three.min.js', contentType: 'application/javascript' }));
  await p.addInitScript({ path: __dirname + '/brain.js' });
  await p.addInitScript(() => { setInterval(() => { try { if (window.NH_POST) window.NH_POST.enabled = false; } catch (e) {} }, 1000); });
  const errs = []; p.on('pageerror', e => errs.push([Date.now(), e.message]));
  const report = []; const t0 = Date.now(); const el = () => ((Date.now() - t0) / 60000).toFixed(1) + 'm';
  const say = s => { report.push(el() + ' ' + s); console.log(el() + ' ' + s); };
  const pull = async () => { try { const l = await p.evaluate(() => { const x = window.__botLog || []; window.__botLog = []; return x; }); l.forEach(x => say('  ' + x[1])); } catch (e) {} };
  p.on('framenavigated', f => { if (f === p.mainFrame()) say('PAGE ' + f.url().split('/').pop()); });
  await p.goto('file:///home/user/Game/new-horizon/menu.html');
  // menu: the bot presses A on whatever the controller focuses first; give it 40 s
  let shot = 0;
  const until = Date.now() + MIN * 60000;
  let openingSince = null;
  while (Date.now() < until) {
    await p.waitForTimeout(5000); await pull();
    const url = p.url();
    if (/menu\.html/.test(url) && Date.now() - t0 > 45000) { say('menu: controller A did not leave the menu in 45 s, going to the opening'); await p.goto('file:///home/user/Game/new-horizon/opening.html'); }
    if (/opening\.html/.test(url)) { openingSince = openingSince || Date.now(); if (Date.now() - openingSince > 40000) { say('opening: bot spent 40 s, moving on to the sinking'); await p.goto('file:///home/user/Game/new-horizon/flood-test.html'); } }
    if (Date.now() - t0 > (shot + 1) * 60000) { shot++; try { await p.screenshot({ path: __dirname + '/shot' + String(shot).padStart(2, '0') + '.png' }); const st = await p.evaluate(() => { const G = window.__G && window.__G(); if (!G) return null; return { t: G.t.toFixed(0), deck: G.ezra.deck, breath: G.breath.toFixed(2), fol: G.followers.map(f => f.id), running: G.running, gameSecs: +G.t.toFixed(0) }; }); say('status ' + JSON.stringify(st)); } catch (e) { say('status err ' + e.message); } }
  }
  await pull();
  say('ERRORS: ' + errs.length); errs.slice(0, 10).forEach(e => say('  ' + e[1]));
  fs.writeFileSync(process.env.BOT_OUT || __dirname + '/report.txt', report.join('\n'));
  await b.close();
})();
