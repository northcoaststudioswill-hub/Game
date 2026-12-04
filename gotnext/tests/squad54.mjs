// 0.54 the squad: start one in the phone (name, color), put two homies on it, they are picked first in the Cages, chemistry
// grows with games together and makes them smarter on the court, weekly goals pay, squad levels bump the pay. node tests/squad54.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 900, height: 506 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); __pit.uiClose(); __pit.S.tut = 1; __pit.S.vc = 50000; __pit.enterWorld('hub', 0, 9, Math.PI); window.__tick(5); });
const panel = () => p.evaluate(() => document.getElementById('panel').textContent);
await p.evaluate(() => { const P = __pit, S = P.S, ab = P.ev('aiBuild'); S.homies = ['DRE', 'KOJO', 'MIMS'].map((n, i) => { const b = ab(64 + i * 4); b.name = n; return b; }); window.__tick(3); });
await p.evaluate(() => { __pit.ev('uiPhone')('squad'); window.__tick(3); });
let t = await panel(); ok('the phone has a SQUAD tab with START A SQUAD', /START A SQUAD/.test(t), t.replace(/\s+/g, ' ').slice(0, 160));
await p.fill('#sqName', 'Corner Boys'); await p.evaluate(() => { [...document.querySelectorAll('#panel .btn')].find(x => /START IT/.test(x.textContent)).click(); window.__tick(3); });
t = await panel(); ok('started: CORNER BOYS, level 1, with homies to add', /CORNER BOYS · LEVEL 1/.test(t) && /ADD A HOMIE/.test(t), t.replace(/\s+/g, ' ').slice(0, 200));
await p.evaluate(() => { for (const n of ['KOJO', 'MIMS']) { const c = [...document.querySelectorAll('#panel .card')].find(x => x.textContent.includes(n) && /ADD/.test(x.textContent)); c.querySelector('.btn').click(); window.__tick(2); } });
const r1 = await p.evaluate(() => ({ m: __pit.S.squad.m, def: __pit.ev('sqDefaultMates')(2), names: __pit.S.homies.map(h => h.name), goals: __pit.ev('sqGoals')().length }));
ok('two homies on it, and they are the default teammates', r1.m.join() === 'KOJO,MIMS' && r1.def.map(i => r1.names[i]).sort().join() === 'KOJO,MIMS', JSON.stringify(r1));
t = await panel(); ok('three squad goals this week', r1.goals === 3 && /THIS WEEK'S SQUAD GOALS/.test(t));
await p.screenshot({ path: path.join(shots, 'squad.png') });
await p.evaluate(() => __pit.uiClose());
// chemistry from games together
const r2 = await p.evaluate(() => { const P = __pit, S = P.S, g = P.ev('sqGame'), ki = S.homies.findIndex(h => h.name === 'KOJO'), di = S.homies.findIndex(h => h.name === 'DRE');
  const res = w => ({ win: w, score: w ? [11, 5] : [6, 11], shutout: false, grade: 'B', stats: { pts: 6, ast: 3, reb: 2, stl: 0, blk: 0, ankles: 0, dunks: 0, greens: 0, threes: 0 } });
  const b0 = P.ev('sqAiBonus')('KOJO'); for (let i = 0; i < 8; i++) g(res(true), { mates: [ki] }, P.MODES[0]); const out = g(res(false), { mates: [di] }, P.MODES[0]);
  return { chem: S.squad.chem.KOJO, mims: S.squad.chem.MIMS || 0, b0, b1: P.ev('sqAiBonus')('KOJO'), notSquad: out, rep: S.squad.rep, lv: P.ev('sqLevel')(), done: Object.keys(S.squad.done).length, games: S.squad.games }; });
ok('chemistry grows with games together (only for who played)', r2.chem >= 60 && r2.mims === 0, JSON.stringify(r2));
ok('chemistry makes him smarter on the court', r2.b1 > r2.b0 + 0.1, JSON.stringify([r2.b0, r2.b1]));
ok('a game without the squad does not count', r2.notSquad === null && r2.games === 8);
ok('squad rep and levels from games and goals', r2.rep >= 96 && r2.lv >= 1, JSON.stringify([r2.rep, r2.lv, r2.done]));
// in a game: the squad mate's AI level carries the chemistry
const r3 = await p.evaluate(() => { const P = __pit, S = P.S, ki = S.homies.findIndex(h => h.name === 'KOJO'); P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [ki], rival: -1, p2: 'off', ct: {} }); window.__tick(3);
  const mate = P.MT.P.find(q => q.team === P.MT.me.team && q !== P.MT.me); const o = { name: mate.b.name, ai: mate.aiLvl, tier: P.TIERS_COURT[0].ai }; return o; });
ok('in a game, the squad mate plays smarter than the tier', r3.name === 'KOJO' && r3.ai > Math.max(0.5, r3.tier) + 0.1, JSON.stringify(r3));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
