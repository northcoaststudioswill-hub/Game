// 0.40 animation: the first step leans, a hard stop sits back, turns are led by the head, dribble moves snap, the rim bends
// under a dunk and springs back, a dunk lands heavy, a bump stumbles, a fall hits the floor. node tests/anim40.mjs [shotdir]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), shotDir = process.argv[2] || '';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 260; i++) window.__step(1 / 60); });
const r = await p.evaluate(() => { const P = __pit, M = P.MT, me = M.me, ev = P.ev, I = P.IN[0], out = {}; M.phase = 'live'; for (const q of M.P) if (q !== me) { q.x = 8; q.z = 13; q.script = x => { x.vx = x.vz = 0; }; }
  const opp = M.P.find(q => q.team === me.team && q !== me); const park = () => { M.phase = 'live'; M.clock = 14; M.off = me.team; M.needClear = false; M.B.state = 'held'; M.B.holder = opp; opp.x = -7; opp.z = 11; };      /* a teammate has it: you run free, facing where you go */
  const hold = (mx, my, sprint, n, f) => { let best = 0; for (let i = 0; i < n; i++) { park(); I.mx = mx; I.my = my; I.sprint = sprint; window.__step(1 / 60); best = Math.max(best, f()); } I.mx = I.my = 0; I.sprint = false; return best; };
  me.x = 0; me.z = 8; me.vx = me.vz = 0; me.st = 'free'; for (let i = 0; i < 30; i++) { park(); window.__step(1 / 60); }
  out.pre = [me.st, M.phase, +me.x.toFixed(1), +me.z.toFixed(1), M.paused, !!M.reel, me.celebLater];
  out.start = +hold(0, -1, true, 25, () => me.startW || 0).toFixed(2); out.post = [me.st, M.phase, +me.x.toFixed(1), +me.z.toFixed(1)];
  hold(0, -1, true, 40, () => 0); out.stop = +hold(0, 0, false, 30, () => me.stopW || 0).toFixed(2);
  out.turn = +hold(1, 0, false, 12, () => Math.abs(me.turnV || 0)).toFixed(2);
  out.ease = [ev('moveEase')(0.25), ev('moveEase')(0.75)].map(x => +x.toFixed(2));
  // a fall hits the floor
  me.st = 'stagger'; me.t = 0; me.stg = { dur: 1.4, fall: true, side: 0, dir: [0, 1], push: 1, kind: 'sit' }; for (let i = 0; i < 30; i++) window.__step(1 / 60); out.floor = !!me.stg.hitFloor; for (let i = 0; i < 90; i++) window.__step(1 / 60); me.st = 'free';
  // a bump stumbles
  const o = M.P.find(q => q.team !== me.team); o.x = 0; o.z = 4; o.st = 'free'; me.x = 0.25; me.z = 5.6; me.st = 'free'; me.bumpAt = -9; o.bumpAt = -9; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; let st = false; for (let i = 0; i < 30 && !st; i++) { me.vx = 0; me.vz = -3.6; window.__step(1 / 60); st = !!me.stumble; } out.stumble = st;
  return out; });
ok('the first step from a stand leans into it', r.start > 0.3, r.start + ' ' + JSON.stringify([r.pre, r.post]));
ok('a hard stop sits back on the heels', r.stop > 0.3, r.stop);
ok('a sharp turn: the head leads (turn speed seen)', r.turn > 0.8, r.turn);
ok('dribble moves snap: slow load, fast cross', r.ease[0] < 0.25 && r.ease[1] > 0.75, JSON.stringify(r.ease));
ok('a fall hits the floor (dust, a thud)', r.floor);
ok('a bump makes the runner stumble', r.stumble);
// a dunk: the rim bends while he hangs, springs back; he lands heavy
const dk = await p.evaluate(() => { const P = __pit, M = P.MT, me = M.me, ev = P.ev, out = { bend: 0, landed: false }; for (const q of M.P) q.script = q === me ? null : (x => { x.vx = x.vz = 0; x.x = 8; x.z = 13; });
  M.phase = 'live'; M.off = me.team; M.needClear = false; me.A.dunk = 95; me.A.vert = 90; me.st = 'free'; me.x = 0; me.z = 2.2; me.vx = 0; me.vz = -3; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; M.B.pos.set(0, 1, 2.2);
  ev('startFinish')(me, 0, true); out.type = me.finish && me.finish.type; const rg = M.hoop.userData.rimG;
  out.dbg = []; for (let i = 0; i < 240; i++) { window.__step(1 / 60); if (i % 6 === 0 && i < 90) out.dbg.push([me.st, me.finish ? +(me.t / me.finish.dur).toFixed(2) : -1, me.finish ? +(me.finish.hangT || 0).toFixed(2) : -1, me.finish && me.finish.done ? 1 : 0, +(M.rimHang || 0).toFixed(2)]); out.bend = Math.max(out.bend, rg.rotation.x); if (me.dunkLandT > 0) out.landed = true; if (i === 70 && !out.shot) { out.shot = 1; window.__tick(1); } }
  out.after = +rg.rotation.x.toFixed(3); out.bend = +out.bend.toFixed(3); const nw = new (M.hoop.position.constructor)(); M.hoop.userData.net.getWorldPosition(nw); out.netY = +nw.y.toFixed(2); out.made = me.stats.dunks; return out; });
ok('a dunk: the rim bends under him and springs back', dk.bend > 0.12 && Math.abs(dk.after) < 0.03, JSON.stringify(dk));
ok('…he lands heavy, and the net still hangs under the rim', dk.landed && dk.netY > 2.5 && dk.netY < 3.0, JSON.stringify({ landed: dk.landed, netY: dk.netY }));
if (shotDir) { await p.evaluate(() => { const P = __pit, M = P.MT, me = M.me, ev = P.ev; M.phase = 'live'; me.st = 'free'; me.x = 0.2; me.z = 2.4; me.vx = 0; me.vz = -3; M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; M.B.pos.set(0.2, 1, 2.4); ev('startFinish')(me, 0, true); M.hl = { p: me, t: 0, dur: 99 }; for (let i = 0; i < 44; i++) window.__step(1 / 60); window.__tick(2); document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); });
  await p.screenshot({ path: path.join(shotDir, 'anim40-dunk.png'), timeout: 180000 }).catch(() => { }); }
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
