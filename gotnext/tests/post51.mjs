// 0.51 the post game: the move against the read (leaning, giving room, shorter, taller), doubles by logic (a real threat, a
// help man whose own man can't shoot), the AI kicks out of the double, a face-up beats a slower man. node tests/post51.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, ev = P.ev, me = M.me, opp = M.P.filter(q => q.team !== me.team), o = opp[0], o2 = opp[1], mate = M.P.find(q => q.team === me.team && q !== me), out = {};
  M.phase = 'live'; M.off = me.team; M.needClear = false; M.clock = 20; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; me.st = 'free';
  const rd = ev('postRead'), mark = ev('postMark'), park = () => { mate.x = 6.5; mate.z = 7; o2.x = 6.5; o2.z = 6; o2.st = 'free'; };
  const set = (gap) => { park(); me.x = 1.6; me.z = 2.6; me.vx = me.vz = 0; me.H = 2.0; o.H = 2.0; me.postAt = -9; const d = Math.hypot(me.x, me.z); o.x = me.x - me.x / d * gap; o.z = me.z - me.z / d * gap; o.st = 'free'; o.slowT = 0; me.A.str = 70; o.A.str = 70; };
  set(0.8); me.postAt = M.time; out.lean = rd(me).k; set(1.3); out.off = rd(me).k; set(0.8); me.H = 2.12; out.short = rd(me).k; set(0.8); out.tight = rd(me).k;
  set(0.8); me.postAt = M.time; out.dropLean = mark(me, 'drop'); out.slowed = o.slowT > 0; set(1.3); out.turnOff = mark(me, 'turn'); set(0.8); me.H = 2.12; out.hookShort = mark(me, 'hook'); set(0.8); o.H = 2.14; out.hookTall = mark(me, 'hook');
  // the double: a dominant post, a help man whose man can't shoot
  const dbl = ev('postDouble'); set(0.8); me.post = true; me.A.close = 95; me.A.str = 95; o.A.intd = 40; o.A.str = 40; mate.x = 6.6; mate.z = 3.5; mate.A.three = 30; o2.aiLvl = 0.8;
  out.dblYes = dbl(o2, me, mate); mate.A.three = 92; out.dblShooter = dbl(o2, me, mate); mate.A.three = 30; me.A.close = 45; me.A.str = 45; o.A.intd = 90; o.A.str = 90; out.dblWeak = dbl(o2, me, mate);
  // the double in a game: the help man comes
  me.A.close = 95; me.A.str = 95; o.A.intd = 40; o.A.str = 40; const IN = ev('IN')[me.ctrl]; IN.lt = true; o2.man = mate; o.man = me;
  for (let i = 0; i < 130; i++) { me.live = 'drib'; window.__step(1 / 60); } IN.lt = false; out.dblGame = { d: +ev('dist')(o2, me).toFixed(2), post: me.post, said: !!o2.ai.dbl };
  // the AI kicks out of the double
  M.phase = "live"; M.needClear = false; M.off = o.team; M.B.holder = o; o.live = "drib"; o.st = 'free'; o.x = 1.6; o.z = 2.6; o.post = true; o.ai.postT = 1.5; o.ai.kickSeen = false; o.aiLvl = 1; me.x = 1.2; me.z = 1.8; me.st = 'free'; mate.x = 2.4; mate.z = 2.0; mate.st = 'free'; o2.x = -6; o2.z = 5; o2.st = 'free';
  let kicked = 0; for (let k = 0; k < 10; k++) { o.ai.kickSeen = false; M.B.holder = o; M.B.state = 'held'; o.st = 'free'; o.post = true; o.ai.postT = 1.5; o.x = 1.6; o.z = 2.6; ev('aiThink')(o, 1 / 60); if (M.B.holder !== o) kicked++; } out.kick = kicked; out.kdbg = { kt: !!ev("postKickTarget")(o), near: M.P.filter(q => q.team !== o.team && ev("dist")(q, o) < 1.9).length, o2: [o2.x, o2.z, o2.st, ev("nearestOpp")(o2)[1].toFixed(2)], ph: M.phase, pnr: !!M.pnr };
  // the face-up: a slower man gets beat
  M.off = me.team; M.B.holder = me; M.B.state = 'held'; set(1.0); me.A.speed = 90; me.A.handle = 90; me.A.accel = 90; o.A.speed = 40; o.A.perd = 40; ev('postFaceUp')(me); me.vx = -3; me.vz = -1; ev('postStep')(me); out.faceUp = o.slowT;
  return out; });
const f2 = x => typeof x === 'number' ? +x.toFixed(3) : x;
ok('the read: leaning / off / shorter / tight', r.lean === 'lean' && r.off === 'off' && r.short === 'short' && r.tight === 'tight', JSON.stringify([r.lean, r.off, r.short, r.tight]));
ok('drop step on a man leaning: easier, and he is slow to turn', r.dropLean < 0.7 && r.slowed, JSON.stringify([r.dropLean, r.slowed]));
ok('turnaround on a man giving room: easier', r.turnOff < 0.8, r.turnOff);
ok('hook over a shorter man easier, into a taller one harder', r.hookShort < 0.8 && r.hookTall > 1.1, JSON.stringify([r.hookShort, r.hookTall]));
ok('a dominant post gets doubled off a non-shooter, not off a shooter, a weak post not at all', r.dblYes && !r.dblShooter && !r.dblWeak, JSON.stringify([r.dblYes, r.dblShooter, r.dblWeak]));
ok('in a game the help man comes to double', r.dblGame.d < 1.9 && r.dblGame.said, JSON.stringify(r.dblGame));
ok('the AI post man kicks it out of the double (mostly)', r.kick >= 7, r.kick + '/10 ' + JSON.stringify(r.kdbg));
ok('facing up a slower man: FACE UP, GONE', r.faceUp > 0.3, f2(r.faceUp));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
