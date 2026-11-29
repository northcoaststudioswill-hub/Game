// Sponsors (0.28): Respect brings the offer (a rep on the Block), sign, wear their piece, two weekly goals, paid when both are done,
// games without the piece do not count, a missed week is a warning, two and you are dropped, one sponsor at a time.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; });
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
await p.evaluate(() => { __pit.uiPlayer('spon'); window.__tick(3); });
ok('a new player: no sponsor yet, brands start calling at Regular', /NO SPONSOR/.test(await panel()) && /Calls at Regular rank/.test(await panel()));
await p.evaluate(() => __pit.uiClose());
// Regular rank: the rep comes on the Block
await p.evaluate(() => { __pit.S.rep = 500; __pit.S.seenRank = 2; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); }); await p.waitForTimeout(2200); await p.evaluate(() => window.__tick(3));
ok('Regular rank: a rep from GRIP LAB finds you on the Block', /A REP FROM GRIP LAB/.test(await panel()), (await panel()).slice(0, 160));
await p.screenshot({ path: path.join(shots, 'spon-offer.png') });
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'Sign').click());
const s1 = await p.evaluate(() => ({ id: __pit.S.spon && __pit.S.spon.id, owns: __pit.S.owned.includes('k_griplab'), worn: __pit.S.worn.shoes, goals: __pit.S.spon.goals }));
ok('signing puts you in their kicks with two goals for the week', s1.id === 'grip' && s1.owns && s1.worn === 'k_griplab' && s1.goals.length === 2, JSON.stringify(s1));
// a game in their kicks that hits both goals pays
const vc0 = await p.evaluate(() => __pit.S.vc);
await p.evaluate(() => __pit.ev('sponGame')({ win: true, stats: { dunks: 30, ankles: 20, pts: 99, greens: 20, ast: 30, threes: 20 } }));
const s2 = await p.evaluate(() => ({ paid: __pit.S.spon.paid, vc: __pit.S.vc, goals: __pit.S.spon.goals.map(g => g.have + '/' + g.need) }));
ok('both goals done: GRIP LAB pays 700 HC', s2.paid && s2.vc - vc0 === 700, JSON.stringify(s2));
await p.evaluate(() => __pit.ev('sponGame')({ win: true, stats: { dunks: 30, ankles: 20 } })); ok('…once a week', (await p.evaluate(() => __pit.S.vc)) - vc0 === 700);
// a game without the kicks does not count
await p.evaluate(() => { const D = __pit.S.spon; D.goals.forEach(g => g.have = 0); D.paid = false; __pit.S.worn.shoes = 'k_white'; __pit.ev('sponGame')({ win: true, stats: { dunks: 30, ankles: 20 } }); });
ok('a game out of their kicks does not count', await p.evaluate(() => __pit.S.spon.goals.every(g => g.have === 0)));
await p.evaluate(() => { __pit.uiPlayer('spon'); window.__tick(3); }); ok('the SPONSOR tab says you are not wearing it, with PUT IT ON', /Not wearing the Grip Lab Runner/.test(await panel()) && /PUT IT ON/.test(await panel()));
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'PUT IT ON').click()); ok('…which puts them back on', await p.evaluate(() => __pit.S.worn.shoes === 'k_griplab'));
await p.screenshot({ path: path.join(shots, 'spon-tab.png') }); await p.evaluate(() => __pit.uiClose());
// a missed week is a warning; two and you are dropped
await p.evaluate(() => { __pit.S.spon.week = '2000-W1'; __pit.ev('sponWeek')(); });
ok('a missed week: a warning, new goals', await p.evaluate(() => __pit.S.spon && __pit.S.spon.strikes === 1 && __pit.S.spon.week !== '2000-W1'));
await p.evaluate(() => { __pit.S.spon.week = '2000-W2'; __pit.ev('sponWeek')(); }); ok('two missed weeks: dropped', await p.evaluate(() => __pit.S.spon === null));
// one at a time: Static Soda at Certified replaces Grip Lab
await p.evaluate(() => { __pit.ev('sponSign')(__pit.ev('SPON').grip); __pit.S.rep = 2100; __pit.S.seenRank = 4; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); }); await p.waitForTimeout(2200); await p.evaluate(() => window.__tick(3));
const t = await panel(); ok('Certified: STATIC SODA calls, and says you would drop GRIP LAB', /A REP FROM STATIC SODA/.test(t) && /drop GRIP LAB/.test(t));
await p.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(x => x.textContent === 'Sign').click());
ok('signing STATIC SODA drops GRIP LAB', await p.evaluate(() => __pit.S.spon.id === 'static' && __pit.S.worn.top === 't_static'));
// never in a shop
await p.evaluate(() => { __pit.uiClose(); __pit.ev('uiShop')(false, 'shoes'); window.__tick(3); }); ok('sponsor pieces are not sold at The Plug', !/Grip Lab Runner|APEX 2145/.test(await panel()));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
