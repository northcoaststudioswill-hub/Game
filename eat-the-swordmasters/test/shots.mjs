// node test/shots.mjs <tag:js ...>: loads the build, runs scenes in the page, screenshots.
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
import fs from 'fs';
const OUT = process.env.OUT || new URL('../out', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const [w, h] = (process.env.VP || '1280x720').split('x').map(Number);
const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  p = await b.newPage({ viewport: { width: w, height: h } }),
  errs = [];
p.on('pageerror', (e) => errs.push(e.stack.slice(0, 400)));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 600)));
await p.goto(process.env.GAME || new URL('../dist/index.html', import.meta.url).href);
await p.waitForTimeout(1200);
// adv(n): advance n exact 1/60 s frames without waiting for the slow software renderer
await p.evaluate(() => {
  window.requestAnimationFrame = () => 0;
  window.adv = (n, f) => {
    const G = __ets,
      r = G.R.render;
    G.R.render = () => {};
    for (let i = 0; i < n; i++) {
      if (i === n - 1) G.R.render = r;
      f && f(i);
      G.step(1 / 60);
    }
    G.R.render = r;
  };
});
await p.waitForTimeout(100);
for (const a of process.argv.slice(2)) {
  const i = a.indexOf(':'),
    tag = a.slice(0, i),
    js = a.slice(i + 1);
  try {
    const r = await p.evaluate(`(async()=>{const G=__ets,wait=ms=>new Promise(r=>setTimeout(r,ms));${js}})()`);
    if (r != null) console.log(tag, JSON.stringify(r));
  } catch (e) {
    errs.push(tag + ' ' + e.message.slice(0, 300));
  }
  if (!tag.startsWith('_')) await p.screenshot({ path: `${OUT}/${tag}.png` });
}
console.log('ERRS', JSON.stringify(errs.slice(0, 4), null, 1));
await b.close();
