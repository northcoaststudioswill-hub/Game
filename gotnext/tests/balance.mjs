// Balance sim (0.41): your fresh rookie build, played by an AI at a new player's level (AI=0.55 by default), in full Street
// 2v2 games at each court tier. Prints the win rate and what each game paid (HC, Respect), and from that how many games to
// the first ranks and to a GRAIL piece. node tests/balance.mjs [games per tier]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), N = +(process.argv[2] || 6), LVL = +(process.env.AI || 0.55), MODE = process.env.MODE || 's2';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }'); });
const out = [];
for (let tier = 0; tier < +(process.env.TIERS || 3); tier++) {
  const r = await p.evaluate(([tier, N, LVL, MODE]) => { const P = __pit, S = P.S, keep = JSON.parse(JSON.stringify({ vc: S.vc, rep: S.rep })); let w = 0, vc = 0, rep = 0, pts = 0, n = 0, len = 0, margin = 0;
    for (let g = 0; g < N; g++) { S.rep = keep.rep; const vc0 = S.vc, rep0 = S.rep; P.launchGame(P.MODES.find(m => m.id === MODE), P.TIERS_COURT[tier], { tier, mates: [-1, -1], rival: -1, p2: 'off', ct: {} }); window.__tick(2); const M = P.MT, me = M.me;
      me.ctrl = -1; me.user = false; me.aiLvl = LVL; M.locals = []; let steps = 0; while (P.MT === M && steps < 60 * 60 * 8) { window.__step(1 / 60); steps++; if (M.phase === 'over' && M.pt <= 0) break; }
      const sc = M.score.slice(); if (P.MT === M) { P.ev('endMatch')(); } window.__tick(2); P.uiClose(); n++; if (sc[0] > sc[1]) w++; margin += sc[0] - sc[1]; vc += S.vc - vc0; rep += S.rep - rep0; pts += me.stats.pts; len += steps / 60; }
    S.rep = keep.rep; return { tier: P.TIERS_COURT[tier].n, win: w + '/' + n, margin: +(margin / n).toFixed(1), hc: Math.round(vc / n), rep: Math.round(rep / n), myPts: +(pts / n).toFixed(1), mins: +(len / n / 60).toFixed(1) }; }, [tier, N, LVL, MODE]);
  out.push(r); console.log(JSON.stringify(r));
}
const econ = await p.evaluate(() => { const ev = __pit.ev, R = ev('RANKS'), D = ev('DRIP'), g = D.filter(d => d.src === 'shop' && d.r === 3), a = (x) => x.reduce((t, d) => t + d.cost, 0) / x.length; return { ranks: R.slice(1, 6).map(r => r.n + ' ' + r.rep), grail: Math.round(a(g)), oneOfOne: Math.round(a(D.filter(d => d.src === 'shop' && d.r === 4))), attrCost: [60, 70, 80].map(v => ev('attrCost')(v)) }; });
const side = out[0]; console.log(JSON.stringify(econ));
console.log(`at SIDE COURT a game pays ~${side.hc} HC and ~${side.rep} Respect: ${econ.ranks.map(r => { const [n, v] = [r.split(' ').slice(0, -1).join(' '), +r.split(' ').pop()]; return n + ' in ~' + Math.ceil(v / side.rep) + ' games'; }).join(', ')}; an average GRAIL piece is ~${Math.ceil(econ.grail / side.hc)} games of HC`);
console.log(errs.length ? 'PAGE ERRORS ' + errs.slice(0, 2).join(' | ') : 'NO PAGE ERRORS'); await b.close();
