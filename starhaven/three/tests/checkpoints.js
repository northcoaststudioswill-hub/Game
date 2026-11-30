// Saving inside a part: for each part of Chapter 2, a save that names a checkpoint brings CONTINUE back there (the
// Ring's pit, the Library's first gallery with its glass melted, the Tether's second round, the rooftops' fourth roof,
// the wall's Hound, the evening after Iris's vision), not to the start; and CHAPTERS starts the part from the top.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'); const results = [];
  const ev = (f, a) => page.evaluate(f, a);
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 90000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(150); } return false; };
  const fresh = async (save) => { await page.goto(URL); await ev(s => { localStorage.clear(); localStorage.setItem('starhaven3d.save', JSON.stringify(s)); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); }, save); await page.goto(URL); await page.waitForTimeout(1800); await ev(() => { SH.test.fast = true; }); };
  const cases = [
    ['jumpRing', { part: 'ring', phase: 4 }, () => SH.ring.pitOpen && SH.ring.phase === 4 && !SH.story.busy, 'the Ring, back at the glass pit'],
    ['jumpLib', { part: 'lib', lvl: 1, melted: [0] }, () => SH.lib.lvl === 1 && SH.lib.GLASS[0].melted && !SH.story.busy && Math.abs(SH.actors.player.pos.y - SH.lib.LVY[1]) < 0.3, 'the Library, on the first gallery, its ladder glass gone'],
    ['jumpTether', { part: 'tether', round: 2 }, () => SH.tether.on && SH.story.tRound === 2, 'the Tether, into the second round'],
    ['jumpRoofs', { part: 'roofs', roof: 3 }, () => SH.roofs.active && SH.roofs.vI === 3 && !SH.story.busy, 'the rooftops, on the fourth roof'],
    ['jumpWall', { part: 'wall', hound: true }, () => !!SH.wall.hound && !SH.story.busy, 'the wall, the Hound coming'],
    ['jumpEvening', { part: 'evening' }, () => SH.story.step === 'evening' && SH.story.things.some(t => t.id === 'bed') && SH.house.threads.length === 0 && !SH.story.busy, 'the evening, after the vision'],
  ];
  for (const [jump, cp, ok, name] of cases) {
    await fresh({ last: jump, reached: { begin: 1, [jump]: 1 }, cp });
    await page.click('#continue'); const got = await advance(ok, 90000);
    check('CONTINUE inside a part: ' + name, got, got ? null : await ev(() => ({ step: SH.story.step, busy: SH.story.busy })));
  }
  // the chapter list starts a part from the top, whatever the save says
  await fresh({ last: 'jumpRing', reached: { begin: 1, jumpRing: 1 }, cp: { part: 'ring', phase: 4 } });
  await page.click('#chapters-btn'); await page.waitForTimeout(200); await page.click('#chapters button:nth-child(7)');
  const top = await advance(() => SH.ring.armed && SH.ring.phase === 0 && !SH.story.busy, 90000);
  check('CHAPTERS starts a part from the top', top, await ev(() => ({ phase: SH.ring.phase, cp: SH.save.get().cp })));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
