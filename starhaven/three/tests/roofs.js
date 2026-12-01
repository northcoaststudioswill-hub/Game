// Chapter 2, the rooftops: Vesper goes on ahead roof to roof as she catches him up; a fall puts her back on the last
// roof she stood on; on the last roof, his report; four glasslings; one cut down shatters and, left alone, stands up
// again; cut down and a ward painted over the shards, they are gone; all four gone, the ending page.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(200); await page.screenshot({ path: `${out}/roofs-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f, a).catch(() => false)) return true; await page.waitForTimeout(80); } return false; };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  const onRoof = i => ev(i => { const R = SH.roofs, r = R.ROOFS[i], p = SH.actors.player; p.pos.set(R.OX + r[0], r[4] + 0.05, r[1]); p.vy = 0; p.air = false; SH.cam.snapBehind(); }, i);

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpRoofs'); });
  await advance(() => SH.roofs.active && !SH.story.busy, 60000);
  check('The rooftops by night, Vesper ahead, JUMP and DASH on the buttons', await ev(() => SH.story.step === 'roofs' && SH.actors.player.climb && !!SH.actors.npcs.find(n => n.id === 'vesper' && !n.hidden)));
  await snap('start');
  // catch him up and he goes on
  await page.waitForTimeout(800);
  const v0 = await ev(() => SH.roofs.vI); await ev(() => { const v = SH.actors.npcs.find(n => n.id === 'vesper'), p = SH.actors.player; p.pos.set(v.pos.x - 1.5, v.pos.y + 0.05, v.pos.z - 1); });
  const caught = await until(v0 => SH.roofs.vI > v0, 12000, v0);
  check('Caught up, he slips across to the next roof as a shadow', caught, caught ? null : await ev(() => { const v = SH.actors.npcs.find(n => n.id === 'vesper'), p = SH.actors.player; return { vI: SH.roofs.vI, air: p.air, py: p.pos.y, d: Math.hypot(p.pos.x - v.pos.x, p.pos.z - v.pos.z), busy: SH.story.busy, act: SH.roofs.active, fight: SH.roofs.fight, wait: SH.roofs.wait, dlg: document.getElementById('dialog').classList.contains('show'), state: p.state, climb: p.climb }; }));
  // a fall
  await onRoof(1); await page.waitForTimeout(500); await ev(() => { const p = SH.actors.player; p.pos.set(SH.roofs.OX + 6, 3, 12.5); p.air = true; p.vy = -5; });
  const back = await advance(() => !SH.story.busy && SH.actors.player.pos.y > 6 && !SH.roofs.falling, 20000);
  check('A fall puts her back on the last roof she stood on', back, await ev(() => [SH.actors.player.pos.y, SH.roofs.lastRoof && SH.roofs.lastRoof[4]]));
  // roof to roof behind him, to the last
  for (let i = 2; i <= 6; i++) { await onRoof(i - 1); await page.waitForTimeout(250); await ev(() => { const v = SH.actors.npcs.find(n => n.id === 'vesper'), p = SH.actors.player; p.pos.set(v.pos.x - 1.2, v.pos.y + 0.05, v.pos.z - 0.8); }); await until(i => SH.roofs.vI >= i && !SH.roofs.hop, 5000, i); }
  await onRoof(6);
  await advance(() => SH.roofs.fight && !SH.story.busy, 40000);
  await until(() => SH.roofs.foes.length === 4, 6000);
  check('On the last roof, his report; then four glasslings come over the edge', await ev(() => SH.roofs.fight && SH.roofs.foes.length === 4));
  await page.waitForTimeout(1200); await snap('glasslings');
  // one cut down, left alone: it stands up again
  const w0 = await ev(() => { const w = SH.roofs.foes[0]; SH.actors.hurtWolf(w, 9, 0, 1, {}); return w.state; });
  check('Cut down, it shatters into shards', w0 === 'shattered');
  await snap('shards');
  check('...and left alone the shards crawl back and it stands up', await until(() => SH.roofs.foes[0].state !== 'shattered' && !SH.roofs.foes[0].dead, 9000));
  // cut down and lit: gone, all four
  await advance(() => !SH.story.busy && !document.getElementById('dialog').classList.contains('show'), 20000);   // (Vesper says something the first time one stands up)
  for (let i = 0; i < 4; i++) {
    await ev(i => { const w = SH.roofs.foes[i], p = SH.actors.player; if (w.dead) return; if (w.state === 'climb') { w.state = 'stalk'; } SH.actors.hurtWolf(w, 9, 0, 1, {}); p.pos.set(w.pos.x, p.pos.y, w.pos.z - 2.1); p.yaw = 0; p.state = 'free'; p.ink = 3; p.inv = 3; SH.input.press('paint'); }, i);
    await until(i => SH.roofs.foes[i].dead, 4000, i); if (!(await ev(() => SH.roofs.foes.every(w => w.dead)))) await advance(() => !SH.story.busy, 8000); }
  check('Shattered, and a ward painted over the shards: gone for good', await ev(() => SH.roofs.foes.every(w => w.dead)), await ev(() => SH.roofs.foes.map(w => w.state)));
  // one more takes his report and runs: after it, roof to roof
  const ran = await advance(() => !!SH.roofs.chase && !SH.story.busy && SH.actors.player.control, 40000);
  check('A fifth takes Vesper\'s report and runs, roof to roof', ran && await ev(() => SH.actors.player.climb && /report/.test(document.getElementById('goal').textContent)));
  for (let i = 7; i <= 10; i++) { await onRoof(i - 1); await until(i => SH.roofs.chase.i >= i && !SH.roofs.chase.hop, 6000, i); if (i === 8) await snap('chase'); }
  await onRoof(10); await page.waitForTimeout(300); await advance(() => SH.roofs.chaseFight && !SH.story.busy, 20000);
  check('Cornered on the last roof, it turns and fights', await ev(() => SH.roofs.chaseFight && SH.roofs.foes.length === 1));
  for (let k = 0; k < 4 && !(await ev(() => SH.roofs.foes[0].dead)); k++) { await ev(() => { const w = SH.roofs.foes[0], p = SH.actors.player; if (w.dead) return; SH.actors.hurtWolf(w, 9, 0, 1, {}); p.pos.set(w.pos.x, p.pos.y, w.pos.z - 2.1); p.yaw = 0; p.state = 'free'; p.ink = 3; p.inv = 3; SH.input.press('paint'); }); await until(() => SH.roofs.foes[0].dead, 4000); }
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /THE ROOFTOPS/.test(document.querySelector('#page h3').textContent), 60000);
  check('The report back, scorched at one corner; a spark', await ev(() => (SH.save.get().sparks || {})['roofs:chase'] === 1));
  await snap('end');
  check('All four gone: Vesper\'s last word, the rooftops done', end, end ? null : await ev(() => ({ won: SH.flags.roofsWon, ended: SH.flags.roofsEnded, busy: SH.story.busy, step: SH.story.step, err: SH.errors.slice(-2), foes: SH.roofs.foes.map(w => w.state) })));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
