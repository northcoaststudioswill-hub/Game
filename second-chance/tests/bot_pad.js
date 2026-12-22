// A bot plays the start of the game on a simulated Xbox controller for up to 15 minutes of game time, the way a
// player holding one would: the left stick toward wherever the objective points, A to talk, read and climb, X to
// punch, B to dodge when somebody winds up, VIEW for the case board, the d-pad and A through every reply and menu.
// Nothing is called directly and nothing is teleported. It reports every step it reached, when, and anywhere it got
// stuck.   node tests/bot_pad.js [shotsDir] [minutes]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, mins = +process.argv[3] || 15;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  if (process.env.BOTTRACE) await page.addInitScript(() => { window.BOTTRACE = 1; });
  await page.addInitScript(() => {
    const pad = window.PAD = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), hold: {}, vibrationActuator: { playEffect: () => Promise.resolve('complete') } };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
  });
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  await page.goto(idx); await page.waitForTimeout(600); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1400);
  const log = [];
  // CH=n starts from that chapter of CHAPTERS instead of NEW GAME (every night can be played this way)
  if (process.env.CH) { await page.evaluate(n => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, +process.env.CH); for (let k = 0; k < 60 && !(await page.evaluate(() => SC.chapterReady)); k++) await page.waitForTimeout(250); await page.waitForTimeout(600); }
  const report = await page.evaluate(async ([mins, CH]) => {
    const U = SC.ui, pl = SC.player, W = SC.world, pad = window.PAD;
    const BTN = { A: 0, B: 1, X: 2, Y: 3, RB: 5, VIEW: 8, MENU: 9, up: 12, down: 13, left: 14, right: 15 };
    // the game keeps a press for a quarter of a second of real time; the bot runs faster than real time, so it lets
    // its own presses go after the same quarter second of game time, or a press made at the foot of a ladder is
    // still there at the top
    const NAME = { A: 'interact', B: 'dodge', X: 'attack', Y: 'power' }, pressedAt = {};
    const press = (b, n) => { const k = BTN[b]; pad.buttons[k].pressed = true; pad.buttons[k].value = 1; pad.hold[k] = n || 2; if (NAME[b]) pressedAt[NAME[b]] = t; };
    const tick = () => { SC.tick(1 / 30); for (const nm in pressedAt) if (t - pressedAt[nm] > 8) { SC.input.clear(nm); delete pressedAt[nm]; } for (const k in pad.hold) { if (--pad.hold[k] <= 0) { pad.buttons[k].pressed = false; pad.buttons[k].value = 0; delete pad.hold[k]; } } };
    const run = n => { for (let i = 0; i < n; i++) tick(); };
    SC.manual = true; let t = 0;
    const out = { steps: [], stuck: [], notes: [], replies: { smart: 0, straight: 0 } };
    const T = () => +(SC.story && SC.story.time !== undefined ? 0 : 0);
    const now = () => (t / 30 / 60).toFixed(2) + ' min';
    const note = s => { out.notes.push(now() + '  ' + s); };
    // the title: A on NEW GAME, then A on the go button, through the d-pad cursor
    const focusGo = key => { let n = 0; const el = () => document.querySelector('#menu [data-go="' + key + '"]'); while (U.menuOpen && U.focEl !== el() && n++ < 40) { const a = U.focEl ? U.focEl.getBoundingClientRect() : null, b = el() ? el().getBoundingClientRect() : null; if (!b) break; if (!a) { press('down'); run(4); continue; } press(Math.abs(b.top - a.top) > Math.abs(b.left - a.left) ? (b.top > a.top ? 'down' : 'up') : (b.left > a.left ? 'right' : 'left')); run(4); } press('A'); run(6); };
    if (!CH) { run(10); focusGo('n'); run(10); if (U.menuOpen) focusGo('g'); run(20); } else run(20);
    note('title passed: ' + (SC.prologue && SC.prologue.on ? 'the prologue is on' : 'NO PROLOGUE'));
    const used = {};
    let prevGD = null, prevP = pl.pos.clone(), detourT = 0, side = 1, detours = 0;
    let lastStep = null, lastPos = pl.pos.clone(), stillT = 0, replyN = 0, lastObj = '', dodgeT = 0, atkT = 0, boardTry = 0;
    const end = mins * 60 * 30;
    while (t < end) {
      t++;
      const PR = SC.prologue, step = PR && PR.on ? 'prologue:' + PR.step : (SC.story && SC.story.pro ? 'friday-opening:' + SC.story.pro.step : SC.act !== 'friday' ? (SC.world.areaId + ': ' + ((document.getElementById('obj') || {}).textContent || '')) : 'friday');
      if (step !== lastStep) { out.steps.push(now() + '  ' + step + '  (' + ((document.getElementById('obj') || {}).textContent || '') + ')'); lastStep = step; stillT = 0; }
      if (SC.cine.active()) { if (t % 50 === 0) press('A'); pad.axes[0] = pad.axes[1] = 0; tick(); continue; }   // let a scene play, A now and then like an impatient player
      if (U.pg) { pad.axes[0] = pad.axes[1] = 0; if (t % 24 === 0) press('A'); tick(); continue; }   // a story page: A turns it
      if (U.menuOpen) {
        // the case board: pin the two cards that are there, then close it
        if (document.querySelector('.board')) {
          const have = Array.from(document.querySelectorAll('.board .cd:not(.no)'));
          if (boardTry < 2 && have.length >= 2) { const target = have[boardTry]; let n = 0; while (U.focEl !== target && n++ < 30) { const a = U.focEl ? U.focEl.getBoundingClientRect() : null, b = target.getBoundingClientRect(); if (!a) { press('right'); run(4); continue; } press(Math.abs(b.top - a.top) > Math.abs(b.left - a.left) ? (b.top > a.top ? 'down' : 'up') : (b.left > a.left ? 'right' : 'left')); run(4); } press('A'); run(8); boardTry++; note('board: pinned ' + (target.dataset.id || '?')); continue; }
          note('board note: ' + (document.querySelector('.board .note') || {}).textContent); press('B'); run(10); if (U.menuOpen) { focusGo('x'); } continue;
        }
        press('B'); run(8); if (U.menuOpen) { press('A'); run(8); } continue;
      }
      if (U.dlg) {
        pad.axes[0] = pad.axes[1] = 0;
        if (U.dlg.choosing) { const k = replyN++ % 2; const el = document.querySelector('#dlgCh .ch[data-k="' + k + '"]'); let n = 0;
          while (el && U.focEl !== el && n++ < 12) { press(U.focEl && +U.focEl.dataset.k > k ? 'up' : 'down'); run(4); }
          const tone = el && el.querySelector('.tone'); if (tone) out.replies[tone.textContent === 'SMART' ? 'smart' : 'straight']++; press('A'); run(8); continue; }
        if (t % 24 === 0) press('A'); tick(); continue;
      }
      if (!pl.control) { pad.axes[0] = pad.axes[1] = 0; tick(); continue; }
      const objTxt = (document.getElementById('obj') || {}).textContent || ''; if (objTxt !== lastObj) { lastObj = objTxt; }
      // a fight: close on the nearest, punch in threes, dodge a wind-up
      const foes = (SC.enemies || []).filter(e => !e.gone && e.state !== 'dead');
      if (foes.length) {
        const e = foes.reduce((a, b) => SC.dist2(pl.pos.x, pl.pos.z, a.pos.x, a.pos.z) < SC.dist2(pl.pos.x, pl.pos.z, b.pos.x, b.pos.z) ? a : b);
        const d = SC.dist2(pl.pos.x, pl.pos.z, e.pos.x, e.pos.z), wind = foes.some(f => f.state === 'windup' && SC.dist2(pl.pos.x, pl.pos.z, f.pos.x, f.pos.z) < 3.5);
        steer(e.pos.x, e.pos.z, d > 1.6 ? 1 : 0.25);
        if (wind && t > dodgeT) { press('B'); dodgeT = t + 25; } else if (d < 2.4 && t > atkT) { press('X'); atkT = t + 9; }
        tick(); continue;
      }
      // something to use in reach: talk, look, climb
      const near = W.interacts.filter(i => i.on !== false && (!i.when || i.when()) && Math.abs((i.y || 0) - pl.pos.y) < 2.2 && SC.dist2(pl.pos.x, pl.pos.z, i.x, i.z) < (i.r || 2) * 0.9);
      // ladders only when the way on is up (or down) them, the way a player reads the marker
      const gl = SC.story && SC.story.goal;
      const want = near.filter(i => { if (!/^l[ud]_/.test(i.id)) return true; if (!gl) return false; const dy = (gl.y || 0) - pl.pos.y;
        return i.id[1] === 'u' ? (dy > 3 || (SC.dist2(gl.x, gl.z, i.x, i.z) < 2.5 && Math.abs(dy) < 1)) : (dy < -3 || (SC.dist2(gl.x, gl.z, i.x, i.z) < 2.5 && Math.abs(dy) < 1)); });
      // a player uses what is marked (a ? or a climb) or what the objective points at, and doesn't chat to the same person twice for nothing
      near.length = 0; want.filter(i => /^l[ud]_/.test(i.id) || ((i.marker || (gl && SC.dist2(gl.x, gl.z, i.x, i.z) < 3)) && !(used[i.id] > 2 && !i.marker))).forEach(i => near.push(i));
      if (near.length && t % 15 === 0) { used[near[0].id] = (used[near[0].id] || 0) + 1; press('A'); note('A on ' + near[0].id + ' (' + (near[0].label || '') + ')'); run(4); continue; }
      // the case board, when the objective says so
      if (/case board/i.test(objTxt) && t % 90 === 0) { press('VIEW'); note('VIEW for the case board'); run(6); continue; }
      const g = SC.story && SC.story.goal;
      // walking into something: step off to one side for a moment, the other side next time, like a person would
      if (t % 30 === 0) { const gd = g ? SC.dist2(pl.pos.x, pl.pos.z, g.x, g.z) : 0, gain = (prevGD === null ? 1 : prevGD - gd); prevGD = gd; prevP.copy(pl.pos);
        if (g && gain < 0.3 && gd > 1.5 && detourT <= t) { detourT = t + 36; side = -side; detours++; } }   // not getting any closer: go round
      if (g && detourT > t) { const dx = g.x - pl.pos.x, dz = g.z - pl.pos.z, a = Math.atan2(dx, dz) + side * 1.25; steer(pl.pos.x + Math.sin(a) * 5, pl.pos.z + Math.cos(a) * 5, 1); }
      else if (g) steer(g.x, g.z, 1); else { pad.axes[0] = 0; pad.axes[1] = -0.6; }
      if (pl.state === 'climb') { pad.axes[0] = 0; pad.axes[1] = -1; }
      tick();
      if (window.BOTTRACE && (!PR || !PR.on) && t % 60 === 0) out.notes.push(now() + ' trace ' + pl.state + ' ' + [pl.pos.x, pl.pos.y, pl.pos.z].map(v => v.toFixed(1)).join(',') + ' goal ' + (g ? [g.x, g.y, g.z].join(',') : '-') + ' ax ' + pad.axes.slice(0, 2).map(v => v.toFixed(2)).join(','));
      // stuck: not much movement for 30 s while in control and not talking
      if (t % 30 === 0) { const mv = pl.pos.distanceTo(lastPos); lastPos.copy(pl.pos); stillT = mv < 0.6 ? stillT + 1 : 0;
        if (stillT === 30) out.stuck.push(now() + '  ' + step + ' at ' + [pl.pos.x, pl.pos.y, pl.pos.z].map(v => v.toFixed(1)).join(',') + ' goal ' + (g ? [g.x, g.z].map(v => v.toFixed(1)).join(',') : 'none') + ' obj "' + objTxt + '"'); }
    }
    function steer(x, z, s) {
      const dx = x - pl.pos.x, dz = z - pl.pos.z, d = Math.hypot(dx, dz) || 1, cy = SC.cam.yaw, fx = Math.sin(cy), fz = Math.cos(cy);
      const fw = (dx * fx + dz * fz) / d, rt = (dx * -fz + dz * fx) / d, k = d < 0.8 ? 0 : s;
      pad.axes[0] = SC.clamp(rt, -1, 1) * k; pad.axes[1] = -SC.clamp(fw, -1, 1) * k;
    }
    out.end = { goal: SC.story.goal, obj: (document.getElementById('obj') || {}).textContent, flags: Object.keys(SC.flags || {}).join(' '), path: pl.path, pstate: pl.state, ctl: pl.control, menu: U.menuOpen, cine: SC.cine.active(), detours, step: lastStep, minutes: (t / 30 / 60).toFixed(1), pos: [pl.pos.x, pl.pos.y, pl.pos.z].map(v => +v.toFixed(1)), hp: Math.round(pl.hp), saved: !!localStorage.getItem('second-chance-save-v2'), device: SC.input.device };
    return out;
  }, [mins, +process.env.CH || 0]);
  console.log('STEPS\n  ' + report.steps.join('\n  '));
  console.log('STUCK\n  ' + (report.stuck.join('\n  ') || 'nowhere'));
  console.log('REPLIES ' + JSON.stringify(report.replies));
  console.log('NOTES (last 25)\n  ' + report.notes.slice(-25).join('\n  '));
  console.log('END ' + JSON.stringify(report.end));
  console.log(errs.length ? 'ERRORS\n  ' + errs.slice(0, 10).join('\n  ') : 'no page errors');
  if (dir) await page.screenshot({ path: path.join(dir, 'bot-end.jpg'), quality: 70 });
  await browser.close();
})();
