// 0.49 rebounding depth: a good rebounder reads the miss off the hand (short comes back out, long goes to the far side,
// longer off longer shots; the read spot is nearer where real misses come down than the old spot), a smart guard hangs back for the long one on a three, a well-timed jump beats a
// mistimed one, a stronger man rips a board away from a weaker one, and up in traffic on the offensive glass he keeps it alive.
// node tests/reb49.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, ev = P.ev, me = M.me, h = M.P.find(q => q.team === me.team && q !== me), def = M.P.filter(q => q.team !== me.team), d = def[0], o = def[1], out = {}, B = M.B;
  for (const q of M.P) { q.script = x => { x.vx = x.vz = 0; }; q.st = 'free'; q.y = 0; q.x = 7 + q.i; q.z = 12; } M.phase = 'live'; M.off = me.team; M.needClear = false;
  const spot = (q, sx, sz, e) => { B.sx = sx; B.sz = sz; B.err = e; return ev('rebSpot')(q, [0, 1.2]).map(v => +v.toFixed(2)); };
  d.A.reb = 90; d.A.iq = 85; d.aiLvl = 0.9; o.A.reb = 30; o.A.iq = 40; o.aiLvl = 0.2; d.x = -1; d.z = 2; o.x = -1; o.z = 2;
  out.good = spot(d, 5, 4, 0.3); out.short = spot(d, 5, 4, -0.3); out.bad = spot(o, 5, 4, 0.3); out.goodL = spot(d, -5, 4, 0.3); out.close = spot(d, 1.5, 1.2, 0); out.far = spot(d, 5, 4, 0); out.deep = ev('rebZones')(); B.sx = 5; B.sz = 4; out.mid = ev('rebZones')();
  // real misses from the right wing (a jumper from 5.2, 4.0): where do they come down?
  const s = h; s.A.mid = 25; s.A.three = 25; s.script = (x) => { x.vx = x.vz = 0; if (x.st === 'shoot' && !x.shot.released && x.t >= (x.shot.aiRel || x.shot.rel)) ev('releaseShot')(x); }; let land = [], tries = 0;
  for (const q of M.P) if (q !== s) { q.x = 7 + q.i; q.z = 12; }
  while (land.length < 40 && tries < 160) { tries++; M.phase = 'live'; M.off = s.team; M.clock = 14; s.x = 5.2; s.z = 4.0; s.st = 'free'; s.y = 0; B.state = 'held'; B.holder = s; s.live = 'hold'; B.pos.set(s.x, 1.2, s.z); ev('startShot')(s, 'ai', false, { jumper: true });
    let reb = false; for (let f = 0; f < 400; f++) { M.clock = 14; window.__step(1 / 60); if (B.state === 'loose' && B.rebound) reb = true; if (reb && B.pos.y < 1.6 && B.vel.y < 0) { land.push([B.pos.x, B.pos.z, B.err || 0]); break; } if (!reb && f > 220) break; if (M.phase !== 'live' && !reb) break; } }
  const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), avg = f => land.reduce((t, l) => t + f(l), 0) / land.length; B.sx = 5.2; B.sz = 4.0; const rs = l => { B.err = l[2]; return ev('rebSpot')(d, [0, 1.2]); };
  out.land = land.length; out.dRead = +avg(l => dd(l, rs(l))).toFixed(2); out.dNaive = +avg(l => dd(l, [0, 1.2])).toFixed(2);
  // the long man on a three
  B.kind = 'three'; B.shooter = s; B.sx = 6.5; B.sz = 3; h.A.reb = 80; me.A.iq = 85; me.A.reb = 80; me.aiLvl = 0.9; out.longMan = ev('rebLongMan')(me); me.A.reb = 30; me.A.iq = 40; me.aiLvl = 0.2; out.longBad = ev('rebLongMan')(me);
  // timing
  const jq = M.P[0]; jq.st = 'jump'; jq.y = 0.55; out.jHigh = ev('rebJump')(jq); jq.y = 0.08; out.jLow = ev('rebJump')(jq); jq.st = 'free'; jq.y = 0;
  // rips: a strong man on a weak rebounder, and the other way
  const rip = (sa, sb) => { let n = 0; d.A.str = sa; d.A.reb = sa; me.A.str = sb; me.A.reb = sb; me.A.handle = 50; d.x = 0.5; d.z = 1.5; me.x = 0.9; me.z = 1.5; d.st = me.st = 'free'; for (let i = 0; i < 300; i++) { d.cwin = {}; if (ev('rebRip')(d) === me) n++; } return n; };
  out.ripStrong = rip(35, 95); out.ripWeak = rip(95, 35);
  // keep it alive: the shooter's side near the rim, and the other side never
  B.shooter = s; let al = 0, dl = 0; for (let i = 0; i < 200; i++) { me.x = 0.6; me.z = 1.1; me.A.reb = 70; if (ev('rebAlive')(me)) al++; d.x = 0.6; d.z = 1.1; if (ev('rebAlive')(d)) dl++; } out.alive = al; out.aliveD = dl;
  for (const q of M.P) q.script = null; return out; });
console.log(JSON.stringify(r));
ok('a good rebounder reads it off the hand: long goes to the far side (mirrored from the other wing), short comes back out; a bad one stays put', r.good[0] < -0.8 && r.goodL[0] > 0.8 && r.short[0] > 1.5 && Math.abs(r.bad[0]) < 0.4, JSON.stringify([r.good, r.goodL, r.short, r.bad]));
ok('longer shots, longer rebounds: the read spot is further out off a wing jumper than off a short one', Math.hypot(...r.far) > Math.hypot(...r.close) + 0.5, JSON.stringify([r.far, r.close]));
ok('real misses come down nearer the read spot than the old one', r.land >= 20 && r.dRead < r.dNaive - 0.3, JSON.stringify([r.land, r.dRead, r.dNaive]));
ok('on a three a smart teammate hangs back for the long one, a bad one does not', r.longMan && Math.hypot(...r.longMan) > 4 && !r.longBad, JSON.stringify([r.longMan, r.longBad]));
ok('a jump that is high when he gets there beats a mistimed one', r.jHigh > r.jLow + 0.2, JSON.stringify([r.jHigh, r.jLow]));
ok('a stronger man rips a board away from a weaker one, almost never the other way', r.ripStrong > 30 && r.ripWeak < 5, JSON.stringify([r.ripStrong, r.ripWeak]));
ok('up in traffic on the offensive glass he keeps it alive; the defence never does', r.alive > 40 && r.aliveD === 0, JSON.stringify([r.alive, r.aliveD]));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
