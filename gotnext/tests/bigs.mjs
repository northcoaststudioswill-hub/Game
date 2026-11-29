// Skill moves for bigs (0.29): the sky hook from the post (6'10"+), the drop-step dunk (72+ Dunk), and the short roll when the ball
// handler is trapped (the screener stops at the line, calls for it, and makes the play 4-on-3). In a real Street 2v2 / 3v3.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.S.tut = 1; __pit.uiClose(); });
const game = id => p.evaluate(id => { const P = __pit; P.uiClose(); P.launchGame(P.MODES.find(m => m.id === id), P.TIERS_COURT[0], { tier: 0, mates: id === 's3' ? [-1, -1] : [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); return true; }, id);
// a post-up at (x, z): me with the ball, backing in, everyone else out of the way except one defender behind me
const post = (x, z, H, dunk) => p.evaluate(([x, z, H, dunk]) => { const P = __pit, M = P.MT, me = M.me, I = P.IN[0]; M.phase = 'live'; M.needClear = false; M.off = me.team; M.clock = 14;
  for (const q of M.P) { q.st = 'free'; q.y = 0; q.vx = q.vz = 0; if (q !== me) { q.x = q.team === me.team ? -8 : 8; q.z = 12; } }
  me.x = x; me.z = z; me.H = H; me.A.close = 85; me.A.dunk = dunk; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; me.post = true; me.face = Math.atan2(x, z);
  const d = M.P.find(q => q.team !== me.team); d.x = x * 0.75; d.z = z * 0.75;
  const l = Math.hypot(x, z); I.mx = -x / l; I.my = -z / l; me.in.dx = I.mx; me.in.dz = I.my; I.lt = true; window.__step(1 / 60); me.post = true; I.bP = true; window.__step(1 / 60); I.bP = false; I.lt = false; I.mx = I.my = 0;      /* holding the post button, then shoot with the stick toward the rim */
  return { st: me.st, sky: !!(me.shot && me.shot.sky), type: me.finish && me.finish.type, H: me.H }; }, [x, z, H, dunk]);
await game('s2');
const sk = await post(0.6, 4.1, 2.13, 60); ok('a 7-footer\'s post hook is a SKY HOOK', sk.st === 'shoot' && sk.sky, JSON.stringify(sk));
const hk = await post(0.6, 4.1, 1.93, 60); ok('a 6\'4" post hook is a plain hook', hk.st === 'shoot' && !hk.sky, JSON.stringify(hk));
// the sky hook is harder to contest: same defender, same spot, compare make rates over 300 each
const rate = sky => p.evaluate(sky => { const P = __pit, M = P.MT, me = M.me, ev = P.ev; let made = 0;
  for (let i = 0; i < 300; i++) { M.phase = 'live'; me.st = 'free'; me.x = 0.6; me.z = 4.6; const d = M.P.find(q => q.team !== me.team); d.x = 0.45; d.z = 3.8; d.st = 'jump'; d.handsUp = true; M.B.state = 'held'; M.B.holder = me;
    ev('startShot')(me, 'stick', true, { sky }); me.shot.hold = me.shot.rel; ev('releaseShot')(me); if (M.B.state === 'shot' && M.B.make) made++; d.st = 'free'; }      /* a blocked shot is a miss (it used to read the last shot's make) */
  return made; }, sky);
const r0 = await rate(false), r1 = await rate(true); ok('…and it beats a contest more often', r1 > r0, `hook ${r0}/300, sky hook ${r1}/300 from 4.6 m over a hand`);
const dd = await post(0.5, 2.3, 2.0, 85); ok('a dunker\'s drop step ends in a DROP-STEP DUNK', dd.st === 'finish' && dd.type === 'dunk', JSON.stringify(dd));
const dl = await post(0.5, 2.3, 2.0, 55); ok('a non-dunker\'s drop step is still a layup', dl.st === 'finish' && dl.type === 'layup', JSON.stringify(dl));
// the short roll: 3v3, you call the pick, both their men jump you, the screener stops at the line
await game('s3');
const sr = await p.evaluate(() => { const P = __pit, M = P.MT, me = M.me, ev = P.ev, I = P.IN[0]; M.phase = 'live'; M.needClear = false; M.off = me.team; M.clock = 14; M.play = null;
  for (const q of M.P) { q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.ai.scr = null; }
  const mates = M.P.filter(q => q.team === me.team && q !== me), opp = M.P.filter(q => q.team !== me.team);
  me.x = 0.5; me.z = 7.6; mates[0].x = 2.5; mates[0].z = 6.2; mates[1].x = -5; mates[1].z = 3; opp[0].x = 0.5; opp[0].z = 6.8; opp[1].x = 2.3; opp[1].z = 5.6; opp[2].x = -4.4; opp[2].z = 2.6;
  M.B.state = 'held'; M.B.holder = me; me.live = 'drib';
  ev('callScreen')(me); const scr = mates.find(q => q.ai.scr); if (!scr) return { err: 'no screen' };
  let short = false, at = null;
  for (let i = 0; i < 420; i++) { I.mx = I.my = 0; if (M.B.holder !== me) { M.B.state = 'held'; M.B.holder = me; } if (scr.ai.scr && scr.ai.scr.ph === 1 && i < 300) me.x -= 0.035;      /* he comes off the screen (into the trap) */
    for (const o of opp.slice(0, 2)) { o.x += (me.x + (o === opp[0] ? 0.5 : -0.5) - o.x) * 0.2; o.z += (me.z - 0.6 - o.z) * 0.2; }      /* both of them on the ball: a trap */
    window.__step(1 / 60); if (scr.ai.scr && scr.ai.scr.short) short = true; if (short && scr.callT > 0 && Math.abs(scr.z - 4.6) < 0.8) { at = [+scr.x.toFixed(1), +scr.z.toFixed(1)]; break; } }
  if (!at) return { short, scr: [scr.x, scr.z] };
  ev('doPass')(me, scr); let did = '';
  for (let i = 0; i < 120 && !did; i++) { I.mx = I.my = 0; window.__step(1 / 60); if (M.B.holder === scr && scr.st !== 'free') did = scr.st; if (M.B.state === 'pass' && M.B.from === scr) did = 'pass'; if (M.B.state === 'shot' && M.B.shooter === scr) did = 'shot'; if (scr.ai.mode === 'drive' && M.B.holder === scr) did = 'drive'; }
  return { short, at, did };
});
ok('trapped: the screener rolls short, to the line, calling for it', sr.short && sr.at, JSON.stringify(sr));
ok('…and with it he makes the play (pass, floater or drive)', !!sr.did, JSON.stringify(sr.did));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
