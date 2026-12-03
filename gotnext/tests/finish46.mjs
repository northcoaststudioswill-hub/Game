// 0.46 the finish read: a man in the air gets the up-and-under, a chaser gets it up early, a big waiting at the rim gets it
// over the top from out or waited out up close, help from the side gets the hands switched; layups from the angles kiss off
// the glass (never down the middle); a drive at a waiting big from mid range becomes a runner. node tests/finish46.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, ev = P.ev, me = M.me, o = M.P.find(q => q.team !== me.team), rest = M.P.filter(q => q !== me && q !== o), out = {};
  for (const q of rest) { q.x = 7; q.z = 12 + q.i; q.st = 'free'; } me.A.layup = 99; me.A.iq = 90; me.A.close = 80; M.phase = 'live'; M.off = me.team; M.needClear = false; const rd = ev('finishRead'), thr = () => ev('rimThreat')(me);
  const many = (f, n = 40) => { const c = {}; for (let i = 0; i < n; i++) { const k = f(); c[k] = (c[k] || 0) + 1; } return c; };
  // a man in the air
  me.x = 0.3; me.z = 1.8; me.vx = 0; me.vz = -3; o.x = 0.2; o.z = 0.8; o.st = 'jump'; o.y = 0.4; o.vx = o.vz = 0; out.air = many(() => rd(me, thr(), 3, 1.8));
  // a chaser on his hip, nobody at the rim
  o.st = 'free'; o.y = 0; me.x = 0.4; me.z = 3.2; me.vx = 0; me.vz = -4; o.x = 0.5; o.z = 4.3; o.vx = 0; o.vz = -4; out.chase = many(() => rd(me, thr(), 4, 3.2));
  // a big waiting at the rim, straight on: from out, and up close
  o.vx = o.vz = 0; o.x = 0; o.z = 0.5; me.x = 0; me.z = 2.4; me.vx = 0; me.vz = -3; out.bigOut = many(() => rd(me, thr(), 3, 2.4)); me.z = 1.3; out.bigIn = many(() => rd(me, thr(), 3, 1.3));
  // help from the side
  me.x = 0; me.z = 2.0; o.x = 0.95; o.z = 1.0; out.side = many(() => rd(me, thr(), 3, 2.0));
  // the glass: from the angle, and down the middle
  const g = ev('finishGlass'), f = { type: 'layup', kind: 'lay' }; me.x = 1.2; me.z = 1.1; out.glassAngle = many(() => g(me, f), 60); me.x = 0; me.z = 1.6; out.glassMid = many(() => g(me, f), 60);
  // the runner: a drive from mid range at a big at the rim
  o.x = 0; o.z = 0.6; o.st = 'free'; me.x = 0.2; me.z = 3.3; me.vx = 0; me.vz = -4.2; me.st = 'free'; me.user = true; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; const ok = ev('startShot')(me, 'user', false); out.runner = { st: me.st, floater: !!(me.shot && me.shot.floater), ok };
  return out; });
const top = c => Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
ok('a man in the air: UP AND UNDER', top(r.air) === 'under', JSON.stringify(r.air));
ok('a chaser on his hip: get it up early', /quick|finger/.test(top(r.chase)), JSON.stringify(r.chase));
ok('a big waiting at the rim: over the top from out', top(r.bigOut) === 'over', JSON.stringify(r.bigOut));
ok('…and hang and wait him out up close', top(r.bigIn) === 'hang', JSON.stringify(r.bigIn));
ok('help from the side: switch hands away from it', top(r.side) === 'switch', JSON.stringify(r.side));
ok('from the angle it kisses off the glass (often), down the middle never', (r.glassAngle.true || 0) > 20 && !r.glassMid.true, JSON.stringify([r.glassAngle, r.glassMid]));
ok('a drive at a waiting big from mid range: a RUNNER', r.runner.floater, JSON.stringify(r.runner));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
