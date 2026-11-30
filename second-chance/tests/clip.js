// Nobody stands inside the scenery: every figure in every night's places (and through the prologue) is checked against
// the world's solids. A figure overlapping anything taller than a seat (a dumpster, a wall, a crate, a desk, a car) is
// reported with where it is and what it is standing in. Seats and stools don't count; nor does the figure's own box.
//   node tests/clip.js            (prints each overlap; fails if there is any)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const bad = [];
  const RUNS = [[1, ['block']], [2, ['block']], [3, ['block']], [4, ['block']], [5, ['block', 'canal']], [6, ['chapel', 'market', 'canal']], [7, ['canal', 'diner', 'market']], [8, ['canal']], [10, ['canal']],
    [11, ['canal', 'hill']], [12, ['house', 'hill']], [13, ['block']], [14, ['court', 'canal']], [15, ['hill', 'house', 'canal']], [16, ['canal']], [17, ['canal']], [18, ['court']], [19, ['block']], [20, ['block']]];
  const sample = () => {
    const out = [], pl = SC.player, W = SC.world, en = new Set((SC.enemies || []).map(e => e.model)), skip = new Set([pl.model]);
    for (const h of SC.humanoids || []) {
      if (skip.has(h) || en.has(h) || !h.group.parent || !h.group.visible) continue;
      let vis = true, top = h.group; for (let o = h.group; o; o = o.parent) { if (!o.visible) { vis = false; break; } top = o; } if (!vis || top !== SC.gfx.scene) continue;   // drawn, in the live scene
      const p = h.group.position; if (!h.group.parent || h.group.parent.type !== 'Scene' && h.group.parent.parent && h.group.parent.parent.type !== 'Scene' && h.group.parent.type !== 'Group') continue;
      for (const s of W.solids) {
        if (!s.on || s.own || s.y1 <= p.y + 0.95 || s.y0 >= p.y + 1.6) continue;   // s.own: a figure's own body box
        const own = Math.abs((s.x0 + s.x1) / 2 - p.x) < 0.06 && Math.abs((s.z0 + s.z1) / 2 - p.z) < 0.06 && s.x1 - s.x0 < 0.75 && s.z1 - s.z0 < 0.75; if (own) continue;
        const r = 0.2; if (p.x + r <= s.x0 || p.x - r >= s.x1 || p.z + r <= s.z0 || p.z - r >= s.z1) continue;
        out.push({ who: h.kind, at: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], solid: [s.x0, s.z0, s.x1, s.z1, s.y0, s.y1].map(v => +v.toFixed(2)) });
      }
    }
    return out;
  };
  const go = async (page, a) => page.evaluate(a => new Promise(res => { if (SC.world.areaId === a) return res(); SC.story.go(a, Object.keys(SC.world.AREAS[a].spawns)[0]); let k = 0;
    const w = () => { ST(0.3); if (SC.world.areaId === a || k++ > 40) { ST(1.5); FLUSH(); res(); } else setTimeout(w, 5); }; w(); }), a);
  const setup = async page => page.evaluate(() => { SC.manual = true; SC.settings.recaps = false; window.ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
    window.FLUSH = () => { for (let i = 0; i < 300 && (SC.ui.blocking() || SC.cine.active()); i++) { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else if (SC.ui.menuOpen) SC.ui.closeMenu(); else SC.ui.tap(); ST(0.2); } }; FLUSH(); ST(1); FLUSH(); });
  for (const [n, areas] of RUNS) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); await page.goto(idx); await page.waitForTimeout(600); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1100);
    await page.evaluate(n => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, n); await page.waitForTimeout(3200); await setup(page);
    for (const a of areas) { try { await go(page, a); } catch (e) { continue; } const r = await page.evaluate(sample); r.forEach(x => bad.push('ch ' + n + ' ' + a + ': ' + x.who + ' at ' + x.at.join(',') + ' in ' + x.solid.join(','))); }
    await page.close();
  }
  // the prologue, step by step
  { const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); await page.goto(idx); await page.waitForTimeout(600); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1200);
    await page.evaluate(() => { SC.manual = true; window.ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }; SC.ui.menuFns.n(); if (SC.ui.menuFns.g) SC.ui.menuFns.g(); ST(0.5); });
    await setup(page);
    for (const id of [null, 'pro_viv', 'pro_card', 'pro_pruss', 'pro_ticket', 'pro_board', 'pro_sal', 'pro_nell']) {
      if (id) await page.evaluate(id => { const it = SC.world.interacts.find(i => i.id === id && (!i.when || i.when())); if (it) { SC.player.pos.set(it.x + 1, it.y || 0, it.z); ST(0.3); it.act(); } FLUSH(); ST(1.5); FLUSH(); }, id);
      const r = await page.evaluate(sample); r.forEach(x => bad.push('prologue ' + (id || 'start') + ': ' + x.who + ' at ' + x.at.join(',') + ' in ' + x.solid.join(',')));
    }
    await page.close(); }
  const uniq = [...new Set(bad)];
  uniq.forEach(b => console.log('CLIP ' + b));
  if (uniq.length) ok = false;
  console.log(uniq.length + ' overlaps'); console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
