// Steal and strip moves (0.30): the poke from behind on a drive, the rip at the gather, and the timed lane jump (a read, not a guess).
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.S.tut = 1; __pit.uiClose(); const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's3'), P.TIERS_COURT[1], { tier: 1, mates: [-1, -1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
// the odds, side by side: same two players, same distance; only the situation changes
const odds = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, me = M.me, h = M.P.find(q => q.team !== me.team); me.A.steal = 80; h.A.handle = 70; M.phase = 'live';      /* fixed ratings: the AI's are random */ M.B.state = 'held'; M.B.holder = h; h.live = 'drib';
  const set = (hx, hz, hvx, hvz, px, pz, st, t) => { h.x = hx; h.z = hz; h.vx = hvx; h.vz = hvz; h.st = st || 'free'; h.t = t || 0; h.face = Math.atan2(hvx || -hx, hvz || -hz); me.x = px; me.z = pz; me.face = Math.atan2(hx - px, hz - pz); M.B.pos.set(hx + Math.sin(h.face) * 0.45, 0.6, hz + Math.cos(h.face) * 0.45); return ev('stealChance')(me, h); };
  const front = set(0, 5, 0, -4.5, 0, 4.0), behind = set(0, 5, 0, -4.5, 0, 6.0), still = set(0, 5, 0, 0, 0, 6.0);
  const early = set(0, 2.2, 0, -3, 0.4, 1.4, 'finish', 0.08), late = set(0, 2.2, 0, -3, 0.4, 1.4, 'finish', 0.35);
  const r = o => ({ ch: +o.ch.toFixed(3), tag: o.tag }); return { front: r(front), behind: r(behind), still: r(still), early: r(early), late: r(late) }; });
ok('chasing a driver down: the poke from behind is labelled and better than reaching at a man standing still', odds.behind.tag === 'poke' && odds.behind.ch > odds.still.ch * 1.4, JSON.stringify({ behind: odds.behind, still: odds.still, front: odds.front }));
ok('the gather: ripping it early in the finish beats reaching once he is up', odds.early.tag === 'rip' && odds.early.ch > odds.late.ch * 2.5, JSON.stringify({ early: odds.early, late: odds.late }));
// the lane: jump it the moment the pass leaves his hands, or late; 40 passes each
const lane = when => p.evaluate(when => { const M = __pit.MT, ev = __pit.ev, me = M.me, opp = M.P.filter(q => q.team !== me.team); let ints = 0, reads = 0; me.A.steal = 80; for (const q of opp) q.A.pass = 65;
  for (let i = 0; i < 80; i++) { M.phase = 'live'; M.needClear = false; M.off = opp[0].team; for (const q of M.P) { q.st = 'free'; q.vx = q.vz = 0; q.y = 0; q.cool = 0; q.stealDone = false; q.laneJump = false; q.lunge = null; }
    const A = opp[0], B2 = opp[1]; A.x = -4; A.z = 6; B2.x = 4; B2.z = 6; opp[2].x = 0; opp[2].z = 12; for (const q of M.P) if (q.team === me.team && q !== me) { q.x = 8; q.z = 12; }
    me.x = 0.3; me.z = 7.4; me.face = Math.PI; M.B.state = 'held'; M.B.holder = A; A.live = 'drib'; M.B.pos.set(A.x + 0.3, 1.1, A.z); ev('doPass')(A, B2);      /* the ball in his hands */ const st0 = me.stats.stl, rd0 = me.stats.read || 0;
    for (let k = 0; k < 60 && M.B.state === 'pass'; k++) { if (k === when) ev('startSteal')(me); window.__step(1 / 60); }
    if (me.stats.stl > st0) ints++; if ((me.stats.read || 0) > rd0) reads++; }
  return { ints, reads }; }, when);
const now = await lane(1), late = await lane(11);
ok('jumping the lane as the pass leaves his hands: PERFECT READ, more picks', now.reads > 0 && now.ints > late.ints, `on the pass ${now.ints}/80 picked (${now.reads} reads) · late ${late.ints}/80`);
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
