// Save and resume, the safety net: every part in CHAPTERS reaches a point where she can move; a reload partway
// through the Ash Yard continues by the last thing she finished; a save naming a part that does not exist still
// starts the game; and the feedback report from the menu says where she is and how the game runs.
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
  const fresh = async (save) => { await page.goto(URL); await ev(s => { localStorage.clear(); if (s) localStorage.setItem('starhaven3d.save', JSON.stringify(s)); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); }, save); await page.goto(URL); await page.waitForTimeout(1800); await ev(() => { SH.test.fast = true; }); };
  const playable = () => SH.story.ready && !SH.story.busy && (SH.actors.player.control || (SH.tether && SH.tether.on)) && !document.getElementById('fade').classList.contains('on') && !document.body.classList.contains('titling');   // (in the Tether she stands still, holding the wall)

  // every part from the chapter list
  for (const [i, name] of [[0, 'Prologue'], [1, 'The Dawnhold'], [2, 'The Umbra'], [3, 'The Climb'], [4, 'Chapter 1'], [5, 'The Ash Yard'], [6, 'Chapter 2 · The Ring'], [7, 'Chapter 2 · The Library'], [8, 'Chapter 2 · The Tether'], [9, 'Chapter 2 · The Rooftops'], [10, 'Chapter 2 · The North Wall'], [11, 'Chapter 2 · The Evening']]) {
    await fresh(); await page.click('#chapters-btn'); await page.waitForTimeout(200); await page.click(`#chapters button:nth-child(${i + 1})`);
    const ok = await advance(playable, 120000);
    check(name + ' from CHAPTERS reaches a point where she can move', ok, ok ? null : await ev(() => ({ step: SH.story.step, busy: SH.story.busy, ctl: SH.actors.player.control })));
  }
  // the Dawnhold again, by someone who has been: what she painted for Rowan last time must not have been painted already (he would have nothing left to ask, and the story would stop)
  await fresh({ last: 'jumpDawn', reached: { begin: 1, jumpDawn: 1 }, choices: { painted: 'wood', nessaEat: 1 } }); await page.click('#continue'); await advance(playable, 60000);
  check('The Dawnhold played again: Rowan still asks her to paint, and what she said before is kept', await ev(() => !SH.flags.painted && SH.flags.nessaEat === 1));
  // partway through the Ash Yard: the first bridge painted, the first yard quiet
  await fresh({ last: 'jumpAsh', reached: { begin: 1, jumpAsh: 1 }, ash: { pits: [true, false], zones: ['a'] } });
  check('CONTINUE is offered for a save in the Ash Yard', await ev(() => !document.getElementById('continue').hidden));
  await page.click('#continue'); const ok = await advance(playable, 60000);
  const st = await ev(() => ({ z: SH.actors.player.pos.z, painted: SH.ash.PITS[0].painted, paint: !!SH.flags.canPaint, goal: document.getElementById('goal').textContent, zoneA: SH.ash.ZONES[0].done }));
  check('It continues past the painted bridge, with paint, the first yard still quiet', ok && st.painted && st.paint && st.zoneA && st.z > 9 && st.z < 12 && /clear the yard/.test(st.goal), st);
  // the checkpoint from the menu
  await ev(() => { const p = SH.actors.player; p.pos.z = 20; }); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  check('In the Ash Yard the menu offers Back to the last checkpoint', await ev(() => !!document.querySelector('[data-act="checkpoint"]')));
  await page.click('[data-act="checkpoint"]'); await advance(playable, 30000);
  check('...and it puts her back there', await ev(() => Math.abs(SH.actors.player.pos.z - SH.ash.checkpoint) < 1.5), await ev(() => [SH.actors.player.pos.z, SH.ash.checkpoint]));
  // the feedback report
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.click('[data-act="feedback"]'); await page.waitForTimeout(200);
  await page.fill('#fb-note', 'test note'); await page.waitForTimeout(100);
  const rep = await ev(() => document.getElementById('fb-report').textContent);
  check('The feedback report says the build, where she is, frame rate and the note', /build: \d{4}-/.test(rep) && /Ash Yard/.test(rep) && /fps: /.test(rep) && /note: test note/.test(rep), rep.split('\n').slice(0, 3));
  await page.keyboard.press('Escape');
  // a save that names something that is not there
  await fresh({ last: 'jumpNowhere', reached: { begin: 1 } });
  await page.click('#continue'); const safe = await advance(playable, 60000);
  check('A broken save still starts the game, not a black screen', safe, await ev(() => ({ step: SH.story.step, fade: document.getElementById('fade').classList.contains('on') })));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
