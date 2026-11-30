// Curiosities: small optional things to look at in each Chapter 2 place. Each has a glint over it until she looks;
// looking says a line or two, counts it, and the journal keeps the count across parts.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }); const errs = []; const results = [];
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const ev = (f, a) => page.evaluate(f, a);
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(cond).catch(() => false)) return true; const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  const PARTS = [['jumpRing', 'ring', 'ring'], ['jumpLib', 'library', 'lib'], ['jumpRoofs', 'roofs', 'roofs'], ['jumpWall', 'wall', 'wall'], ['jumpEvening', 'house', 'evening']];
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(800); await ev(() => localStorage.removeItem('starhaven3d.save'));
  for (const [jump, place, step] of PARTS) {
    await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1200);
    await ev(j => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt(j); }, jump);
    const ok = await advance(new Function(`return SH.story.step === '${step}' && !SH.story.busy && SH.story.things.some(t => t.id && t.id.startsWith('side-') && SH.side.LIST.find(q => 'side-' + q.id === t.id).place === '${place}')`), 90000);
    const ids = await ev(pl => SH.side.LIST.filter(q => q.place === pl).map(q => q.id), place); let seen = 0;
    const glints = await ev(pl => SH.side.LIST.filter(q => q.place === pl && SH.side.marks[q.id]).length, place);
    for (const id of ids) {
      const lab = await ev(id => { const t = SH.story.things.find(q => q.id === 'side-' + id), p = SH.actors.player; if (t.lvl != null) SH.lib.lvl = t.lvl; p.pos.x = t.x; p.pos.z = t.z; SH.story.ready = true; return t.label; }, id); await page.waitForTimeout(150);
      const near = await ev(l => (SH.story.nearest() || {}).label === l, lab); await ev(() => SH.story.interact()); await advance(() => !SH.story.busy, 20000);
      if (near && await ev(id => !!(SH.save.get().found || {})[id] && !SH.side.marks[id], id)) seen++; }
    check(`${place}: ${ids.length} curiosities, each glinting, each looked at`, ok && glints === ids.length && seen === ids.length, { ok, glints, seen });
  }
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.click('[data-tab="journal"]').catch(() => {}); await page.waitForTimeout(200);
  const c = await ev(() => SH.side.count());
  const parts = await ev(() => SH.side.LIST.filter(q => q.place !== 'starhaven').length);
  check('The journal counts them, across parts', c.found === parts && await ev(([f, t]) => document.querySelector('#menu .m-body').textContent.includes('Curiosities found: ' + f + ' of ' + t), [c.found, c.total]), c);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
