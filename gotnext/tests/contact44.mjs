// 0.44 hands and bodies at the ball: an arm bar fends off a reach, a held ball is ripped through, a defender's hand on the
// hip rides the dribbler toward the sideline, a driver bounces off a man who beat him to the spot (and a much bigger one
// runs through him), shoulders grind side by side, a box-out is a fight for the spot, a cutter gets checked going by.
// node tests/contact44.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
// a scene: h (offense) and d (defense), everyone else parked and scripted; the user is parked too
const setup = `(() => { const P = __pit, M = P.MT; M.phase = 'live'; M.clock = 14; M.needClear = false; const me = M.me; const off = M.P.filter(q => q.team === me.team), def = M.P.filter(q => q.team !== me.team);
  for (const q of M.P) { q.script = x => { x.vx = x.vz = 0; }; q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.box = false; q.bodyUp = false; q.hcOn = null; q.slowT = 0; q.cool = 0; q.x = 7 + q.i; q.z = 12; q.cw = null; q.stumble = null; q.ctrl = -1; q.user = false; q.ripT = q.dodgeT = q.chuckT = q.swimT = 0; q.chuckAt = -9; q.chuckBy = -9; q.bumpAt = -9; q.chestAt = -9; q.hcOff = -9; q.handsUp = false; q.barBy = q.ripBy = q.dodgeBy = null; q.boxT = 0; }
  const h = off.find(q => q !== me) || off[0], d = def[0]; M.off = h.team; for (const q of [h, d]) { q.A.str = 60; q.A.handle = 60; q.A.steal = 60; q.A.perd = 60; } return { P, M, h, d, off, def }; })()`;
const run = (fn) => p.evaluate(`(() => { const S = ${setup}; const { P, M, h, d } = S; const step = n => { for (let i = 0; i < n; i++) { M.clock = 14; window.__step(1 / 60); } }; return (${fn})(S, step); })()`);

// ARM BAR
const bar = await run(`({ P, M, h, d }, step) => { h.x = 0; h.z = 7; h.face = Math.PI; d.x = 0; d.z = 6.0; d.face = 0; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.drib = null; step(25);
  const near = +h.cw.bar.toFixed(2); h.cw.bar = 0; h.barBy = null; const base = P.ev('stealChance')(d, h).ch; h.cw.bar = 1; h.barBy = d; const withBar = P.ev('stealChance')(d, h).ch; return { near, base: +base.toFixed(3), withBar: +withBar.toFixed(3) }; }`);
ok('ARM BAR: the off arm comes up with a man in his face', bar.near > 0.3, JSON.stringify(bar));
ok('…and a reach into it finds less of the ball', bar.withBar < bar.base * 0.85, JSON.stringify(bar));
// RIP THROUGH
const rip = await run(`({ P, M, h, d }, step) => { let n = 0, mul = 1; for (let k = 0; k < 12; k++) { h.x = 0; h.z = 7; h.face = Math.PI; d.x = 0.2; d.z = 6.1; d.face = 0; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.st = 'free'; h.catchT = M.time; h.ripT = 0; h.A.handle = 90; d.cool = 0; d.st = 'free'; d.cSeen = false; M.phase = 'live';
    P.ev('startSteal')(d); d.stealDone = true; step(2); if (h.ripT > 0) { n++; mul = Math.min(mul, P.ev('contactStealMul')(d, h)); step(10); } else step(10); if (M.B.holder !== h) { M.B.state = 'held'; M.B.holder = h; } d.st = 'free'; } return { ripped: n, mul: +mul.toFixed(2), w: h.cw.rip }; }`);
ok('RIP THROUGH: a good handler who just caught it rips it away from the swipe', rip.ripped >= 5 && rip.mul < 0.5, JSON.stringify(rip));
// HAND CHECK & RIDE
const hcScene = (off) => run(`({ P, M, h, d }, step) => { P.ev('CT').off.hc = ${off}; h.x = -1; h.z = 11; h.face = Math.PI; d.x = -1; d.z = 10.15; d.face = 0; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.drib = null; d.aiLvl = 0.9; d.A.perd = 90; d.A.str = 90; h.A.str = 35; d.hcOn = null; d.hcOff = -9;
  h.script = x => { x.vx = 0; x.vz = -1.6; }; d.script = x => { x.vx = (h.x - x.x) * 3; x.vz = -1.6 + (h.z - 0.85 - x.z) * 3; x.face = 0; }; h.hcPush = 0; let on = 0, x0 = h.x; for (let i = 0; i < 150; i++) { step(1); if (d.hcOn) on++; if (M.phase !== 'live') break; }
  P.ev('CT').off.hc = false; return { on, drift: +(h.x - x0).toFixed(2), push: +(h.hcPush || 0).toFixed(2), fouls: d.stats.fouls || 0 }; }`);
