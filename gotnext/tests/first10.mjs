// The first ten minutes, as a new player sees them: title, builder, the Block and Walk-On, Coach's board, the first game,
// the results, back on the Block. Screenshots of each step for a look. node tests/first10.mjs outdir
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), out = process.argv[2] || '/tmp/first10';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(90));
let n = 0; const shot = async (name) => { await p.evaluate(() => window.__tick(2)); await p.screenshot({ path: path.join(out, String(++n).padStart(2, '0') + '-' + name + '.png'), timeout: 180000 }).catch(() => console.log('shot skipped', name)); };
await shot('title');
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(20)); await shot('builder');
await p.click('#panel .pf .btn'); await p.evaluate(() => window.__tick(150)); await shot('block-arrive');
await p.evaluate(() => window.__tick(60)); await shot('walkon');
await p.evaluate(() => { const b2 = [...document.querySelectorAll('#panel .btn')][0]; if (b2) b2.click(); window.__tick(600); }); await shot('follow-walkon');
await p.evaluate(() => { for (let i = 0; i < 200; i++) window.__tick(1); }); await shot('coach');
await p.evaluate(() => { __pit.uiClose(); __pit.ev('uiDrills')('hub'); window.__tick(5); }); await shot('coach-board');
await p.evaluate(() => { __pit.uiClose(); const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(60); }); await shot('game-start');
await p.evaluate(() => { for (let i = 0; i < 600; i++) window.__step(1 / 60); window.__tick(5); }); await shot('game-play');
await p.evaluate(() => { const M = __pit.MT; M.score = [7, 4]; __pit.ev('endMatch')(); window.__tick(60); }); await shot('results');
await p.evaluate(() => { __pit.uiClose(); window.__tick(120); }); await shot('after-first-game');
console.log(errs.length ? 'PAGE ERRORS ' + errs.length : 'NO PAGE ERRORS'); await b.close();
