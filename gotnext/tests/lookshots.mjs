// Look shots: the same four views every time (a game, a close-up of players, the Block, The Plug), for before/after comparisons.
// node tests/lookshots.mjs outdir prefix
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), out = process.argv[2] || '/tmp/look', pre = process.argv[3] || 'x';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.coachMet = 1; S.life.games = 3; S.tips = { all: 1 }; __pit.uiClose(); });
const snap = n => p.screenshot({ path: path.join(out, pre + '-' + n + '.png'), timeout: 180000 });
await p.evaluate(() => { const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's3'), P.TIERS_COURT[2], { tier: 2, mates: [-1, -1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 400; i++) window.__step(1 / 60); window.__tick(40); document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); });
await snap('game');
await p.evaluate(() => { const M = __pit.MT; M.hl = { p: M.me, t: 0, dur: 99 }; window.__tick(60); });
await snap('players');
await p.evaluate(() => { __pit.ev('quitMatch')(); window.__tick(5); __pit.uiClose(); __pit.enterWorld('hub', 2, 6, Math.PI * 0.75); __pit.W.yaw = Math.PI * 0.72; window.__tick(160); document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); });
await snap('block');
await p.evaluate(() => { __pit.ev('uiShop')(false, 'top'); window.__tick(20); document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); });
await snap('plug');
await b.close();
