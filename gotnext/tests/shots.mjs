// New shots (0.27): bank shots off the glass from the wings, a heave when the clock is dying, tip-ins on an offensive board in the
// air, and the self-alley-oop off the backboard. In a real Street 2v2 (practice has none of them), opponents moved out of the way.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.S.tut = 1; __pit.devMax(); __pit.uiClose(); });
// a live trip in a 2v2: me at (x, z) with the ball, everybody else far away
const trip = (x, z) => p.evaluate(([x, z]) => { const P = __pit; for (const k in P.keys) P.keys[k] = false;
  if (!P.MT || P.MT.cfg.mode.id !== 's2') { P.uiClose(); P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); }
  const M = P.MT, me = M.me; M.phase = 'live'; M.needClear = false; M.off = me.team; M.clock = 14; M.play = null;
  for (const q of M.P) { q.st = 'free'; q.y = 0; q.vx = q.vz = 0; if (q !== me) { q.x = q.team === me.team ? -8 : 8; q.z = 12; } }
  me.x = x; me.z = z; me.face = Math.atan2(-x, -z); M.B.state = 'held'; M.B.holder = me; M.B.tip = false; M.B.bank = null; M.B.heave = false; me.tipQ = false; me.live = 'drib'; const I = P.IN[0]; I.mx = I.my = 0; I.b = false; return true; }, [x, z]);
const shoot = () => p.evaluate(() => { const ev = __pit.ev, M = __pit.MT, me = M.me, I = __pit.IN[0]; ev('startShot')(me, 'btn'); for (let i = 0; i < 3; i++) { I.b = true; window.__step(1 / 60); } I.b = false;      /* the button held, as a player would */ if (me.st !== 'shoot') return { st: me.st }; me.shot.hold = me.shot.rel; ev('releaseShot')(me); const B = M.B; return { bank: !!B.bank, heave: !!B.heave, make: B.make, kind: B.kind }; });
const fly = () => p.evaluate(() => { const M = __pit.MT, B = M.B; let hitZ = null, n = 0; const s0 = M.score.slice(); while ((B.state === 'shot' || B.state === 'through') && n < 200) { window.__step(1 / 60); n++; if (B.bank && B.bank.hit && hitZ === null) hitZ = +B.pos.z.toFixed(2); } return { hitZ, scored: M.score[M.me.team] - s0[M.me.team], st: B.state }; });
// banks
let banks = 0, glass = 0, made = 0;
for (let i = 0; i < 16; i++) { await trip(i % 2 ? 2.6 : -2.6, 2.6); const r = await shoot(); if (r.bank) { banks++; const f = await fly(); if (f.hitZ !== null && f.hitZ < -0.2) glass++; if (f.scored > 0) made++; } }
ok('bank shots from the wings (2.6, 2.6)', banks >= 4, `${banks} of 16 went for the glass`); ok('…and the ball really meets the backboard first', glass === banks, `${glass} of ${banks} touched z<-0.2`); ok('…and they go in (a maxed player)', made >= Math.max(1, banks - 3), `${made} of ${banks}`);
let straight = 0; for (let i = 0; i < 8; i++) { await trip(0, 4.0); const r = await shoot(); if (r.bank) straight++; } ok('no glass from straight on', straight === 0, straight + ' of 8');
// heave
await trip(0.5, 9.6); await p.evaluate(() => { __pit.MT.clock = 1.0; }); const hv = await shoot(); ok('a heave when the clock is dying from way out', hv.heave, JSON.stringify(hv));
// tip-in: an offensive rebound, in the air at the rim, holding jump (a weaker dunker, so no putback dunk)
await p.evaluate(() => { const S = __pit.S; for (const k in S.attrs) S.attrs[k] = 60; });
await p.evaluate(() => { const P = __pit; P.uiClose(); P.MT = null; }).catch(() => { });
let tips = 0, tipMade = 0; for (let i = 0; i < 10; i++) { await trip(0.6, 1.1); const r = await p.evaluate(() => { const M = __pit.MT, me = M.me, B = M.B, I = __pit.IN[0]; window.__A = window.__A || Object.assign({}, me.A); me.A.dunk = 40; me.A.close = 80; me.A.reb = 80;      /* no putback dunk for him: a tip (p.A is the in-game rating) */
    B.holder = null; B.state = 'loose'; B.rebound = true; B.lastTeam = 1 - me.team; B.pos.set(0.45, 3.5, 0.95); B.vel.set(0.1, -0.5, 0.2); const s0 = M.score[me.team];
    I.bP = true; I.b = true; window.__step(1 / 60); I.bP = false;      /* jump for it, and keep holding */
    for (let k = 0; k < 40; k++) { I.b = true; window.__step(1 / 60); if (B.tip || (B.state === 'held' && B.holder === me && me.st !== 'jump')) break; }
    const tipped = !!B.tip; window.__tm = (window.__tm || []).concat([[B.tip, B.make, B.state, +B.T.toFixed(2)]]); I.b = false; for (let k = 0; k < 60 && B.state === 'shot'; k++) window.__step(1 / 60); return { tip: tipped, scored: M.score[me.team] - s0 }; }); if (r.tip) tips++; if (r.scored > 0) tipMade++; }
console.log('   tips', JSON.stringify(await p.evaluate(() => window.__tm)));
await p.evaluate(() => { if (window.__A) Object.assign(__pit.MT.me.A, window.__A); });      /* his real ratings back for the self-oop */
ok('tip-ins on an offensive board in the air, holding jump', tips >= 5 && tipMade >= 2, `${tips} of 10 tipped, ${tipMade} went in`);
// self-oop: a maxed player sprinting at the rim from 6 m, View / F
await p.evaluate(() => { __pit.devMax(); __pit.uiClose(); __pit.MT = null; }).catch(() => { });
let oops = 0, dunked = 0;
for (let i = 0; i < 6; i++) { await trip(0.3, 7.4); const r = await p.evaluate(() => { const M = __pit.MT, me = M.me, B = M.B, I = __pit.IN[0]; const s0 = M.score[me.team];
    me.stam = 100; me.celebT = 0; for (let k = 0; k < 24; k++) { I.my = -1; I.mx = 0; I.sprint = true; window.__step(1 / 60); }
    const can = __pit.ev('canSelfOop')(me); I.oopE = true; window.__step(1 / 60); const st0 = B.state; let fin = false, oop = false;
    for (let k = 0; k < 120; k++) { I.my = -1; I.sprint = true; window.__step(1 / 60); if (me.st === 'finish') { fin = true; oop = oop || !!me.finish.oop; } if (M.score[me.team] > s0) break; }
    I.my = 0; I.sprint = false; return { can, st0, fin, oop, scored: M.score[me.team] - s0 }; });
  if (r.st0 === 'glass') oops++; if (r.oop && r.scored > 0) dunked++; console.log('   self-oop', i, JSON.stringify(r)); }
ok('the self-oop throws it off the glass', oops === 6, oops + ' of 6'); ok('…and he catches it up there and dunks it', dunked >= 4, dunked + ' of 6');
await trip(0.3, 6.4); ok('standing still it says why not', await p.evaluate(() => { const I = __pit.IN[0]; I.oopE = true; window.__step(1 / 60); return __pit.MT.B.state === 'held'; }));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
