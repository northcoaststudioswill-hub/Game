// Compare contour densities at phone scale: node tools/mobilecmp.mjs out.png 0.75,1 [reinforced]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'shots/mobilecmp.png';
const dens = (process.argv[3] || '0.75,1').split(',').map(Number);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[error]', e.message));
await page.goto('file://' + resolve('index.html') + '?manual');
await page.waitForFunction('window.__game && window.__game.ready', null, { timeout: 90000 });
if (process.argv[4]) await page.evaluate(() => { const c = window.__game.character; c.reinforce = c.reinforceTarget = 1; });
const shots = [];
for (const d of dens) for (const yaw of [0, 2.6]) {
  await page.evaluate(([d, yaw]) => { const g = window.__game; if (g.config.character.density !== d) { g.config.character.density = d; g.rebuildCharacter(); }
    g.cam.yaw += yaw; for (let i = 0; i < 30; i++) g.step(1 / 60); g.render(); g.cam.yaw -= yaw; }, [d, yaw]);
  const p = `shots/_cmp_${d}_${yaw}.png`; await page.screenshot({ path: p, clip: { x: 322, y: 100, width: 200, height: 260 } }); shots.push(p);
}
await browser.close();
const { execFileSync } = await import('node:child_process');
execFileSync('python3', ['-c', `
import sys
from PIL import Image
ims=[Image.open(p) for p in sys.argv[2:]]
w=sum(i.width for i in ims); h=max(i.height for i in ims)
o=Image.new('RGB',(w,h)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width
o.save(sys.argv[1])`, out, ...shots]);
