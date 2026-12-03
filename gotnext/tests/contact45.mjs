// 0.45: post fights before the entry (a strong defender gets round to the front, a strong post man seals him on his back),
// loose-ball scrums (both sides down on it, someone comes up with it or it is a tie-up), and the memory (contact won counts,
// enough of it and the other side gets chippy; THE BOOK has a CONTACT card; there are lines for it). node tests/contact45.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 400 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }');
  const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });
const setup = `(() => { const P = __pit, M = P.MT; M.phase = 'live'; M.clock = 14; M.needClear = false; M.scrum = null; M.scrumAt = -99; const me = M.me; const off = M.P.filter(q => q.team === me.team), def = M.P.filter(q => q.team !== me.team);
  for (const q of M.P) { q.script = x => { x.vx = x.vz = 0; }; q.st = 'free'; q.y = 0; q.vx = q.vz = 0; q.box = false; q.bodyUp = false; q.hcOn = null; q.handsUp = false; q.cw = null; q.ctrl = -1; q.user = false; q.ripT = q.dodgeT = q.chuckT = q.swimT = 0; q.chuckAt = q.chuckBy = q.chestAt = q.hcOff = q.bumpAt = -9; q.pf = null; q.diveT = 0; q.x = 7 + q.i; q.z = 12; q.A.str = 60; q.A.iq = 60; q.A.perd = 60; q.A.reb = 60; }
  P.ev('CT').off = {}; const h = off.find(q => q !== me), c = me, d = def[0], o = def[1]; M.off = me.team; return { P, M, h, c, d, o, me }; })()`;
const run = (fn) => p.evaluate(`(() => { const S = ${setup}; const { P, M } = S; const step = n => { for (let i = 0; i < n; i++) { M.clock = 14; window.__step(1 / 60); } }; return (${fn})(S, step); })()`);
// the post: h has it on the wing, c on the block, o on c
const post = (strO, strC) => run(`({ P, M, h, c, o }, step) => { o.A.str = ${strO}; c.A.str = ${strC}; o.aiLvl = 0.9; M.B.state = 'held'; M.B.holder = h; h.live = 'hold'; h.x = 5.2; h.z = 4.6; c.x = 1.8; c.z = 1.7; o.x = 1.8 * 0.7; o.z = 1.7 * 0.7; c.face = Math.atan2(h.x - c.x, h.z - c.z);
  h.script = x => { x.vx = x.vz = 0; x.live = 'hold'; }; c.script = x => { x.vx = x.vz = 0; }; o.script = null; o.pf = { c, at: M.time, mode: 'front', tryAt: M.time + 0.3, swum: false }; let sw = 0, fr = 0, se = 0;
  for (let i = 0; i < 100; i++) { step(1); if (o.pf) o.pf.at = M.time; sw = Math.max(sw, o.cw ? o.cw.front || 0 : 0); se = Math.max(se, c.cw ? c.cw.seal || 0 : 0); if (o.pf && o.pf.swum) fr = 1; }
  const bx = h.x - c.x, bz = h.z - c.z, bl = Math.hypot(bx, bz), toBall = ((o.x - c.x) * bx + (o.z - c.z) * bz) / bl / (Math.hypot(o.x - c.x, o.z - c.z) || 1);
  return { swum: fr, mode: o.pf && o.pf.mode, toBall: +toBall.toFixed(2), frontW: +sw.toFixed(2), sealW: +se.toFixed(2), wins: [c.physW || 0, o.physW || 0] }; }`);
let pf = null; for (let k = 0; k < 4 && !(pf && pf.swum); k++) pf = await post(95, 30);
ok('POST: a strong defender fights round to the front', pf.swum === 1 && pf.toBall > 0.5 && pf.frontW > 0.4, JSON.stringify(pf));
let ps = null; for (let k = 0; k < 4 && !(ps && ps.mode === 'behind' && !ps.swum); k++) ps = await post(30, 95);
ok('…a strong post man seals him on his back', ps.mode === 'behind' && !ps.swum && ps.sealW > 0.4 && ps.wins[0] >= 1, JSON.stringify(ps));
// a scrum
const sc = await run(`({ P, M, h, c, d }, step) => { let started = 0, w = 0, out = null; for (let k = 0; k < 4 && !out; k++) { M.phase = 'live'; M.scrum = null; M.scrumAt = -99; M.tieAt = -99; M.B.state = 'loose'; M.B.holder = null; M.B.rebound = false; M.B.t = 0.3; M.B.pos.set(0, 0.3, 6); M.B.vel.set(0, 0, 0);
    h.x = -0.55; h.z = 6; d.x = 0.55; d.z = 6; h.st = d.st = 'free'; for (const q of [h, d]) { q.A.str = 60; q.A.reb = 60; q.script = x => { x.vx = x.vz = 0; }; }
    for (let i = 0; i < 120; i++) { step(1); if (M.scrum) { started = 1; w = Math.max(w, (h.cw && h.cw.scrum) || 0); } if (started && !M.scrum) { out = { holder: M.B.holder ? (M.B.holder === h ? 'h' : M.B.holder === d ? 'd' : 'x') : null, state: M.B.state, phase: M.phase }; break; } } }
  return { started, w: +w.toFixed(2), out }; }`);
ok('SCRUM: both sides on a loose ball go down and wrestle for it', sc.started === 1 && sc.w > 0.4, JSON.stringify(sc));
ok('…and someone comes up with it, or it is tied up', sc.out && (sc.out.holder === 'h' || sc.out.holder === 'd' || sc.out.phase !== 'live'), JSON.stringify(sc));
// memory
const mem = await run(`({ P, M, h, c, d }, step) => { const cWin = P.ev('cWin'); h.physW = 0; h.physL = 0; h.chipped = false; for (const q of M.P) q.chipVs = null; for (let r = 0; r < 3; r++) { for (const k of ['ride', 'box', 'seal', 'scrum', 'armbar', 'rip', 'handcheck', 'swim', 'spin', 'chest']) cWin(h, d, k, k === 'chest'); for (const q of [h]) q.cwin = {}; }
  return { physW: h.physW, chipped: !!h.chipped, chipVs: M.P.filter(q => q.team !== h.team).every(q => q.chipVs === h), lines: (P.ev('TALK_LINES').phys || []).length, bigK: h.bigK }; }`);
ok('MEMORY: contact won is counted, and two dozen wins (and well more won than lost) makes them chippy with you', mem.physW >= 24 && mem.chipped && mem.chipVs, JSON.stringify(mem));
ok('…a loud one opens the TALK window, and there are lines for it', mem.bigK === 'phys' && mem.lines >= 4, JSON.stringify(mem));
const bk = await p.evaluate(() => { const P = __pit, ev = P.ev; ev('bookContact')(P.MT.me, 'chest', true); const S = P.S, d = S.vbook && S.vbook.d; try { P.ev('quitMatch')(); window.__tick(3); P.uiClose(); } catch (e) { } let html = ''; try { ev('uiStatBook')('tend'); window.__tick(2); html = document.querySelector('#panel') ? document.querySelector('#panel').innerText : ''; } catch (e) { html = 'ERR ' + e.message; } return { ct: d && d.ct, has: /CONTACT/.test(html) }; });
ok('THE BOOK: a CONTACT card with what you won and lost', bk.has, JSON.stringify(bk));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
