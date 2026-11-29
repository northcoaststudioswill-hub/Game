// 0.35: Coach Overtime's new drills (Block Party, Jump the Lane, Post Work, Score & Talk) and personality levels at Tape Deck.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; __pit.uiClose(); S.attrs.block = 80; S.attrs.vert = 75; S.attrs.steal = 80; __pit.enterWorld('hub', 0, -8.4, 0); window.__tick(20); });
const menu = await p.evaluate(() => { __pit.ev('uiDrills')('hub'); window.__tick(2); const t = document.getElementById('panel').innerText; __pit.uiClose(); return ['Block Party', 'Jump the Lane', 'Post Work', 'Score & Talk'].filter(n => t.toUpperCase().includes(n.toUpperCase())).length; });
ok('Coach\'s board has the four new drills', menu === 4, menu);
// run a drill to the end with a "player" policy; returns the score from the drill and whether it finished
const run = (id, policy) => p.evaluate(([id, policy]) => { const P = __pit, ev = P.ev; P.startDrill(id, 'hub'); window.__tick(3); let score = 0, bots = P.MT.P.length - 1, guard = 0;
  while (P.MT && P.MT.drill && guard++ < 60 * 90) { const M = P.MT, me = M.me, D = M.drill, B = M.B, opp = M.P.filter(q => q.team !== me.team);
    if (policy === 'time' && opp[0] && opp[0].st === 'shoot' && !opp[0].shot.released && me.st === 'free' && opp[0].t >= (opp[0].shot.aiRel || opp[0].shot.rel) - 0.31) ev('startJump')(me);
    if (policy === 'early' && opp[0] && opp[0].st === 'free' && B.holder === opp[0] && me.st === 'free' && D.data.at && M.time > D.data.at - 0.5 && M.time < D.data.at - 0.3) ev('startJump')(me);
    if (policy === 'steal' && B.state === 'pass' && B.t < 0.03 && me.st === 'free') ev('startSteal')(me);
    score = D.score; window.__step(1 / 60); }
  if (P.MT) { const s = P.MT.drill ? P.MT.drill.score : score; ev('quitMatch')(); window.__tick(5); return { score: s, done: false, bots }; }
  window.__tick(5); P.uiClose(); return { score, done: true, bots, best: P.S.drills[id] && P.S.drills[id].best }; }, [id, policy]);
const bpT = await run('blockparty', 'time'), bpE = await run('blockparty', 'early'), bpN = await run('blockparty', 'none');
ok('Block Party: a shooter comes with it; timed jumps block shots and score, early jumps get waited out, standing still scores 0', bpT.bots === 1 && bpT.done && bpT.score >= 6 && bpT.score > bpE.score && bpN.score === 0 && bpN.done, JSON.stringify({ timed: bpT, early: bpE, none: bpN }));
const lnS = await run('lanes', 'steal'), lnN = await run('lanes', 'none');
ok('Jump the Lane: two passers; jumping as the pass leaves picks it off, watching scores 0', lnS.bots === 2 && lnS.done && lnS.score >= 6 && lnN.score === 0 && lnN.done, JSON.stringify({ steal: lnS, none: lnN }));
const post = await p.evaluate(() => { const P = __pit, ev = P.ev; P.startDrill('postwork', 'hub'); window.__tick(3); for (let i = 0; i < 260; i++) window.__step(1 / 60); const M = P.MT, me = M.me, g = M.P.find(q => q.team !== me.team);
  const out = { has: M.B.holder === me, guard: !!g, close: +ev('dist')(me, g).toFixed(2), block: +Math.hypot(me.x, me.z).toFixed(2) };
  me.postAt = M.time; M.drill.data.resolved = false; ev('drillEvent')('make', me, {}); out.post = M.drill.score; me.postAt = -9; me.post = false; M.drill.data.resolved = false; ev('drillEvent')('make', me, {}); out.plain = M.drill.score - out.post; ev('quitMatch')(); window.__tick(5); P.uiClose(); return out; });
ok('Post Work: on the block with the ball and a man on your back; a post bucket is 2, any other 1', post.has && post.guard && post.close < 1.6 && post.block < 3.4 && post.post === 2 && post.plain === 1, JSON.stringify(post));
const tk = await p.evaluate(() => { const P = __pit, ev = P.ev; P.startDrill('talkdrill', 'hub'); window.__tick(3); for (let i = 0; i < 260; i++) window.__step(1 / 60); const M = P.MT, me = M.me, D = M.drill, out = {};
  D.data.resolved = false; ev('drillEvent')('make', me, {}); P.IN[0].talkE = true; window.__step(1 / 60); out.inWin = D.score; P.IN[0].talkE = true; window.__step(1 / 60); out.again = D.score; ev('quitMatch')(); window.__tick(5); P.uiClose(); return out; });
ok('Score & Talk: a make then TALK in the window is 3; talking with nothing to say costs 1', tk.inWin === 3 && tk.again === 2, JSON.stringify(tk));
// personality levels
const pl = await p.evaluate(() => { const ev = __pit.ev, S = __pit.S; S.build.pers = ['loud', 'quiet', 'hype']; S.persXP = {}; const b0 = ev('persFx')('brav');
  const u1 = ev('persGame')({ talkUp: 0 }); for (let i = 0; i < 4; i++) ev('persGame')({ talkUp: 0 }); const u2 = ev('persGame')({ talkUp: 1 }); const l2 = ev('persLvl')('loud'), b2 = ev('persFx')('brav');
  for (let i = 0; i < 12; i++) ev('persGame')({ talkUp: 0 }); const l3 = ev('persLvl')('loud'), b3 = ev('persFx')('brav');
  const P = __pit; P.uiPlayer('pers'); window.__tick(2); const ui = /LEVEL 3/.test(document.getElementById('panel').innerText); P.uiClose(); return { b0, u1, u2, l2, b2: +b2.toFixed(3), l3, b3: +b3.toFixed(3), ui }; });
ok('personalities level up as you wear them: level 2 after six games, level 3 later; the edge grows ×1.5 then ×2', pl.u1.length === 0 && pl.u2.length === 3 && pl.l2 === 2 && Math.abs(pl.b2 - pl.b0 * 1.5) < 0.002 && pl.l3 === 3 && Math.abs(pl.b3 - pl.b0 * 2) < 0.002 && pl.ui, JSON.stringify(pl));
const line = await p.evaluate(() => { const ev = __pit.ev, P = __pit; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 60; i++) window.__step(1 / 60);
  const me = P.MT.me, l = ev('persTalkLine')(me, 'make'), bonus = ev('persTalkBonus')(me); ev('quitMatch')(); window.__tick(5); P.uiClose(); return { l, bonus }; });
ok('a levelled personality talks in its own voice on TALK, and lands it more often', !!line.l && line.bonus >= 0.1, JSON.stringify(line));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
