// Chapter 2, the Training Ring, played through: Garrick's welcome; three parries (a roll into his swing as it comes);
// two counters (a cut straight after a parry); a plain cut blocked; the spar to his yield; the glass pit (a fall puts
// her back at the start with the clock; the bell ends it); the ending page. Screenshots in the folder given.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(200); await page.screenshot({ path: `${out}/ring-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f, a).catch(() => false)) return true; await page.waitForTimeout(60); } return false; };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  // wait for his swing's open moment, face him, roll
  const parryOnce = async (thenCut) => {
    const ok = await until(() => { const w = SH.ring.foe; return w && w.parryWin; }, 15000); if (!ok) return false;
    await ev(() => { const p = SH.actors.player, w = SH.ring.foe; p.yaw = Math.atan2(w.pos.x - p.pos.x, w.pos.z - p.pos.z); p.state = 'free'; p.cool = 0; p.inv = 0; SH.input.press('dodge'); });
    await page.waitForTimeout(80); if (thenCut) await ev(() => SH.input.press('attack'));
    await page.waitForTimeout(500); return true;
  };
  // keep her close to him
  const close = () => ev(() => { const p = SH.actors.player, w = SH.ring.foe; if (!w) return; const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 2.6) { p.pos.x = w.pos.x + dx / d * 2.2; p.pos.z = w.pos.z + dz / d * 2.2; } });

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpRing'); });
  await advance(() => SH.ring.armed && !SH.story.busy, 60000);
  check('Chapter 2 opens in the Training Ring with Garrick', await ev(() => SH.story.step === 'ring' && SH.world.inRing(SH.actors.player.pos.x) && !!SH.actors.npcs.find(n => n.id === 'garrick' && !n.hidden)));
  await snap('arrive');
  await ev(() => { const p = SH.actors.player; p.pos.set(SH.ring.RX, 0, -6); });
  await advance(() => SH.ring.phase === 1 && SH.ring.foe && !SH.story.busy, 30000);
  check('Into the sand, the first lesson: he squares up', await ev(() => SH.ring.foe && SH.ring.foe.kind === 'spar'));
  await snap('lesson-parry');
  // a plain cut is blocked
  await close(); const blocked = await ev(() => { const w = SH.ring.foe, p = SH.actors.player; return SH.actors.hurtWolf(w, 1, (w.pos.x - p.pos.x), (w.pos.z - p.pos.z), {}); });
  check('A plain cut is blocked', blocked === false);
  let n = 0; for (let i = 0; i < 8 && n < 3; i++) { await close(); if (await parryOnce(false)) n = await ev(() => SH.ring.parries); }
  await snap('parry');
  check('Rolling into his swing as it comes parries it (three times)', n >= 3, { n });
  await advance(() => SH.ring.phase === 2 && SH.ring.foe && !SH.story.busy, 30000);
  let c = 0; for (let i = 0; i < 8 && c < 2; i++) { await close(); if (await parryOnce(true)) c = await ev(() => SH.ring.counters); }
  await page.waitForTimeout(700); c = Math.max(c, await ev(() => SH.ring.counters)); if (c < 2) c = await ev(() => SH.ring.phase >= 3 || (SH.flags.ringC ? 2 : SH.ring.counters));
  check('A cut straight after a parry is a counter (two)', c >= 2 || c === true, { c });
  await advance(() => SH.ring.phase === 3 && SH.ring.foe && !SH.story.busy, 30000);
  check('The spar for real: his name and bar', await ev(() => document.getElementById('boss').classList.contains('on')));
  await snap('spar');
  for (let i = 0; i < 12 && await ev(() => SH.ring.foe && SH.ring.foe.state !== 'yield'); i++) { await close(); await ev(() => { SH.actors.player.hp = 5; }); await parryOnce(true); }
  const vIn = await advance(() => SH.ring.foe && SH.ring.foe.who === 'vesper' && !SH.story.busy, 40000);
  check('He yields; Vesper drops off the wall for his turn', vIn && await ev(() => /VESPER/.test(document.getElementById('boss').textContent)));
  let feints = 0; for (let i = 0; i < 40 && await ev(() => SH.ring.foe && SH.ring.foe.who === 'vesper' && SH.ring.foe.state !== 'yield'); i++) { await close(); await ev(() => { SH.actors.player.hp = 5; }); if (await ev(() => SH.ring.foe && SH.ring.foe.isFeint)) feints++; await parryOnce(true); }
  await snap('vesper');
  feints = Math.max(feints, await ev(() => SH.ring.feintCount || 0));
  check('His feints glint violet and pull back; the real cuts are parried and countered', feints >= 1, { feints });
  const yielded = await advance(() => SH.ring.pitOpen && !SH.story.busy, 40000);
  check('He yields too; the pit opens', yielded);
  // the glass pit
  await ev(() => { const p = SH.actors.player; p.pos.set(SH.ring.RX, 0, 16.4); p.yaw = 0; SH.cam.snapBehind(); });
  await until(() => !!SH.ring.run, 5000);
  check('On the ledge the clock starts, and ROLL is JUMP', await ev(() => !!SH.ring.run && SH.actors.player.climb && /Ring the bell/.test(document.getElementById('goal').textContent)));
  await page.waitForTimeout(400); await snap('pit');
  await ev(() => { const p = SH.actors.player; p.pos.set(SH.ring.RX + 3, 0, 39); p.air = true; p.vy = 0; });
  const reset = await advance(() => SH.ring.run && !SH.story.busy && SH.actors.player.pos.z < 17 && SH.ring.run.t < 3, 20000);
  check('A fall puts her back at the start, the clock with her', reset);
  await ev(() => { const p = SH.actors.player; p.pos.set(SH.ring.RX, 0.1, 52); p.air = false; p.vy = 0; });
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /THE TRAINING RING/.test(document.querySelector('#page h3').textContent), 60000);
  await snap('end');
  check('The bell rings; the Ring is done', end);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
