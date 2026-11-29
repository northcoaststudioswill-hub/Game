// 0.32: block timing (pin, tip, chase-down), trash talk (fired up / woke him up), celebrations per moment, smarts earned by doing.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.S.tut = 1; __pit.uiClose(); const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's3'), P.TIERS_COURT[1], { tier: 1, mates: [-1, -1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); });

// ---- block timing: the same layup, the same shot-blocker, only when he left the floor changes
const blk = (jt, opt) => p.evaluate(([jt, opt]) => { const M = __pit.MT, ev = __pit.ev, me = M.me, opp = M.P.filter(q => q.team !== me.team), sh = opp[0], o = me; const out = { n: 0, pin: 0, tip: 0, swat: 0, chase: 0, rej: 0 };
  o.A.block = 85; o.A.iq = 70; sh.A.layup = 70; sh.A.str = 60; const calls = []; const oc = ev('call'); window.__callLog = calls;
  for (let i = 0; i < 300; i++) { M.phase = 'live'; M.off = sh.team; M.needClear = false; for (const q of M.P) { q.st = 'free'; q.vx = q.vz = 0; q.y = 0; q.x = 9; q.z = 12; }
    sh.x = 0; sh.z = 1.6; sh.st = 'finish'; sh.t = 0.3; sh.finish = { type: 'lay', kind: 'lay', done: false, euro: 0, style: '', dur: 0.6, contact: 0, bh: 'R' }; M.B.state = 'held'; M.B.holder = sh; sh.putT = 0;
    if (opt === 'behind') { o.x = 0.2; o.z = 2.5; o.vx = 0; o.vz = -3; } else { o.x = 0.2; o.z = 0.85; } o.st = 'jump'; o.t = jt; o.jumpH = 0.6;
    const mate = M.P.find(q => q.team === me.team && q !== me); mate.x = 3; mate.z = 3;
    const b0 = o.stats.blk; ev('resolveFinish')(sh);
    if (o.stats.blk > b0) { out.n++; const c = (document.querySelector('#call') || {}).textContent || ''; if (M.B.holder === o) out.pin++; else if (M.B.vel.x > 0.5 && M.B.vel.z > 0.5) out.tip++; else out.swat++; if (/CHASE-DOWN/.test(c)) out.chase++; if (/REJECTED/.test(c)) out.rej++; } }
  return out; }, [jt, opt || '']);
const top = await blk(0.31), early = await blk(0.07), back = await blk(0.31, 'behind');
ok('a block at the top of the jump lands far more often than one jumped early', top.n > early.n * 1.6, `top ${top.n}/300 · early ${early.n}/300`);
ok('well-timed blocks are not all swats: some pinned to the glass, some tipped to a teammate', top.pin > 0 && top.tip > 0 && top.swat > 0, JSON.stringify(top));
ok('from behind the finisher: CHASE-DOWN', back.n > 0 && back.chase > 0, JSON.stringify(back));

// ---- trash talk
const talk = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, me = M.me, att = ev('att'), d = ev('talkMark')(me), r = {}; const rnd = Math.random;
  M.phase = 'live'; for (const q of M.P) { q.talkT = 0; q.wokeT = 0; q.st = 'free'; }
  me.bigT = undefined; r.none = ev('talkTry')(me);
  const a0 = att(me, 'mid'); me.bigT = M.time; me.bigK = 'dunk'; Math.random = () => 0.01; r.up = ev('talkTry')(me); Math.random = rnd; r.boost = att(me, 'mid') - a0; r.twice = ev('talkTry')(me);
  me.talkT = 0; const d0 = att(d, 'perd'), d1 = att(d, 'three'); me.bigT = M.time + 0.001; me.bigK = 'make'; Math.random = () => 0.99; r.woke = ev('talkTry')(me); Math.random = rnd; r.dBoost = att(d, 'perd') - d0; r.dOff = att(d, 'three') - d1; r.meT = me.talkT;
  // the odds: a dunk backs you up more than a make; trailing hurts
  me.bigK = 'dunk'; M.score[me.team] = 5; M.score[1 - me.team] = 5; r.oDunk = ev('talkOdds')(me); me.bigK = 'make'; r.oMake = ev('talkOdds')(me); M.score[1 - me.team] = 10; r.oBehind = ev('talkOdds')(me); M.score[0] = M.score[1] = 0;
  for (let i = 0; i < 1500; i++) window.__step(1 / 60); M.phase = 'live'; r.after = [me.talkT > 0, d.wokeT > 0];
  return r; });
