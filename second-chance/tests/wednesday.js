// Wednesday, PAGE NINE, end to end: Tuesday's end card goes ON TO WEDNESDAY; the Hall of Justice (Abernethy, the old
// office and its key, the records cage, the plea deal and the docket, the grey men who come for the file, Teddy at
// the door); Mrs. Calder and page nine; Josie on the lift bridge; Tally; the end card. Checks the objective and the
// big case at each step, that every area loads without an error, and that a reload mid-night comes back to the place.
//   node tests/wednesday.js [shotsDir] [index.html]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, idx = 'file://' + path.resolve(process.argv[3] || path.join(__dirname, '../index.html'));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const shot = async n => { if (!dir) return; await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(400); await page.screenshot({ path: path.join(dir, 'wed-' + n + '.jpg'), quality: 72 }); await page.evaluate(() => { SC.manual = true; }); };
  // a save at the end of Tuesday, Otis kept, Teddy met, the big case's leads so far
  const flags = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, front: 1, knocked: 1, word: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1,
    v_canal: 1, v_market: 1, v_chapel: 1, sunday: 1, josie_note: 1, josie_done: 1, hask_ok: 1, key: 1, hask_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, tip_grey: 1,
    midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, ch_m7: 1, ch_m12: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved',
    td_met: 1, bc_card: 1, bc_ticket: 1, bc_tally: 1, bc_glass: 1, bc_abernethy: 1, bc_dinner: 1 };
  await page.goto(idx); await page.waitForTimeout(800);
  await page.evaluate(f => { localStorage.clear(); localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path: 'ember' }, path: 'ember', rank: 1, echoes: 12, time: 1800, scrip: 60, up: {} }));
    localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'block', at: 'ferry' }, flags: f, path: 'ember', rank: 2, echoes: 12, time: 6000, scrip: 150, up: { hp: 2, dmg: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, flags);
  await page.goto(idx, { timeout: 120000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    window.T = { ST, picks: [],
      flush(n) { let k = 0; while (k++ < (n || 300) && (U.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(T.picks.length ? T.picks.shift() : 0); else U.tap(); ST(0.2); } },
      go(id) { const it = SC.world.interacts.find(i => i.id === id && (!i.when || i.when())); if (!it) return 'no ' + id + ' in ' + SC.world.areaId;
        const pl = SC.player; pl.pos.set(it.x, it.y || 0, it.z); pl.vel.set(0, 0, 0); SC.cam.snapBehind(pl.yaw); ST(0.3); it.act(); return ''; },
      st: () => { const F = SC.flags; return { area: SC.world.areaId, night: SC.story.night(), obj: (document.getElementById('obj') || {}).textContent || '', control: SC.player.control, enc: SC.story.enc ? SC.story.enc.id : null,
        w: Object.keys(F).filter(k => /^w_/.test(k)).join(','), bc: Object.keys(F).filter(k => /^bc_/.test(k)).length, goal: SC.story.goal ? [+SC.story.goal.x.toFixed(1), +SC.story.goal.y.toFixed(1), +SC.story.goal.z.toFixed(1)] : null }; } };
    U.menuFns.c(); ST(2); T.flush(); ST(0.5);
  });
  const st = () => page.evaluate(() => T.st());
  let s = await st(); check(s.night === 'tue' && s.area === 'block', 'CONTINUE: Tuesday, Ferry Street: ' + JSON.stringify(s));
  // Tuesday's end card offers Wednesday
  const card = await page.evaluate(() => { SC.ui.openMenu('', {}); SC.ui.closeMenu(); return typeof SC.story.startWednesday; });
  check(card === 'function', 'S.startWednesday exists');
  await page.evaluate(() => { SC.story.startWednesday(); T.ST(0.5); }); await shot('01-open');
  await page.evaluate(() => { T.flush(); T.ST(1.5); }); s = await st();
  check(s.night === 'wed' && s.area === 'court' && s.control && /NIGHT DESK/i.test(s.obj), 'Wednesday opens in the Hall of Justice: ' + JSON.stringify(s)); await shot('02-lobby');
  const step = async (id, want, picks) => { const r = await page.evaluate(([id, picks]) => { T.picks = picks || []; const e = T.go(id); T.flush(); T.ST(1.2); T.flush(); return e; }, [id, picks]); const s = await st();
    check(!r && (!want || want.test(s.obj)), id + ' -> ' + s.obj + (r ? ' (' + r + ')' : '') + ' w=' + s.w); return s; };
  await step('wgate', /NIGHT DESK/i);   // locked before the key: a line, nothing changes
  await step('waber', /OLD OFFICE/i, [1]);
  s = await st(); check(s.goal && (s.goal[1] > 4 || Math.abs(s.goal[0] - 9.4) < 0.1 && Math.abs(s.goal[2] + 1) < 0.1), 'the marker leads to the stair, and up it to the office: ' + JSON.stringify(s.goal));
  // walk up the stair for real: the ramp and the gallery hold him
  const climb = await page.evaluate(() => { const pl = SC.player; pl.pos.set(9.4, 0, -0.5); pl.yaw = Math.PI; pl.vel.set(0, 0, 0); T.ST(0.3); const I = SC.input; let top = 0;
    for (let k = 0; k < 150; k++) { I.virt && (I.virt.y = 1); pl.vel.x = 0; pl.vel.z = -4.2; T.ST(1 / 30); top = Math.max(top, pl.pos.y); if (pl.pos.z < -11.6) break; } return { y: +pl.pos.y.toFixed(2), z: +pl.pos.z.toFixed(2), top: +top.toFixed(2) }; });
  check(climb.top > 3.8, 'the stair climbs to the gallery: ' + JSON.stringify(climb));
  await shot('03-office');
  await step('woffice', /RECORDS ROOM/i);
  await step('wpell', /RECORDS ROOM/i);
  // the judge's chambers open: walk in through the door, and the desk, the decanter and the drawer
  const ch = await page.evaluate(() => { const D = SC.world.chambersDoor; T.ST(1.5); const pl = SC.player; pl.pos.set(0.8, 4.2, -18.2); pl.vel.set(0, 0, 0); T.ST(0.2);
    let z0 = pl.pos.z; for (let k = 0; k < 60; k++) { pl.vel.x = 0; pl.vel.z = -3; T.ST(1 / 30); } const inside = pl.pos.z < -20.4, zin = +pl.pos.z.toFixed(2);
    const got = []; ['wch_photo', 'wch_port', 'wch_drawer'].forEach(id => { const e = T.go(id); T.flush(); T.ST(0.4); if (!e && SC.flags[id]) got.push(id); });
    return { open: D.open, sol: D.sol.on, inside, z: zin, got, photo: !!SC.flags.bc_photo }; });
  check(ch.open && !ch.sol && ch.inside && ch.got.length === 3 && ch.photo, 'the judge\'s chambers: in through the door, three things to find: ' + JSON.stringify(ch));
  await shot('03b-chambers');
  s = await st(); check(s.w.indexOf('w_pell') >= 0, 'the judge\'s door, on the gallery');
  await step('wgate', /CASE FILE/i);
  const gate = await page.evaluate(() => ({ open: SC.world.courtGate.open, sol: SC.world.courtGate.sol.on })); check(gate.open && !gate.sol, 'the cage door opens: ' + JSON.stringify(gate));
  await page.evaluate(() => { T.ST(1.5); }); await shot('04-records');
  await step('wfile', /CASE FILE/i);
  await step('wdocket', /CAME FOR THE FILE/i);
  // back out into the lobby: they're waiting
  await page.evaluate(() => { const pl = SC.player; pl.pos.set(-3, 0, -4); T.ST(1.5); }); s = await st();
  check(s.enc === 'court', 'the grey men come for the file: ' + JSON.stringify(s)); await shot('05-fight');
  for (let w = 0; w < 2; w++) await page.evaluate(() => { T.ST(1.5); SC.enemies.slice().forEach(e => { e.hp = 0; e.state = 'dead'; }); T.ST(3); SC.enemies.slice().forEach(e => { if (e.state === 'dead') e.remove(); }); T.ST(1.5); });
  await page.evaluate(() => { T.ST(2); T.flush(); }); s = await st(); check(!s.enc && /ABERNETHY/i.test(s.obj) && s.w.indexOf('w_fight') >= 0, 'the fight is won: ' + JSON.stringify(s));
  // a reload here comes back to the courthouse with the fight done
  await page.evaluate(() => { SC.story.load(); T.ST(1.5); T.flush(); }); s = await st(); check(s.area === 'court' && /ABERNETHY/i.test(s.obj), 'reload after the fight: ' + JSON.stringify(s));
  await step('waber', null, [0, 0]);
  await page.evaluate(() => { T.ST(2); T.flush(); T.ST(1); }); s = await st();
  check(s.area === 'hill' && /PAGE NINE/i.test(s.obj) && s.w.indexOf('w_out') >= 0, 'Teddy drives him to the foot of the Rise: ' + JSON.stringify(s)); await shot('06-rise');
  const tab = await page.evaluate(() => SC.flags.td_tab || 0); check(tab >= 1, 'the ride went on Teddy\'s tab: ' + tab);
  // up the Rise and in: the marker points the way, then the house
  await page.evaluate(() => { SC.story.go('house', 'hall'); T.ST(2); }); s = await st(); check(s.area === 'house' && s.goal && (s.goal[1] > 3 || Math.hypot(s.goal[0], s.goal[2] + 1.2) < 0.3), 'the house; the marker on the study (or the foot of its stair): ' + JSON.stringify(s));
  await step('wcalder', /LIFT BRIDGE/i, [1]); await shot('07-calder');
  s = await st(); check(s.w.indexOf('w_terms') >= 0, 'page nine: the terms');
  await page.evaluate(() => { SC.story.go('canal', 'rise'); T.ST(2); }); s = await st(); check(s.area === 'canal' && s.goal, 'Canal Street, the marker on the bridge: ' + JSON.stringify(s));
  const jo = await page.evaluate(() => { const p = SC.story.people.find(q => q.kind === 'josie'); return p ? { on: p.on, x: p.x, z: p.z } : null; }); check(jo && jo.on, 'Josie on the lift bridge: ' + JSON.stringify(jo));
  await step('wnell', null);
  await page.evaluate(() => { T.picks = [0]; T.go('wjosie'); T.ST(0.6); }); await shot('08-josie');
  await page.evaluate(() => { T.flush(400); T.ST(3); T.flush(400); T.ST(1); });
  const end = await page.evaluate(() => ({ menu: !!SC.ui.menuOpen, text: (document.querySelector('.card h2') || {}).textContent || '', josie: !!SC.flags.w_josie, hand: !!SC.flags.bc_hand, terms: !!SC.flags.bc_terms, plea: !!SC.flags.bc_plea, docket: !!SC.flags.bc_docket }));
  check(end.menu && /END OF WEDNESDAY/.test(end.text) && end.josie && end.hand && end.terms && end.plea && end.docket, 'the end card, and the case: ' + JSON.stringify(end)); await shot('09-end');
  const page9 = await page.evaluate(() => { const c = SC.bigCase(); return { found: c.found.length, know: c.know.map(d => d.title) }; });
  check(page9.know.some(t => /POISON/.test(t)) && page9.know.some(t => /CLERK/.test(t)) && page9.know.some(t => /STOOD BEHIND/.test(t)), 'the case adds up: ' + JSON.stringify(page9));
  await page.evaluate(() => { SC.ui.menuFns.k(); T.ST(1); }); s = await st(); check(s.control && /TO BE CONTINUED|done/i.test(s.obj), 'KEEP WALKING: ' + JSON.stringify(s));
  // the notebook and the map on Wednesday
  const nb = await page.evaluate(() => { SC.story.openBoard('jobs'); T.ST(0.2); const j = Array.from(document.querySelectorAll('.nb .job h4')).map(h => h.textContent).join(' | '); SC.ui.closeMenu(); SC.story.openMap(() => {}); T.ST(0.2); const m = !!document.getElementById('amapCv'); SC.ui.closeMenu(); return { j, m }; });
  check(/PAGE NINE/i.test(nb.j) && nb.m, 'notebook and map: ' + JSON.stringify(nb));
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' / ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
