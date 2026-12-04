// POLISH (0.59): on a phone, toasts stay off open panels, dialogs and the scoreboard; the phone's tabs fit one row; the crib's
// gate sign hides when the camera is inside it; crowd bubbles in a game stay off the buttons.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.evaluate(() => { document.querySelector('#titleBtns .btn').click(); window.__tick(5); document.querySelector('#panel .pf .btn').click(); window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(20); __pit.uiClose(); document.getElementById('toasts').innerHTML = ''; });
const rect = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, s);
const over = (a, c) => a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t;
// a side panel
await p.evaluate(() => { __pit.ev('uiPhone')('texts'); __pit.ev('toast')('TOAST', 'one'); });
await p.waitForTimeout(600); let t = await rect('#toasts .toast'), pin = await rect('#panel .pin');
ok('toast off the side panel', !over(t, pin), JSON.stringify([t, pin]));
const tabs = await p.evaluate(() => { const b = [...document.querySelectorAll('#panel .tabs .btn')]; return new Set(b.map(x => Math.round(x.getBoundingClientRect().top))).size; });
ok('phone tabs on one row', tabs === 1, tabs);
// a dialog
await p.evaluate(() => { __pit.uiClose(); document.getElementById('toasts').innerHTML = ''; __pit.ev('uiDialog')('SOMEBODY', 'A dialog line that is long enough to wrap onto a second line on a phone screen.', [['OK', null]]); __pit.ev('toast')('TOAST', 'two'); });
t = await rect('#toasts .toast'); const card = await rect('#panel .card');
ok('toast off the dialog', !over(t, card), JSON.stringify([t, card]));
// the crib gate sign
await p.evaluate(() => { __pit.uiClose(); __pit.enterWorld('crib', 0, 19.2, Math.PI); window.__tick(40); });
const hid = await p.evaluate(() => { const c = __pit.ev('camera').position; return (__pit.W.camHide || []).map(h => [h.m.visible, +Math.hypot(c.x - h.x, c.z - h.z).toFixed(1)]); });
ok('gate sign hidden when the camera is in it', hid.length === 2 && hid.every(([v, d]) => v === (d > 2.6)), JSON.stringify(hid));
// in a game
await p.evaluate(() => { document.getElementById('toasts').innerHTML = ''; const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's3'), P.TIERS_COURT[0], { tier: 0, mates: [-1, -1], rival: -1, p2: 'off', ct: {} }); window.__tick(30); __pit.ev('toast')('TOAST', 'three'); });
t = await rect('#toasts .toast'); const sb = await rect('#sb');
ok('toast off the scoreboard', !over(t, sb), JSON.stringify([t, sb]));
ok('no page errors', errs === 0, errs);
console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
