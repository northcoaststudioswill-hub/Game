// 0.52 pick & roll reads: coverage by logic (drop / hedge / over / switch / trap), the screener's man plays it, the screener pops
// or rolls by his shot, the handler reads it (pull-up vs drop, pocket pass behind a hedge, mismatch off a switch), the reject and
// the split. node tests/pnr52.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, ev = P.ev, me = M.me, opp = M.P.filter(q => q.team !== me.team), d = opp[0], sd = opp[1], s = M.P.find(q => q.team === me.team && q !== me), out = {};
  M.phase = 'live'; M.off = me.team; M.needClear = false; M.clock = 20; d.man = me; sd.man = s;
  const cov = ev('pnrCoverage'), base = () => { for (const q of [me, s, d, sd]) { q.H = 2.0; q.A.three = 60; q.A.mid = 60; q.A.handle = 60; q.A.layup = 60; q.A.speed = 60; q.A.perd = 60; q.aiLvl = 0.5; q.st = 'free'; q.slowT = 0; }
    me.x = 0; me.z = 7.6; d.x = 0; d.z = 6.6; s.x = 1.5; s.z = 6.2; sd.x = 1.5; sd.z = 5.0; sd.H = 2.12; s.H = 2.12; me.H = 1.9; d.H = 1.9; };
  base(); me.A.three = 30; me.A.mid = 30; out.drop = cov(me, s, d, sd);
  base(); me.A.three = 85; sd.A.speed = 90; sd.A.perd = 80; out.hedge = cov(me, s, d, sd);
  base(); me.A.three = 85; sd.A.speed = 35; sd.A.perd = 40; out.over = cov(me, s, d, sd);
  base(); me.A.three = 85; sd.H = 1.92; out.sw = cov(me, s, d, sd);
  base(); me.A.three = 95; me.A.handle = 95; me.A.layup = 95; d.aiLvl = 0.9; sd.aiLvl = 0.9; out.trap = cov(me, s, d, sd);
  // the screener's man plays it; the man on the ball fights or goes under
  const set = (k) => { M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; M.pnr = { h: me, s, d, sd, k, at: M.time }; };
  base(); set('drop'); const pd = ev('pnrDef')(sd, s, me); out.dropSpot = pd && +Math.hypot(pd[0], pd[1]).toFixed(2); out.fightDrop = ev('pnrFight')(d);
  base(); set('hedge'); const ph = ev('pnrDef')(sd, s, me); out.hedgeD = ph && +Math.hypot(ph[0] - me.x, ph[1] - me.z).toFixed(2); set('over'); out.fightOver = ev('pnrFight')(d);
  base(); M.pnr = null; me.A.three = 85; d.man = me; sd.man = s; me.H = 1.9; d.H = 1.9; s.H = 1.95; sd.H = 1.95; ev('pnrSet')(s, me); out.swapped = { k: M.pnr.k, d: d.man === s, sd: sd.man === me }; d.man = me; sd.man = s;
  // pop or roll
  base(); set('drop'); s.A.three = 85; out.popShooter = ev('pnrPop')(s); s.A.three = 30; out.popNon = ev('pnrPop')(s);
  // the AI handler: give the ball to s (AI) with me (user) as the screener... use the other team instead
  const h = d, sc = sd, hd = me, sdd = s; M.off = h.team; h.man = null; me.man = h; s.man = sc; const setO = (k) => { M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.st = 'free'; h.ai.pnrDone = -1; M.pnr = { h, s: sc, d: hd, sd: sdd, k, at: M.time - 0.5 }; };
  base(); h.x = 0; h.z = 5.8; hd.x = 0; hd.z = 4.4; sdd.x = 3; sdd.z = 1.5; sc.x = 2.2; sc.z = 6.4; h.A.mid = 85; setO('drop'); out.pullUp = ev('pnrAI')(h, h.ai, hd, 0.7) && h.st;
  base(); h.x = 0; h.z = 6.8; hd.x = -0.6; hd.z = 6.1; sdd.x = 1.0; sdd.z = 6.4; sc.x = 0.8; sc.z = 3.4; let pk = 0; for (let i = 0; i < 10; i++) { setO('hedge'); h.x = 0; h.z = 6.8; if (ev('pnrAI')(h, h.ai, hd, 0.8)) pk++; } out.pocket = pk;
  // the reject: his man has jumped the screen side
  base(); M.off = me.team; d.man = me; sd.man = s; M.B.holder = me; me.x = 0; me.z = 7.6; s.ai.scr = { h: me, t: 0, ph: 0, side: 1, lx: 1, lz: 0, kind: 'set' }; d.x = 0.8; d.z = 7.0; const rj = ev('pnrReject')(me, s); out.reject = { ok: !!rj, gone: !s.ai.scr, slowed: d.slowT > 0 };
  base(); s.ai.scr = { h: me, t: 0, ph: 0, side: 1, lx: 1, lz: 0, kind: 'set' }; d.x = -0.3; d.z = 6.8; out.noReject = !ev('pnrReject')(me, s); s.ai.scr = null;
  // the split
  let sp = 0; for (let i = 0; i < 20; i++) { base(); me.A.handle = 95; d.A.steal = 40; sd.A.steal = 40; set('hedge'); d.x = -0.75; d.z = 6.0; sd.x = 0.75; sd.z = 6.0; me.x = 0; me.z = 6.1; me.vx = 0; me.vz = -4; ev('pnrSplit')(me); if (d.slowT > 0 && sd.slowT > 0) sp++; d.st = sd.st = 'free'; }
  out.split = sp;
  // in a game: a poor-shooting handler calls the screen, the big drops into the paint
  base(); M.pnr = null; M.off = me.team; d.man = me; sd.man = s; me.A.three = 25; me.A.mid = 25; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; me.x = -1.2; me.z = 7.2; d.x = -1.0; d.z = 6.3; s.x = 3.5; s.z = 5.5; sd.x = 3.0; sd.z = 4.8; s.ai.scr = null; me.scrAt = -9;
  ev('callScreen')(me); let f = 0; for (; f < 300 && !(M.pnr && M.pnr.h === me); f++) window.__step(1 / 60); for (let i = 0; i < 50; i++) window.__step(1 / 60);
  out.game = { k: M.pnr && M.pnr.k, f, sdRim: +ev('dHoop')(sd).toFixed(2) };
  return out; });
