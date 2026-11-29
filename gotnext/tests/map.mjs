// The map (0.24): M opens it, places listed, GO walks you there (arrives), ⚡ jumps there, TRAVEL changes place, screenshots.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
async function page(vp) { const ctx = await b.newContext({ viewport: vp }); await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
  const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
  await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(20); __pit.uiClose(); __pit.S.tut = 1; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); }); return p; }      /* the first-day greeter already met: he stops a new player for a chat */
const p = await page({ width: 900, height: 506 });
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
await p.keyboard.press('KeyM'); await p.evaluate(() => window.__tick(5));
const t = await panel(); ok('M opens the map on The Block', /MAP · THE BLOCK/.test(t) && /THE PLUG/.test(t) && /THE CAGES|ENTER THE CAGES/.test(t) && /TRAVEL/.test(t), t.replace(/\s+/g, ' ').slice(0, 200));
await p.screenshot({ path: path.join(shots, 'map-block.png') });
// GO to THE PLUG: walks there by itself
const go = await p.evaluate(() => { const c = [...document.querySelectorAll('#panel .card')].find(x => /THE PLUG/.test(x.textContent)); [...c.querySelectorAll('.btn')].find(x => x.textContent === 'GO').click(); return !!__pit.W.auto; });
ok('GO starts walking, the goal arrow says where', go && await p.evaluate(() => { window.__tick(3); return /GOING TO THE PLUG/.test(document.getElementById('goal').textContent); }));
const trace = await p.evaluate(() => { const ws = __pit.ev('worldStep'), W = __pit.W, out = []; let n = 0; while (W.auto && n < 900) { ws(1 / 60); __pit.ev('clearEdges')(); n++; if (n % 60 === 0) out.push([+W.me.x.toFixed(1), +W.me.z.toFixed(1)]); } return { n, arrived: !W.auto, out }; });      /* the world simulation without drawing it */
const arrived = trace.arrived, n = trace.n; console.log('   path', JSON.stringify(trace.out));
const pos = await p.evaluate(() => ({ x: +__pit.W.me.x.toFixed(1), z: +__pit.W.me.z.toFixed(1), near: __pit.W.near && __pit.W.near.label }));
ok('…and arrives at The Plug', arrived && Math.hypot(pos.x - 13.6, pos.z + 5.6) < 2.6, `${n} frames → ${JSON.stringify(pos)}`);
// ⚡ to the back lot
await p.keyboard.press('KeyM'); await p.evaluate(() => window.__tick(3));
await p.evaluate(() => { const c = [...document.querySelectorAll('#panel .card')].find(x => /BACK LOT/.test(x.textContent)); [...c.querySelectorAll('.btn')].find(x => x.textContent === '⚡').click(); window.__tick(3); });
const p2 = await p.evaluate(() => ({ x: __pit.W.me.x, z: __pit.W.me.z })); ok('⚡ puts you at the back lot', Math.hypot(p2.x + 3.6, p2.z - 17.2) < 1.6, JSON.stringify(p2));
// a real push cancels GO
await p.keyboard.press('KeyM'); await p.evaluate(() => window.__tick(3)); await p.evaluate(() => { const c = [...document.querySelectorAll('#panel .card')].find(x => /THE LAB/.test(x.textContent)); [...c.querySelectorAll('.btn')].find(x => x.textContent === 'GO').click(); window.__tick(10); __pit.keys.KeyS = true; window.__tick(5); __pit.keys.KeyS = false; });
ok('pushing the stick takes over', !(await p.evaluate(() => !!__pit.W.auto)));
// travel
await p.keyboard.press('KeyM'); await p.evaluate(() => window.__tick(3)); await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'THE CAGES').click()); await p.evaluate(() => window.__tick(20));
ok('TRAVEL → THE CAGES', await p.evaluate(() => __pit.W.kind === 'pit'));
await p.keyboard.press('KeyM'); await p.evaluate(() => window.__tick(3)); ok('the map works in The Cages too', /MAP · THE CAGES/.test(await panel())); await p.screenshot({ path: path.join(shots, 'map-cages.png') });
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'MY CRIB').click()); await p.evaluate(() => window.__tick(20)); ok('TRAVEL → MY CRIB', await p.evaluate(() => __pit.W.kind === 'crib'));
// phone
const q = await page({ width: 390, height: 844 }); await q.evaluate(() => { document.body.classList.add('touch'); window.__tick(5); });
ok('the 🗺 button is on the bar', await q.evaluate(() => { const b = document.querySelector('#emobar [data-em="map"]'); return !!b && b.offsetParent !== null; }));
await q.evaluate(() => document.querySelector('#emobar [data-em="map"]').click()); await q.evaluate(() => window.__tick(5)); await q.screenshot({ path: path.join(shots, 'map-phone.png') });
ok('🗺 opens the map on a phone', await q.evaluate(() => /MAP · THE BLOCK/.test(document.getElementById('panel').textContent)));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
