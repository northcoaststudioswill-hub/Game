// 0.36 polish: misses that look real (airballs fly short, in-and-outs, long rebounds off long shots), bumps that knock you off
// your line, fouls that say why (and an arrow on the floor), and a camera that leads the play without whipping.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => { window.__tick(5); }); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; __pit.uiClose(); const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[1], { tier: 1, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });

// ---- misses
const ms = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, me = M.me, B = M.B, out = { air: 0, airMin: 9, roll: 0, rollDur: [], shortV: [], longV: [] };
  const shoot = (x, z, err, make) => { M.phase = 'live'; for (const q of M.P) { q.st = 'free'; q.x = 9; q.z = 13; q.vx = q.vz = 0; } me.x = x; me.z = z; B.state = 'held'; B.holder = me; me.st = 'shoot'; me.shot = { err, rel: 0.5 }; B.pos.set(x, 2.3, z); ev('launch')(me, make, 1, false, 1, Math.hypot(x, z) > 6.75 ? 'three' : 'mid'); me.st = 'free'; me.x = 9; me.z = 13;
    let minR = 9, rolled = false, t0 = 0, sawRoll = false; for (let i = 0; i < 160 && B.state === 'shot'; i++) { if (B.roll && !sawRoll) { sawRoll = true; t0 = M.time; } window.__step(1 / 60); if (B.pos.y > 2.6 && B.pos.y < 3.5) minR = Math.min(minR, Math.abs(Math.hypot(B.pos.x, B.pos.z) - 0.235)); }
    return { minR, rolled: B.rolled, dur: sawRoll ? M.time - t0 : 0, air: B.air, v: Math.hypot(B.vel.x, B.vel.z) }; };
  for (let i = 0; i < 20; i++) { const r = shoot(0, 6.2, 0.6, false); if (r.air) { out.air++; out.airMin = Math.min(out.airMin, r.minR); } }
  for (let i = 0; i < 60; i++) { const r = shoot(2, 4.5, 0.04, false); if (r.rolled) { out.roll++; out.rollDur.push(+r.dur.toFixed(2)); } }
  for (let i = 0; i < 30; i++) { out.shortV.push(shoot(0, 3.4, -0.25, false).v); out.longV.push(shoot(0, 7.6, -0.25, false).v); }
  const avg = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2); out.shortV = avg(out.shortV); out.longV = avg(out.longV); out.airMin = +out.airMin.toFixed(2); out.rollDur = out.rollDur.slice(0, 5); return out; });
ok('an airball flies short: it never comes near the iron', ms.air === 20 && ms.airMin > 0.25, JSON.stringify({ air: ms.air, closest: ms.airMin }));
ok('a near miss sometimes goes round the rim first (in and out)', ms.roll >= 6 && ms.roll <= 34 && ms.rollDur.every(d => d > 0.25 && d < 0.75), JSON.stringify({ rolls: ms.roll + '/60', dur: ms.rollDur }));
ok('long shots come off long', ms.longV > ms.shortV * 1.15, JSON.stringify({ mid: ms.shortV, deep: ms.longV }));

// ---- bumps
const bp = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, me = M.me, o = M.P.find(q => q.team !== me.team), B = M.B; M.phase = 'live'; const r = { turns: [], slowed: 0 };
  for (let k = 0; k < 6; k++) { for (const q of M.P) { q.x = 9; q.z = 13; q.vx = q.vz = 0; q.st = 'free'; } o.x = 0; o.z = 4; o.st = 'free'; o.script = q => { q.vx = q.vz = 0; }; me.x = 0.25; me.z = 6; me.st = 'free'; B.state = 'held'; B.holder = me; me.live = 'drib'; me.bumpAt = -9; o.bumpAt = -9; me.slowT = 0; const b0 = me.stats.bumped || 0;
    let hit = false; for (let i = 0; i < 40; i++) { me.vx = hit ? me.vx : 0; me.vz = hit ? me.vz : -3.6; me.in = { dx: 0, dz: hit ? 0 : -1, sprint: false }; window.__step(1 / 60); if ((me.stats.bumped || 0) > b0 && !hit) { hit = true; r.turns.push(+Math.abs(Math.atan2(me.vx, -me.vz)).toFixed(2)); if (me.slowT > 0.1) r.slowed++; break; } } }
  o.script = null; return r; });
