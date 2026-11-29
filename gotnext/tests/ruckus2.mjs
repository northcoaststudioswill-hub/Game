// RUCKUS refined (0.31): logo dunks (hang time, slow motion, the call), fighting (stamina per swing, gassed pillow punches, block with LT,
// hit-stop), four new power-ups (magnet, freeze, giant, ghost) and RUCKUS TIME (the team meter). In a real RUCKUS 2v2.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn');
await p.evaluate(() => { window.__tick(10); __pit.S.tut = 1; __pit.devMax(); __pit.uiClose(); const P = __pit; P.launchGame(P.MODES.find(m => m.id === 'j2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const reset = () => p.evaluate(() => { const M = __pit.MT, me = M.me; M.phase = 'live'; M.needClear = false; M.off = me.team; M.clock = 14; M.hitStop = 0; M.slow = 0; for (const q of M.P) { q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.stam = 100; q.cool = 0; q.pu = null; q.puA = null; if (q !== me) { q.x = q.team === me.team ? -8 : 7; q.z = 12; } } M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; return true; });
// logo dunk
await reset();
const logo = await p.evaluate(() => { const M = __pit.MT, me = M.me, ev = __pit.ev; me.x = 0.4; me.z = 5.4; me.vx = 0; me.vz = -6; ev('startFinish')(me, 0, true); const f = me.finish; const r = { st: me.st, logo: !!f.logo, dur: +f.dur.toFixed(2), peak: +f.peak.toFixed(2), style: f.style }; let slowed = false, n = 0; const s0 = M.score[me.team];
  while (me.st === 'finish' && n < 300) { window.__step(1 / 60); n++; if (M.slow > 0) slowed = true; } r.slowed = slowed; r.scored = M.score[me.team] - s0; r.call = document.getElementById('call').textContent; return r; });
ok('RUCKUS: a dunk from 5.4 m is a logo dunk with hang time and a show style', logo.logo && logo.dur > 1.1 && logo.peak > 1.5 && /three60|legs|windmill|scratch|cradle/.test(logo.style), JSON.stringify(logo));
ok('…the world slows at the top, it counts, and the call says so', logo.slowed && logo.scored > 0 && /FROM THE LOGO/.test(logo.call), JSON.stringify({ slowed: logo.slowed, scored: logo.scored, call: logo.call }));
// fighting
await reset();
const fight = await p.evaluate(() => { const M = __pit.MT, me = M.me, ev = __pit.ev, o = M.P.find(q => q.team !== me.team), I = __pit.IN[0]; const out = {};
  me.x = 0; me.z = 6; o.x = 0; o.z = 5.2; me.face = Math.PI; o.face = 0; ev('startHit')(me, 'punch'); out.stam = me.stam;
  me.hitList = []; M.hitStop = 0; o.st = 'free'; ev('applyHit')(me, o, 'punch'); out.hitStop = M.hitStop; out.hit = o.st;
  // gassed: 40 haymakers at 5 stamina, count knockouts and pillows
  let ko = 0, pillow = 0; for (let i = 0; i < 40; i++) { me.stam = 5; o.st = 'free'; o.ko = 0; ev('startHit')(me, 'punch'); me.hitList = []; const t0 = document.getElementById('flts') ? document.getElementById('flts').textContent : ''; ev('applyHit')(me, o, 'punch'); if (o.ko > 0) ko++; if (o.st === 'free') pillow++; }
  out.gassedKO = ko; out.gassedNothing = pillow;
  // block: the AI swings at me, I hold LT facing him
  me.st = 'free'; o.st = 'free'; o.stam = 100; me.face = Math.PI; o.face = 0; I.lt = true; o.hitList = []; ev('applyHit')(o, me, 'punch'); out.meAfterBlock = me.st; out.swingerAfterBlock = o.st; I.lt = false;
  me.st = 'free'; o.st = 'free'; o.hitList = []; me.face = 0; I.lt = true; ev('applyHit')(o, me, 'clothes'); out.meFromBehind = me.st; I.lt = false;      /* facing away: no block */
  return out; });
ok('a haymaker costs stamina', fight.stam <= 86, JSON.stringify({ stam: fight.stam }));
ok('a landed hit freezes the game a beat (hit-stop)', fight.hitStop > 0.05, JSON.stringify({ hitStop: fight.hitStop }));
ok('gassed: no knockouts, and most swings do nothing', fight.gassedKO === 0 && fight.gassedNothing >= 15, JSON.stringify({ ko: fight.gassedKO, nothing: fight.gassedNothing }));
ok('LT facing the swing: BLOCKED, and the swinger is the one off balance', fight.meAfterBlock !== 'stagger' && fight.swingerAfterBlock === 'stagger', JSON.stringify(fight));
ok('…but not with your back to him', fight.meFromBehind === 'stagger');
// power-ups
await reset();
const pu = await p.evaluate(() => { const M = __pit.MT, me = M.me, ev = __pit.ev, PU = ev('POWERUPS'), k = id => PU.findIndex(x => x.id === id), opp = M.P.filter(q => q.team !== me.team), out = {};
  out.n = PU.length;
  opp[0].x = 1; opp[0].z = 6; opp[1].x = -1.5; opp[1].z = 6; me.x = 0; me.z = 6; ev('puTake')(me, k('freeze'), -1); out.frozen = opp.filter(q => q.slowT > 2).length;
  ev('puTake')(me, k('giant'), -1); out.big = +me.rig.root.scale.x.toFixed(2); for (let i = 0; i < 560; i++) window.__step(1 / 60); out.small = +me.rig.root.scale.x.toFixed(2);
  ev('puTake')(me, k('ghost'), -1); const o = opp[0]; o.st = 'free'; o.hitList = []; o.stam = 100; o.face = Math.atan2(me.x - o.x, me.z - o.z); ev('applyHit')(o, me, 'clothes'); out.ghostHit = me.st;
  me.st = 'free'; o.x = me.x + 0.25; o.z = me.z; o.vx = o.vz = 0; me.vx = me.vz = 0; const x0 = o.x; window.__step(1 / 60); out.overlap = +Math.abs(o.x - me.x).toFixed(2);
  me.pu = null; me.puA = null; ev('puTake')(me, k('magnet'), -1); M.B.holder = null; M.B.state = 'loose'; M.B.pos.set(me.x + 3, 0.4, me.z); M.B.vel.set(0, 0, 0); const d0 = Math.hypot(M.B.pos.x - me.x, M.B.pos.z - me.z); me.x0 = me.x;
  for (let i = 0; i < 20; i++) { window.__step(1 / 60); me.x = me.x0; me.vx = 0; } out.magnet = [+d0.toFixed(2), +Math.hypot(M.B.pos.x - me.x, M.B.pos.z - me.z).toFixed(2), M.B.state];
  return out; });
ok('nine power-ups now', pu.n === 9, pu.n);
ok('FREEZE: the two nearest of them slow right down', pu.frozen === 2, JSON.stringify(pu));
ok('GIANT: bigger for the run, back to size after', pu.big > 1.15 && pu.small === 1, JSON.stringify({ big: pu.big, small: pu.small }));
ok('GHOST: a clothesline goes straight through, and bodies do not push', pu.ghostHit !== 'stagger' && pu.overlap < 0.4, JSON.stringify({ hit: pu.ghostHit, overlap: pu.overlap }));
ok('MAGNET: a loose ball bends toward you', pu.magnet[1] < pu.magnet[0] - 0.6 || pu.magnet[2] === 'held', JSON.stringify(pu.magnet));
// RUCKUS TIME
await reset();
const rk = await p.evaluate(() => { const M = __pit.MT, me = M.me, ev = __pit.ev; M.rk = [0, 0]; ev('rkAdd')(me.team, 60); const half = M.rk[me.team]; ev('rkAdd')(me.team, 50);
  const on = !!M.rkT && M.P.filter(q => q.team === me.team).every(q => q.fire); window.__tick(2); const hud = getComputedStyle(document.getElementById('rkbar')).display !== 'none';
  for (let i = 0; i < 520; i++) window.__step(1 / 60); return { half, on, hud, after: !M.rkT && M.P.filter(q => q.team === me.team).every(q => !q.fire) }; });
ok('the meter fills; full is RUCKUS TIME, the whole side on fire', rk.half === 60 && rk.on, JSON.stringify(rk)); ok('…the meters are on the HUD', rk.hud); ok('…and after 8 seconds it is over', rk.after);
await p.screenshot({ path: path.join(shots, 'ruckus-meter.png') });
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