ok('coverage by logic: drop / hedge / over / switch / trap', r.drop === 'drop' && r.hedge === 'hedge' && r.over === 'over' && r.sw === 'sw' && r.trap === 'trap', JSON.stringify([r.drop, r.hedge, r.over, r.sw, r.trap]));
ok('the drop sits in the paint, the man on the ball goes under', r.dropSpot < 3.3 && r.fightDrop === false, JSON.stringify([r.dropSpot, r.fightDrop]));
ok('the hedge jumps out on the ball, over the top fights', r.hedgeD < 1.3 && r.fightOver === true, JSON.stringify([r.hedgeD, r.fightOver]));
ok('a switch trades men', r.swapped.k === 'sw' && r.swapped.d && r.swapped.sd, JSON.stringify(r.swapped));
ok('a shooter pops against a drop, a non-shooter rolls', r.popShooter && !r.popNon, JSON.stringify([r.popShooter, r.popNon]));
ok('the AI handler pulls up against the drop', r.pullUp === 'shoot', r.pullUp);
ok('the AI handler hits the roller behind the hedge (mostly)', r.pocket >= 6, r.pocket + '/10');
ok('his man jumped the screen: REJECTED IT; not when he is home', r.reject.ok && r.reject.gone && r.reject.slowed && r.noReject, JSON.stringify([r.reject, r.noReject]));
ok('a good handler splits the hedge (often)', r.split >= 10, r.split + '/20');
ok('in a game: a poor shooter calls a screen, the big drops into the paint', r.game.k === 'drop' && r.game.sdRim < 3.6, JSON.stringify(r.game));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
