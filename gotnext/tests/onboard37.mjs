// 0.37 onboarding and menus: the first-week goals (three at a time, paid, SHOW ME, the goal line), the one-time tips when each
// new thing first matters, HOW IT WORKS covering the new systems, and MY PLAYER's groups with dots on what is new.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.coachMet = 1; S.life.games = 1; __pit.uiClose(); __pit.enterWorld('hub', 0, -8.4, 0); window.__tick(30); });
const wk = await p.evaluate(() => { const ev = __pit.ev, S = __pit.S, out = {}; out.open1 = ev('weekOpen')().map(g => g.id);
  const vc0 = S.vc; S.life.greens = 1; ev('weekCheck')(true); out.paid = S.vc - vc0; out.after = ev('weekOpen')().map(g => g.id);
  S.life.wins = 1; S.vbook = S.vbook || { all: {}, by: {}, log: [], hi: {} }; S.vbook.all.talk = 1; ev('weekCheck')(true); out.batch2 = ev('weekOpen')().map(g => g.id);
  S.week.day = 'yesterday'; ev('weekCheck')(true); out.dayOpens = ev('weekOpen')().length;
  __pit.W.me.x = 0; __pit.W.me.z = 0; for (let i = 0; i < 5; i++) window.__tick(1); const g = document.getElementById('goal'); out.goal = g && g.style.display !== 'none' ? g.innerText.replace(/\n/g, ' · ') : '';
  ev('uiDrills')('hub', 'week'); window.__tick(2); out.tab = /FIRST WEEK/.test(document.getElementById('panel').innerText); const sm = [...document.querySelectorAll('#panel .btn')].find(e => e.textContent.trim() === 'SHOW ME'); sm.click(); window.__tick(2); out.auto = __pit.W.auto ? __pit.W.auto.n : (document.querySelector('#panel h2') || {}).textContent; __pit.W.auto = null; __pit.uiClose();
  return out; });
ok('first week: three goals open (win, talk, green)', JSON.stringify(wk.open1) === '["win","talk","green"]', wk.open1.join(','));
ok('…a goal done pays at once; all three done opens the next three', wk.paid === 60 && wk.after.length === 2 && JSON.stringify(wk.batch2) === '["book","errand","tryon"]', JSON.stringify({ paid: wk.paid, after: wk.after, batch2: wk.batch2 }));
ok('…a new day opens the next three even if these are not done', wk.dayOpens === 6, wk.dayOpens);
ok('…the goal line on the Block shows the next one, Coach\'s board has FIRST WEEK with SHOW ME', /FIRST WEEK/.test(wk.goal) && wk.tab && !!wk.auto, JSON.stringify({ goal: wk.goal, auto: wk.auto }));
// one-time tips
const jit = await p.evaluate(() => { const ev = __pit.ev, S = __pit.S, out = {}; S.tips = {}; const toasts = () => [...document.querySelectorAll('#toasts .toast')].map(t => t.innerText.split('\n')[0]);
  __pit.W.me.x = 10.2; __pit.W.me.z = -1.2; for (let i = 0; i < 3; i++) window.__tick(1); out.errand = toasts().some(t => /ERRANDS/.test(t));
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 60; i++) window.__step(1 / 60);
  ev('bigPlay')(P.MT.me, 'make'); out.talk = toasts().some(t => /TRASH TALK/.test(t)); const n = document.querySelectorAll('#toasts .toast').length; ev('bigPlay')(P.MT.me, 'make'); out.once = document.querySelectorAll('#toasts .toast').length === n; ev('quitMatch')(); window.__tick(5); P.uiClose(); return out; });
ok('one-time tips: near Sal (errands), a first big play (TALK), and only once', jit.errand && jit.talk && jit.once, JSON.stringify(jit));
const how = await p.evaluate(() => { __pit.ev('uiDrills')('hub', 'how'); window.__tick(2); const t = document.getElementById('panel').innerText.toUpperCase(); __pit.uiClose(); return ['TRASH TALK', 'BLOCKS AND STEALS', 'STREET SMARTS BY DOING', 'THE BOOK', 'DRIP AND FRESH', 'ERRANDS, BETS AND THE CRIB'].filter(x => !t.includes(x)); });
ok('HOW IT WORKS covers the new systems', how.length === 0, how.join(', ') || 'all there');
const mp = await p.evaluate(() => { const S = __pit.S; S.seenTab = {}; __pit.uiPlayer('attrs'); window.__tick(2); const g = [...document.querySelectorAll('#panel .grps .btn')].map(e => e.textContent.trim()); const careerDot = g.some(x => /CAREER •/.test(x));
  __pit.uiPlayer('book'); window.__tick(2); const bookTxt = /OPEN THE BOOK/.test(document.getElementById('panel').innerText); __pit.uiPlayer('attrs'); window.__tick(2); const g2 = [...document.querySelectorAll('#panel .grps .btn')].map(e => e.textContent.trim()); __pit.uiClose(); return { g, careerDot, bookTxt, after: g2.some(x => /CAREER •/.test(x)) }; });
ok('MY PLAYER: PLAYER · CAREER · SOCIAL · OPTIONS, a dot on what is new, gone once seen', mp.g.length === 4 && mp.careerDot && mp.bookTxt && !mp.after, JSON.stringify(mp));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
