// How often the 0.44 contact plays happen in real games (AI on both sides), and the fouls they draw. node tests/contactsim.mjs [games]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), N = +(process.argv[2] || 3);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 480, height: 270 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }'); });
const r = await p.evaluate((N) => { const P = __pit, out = { games: 0, mins: 0, fouls: {}, ev: {}, pts: 0, steals: 0 };
  for (let g = 0; g < N; g++) { P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[1], { tier: 1, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(2); const M = P.MT, me = M.me; me.ctrl = -1; me.user = false; me.aiLvl = 0.6; M.locals = [];
    const seen = new Map(); let steps = 0;
    while (P.MT === M && steps < 60 * 60 * 8) { window.__step(1 / 60); steps++;
      for (const q of M.P) { const w = q.cw || {}; for (const k of ['bar', 'rip', 'dodge', 'hc', 'ride', 'box', 'lean', 'chuck', 'swim', 'scrum', 'seal', 'fore', 'front']) { const on = (w[k] || 0) > 0.5, key = q.i + k; if (on && !seen.get(key)) out.ev[k] = (out.ev[k] || 0) + 1; seen.set(key, on); } if (q.st === 'stagger' && !q._stg) out.ev.stagger = (out.ev.stagger || 0) + 1; q._stg = q.st === 'stagger'; }
      if (M.phase === 'over' && M.pt <= 0) break; }
    for (const q of M.P) { out.pts += q.stats.pts; out.steals += q.stats.stl; out.nf = (out.nf || 0) + (q.stats.fouls || 0); out.physW = (out.physW || 0) + (q.stats.physW || 0); out.chippy = (out.chippy || 0) + (q.chipped ? 1 : 0); out.tov = (out.tov || 0) + (q.stats.tov || 0); } out.mins += steps / 3600; out.games++;
    if (P.MT === M) P.ev('endMatch')(); window.__tick(2); P.uiClose(); }
  return out; }, N);
// fouls are counted from the call banner
console.log(JSON.stringify(r)); console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS'); await b.close();
