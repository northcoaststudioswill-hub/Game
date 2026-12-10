// The big case, CALLOWAY, J., on Friday: Tally and Mags have the new questions, the stool, the clipping and the carbon
// each give their lead, the conclusions follow from the right pairs, and the CASES page shows them.   node tests/leads.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } }); await page.addInitScript(() => { window.SC_NOPROLOGUE = true; });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  await page.goto(idx); await page.waitForTimeout(700); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1300);
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const r = await page.evaluate(async () => {
    const U = SC.ui, pl = SC.player; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    SC.allChapters = true; U.menuFns.o(); ST(0.1); U.menuFns.c1(); ST(0.1); U.menuFns.ember(); for (let w = 0; w < 150 && !SC.chapterReady; w++) { ST(0.1); await new Promise(r => setTimeout(r, 60)); } ST(1);
    const flush = () => { let k = 0; while (k++ < 200 && (U.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(0); else U.tap(); ST(0.2); } };
    flush(); const F = SC.story.flags(); F.bc_card = 1; F.bc_ticket = 1;
    const out = { qs: { clerk: (SC.story.ask.clerk || []).map(q => q.id).filter(i => /^bc_/.test(i)), mags: (SC.story.ask.mags || []).map(q => q.id).filter(i => /^bc_/.test(i)) } };
    // the questions: answer each as a player would, through its own lines and fn
    ['clerk', 'mags'].forEach(w => SC.story.ask[w].filter(q => /^bc_/.test(q.id)).forEach(q => { if (!q.when || q.when()) { U.say(q.lines, () => {}); flush(); if (q.fn) q.fn(); } }));
    // the places
    F.ledger = 1; const go = id => { const it = SC.world.interacts.find(i => i.id === id && (!i.when || i.when())); if (!it) return 'no ' + id; pl.pos.set(it.x + 0.8, it.y || 0, it.z); ST(0.2); it.act(); flush(); ST(0.4); return ''; };
    out.places = ['bc_stool', 'bc_clip', 'bc_carbon'].map(go).filter(Boolean);
    const c = SC.bigCase(); out.found = c.found.map(l => l.id); out.know = c.know.map(d => d.id);
    out.page = (SC.bigCase.page().match(/<b>[^<]+<\/b>/g) || []).length;
    U.casesPage(() => {}); out.shown = !!document.querySelector('.card.nb') && /CALLOWAY, J\./.test(document.querySelector('.card.nb').textContent); U.closeMenu();
    return out;
  });
  check(r.qs.clerk.length === 1 && r.qs.mags.length === 1, 'the questions are on the lists: ' + JSON.stringify(r.qs));
  check(!r.places.length, 'the stool, the clipping and the carbon can be found ' + r.places.join(' '));
  check(r.found.length === 7, 'all seven leads: ' + r.found.join(', '));
  check(r.know.length === 4, 'all four conclusions: ' + r.know.join(', '));
  check(r.shown && r.page === 11, 'the CASES page shows the case with ' + r.page + ' entries');
  await page.close();
  // the rest of the week: each night's place gives its lead
  const dir = process.argv[2] || null;
  for (const [ch, area, at, spot, setFlags, want] of [[4, 'canal', 'cross', 'bc_log', {}], [5, 'chapel', 'vestry', 'bc_file', { opened: 1 }], [6, 'diner', 'door', 'bc_abernethy', {}], [10, 'house', 'hall', 'bc_visitors', {}], [11, 'block', 'ferry', 'bc_glass', {}], [6, 'canal', 'cross', 'teddy2', { td_met: 1, bc_abernethy: 1 }, 'bc_dinner']]) {
    const p2 = await browser.newPage({ viewport: { width: 1280, height: 640 } }); await p2.addInitScript(() => { window.SC_NOPROLOGUE = true; });
    p2.on('pageerror', e => errs.push(e.message));
    await p2.goto(idx, { timeout: 120000 }); await p2.waitForTimeout(700); await p2.evaluate(() => localStorage.clear()); await p2.goto(idx, { timeout: 120000 }); await p2.waitForTimeout(1300);
    const q = await p2.evaluate(async ([ch, area, at, spot, setFlags]) => {
      const U = SC.ui, pl = SC.player; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
      const flush = () => { let k = 0; while (k++ < 200 && (U.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(0); else U.tap(); ST(0.2); } };
      SC.allChapters = true; U.menuFns.o(); ST(0.1); U.menuFns['c' + ch](); ST(0.1); U.menuFns.ember(); for (let w = 0; w < 150 && !SC.chapterReady; w++) { ST(0.1); await new Promise(r => setTimeout(r, 60)); } ST(1); flush();
      if (SC.world.areaId !== area) await new Promise(res => { SC.story.go(area, at, () => res()); let n = 0; const tk = () => { ST(0.25); if (n++ < 60 && SC.world.areaId !== area) setTimeout(tk, 10); else { ST(1); res(); } }; tk(); });
      flush(); Object.assign(SC.story.flags(), setFlags);
      const it = SC.world.interacts.find(i => i.id === spot && (!i.when || i.when())); if (!it) return { err: 'no ' + spot + ' in ' + SC.world.areaId + ' night ' + SC.story.night() };
      const a = Math.atan2(it.x - (it.x + 1.4), 0); pl.pos.set(it.x + 1.4, it.y || 0, it.z); pl.yaw = -Math.PI / 2; SC.cam.snapBehind(pl.yaw); ST(0.5); window.__it = it;
      return { night: SC.story.night(), area: SC.world.areaId };
    }, [ch, area, at, spot, setFlags]);
    if (q.err) { check(false, q.err); await p2.close(); continue; }
    if (dir) { await p2.evaluate(() => { SC.manual = false; }); await p2.waitForTimeout(400); await p2.screenshot({ path: path.join(dir, 'lead-' + spot + '.jpg'), quality: 70 }); await p2.evaluate(() => { SC.manual = true; }); }
    const got = await p2.evaluate(([spot, want]) => { spot = want || spot; const U = SC.ui; window.__it.act(); let k = 0; while (k++ < 200 && U.blocking()) { if (U.dlg && U.dlg.choosing) U.pick(0); else U.tap(); for (let j = 0; j < 6; j++) SC.tick(1 / 30); } return !!SC.story.flags()[spot]; }, [spot, want]);
    check(got, q.night + ' (' + q.area + '): ' + (want || spot));
    await p2.close();
  }
  check(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
