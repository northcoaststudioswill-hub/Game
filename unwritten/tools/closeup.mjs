// Character close-ups inside the level: node tools/closeup.mjs '<json [{name,pos:[x,z],yaw,camYaw,dist,h,pose:{...}}]>'
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const views = JSON.parse(process.argv[2]);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +(process.argv[3] || 700), height: +(process.argv[4] || 900) }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.log('[error]', e.message));
await page.goto('file://' + resolve('index.html') + '?manual');
await page.waitForFunction('window.__game && window.__game.ready', null, { timeout: 90000 });
for (const v of views) {
  await page.evaluate((v) => {
    const g = window.__game;
    const y = g.world.collision.groundHeight(v.pos[0], v.pos[1]);
    if (v.reinforced !== undefined) { g.character.reinforce = g.character.reinforceTarget = v.reinforced ? 1 : 0; }
    g.debugPose({ at: [v.pos[0], y, v.pos[1]], camYaw: v.camYaw ?? 2.6, camDist: v.dist ?? 3.4, camH: v.h ?? 1.0, fov: 34, ...(v.pose || {}) });
  }, v);
  await page.waitForTimeout(80);
  await page.screenshot({ path: `shots/${v.name}.png` });
}
await browser.close();
