// 0.50 footwork & fakes: who bites is a read (shooter respect, closeout speed, discipline, distance, repeats); the jab from triple
// threat makes a man who fears your first step give ground; a dead ball pivots in a small circle; the step-through goes past a
// man who bit. node tests/foot50.mjs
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
  for (const q of rest) { q.x = 7; q.z = 12 + q.i; q.st = 'free'; } M.phase = 'live'; M.off = me.team; M.needClear = false; M.clock = 20;
  const bite = ev('fakeBite'), set = () => { me.x = 0; me.z = 7.4; me.vx = me.vz = 0; me.fakeN = 0; o.x = 0; o.z = 6.2; o.vx = o.vz = 0; o.st = 'free'; o.y = 0; o.ai.bitAt = 0; o.aiLvl = 0.6; o.A.perd = 60; o.A.iq = 60; };
  set(); me.A.three = 95; out.shooter = bite(me, o, 1.2, 'hold').ch; me.A.three = 30; out.non = bite(me, o, 1.2, 'hold'); me.A.three = 80;
  set(); out.stand = bite(me, o, 1.2, 'hold').ch; o.vz = 4.5; out.fly = bite(me, o, 1.2, 'hold').ch;
  set(); me.fakeN = 2; out.rep = bite(me, o, 1.2, 'hold').ch;
  set(); o.A.perd = 95; o.A.iq = 95; o.aiLvl = 1; out.disc = bite(me, o, 1.2, 'hold').ch; o.A.perd = 30; o.A.iq = 30; o.aiLvl = 0.2; out.sloppy = bite(me, o, 1.2, 'hold').ch;
  set(); out.far = bite(me, o, 2.5, 'hold').ch;
  // the jab: a tap is a jab (still holding it), a push is a dribble
  const I = ev('IN')[me.ctrl], step = n => { for (let i = 0; i < n; i++) window.__step(1 / 60); };
  set(); M.B.state = 'held'; M.B.holder = me; me.live = 'hold'; me.st = 'free'; o.aiLvl = 0.6;
  I.mx = 0; I.my = -1; step(4); I.mx = 0; I.my = 0; step(2); out.tap = { live: me.live, jab: !!me.jabF };
  me.live = 'hold'; me.jabT = 0; I.my = -1; step(20); I.my = 0; out.push = me.live; step(5);
  const jg = ev('jabGive'); me.jabN = 0; me.A.handle = 95; me.A.speed = 95; me.A.accel = 95; o.A.speed = 40; o.A.perd = 40; out.giveHi = jg(me, o); me.A.handle = 40; me.A.speed = 40; me.A.accel = 40; o.A.speed = 95; o.A.perd = 95; out.giveLo = jg(me, o);
  // the pivot: a little room around the pickup
  set(); o.x = 3; o.z = 9; M.B.state = 'held'; M.B.holder = me; me.live = 'dead'; me.st = 'free'; me.pivotAt = null; step(2); const ax = me.x, az = me.z; I.mx = 1; I.my = 0; step(60); I.mx = 0; out.pivot = Math.hypot(me.x - ax, me.z - az);
  // the step-through: he bit and is up, step past him toward the rim
  set(); M.B.state = 'held'; M.B.holder = me; me.live = 'dead'; me.st = 'free'; me.pivotAt = null; me.z = 5.0; o.z = 4.0; step(1); me.fakeAt = M.time; o.ai.bitBy = me; o.ai.bitAt = M.time; o.st = 'jump'; o.t = 0; o.y = 0.3; o.jumpH = 0.5;
  I.mx = 0.3; I.my = -1; step(2); out.through = me.st; I.mx = 0; I.my = 0;
  // the AI: goes by the man who bit
  const a = o.ai; M.off = o.team; M.B.holder = o; o.live = 'drib'; o.st = 'free'; o.x = 0; o.z = 7; me.x = 0; me.z = 6; me.st = 'jump'; me.ai.bitBy = o; me.ai.bitAt = M.time; a.mode = '';
  out.ai = ev('footAI')(o, a, 7, me, 1, false, 0.6) && a.mode;
  return out; });
const f2 = x => typeof x === 'number' ? +x.toFixed(3) : x;
ok('a shooter sells it, a non-shooter gets NOT BUYING IT', r.shooter > r.non.ch * 1.8 && r.non.why === 'nonshooter', JSON.stringify([f2(r.shooter), f2(r.non.ch), r.non.why]));
ok('a man flying at you bites more than one standing', r.fly > r.stand + 0.05, JSON.stringify([f2(r.stand), f2(r.fly)]));
ok('the third fake in a row: he has seen it', r.rep < r.stand * 0.4, JSON.stringify([f2(r.stand), f2(r.rep)]));
ok('a disciplined defender stays down, a sloppy one jumps', r.sloppy > r.disc * 2, JSON.stringify([f2(r.disc), f2(r.sloppy)]));
ok('too far away to bite', r.far === 0, r.far);
ok('a stick tap from triple threat is a jab (still holding it)', r.tap.live === 'hold' && r.tap.jab, JSON.stringify(r.tap));
ok('a real push starts the dribble', r.push === 'drib', r.push);
ok('a quick handler on a slow man makes him give ground; not the other way round', r.giveHi > 0.6 && r.giveLo < 0.25, JSON.stringify([f2(r.giveHi), f2(r.giveLo)]));
ok('a dead ball pivots in a small circle', r.pivot > 0.2 && r.pivot < 0.47, f2(r.pivot));
ok('he bit: STEP THROUGH', r.through === 'hop', r.through);
ok('the AI goes by the man who bit', r.ai === 'drive', r.ai);
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
