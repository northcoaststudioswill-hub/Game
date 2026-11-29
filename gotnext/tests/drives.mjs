// Drives (0.42): the ball handler at the top, his man in front; he goes wide with turbo, then turns the corner to the rim.
// How often does he get there clean (inside 2.6 m, his man not between him and the rim)? First with nobody guarding him
// (the drive itself must work), then at each court's defender level. Steers the stick directly (the old blowby.mjs pressed
// keys that never reached the player). node tests/drives.mjs [reps]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), N = +(process.argv[2] || 30);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[1], { tier: 1, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const run = (lvl, guard, handle, cross) => p.evaluate(([lvl, guard, handle, N, cross]) => { const P = __pit, M = P.MT, me = M.me, I = P.IN[0], d = M.P.find(q => q.team !== me.team), others = M.P.filter(q => q !== me && q !== d); me.A.handle = handle; me.A.speed = handle; me.A.accel = handle; let win = 0, t = 0; const why = {};
  for (let k = 0; k < N; k++) { const side = k % 2 ? 1 : -1; M.phase = 'live'; M.off = me.team; M.needClear = false; M.clock = 14; me.x = side * 0.6; me.z = 7.4; me.vx = me.vz = 0; me.st = 'free'; me.stam = 100; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; me.slowT = 0;
    d.x = guard ? me.x * 0.85 : 30; d.z = guard ? 6.3 : 30; d.vx = d.vz = 0; d.st = 'free'; d.aiLvl = lvl; d.man = me; d.slowT = 0; d.script = guard ? null : (q => { q.vx = q.vz = 0; }); for (const q of others) { q.x = side * -7; q.z = 1; q.vx = q.vz = 0; q.script = x => { x.vx = x.vz = 0; }; }
    let res = 'short'; for (let f = 0; f < 200; f++) { M.clock = 12; M.phase = 'live'; const wide = f < 40; let dx = wide ? side : -me.x, dz = wide ? -0.35 : -me.z; const l = Math.hypot(dx, dz) || 1; I.mx = dx / l; I.my = dz / l; I.sprint = true; if (cross && f === 12) P.ev('startMove')(me, 'side', side, 0); window.__step(1 / 60);
      if (M.B.holder !== me) { res = 'lost'; break; } const dh = Math.hypot(me.x, me.z); if (dh < 2.6) { const dd = Math.hypot(d.x, d.z); res = (dd > dh - 0.2 || Math.hypot(d.x - me.x, d.z - me.z) > 1.5) ? 'clean' : 'cutoff'; t += f / 60; break; } }
    I.mx = I.my = 0; I.sprint = false; why[res] = (why[res] || 0) + 1; if (res === 'clean') win++; }
  for (const q of M.P) q.script = null; return { win, n: N, why, secs: +(t / Math.max(1, win)).toFixed(2) }; }, [lvl, guard, handle, N, cross]);
const free = await run(0.5, false, 75); console.log('nobody guarding:', JSON.stringify(free));
for (const [n, l] of [['SIDE COURT', 0.42], ['MAIN COURT', 0.62], ['THE CAGE', 0.78], ['KINGS COURT', 1.0]]) { const r = await run(l, true, 75), c = await run(l, true, 75, true); console.log(n.padEnd(12), 'defender ' + l + ':', `straight ${r.win}/${r.n}`, JSON.stringify(r.why), `· with a crossover ${c.win}/${c.n}`, JSON.stringify(c.why)); }
console.log(errs.length ? 'PAGE ERRORS ' + errs.slice(0, 2).join(' | ') : 'NO PAGE ERRORS'); await b.close();
