// 0.34: drip worth buying (boosts by rarity, a cap), FRESH and full fits, try-on at The Plug, and betting on yourself at Trey's.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; __pit.uiClose(); S.vc = 100000; S.rep = 20000; __pit.enterWorld('hub', 0, -8.4, 0); window.__tick(20); });

const cat = await p.evaluate(() => { const D = __pit.ev('DRIP'), sum = d => d.buff ? Object.values(d.buff).reduce((a, b) => a + b, 0) : 0, bud = [1, 2, 4, 6, 9];
  const paid = D.filter(d => d.src === 'shop' && d.slot !== 'hair' && d.slot !== 'ball'), low = paid.filter(d => sum(d) < bud[d.r]);
  const byR = [0, 1, 2, 3, 4].map(r => { const l = paid.filter(d => d.r === r); return l.length ? +(l.reduce((t, d) => t + sum(d), 0) / l.length).toFixed(1) : 0; });
  return { n: paid.length, low: low.map(d => d.n).slice(0, 5), byR, none: paid.filter(d => !d.buff).length }; });
ok('every piece at The Plug (not hair or balls) gives a boost at least its rarity\'s worth', cat.low.length === 0 && cat.none === 0, JSON.stringify(cat));
ok('…and rarer is worth more: GR → LIMITED → EXCLUSIVE → GRAIL → 1 OF 1', cat.byR.every((v, i) => i === 0 || v > cat.byR[i - 1]), JSON.stringify(cat.byR));
const cap = await p.evaluate(() => { const ev = __pit.ev, D = ev('DRIP'), b = JSON.parse(JSON.stringify(ev('myBuild')())); for (const a of ev('ATTRS')) b.attrs[a.id] = 60;
  for (const sl of ['head', 'face', 'top', 'arm', 'bottom', 'socks', 'shoes', 'back']) { const best = D.filter(d => d.slot === sl && d.buff && d.buff.speed).sort((x, y) => y.buff.speed - x.buff.speed)[0] || D.filter(d => d.slot === sl && d.buff).sort((x, y) => y.r - x.r)[0]; if (best) b.worn[sl] = best.id; }
  const A = ev('effAttrs')(b, false); let raw = 0; for (const sl in b.worn) { const d = ev('DRIPS')[b.worn[sl]]; if (d && d.buff && d.buff.speed) raw += d.buff.speed; } return { raw, speed: A.speed - 60 }; });
ok('stacked drip stops at +8 a rating', cap.speed <= 8 && cap.speed > 0, JSON.stringify(cap));

const fr = await p.evaluate(() => { const ev = __pit.ev, S = __pit.S, D = ev('DRIP'), out = {}; const keep = JSON.parse(JSON.stringify(S.worn));
  out.plain = ev('freshOf')(S.worn).T.n; out.rep0 = ev('cribFx')('rep');
  for (const sl of ['head', 'face', 'top', 'arm', 'bottom', 'socks', 'shoes', 'back']) { const g = D.filter(d => d.slot === sl && d.src === 'shop' && d.r >= 3)[0]; if (g) { S.worn[sl] = g.id; if (!S.owned.includes(g.id)) S.owned.push(g.id); } }
  const f = ev('freshOf')(S.worn); out.iced = f.T.n; out.s = f.s; out.rep1 = ev('cribFx')('rep'); out.brav = ev('cribFx')('brav');
  const ft = ev('FITS')[0]; for (const id of ft.items) { const d = ev('DRIPS')[id]; S.worn[d.slot] = id; } const f2 = ev('freshOf')(S.worn); out.fit = f2.fit && f2.fit.id; out.vc = ev('freshFx')('vc');
  Object.assign(S.worn, keep); return out; });
ok('FRESH: a plain fit is PLAIN; a grail fit is ICED or better and pays Respect and Bravado', fr.plain === 'PLAIN' && /ICED|UNTOUCHABLE/.test(fr.iced) && fr.rep1 >= fr.rep0 + 0.12 && fr.brav >= 0.12, JSON.stringify(fr));
ok('a full fit from one game: FULL FIT, +10% HC', !!fr.fit && fr.vc === 0.1, JSON.stringify({ fit: fr.fit, vc: fr.vc }));

