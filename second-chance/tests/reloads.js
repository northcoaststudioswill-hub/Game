// A game shut in the middle of a scene: every scene that moves the story on, quit partway through its conversation and
// CONTINUE'd from the title, plays again from its start, and finishing it gives what it should (the lead the trial
// needs, the flag the night needs). A scene that saved its own "done" flag first used to come back as done, without
// its lead: then Thursday's trial had nothing to present against the statement it disproves.
//   node tests/reloads.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  // [name, chapter whose save it starts from, where, flags to add, the interact, taps before the game is shut, what finishing it sets]
  const CASES = [
    ['Monday: Nell at dusk', 10, { area: 'canal', at: 'cross' }, { monday: 1 }, 'mnell', 3, 'm_nell'],
    ['Monday: the door at the top', 12, { area: 'hill', at: 'landB' }, { m_door: 0, m_inside: 0 }, 'door', 3, 'm_door'],
    ['Tuesday: Otis', 13, { area: 'block', at: 'ferry' }, { tuesday: 1 }, 'otisT', 2, 't_otis'],
    ['Tuesday: the flood board', 13, { area: 'block', at: 'ferry' }, { tuesday: 1, t_otis: 1, c_ghost: 1 }, 'flood', 1, 't_name'],
    ['Tuesday: putting it to Otis', 13, { area: 'block', at: 'ferry' }, { tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1 }, 'otisT', 3, 't_confess'],
    ['Wednesday: Mr. Abernethy', 14, { area: 'court', at: 'door' }, { wednesday: 1 }, 'waber', 2, 'w_aber'],
    ['Wednesday: the old office', 14, { area: 'court', at: 'door' }, { wednesday: 1, w_aber: 1 }, 'woffice', 2, 'w_office'],
    ['Wednesday: the judge\'s door', 14, { area: 'court', at: 'door' }, { wednesday: 1, w_aber: 1 }, 'wpell', 2, 'w_chambers'],
    ['Wednesday: the plea deal', 14, { area: 'court', at: 'records' }, { wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1 }, 'wfile', 2, 'bc_plea'],
    ['Wednesday: the docket', 14, { area: 'court', at: 'records' }, { wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, bc_plea: 1 }, 'wdocket', 2, 'bc_docket'],
    ['Wednesday: page nine', 15, { area: 'house', at: 'hall' }, {}, 'wcalder', 4, 'bc_terms'],
    ['Wednesday: Josie on the bridge', 16, { area: 'canal', at: 'bridge' }, {}, 'wjosie', 4, 'bc_hand'],
    ['Thursday: Nell\'s log', 17, { area: 'canal', at: 'start' }, { thursday: 1 }, 'unell', 2, 'bc_log'],
    ['Thursday: Josie\'s copy', 17, { area: 'canal', at: 'start' }, { thursday: 1, u_nell: 1, bc_log: 1 }, 'ujosie', 2, 'bc_copy'],
    ['Friday, one week: outside the Lethe', 20, { area: 'block', at: 'ferry' }, { f_lethe: 0 }, 'flethe', 3, 'f_lethe']];
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  const helpers = () => { const U = SC.ui; SC.manual = true; SC.settings.recaps = false; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    window.T = { ST,
      flush(n) { let k = 0; while (k++ < (n || 300) && (U.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else if (U.menuOpen) break; else if (U.dlg && U.dlg.choosing) U.pick(0); else U.tap(); ST(0.2); } },
      live: id => SC.world.interacts.find(i => i.id === id && (!i.when || i.when())),
      go(id) { const it = T.live(id); if (!it) return false; const pl = SC.player; pl.pos.set(it.x, it.y || 0, it.z); pl.vel.set(0, 0, 0); SC.cam.snapBehind(pl.yaw); ST(0.3); it.act(); return true; } };
    U.menuFns.c(); ST(2); T.flush(); ST(1); T.flush(); };
  for (const [name, n, cp, add, id, taps, want] of CASES) {
    await page.goto(idx); await page.waitForTimeout(400);
    await page.evaluate(([n, cp, add]) => { localStorage.clear(); const c = SC.CHAPTERS.find(q => q.n === n), f = Object.assign({}, c.flags, add);
      Object.keys(add).forEach(k => { if (!add[k]) delete f[k]; });
      localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path: 'ember' }, path: 'ember', rank: 1, echoes: 12, time: 1800, scrip: 60, up: {} }));
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: f, path: 'ember', rank: 2, echoes: 12, time: 6000, scrip: 150, up: { hp: 2, dmg: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, [n, cp, add]);
    await page.goto(idx); await page.waitForTimeout(900);
    // into the scene, a few lines, and the game is shut: what was saved is all there is
    await page.evaluate(helpers);
    const a = await page.evaluate(([id, taps]) => { const U = SC.ui;
      if (!T.go(id)) return { err: 'no ' + id + ' in ' + SC.world.areaId };
      for (let k = 0; k < taps; k++) { T.ST(0.4); if (SC.cine.active()) T.ST(2); else if (U.dlg && U.dlg.choosing) U.pick(0); else U.tap(); }
      T.ST(0.3); return { mid: U.blocking() || SC.cine.active() || !!SC.story.scene }; }, [id, taps]).catch(e => ({ err: e.message }));
    if (a.err) { check(false, name + ': ' + a.err); continue; }
    await page.goto(idx); await page.waitForTimeout(900);
    await page.evaluate(helpers);
    const b = await page.evaluate(([id, want]) => { const F = SC.story.flags();
      const obj = (document.getElementById('obj') || {}).textContent || '', again = !!T.live(id), had = !!F[want];
      // play on: the same scene from its start, to its end
      if (again) { T.go(id); T.flush(); T.ST(1.5); T.flush(); T.ST(1); T.flush(); }
      return { obj, again, had, got: !!SC.story.flags()[want], area: SC.world.areaId }; }, [id, want]);
    check(a.mid && b.obj.length > 3 && b.again && !b.had && b.got, name + ': shut mid-scene, CONTINUE plays it again and it gives ' + want + ' ' + JSON.stringify(b));
  }
  // a save from v1.0.3 or before, shut in one of those scenes: the scene came back as done and its lead never came.
  // CONTINUE gives the lead, so the trial can still be won
  const p2 = (n, cp, add, drop) => page.evaluate(([n, cp, add, drop]) => { localStorage.clear(); const f = Object.assign({}, SC.CHAPTERS.find(q => q.n === n).flags, add); drop.forEach(k => delete f[k]);
    localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path: 'ember' }, path: 'ember', rank: 1, echoes: 12, time: 1800, scrip: 60, up: {} }));
    localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: f, path: 'ember', rank: 2, echoes: 12, time: 6000, scrip: 150, up: { hp: 2, dmg: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, [n, cp, add, drop]);
  for (const [name, n, cp, add, drop, want] of [
    ['the bridge', 16, { area: 'canal', at: 'bridge' }, { w_josie: 1 }, ['bc_hand'], ['bc_hand']],
    ['the records room', 14, { area: 'court', at: 'records' }, { wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, w_docket: 1, w_pell: 1 }, ['bc_plea', 'bc_docket', 'w_chambers'], ['bc_plea', 'bc_docket', 'w_chambers']],
    ['Thursday at the stall', 17, { area: 'canal', at: 'start' }, { thursday: 1, u_nell: 1, u_josie: 1 }, ['bc_log', 'bc_copy'], ['bc_log', 'bc_copy']]]) {
    await page.goto(idx); await page.waitForTimeout(400); await p2(n, cp, add, drop);
    await page.goto(idx); await page.waitForTimeout(900); await page.evaluate(helpers);
    const r = await page.evaluate(want => { const F = SC.story.flags(); return { has: want.filter(k => F[k]), obj: (document.getElementById('obj') || {}).textContent || '' }; }, want);
    check(r.has.length === want.length && r.obj.length > 3, 'an old save shut mid-scene at ' + name + ' gets ' + want.join(', ') + ' back ' + JSON.stringify(r));
  }
  // money: a matchbook picked up, and the game shut straight after, keeps its five scrip
  await page.goto(idx); await page.waitForTimeout(400); await p2(10, { area: 'canal', at: 'cross' }, { monday: 1 }, []);
  await page.goto(idx); await page.waitForTimeout(900); await page.evaluate(helpers);
  const m0 = await page.evaluate(() => { const pl = SC.player, s0 = pl.scrip; pl.pos.set(-12.6, 0, 8.2); pl.vel.set(0, 0, 0); T.ST(1); return { s0, got: !!SC.story.flags().mb_stall, s1: pl.scrip }; });
  await page.goto(idx); await page.waitForTimeout(900); await page.evaluate(helpers);
  const m1 = await page.evaluate(() => ({ got: !!SC.story.flags().mb_stall, scrip: SC.player.scrip }));
  check(m0.got && m1.got && m1.scrip === m0.s1 && m0.s1 === m0.s0 + 5, 'a matchbook and the game shut at once: the flag and its scrip both kept ' + JSON.stringify([m0, m1]));
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