const hc0 = await hcScene(true), hc1 = await hcScene(false), hc = { on: hc1.on, push: hc1.push, without: hc0.drift, with: hc1.drift };
ok('HAND CHECK: the defender in front puts a hand on him', hc.on > 10, JSON.stringify(hc));
ok('…and rides him toward the sideline (away from the middle)', hc.push > 0.1, JSON.stringify(hc));
const hcF = await run(`({ P, M, h, d }, step) => { let f = 0, n = 0; for (let k = 0; k < 12 && !f; k++) { M.phase = 'live'; h.x = -1; h.z = 9; h.face = Math.PI; d.x = -1; d.z = 8.15; d.face = 0; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.drib = null; d.hcOn = null; d.hcOff = -9; d.aiLvl = 0.9; d.A.perd = 90;
    h.script = x => { x.vx = 0; x.vz = -1.2; }; d.script = x => { x.vx = (h.x - x.x) * 4; x.vz = -1.2 + (h.z - 0.85 - x.z) * 3; x.face = 0; }; const f0 = d.stats.fouls || 0; for (let i = 0; i < 200; i++) { h.live = "drib"; step(1); if (i === 1) { d.hcOn = { h, t: 1.6, side: 1, bad: true }; n++; } if (i > 1 && !d.hcOn && !f) { window.__why = window.__why || [M.phase, +Math.hypot(d.x - h.x, d.z - h.z).toFixed(2), +Math.hypot(h.vx, h.vz).toFixed(2), d.st, d.handsUp, +P.ev('cLocal')(d, h.x, h.z).f.toFixed(2), +d.face.toFixed(2)]; } if (M.phase !== 'live' || (d.stats.fouls || 0) > f0) break; } f = (d.stats.fouls || 0) - f0; } return { f, tries: n, why: window.__why }; }`);
ok('…leave it on too long and it gets called', hcF.f >= 1, JSON.stringify(hcF));
// CHEST UP
const chest = await run(`({ P, M, h, d }, step) => { M.phase = 'live'; h.A.handle = 99; h.x = 0; h.z = 9; h.face = Math.PI; d.x = 0; d.z = 7.9; d.face = 0; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.drib = null; let after = null;
  h.script = x => { if (x.chestAt < 0) { x.vx = 0; x.vz = -4.5; } }; for (let i = 0; i < 40; i++) { step(1); if (h.chestAt > 0 && !after) after = { vz: +h.vz.toFixed(2), vx: +h.vx.toFixed(2), stumble: !!h.stumble }; }
  return { after, dst: d.st, holder: M.B.holder === h }; }`);
ok('CHEST UP: a driver into a man who beat him there is stopped and slides off his shoulder', chest.after && chest.after.vz > -1.6 && Math.abs(chest.after.vx) > 0.5 && chest.dst !== 'stagger' && chest.holder, JSON.stringify(chest));
const bull = await run(`({ P, M, h, d }, step) => { M.phase = 'live'; h.A.str = 99; d.A.str = 25; h.H = 2.08; d.H = 1.8; h.x = 0; h.z = 9; h.face = Math.PI; d.x = 0; d.z = 7.9; d.face = 0; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.drib = null; let st = false;
  h.script = x => { x.vx = 0; x.vz = -4.5; }; for (let i = 0; i < 40; i++) { step(1); if (d.st === 'stagger') st = true; } return { st, holder: M.B.holder === h }; }`);
ok('…a much bigger man runs through him', bull.st, JSON.stringify(bull));
// SHOULDER RIDE
const ride = await run(`({ P, M, h, d }, step) => { M.phase = 'live'; h.A.str = 95; d.A.str = 30; h.x = 0; h.z = 11; h.face = Math.PI; d.x = 0.62; d.z = 11; d.face = Math.PI; M.B.state = 'held'; M.B.holder = h; h.live = 'drib'; h.drib = null;
  h.script = x => { x.vx = 0; x.vz = -4; }; d.script = x => { x.vx = 0; x.vz = -4; x.face = Math.PI; }; const g0 = Math.abs(d.x - h.x); let w = 0; for (let i = 0; i < 40; i++) { step(1); w = Math.max(w, h.cw.ride); } return { gap0: +g0.toFixed(2), gap: +Math.abs(d.x - h.x).toFixed(2), w: +w.toFixed(2) }; }`);
