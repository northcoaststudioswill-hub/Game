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
    U.menuFns.o(); ST(0.1); U.menuFns.c1(); ST(0.1); U.menuFns.ember(); await new Promise(r => setTimeout(r, 450)); ST(1);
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
  check(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
