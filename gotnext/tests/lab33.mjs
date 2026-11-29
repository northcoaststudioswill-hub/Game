// 0.33: THE BOOK at THE LAB (career, by mode, highs, log, tendencies, scouting, and the Block sitting on your drive hand),
// errands from Sal and Aaron, the home court (lights, scoreboard) and hosting a run at your crib.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; __pit.uiClose(); S.vc = 50000; S.rep = 9000; });

// ---- the Block reads your drive hand
const shade = await p.evaluate(() => { const P = __pit, ev = P.ev; const V = ev('vipData')(); V.g.drv = { L: 2, R: 20 }; const side = ev('bookSide')();
  P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[3], { tier: 3, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60);
  const M = P.MT, me = M.me, d = M.P.find(q => q.team !== me.team && q.man === me) || M.P.find(q => q.team !== me.team); d.man = me; d.aiLvl = 0.85;
  const lat = s => { me.vipSide = s; M.phase = 'live'; M.off = me.team; M.needClear = false; M.B.state = 'held'; M.B.holder = me; me.live = 'hold'; let sum = 0;
    for (let i = 0; i < 150; i++) { me.x = 1.5; me.z = 7; me.vx = me.vz = 0; window.__step(1 / 60); if (i > 80) { const ml = Math.hypot(me.x, me.z); sum += (d.x - me.x) * (me.z / ml) + (d.z - me.z) * (-me.x / ml); } } return sum / 69; };
  const none = lat(0), right = lat(1); P.ev('quitMatch')(); window.__tick(5); return { side, none: +none.toFixed(2), right: +right.toFixed(2) }; });
ok('drive right 90% of the time: the Book says so, and a good defender sits on your right hand', shade.side === 1 && shade.right - shade.none > 0.15, JSON.stringify(shade));

// ---- THE BOOK
const book = await p.evaluate(() => { const ev = __pit.ev, S = __pit.S, mk = (pts, w) => ({ win: w, score: [7, 4], stats: { pts, ast: 2, reb: 3, stl: 1, blk: 0, fgm: 5, fga: 9, threes: 1, dunks: 1, ankles: 0, greens: 1, fouls: 0, chg: 0 } });
  const a = ev('bookGame')(mk(6, true), { id: 's2' }, {}), c = ev('bookGame')(mk(12, false), { id: 's3' }, {}), B = S.vbook;
  const tabs = {}; for (const t of ['pro', 'shoot', 'tend', 'log', 'scout']) { ev('uiStatBook')(t); window.__tick(2); tabs[t] = document.getElementById('panel').innerText.length; } const pro = (ev('uiStatBook')('pro'), window.__tick(2), document.getElementById('panel').innerText); __pit.uiClose();
  return { g: B.all.g, w: B.all.w, by: Object.keys(B.by), hi: B.hi.pts.v, news: c, log: B.log.length, tabs, ppg: /9\.0/.test(pro) }; });
ok('THE BOOK: career, by mode, a game log, highs (and a new high says so)', book.g >= 2 && book.by.includes('s2') && book.by.includes('s3') && book.hi >= 12 && book.news.some(n => /CAREER HIGH: 12 points/.test(n)) && book.log >= 2, JSON.stringify(book));
ok('…every tab draws', Object.values(book.tabs).every(n => n > 60), JSON.stringify(book.tabs));

// ---- errands
const er = await p.evaluate(() => { const P = __pit, ev = P.ev, S = P.S; P.enterWorld('hub', 0, -8.4, 0); window.__tick(30); const W = P.W, out = {};
  S.errands = null; const step = n => { for (let i = 0; i < n; i++) window.__tick(1); };
  const run = () => { const J = S.errands.cur; if (!J) return 'none'; const t = ev('errTarget')(); if (J.k === 'flyers') { for (const n of W.npcs.filter(q => q.name && q.name !== 'SOY DOG SAL').slice(0, 3)) { W.me.x = n.x + 0.6; W.me.z = n.z; step(3); } }
    else if (J.k === 'ball') { W.me.x = J.bx; W.me.z = J.bz; step(3); const g = ev('ERR_GIVERS')[J.g]; W.me.x = g.x; W.me.z = g.z + 0.6; step(3); } else { W.me.x = t[0] + 0.6; W.me.z = t[1]; step(3); } return J.k; };
  const kinds = [], vc0 = S.vc; for (let i = 0; i < 3; i++) { ev('errStart')('sal'); kinds.push(run()); }
  out.kinds = kinds; out.paid = S.vc - vc0; out.left = ev('errLeft')('sal'); out.cur = !!S.errands.cur; out.erin = ev('errLeft')('erin'); out.map = ev('mapPlaces')().some(x => /^JOB/.test(x.n));
  ev('errStart')('erin'); out.map = ev('mapPlaces')().some(x => /^JOB/.test(x.n)); ev('errDrop')(); return out; });
ok('Sal\'s three jobs a day: a plate, a lost ball, flyers; each one pays', er.kinds.length === 3 && new Set(er.kinds).size === 3 && er.paid >= 3 * 70 && er.left === 0 && !er.cur, JSON.stringify(er));
ok('a job shows on the map', er.map);

// ---- the home court and a run there
const hc = await p.evaluate(() => { const P = __pit, ev = P.ev, S = P.S; S.crib.lights = 3; S.crib.board = 2; S.crib.floor = 2; S.crib.hoop = 2; P.enterWorld('crib', 0, 19.2, Math.PI); window.__tick(20); const out = { kind: P.W.kind, host: P.W.spots.some(s => /HOST A RUN/.test(s.label)) };
  P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[2], { tier: 2, mates: [-1], rival: -1, p2: 'off', ct: {}, crib: true }); window.__tick(3); for (let i = 0; i < 60; i++) window.__step(1 / 60);
  const M = P.MT; out.court = M.cfg.court; out.board = !!(M.home && M.home.board); M.score = [3, 1]; window.__step(1 / 60); out.shows = M.home && M.home.board.last;
  const g0 = (S.vbook.by.home && S.vbook.by.home.g) || 0, vc0 = S.vc; M.score = [7, 1]; ev('endMatch')(); window.__tick(10); out.back = P.W && P.W.kind; out.homeG = S.vbook.by.home.g - g0; out.vc = S.vc - vc0; return out; });
ok('your crib: lights, scoreboard, HOST A RUN', hc.kind === 'crib' && hc.host, JSON.stringify(hc));
ok('a run at home is on your court, the scoreboard keeps the score, and you come back home after', hc.court === 'show' && hc.board && hc.shows === '3:1' && hc.back === 'crib' && hc.homeG === 1 && hc.vc > 0, JSON.stringify(hc));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