// try it on
const tr = await p.evaluate(() => { const P = __pit, ev = P.ev, S = P.S, top0 = S.worn.top; ev('uiShop')(false, 'top'); window.__tick(2);
  const btn = [...document.querySelectorAll('#panel .btn')].find(e => e.textContent.trim() === 'TRY ON'); btn.click(); window.__tick(2); const trying = S.worn.top !== top0 && !S.owned.includes(S.worn.top), shows = /TRYING ON/.test(document.getElementById('panel').innerText);
  P.uiClose(); window.__tick(2); const back = S.worn.top === top0;
  ev('uiShop')(false, 'top'); window.__tick(2); [...document.querySelectorAll('#panel .btn')].find(e => e.textContent.trim() === 'TRY ON').click(); window.__tick(2); const tried = S.worn.top; [...document.querySelectorAll('#panel .btn')].find(e => /^BUY/.test(e.textContent.trim()) && e.closest('.card').innerText.includes('TRYING ON')).click(); window.__tick(2); P.uiClose(); window.__tick(2);
  return { trying, shows, back, kept: S.worn.top === tried && S.owned.includes(tried) }; });
ok('TRY ON puts it on you; walk out without buying and it comes off; buy it and it stays', tr.trying && tr.shows && tr.back && tr.kept, JSON.stringify(tr));

// bet on yourself
const sb = await p.evaluate(() => { const P = __pit, ev = P.ev, S = P.S, out = {}; S.selfBet = null; ev('uiBook')(); window.__tick(2); out.card = /BET ON YOURSELF/.test(document.getElementById('panel').innerText);
  const click = t => [...document.querySelectorAll('#panel .btn')].find(e => e.textContent.trim().startsWith(t)).click();
  click('WIN THE GAME'); window.__tick(1); click('SCORE 4+'); window.__tick(1); click('100'); window.__tick(1); const vc0 = S.vc; click('BET ON ME'); window.__tick(1); out.placed = !!S.selfBet && S.vc === vc0 - 100 && S.selfBet.odds === 3.06; P.uiClose();
  const res = (win, pts) => ({ win, score: win ? [7, 3] : [3, 7], stats: { pts, ast: 0, reb: 0, stl: 0, blk: 0, dunks: 0, greens: 0, threes: 0, ankles: 0, fouls: 0 } });
  const v1 = S.vc; out.win = ev('selfSettle')(res(true, 5)); out.paid = S.vc - v1;
  S.selfBet = { ids: ['win', 'p7'], stake: 100, odds: 5.04 }; const v2 = S.vc; out.lose = ev('selfSettle')(res(true, 5)); out.lost = S.vc - v2;
  S.selfBet = { ids: ['win'], stake: 100, odds: 1.8 }; out.quit = ev('selfSettle')({ quit: true }); out.none = S.selfBet; return out; });
ok('Trey\'s: BET ON YOURSELF, pick win + score 4+ for 100 at 3.06', sb.card && sb.placed, JSON.stringify(sb));
ok('it hits: paid 306; one leg misses: nothing; quit: Trey keeps it', sb.win.won && sb.paid === 306 && !sb.lose.won && sb.lost === 0 && /SCORE 7\+/.test(sb.lose.note) && !sb.quit.won && sb.none === null, JSON.stringify({ paid: sb.paid, lose: sb.lose.note, quit: sb.quit.note }));
// a real game settles it
const real = await p.evaluate(() => { const P = __pit, ev = P.ev, S = P.S; S.selfBet = { ids: ['win'], stake: 50, odds: 1.8 };
  P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 60; i++) window.__step(1 / 60);
  const v = S.vc; P.MT.score = [7, 0]; ev('endMatch')(); window.__tick(10); return { settled: S.selfBet === null, gained: S.vc - v }; });
ok('the ticket settles after your next real game', real.settled && real.gained > 90, JSON.stringify(real));
await p.evaluate(() => { const ev = __pit.ev, S = __pit.S, D = ev('DRIP'); const g = D.find(d => d.slot === 'top' && d.r === 4) || D.find(d => d.slot === 'top' && d.r === 3); S.worn.top = g.id; __pit.enterWorld('hub', 0, -8.4, 0); window.__tick(20); ev('uiShop')(false, 'top'); window.__tick(20); });
await p.screenshot({ path: process.env.SHOT || '/tmp/drip34.png' });
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
