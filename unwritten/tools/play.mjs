// Scripted playtest: node tools/play.mjs '<json steps>' [query] [w h]
// steps: [{sim:{moveY:1}, t:1.0, shot:"name", cam:{yaw,pitch,dist}}...]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const steps = JSON.parse(process.argv[2]);
const query = process.argv[3] || '?manual';
const w = +(process.argv[4] || 960), h = +(process.argv[5] || 600);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
page.on('console', (m) => { const t = m.text(); if (!/GPU stall|Driver Message/.test(t)) console.log('[page]', t); });
page.on('pageerror', (e) => console.log('[error]', e.message));
await page.goto('file://' + resolve('index.html') + query);
await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 60000 });
await page.waitForTimeout(300);
for (const s of steps) {
  if (s.js) console.log('[eval]', JSON.stringify(await page.evaluate(s.js)));
  if (s.cam) await page.evaluate((c) => { const g = window.__game; if (c.yaw !== undefined) g.cam.yaw = c.yaw; if (c.pitch !== undefined) g.cam.pitch = c.pitch; if (c.dist !== undefined) { g.cam.distance = c.dist; g.cam.current = c.dist; } }, s.cam);
  if (s.t) await page.evaluate(([t, sim]) => window.__game.simulate(t, sim), [s.t, s.sim || {}]);
  if (s.shot) { await page.evaluate(() => window.__game.render()); await page.waitForTimeout(60); await page.screenshot({ path: `shots/${s.shot}.png` }); }
}
await browser.close();
