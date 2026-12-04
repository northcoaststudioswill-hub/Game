// Mobile check: emulates an iPhone (touch, portrait), taps through the title and screenshots the touch HUD.
// NODE_PATH=$(npm root -g) node tools/mobile.mjs <outDir> [query]
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/wb-mobile'; fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ ...devices['iPhone 13'] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('useProgram')) errors.push(m.text()); });
await page.goto(`http://localhost:${server.address().port}/${process.argv[3] || ''}`);
await page.waitForTimeout(4000);
await page.screenshot({ path: path.join(out, 'm1-title.png') });
await page.tap('.tmenu button');
await page.waitForTimeout(3000);
await page.screenshot({ path: path.join(out, 'm2-play.png') });
// hold the virtual stick forward
const vw = page.viewportSize();
const cdp = await ctx.newCDPSession(page);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
await touch('touchStart', 80, vw.height - 150); await touch('touchMove', 80, vw.height - 210);
await page.waitForTimeout(1500); await touch('touchEnd');
await page.screenshot({ path: path.join(out, 'm3-moved.png') });
await page.tap('.tb-menu'); await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, 'm4-device.png') });
console.log(JSON.stringify(await page.evaluate(() => ({ pos: WB.players[0] && WB.players[0].pos, src: WB.players[0] && WB.players[0].source, menu: WB.players[0] && WB.players[0].menuOpen }))));
console.log(errors.length ? errors.join('\n') : 'no errors');
await browser.close(); server.close();
