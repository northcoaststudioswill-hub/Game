// Chapter 2, the Library, played through: arrival with Caelum; PAINT lays a ward; its light melts the glass on the
// first ladder; up the ladder; a ward melts the glass across the gallery; the open book; the second ladder; the glass under the dome; Thane; the ending page.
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
  // stand a little short of a piece of glass on her gallery, facing it, and paint a ward across it
  const paintAt = gi => ev(gi => { const p = SH.actors.player, L = SH.lib, g = L.GLASS[gi], gx = L.LX + Math.sin(g.ang) * g.r, gz = Math.cos(g.ang) * g.r, a2 = g.ang - 0.3, px = L.LX + Math.sin(a2) * 8.6, pz = Math.cos(a2) * 8.6;
    p.pos.set(px, L.LVY[L.lvl], pz); p.yaw = Math.atan2(gx - px, gz - pz); p.state = 'free'; p.ink = 3; SH.cam.snapBehind(); SH.input.press('paint'); }, gi);
  const thing = id => ev(id => { const t = SH.story.things.find(q => q.id === id); const p = SH.actors.player; p.pos.set(t.x, p.pos.y, t.z); SH.story.interact(); }, id);

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpLib'); });
  await advance(() => SH.lib.armed && SH.flags.canPaint && !SH.story.busy, 60000);
  check('The Library opens: Caelum, the well, the glass on the ladder', await ev(() => SH.story.step === 'lib' && SH.world.inLib(SH.actors.player.pos.x) && SH.lib.GLASS[0].g.visible));
  await snap('arrive');
  // a ward across the ladder's glass
  await ev(() => { const p = SH.actors.player, L = SH.lib; p.pos.set(L.LX, 0, 7.4); p.yaw = 0; p.state = 'free'; p.ink = 3; SH.cam.snapBehind(); SH.input.press('paint'); }); await until(() => SH.ash.wards.length > 0, 4000);
  check('PAINT lays a ward of light', await ev(() => SH.ash.wards.length >= 1));
  const melted = await advance(() => SH.lib.GLASS[0].melted && !SH.story.busy, 15000);
  check('In its light the black glass melts', melted);
  await snap('melted');
  await thing('libup0'); await advance(() => SH.lib.lvl === 1 && !SH.story.busy, 20000);
  check('Up the ladder to the first gallery', await ev(() => SH.lib.lvl === 1 && Math.abs(SH.actors.player.pos.y - SH.lib.LVY[1]) < 0.3));
  await page.waitForTimeout(800); await paintAt(1);
  await advance(() => SH.lib.GLASS[1].melted && !SH.story.busy, 15000);
  check('The glass across the gallery melts', await ev(() => SH.lib.GLASS[1].melted));
  await snap('gallery');
  await thing('libbook'); await advance(() => SH.story.things.find(t => t.id === 'libbook').done && !SH.story.busy, 20000);
  check('The open book: a note in Thane\'s hand', await ev(() => SH.story.things.find(t => t.id === 'libbook').done));
  await thing('libup1'); await advance(() => SH.lib.lvl === 2 && !SH.story.busy, 20000);
  check('Up the second ladder, under the dome', await ev(() => SH.lib.lvl === 2));
  await paintAt(4); await advance(() => SH.lib.GLASS[4].melted && !SH.story.busy, 15000);
  check('The glass under the dome melts', await ev(() => SH.lib.GLASS[4].melted));
  await snap('dome');
  const thane = () => ev(() => { const th = SH.actors.npcs.find(n => n.id === 'thane'), p = SH.actors.player; SH.lib.setLvl(2); p.pos.set(th.pos.x, SH.lib.LVY[2], th.pos.z - 1.2); p.yaw = 0; SH.story.interact(); });
  await thane(); await advance(() => !SH.story.busy && SH.flags.libAsked, 20000);
  check('Thane wants his three star-books back first', await ev(() => SH.flags.libAsked && !SH.flags.libDone && /star-marked books/.test(document.getElementById('goal').textContent)));
  for (let i = 0; i < 3; i++) { await ev(i => { const t = SH.story.things.find(q => q.id === 'libstar' + i), p = SH.actors.player; SH.lib.setLvl(t.lvl); p.pos.set(t.x, SH.lib.LVY[t.lvl], t.z); }, i); await page.waitForTimeout(200);
    const lab = await ev(() => (SH.story.nearest() || {}).label); await ev(() => SH.story.interact()); await advance(() => !SH.story.busy, 15000); if (i === 0) check('One on each gallery: TAKE the star-marked book', /star-marked/.test(lab || ''), { lab }); }
  check('All three found', await ev(() => SH.story.libStars.every(Boolean) && /back to Thane/.test(document.getElementById('goal').textContent)));
  await thane();
  await page.waitForTimeout(2500); await snap('globe');
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /THE LIBRARY/.test(document.querySelector('#page h3').textContent), 60000);
  await snap('end');
  check('The globe of the Dusk sky; Thane: what her paint is; the Library is done', end && await ev(() => (SH.save.get().sparks || {})['lib:globe'] === 1));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
