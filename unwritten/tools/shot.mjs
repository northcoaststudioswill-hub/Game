// Screenshot helper: node tools/shot.mjs out.png "?query" [width height] [waitMs] [jsToEval]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { resolve } from 'node:path';
const [out, query = '', w = '1280', h = '720', wait = '1200', js = ''] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.log('[error]', e.message));
await page.goto('file://' + resolve('index.html') + query);
await page.waitForTimeout(+wait);
if (js) console.log('[eval]', JSON.stringify(await page.evaluate(js)));
await page.screenshot({ path: out });
await browser.close();
