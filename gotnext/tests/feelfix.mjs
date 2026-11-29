// 0.21 game-feel pass: a tap fakes and a quick press shoots (every jumper), RUN ONE NOW from the builder, OVR with all 19, tall dunk cap
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5));
ok('a new player gets RUN ONE NOW next to HIT THE BLOCK', await p.evaluate(() => [...document.querySelectorAll('#panel .pf .btn')].map(b => b.textContent).join('|').includes('RUN ONE NOW')));
await p.fill('#bname', 'FEEL'); await p.evaluate(() => [...document.querySelectorAll('#panel .pf .btn')].find(b => b.textContent === 'RUN ONE NOW').click()); await p.evaluate(() => window.__tick(30));
const g = await p.evaluate(() => { const M = __pit.MT; return M && { mode: M.cfg.mode.n, tier: M.cfg.tier.n, n: M.P.length, me: M.me.b.name }; });
ok('RUN ONE NOW drops a brand-new player straight into a Street 2v2', g && g.mode === 'STREET 2v2' && g.n === 4 && g.me === 'FEEL', JSON.stringify(g));
await p.evaluate(() => { __pit.MT = null; }).catch(() => { });
// the shooting window: hold SPACE for n frames with each jumper, from a standstill with the ball (dribbling)
const press = (jumper, frames) => p.evaluate(([jumper, frames]) => {
  const P = __pit; P.uiClose(); P.S.moves.jumper = jumper; P.startPractice('free'); window.__tick(150); const M = P.MT, me = M.me; M.phase = 'live'; me.x = 0; me.z = 6; me.face = Math.PI;
  M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; me.st = 'free'; window.__tick(20); const K = P.keys; for (const k in K) K[k] = false;
  K.Space = true; window.__tick(frames); K.Space = false; let seen = ''; for (let i = 0; i < 12; i++) { window.__tick(1); if (me.st === 'fake' || me.st === 'shoot') { seen = me.st === 'shoot' && me.shot && me.shot.released ? 'shot' : me.st === 'fake' ? 'fake' : seen; } if (M.B.state === 'shot') seen = 'shot'; }
  return seen || me.st;
}, [jumper, frames]);
for (const j of ['quick', 'textbook', 'slow']) { const tap = await press(j, 4), quick = await press(j, 9); ok(`${j}: a 4-frame tap fakes, a 9-frame press (0.15 s) shoots`, tap === 'fake' && quick === 'shot', `tap → ${tap}, press → ${quick}`); }
// numbers
const n = await p.evaluate(() => { const ev = __pit.ev; const capsFor = ev('capsFor'), ovrOf = ev('ovrOf'), ATTRS = ev('ATTRS');
  const tall = capsFor({ style: 'slasher', origin: 'rustbelt', body: { h: 87, w: 0, s: 0 } }).dunk, mid = capsFor({ style: 'slasher', origin: 'rustbelt', body: { h: 80, w: 0, s: 0 } }).dunk, big = capsFor({ style: 'slasher', origin: 'rustbelt', body: { h: 82, w: 0, s: 0 } }).dunk;
  const even = {}, spec = {}; ATTRS.forEach((a, i) => { even[a.id] = 80; spec[a.id] = i < 12 ? 90 : 40; });
  return { tall, mid, big, even: ovrOf(even), spec: ovrOf(spec) }; });
ok('a 7\'3" slasher\'s dunk cap drops to about 89 (it was 99, same as 6\'10")', n.tall <= 90 && n.big === 99, `7'3": ${n.tall}, 6'10": ${n.big}, 6'8": ${n.mid}`);
ok('OVR: all 80s reads 82; twelve 90s and seven 40s no longer reads 92', n.even === 82 && n.spec < 90 && n.spec > 80, `even ${n.even}, specialist ${n.spec}`);
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
