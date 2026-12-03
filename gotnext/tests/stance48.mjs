// 0.48 stances by logic: a shooter gets pressure (tight), a man who can't shoot or a quicker man who can't really shoot gets
// a sag (a step off), a loose handler gets pressure, a dying clock gets pressure, a picked-up dribble is DEAD (swarm it, and
// the others deny every pass), the force (wing: to the sideline, middle: to the weak hand), and a pressing man reaches more
// than a sagging one. A bad defender hardly reads any of it. node tests/stance48.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, ev = P.ev, me = M.me, h = M.P.find(q => q.team === me.team && q !== me), def = M.P.filter(q => q.team !== me.team), d = def[0], o = def[1], out = {};
  const scene = (A, x, z, opt = {}) => { for (const q of M.P) { q.script = x_ => { x_.vx = x_.vz = 0; }; q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.x = 7 + q.i; q.z = 12; q.cool = 0; q.stance = null; } M.phase = 'live'; M.off = me.team; M.needClear = false;
    Object.assign(me.A, { three: 60, handle: 65, speed: 65 }, A); Object.assign(d.A, { speed: 65, iq: 80, steal: 70 }); d.aiLvl = opt.lvl === undefined ? 0.9 : opt.lvl; d.man = me; d.script = null; d.user = false; me.user = false; me.vipSide = 0; me.hot = 0; me.fire = false;
    me.x = x; me.z = z; me.face = Math.atan2(-x, -z); M.B.state = 'held'; M.B.holder = me; me.live = opt.dead ? 'dead' : 'drib'; d.x = x * 0.82; d.z = z * 0.82;
    if (opt.off) { h.x = opt.off[0]; h.z = opt.off[1]; o.man = h; o.script = null; o.aiLvl = 0.9; o.A.iq = 80; o.x = h.x * 0.7; o.z = h.z * 0.7; }
    let steals = 0, gaps = [], lat = []; const md = Math.hypot(x, z), lx = -z / md, lz = x / md;
    for (let i = 0; i < (opt.n || 240); i++) { M.clock = opt.clock || 12; me.x = x; me.z = z; me.vx = me.vz = 0; me.live = opt.dead ? 'dead' : 'drib'; if (M.B.holder !== me) { M.B.state = 'held'; M.B.holder = me; } if (d.st === 'steal') { steals++; d.st = 'free'; d.cool = 0; } window.__step(1 / 60);
      if (i > 120) { gaps.push(Math.hypot(d.x - me.x, d.z - me.z)); lat.push((d.x - me.x) * lx + (d.z - me.z) * lz); } }
    const av = a => +(a.reduce((s, v) => s + v, 0) / a.length).toFixed(2); return { k: d.stance && d.stance.k, fk: d.stance && d.stance.fk, gap: av(gaps), lat: av(lat), steals, oGap: opt.off ? +Math.hypot(o.x - h.x, o.z - h.z).toFixed(2) : null }; };
  out.shooter = scene({ three: 90 }, 5.6, 4.4, { n: 900 }); out.pl6 = scene({ three: 62 }, 5.6, 4.4, { lvl: 0.6, n: 60 }); out.noShot = scene({ three: 35 }, 5.6, 4.4, { n: 900 }); out.quick = scene({ three: 60, speed: 88 }, 0.3, 6.2); out.loose = scene({ handle: 40 }, 0.3, 6.2);
  out.clock = scene({}, 0.3, 6.2, { clock: 2.5 }); out.plain = scene({}, 0.3, 6.2); out.dead = scene({}, 0.3, 6.2, { dead: true, off: [5.2, 4.6] }); out.live = scene({}, 0.3, 6.2, { off: [5.2, 4.6] });
  out.wingR = scene({ three: 60 }, 5.0, 3.6); out.wingL = scene({ three: 60 }, -5.0, 3.6); out.bad = scene({ three: 90 }, 5.6, 4.4, { lvl: 0.15 }); out.badSag = scene({ three: 35 }, 5.6, 4.4, { lvl: 0.15 });
  for (const q of M.P) q.script = null; return out; });
const P_read = await p.evaluate(() => { const P = __pit, M = P.MT, d = M.P.find(q => q.team !== M.me.team), f = P.ev('defRead'); d.aiLvl = 0.15; d.A.iq = 50; const bad = f(d); d.aiLvl = 0.9; d.A.iq = 80; return { bad, good: f(d) }; }); console.log('read', JSON.stringify(P_read));
for (const [k, v] of Object.entries(r)) console.log(k.padEnd(8), JSON.stringify(v));
ok('a shooter gets PRESSURE, right up on him (as close as bodies get)', r.shooter.k === 'press' && r.pl6.k === 'contain' && r.shooter.gap < 1.0);
ok('a man who can\'t shoot gets a SAG, a step off', r.noShot.k === 'sag' && r.noShot.gap > 1.3 && r.noShot.gap > r.shooter.gap + 0.4);
ok('a quicker man who can\'t really shoot gets a sag', r.quick.k === 'sag' && r.quick.gap > r.plain.gap + 0.3);
ok('a loose handler gets pressure, and so does anyone with the clock dying', r.loose.k === 'press' && r.clock.k === 'press' && r.loose.gap < 1.0);
ok('a picked-up dribble is DEAD: he swarms it, and the man one pass away denies', r.dead.k === 'dead' && r.dead.gap < 0.8 && r.dead.oGap < r.live.oGap - 0.15);
ok('the force: on the wing he sits on the middle side (both wings mirror)', r.wingR.fk === 'side' && r.wingL.fk === 'side' && Math.abs(r.wingR.lat) > 0.12 && Math.sign(r.wingR.lat) === -Math.sign(r.wingL.lat));
ok('a pressing man reaches more than a sagging one (same spot, 15 s each)', r.shooter.steals > r.noShot.steals);
ok('a bad defender hardly plays any of it', Math.abs(r.bad.gap - r.badSag.gap) < 0.35 && P_read.bad < 0.2 && P_read.good > 0.8);
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
