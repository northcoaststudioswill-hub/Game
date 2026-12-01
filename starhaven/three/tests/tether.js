// Chapter 2, the Tether, spoken: the roof at night; Caelum's voice in her head; a round of slow sparks blocked with
// the shield; one let through on purpose (his thought shows); a fast round; the ending page.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(150); await page.screenshot({ path: `${out}/tether-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  // play a round: shield each spark as it reaches the ring, except the ones we choose to let through
  // a steady hand inside the page: each frame, raise the wall when a spark is in the ring (skipping the first n)
  const play = async (letThrough) => { await ev(n => { let skip = n; const seen = new Set(); const T = SH.tether, orig = T.tick; T.tick = function (dt) { for (const s of T.sparks) if (!s.done && s.d < 1.6 && s.d > 1.0 && !seen.has(s)) { seen.add(s); if (skip === 'mixed') { if (!s.his) SH.input.press('paint'); } else if (skip > 0) skip--; else SH.input.press('paint'); } return orig(dt); }; T.orig = orig; }, letThrough || 0);
    await page.waitForTimeout(1500); await snap('spark'); const t0 = Date.now(); while (Date.now() - t0 < 90000 && await ev(() => SH.tether.on)) await page.waitForTimeout(100);
    await ev(() => { SH.tether.tick = SH.tether.orig; }); };

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpTether'); });
  await advance(() => SH.tether.on, 60000);
  check('The roof at night; his voice in her head; the first round begins', await ev(() => SH.story.step === 'tether' && SH.tether.on && Math.abs(SH.actors.player.pos.y - SH.tether.Y) < 0.3));
  await play(1);
  const r1 = await ev(() => ({ b: SH.tether.blocked, m: SH.tether.missed }));
  check('Sparks raised against are blocked; one let through lands as his thought', r1.b >= 3 && r1.m >= 1, r1);
  await advance(() => SH.tether.on && SH.story.tRound === 2, 30000);
  check('The second round: he pushes', await ev(() => SH.story.tRound === 2 && SH.tether.speed > 3));
  await play(0);
  const r2 = await ev(() => ({ b: SH.tether.blocked, m: SH.tether.missed }));
  check('Held the wall in the fast round', r2.b >= 6, r2);
  await advance(() => SH.tether.on && SH.story.tRound === 3, 40000);
  check('The third round: his gold among the glass\'s whispers, in his voice', await ev(() => SH.story.tRound === 3 && SH.tether.mixed));
  await play('mixed');
  const r3 = await ev(() => ({ heard: SH.tether.heard, shut: SH.tether.shut, blocked: SH.tether.blocked, whisper: SH.tether.whisperIn }));
  check('She lets every real thought through and shuts every whisper out', r3.heard >= 3 && r3.shut === 0 && r3.whisper === 0 && r3.blocked >= 5, r3);
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /THE TETHER/.test(document.querySelector('#page h3').textContent), 60000);
  await snap('end');
  check('She pushes back; the Tether is done', end);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
