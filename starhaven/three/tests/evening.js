// Chapter 2, the evening: the Five's common room; Iris's vision (gold threads, the cottage, iron from the north);
// an evening with each of the five (a heart each, kept in the journal); bed; first light on the wall: the Dawn's
// host, the herald asking for Aurelle; the end of Chapter 2.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(200); await page.screenshot({ path: `${out}/evening-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms, stopOnPage) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; localStorage.removeItem('starhaven3d.save'); SH.startAt('jumpEvening'); });
  const sawVision = await advance(() => SH.house.threads.length > 10, 60000);
  check('Iris reads the threads: gold in the air, the cottage, iron from the north', sawVision);
  await snap('vision');
  await advance(() => SH.story.step === 'evening' && !SH.story.busy && SH.story.things.some(t => t.id === 'bed'), 60000);
  check('The common room, the Five about it, the evening hers', await ev(() => ['garrick', 'iris', 'thane', 'vesper', 'caelum'].every(id => SH.actors.npcs.find(n => n.id === id && !n.hidden))));
  await snap('room');
  for (const id of ['garrick', 'iris', 'thane', 'vesper', 'caelum']) {
    await ev(id => { const n = SH.actors.npcs.find(q => q.id === id), p = SH.actors.player; p.pos.set(n.pos.x + Math.sin(n.yaw) * 1.3, 0, n.pos.z + Math.cos(n.yaw) * 1.3); p.yaw = n.yaw + Math.PI; SH.story.interact(); }, id);
    await advance(id => !SH.story.busy && SH.flags['bond_' + id], 40000);
    await advance(new Function('return !SH.story.busy && SH.flags.bond_' + id), 40000); }
  const bonds = await ev(() => ['garrick', 'iris', 'thane', 'vesper', 'caelum'].filter(k => SH.flags['bond_' + k]).length);
  check('An evening with each of the five, a heart each', bonds === 5, { bonds });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.click('[data-tab="journal"]').catch(() => {}); await page.waitForTimeout(200);
  check('The journal keeps them', await ev(() => /Evenings in the Five/.test(document.querySelector('#menu .m-body').textContent)));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await ev(() => { const t = SH.story.things.find(q => q.id === 'bed'), p = SH.actors.player; p.pos.set(t.x, 0, t.z); SH.story.interact(); });
  const herald = await advance(() => document.getElementById('dialog').classList.contains('show') && /Aurelle/.test(document.getElementById('d-text').textContent), 60000);
  check('First light: the Dawn\'s host, a herald asking for Aurelle', herald);
  await snap('herald');
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /END OF CHAPTER 2/.test(document.querySelector('#page h3').textContent), 60000);
  await snap('end');
  check('The end of Chapter 2', end);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
