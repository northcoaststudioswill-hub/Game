// Chapter 2, the Library, played through: arrival with Caelum; PAINT lays a lantern; its light melts the glass on the
// first ladder; up the ladder into the dark (the dark lifts near a lantern); a lantern melts the glass across the
// gallery; the open book; the second ladder; the glass under the dome; Thane; the ending page.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(200); await page.screenshot({ path: `${out}/lib-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f, a).catch(() => false)) return true; await page.waitForTimeout(80); } return false; };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  // stand at radius r, angle a on her gallery, facing angle f (toward the glass), and paint
  const standPaint = (r, a, f) => ev(([r, a, f]) => { const p = SH.actors.player, L = SH.lib; p.pos.set(L.LX + Math.sin(a) * r, L.LVY[L.lvl], Math.cos(a) * r); p.yaw = f; p.state = 'free'; p.ink = 3; SH.cam.snapBehind(); SH.input.press('paint'); }, [r, a, f]);
  const thing = id => ev(id => { const t = SH.story.things.find(q => q.id === id); const p = SH.actors.player; p.pos.set(t.x, p.pos.y, t.z); SH.story.interact(); }, id);

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpLib'); });
  await advance(() => SH.lib.armed && SH.flags.canPaint && !SH.story.busy, 60000);
  check('The Library opens: Caelum, the well, the glass on the ladder', await ev(() => SH.story.step === 'lib' && SH.world.inLib(SH.actors.player.pos.x) && SH.lib.GLASS[0].g.visible));
  await snap('arrive');
  // first lantern, by the ladder's glass
  await standPaint(7.2, 0, 0); await until(() => SH.lib.lanterns.length > 0, 4000);
  check('PAINT lays a lantern that stays', await ev(() => SH.lib.lanterns.length === 1));
  const melted = await advance(() => SH.lib.GLASS[0].melted && !SH.story.busy, 15000);
  check('In its light the black glass melts', melted);
  await snap('melted');
  await thing('libup0'); await advance(() => SH.lib.lvl === 1 && !SH.story.busy, 20000);
  check('Up the ladder to the first gallery', await ev(() => SH.lib.lvl === 1 && Math.abs(SH.actors.player.pos.y - SH.lib.LVY[1]) < 0.3));
  await page.waitForTimeout(1200);
  const dark = await ev(() => +document.getElementById('darkedge').style.opacity);
  check('Up here it is dark away from a lantern', dark > 0.3, { dark });
  // a lantern by the east glass
  await standPaint(8.8, Math.PI / 2 - 0.34, Math.PI / 2 + 1.2); await page.waitForTimeout(1500);
  const lit = await ev(() => +document.getElementById('darkedge').style.opacity);
  check('...and the dark lifts by a lantern', lit < dark, { lit });
  await advance(() => SH.lib.GLASS[1].melted && !SH.story.busy, 15000);
  check('The glass across the gallery melts', await ev(() => SH.lib.GLASS[1].melted));
  await snap('gallery');
  await thing('libbook'); await advance(() => SH.story.things.find(t => t.id === 'libbook').done && !SH.story.busy, 20000);
  check('The open book: a note in Thane\'s hand', await ev(() => SH.story.things.find(t => t.id === 'libbook').done));
  await thing('libup1'); await advance(() => SH.lib.lvl === 2 && !SH.story.busy, 20000);
  check('Up the second ladder, under the dome', await ev(() => SH.lib.lvl === 2));
  await standPaint(8.8, -Math.PI / 2 - 0.34, -Math.PI / 2 + 1.2); await advance(() => SH.lib.GLASS[4].melted && !SH.story.busy, 15000);
  check('The glass under the dome melts', await ev(() => SH.lib.GLASS[4].melted));
  await snap('dome');
  await ev(() => { const th = SH.actors.npcs.find(n => n.id === 'thane'), p = SH.actors.player; p.pos.set(th.pos.x, p.pos.y, th.pos.z - 1.2); p.yaw = 0; SH.story.interact(); });
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /THE LIBRARY/.test(document.querySelector('#page h3').textContent), 60000);
  await snap('end');
  check('Thane: what her paint is; the Library is done', end);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
