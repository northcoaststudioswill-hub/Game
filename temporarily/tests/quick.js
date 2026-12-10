// loads the page, plays three days through the debug API, prints errors and the town's state
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | '))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx'); await p.waitForTimeout(800);
const out = await p.evaluate(() => { const T = __tm, S = T.S, log = []; log.push(['lots', T.LOTS.length, 'built', T.BID.length, JSON.stringify(T.economy().lines)]);
  T.placeTower('june', 10); T.placeTower('trish', 11); const freeLots = T.LOTS.map((l, i) => i).filter(i => !S.b['L' + i]); log.push(['build', T.build('home', freeLots[0]), T.build('park', freeLots[1]), S.jar]);
  for (let d = 0; d < 3; d++) { T.FAST = true; T.startNight(); let t = 0; while (S.phase === 'night' && !S.over && t < 300) { T.run(2); t += 2; } T.FAST = false; const E = T.economy(); log.push(['day', S.day, 'jar', S.jar, 'pop', E.res, '/', E.cap, 'happy', E.happy, 'jobs', E.jobs, 'app', S.app, 'over', S.over, JSON.stringify(E.why)]); }
  return log; });
await p.evaluate(() => { __tm.setMode('build'); }); await p.waitForTimeout(600); await p.screenshot({ path: __dirname + '/../shots/Q-build.png' });
await p.keyboard.press('h'); await p.waitForTimeout(300); await p.screenshot({ path: __dirname + '/../shots/Q-town.png' }); await p.keyboard.press('Escape');
const li = await p.evaluate(() => __tm.LOTS.findIndex((l, i) => !__tm.S.b['L' + i])); const sc = await p.evaluate(i => __tm.screenL(i), li); await p.mouse.move(sc[0], sc[1]); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(300); await p.screenshot({ path: __dirname + '/../shots/Q-picker.png' });
console.log(out.map(x => x.join(' ')).join('\n')); console.log(JSON.stringify(errs)); await b.close(); })();
