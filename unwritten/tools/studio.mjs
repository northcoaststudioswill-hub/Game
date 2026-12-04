// Character studio sheet on plain backgrounds:
//   node tools/studio.mjs out.png '<json [{camYaw,camDist,camH,bg,view,reinforced,...debugPose}]>' [cellW cellH scale]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], specs = JSON.parse(process.argv[3]);
const w = +(process.argv[4] || 420), h = +(process.argv[5] || 760), scale = +(process.argv[6] || 1);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
page.on('pageerror', (e) => console.log('[error]', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.goto('file://' + resolve('index.html') + '?manual&world=test');
await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 60000 });
const files = [];
for (let i = 0; i < specs.length; i++) {
  await page.evaluate((s) => {
    const g = window.__game;
    g.world.group.visible = false;
    if (g.scene.fog) g.scene.fog.density = 0;
    g.scene.background.set(s.bg || '#d9cdb2');
    g.character.setConstructionView(s.view || 0);
    g.character.expr = s.expr ?? 0;
    if (s.reinforced !== undefined) g.character.reinforce = g.character.reinforceTarget = s.reinforced ? 1 : 0;
    g.debugPose({ camYaw: 3.14, camDist: 3.3, camH: 0.92, fov: 34, ...s });
  }, specs[i]);
  await page.waitForTimeout(50);
  const f = `shots/_s${process.pid}_${i}.png`; await page.screenshot({ path: f }); files.push(f);
}
await browser.close();
execFileSync('python3', ['tools/strip.py', out, ...files], { stdio: 'inherit' });
for (const f of files) rmSync(f);
