// Phone pass (0.37): every panel the newer features added, at iPhone size with touch. Nothing may stick out past the right
// edge of the screen (a table may scroll inside itself), and in a game the TALK button may not sit on top of another button.
import { createRequire } from 'module'; const { chromium, devices } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), out = process.argv[2] || '/tmp/phone37';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ ...devices['iPhone 13'] });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.evaluate(() => { document.querySelector('#titleBtns .btn').click(); window.__tick(5); document.querySelector('#panel .pf .btn').click(); window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.vc = 50000; S.rep = 20000; S.life.games = 3; __pit.uiClose(); __pit.enterWorld('hub', 0, -8.4, 0); window.__tick(30); });
// anything in the panel past the right edge? (inside a scrolling table is fine)
const over = () => p.evaluate(() => { const W = innerWidth, bad = []; for (const e of document.querySelectorAll('#panel *')) { if (e.closest('table')) continue; const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1 && r.left < W) bad.push((e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 18) + '@' + Math.round(r.right)); }
  const pn = document.getElementById('panel'); return { bad: [...new Set(bad)].slice(0, 5), scroll: pn.scrollWidth > pn.clientWidth + 1 }; });
const res = [];
const check = async (name, open) => { await p.evaluate(open); await p.evaluate(() => window.__tick(3)); const o = await over(); res.push({ name, ...o }); if (o.bad.length || o.scroll) await p.screenshot({ path: path.join(out, name.replace(/\W+/g, '_') + '.png'), timeout: 120000 }).catch(() => { }); await p.evaluate(() => { __pit.uiClose(); window.__tick(2); }); };
for (const t of ['attrs', 'badges', 'moves', 'pers', 'book', 'spon', 'ach', 'road', 'opt']) await check('MY PLAYER ' + t, `__pit.uiPlayer('${t}')`);
for (const t of ['pro', 'shoot', 'tend', 'log', 'scout']) await check('THE BOOK ' + t, `(__pit.ev('bookGame')({ win: true, score: [7, 5], stats: { pts: 9, ast: 3, reb: 4, stl: 1, blk: 1, fgm: 4, fga: 8, threes: 1, dunks: 1, ankles: 1, greens: 1, fouls: 0, chg: 0 } }, { id: 's2' }, {}), __pit.ev('uiStatBook')('${t}'))`);
await check('THE PLUG tops', `__pit.ev('uiShop')(false, 'top')`); await check('THE PLUG fits', `__pit.ev('uiShop')(false, 'fits')`);
await check('TREY book', `__pit.ev('uiBook')()`);
for (const t of ['drills', 'how', 'plan', 'week']) await check('COACH ' + t, `__pit.ev('uiDrills')('hub', '${t}')`);
await check('CRIB UPGRADES', `__pit.ev('uiCrib')()`); await check('HOST A RUN', `__pit.ev('uiHostRun')()`); await check('SAL', `__pit.W.spots.find(s => /SOY DOG/.test(s.label)).fn()`);
await check('TAPE DECK', `__pit.uiPlayer('pers')`);
const bad = res.filter(r => r.bad.length || r.scroll);
ok('phone: nothing sticks out past the screen edge in any new panel', bad.length === 0, bad.map(r => `${r.name}: ${r.bad.join(' | ')}${r.scroll ? ' (panel scrolls sideways)' : ''}`).join(' ;; ') || `${res.length} panels`);
// in a game: the TALK button, when it shows, does not sit on another button
const hud = await p.evaluate(() => { const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); const M = P.MT, me = M.me; M.phase = 'live'; M.B.state = 'held'; M.B.holder = M.P.find(q => q.team !== me.team); P.ev('bigPlay')(me, 'steal'); window.__tick(3);
  const t = document.getElementById('tTALK'), r = t.getBoundingClientRect(), vis = !t.classList.contains('off') && getComputedStyle(t).display !== 'none', hits = [...document.querySelectorAll('.tbtn')].filter(e => e !== t && getComputedStyle(e).display !== 'none' && !e.classList.contains('off')).filter(e => { const q = e.getBoundingClientRect(); return q.width && !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom); }).map(e => e.id);
  return { vis, hits, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
await p.screenshot({ path: path.join(out, 'game-talk.png'), timeout: 120000 }).catch(() => { });
ok('phone: TALK shows after a big play, on screen, clear of the other buttons', hud.vis && hud.inside && hud.hits.length === 0, JSON.stringify(hud));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
