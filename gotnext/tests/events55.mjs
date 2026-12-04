// 0.55 block events: Wednesday contest night (one official round on the rack against three shooters), Friday block party (games
// pay more), the Saturday Classic (semifinal, a tougher final, a title), the organizer's morning text. node tests/events55.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
const ev = (s) => p.evaluate(s => __pit.ev(s), s);
// Wednesday
await ev('evDayOverride = 3'); await p.evaluate(() => { __pit.S.phone = null; __pit.ev('phoneDaily')(); __pit.ev('uiPhone')('week'); window.__tick(3); });
let t = await panel(); ok('Wednesday: CONTEST NIGHT in the week with an ENTER button and the field', /CONTEST NIGHT/.test(t) && /ENTER THE CONTEST/.test(t) && /Field:/.test(t), t.replace(/\s+/g, ' ').slice(0, 260));
const sh = await p.evaluate(() => !!__pit.S.phone.th.SHARPIE && __pit.S.phone.th.SHARPIE.some(m => /CONTEST NIGHT/.test(m.txt)));
ok('the organizer (Sharpie) texted about it in the morning', sh);
await p.screenshot({ path: path.join(shots, 'events-week.png') });
await p.evaluate(() => { [...document.querySelectorAll('#panel .btn')].find(x => /ENTER THE CONTEST/.test(x.textContent)).click(); window.__tick(5); });
const r1 = await p.evaluate(() => ({ prac: __pit.MT && __pit.MT.practice, on: __pit.S.events.contest && __pit.S.events.contest.on }));
ok('entering starts the official rack round', r1.prac === 'rack' && r1.on, JSON.stringify(r1));
const vc0 = await p.evaluate(() => __pit.S.vc);
await p.evaluate(() => { const M = __pit.MT; M.rackScore = 30; M.rackT = 0.02; for (let i = 0; i < 400 && __pit.MT; i++) window.__step(1 / 60); window.__tick(10); });
t = await panel(); const r2 = await p.evaluate(() => ({ place: __pit.S.events.contest.place, again: __pit.ev('evContestEnter')(), titles: __pit.S.events.titles.contest, vc: __pit.S.vc }));
ok('30 on the rack wins it: CONTEST NIGHT standings, paid, a title', /CONTEST NIGHT/.test(t) && /YOU WON/.test(t) && r2.place === 1 && r2.titles === 1 && r2.vc - vc0 >= 400 + 150, JSON.stringify(r2) + ' ' + t.replace(/\s+/g, ' ').slice(0, 160));
ok('one official round a day', r2.again === false);
await p.evaluate(() => __pit.uiClose());
// Friday
await ev('evDayOverride = 5'); const r3 = await p.evaluate(() => __pit.ev('evGame')({ win: true, stats: {} }, {}, __pit.TIERS_COURT[0]));
ok('Friday: the block party bumps every game', r3 && r3.repM === 0.3 && r3.vcM === 0.1, JSON.stringify(r3));
await ev('evDayOverride = 2'); ok('Tuesday: nothing extra', await p.evaluate(() => __pit.ev('evGame')({ win: true, stats: {} }, {}, __pit.TIERS_COURT[0]) === null));
// Saturday
await ev('evDayOverride = 6'); await p.evaluate(() => { __pit.S.events.classic = null; });
const r4 = await p.evaluate(() => { const P = __pit; P.ev('evClassicPlay')(); window.__tick(3); const semi = { cl: !!(P.MT && P.MT.cfg), opp: P.MT.P.filter(q => q.team !== P.MT.me.team).map(q => q.aiLvl)[0] };
  P.MT.paused = true; const g1 = P.ev('evGame')({ win: true, stats: {} }, { classic: true }, P.TIERS_COURT[0]); P.ev('evClassicPlay')(); window.__tick(3); const fin = P.MT.P.filter(q => q.team !== P.MT.me.team).map(q => q.aiLvl)[0];
  const g2 = P.ev('evGame')({ win: true, stats: {} }, { classic: true }, P.TIERS_COURT[0]); return { semi, fin, g1: g1.notes, g2: g2.notes, won: P.S.events.classic.won, titles: P.S.events.titles.classic, again: P.ev('evClassicPlay')() }; });
ok('Saturday: semifinal, then a tougher final', r4.semi.cl && r4.fin > r4.semi.opp && /into the final/.test(r4.g1.join()), JSON.stringify(r4));
ok('…win it: champions, a title, no more games today', r4.won && r4.titles === 1 && /CHAMPS/.test(r4.g2.join()) && r4.again === false, JSON.stringify(r4.g2));
const r5 = await p.evaluate(() => { const P = __pit; P.S.events.classic = null; P.ev('evClassicPlay')(); window.__tick(3); const g = P.ev('evGame')({ win: false, stats: {} }, { classic: true }, P.TIERS_COURT[0]); return { n: g.notes, out: P.S.events.classic.out, again: P.ev('evClassicPlay')() }; });
ok('lose and you are out', r5.out && r5.again === false && /out in the semifinal/.test(r5.n.join()), JSON.stringify(r5));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
