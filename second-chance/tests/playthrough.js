// Plays the whole slice with a bot, on a fixed clock, and checks the camera rules the whole way:
// the camera never comes closer than arm's length (no first person), and the character stays in frame.
//   node tests/playthrough.js [ember|shade|tether] [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const pathId = process.argv[2] || 'ember', shots = process.argv[3] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await page.goto('file://' + path.resolve(__dirname, '../index.html'));
  await page.waitForTimeout(1200);
  await page.evaluate(([skill, diff]) => {
    localStorage.clear(); SC.manual = true; if (diff) SC.settings.diff = diff;
    const DT = 1 / 30, pl = SC.player, cam = SC.cam, U = SC.ui, I = SC.input, B = window.BOT = { log: [], minD: 99, total: 0, off: 0, front: 0, frames: 0, hpLow: 100, skill };
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    function check() {
      if (cam.mode !== 'follow' || !pl.control || pl.state === 'scripted' || SC.state !== 'play' || !pl.model.group.visible || cam.blend > 0) return;
      const k = SC.gfx.camera; k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert();
      const d = k.position.distanceTo(a.set(pl.pos.x, pl.visY + 1, pl.pos.z)); if (d < B.minD) { B.minD = d; B.minAt = [pl.pos.x.toFixed(1), pl.pos.y.toFixed(1), pl.pos.z.toFixed(1)].join(','); }
      b.set(pl.pos.x, pl.visY + 1.85 + pl.lift, pl.pos.z).project(k); c.set(pl.pos.x, pl.visY + pl.lift, pl.pos.z).project(k);
      B.total++; if (Math.abs(b.x) > 1 || Math.abs(b.y) > 1 || b.z > 1 || Math.abs(c.x) > 1 || Math.abs(c.y) > 1 || c.z > 1) { B.off++; B.offAt = [pl.pos.x.toFixed(1), pl.pos.y.toFixed(1), pl.pos.z.toFixed(1), pl.state].join(','); }
      B.hpLow = Math.min(B.hpLow, pl.hp);
    }
    B.step = n => { for (let i = 0; i < (n || 1); i++) { SC.tick(DT); B.frames++; check(); } };
    B.wait = s => B.step(Math.round(s / DT));
    B.taps = () => { let n = 0; while (U.blocking() && !U.menuOpen && n++ < 300) { if (U.dlg && U.dlg.choosing) { U.pick(B.choice || 0); B.step(2); continue; } U.tap(); B.step(9); } };
    const stick = (wx, wz) => { const cy = cam.yaw; I.script = { x: -wx * Math.cos(cy) + wz * Math.sin(cy), y: wx * Math.sin(cy) + wz * Math.cos(cy) }; };
    B.fight = function (maxS) {
      let n = 0; const max = (maxS || 240) / DT;
      while (SC.story.enc && n++ < max) {
        if (pl.state === 'dead') { B.log.push('DIED in ' + SC.story.enc.id); return false; }
        if (U.blocking()) { if (U.menuOpen) { B.log.push('menu open in fight'); return false; } B.taps(); continue; }
        if (!pl.control) { I.script = null; B.step(1); continue; }
        const dz = SC.enemies.find(e => e.state === 'dazed');
        if (dz) { const d = Math.hypot(dz.pos.x - pl.pos.x, dz.pos.z - pl.pos.z); if (d < 2.4) { I.script = null; I.press('interact'); B.step(2); } else { stick((dz.pos.x - pl.pos.x) / d, (dz.pos.z - pl.pos.z) / d); B.step(1); } continue; }
        const E = SC.enemies.filter(e => e.hittable());
        if (!E.length) { I.script = null; B.step(1); continue; }
        E.sort((p, q) => Math.hypot(p.pos.x - pl.pos.x, p.pos.z - pl.pos.z) - Math.hypot(q.pos.x - pl.pos.x, q.pos.z - pl.pos.z));
        const e = E[0]; let tx = e.pos.x, tz = e.pos.z;
        // the pier has one way on and one way through: go by the corners rather than into the railings
        if (SC.story.enc.id === 'pier') { if (pl.pos.x < 52.4 && tx > 52) { tx = 52.8; tz = 12; } else if (pl.pos.x < 61.3 && tx > 61 && (tz < 10.6 || tz > 13.4)) { tx = 61.8; tz = 12; } }
        const dx = tx - pl.pos.x, dzz = tz - pl.pos.z, d = Math.hypot(dx, dzz) || 1, de = Math.hypot(e.pos.x - pl.pos.x, e.pos.z - pl.pos.z);
        const th = SC.enemies.find(t => ((t.state === 'strike' && t.st < 0.1) || (t.state === 'windup' && t.st > t.K.wind - 0.1) || (t.state === 'leap' && t.lp.step === 1 && t.lp.t > 0.72)) && Math.hypot(t.pos.x - pl.pos.x, t.pos.z - pl.pos.z) < 5.5);
        if (th && pl.dodgeCd <= 0 && B.skill !== 0) { const tx = th.pos.x - pl.pos.x, tz = th.pos.z - pl.pos.z, td = Math.hypot(tx, tz) || 1; stick(-tz / td, tx / td); I.press('dodge'); }
        else if (pl.path && pl.meter >= 34 && d < 6 && n % 30 === 0) I.press('power');
        else if (de < 2.1 + e.r) { I.script = null; if (n % 4 === 0) I.press('attack'); }
        else stick(dx / d, dzz / d);
        B.step(1);
      }
      I.script = null; if (SC.story.enc) B.log.push('FIGHT TIMEOUT ' + SC.story.enc.id + ' enemies ' + SC.enemies.map(e => e.kind + ':' + e.state + ':' + Math.round(e.hp) + '@' + e.pos.x.toFixed(1) + ',' + e.pos.y.toFixed(1) + ',' + e.pos.z.toFixed(1)).join(' ') + ' player@' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1) + ' ' + pl.state + ' st=' + pl.st.toFixed(2) + ' time=' + JSON.stringify(SC.time) + ' freeze=' + U.freeze + ' cfreeze=' + (SC.combat.freeze ? SC.combat.freeze.kind : null) + ' ctl=' + pl.control + ' vel=' + pl.vel.x.toFixed(2) + ',' + pl.vel.z.toFixed(2) + ' script=' + JSON.stringify(I.script) + ' camyaw=' + cam.yaw.toFixed(2) + ' mode=' + cam.mode);
      return !SC.story.enc;
    };
    B.go = function (x, z, o) {
      o = o || {}; const tol = o.tol || 0.45; let n = 0;
      while (n++ < (o.max || 700)) {
        if (pl.state === 'dead') { B.log.push('DEAD on the way to ' + x + ',' + z); return false; }
        if (SC.story.enc) { if (!B.fight()) return false; continue; }
        if (U.blocking()) { if (U.menuOpen) break; B.taps(); continue; }
        const dx = x - pl.pos.x, dz = z - pl.pos.z, d = Math.hypot(dx, dz); if (d < tol) break; if (o.until && o.until()) break;
        if (pl.control) stick(dx / d, dz / d); else I.script = null; B.step(1);
      }
      I.script = null; const ok = Math.hypot(x - pl.pos.x, z - pl.pos.z) < tol + 0.4 || (o.until && o.until());
      if (!ok) B.log.push('GOTO FAIL ' + x + ',' + z + ' stopped at ' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1) + ' state ' + pl.state);
      return ok;
    };
    B.use = function (flag) {
      I.press('interact'); B.step(3); let n = 0;
      while (n++ < 3000) { if (U.menuOpen) break; if (U.dlg && U.dlg.choosing) { U.pick(B.choice || 0); B.step(2); continue; } if (U.blocking()) { U.tap(); B.step(8); continue; } if (pl.control && !SC.echo.on && pl.state !== 'climb' && pl.state !== 'interact') break; B.step(1); }
      B.step(3);
      if (flag && !SC.flags[flag]) B.log.push('USE did not set ' + flag + ' at ' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1));
    };
    B.climb = function (x, z, wantY) { B.go(x, z, { tol: 0.35 }); B.use(); if (Math.abs(pl.pos.y - wantY) > 0.3) B.log.push('CLIMB ended at y ' + pl.pos.y.toFixed(2) + ' not ' + wantY + ' near ' + x + ',' + z); };
    B.path = pts => pts.forEach(p => B.go(p[0], p[1]));
    B.cross = function (buys, ask) { I.press('interact'); B.step(3); if (!U.menuOpen) { B.log.push('crossing did not open at ' + pl.pos.x.toFixed(1) + ',' + pl.pos.z.toFixed(1)); return; }
      (buys || []).forEach(id => { if (U.menuFns['b_' + id]) U.menuFns['b_' + id](); });
      if (ask && U.menuFns.a) { const c = B.choice; B.choice = 0; U.menuFns.a(); B.step(2); B.taps(); B.choice = c; B.asked = ['who', 'josie', 'why', 'trust'].filter(k => SC.flags['tq_' + k]).join(','); }
      if (U.menuOpen) U.menuFns.x(); B.step(3); };
    const page0 = U.page; B.pages = 0; U.page = function (d, done) { B.pages++; return page0(d, done); };
    B.board = function (pairs) { SC.story.openBoard(); const out = [];
      pairs.forEach(p => { U.menuFns['c_' + p[0]](); U.menuFns['c_' + p[1]](); out.push(document.querySelector('.board .note').textContent); });
      const strings = document.querySelectorAll('.board .str line').length; U.menuFns.x(); B.step(2); return { out, strings }; };
    /* the runner: chase him on the ground, use the power when close; if he gets up a ladder, let him go */
    B.chase = function () {
      let n = 0;
      while (SC.story.runner && n++ < 60 * 40) {
        const r = SC.story.runner;
        if (U.blocking()) { B.taps(); continue; }
        if (!pl.control || r.state === 'caught' || r.state === 'spawn') { I.script = null; B.step(1); continue; }
        const dx = r.pos.x - pl.pos.x, dz = r.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1;
        if (Math.abs(r.pos.y - pl.pos.y) > 1.5 || r.state === 'rclimb') { I.script = null; B.step(1); continue; }
        stick(dx / d, dz / d);
        if (d < 8 && pl.meter >= pl.cost() && n % 15 === 0) I.press('power'); else if (d < 2.6) I.press('attack');
        B.step(1);
      }
      I.script = null; B.wait(1.5); B.taps(); B.wait(0.5);
      return SC.flags.clue_runner ? 'caught' : 'escaped';
    };
    B.iou = () => SC.story.IOUS.filter((q, j) => SC.flags['iou_' + j]).length;
    B.mark = m => B.log.push('ok ' + m + ' t=' + (B.frames * DT).toFixed(0) + 's hp=' + Math.round(pl.hp) + ' chance=' + pl.chance);
  }, [process.env.SKILL === '0' ? 0 : 1, process.env.DIFF || '']);
  const ev = (f, a) => page.evaluate(f, a);
  if (process.env.WH) {
    const res = await ev(([n, id]) => {
      const out = [];
      for (let i = 0; i < n; i++) {
        localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'yard', flags: { intro: 1, path: id, e_alley: 1, e_street: 1, key: 1, gate: 1, e_yard: 1, breaker: 1, co_fight: 1, tip_power: 1 }, path: id, rank: 1, echoes: 0, time: 0 }));
        SC.ui.closeMenu(); SC.story.load(); BOT.step(10); SC.debug.flags(['breaker']); SC.debug.warp(10, 0, -6.5); BOT.log.length = 0; SC.player.meter = 100; SC.player.hp = 1e4;
        BOT.go(1, -6.5, { until: () => !!SC.story.enc || !!SC.flags.e_wh }); BOT.step(60); BOT.fight(); const at = SC.player.pos.x.toFixed(1) + ',' + SC.player.pos.z.toFixed(1);
        { const p = SC.player.pos; if (p.z < -12.2) BOT.path([[-12.3, Math.min(p.z, -16.1)], [-12.3, -9]]); else if (p.z > 0 && p.x > -8.6) BOT.path([[-9.4, Math.max(p.z, 2.3)], [-9.4, -2]]); }
        const ok = BOT.go(-15, -2) && BOT.go(-18.9, 0.4);
        out.push((ok && SC.flags.e_wh ? 'ok' : 'STUCK from ' + at + ' ' + BOT.log.join(' | ').slice(0, 300)));
      }
      return out;
    }, [+process.env.WH, pathId]);
    console.log(res.join('\n')); await browser.close(); return;
  }
  if (process.env.PIER) {
    const res = await ev(([n, id]) => {
      const out = [];
      for (let i = 0; i < n; i++) {
        localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: id, e_alley: 1, e_street: 1, key: 1, co_fight: 1, tip_power: 1 }, path: id, rank: 1, echoes: 0, time: 0 }));
        SC.ui.closeMenu(); SC.story.load(); BOT.step(10); SC.debug.warp(50, 0, 12); BOT.log.length = 0; SC.player.meter = 100;
        BOT.go(53, 12); BOT.go(58.5, 12, { until: () => !!SC.story.enc }); BOT.step(40); const ok = BOT.fight(120);
        out.push((ok ? 'ok ' : 'STUCK ') + BOT.log.join(' | ').slice(0, 500));
        if (!ok) { const p = SC.player.pos; out.push('SOLIDS ' + SC.world.solids.filter(q => q.on && q.x0 < p.x + 1.2 && q.x1 > p.x - 1.2 && q.z0 < p.z + 1.2 && q.z1 > p.z - 1.2).map(q => [q.x0, q.z0, q.x1, q.z1, q.y0, q.y1].map(v => +(+v).toFixed(2)).join(',') + (q.tag ? ' ' + q.tag : '')).join(' ; '));
          out.push('GROUND ' + SC.world.ground(p.x, p.z, p.y) + ' ahead ' + SC.world.ground(p.x + 0.5, p.z, p.y) + ' y=' + p.y + ' onGround=' + SC.player.onGround); break; }
      }
      return out;
    }, [+process.env.PIER, pathId]);
    console.log(res.join('\n')); await browser.close(); return;
  }
  const snap = async n => { if (shots) { await page.evaluate(() => { SC.gfx.render(); }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, n + '.png') }); } };

  await ev(() => { SC.ui.menuFns.n(); SC.ui.menuFns.g(); BOT.step(2); }); await snap('p01-intro-page-1');
  await ev(() => { SC.ui.tap(); BOT.step(10); SC.ui.tap(); BOT.step(10); }); await snap('p02-intro-page');
  await ev(() => { SC.ui.tap(); BOT.step(10); SC.ui.tap(); BOT.step(50); }); await snap('p03-wake');
  await ev(() => { BOT.wait(3); }); await snap('p04-dialogue');
  await ev(() => { BOT.taps(); BOT.wait(1.2); BOT.mark('intro'); }); await snap('p05-control');
  await ev(() => { BOT.go(1.5, 39.4); SC.input.press('interact'); BOT.step(3); let n = 0; while (!SC.echo.on && n++ < 400) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } BOT.wait(2.3); }); await snap('p05b-echo-alley');
  await ev(() => { let n = 0; while (n++ < 3000 && (SC.ui.blocking() || SC.echo.on || !SC.player.control)) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } if (!SC.flags.clue_casings) BOT.log.push('CASINGS not set');
    BOT.go(0, 34.3); SC.input.press('interact'); BOT.step(3); }); await snap('p06-paths');
  await ev(id => { SC.ui.menuFns[id](); BOT.wait(1.2); }, pathId); await snap('p07-bargain');
  await ev(() => { BOT.wait(2.2); BOT.mark('path'); BOT.step(40); }); await snap('p08-first-fight');
  await ev(() => { BOT.fight(); BOT.mark('alley'); BOT.choice = 0; BOT.go(-1.6, 27.0); BOT.use('clue_otis');
    BOT.path([[-1.5, 26], [-5.5, 26], [-10, 26.5], [-13.4, 23.6], [-13.4, 21.9]]); BOT.use('mq_josie');
    BOT.path([[-13.4, 23.6], [-16.3, 25.6]]); BOT.use('clue_photowall'); BOT.path([[-17, 28.7], [-20, 28.7], [-22.4, 27.6], [-23.2, 30.7]]); BOT.use('safe');
    BOT.path([[-19, 28.7], [-8, 26], [-2.5, 26], [0.3, 26], [0.3, 36]]); BOT.mark('lethe iou=' + BOT.iou() + ' scrip=' + SC.player.scrip); BOT.climb(-2.7, 37.8, 11); }); await snap('p09-roof-west');
  await ev(() => { BOT.go(-14, 38.0); BOT.use('ruth_met'); BOT.path([[-25, 30], [-40, 21.5]]); BOT.path([[-20, 44], [-6, 44], [-3.6, 44]]); }); await snap('p10-plank');
  await ev(() => { BOT.path([[5, 44], [20, 44.5], [36, 44.5], [40, 47], [20, 24], [6, 20.8]]); BOT.use(); if (SC.player.pos.y > 0.3) BOT.log.push('EAST LADDER did not bring us down');
    BOT.mark('rooftop detour iou=' + BOT.iou() + ' scrip=' + SC.player.scrip); BOT.go(0, 19); BOT.go(0, 14, { until: () => !!SC.story.enc }); BOT.step(45); }); await snap('p11-street');
  await ev(() => { BOT.fight(); BOT.mark('street'); BOT.mark('chase ' + BOT.chase() + ' key=' + !!SC.flags.key); BOT.go(0.5, 13);
    BOT.path([[20, 11], [38, 12], [45, 12], [51, 14.5], [53, 12]]); BOT.go(58.5, 12, { until: () => !!SC.story.enc }); BOT.step(40); BOT.fight(); BOT.mark('pier');
    BOT.path([[63, 12], [64.2, 9.6]]); BOT.use('clue_manifest'); BOT.path([[64.2, 15.8], [63, 12], [53, 12], [51, 14.5], [45, 12]]); BOT.path([[20, 11], [33, 11], [39.2, 17.2]]); BOT.go(9.2, 13.4); BOT.use('clue_bike'); BOT.go(18, 7.4); BOT.use('gate'); BOT.wait(1.6); }); await snap('p12-gate');
  await ev(() => { BOT.go(18, 2.9); BOT.cross(['hp', 'dmg', 'well']); BOT.mark('yard crossing up=' + JSON.stringify(SC.up) + ' scrip=' + SC.player.scrip); BOT.go(18, -3, { until: () => !!SC.story.enc }); BOT.step(50); }); await snap('p13-yard');
  await ev(() => { BOT.fight(); BOT.mark('yard'); BOT.path([[26, -12], [28, -20.6]]); BOT.climb(28, -21.2, 7.6); BOT.path([[27, -36], [27, -38.5]]); BOT.use('clue_hideout');
    BOT.path([[24, -30], [23.9, -27.5]]); BOT.use('radio_heard'); BOT.path([[29, -31], [29.0, -33]]); BOT.use('echo_josie'); BOT.go(30.8, -24.2); BOT.go(28, -23.7); BOT.use();
    if (SC.player.pos.y > 0.3) BOT.log.push('LOFT LADDER did not bring us down'); BOT.mark('josie room iou=' + BOT.iou());
    BOT.path([[27, -16], [22.6, -6], [22.6, 1.3], [25.2, 0.8]]); BOT.climb(25.2, 0.7, 5.2); BOT.path([[27.4, -1.6], [29.2, -1.6], [25.2, -1.6]]); BOT.use(); if (SC.player.pos.y > 0.3) BOT.log.push('YARD LADDER did not bring us down');
    if (!SC.flags.locket) BOT.log.push('NO LOCKET'); BOT.go(21, -15.9); BOT.use('clue_masks'); BOT.go(26, -9); BOT.go(30.9, -8); BOT.use('breaker'); BOT.wait(3); }); await snap('p14-shutter');
  await ev(() => { BOT.path([[18, 3], [18, 8], [6, 12], [0, 17], [0, 33]]); BOT.climb(-2.7, 37.8, 11); BOT.go(-14, 38.0); BOT.use('ruth_done'); BOT.wait(1.2); }); await snap('p15-ruth');
  await ev(() => { BOT.go(-5.3, 37.8); BOT.use(); BOT.path([[0, 30], [0, 17], [18, 8], [18, 3], [10, -6.5]]); BOT.go(1, -6.5, { until: () => !!SC.story.enc || !!SC.flags.e_wh }); BOT.step(60); }); await snap('p16-warehouse');
  // the fight can end behind any of the three storage racks: leave by the gap between them rather than walk into one
  await ev(() => { BOT.fight(); BOT.mark('warehouse'); { const p = SC.player.pos; if (p.z < -12.2) BOT.path([[-12.3, Math.min(p.z, -16.1)], [-12.3, -9]]); else if (p.z > 0 && p.x > -8.6) BOT.path([[-9.4, Math.max(p.z, 2.3)], [-9.4, -2]]); } BOT.go(-15, -2); BOT.go(-18.9, 0.4); BOT.use('clue_photo'); BOT.go(-12, -4); BOT.go(-12.6, 3.7); BOT.go(-23.5, 3.7); BOT.go(-30.6, 3.4); }); await snap('p17-mezzanine');
  await ev(() => { BOT.go(-26.6, -8.7); SC.input.press('interact'); BOT.step(3); let n = 0; while (!SC.echo.on && n++ < 400) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } BOT.wait(2.5); }); await snap('p18-echo-office');
  await ev(() => { let n = 0; while (n++ < 3000 && (SC.ui.blocking() || SC.echo.on || !SC.player.control)) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } if (!SC.flags.ledger) BOT.log.push('LEDGER not set');
    BOT.go(-27.6, -10.9); BOT.use('clue_docket'); BOT.choice = 2;
    BOT.go(-24, -18.2); BOT.go(-17, -18.2); BOT.go(-13.6, -18.2, { tol: 0.6 }); BOT.use('hatch'); BOT.wait(1.6); BOT.go(-10.5, -18.2); BOT.go(-6, -13.2); BOT.cross(['dmg', 'due', 'word', 'hp'], true); BOT.mark('tally asked ' + BOT.asked); BOT.mark('roof crossing up=' + JSON.stringify(SC.up)); }); await snap('p19-roof');
  await ev(() => { BOT.go(-26, -17); BOT.go(-26, -21); BOT.go(-26, -25, { until: () => !!SC.story.enc }); BOT.step(50); }); await snap('p20-roof-fight');
  await ev(() => { BOT.fight(); BOT.mark('rooftop fight'); BOT.go(-27.3, -26.7); BOT.use('clue_loft');
    BOT.mark('nell ' + SC.flags.nell_mood);
    BOT.boardRes = BOT.board([['casings', 'ledger'], ['bike', 'masks'], ['loft', 'ledger'], ['otis', 'photo'], ['ruth', 'masks'], ['docket', 'otis'], ['warning', 'ledger'], ['runner', 'photo'], ['tally', 'photo'], ['red', 'runner'], ['photowall', 'photo'], ['manifest', 'loft'], ['hideout', 'runner'], ['casings', 'bike']]); BOT.mark('board scrip=' + SC.player.scrip); BOT.path([[-27.5, -30], [-31, -38], [-31, -45.1], [-31, -38], [-24, -32.5], [-12, -32.8], [-6, -34.2]]); }); await snap('p21-bridge');
  await ev(() => { BOT.go(1.5, -34.2, { until: () => !SC.player.control }); BOT.wait(1.2); }); await snap('p22-boss-intro');
  await ev(() => { BOT.taps(); BOT.wait(1.5); let n = 0; while (SC.story.enc && n++ < 250) BOT.step(1); }); await snap('p23-boss');
  await ev(() => { BOT.fight(400); BOT.mark('boss'); BOT.wait(2.5); BOT.taps(); BOT.wait(1.5); });
  // story pages only take a tap every quarter second of real time, so page through them from out here
  for (let i = 0; i < 40; i++) {
    const busy = await ev(() => SC.ui.blocking() && !SC.ui.menuOpen);
    if (!busy) { if (await ev(() => SC.ui.menuOpen)) break; await ev(() => BOT.wait(0.5)); continue; }
    if (i === 3) await snap('p24-cliffhanger');
    await ev(() => { SC.ui.tap(); BOT.step(6); }); await page.waitForTimeout(280);
  }
  let res = await ev(() => {
    BOT.wait(1);
    return { board: BOT.boardRes, deds: Object.keys(SC.flags).filter(k => k.startsWith('ded_')).length, pages: BOT.pages, calls: Object.keys(SC.flags).filter(k => k.startsWith('call_')).join(' '), iou: BOT.iou(), scrip: SC.player.scrip, up: SC.up, ruth: !!SC.flags.ruth_done, log: BOT.log, minD: +BOT.minD.toFixed(2), minAt: BOT.minAt, offscreenFrames: BOT.off, offAt: BOT.offAt, followFrames: BOT.total, hpLow: Math.round(BOT.hpLow), flags: Object.keys(SC.flags).join(' '), ended: !!SC.story.done, menu: SC.ui.menuOpen, clock: Math.round(BOT.frames / 30), stats: SC.player.stats, rank: SC.player.rank };
  });
  await snap('p25-end');
  // PLAY AGAIN must put the level back without reloading the page
  res.again = await ev(() => { if (!SC.ui.menuFns || !SC.ui.menuFns.a) return { page: false, note: 'no end menu' }; SC.ui.menuFns.a(); BOT.step(5); const W = SC.world;
    return { page: !!SC.ui.pg, flags: Object.keys(SC.flags).length, doorsShut: Object.keys(W.doors).every(k => W.doors[k].sol.on), cratesWhole: W.crates.every(c => c.alive), enemies: SC.enemies.length, path: SC.player.path }; });
  console.log(JSON.stringify(res, null, 1));
  console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
  const pass = res.ended && res.deds >= 12 && res.pages >= 2 && res.again.page && res.again.doorsShut && res.again.cratesWhole && !res.again.path && !errs.length && res.minD >= 1.2 && res.offscreenFrames / Math.max(1, res.followFrames) < 0.01 && !res.log.some(l => !l.startsWith('ok'));
  console.log(pass ? 'PASS' : 'FAIL');
  await browser.close(); process.exit(pass ? 0 : 1);
})();
