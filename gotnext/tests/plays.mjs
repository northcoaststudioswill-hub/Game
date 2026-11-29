// Smarter teammates (0.23): play calls (ISO, PICK & ROLL, CUTTER from keys 1 2 3) and the give-and-go, in a real Street 3v3.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.S.tut = 1; });
// a fresh 3v3 trip: me on the right wing with the ball, teammates and defenders where the game puts them
const setup = (keyName) => p.evaluate(() => { const P = __pit; for (const k in P.keys) P.keys[k] = false; P.uiClose();
  if (!P.MT || P.MT.cfg.mode.size !== 3) P.launchGame(P.MODES.find(m => m.id === 's3'), P.TIERS_COURT[1], { tier: 1, mates: [-1, -1], rival: -1, p2: 'off', ct: {} });
  window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); const M = P.MT, me = M.me; M.phase = 'live'; M.needClear = false; M.off = me.team; M.clock = 14; M.play = null;
  for (const q of M.P) { q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.ai.gng = 0; q.ai.scr = null; q.callT = 0; }
  const mates = M.P.filter(q => q.team === me.team && q !== me); me.x = 4.2; me.z = 6.2; mates[0].x = 2.5; mates[0].z = 2; mates[1].x = -3.5; mates[1].z = 6;
  M.P.filter(q => q.team !== me.team).forEach((q, i) => { const m = [me, ...mates][i]; q.x = m.x * 0.85; q.z = m.z * 0.85; });
  M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; return true; });
const press = k => p.evaluate(k => { __pit.keys[k] = true; window.__tick(1); __pit.keys[k] = false; window.__tick(1); }, k);      /* the real key, through the game's input polling (two drawn frames) */
const mates = () => p.evaluate(() => { const M = __pit.MT, me = M.me; return M.P.filter(q => q.team === me.team && q !== me).map(q => ({ x: +q.x.toFixed(1), z: +q.z.toFixed(1), d: +__pit.ev('dHoop')(q).toFixed(1), scr: !!q.ai.scr, call: +(q.callT || 0).toFixed(2), gng: q.ai.gng > 0 })); });
// hold the ball still: the dribble only (no stick), let n frames pass
const hold = n => p.evaluate(n => { const M = __pit.MT, me = M.me, I = __pit.IN[0]; for (let i = 0; i < n; i++) { if (M.B.holder !== me && M.B.state !== 'shot') { M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; } I.mx = I.my = 0; I.sprint = false; window.__step(1 / 60); } }, n);

// ISO
await setup(); await hold(120); const before = await mates();
await setup(); await press('Digit1'); const called = await p.evaluate(() => __pit.MT.play && __pit.MT.play.k); await hold(150); const iso = await mates();
ok('1 calls ISO', called === 'iso');
ok('ISO: both teammates clear to the far side or deep', iso.every(m => m.x < 0.5 || Math.hypot(m.x - 4.2, m.z - 6.2) > 5.5), 'no call ' + JSON.stringify(before.map(m => [m.x, m.z])) + ' → ISO ' + JSON.stringify(iso.map(m => [m.x, m.z])));
ok('ISO: nobody comes to screen', iso.every(m => !m.scr));
// PICK & ROLL
await setup(); await press('Digit2'); await hold(20); const pnr = await mates();
ok('2 calls PICK & ROLL: a teammate comes to screen', pnr.some(m => m.scr), JSON.stringify(pnr));
// CUTTER
await setup(); await press('Digit3'); let best = 99, call = 0; for (let i = 0; i < 12; i++) { await hold(10); const m = await mates(); best = Math.min(best, ...m.map(x => x.d)); call = Math.max(call, ...m.map(x => x.call)); }
ok('3 calls CUTTER: a teammate gets to the rim calling for it', best < 2.6 && call > 0, `closest ${best} m, calling ${call}`);
// give-and-go (AI passes, then cuts): over 30 passes from an AI teammate to me, how many cut
const gng = await p.evaluate(() => { let n = 0; const M = __pit.MT, me = M.me, doPass = __pit.ev('doPass');
  for (let t = 0; t < 30; t++) { const a = M.P.find(q => q.team === me.team && q !== me); a.x = -4; a.z = 6.5; a.st = 'free'; a.ai.gng = 0; me.x = 4; me.z = 6; me.st = 'free'; M.B.state = 'held'; M.B.holder = a; M.phase = 'live'; M.needClear = false; M.play = null;
    for (const q of M.P) if (q.team !== me.team) { q.x = 0; q.z = 9; }      /* the lane is open */
    doPass(a, me); if (a.ai.gng > 0) n++; }
  return n; });
ok('give-and-go: an AI passer often cuts after the pass', gng >= 5 && gng <= 25, gng + ' of 30');
// you pass and cut: does he give it back? 12 tries, you sprint to the rim after passing
let back = 0;
for (let t = 0; t < 24; t++) {
  await setup(); const r = await p.evaluate(() => { const P = __pit, M = P.MT, me = M.me, a = M.P.find(q => q.team === me.team && q !== me); a.x = 3.8; a.z = 8.2;
    for (const q of M.P) if (q.team !== me.team && q.man !== me) { } const myD = M.P.find(q => q.team !== me.team && q.man === me); if (myD) { myD.x = 6.5; myD.z = 8.5; }      /* your man is ball-watching up top */
    const I = P.IN[0]; P.ev('doPass')(me, a); for (let i = 0; i < 25; i++) { I.mx = I.my = 0; window.__step(1 / 60); }
    for (let i = 0; i < 90; i++) { const l = Math.hypot(me.x, me.z) || 1; I.mx = -me.x / l; I.my = -me.z / l; I.sprint = true; window.__step(1 / 60); if (M.B.holder === me || (M.B.state === 'pass' && M.B.to === me)) { I.mx = I.my = 0; I.sprint = false; return true; } }
    I.mx = I.my = 0; I.sprint = false;
    return false; });
  if (r) back++;
}
ok('you give and go: he often hits you on the cut', back >= 10, back + ' of 24 (about half is right: sometimes your man stays with you)');
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
