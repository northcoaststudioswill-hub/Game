// Phone-sized check with touch emulation: node tools/mobile.mjs [query]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
page.on('console', (m) => { const t = m.text(); if (!/GPU stall|Driver Message/.test(t)) console.log('[page]', t); });
page.on('pageerror', (e) => console.log('[error]', e.message));
await page.goto('file://' + resolve('index.html') + (process.argv[2] || '?manual'));
await page.waitForFunction('window.__game && window.__game.ready', null, { timeout: 90000 });
const info = await page.evaluate(() => { const g = window.__game; return { mobile: g.mobile, build: g.buildMs, tris: g.world.triangles, quality: g.config.render.quality, px: [g.canvas.width, g.canvas.height] }; });
console.log(JSON.stringify(info));
// drive the stick and a look drag through real touch events
const cdp = await ctx.newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
await touch('touchStart', [{ x: 150, y: 280, id: 1 }]);
await touch('touchMove', [{ x: 150, y: 215, id: 1 }]);
await page.evaluate(() => window.__game.simulateTouch ? 0 : (() => { const g = window.__game; g.input.sim = null; for (let i = 0; i < 150; i++) g.step(1 / 60); })());
await touch('touchStart', [{ x: 150, y: 215, id: 1 }, { x: 560, y: 180, id: 2 }]);
await touch('touchMove', [{ x: 150, y: 215, id: 1 }, { x: 620, y: 170, id: 2 }]);
await page.evaluate(() => { const g = window.__game; for (let i = 0; i < 20; i++) g.step(1 / 60); g.render(); });
console.log(JSON.stringify(await page.evaluate(() => { const g = window.__game, c = g.controller; return { pos: [c.pos.x.toFixed(2), c.pos.z.toFixed(2)], device: g.input.lastDevice, yaw: g.cam.yaw.toFixed(2), sprint: g.input.sprintHeld }; })));
await page.screenshot({ path: 'shots/mobile.png' });
await touch('touchEnd', []);
await browser.close();
