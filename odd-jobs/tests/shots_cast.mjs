// close-up shots of each cast member for side-by-side with Will's card art
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const ROOT = '/workspace/games/odd-jobs', OUT = ROOT + '/art_ref/ingame/';
import { mkdirSync } from 'fs'; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 640 } })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(1200);
await p.click('#tNew'); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
const ids = process.argv[2] ? process.argv[2].split(',') : ['zeke','june','vern','gary','brick','glenn','mort','kael','trish','todd','will','erin','marcus','derek','hank','pappy','merv','louie','bottie','cache','beef','soggy'];
for (const id of ids) {
  const ok = await p.evaluate(id => { const N = __oj.NPCS_(); if (!N[id]) return false; N[id].rig.root.visible = true; if (id === 'merv') { N[id].rig.root.position.set(-110, 0, 252); N[id].rig.root.rotation.y = Math.PI; } __oj.tp(N[id].rig.root.position.x + 30, N[id].rig.root.position.z + 30); return __oj.shotNPC(id, ({ louie: 2.6, beef: 2.6, todd: 2.4, merv: 5.2, bottie: 3.2 })[id] || 3.4); }, id);
  if (!ok) { console.log('skip', id); continue; }
  await p.waitForTimeout(700); await p.screenshot({ path: OUT + id + '.png' });
}
console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
