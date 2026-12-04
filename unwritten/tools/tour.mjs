// Screenshot tour: node tools/tour.mjs '<json [{name, pos:[x,z] | [x,y,z], yaw, pitch, dist}]>' [query] [w h]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const views = JSON.parse(process.argv[2]);
const query = process.argv[3] || '?manual';
const w = +(process.argv[4] || 960), h = +(process.argv[5] || 600);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
page.on('console', (m) => { const t = m.text(); if (!/GPU stall|Driver Message/.test(t)) console.log('[page]', t); });
page.on('pageerror', (e) => console.log('[error]', e.message));
await page.goto('file://' + resolve('index.html') + query);
await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
for (const v of views) {
  await page.evaluate((v) => {
    const g = window.__game, c = g.controller;
    const x = v.pos[0], z = v.pos[v.pos.length - 1];
    const y = v.pos.length === 3 ? v.pos[1] : g.world.collision.groundHeight(x, z);
    c.teleport(x, y, z, v.face ?? v.yaw ?? 0);
    g.cam.yaw = v.yaw ?? 0; g.cam.pitch = v.pitch ?? 0.2; g.cam.distance = v.dist ?? 4.6; g.cam.current = g.cam.distance; g.cam._init = false;
    if (v.hide) g.character.group.visible = false; else g.character.group.visible = true;
    g.simulate(v.t ?? 0.5, v.sim || {});
    g.render();
  }, v);
  await page.waitForTimeout(80);
  await page.screenshot({ path: `shots/${v.name}.png` });
}
await browser.close();