ok('SHOULDER RIDE: the stronger man moves the other off the line', ride.w > 0.4 && ride.gap > ride.gap0 + 0.1, JSON.stringify(ride));
// BOX OUT BATTLE
const box = await run(`({ P, M, h, d }, step) => { P.ev('CT').off.spin = true; M.phase = 'live'; M.B.state = 'shot'; M.B.holder = null; d.A.str = 90; h.A.str = 35; d.x = 1.5; d.z = 3.2; d.face = Math.atan2(-d.x, -d.z); h.x = 1.5 + Math.sin(d.face + Math.PI) * 0.7; h.z = 3.2 + Math.cos(d.face + Math.PI) * 0.7; h.face = d.face;
  d.script = x => { x.vx = x.vz = 0; x.box = true; }; h.script = x => { const dx = -x.x, dz = -x.z, l = Math.hypot(dx, dz); x.vx = dx / l * 1.5; x.vz = dz / l * 1.5; }; const r0 = Math.hypot(h.x, h.z); let bw = 0, lw = 0; for (let i = 0; i < 50; i++) { d.box = true; step(1); M.B.state = 'shot'; bw = Math.max(bw, d.cw.box); lw = Math.max(lw, h.cw.lean); }
  P.ev('CT').off.spin = false; return { pushedBack: +(Math.hypot(h.x, h.z) - r0).toFixed(2), bw: +bw.toFixed(2), lw: +lw.toFixed(2) }; }`);
ok('BOX OUT: the stronger boxer holds the spot, the man behind leans on his back', box.bw > 0.4 && box.lw > 0.4 && box.pushedBack > -0.3, JSON.stringify(box));
const spin = await run(`({ P, M, h, d }, step) => { let spun = 0; for (let k = 0; k < 6 && !spun; k++) { M.phase = 'live'; M.B.state = 'shot'; M.B.holder = null; d.A.str = 90; h.A.str = 35; h.A.iq = 99; h.boxT = 0; d.x = 1.5; d.z = 3.2; d.face = Math.atan2(-d.x, -d.z); h.x = 1.5 + Math.sin(d.face + Math.PI) * 0.7; h.z = 3.2 + Math.cos(d.face + Math.PI) * 0.7; h.face = d.face;
  d.script = x => { x.vx = x.vz = 0; x.box = true; }; h.script = x => { if (!(x.swimT > 0)) { const dx = -x.x, dz = -x.z, l = Math.hypot(dx, dz); x.vx = dx / l * 1.5; x.vz = dz / l * 1.5; } }; for (let i = 0; i < 90 && !spun; i++) { d.box = true; step(1); M.B.state = 'shot'; if (h.swimT > 0) spun = 1; } } return { spun }; }`);
ok('…a quick man behind him spins off the box-out', spin.spun === 1, JSON.stringify(spin));
// CUTTER IN TRAFFIC
const cut = await run(`({ P, M, h, d, off }, step) => { M.phase = 'live'; const c = h; const holder = off.find(q => q !== c) || null; if (holder) { M.B.state = 'held'; M.B.holder = holder; holder.x = -6; holder.z = 9; holder.live = 'hold'; } c.A.str = 30; d.A.str = 85; c.x = 3; c.z = 6; c.face = Math.PI * 1.5; d.x = 2.0; d.z = 6.35; d.face = Math.PI / 2;
  c.script = x => { if (!x.chuckAt || x.chuckAt < 0) { x.vx = -4.5; x.vz = 0; } }; let hit = false, vz = 0; for (let i = 0; i < 30; i++) { step(1); if (c.chuckAt > 0 && !hit) { hit = true; vz = c.vz; } } return { hit, deflect: +vz.toFixed(2), chuck: +(d.cw.chuck || 0).toFixed(2) }; }`);
ok('CUTTER: a defender checks a cutter going by, a weaker one is rerouted (away from him)', cut.hit && cut.deflect < -0.4, JSON.stringify(cut));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