ok('run into a man and you lose your line and a step (no gliding past)', bp.turns.length >= 4 && bp.turns.every(t => t > 0.1) && bp.slowed >= 4, JSON.stringify(bp));

// ---- fouls
const fl = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, me = M.me, o = M.P.find(q => q.team !== me.team); M.phase = 'live'; M.arcade = false;
  ev('foul')(o, me, 'reach-in'); const c = document.getElementById('call').innerText, mk = !!M.foulMk; for (let i = 0; i < 130; i++) window.__step(1 / 60); return { c, mk, gone: !M.foulMk }; });
ok('a foul says which foul and why, and an arrow on the floor shows who hit who (then goes)', /REACH-IN/i.test(fl.c) && /reached in/i.test(fl.c) && fl.mk && fl.gone, JSON.stringify(fl));
const sf = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, me = M.me, o = M.P.find(q => q.team !== me.team); o.foulHow = 'flew into the shooter'; ev('foul')(o, me, 'shooting', false); return document.getElementById('call').innerText; });
ok('…a shooting foul says how (flew into him, lunged, landed under)', /SHOOTING FOUL/i.test(sf) && /flew into the shooter/i.test(sf), sf.replace(/\n/g, ' '));

// ---- camera
const cam = await p.evaluate(() => { const M = __pit.MT, me = M.me, B = M.B, cam = __pit.ev('camera'); M.phase = 'live'; for (const q of M.P) if (q !== me) { q.x = 8; q.z = 13; q.script = x => { x.vx = x.vz = 0; }; } me.x = 1; me.z = 11; B.state = 'held'; B.holder = me; me.live = 'drib';
  const looks = [], hoopIn = []; let jump = 0, last = null, lead = 0;
  for (let i = 0; i < 110; i++) { me.in = { dx: 0, dz: -1, sprint: true }; const I = __pit.IN[0]; I.my = -1; I.mx = 0; I.sprint = true; window.__step(1 / 60); window.__tick(0); const L = M.look.clone(); if (last) jump = Math.max(jump, L.distanceTo(last)); last = L;
    if (i === 40) lead = (M.camLead.z); const v = new (cam.position.constructor)(0, 3.05, 0).project(cam); hoopIn.push(Math.abs(v.x) < 1 && Math.abs(v.y) < 1); }
  __pit.IN[0].my = 0; __pit.IN[0].sprint = false;
  // a steal at the other end: the aim glides, it does not cut
  const tz0 = M.camT.z; me.x = -6; me.z = 1; let m2 = 0, prev = { x: M.camT.x, z: M.camT.z }; for (let i = 0; i < 20; i++) { window.__step(1 / 60); m2 = Math.max(m2, Math.hypot(M.camT.x - prev.x, M.camT.z - prev.z)); prev = { x: M.camT.x, z: M.camT.z }; }
  for (const q of M.P) q.script = null; return { jump: +jump.toFixed(3), lead: +lead.toFixed(2), hoop: hoopIn.filter(Boolean).length + '/' + hoopIn.length, glide: +m2.toFixed(3), drv: +(M.camDrv || 0).toFixed(2) }; });
ok('on a drive the camera leads the play and keeps the rim in the picture', cam.lead < -0.3 && +cam.hoop.split('/')[0] >= 100, JSON.stringify(cam));
ok('…and never whips: the aim moves at most 7.5 m/s, a turnover glides', cam.glide <= 7.5 / 60 + 0.001, JSON.stringify({ glide: cam.glide }));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
