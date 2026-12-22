// Extras in every night's places: every matchbook stands somewhere Dez can reach and is picked up by walking onto it;
// every Kestrel rush job runs from its callbox through its drops (once fast for the bonus, once late); an ambush
// triggers in its zone, and seeing it off pays; the notebook's CASES page and the map show them.
//   node tests/extras.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, idx = 'file://' + path.resolve(__dirname, '../index.html');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  // chapter, areas to visit in it (by story.go), what to try there
  const RUNS = [
    { n: 4, areas: ['block'], rush: 'ferry', amb: 'fri', ambFlags: { e_pier: 1 }, calm: true },
    { n: 7, areas: ['canal', 'diner', 'market'], rush: 'canal' },
    { n: 6, areas: ['chapel'] },
    { n: 12, areas: ['house', 'hill'] },
    { n: 13, areas: ['block'], rush: 'ferry', amb: 'tue', ambFlags: { t_otis: 1 } },
    { n: 14, areas: ['court'], flags: { w_aber: 1, w_office: 1, w_gate: 1 } },
    { n: 16, areas: ['canal'], amb: 'wed' }
  ];
  const all = {};
  for (const R of RUNS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } }); const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    await page.goto(idx); await page.waitForTimeout(700); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1200);
    await page.evaluate(n => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, R.n); await page.waitForTimeout(3500);
    await page.evaluate(() => { SC.manual = true; window.ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
      window.FLUSH = () => { for (let i = 0; i < 300 && (SC.ui.blocking() || SC.cine.active()); i++) { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else if (SC.ui.menuOpen) { if (SC.ui.menuFns && SC.ui.menuFns.k) SC.ui.menuFns.k(); else SC.ui.closeMenu(); } else SC.ui.tap(); ST(0.2); } };
      window.CALM = () => { for (let w = 0; w < 6 && (SC.enemies.length || SC.story.enc); w++) { SC.enemies.slice().forEach(e => { e.hp = 0; e.state = 'dead'; }); ST(2); SC.enemies.slice().forEach(e => { if (e.state === 'dead') e.remove(); }); ST(1); FLUSH(); } };
      FLUSH(); ST(1); FLUSH(); });
    if (R.flags) await page.evaluate(f => { Object.assign(SC.story.flags(), f); }, R.flags);
    for (const a of R.areas) {
      await page.evaluate(a => new Promise(res => { if (SC.world.areaId === a) return res(); SC.story.go(a, Object.keys(SC.world.AREAS[a].spawns)[0]); let k = 0; const w = () => { ST(0.3); if (SC.world.areaId === a || k++ > 40) { ST(1); FLUSH(); res(); } else setTimeout(w, 5); }; w(); }), a);
      if (R.rush && a === R.areas[0]) {
        const rr = await page.evaluate(id => { const out = {}; const pl = SC.player, it = () => SC.world.interacts.find(i => i.id === 'rj_' + id && (!i.when || i.when()));
          const run = (fast) => { if (window.CALM) CALM(); const s0 = SC.player.scrip, I = it(); if (!I) return Promise.resolve({ why: 'no callbox', enc: !!SC.story.enc }); pl.pos.set(I.x, 0, I.z); ST(0.2); I.act(); for (let k = 0; k < 40 && SC.ui.dlg; k++) { if (SC.ui.dlg.choosing) SC.ui.pick(0); else SC.ui.tap(); ST(0.1); }
            const t0 = performance.now(); return new Promise(res => { const step = () => { const a = SC.extras.active(); if (!a.rush && performance.now() - t0 > 4000) return res({ scrip: SC.player.scrip - s0 }); const R = SC.RUSH.find(r => r.id === id);
              FLUSH();   // a scene on the way stops the clock: let it finish, as a player must
              ST(fast ? 0.5 : 12); const lb = document.getElementById('rushT'); if (lb && /· \d\/\d/.test(lb.textContent)) { const i = +lb.textContent.match(/(\d)\/\d/)[1] - 1, d = R.drops[i]; pl.pos.set(d[0], 0, d[1]); pl.vel.set(0, 0, 0); }
              ST(0.1); FLUSH(); ST(0.1); setTimeout(step, 5); }; setTimeout(step, 2600); }); };
          return run(true).then(f => run(false).then(l => ({ fast: f, late: l, best: SC.story.flags()['rj_' + id], label: (document.getElementById('rushT') || {}).textContent }))); }, R.rush);
        check(rr.fast && rr.fast.scrip >= 40 && rr.late && rr.late.scrip <= 10 && /LATE/.test(rr.label) && rr.best > 0, 'rush job ' + R.rush + ': fast pays the bonus, late pays nothing, best kept: ' + JSON.stringify(rr));
      }
      if (R.amb && a === R.areas[0]) {
        const am = await page.evaluate(([id, fl]) => { FLUSH(); CALM(); delete SC.story.flags()['am_' + id]; Object.assign(SC.story.flags(), fl || {}); const A = SC.AMBUSHES.find(x => x.id === id), z = A.zone, pl = SC.player, s0 = pl.scrip;
          pl.pos.set(z[0] - 1.5, 0, (z[1] + z[3]) / 2); pl.vel.set(0, 0, 0); ST(0.3);   // walk in from outside it: an ambush never fires on arrival
          pl.pos.set((z[0] + z[2]) / 2, 0, (z[1] + z[3]) / 2); pl.vel.set(0, 0, 0); ST(1); const on = SC.extras.active().amb, n = SC.enemies.length;
          for (let w = 0; w < 4; w++) { SC.enemies.slice().forEach(e => { e.hp = 0; e.state = 'dead'; }); ST(3); SC.enemies.slice().forEach(e => { if (e.state === 'dead') e.remove(); }); ST(1); }
          return { on, n, done: !!SC.story.flags()['am_' + id], paid: pl.scrip - s0, after: SC.extras.active().amb }; }, [R.amb, R.ambFlags]);
        check(am.on === R.amb && am.n >= 3 && am.done && am.paid > 0 && !am.after, 'ambush ' + R.amb + ': triggers in its zone, and seeing it off pays: ' + JSON.stringify(am));
      }
      const r = await page.evaluate(a => new Promise(res => {
        const go = () => { const out = { area: SC.world.areaId, mb: [] }; const pl = SC.player;
          for (let k = 0; k < 60 && !pl.control; k++) { ST(0.25); FLUSH(); }   // a chapter's opening may still be handing Dez over: nobody can pick anything up until it has
          SC.MATCHBOOKS.filter(m => m.area === a).forEach(m => { const c = SC.world.collect.find(c => c.id === 'mb_' + m.id); if (!c) { out.mb.push(m.id + ':none'); return; } if (!c.avail()) { out.mb.push(m.id + ':hidden'); return; }
            const wall = SC.world.inSolid(m.x, m.y + 0.9, m.z, 0.25); pl.pos.set(m.x, m.y, m.z); pl.vel.set(0, 0, 0); ST(0.3); out.mb.push(m.id + (wall ? ':WALL' : '') + (SC.story.flags()['mb_' + m.id] ? ':ok' : ':MISSED')); FLUSH(); });
          res(out); };
        if (SC.world.areaId === a) go(); else { SC.story.go(a, Object.keys(SC.world.AREAS[a].spawns)[0]); let k = 0; const w = () => { ST(0.3); if (SC.world.areaId === a || k++ > 40) { ST(1); FLUSH(); go(); } else setTimeout(w, 5); }; w(); } }), a);
      all[a + '@' + R.n] = r.mb;
      check(r.area === a && r.mb.every(x => /:ok$/.test(x) || /:hidden$/.test(x)), 'chapter ' + R.n + ', ' + a + ': matchbooks ' + r.mb.join(' '));
    }
    const pg = await page.evaluate(() => { if (!SC.ui.casesPage) return ''; SC.ui.casesPage(() => {}); ST(0.2); const t = (document.querySelector('#menu .card') || {}).textContent || ''; SC.ui.closeMenu(); return t; });
    check(/MATCHBOOKS/.test(pg) && /RUSH JOBS/.test(pg), 'chapter ' + R.n + ': the CASES page lists matchbooks and rush jobs');
    if (dir && R.n === 7) { await page.evaluate(() => { SC.story.openMap && SC.story.openMap(() => {}); SC.manual = false; }); await page.waitForTimeout(400); await page.screenshot({ path: path.join(dir, 'extras-map.jpg'), quality: 75 }); }
    check(!errs.length, 'chapter ' + R.n + ': no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' / ') : ''));
    await page.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