ok('no big play, nothing to say', talk.none === false);
ok('it lands: FIRED UP, every rating up a little, once per play', talk.up && talk.boost === 5 && talk.twice === false, JSON.stringify({ up: talk.up, boost: talk.boost, twice: talk.twice }));
ok('it backfires: the man on you WAKES UP (his defense, not his offense)', talk.woke && talk.dBoost === 7 && talk.dOff === 0 && !(talk.meT > 0), JSON.stringify({ dBoost: talk.dBoost, dOff: talk.dOff }));
ok('a dunk backs the talk up more than a make; trailing by 5 is a gamble', talk.oDunk > talk.oMake && talk.oBehind < talk.oMake - 0.15, `dunk ${talk.oDunk.toFixed(2)} · make ${talk.oMake.toFixed(2)} · behind ${talk.oBehind.toFixed(2)}`);
ok('both wear off', !talk.after[0] && !talk.after[1]);
// the key: T after a steal says something, and on a live ball he does his celebration for a beat
const key = await p.evaluate(async () => { const M = __pit.MT, ev = __pit.ev, me = M.me; M.phase = 'live'; for (const q of M.P) { q.st = 'free'; } M.B.state = 'held'; M.B.holder = M.P.find(q => q.team !== me.team); const n0 = me.stats.talk || 0; ev('bigPlay')(me, 'steal');
  __pit.keys.KeyT = true; window.__tick(2); __pit.keys.KeyT = false; const st = me.st;
  for (let i = 0; i < 90; i++) window.__step(1 / 60); return { talked: (me.stats.talk || 0) - n0, st, later: me.st, phase: M.phase }; });
ok('T after a steal: he talks, celebrates for a beat, then plays on', key.talked === 1 && key.st === 'celeb' && key.later !== 'celeb', JSON.stringify(key));

// ---- celebrations per moment, unlocked by Respect
const cel = await p.evaluate(() => { const M = __pit.MT, ev = __pit.ev, S = __pit.S, me = M.me; const r = {};
  const own0 = S.moves.owned.includes('stare'); S.rep = Math.max(S.rep, 2500); ev('celebUnlock')(true); r.unlock = !own0 && S.moves.owned.includes('stare') && S.moves.owned.includes('shimmy');
  S.moves.cel = { dunk: 'shimmy', three: 'goggles', block: 'wag', win: 'stare' }; M.phase = 'live'; M.score = [0, 0];
  ev('scorePts')(me, 2, 'dunk'); r.dunk = me.celebStyle; M.phase = 'live'; M.B.kind = 'three'; ev('scorePts')(me, 2, 'shot'); r.three = me.celebStyle;
  M.phase = 'live'; M.score[me.team] = M.cfg.mode.to - 1; M.score[1 - me.team] = 0; M.B.kind = 'mid'; ev('scorePts')(me, 1, 'shot'); r.win = me.celebStyle; r.over = M.phase;
  return r; });
ok('Respect unlocks celebrations (Stare Down, The Shimmy)', cel.unlock);
ok('each moment does the one you set: dunk, three, the game-winner', cel.dunk === 'shimmy' && cel.three === 'goggles' && cel.win === 'stare', JSON.stringify(cel));

// ---- smarts earned by doing
const bx = await p.evaluate(() => { const ev = __pit.ev, S = __pit.S, r = {}; S.badges = {}; S.bprog = {}; S.attrs.handle = 99; S.attrs.three = 50;
  r.up = ev('bxGame')({ ankles: 20, open: 200 }); r.ank = S.badges.ankletax || 0; r.open = S.badges.opencarry || 0;
  S.attrs.three = 99; r.up2 = ev('bxCheck')(); r.open2 = S.badges.opencarry || 0; return r; });
ok('doing the thing grows the smart: 20 ankles → Ankle Breaker SILVER', bx.ank === 2, JSON.stringify(bx.up));
ok('…but the attribute still has to back it up (then it comes the moment it does)', bx.open === 1 && bx.open2 === 4, JSON.stringify(bx));
const ui = await p.evaluate(() => { const P = __pit; P.ev('quitMatch')(); window.__tick(5); P.uiPlayer('badges'); window.__tick(2); const a = document.getElementById('panel').innerText; P.uiPlayer('moves'); window.__tick(2); const m = document.getElementById('panel').innerText; return { earn: /EARN IT/.test(a), cel: /AFTER A DUNK/.test(m) && /THE GAME-WINNER/.test(m) }; });
ok('MY PLAYER: progress bars under each smart, a celebration for each moment', ui.earn && ui.cel, JSON.stringify(ui));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
