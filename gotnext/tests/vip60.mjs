// SHARPIE'S BOOK, DEEPER (0.60): timing, clutch, passes, fakes, defense, form log, labels, the scouting report and its effects, export.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const ev = s => p.evaluate(s); const eq = (l, a, b) => ok(l, a === b, a);
// a book that has seen it all
await ev(`(() => { const P = __pit, V = P.ev('vipData()'), b = V.g; V.games = 12;
  b.z = { wingL: [20, 45], top: [12, 30], cornerR: [8, 15], paint: [20, 40] }; b.sh = { three: 90, mid: 10, close: 0, fin: 40 };
  b.sb = [8, 16]; b.cs = [30, 60]; b.pu = [10, 40]; b.mv = { cross: 30, hesi: 5 }; b.drv = { L: 2, R: 20 };
  const X = P.ev('vipX()'); X.tm = { e: 20, g: 15, l: 5 }; X.cl = [6, 10]; X.ps = { chest: 40, bounce: 30, skip: 20, oop: 4 }; X.fk = [6, 12]; X.al = [5, 20]; X.form = [0, 1, 2].map(i => ({ w: i % 2, pts: 8 + i, ast: 1, fga: 10, fgm: 5, a3: 3, m3: 1, rim: 2, gr: 1, cl: [0, 0] })); })()`);
const ks = await ev(`__pit.ev('vipScoutFor()').map(s => s.k).join(',')`);
for (const k of ['shooter', 'step', 'move', 'cs', 'jumper', 'closer', 'side']) ok('scout: ' + k, ks.split(',').includes(k), ks);
const arch = await ev(`__pit.ev('vipArch()').map(a => a.n).join(',')`);
ok('labels (up to 3)', arch.split(',').length === 3 && /SNIPER|CLOSER|STEP-BACK/.test(arch), arch);
const ex = await ev(`JSON.parse(__pit.ev('vipExport()'))`);
ok('export parses', ex.games === 12 && ex.clutch[1] === 10 && ex.passes.skip === 20 && ex.scout.includes('shooter'), JSON.stringify(ex).slice(0, 120));
// the pages render
for (const t of ['more', 'form', 'scout']) { const h = await ev(`__pit.ev('vip${t[0].toUpperCase() + t.slice(1)}Page()')`); ok('page ' + t, typeof h === 'string' && h.length > 100, h.length); }
await ev(`(() => { __pit.ev('uiVip')(); window.__tick(2); [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === 'SCOUTED').click(); window.__tick(2); })()`);
ok('SCOUTED tab', /HOW THE BLOCK GUARDS YOU/.test(await ev(`document.getElementById('panel').textContent`)), true);
await p.screenshot({ path: path.join(shots, 'vip60-scout.png') });
await ev(`(() => { [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === 'SHOW IT').click(); window.__tick(2); })()`);
ok('export textarea', await ev(`!!document.querySelector('#vipExp textarea')`), true);
await ev(`__pit.uiClose()`);
// a game at MAIN COURT: the defense has the report
await ev(`(() => { const P = __pit; P.ev('renderer.render = function () { }'); P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[2], { tier: 2, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 30; i++) window.__step(1 / 60); })()`);
const sc = await ev(`(() => { const M = __pit.MT; return { lvl: Math.max(...M.P.filter(q => q.team !== M.me.team).map(q => q.aiLvl)), k: Object.keys(__pit.ev('vipScout()')).join(',') }; })()`);
ok('scouted this game', sc.k.includes('shooter') || sc.lvl < 0.45, JSON.stringify(sc));
if (sc.k.includes('shooter')) {
  const st = await ev(`(() => { const M = __pit.MT, me = M.me, d = M.P.find(q => q.team !== me.team); me.A.three = 40; me.hot = 0; me.x = 0; me.z = 7.4; me.live = 'live'; return __pit.ev('defStance')(d, me).k; })()`);
  eq('a 40-rated shooter who hits: pressed at the arc', st, 'press');
  eq('step-back contest bonus', await ev(`(() => { const me = __pit.MT.me; me.stepJ = 1; const v = __pit.ev('vipContest')(me, {}); me.stepJ = 0; return v; })()`), 0.08);
  eq('scouted go-to move read', await ev(`__pit.ev('vipMoveRead')(__pit.MT.me, { id: 'cross' })`), 0.06);
  eq('spot-up: attached off the ball', await ev(`__pit.ev('vipOffGap')(__pit.MT.me, 2.4)`), 1.1);
  eq('jumper: more fakes', await ev(`__pit.ev('vipFakeMul')(__pit.MT.me)`), 1.8);
  const sw = await ev(`(() => { const M = __pit.MT, me = M.me, was = M.P.find(q => q.team !== me.team && q.man === me); __pit.ev('vipGamePoint')(me.team); const now = M.P.find(q => q.team !== me.team && q.man === me); return [!!was, !!now, M.closerDone]; })()`);
  ok('closer: game point switch', sw[2] === true && sw[1], sw);
}
// recording
const rec = await ev(`(() => { const P = __pit, M = P.MT, me = M.me, X = P.ev('vipX()'), t0 = X.tm.e + X.tm.g + X.tm.l, p0 = X.ps.bounce, f0 = X.fk.slice();
  P.ev('vipShot2')(me, { kind: 'three', make: true, green: true, err: 0 }); P.ev('vipPass')(me, 'bounce', false);
  const o = M.P.find(q => q.team !== me.team); P.ev('vipFakeSeen')(me, o); me.st = 'free'; me.y = 0; P.ev('vipJumped')(me);
  return [X.tm.e + X.tm.g + X.tm.l - t0, X.ps.bounce - p0, X.fk[1] - f0[1], X.fk[0] - f0[0]]; })()`);
ok('records timing, pass, fake seen, bit', rec.join() === '1,1,1,1', rec);
const fm = await ev(`(() => { const X = __pit.ev('vipX()'), n = X.form.length; __pit.ev('vipGame2')(); return [X.form.length - n, X.form[0].a3]; })()`);
ok('form line after a game', fm[0] === 1 && fm[1] >= 1, fm);
eq('no page errors', errs, 0);
console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
