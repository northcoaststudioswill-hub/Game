// Renders a strip of forced poses: node tools/poses.mjs out.png '<json array of debugPose specs>' [cellW cellH]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], specs = JSON.parse(process.argv[3]);
const w = +(process.argv[4] || 300), h = +(process.argv[5] || 420);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('[error]', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.goto('file://' + resolve('index.html') + '?manual&world=test');
await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 60000 });
const files = [];
for (let i = 0; i < specs.length; i++) {
  await page.evaluate((s) => window.__game.debugPose(s), specs[i]);
  await page.waitForTimeout(50);
  const f = `shots/_p${process.pid}_${i}.png`; await page.screenshot({ path: f }); files.push(f);
}
await browser.close();
execFileSync('python3', ['tools/strip.py', out, ...files], { stdio: 'inherit' });
for (const f of files) rmSync(f);
