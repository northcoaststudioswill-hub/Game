// The side cases and Teddy Ashgrove, played through by talking, on a fresh Friday from CHAPTERS (the ferry landing):
// every person stands somewhere Dez can reach, each step opens the next, the choices change what is said, and calling
// Teddy goes on his tab.   node tests/cases.js [shotsDir] [index.html]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, idx = 'file://' + path.resolve(process.argv[3] || path.join(__dirname, '../index.html'));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const RUNS = [
    { name: 'horn', ch: 1, steps: [['cs_viv', [0]], ['cs_lou', [1]], ['cs_piece', []], ['cs_sal', [0]], ['cs_sal', [1]], ['cs_benny', []], ['cs_viv', [1]]], done: 'cs_horn_done' },
    { name: 'horn+teddy', ch: 1, teddy: 'sal', steps: [['teddy', [1]], ['cs_viv', [1]], ['cs_lou', [0]], ['cs_piece', []], ['cs_sal', [2]], ['cs_benny', []], ['cs_viv', [0]]], done: 'cs_horn_done' },
    { name: 'choir', ch: 5, go: ['market', 'arch'], steps: [['cs_hettie', [1]], ['cs_amos', []], ['cs_ribbon', []], ['cs_earl', [1]], ['cs_amos', [0]], ['cs_amos', [1]], ['cs_june', [1]], ['cs_hettie', [1]]], done: 'cs_choir_done' },
    { name: 'choir+teddy', ch: 5, go: ['canal', 'cross'], teddy: 'amos', steps: [['teddy', [0]], ['@market', []], ['cs_hettie', [0]], ['cs_amos', []], ['cs_ribbon', []], ['cs_earl', [0]], ['cs_amos', [2]], ['cs_june', [0]], ['cs_hettie', [0]]], done: 'cs_choir_done' }
    ,{ name: 'son', ch: 8, go: ['canal', 'cross'], steps: [['cs_gloria', [1]], ['cs_slip', []], ['cs_dutch', [1]], ['cs_dutch', [0]], ['cs_nico', [1]], ['cs_gloria', [0]]], done: 'cs_son_done' },
    { name: 'son+teddy', ch: 8, go: ['canal', 'cross'], teddy: 'dutch', steps: [['teddy', [0]], ['cs_gloria', [0]], ['cs_slip', []], ['cs_dutch', [2]], ['cs_nico', [0]], ['cs_gloria', [1]]], done: 'cs_son_done' },
    { name: 'env', ch: 11, go: ['block', 'ferry'], steps: [['teddy', [1]], ['cs_lou', [1]], ['cs_viv', [0]], ['cs_envelope', []], ['teddy2', [1]], ['cs_lou', [0]]], done: 'cs_env_done' },
    // v0.53: Friday's second case, Wednesday's and Thursday's
    { name: 'photo', ch: 1, steps: [['cs_iggy', [0]], ['cs_plate', []], ['cs_salplate', [1]], ['cs_salplate', [0]], ['cs_iggy', [1]]], done: 'cs_photo_done' },
    { name: 'photo+teddy', ch: 1, teddy: 'sal', steps: [['teddy', [1]], ['cs_iggy', [1]], ['cs_plate', []], ['cs_salplate', [2]], ['cs_iggy', [0]]], done: 'cs_photo_done' },
    { name: 'partner', ch: 14, steps: [['cs_frank', [1]], ['cs_mickey', [1]], ['cs_mickey', [0]], ['cs_partlog', []], ['cs_frank', [0]]], done: 'cs_part_done' },
    { name: 'partner+teddy', ch: 14, teddy: 'mickey', steps: [['teddy', [0]], ['cs_frank', [0]], ['cs_mickey', [2]], ['cs_partlog', []], ['cs_frank', [1]]], done: 'cs_part_done' },
    { name: 'lease', ch: 15, steps: [['cs_agnes', [0, 1, 2]], ['cs_rentbook', []], ['cs_pocket', [1]], ['cs_pocket', [0]], ['cs_agnes', [0]]], done: 'cs_lease_done' },
    { name: 'lease+teddy', ch: 15, teddy: 'pocket', steps: [['cs_agnes', [2]], ['cs_rentbook', []], ['cs_pocket', [2]], ['cs_agnes', [1]]], done: 'cs_lease_done' },
    // v0.58: the weekend's, Monday's and Tuesday's second cases
    { name: 'box', ch: 7, steps: [['cs_ilse', [1]], ['cs_ticket', []], ['@market', []], ['cs_lev', [1]], ['cs_lev', [0]], ['@canal', []], ['cs_ilse', [0]]], done: 'cs_box_done' },
    { name: 'box+teddy', ch: 7, teddy: 'lev', steps: [['teddy', [0]], ['cs_ilse', [0]], ['cs_ticket', []], ['@market', []], ['cs_lev', [2]], ['@canal', []], ['cs_ilse', [1]]], done: 'cs_box_done' },
    { name: 'lamp', ch: 8, steps: [['cs_pim', [0]], ['cs_lamplook', []], ['cs_dutchlamp', [1]], ['cs_dutchlamp', [0]], ['cs_pim', [0]]], done: 'cs_lamp_done' },
    { name: 'song', ch: 11, flags: { t_otis: 1 }, steps: [['cs_roz', [0]], ['cs_sheet', []], ['cs_sammy', [0]], ['cs_roz', [1]]], done: 'cs_song_done' }
  ];
  for (const R of RUNS.filter(r => !ONLY || ONLY.indexOf(r.name) >= 0)) { const teddy = !!R.teddy;
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(idx); await page.waitForTimeout(700); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1300);
    await page.evaluate(async R => {
      const U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
      SC.allChapters = true; U.menuFns.o(); ST(0.1); U.menuFns['c' + R.ch](); ST(0.1); U.menuFns.ember(); for (let w = 0; w < 150 && !SC.chapterReady; w++) { ST(0.1); await new Promise(r => setTimeout(r, 60)); } ST(1);
      let k = 0; while (k++ < 200 && (U.blocking() || SC.cine.active() || !SC.player.control)) { if (SC.cine.active()) SC.cine.skip(); else if (U.blocking()) U.tap(); ST(0.25); }
      window.T = {
        ST, go(id) { const it = SC.world.interacts.find(i => i.id === id && i.on !== false && (!i.when || i.when())); if (!it) return 'no ' + id;
          // walk up: put Dez a metre off, facing it, and check nothing solid is in the way of standing there
          const pl = SC.player, a = Math.atan2(pl.pos.x - it.x, pl.pos.z - it.z) || 0; pl.pos.set(it.x + Math.sin(a) * 1.3, it.y || 0, it.z + Math.cos(a) * 1.3); pl.yaw = a + Math.PI; SC.cam.snapBehind(pl.yaw); ST(0.4);
          const stuck = SC.world.inSolid(pl.pos.x, pl.pos.y + 0.9, pl.pos.z, 0.25); it.act(); return stuck ? 'in a wall at ' + id : ''; },
        area(a, at) { return new Promise(res => { SC.story.go(a, at, () => res()); let n = 0; const tk = () => { ST(0.25); if (n++ < 60 && SC.world.areaId !== a) setTimeout(tk, 10); else { ST(1); res(); } }; tk(); }); },
        talk(picks) { const out = []; let n = 0; picks = picks.slice();
          while (U.dlg && n++ < 80) { const d = U.dlg, l = d.lines[d.i]; out.push((l.who || '') + ': ' + String(l.text).slice(0, 60));
            if (d.choosing) { const k = picks.shift() || 0; out.push('  > ' + l.choices[k].label.slice(0, 60)); U.pick(k); } else { U.tap(); U.tap(); } ST(0.05); }
          ST(0.3); return out; }
      };
      if (R.go) await T.area(R.go[0], R.go[1]);
      if (R.flags) Object.assign(SC.story.flags(), R.flags);
      let j = 0; while (j++ < 120 && (U.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else U.tap(); ST(0.25); }
    }, R);
    const step = async (id, picks) => page.evaluate(([id, picks]) => { const e = T.go(id); return { e, said: T.talk(picks) }; }, [id, picks]);
    const flags = async () => page.evaluate(() => Object.keys(SC.story.flags()).filter(k => /^(cs_|td_)/.test(k)).join(' ') + ' scrip=' + SC.player.scrip);
    for (const [id, picks] of R.steps) {
      if (id[0] === '@') { await page.evaluate(a => T.area(a, 'arch'), id.slice(1)); continue; }
      const r = await step(id, picks);
      check(!r.e, R.name + ' ' + id + (r.e ? ' (' + r.e + ')' : '') + ': ' + r.said.length + ' lines' + (process.env.SAY ? '\n    ' + r.said.join('\n    ') : ''));
      if (dir) { await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(dir, 'case-' + R.name + '-' + id + '.jpg'), quality: 70 }); await page.evaluate(() => { SC.manual = true; }); }
      // let Teddy's call play out (the scene opens after the talk closes)
      await page.evaluate(() => { T.talk([]); });
    }
    const f = await flags();
    check(f.indexOf(R.done) >= 0, R.name + ': the case closes: ' + f);
    if (teddy) check(/td_tab/.test(f) && f.indexOf('td_on_' + R.teddy) >= 0, R.name + ': Teddy\'s tab, and ' + R.teddy + ' remembers him');
    else if (R.name !== 'env') check(!/td_tab/.test(f), R.name + ': no Teddy, no tab');
    check(!errs.length, R.name + ': no page errors ' + errs.join(' | '));
    await page.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
