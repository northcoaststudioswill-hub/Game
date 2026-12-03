// 0.47 passing variety: a fronted post man gets it over the top, hands up in your face gets a bounce, side to side is a
// skip, a lob goes over a short man's hands (a chest pass does not), a good passer with a man sitting on the lane throws a
// no-look that is harder to read, and a lob to a cutter has to be on time (better passers are). node tests/pass47.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, ev = P.ev, me = M.me, h = M.P.find(q => q.team === me.team && q !== me), def = M.P.filter(q => q.team !== me.team), o = def[0], o2 = def[1], out = {};
  const reset = () => { for (const q of M.P) { q.script = x => { x.vx = x.vz = 0; }; q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.pf = null; q.handsUp = false; q.laneJump = false; q.user = false; q.x = 7 + q.i; q.z = 12; } M.phase = 'live'; M.off = me.team; M.needClear = false; M.clock = 14; M.B.state = 'held'; M.B.holder = h; h.live = 'hold'; h.A.pass = 60; h.b.build.style = 'x'; };
  const pass = () => { M.B.state = 'held'; M.B.holder = h; h.st = 'free'; M.B.pos.set(h.x, 1.1, h.z); ev('doPass')(h, me); return M.B.pk; };
  // fronted post
  reset(); h.x = 5.2; h.z = 4.6; me.x = 1.8; me.z = 1.7; o.x = 2.2; o.z = 2.3; o.pf = { c: me, mode: 'front', at: M.time }; out.entry = pass();
  // hands up in his face
  reset(); h.x = 0; h.z = 6.5; me.x = 3.5; me.z = 5; o.x = 0.3; o.z = 5.6; o.handsUp = true; out.bounce = pass();
  // side to side
  reset(); h.x = -5; h.z = 4.5; me.x = 5; me.z = 4.5; out.skip = pass(); reset(); h.x = 0; h.z = 7; me.x = 4; me.z = 5; out.chest = pass();
  // over a short man's hands: a defender sat at the middle of the lane
  const steals = (k, HH = 1.85) => { let n = 0; for (let i = 0; i < 40; i++) { reset(); h.x = -5; h.z = 4.5; me.x = 5; me.z = 4.5; o.x = 0; o.z = 4.5; o.H = HH; o.A.steal = 90; o.st = 'free'; pass(); M.B.pk = k; for (let f = 0; f < 90 && M.B.state === 'pass'; f++) window.__step(1 / 60); if (M.B.holder === o) n++; } return n; };
  out.stChest = steals('chest'); out.stSkip = steals('skip'); out.stSkipBig = steals('skip', 2.15);
  // no look: a 95 passer, a man near the lane
  const nl = (pa) => { let n = 0, st = 0; for (let i = 0; i < 60; i++) { reset(); h.A.pass = pa; h.x = 0; h.z = 7; me.x = 4.5; me.z = 4.5; o.x = 2.4; o.z = 6.6; pass(); if (M.B.nolook) n++; } return n; }; out.nl95 = nl(95); out.nl50 = nl(50);
  // oop timing
  const ot = pa => { let n = 0; h.A.pass = pa; h.A.iq = pa; for (let i = 0; i < 200; i++) if (ev('oopTiming')(h, me)) n++; return n / 200; }; me.callT = 0; out.oop30 = ot(30); out.oop95 = ot(95);
  for (const q of M.P) q.script = null; return out; });
ok('a fronted post man gets it over the top', r.entry === 'entry', r.entry);
ok('hands up in his face: a bounce under them', r.bounce === 'bounce', r.bounce);
ok('side to side over the help: a skip (and the plain one is still a chest pass)', r.skip === 'skip' && r.chest === 'chest', r.skip + ' / ' + r.chest);
ok('a skip goes over a short man\'s hands, a chest pass through him gets picked, a big man can still get a hand on it', r.stSkip <= 2 && r.stChest >= 8 && r.stSkipBig >= 4, JSON.stringify([r.stChest, r.stSkip, r.stSkipBig]));
ok('a good passer with a man on the lane throws the no-look, a plain one never', r.nl95 >= 15 && r.nl50 === 0, JSON.stringify([r.nl95, r.nl50]));
ok('a lob to a cutter has to be on time: the good passer is, more often', r.oop95 > 0.85 && r.oop30 < r.oop95 - 0.15, JSON.stringify([r.oop30, r.oop95]));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
