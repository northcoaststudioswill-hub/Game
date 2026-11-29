// blind review round, batch 2: combat words stack without overlapping and only four stay per fighter; the sand reaches as far as
// a fighter can stand; walking to a picked place offers only that place's button; with every name on, names do not overlap or sit off screen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/^[0-9,]+$/.test(m.text())) console.log('cnt', m.text()); });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  for (const s of ['#bNew', '.c-skip', '#go']) { await p.evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(200); }
  await p.evaluate(() => { const o = document.getElementById('ok'); o && o.click(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; });
  // names: every name on, three spots in the market
  R.tags = [];
  for (const [x, z] of [[-6, 2], [8, -2], [2, 8]]) {
    await p.evaluate(([x, z]) => { if (G.talk) G.talkApi.skip(); G.ui.close(); const w = G.world.walker; w.x = x; w.z = z; w.target = null; const tp = document.getElementById('tbPlaces'); if (tp && !document.body.classList.contains('allplaces')) tp.click(); }, [x, z]); await p.waitForTimeout(3000);
    R.tags.push(await p.evaluate(() => { const top = document.getElementById('topbar').getBoundingClientRect().bottom; const r = [...document.querySelectorAll('#tags .tag')].filter(e => e.style.display !== 'none' && +getComputedStyle(e).opacity > 0.1).map(e => e.getBoundingClientRect()); let ov = 0, out = 0; r.forEach((a, i) => { if (a.top < top - 2 || a.right < 0 || a.left > innerWidth) out++; r.forEach((c, j) => { if (j > i && a.left < c.right - 2 && c.left < a.right - 2 && a.top < c.bottom - 2 && c.top < a.bottom - 2) ov++; }); }); return { shown: r.length, overlaps: ov, out }; }));
  }
  // walking to a picked place: no other place's button on the way
  R.walk = await p.evaluate(() => { const W = G.world, pl = W.walker.place, sp = pl.spots.filter(s => s.act && s.x > -50); let a = null, b2 = null, best = 0;
    sp.forEach(s => sp.forEach(t => { const d = Math.hypot(s.x - t.x, s.z - t.z); if (s !== t && d > best && d < 9) { best = d; a = s; b2 = t; } }));
    const w = W.walker; w.x = a.x; w.z = a.z; w.target = null; const seen = new Set(); W.walkTo(b2); for (let i = 0; i < 400 && w.target; i++) { const n = W.updateWalk(1 / 30, 50 + i / 30, false); if (n) seen.add(n.label); }
    return { from: a.label, to: b2.label, seen: [...seen] }; });
  // floats: six words at once on one fighter
  R.floats = await p.evaluate(() => { const g = G.gfx; g.clearFloats(); const cnt = []; for (let i = 0; i < 6; i++) { g.floatText(0, 2, 0, 'WORD' + i, '#fff', i % 2); cnt.push(document.querySelectorAll('#floaters .ft').length); } g.updateFloats(0.15); console.log(cnt.join(','));
    const r = [...document.querySelectorAll('#floaters .ft')].map(e => e.getBoundingClientRect()); let ov = 0; r.forEach((a, i) => r.forEach((c, j) => { if (j > i && a.top < c.bottom - 3 && c.top < a.bottom - 3 && a.left < c.right && c.left < a.right) ov++; })); return { n: r.length, overlaps: ov }; });
  // the sand: the furthest a fighter can stand is on it
  R.sand = await p.evaluate(() => { const AR = G.world.AR, k = 0.93, S = G.gfx.S, R2 = (AR * S - 20) / S; return { stand: +R2.toFixed(2), sandEdge: +(AR * k).toFixed(2) }; });
  console.log(JSON.stringify(R));
  const ok = R.tags.every(t => t.overlaps === 0 && t.out === 0) && R.walk.seen.every(l => l === R.walk.to) && R.floats.n <= 4 && R.floats.overlaps === 0 && R.sand.sandEdge >= R.sand.stand;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
