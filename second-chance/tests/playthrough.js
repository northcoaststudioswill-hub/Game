// Plays the whole slice with a bot, on a fixed clock, and checks the camera rules the whole way:
// the camera never comes closer than arm's length (no first person), and the character stays in frame.
//   node tests/playthrough.js [ember|shade|tether] [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const pathId = process.argv[2] || 'ember', shots = process.argv[3] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } }); await page.addInitScript(() => { window.SC_NOPROLOGUE = true; });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await page.goto('file://' + path.resolve(__dirname, '../index.html') + (process.env.P2 || process.env.SUN || process.env.EXTRAS || process.env.WANDER || process.env.MON || process.env.TUE || process.env.MTX ? '#part2' : ''));
  await page.waitForTimeout(1200);
  await page.evaluate(([skill, diff, padMode]) => {
    localStorage.clear(); SC.manual = true; if (diff) SC.settings.diff = diff;
    const DT = 1 / 30, pl = SC.player, cam = SC.cam, U = SC.ui, I = SC.input, B = window.BOT = { log: [], minD: 99, total: 0, off: 0, front: 0, frames: 0, hpLow: 999, skill };
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    function check() {
      if (cam.mode !== 'follow' || !pl.control || pl.state === 'scripted' || SC.state !== 'play' || !pl.model.group.visible || cam.blend > 0) return;
      const k = SC.gfx.camera; k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert();
      const d = k.position.distanceTo(a.set(pl.pos.x, pl.visY + 1, pl.pos.z)); if (d < B.minD) { B.minD = d; B.minAt = [pl.pos.x.toFixed(1), pl.pos.y.toFixed(1), pl.pos.z.toFixed(1)].join(','); }
      b.set(pl.pos.x, pl.visY + 1.85 + pl.lift, pl.pos.z).project(k); c.set(pl.pos.x, pl.visY + pl.lift, pl.pos.z).project(k);
      B.total++; if (Math.abs(b.x) > 1 || Math.abs(b.y) > 1 || b.z > 1 || Math.abs(c.x) > 1 || Math.abs(c.y) > 1 || c.z > 1) { B.off++; B.offAt = [pl.pos.x.toFixed(1), pl.pos.y.toFixed(1), pl.pos.z.toFixed(1), pl.state].join(','); }
      B.hpLow = Math.min(B.hpLow, pl.hp);
    }
    // the lens must stay out of the walls: count frames where it is inside something solid, or close enough for the near plane to cut it
    B.cam = { follow: 0, cine: 0, near: 0, frames: 0, at: [] };
    function checkCam() {
      if (SC.state !== 'play' || U.menuOpen) return; const k = SC.gfx.camera.position, W = SC.world, L = W.solids; B.cam.frames++;
      let hit = 0;
      for (let i = 0; i < L.length; i++) { const q = L[i]; if (!q.on || !q.cam) continue;
        const top = q.ramp ? W.topAt(q, k.x, k.z) : q.y1;
        if (k.x > q.x0 - 0.28 && k.x < q.x1 + 0.28 && k.z > q.z0 - 0.28 && k.z < q.z1 + 0.28 && k.y > q.y0 - 0.28 && k.y < top + 0.28) {
          hit = Math.max(hit, (k.x > q.x0 && k.x < q.x1 && k.z > q.z0 && k.z < q.z1 && k.y > q.y0 && k.y < top) ? 2 : 1); if (hit === 2) break; } }
      if (hit === 2) { B.cam[cam.mode === 'cine' ? 'cine' : 'follow']++; if (B.cam.at.length < 14 && (B.frames - (B.cam.last || -99)) > 45) { B.cam.at.push(cam.mode + (SC.echo.on ? ':echo' : '') + (U.blocking() ? ':dlg' : '') + ' cam ' + k.x.toFixed(1) + ',' + k.y.toFixed(1) + ',' + k.z.toFixed(1) + ' pl ' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1) + ' ' + pl.state); } B.cam.last = B.frames; }
      else if (hit === 1) B.cam.near++;
    }
    B.route = [];
    B.step = n => { for (let i = 0; i < (n || 1); i++) { SC.tick(DT); B.frames++; check(); checkCam(); if (B.frames % 25 === 0 && pl.control && pl.onGround && SC.state === 'play' && cam.mode === 'follow' && (pl.state === 'run' || pl.state === 'idle')) B.route.push([+pl.pos.x.toFixed(2), +pl.pos.y.toFixed(2), +pl.pos.z.toFixed(2)]); } };
    B.wait = s => B.step(Math.round(s / DT));
    /* the reply to give: the one asked for, or the first that can be given */
    B.pick = () => { const c = U.dlg.lines[U.dlg.i].choices, ok = q => q && (!q.when || q.when()); let k = B.choice || 0; if (k === 'first' || !ok(c[k])) k = c.findIndex(ok); return k; };
    B.taps = () => { let n = 0; while (U.blocking() && !U.menuOpen && n++ < 300) { if (U.dlg && U.dlg.choosing) { U.pick(B.pick()); B.step(2); continue; } U.tap(); B.step(9); } };
    const stick = (wx, wz) => { const cy = cam.yaw; I.script = { x: -wx * Math.cos(cy) + wz * Math.sin(cy), y: wx * Math.sin(cy) + wz * Math.cos(cy) }; };
    // a story fight, or (live given) one that is not the story's: an ambush on the way somewhere
    B.fight = function (maxS, live) {
      let n = 0; const max = (maxS || 240) / DT, on = live || (() => SC.story.enc);
      while (on() && n++ < max) {
        if (pl.state === 'dead') { B.log.push('DIED in ' + (SC.story.enc ? SC.story.enc.id : 'an ambush')); return false; }
        if (U.blocking()) { if (U.menuOpen) { B.log.push('menu open in fight'); return false; } B.taps(); continue; }
        if (!pl.control) { I.script = null; B.step(1); continue; }
        const dz = SC.enemies.find(e => e.state === 'dazed');
        if (dz) { const d = Math.hypot(dz.pos.x - pl.pos.x, dz.pos.z - pl.pos.z); if (d < 2.4) { I.script = null; I.press('interact'); B.step(2); } else { stick((dz.pos.x - pl.pos.x) / d, (dz.pos.z - pl.pos.z) / d); B.step(1); } continue; }
        const E = SC.enemies.filter(e => e.hittable());
        if (!E.length) { I.script = null; B.step(1); continue; }
        E.sort((p, q) => Math.hypot(p.pos.x - pl.pos.x, p.pos.z - pl.pos.z) - Math.hypot(q.pos.x - pl.pos.x, q.pos.z - pl.pos.z));
        const e = E[0]; let tx = e.pos.x, tz = e.pos.z;
        // the pier has one way on and one way through: go by the corners rather than into the railings
        if (SC.story.enc && SC.story.enc.id === 'pier') { if (pl.pos.x < 52.4 && tx > 52) { tx = 52.8; tz = 12; } else if (pl.pos.x < 61.3 && tx > 61 && (tz < 10.6 || tz > 13.4)) { tx = 61.8; tz = 12; } }
        const dx = tx - pl.pos.x, dzz = tz - pl.pos.z, d = Math.hypot(dx, dzz) || 1, de = Math.hypot(e.pos.x - pl.pos.x, e.pos.z - pl.pos.z);
        const th = SC.enemies.find(t => ((t.state === 'strike' && t.st < 0.1) || (t.state === 'windup' && t.st > t.K.wind - 0.1) || (t.state === 'leap' && t.lp.step === 1 && t.lp.t > 0.72)) && Math.hypot(t.pos.x - pl.pos.x, t.pos.z - pl.pos.z) < 5.5);
        if (th && pl.dodgeCd <= 0 && B.skill !== 0) { const tx = th.pos.x - pl.pos.x, tz = th.pos.z - pl.pos.z, td = Math.hypot(tx, tz) || 1; stick(-tz / td, tx / td); I.press('dodge'); }
        else if (pl.path && pl.meter >= 34 && d < 6 && n % 30 === 0) I.press('power');
        else if (de < 2.1 + e.r) { I.script = null; if (n % 4 === 0) I.press('attack'); }
        else stick(dx / d, dzz / d);
        B.step(1);
      }
      I.script = null; if (on()) B.log.push('FIGHT TIMEOUT ' + (SC.story.enc ? SC.story.enc.id : 'ambush') + ' enemies ' + SC.enemies.map(e => e.kind + ':' + e.state + ':' + Math.round(e.hp) + '@' + e.pos.x.toFixed(1) + ',' + e.pos.y.toFixed(1) + ',' + e.pos.z.toFixed(1)).join(' ') + ' player@' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1) + ' ' + pl.state + ' st=' + pl.st.toFixed(2) + ' time=' + JSON.stringify(SC.time) + ' freeze=' + U.freeze + ' cfreeze=' + (SC.combat.freeze ? SC.combat.freeze.kind : null) + ' ctl=' + pl.control + ' vel=' + pl.vel.x.toFixed(2) + ',' + pl.vel.z.toFixed(2) + ' script=' + JSON.stringify(I.script) + ' camyaw=' + cam.yaw.toFixed(2) + ' mode=' + cam.mode);
      return !on();
    };
    const ambush = () => SC.extras && SC.extras.active && SC.extras.active().amb;
    B.go = function (x, z, o) {
      o = o || {}; const tol = o.tol || 0.45; let n = 0, fought = false;
      while (n++ < (o.max || 700)) {
        if (pl.state === 'dead') { B.log.push('DEAD on the way to ' + x + ',' + z); return false; }
        // walking somewhere only to set a fight off: once it has been fought, that walk is done, wherever it ended
        if (SC.story.enc) { if (!B.fight()) return false; if (o.until) { fought = true; break; } continue; }
        if (ambush() && SC.combat.active) { if (!B.fight(120, ambush)) return false; continue; }   // somebody waiting on the way: put them down first, as a player must
        if (U.blocking()) { if (U.menuOpen) break; B.taps(); continue; }
        const dx = x - pl.pos.x, dz = z - pl.pos.z, d = Math.hypot(dx, dz); if (d < tol) break; if (o.until && o.until()) break;
        if (pl.control) stick(dx / d, dz / d); else I.script = null; B.step(1);
      }
      I.script = null; const ok = fought || Math.hypot(x - pl.pos.x, z - pl.pos.z) < tol + 0.4 || (o.until && o.until());
      if (!ok) B.log.push('GOTO FAIL ' + x + ',' + z + ' stopped at ' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1) + ' state ' + pl.state);
      return ok;
    };
    B.use = function (flag) {
      const pre = { st: pl.state, ground: pl.onGround, fight: SC.combat.active, held: B.pad ? B.pad.buttons[0].pressed + ':' + (B.pad.hold[0] || 0) : '-', vel: +Math.hypot(pl.vel.x, pl.vel.z).toFixed(2), near: (SC.world.nearestInteract(pl.pos) || {}).id };
      I.press('interact'); const afterPress = { st: pl.state }; B.step(1); afterPress.st1 = pl.state; afterPress.buf = I.buffered('interact', 9); afterPress.dlg = !!U.dlg; B.step(2);
      // a press made in the air is kept until he lands: give it that long before deciding nothing happened
      for (let w = 0; w < 20 && !U.blocking() && !U.menuOpen && pl.state !== 'interact' && pl.control && !SC.echo.on && pl.state !== 'climb'; w++) B.step(1);
      let n = 0; const seen = { pre, afterPress, dlg: 0, choice: 0, menu: 0, texts: [], st0: pl.state + '/' + pl.control };
      while (n++ < 3000) { if (U.dlg) { seen.dlg++; const tx = (document.getElementById('dlg') || {}).textContent || ''; if (seen.texts[seen.texts.length - 1] !== tx.slice(0, 40)) seen.texts.push(tx.slice(0, 40)); }
        if (U.menuOpen) { seen.menu = (document.getElementById('menu') || {}).textContent.slice(0, 60); break; } if (U.dlg && U.dlg.choosing) { seen.choice++; U.pick(B.pick()); B.step(2); continue; } if (U.blocking()) { U.tap(); B.step(8); continue; } if (pl.control && !SC.echo.on && pl.state !== 'climb' && pl.state !== 'interact') break; B.step(1); }
      B.lastUse = Object.assign(seen, { n, pad: B.pad ? JSON.stringify(B.pad.cant) : '' });
      B.step(3);
      if (flag && !SC.flags[flag]) { const near = SC.world.interacts.filter(q => (!q.when || q.when()) && Math.hypot(q.x - pl.pos.x, q.z - pl.pos.z) < (q.r || 1.5) + 0.5).map(q => q.id + '@' + Math.hypot(q.x - pl.pos.x, q.z - pl.pos.z).toFixed(2));
        B.log.push('USE did not set ' + flag + ' at ' + pl.pos.x.toFixed(1) + ',' + pl.pos.y.toFixed(1) + ',' + pl.pos.z.toFixed(1) + ' [state ' + pl.state + ', control ' + pl.control + ', near ' + near.join(' ') + ', device ' + I.device + '] ' + JSON.stringify(B.lastUse)); }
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

    /* PAD=1: everything the bot does goes through a simulated controller, the way a player holding one would do it.
       Sticks for movement, buttons for actions, the d-pad and A for every menu, reply and card. Nothing is called directly. */
    if (padMode) {
      const pad = window.PAD = { id: padMode === 'ps' ? 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)' : 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), rumbles: 0, hold: {}, cant: [],
        vibrationActuator: { playEffect: () => { pad.rumbles++; return Promise.resolve('complete'); } } };
      Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
      const BTN = { interact: 0, dodge: 1, attack: 2, power: 3, lock: 5, board: 8, pause: 9, up: 12, down: 13, left: 14, right: 15, confirm: 0, back: 1 };
      const hit = (name, n) => { const b = pad.buttons[BTN[name]]; b.pressed = true; b.value = 1; pad.hold[BTN[name]] = n || 2; };
      let inFrame = false; const frame0 = I.frame, press0 = I.press, tap0 = U.tap, pick0 = U.pick, tick0 = SC.tick;
      I.frame = function (rdt) { inFrame = true; try { return frame0.call(I, rdt); } finally { inFrame = false; } };
      SC.tick = function (rdt) { const r = tick0(rdt); for (const k in pad.hold) { if (--pad.hold[k] <= 0) { pad.buttons[k].pressed = false; pad.buttons[k].value = 0; delete pad.hold[k]; } } return r; };
      I.press = function (n) { if (inFrame || BTN[n] === undefined) return press0(n); hit(n); };
      Object.defineProperty(I, 'script', { get: () => null, set: v => { pad.axes[0] = v ? v.x : 0; pad.axes[1] = v ? -v.y : 0; }, configurable: true });
      const tapBtn = name => { hit(name); B.step(2); B.step(2); };
      U.tap = function () { if (inFrame) return tap0(); hit('confirm'); };
      /* walk the cursor to a thing on screen with the d-pad, then press A */
      const reach = (el, what) => {
        if (!el || el.classList.contains('off') || !el.getBoundingClientRect().width) { if (el && el.classList.contains('off')) return false; pad.cant.push(what + ' is not on screen'); return false; }
        let n = 0, last = null, stuck = 0, prev2 = null, flip = false;   // flip: it went there and back, so try the other axis first
        while (U.focEl !== el && n++ < 60) {
          if (!U.focEl) { tapBtn('down'); continue; }
          const a = U.focEl.getBoundingClientRect(), b = el.getBoundingClientRect(), dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
          const horiz = Math.abs(dx) > Math.abs(dy), first = (stuck % 2 === 0) !== flip ? horiz : !horiz; const was2 = prev2; prev2 = last; last = U.focEl;
          tapBtn(first ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); if (U.focEl === last) stuck++; else stuck = 0; if (U.focEl === prev2 && U.focEl !== last) flip = !flip; if (stuck > 5) break;
        }
        if (U.focEl !== el) { const r = e => { const q = e.getBoundingClientRect(); return Math.round(q.left) + ',' + Math.round(q.top) + ' ' + Math.round(q.width) + 'x' + Math.round(q.height); };
          const msg = 'cursor could not reach ' + what + ' [' + r(el) + '] from ' + (U.focEl ? (U.focEl.dataset.go || U.focEl.dataset.k) + ' [' + r(U.focEl) + ']' : 'nothing') + '; on screen: ' + Array.from(document.querySelectorAll('#menu [data-go], #dlgCh .ch')).map(e => (e.dataset.go || e.dataset.k) + (e.classList.contains('off') ? '(off)' : '') + '[' + r(e) + ']').join(' ');
          const st = ' STATE ' + JSON.stringify({ dlg: !!U.dlg, choosing: !!(U.dlg && U.dlg.choosing), blocking: U.blocking(), menu: U.menuOpen, paused: !!U.paused, state: SC.state, dev: I.device, pg: !!U.pg, rad: !!U.rad, foc: U.focEl ? U.focEl.dataset.go : null, held: Object.keys(pad.hold), btn: pad.buttons.map((b, i) => b.pressed ? i : '').join(''), before: pad.cant.slice(0, 3) });
          pad.cant.push(msg); if (pad.cant.length > 3) throw new Error('PAD ' + msg + st); return false; }
        return true;
      };
      U.pick = function (k) { if (inFrame) return pick0(k); const el = document.querySelector('#dlgCh .ch[data-k="' + k + '"]'); if (reach(el, 'reply ' + k)) { tapBtn('confirm'); return true; } return false; };
      let real = U.menuFns;
      Object.defineProperty(U, 'menuFns', { configurable: true, set: v => { real = v; }, get: () => {
        if (inFrame || !real) return real;
        return new Proxy(real, { get: (t, key) => typeof t[key] !== 'function' ? t[key] : () => { const el = document.querySelector('#menu [data-go="' + String(key) + '"]'); if (reach(el, 'menu item ' + String(key))) tapBtn('confirm'); } });
      } });
      const open0 = SC.story.openBoard; SC.story.openBoard = function () { if (inFrame || U.menuOpen) return open0(); tapBtn('board'); if (!U.menuOpen) { pad.cant.push('VIEW did not open the case board'); open0(); } };
      B.pad = pad;
    }
  }, [process.env.SKILL === '0' ? 0 : 1, process.env.DIFF || '', process.env.PAD || '']);
  let stage = 0; const t00 = Date.now();
  const ev = async (f, a) => { const r = await page.evaluate(f, a); stage++;
    if (process.env.VERBOSE) { const st = await page.evaluate(() => ({ log: BOT.log.slice(-2), cant: BOT.pad ? BOT.pad.cant.slice(-3) : [], time: Math.round(SC.story.time), frames: BOT.frames, at: [SC.player.pos.x.toFixed(1), SC.player.pos.z.toFixed(1)].join(','), blocking: SC.ui.blocking(), menu: SC.ui.menuOpen, state: SC.state })); console.log('stage', stage, ((Date.now() - t00) / 1000).toFixed(0) + 's', JSON.stringify(st)); }
    if (process.env.STAGES && stage >= +process.env.STAGES) { console.log('stopped at stage', stage); await browser.close(); process.exit(0); }
    return r; };
  if (process.env.HALL) {   // the fight with Voss on the cold store floor, n times over: does anybody get stuck among the racks?
    const res = await ev(([n, id]) => {
      const out = [];
      for (let i = 0; i < n; i++) {
        localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, path: id, e_alley: 1, e_street: 1, e_pier: 1, clue_manifest: 1, clue_bike: 1, e_yard: 1, seen_red: 1, v_hideout: 1, e_top: 1, e_roof: 1, sky_seen: 1, sky: 1, ledger: 1, co_fight: 1, tip_power: 1, tutFinish: 1 }, path: id, rank: 2, echoes: 6, time: 0 }));
        SC.ui.closeMenu(); SC.story.load(); BOT.step(10); SC.debug.warp(-18, 2, 3.7); BOT.log.length = 0; SC.player.meter = 100; SC.player.hp = 1e4;
        BOT.go(-13.4, 3.7, { until: () => !SC.player.control }); BOT.wait(1.2); BOT.taps(); BOT.wait(1.5); let k = 0; while (SC.story.enc && k++ < 250) BOT.step(1);
        const ok = BOT.fight(500); const dark = SC.world.dark; BOT.wait(2.5);
        out.push((ok ? 'ok' : 'STUCK') + ' dark=' + dark + ' at ' + SC.player.pos.x.toFixed(1) + ',' + SC.player.pos.z.toFixed(1) + ' ' + BOT.log.join(' | ').slice(0, 400));
        let t = 0; while (t++ < 60 && (SC.ui.blocking() || !SC.player.control)) { SC.ui.tap(); BOT.step(10); }
      }
      return out;
    }, [+process.env.HALL, pathId]);
    console.log(res.join('\n')); await browser.close(); return;
  }
  if (process.env.BOARD) {  // the case board on its own, in the office with Voss waiting below: can a controller reach every card?
    const res = await ev(id => {
      const fl = { intro: 1, path: id, e_alley: 1, e_street: 1, e_pier: 1, e_yard: 1, seen_red: 1, v_hideout: 1, e_top: 1, e_roof: 1, sky_seen: 1, sky: 1, ledger: 1, co_fight: 1, tip_power: 1, tip_board: 1, cl_case: 1, ruth_done: 1, tally_josie: 1, nell_talk: 1, nell_mood: 'ask', hatch: 1 };
      ['casings', 'bike', 'otis', 'masks', 'photo', 'ledger', 'loft', 'runner', 'docket', 'warning', 'red', 'photowall', 'manifest', 'hideout'].forEach(k => { fl['clue_' + k] = 1; });
      localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: fl, path: id, rank: 2, echoes: 9, time: 30 })); SC.ui.closeMenu(); SC.story.load(); BOT.step(10); SC.debug.warp(-26.5, 4, -3); BOT.step(20);
      const pre = { active: SC.combat.active, ctl: SC.player.control, state: SC.state, btn: document.getElementById('caseBtn').getBoundingClientRect().width, blocking: SC.ui.blocking(), dev: SC.input.device };
      const r = BOT.board([['casings', 'ledger'], ['bike', 'masks'], ['loft', 'ledger'], ['otis', 'photo'], ['ruth', 'masks'], ['docket', 'otis'], ['warning', 'ledger'], ['runner', 'photo'], ['tally', 'photo'], ['red', 'runner'], ['photowall', 'photo'], ['manifest', 'loft'], ['hideout', 'runner'], ['casings', 'bike']]);
      return { pre, out: r.out, cant: BOT.pad ? BOT.pad.cant : null, enemies: SC.enemies.map(e => e.kind + ':' + e.state), lock: !!SC.cam.lock };
    }, pathId);
    console.log(JSON.stringify(res, null, 1)); await browser.close(); return;
  }
  if (process.env.PIER) {
    const res = await ev(([n, id]) => {
      const out = [];
      for (let i = 0; i < n; i++) {
        localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: id, e_alley: 1, e_street: 1, co_fight: 1, tip_power: 1 }, path: id, rank: 1, echoes: 0, time: 0 }));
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

  /* the weekend, played by the bot: Saturday then Sunday (SUN=1: Sunday alone, from the end of a Saturday without Tommy).
     fromFriday: the bot has just played Friday and pressed ON TO SATURDAY, so there is no title to go through. */
  const weekend = async (fromFriday, friday) => {
    const turnPage = async () => { for (let i = 0; i < 14; i++) { const open = await page.evaluate(() => { if (SC.ui.pg) { SC.ui.tap(); BOT.step(4); } return !!SC.ui.pg; }); if (!open) break; await page.waitForTimeout(270); } };
    if (process.env.SUN) {
      await ev(id => { const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, front: 1, knocked: 1, word: 1, paid: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1, rosa_met: 1, hat: 1, rosa_done: 1, v_canal: 1, v_market: 1, v_chapel: 1, tip_usher: 1, call_arrive: 1, call_inside: 1 };
        ['parcel', 'tally', 'word', 'hats', 'note', 'crates', 'order', 'list', 'rosa'].forEach(k => { fl['c_' + k] = 1; });
        localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: id, rank: 2, echoes: 9, time: 1500, scrip: 120, up: { hp: 1 } }));
        SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); BOT.mark('saturday save'); SC.story.sunday(); BOT.step(45); }, pathId);
    } else {
    if (!fromFriday) await ev(id => { localStorage.removeItem('second-chance-save-v2'); SC.ui.menuFns.n(); SC.ui.menuFns.g(); BOT.step(3); if (SC.ui.menuFns && SC.ui.menuFns[id]) SC.ui.menuFns[id](); BOT.step(6); if (SC.world.areaId !== 'block') BOT.log.push('DAWN did not load'); }, pathId); await snap('q01-dawn-page');
    await turnPage();
    await ev(() => { BOT.wait(1); BOT.go(28.4, -31.1); SC.input.press('interact'); BOT.step(4); let n = 0; BOT.choice = 2; while (n++ < 900 && !SC.ui.pg) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(3); } if (!SC.flags.dawn_done) BOT.log.push('TALLY did not finish'); BOT.mark('dawn'); }); await snap('q02-canal-page');
    await turnPage();
    // the bot walks between areas: anything that is a doorway takes it on to the next one
    await ev(() => { BOT.wait(1.5); BOT.taps(); BOT.choice = 0; if (SC.world.areaId !== 'canal') BOT.log.push('CANAL did not load');
      BOT.path([[-10, 9.6], [-13.4, 8.2]]); BOT.use('met_nell'); BOT.mark('nell'); BOT.wait(1);
      SC.story.openBoard(); BOT.step(2); SC.ui.menuFns.tc(); BOT.step(2); const clues = document.querySelectorAll('.board .cd:not(.no)').length; SC.ui.menuFns.x(); BOT.step(2); if (SC.ui.menuOpen) SC.ui.menuFns.x(); BOT.step(2); BOT.mark('notebook clues=' + clues);
      SC.story.openMap(() => {}); BOT.step(2); SC.ui.menuFns.x(); BOT.step(2);
      BOT.path([[-17, 6.0], [-22, 6.5], [-27, 7.2], [-27, 0], [-27, -6], [-8, -10.6], [-1.3, -13.0]]); BOT.use('front'); BOT.mark('front door');
      BOT.path([[3, -12.6], [7.0, -12.9]]); BOT.use('rosa_met'); BOT.mark('rosa');
      BOT.path([[-10, -11], [-17, -12.4], [-17, -16]]); BOT.go(-17, -19, { until: () => SC.world.areaId === 'market' }); BOT.wait(1.2); BOT.taps();
      if (SC.world.areaId !== 'market') BOT.log.push('ARCHES did not load'); }); await snap('q03-market');
    await ev(() => { BOT.path([[1.8, -10], [1.8, -23], [1.8, -40], [1.8, -56], [1.0, -60], [7.2, -64.6]]); BOT.choice = 1; BOT.use('knocked'); BOT.choice = 0; BOT.mark('knocked');
      BOT.path([[1.0, -60], [1.8, -50], [1.8, -40], [3.2, -33.2]]); BOT.choice = 1; BOT.use('lead'); BOT.choice = 0; BOT.mark('ida'); }); await snap('q04-ida');
    // following Tommy: stay well back on his own trail, stop whenever he turns round
    await ev(() => { BOT.path([[1.8, -23], [1.8, -10], [0.6, -2.8]]); let n = 0;
      while (n++ < 30 * 20 && !(SC.story.tail && SC.story.tail.on)) BOT.step(1);
      if (!(SC.story.tail && SC.story.tail.on)) BOT.log.push('TOMMY never set off');
      const T = SC.story.tail, t = SC.story.tommyNPC, crumbs = []; n = 0; let maxSus = 0;
      while (n++ < 30 * 150 && T.on && !SC.flags.word) {
        if (SC.ui.blocking()) { BOT.taps(); continue; }
        const last = crumbs[crumbs.length - 1]; if (!last || Math.hypot(t.x - last[0], t.z - last[1]) > 0.6) crumbs.push([t.x, t.z]);
        while (crumbs.length > 1 && Math.hypot(crumbs[0][0] - SC.player.pos.x, crumbs[0][1] - SC.player.pos.z) < 0.8) crumbs.shift();
        const dt = Math.hypot(t.x - SC.player.pos.x, t.z - SC.player.pos.z); maxSus = Math.max(maxSus, T.sus);
        if (dt < 12.2 || T.state === 'look') { SC.input.script = null; BOT.step(1); continue; }
        const c = crumbs[0], dx = c[0] - SC.player.pos.x, dz = c[1] - SC.player.pos.z, d = Math.hypot(dx, dz) || 1; const cy = SC.cam.yaw;
        SC.input.script = { x: -(dx / d) * Math.cos(cy) + (dz / d) * Math.sin(cy), y: (dx / d) * Math.sin(cy) + (dz / d) * Math.cos(cy) }; BOT.step(1);
      }
      SC.input.script = null; BOT.wait(5); BOT.taps(); BOT.mark('tail word=' + !!SC.flags.word + ' maxSus=' + maxSus.toFixed(2) + ' state=' + T.state);
      if (!SC.flags.word) BOT.log.push('TAIL failed: ' + T.state); }); await snap('q05-tail-end');
    await ev(() => { BOT.path([[2.0, -60], [7.2, -64.6]]); BOT.choice = 0; SC.input.press('interact'); BOT.step(3); let n = 0; while (n++ < 900 && SC.world.areaId !== 'chapel') { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      BOT.wait(1.2); BOT.taps(); if (SC.world.areaId !== 'chapel') BOT.log.push('VESTRY did not load'); BOT.mark('inside'); }); await snap('q06-vestry');
    await ev(() => { BOT.path([[18.6, -2.4], [18.7, -5], [18.8, -10]]); BOT.use('hat'); BOT.path([[18.7, -4.6], [18.6, -3.2], [14.4, -3.2], [14.4, -6], [11.4, -7]]); BOT.use('grille'); BOT.path([[14.4, -6], [14.4, -3.2], [14.3, -0.6]]); BOT.choice = 1; BOT.use('opened'); BOT.choice = 0; BOT.mark('parcel opened');
      BOT.wait(2.5); BOT.path([[16.5, -2.8], [16.5, -5]]); BOT.go(16.5, -12.4, { tol: 0.6 }); BOT.path([[14, -14.4], [6, -14.4], [2.5, -14.4], [1.0, -15.6]]); BOT.use('counted'); BOT.wait(1); BOT.taps();
      BOT.path([[4, -14.3]]); BOT.use('order'); BOT.path([[0.5, -6], [-7.1, -0.8]]); BOT.use('list'); BOT.mark('list'); BOT.wait(3.5); }); await snap('q07-crypt-fight');
    await ev(() => { BOT.fight(300); BOT.mark('crypt fight');
      BOT.wait(1); BOT.taps(); SC.story.openCase(() => {}); BOT.step(2); SC.ui.menuFns.c_parcel(); BOT.step(2); SC.ui.menuFns.c_list(); BOT.step(2); SC.ui.menuFns.c_crates(); BOT.step(2); SC.ui.menuFns.c_list(); BOT.step(2);
      const pinned = !!SC.flags.ded_cargo, wrong = !!SC.flags.ded_forme; SC.ui.menuFns.x(); BOT.step(2); if (SC.ui.menuOpen) SC.ui.menuFns.x(); BOT.step(2);
      if (!pinned || wrong) BOT.log.push('BOARD: crates+list ' + pinned + ', parcel+list wrongly pinned ' + wrong); else BOT.mark('pinned the sixty are the cargo'); BOT.wait(2); BOT.taps(); BOT.wait(1); BOT.taps();
      const p = SC.player.pos; BOT.path([[Math.max(-9.3, Math.min(p.x, 14)), -12.4], [-9.3, -12.4], [-9.3, -28.0]]); BOT.use(); BOT.wait(1.5); BOT.taps(); if (SC.world.areaId !== 'market') BOT.log.push('CHUTE did not lead out');
      BOT.path([[1.0, -60], [1.8, -50], [1.8, -40], [1.8, -23], [1.8, -12], [-2.4, -8.6]]); BOT.use('tommy_done'); BOT.mark('tommy'); BOT.wait(1); BOT.taps();
      BOT.path([[0.6, -2]]); BOT.go(0, 2.2, { until: () => SC.world.areaId === 'canal' }); BOT.wait(1.2); BOT.taps();
      BOT.path([[-10, -12.2], [3, -12.6], [7.0, -12.9]]); BOT.use('rosa_done'); BOT.mark('rosa done');
      BOT.path([[-8, -10.6], [-27, -6], [-27, 0], [-27, 7.2], [-22, 6.5], [-17, 6.0], [-13.4, 8.2]]); BOT.use('debrief'); BOT.mark('debrief'); }); await snap('q08-end');
      await ev(() => { BOT.satEnd = !!SC.ui.menuOpen && !!SC.ui.menuFns.n; if (SC.ui.menuFns && SC.ui.menuFns.n) SC.ui.menuFns.n(); BOT.step(45); });
    }
    /* ---------------- Sunday ---------------- */
    await turnPage();
    const viaCabin = !!process.env.SUN;
    await ev(() => { BOT.wait(1.5); BOT.taps(); if (!SC.flags.sunday) BOT.log.push('SUNDAY did not start'); if (SC.world.areaId !== 'canal') BOT.log.push('SUNDAY is not on the canal');
      BOT.mark('sunday'); BOT.path([[-8, 13.6], [-31.9, 13.6]]); BOT.go(-32, 16.3, { until: () => SC.world.areaId === 'diner' }); BOT.wait(1.2); BOT.taps();
      if (SC.world.areaId !== 'diner') BOT.log.push('DINER did not load'); BOT.mark('diner'); }); await snap('s01-diner');
    const toCanal = `BOT.path([[0, -3.2]]); BOT.go(0, -4.9, { until: () => SC.world.areaId === 'canal' }); BOT.wait(1.2); BOT.taps(); if (SC.world.areaId !== 'canal') BOT.log.push('DINER door did not lead out');`;
    const toDiner = `BOT.path([[-31.9, 13.6]]); BOT.go(-32, 16.3, { until: () => SC.world.areaId === 'diner' }); BOT.wait(1.2); BOT.taps(); if (SC.world.areaId !== 'diner') BOT.log.push('DINER did not load again');`;
    await page.evaluate(([a, b]) => { BOT.toCanal = new Function(a); BOT.toDiner = new Function(b); }, [toCanal, toDiner]);
    await ev(cab => { BOT.choice = 0; BOT.path([[-2, -2.2], [-4.0, -1.1]]); BOT.use('hask_ok'); BOT.mark('hask');
      BOT.path([[2.6, -1.8], [4.0, -0.7]]); BOT.use('pruitt_met'); BOT.mark('pruitt: ' + (SC.flags.pruitt_done ? 'done, on Tommy\'s word' : 'wants proof'));
      if (cab) { BOT.toCanal(); BOT.path([[-27, 13.4], [-27, 7.4], [-22, 6.5], [-20.1, 6.3]]); BOT.use('proof'); BOT.mark('cabin');
        BOT.path([[-22, 6.5], [-27, 7.4], [-27, 13.4]]); BOT.toDiner(); BOT.path([[2.6, -1.8], [4.0, -0.7]]); BOT.use('pruitt_done'); BOT.mark('pruitt done'); }
      let n = 0; while (n++ < 30 * 20 && !(SC.flags.josie_note && SC.world.interacts.some(i => i.id === 'josie'))) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(3); }
      BOT.path([[3.4, 1.4], [4.0, 2.7]]); BOT.use('josie_done'); BOT.mark('josie'); BOT.wait(1); BOT.taps(); }, viaCabin); await snap('s02-josie');
    // the lock: across the bridge, along the far pavement clear of the loading, the key, the paddles
    await ev(() => { BOT.toCanal(); BOT.path([[-27, 13.4], [-27, 7.4], [-27, 0], [-27, -6], [-20, -13.6], [-8, -13.8], [-2.5, -14.0], [6, -14.2], [14, -14.4], [22, -14.4], [30, -14.4], [34.6, -14.6]]); BOT.use('key'); BOT.mark('key');
      BOT.path([[30, -12], [27.2, -8.4], [26.5, -7.2]]); BOT.use('hask_done'); BOT.mark('paddles'); BOT.wait(1); BOT.taps(); }); await snap('s03-drained');
    await ev(() => { BOT.path([[26.5, -9.6], [20, -10]]); BOT.go(12, -9.6, { until: () => !!SC.story.fin }); BOT.wait(0.6); let n = 0;
      while (n++ < 3000 && !SC.story.chase) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      if (!SC.story.chase) BOT.log.push('ALMONER never ran'); BOT.mark('the loading'); }); await snap('s04-chase');
    await ev(() => { let n = 0; const pl = SC.player, I = SC.input;
      while (SC.story.chase && n++ < 30 * 30) { const r = SC.story.chase; if (SC.ui.blocking()) { BOT.taps(); continue; } if (!pl.control || r.state !== 'flee') { I.script = null; BOT.step(1); continue; }
        const dx = r.pos.x - pl.pos.x, dz = r.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1, cy = SC.cam.yaw; I.script = { x: -(dx / d) * Math.cos(cy) + (dz / d) * Math.sin(cy), y: (dx / d) * Math.sin(cy) + (dz / d) * Math.cos(cy) };
        if (d < 8 && pl.meter >= pl.cost() && n % 15 === 0) I.press('power'); else if (d < 2.6) I.press('attack'); BOT.step(1); }
      I.script = null; let k = 0; while (k++ < 2000 && !SC.story.enc) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      BOT.mark('book: ' + (SC.flags.almoner_caught ? 'caught him' : 'josie tripped him')); if (!SC.flags.book) BOT.log.push('BOOK not taken');
      BOT.fight(300); BOT.mark('the bank'); if (!SC.flags.e_lock) BOT.log.push('LOCK fight not won'); }); await snap('s05-mercy');
    await ev(burn => { let n = 0; while (n++ < 2000 && !(SC.story.enc && SC.story.enc.id === 'mercy')) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      if (!SC.story.enc) BOT.log.push('MERCY never came'); BOT.fight(400); BOT.mark('mercy hpLow=' + Math.round(BOT.hpLow));
      BOT.choice = burn ? 1 : 0; n = 0; while (n++ < 2000 && !SC.ui.pg) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); } BOT.choice = 0;
      BOT.mark('tally: ' + (SC.flags.burned ? 'burned' : SC.flags.gave ? 'gave' : 'NEITHER')); }, !!process.env.BURN); await snap('s06-aftermath');
    await turnPage(); await ev(() => { let n = 0; while (n++ < 400 && !SC.ui.pg && !SC.ui.menuOpen) BOT.step(2); }); await snap('s07-walkway'); await turnPage();
    await ev(() => { let n = 0; while (n++ < 400 && !SC.ui.menuOpen) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); } }); await snap('s08-end');
    const res = await ev(() => {
      const end = !!SC.ui.menuOpen && /END OF SUNDAY/.test(document.getElementById('menu').textContent); if (SC.ui.menuFns && SC.ui.menuFns.k) { SC.ui.menuFns.k(); BOT.step(30); }
      return { pad: BOT.pad ? { device: SC.input.device, cant: BOT.pad.cant } : null, endCard: end, flags: Object.keys(SC.flags).join(' '), clues: SC.player.echoes, scrip: SC.player.scrip, log: BOT.log, camWalls: BOT.cam, minD: +BOT.minD.toFixed(2), minAt: BOT.minAt, offscreenFrames: BOT.off, offAt: BOT.offAt, followFrames: BOT.total, hpLow: Math.round(BOT.hpLow), clock: Math.round(BOT.frames / 30), stats: SC.player.stats };
    });
    console.log(JSON.stringify(res, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const F = res.flags.split(' '), need = (process.env.SUN ? [] : ['dawn_done', 'met_nell', 'word', 'inside', 'opened', 'counted', 'order', 'list', 'e_crypt', 'debrief', 'rosa_done', 'tommy_done'])
      .concat(['sunday', 'hask_ok', 'key', 'hask_done', 'pruitt_done', 'josie_done', 'book', 'e_lock', 'mercy', 'ending']);
    const pass = res.endCard && need.every(k => F.includes(k)) && !errs.length && res.minD >= 1.2 && res.offscreenFrames / Math.max(1, res.followFrames) < 0.01 && !res.log.some(l => !l.startsWith('ok')) && res.camWalls.follow + res.camWalls.cine === 0 && (!res.pad || !res.pad.cant.length);
    if (friday) console.log('FRIDAY ' + (friday.pass ? 'PASS' : 'FAIL') + ', THE WEEKEND ' + (pass ? 'PASS' : 'FAIL'));
    const all = pass && (!friday || friday.pass); console.log(all ? 'PASS' : 'FAIL'); await browser.close(); process.exit(all ? 0 : 1);
  };
  if (process.env.P2 || process.env.SUN) await weekend(false);
  /* EXTRAS=1: the weekend's optional challenges, each played by the bot: two of Tally's wagers at the mark on Canal
     Street, the pickpocket in the market, the Bell Lane gang, and the passage it opens, both ways */
  if (process.env.EXTRAS) {
    const out = await ev(a => { const id = a.id;
      const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, front: 1, knocked: 1, word: 1, paid: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1, v_canal: 1, v_market: 1, v_chapel: 1, tip_usher: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1 };
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: id, rank: 2, echoes: 9, time: 1500, scrip: 120, up: { hp: 1 } }));
      SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); const F = () => SC.flags, r = {};
      // the wagers: at the mark, WAGERS, the first that is offered
      const wager = n => { BOT.go(-9.2, 9.4, { tol: 0.6 }); SC.input.press('interact'); BOT.step(3); if (!SC.ui.menuOpen || !SC.ui.menuFns.w) return 'NO WAGER BUTTON';
        SC.ui.menuFns.w(); BOT.step(2); BOT.choice = n - 1; let k = 0; while (k++ < 60 && SC.ui.blocking()) BOT.taps(); BOT.choice = 0;
        if (!(SC.story.enc && SC.story.enc.id === 'wager')) return 'DID NOT START'; BOT.fight(200); BOT.wait(3);
        return F()['wager_' + n] ? 'won' : F().wager_lost ? 'lost' : 'NEITHER'; };
      r.wager1 = wager(1); if (!F().wager_1) F().wager_1 = 1; r.scripAfter1 = SC.player.scrip;
      r.wager2 = wager(2); if (!F().wager_2) F().wager_2 = 1; r.wager3 = wager(3); r.favour = Object.keys(SC.up).map(k => k + SC.up[k]).join(' ');
      // the pickpocket: into the market, past the coat stall, then after him
      BOT.path([[-17, 6.0], [-22, 6.5], [-27, 7.2], [-27, 0], [-27, -6], [-17, -12.4], [-17, -16]]); BOT.go(-17, -19, { until: () => SC.world.areaId === 'market' }); BOT.wait(1.2); BOT.taps();
      const scrip0 = SC.player.scrip; BOT.path([[0, -10], [0.6, -22], [-2.4, -25.6], [-2.8, -26.6]]); BOT.step(3); r.robbed = scrip0 - SC.player.scrip;
      let n = 0; const pl = SC.player, I = SC.input;
      while (SC.story.chase && n++ < 30 * 25) { const c = SC.story.chase; if (SC.ui.blocking()) { BOT.taps(); continue; } if (!pl.control || c.state !== 'flee') { I.script = null; BOT.step(1); continue; }
        const dx = c.pos.x - pl.pos.x, dz = c.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1, cy = SC.cam.yaw; I.script = { x: -(dx / d) * Math.cos(cy) + (dz / d) * Math.sin(cy), y: (dx / d) * Math.sin(cy) + (dz / d) * Math.cos(cy) };
        if (d < 8 && pl.meter >= pl.cost() && n % 15 === 0) I.press('power'); else if (d < 2.6) I.press('attack'); BOT.step(1); }
      I.script = null; n = 0; while (n++ < 300 && (SC.ui.blocking() || !pl.control)) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      r.pickpocket = F().pick_done ? 'caught' : F().pick_tries ? 'got away' : 'NEITHER'; r.scripBack = SC.player.scrip - scrip0 + r.robbed;
      // the gang in Bell Lane
      BOT.path([[1.8, -40], [1.8, -56], [1.0, -60], [2.0, -64]]); BOT.go(4.2, -68.4, { until: () => !!SC.story.enc }); n = 0; while (n++ < 200 && !SC.story.enc) BOT.step(2);
      r.gangStarted = !!F().gang_seen; BOT.fight(300); BOT.wait(2); BOT.taps(); BOT.wait(1); BOT.taps();
      r.gang = F().gang_done ? 'cleared' : 'NOT CLEARED';
      // the passage: Bell Lane to Canal Street, and back
      BOT.path([[3, -72.6]]); BOT.go(3, -74.2, { until: () => SC.world.areaId === 'canal' }); BOT.wait(1.2); BOT.taps();
      r.passageOut = SC.world.areaId === 'canal' ? [pl.pos.x, pl.pos.z].map(v => +v.toFixed(1)).join(',') : 'STILL ' + SC.world.areaId;
      BOT.go(15, -14.8, { tol: 0.6 }); BOT.use(); BOT.wait(1.2); BOT.taps(); r.passageBack = SC.world.areaId;
      r.side = document.querySelectorAll ? (SC.story.openBoard(), BOT.step(2), (document.querySelector('.nb') || {}).textContent || '').match(/ON THE SIDE[^]*?Mind|ON THE SIDE[^]*?market\./) ? 'listed' : 'NOT LISTED' : '';
      if (SC.ui.menuOpen) SC.ui.menuFns.x(); BOT.step(2);
      return { r, log: BOT.log, hpLow: Math.round(BOT.hpLow), minD: +BOT.minD.toFixed(2), camWalls: BOT.cam.follow + BOT.cam.cine };
    }, pathId);
    console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const R = out.r, pass = ['won', 'lost'].includes(R.wager1) && ['won', 'lost'].includes(R.wager2) && ['won', 'lost'].includes(R.wager3) && R.robbed > 0 && ['caught', 'got away'].includes(R.pickpocket) && R.gangStarted && R.gang === 'cleared'
      && !R.passageOut.startsWith('STILL') && R.passageBack === 'market' && R.side === 'listed' && !errs.length && out.camWalls === 0 && !out.log.some(l => !l.startsWith('ok'));
    console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
  }
  /* TUE=1: Tuesday, from the end of Monday: the Lethe, Otis, the man at the end of the bar, the tab book, the
     confession, and closing time: stand aside (her way), or HISWAY=1 to stand in the door and fight */
  if (process.env.TUE) {
    const out = await ev(a => { const id = a.id;
      const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_grey: 1 };
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'house', at: 'study' }, flags: fl, path: id, rank: 2, echoes: 15, time: 6400, scrip: 150, up: { hp: 2, dmg: 1, well: 1 } }));
      SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); const F = () => SC.flags, r = {};
      SC.story.startTuesday(); BOT.wait(1); BOT.taps(); BOT.wait(2); r.area = SC.world.areaId;
      BOT.path([[-6, 16.4], [-6, 20.5], [-8.6, 25.6], [-11, 27.9]]); BOT.go(-11, 28.6, { tol: 0.4 }); BOT.use('t_otis');
      BOT.path([[-13.6, 27.4]]); BOT.go(-14.4, 27.8, { tol: 0.4 }); BOT.use('c_ghost');
      BOT.path([[-9, 27.6], [-6.4, 27.8], [-6.2, 29.6]]); BOT.go(-6.8, 30.3, { tol: 0.4 }); BOT.use('c_tab');
      BOT.path([[-6.4, 27.8], [-10.4, 27.8]]); BOT.go(-11, 28.6, { tol: 0.4 }); BOT.choice = a.his ? 1 : 0; BOT.use('t_confess');
      let n = 0; while (n++ < 400 && !SC.story.enc && !SC.ui.menuOpen && !F().t_close) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); } BOT.choice = 0;
      r.fought = !!SC.story.enc; if (SC.story.enc) { BOT.fight(300); BOT.wait(2); }
      n = 0; while (n++ < 600 && !SC.ui.menuOpen) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      r.otis = F().otis; r.clues = [F().c_ghost, F().c_tab].every(Boolean); r.endCard = SC.ui.menuOpen && /END OF TUESDAY/.test(document.getElementById('menu').textContent);
      r.stats = { greys: SC.player.stats.greys || 0, hpLow: Math.round(BOT.hpLow) + ' of ' + SC.player.maxHp() };
      return { r, log: BOT.log, minD: +BOT.minD.toFixed(2), camWalls: BOT.cam.follow + BOT.cam.cine };
    }, { id: pathId, his: !!process.env.HISWAY });
    await snap('tue-end');
    console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const R = out.r, pass = R.area === 'block' && R.clues && R.otis === (process.env.HISWAY ? 'saved' : 'taken') && R.fought === !!process.env.HISWAY && R.endCard && !errs.length && out.camWalls === 0 && !out.log.some(l => !l.startsWith('ok'));
    console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
  }
  /* MTX=1: Monday's and Tuesday's side things, played by the bot: the street at dusk, the final notices on three
     doors and Nell's coffee, Monday's wager; then Tuesday's wager at the ferry landing, and Walter Ames's name */
  if (process.env.MTX) {
    const out = await ev(a => { const id = a.id;
      const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, front: 1, knocked: 1, word: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1, sunday: 1, josie_note: 1, hask_ok: 1, key: 1, hask_done: 1, pruitt_done: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, v_canal: 1, v_market: 1, v_chapel: 1, v_diner: 1, tip_usher: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, wager_seen: 1, wager_1: 1, wager_2: 1, wager_3: 1 };
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: id, rank: 2, echoes: 14, time: 5400, scrip: 150, up: { hp: 2, dmg: 1, well: 1 } }));
      SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); const F = () => SC.flags, r = {}, pl = SC.player;
      const wager = (n, at, pick) => { BOT.go(at[0], at[1], { tol: 0.5 }); SC.input.press('interact'); BOT.step(3); if (!SC.ui.menuOpen || !SC.ui.menuFns.w) return 'NO WAGER BUTTON';
        SC.ui.menuFns.w(); BOT.step(2); BOT.choice = pick; let k = 0; while (k++ < 60 && SC.ui.blocking()) BOT.taps();
        if (!(SC.story.enc && SC.story.enc.id === 'wager')) return 'DID NOT START'; BOT.fight(200); BOT.wait(3);
        BOT.choice = 0; return F()['wager_' + n] ? 'won' : F().wager_lost ? 'lost' : 'NEITHER'; };
      // Monday at dusk: two pairs on the way to Nell's
      SC.story.startMonday(); BOT.wait(1); BOT.taps(); BOT.wait(2);
      BOT.path([[-6.4, 12.6], [-2, 12.4], [-6.4, 12.4], [-9.4, 13.4]]); BOT.wait(8); r.dusk = Object.keys(F()).filter(k => /^heard_m/.test(k)).join(' ');
      BOT.path([[-12, 9.6], [-14.2, 9.2]]); BOT.use('m_nell'); r.streetEmptied = SC.story.talkers ? SC.story.talkers.length : 'n/a'; BOT.fight(300); BOT.wait(2);
      const c = SC.story.cardAt || [-14, 11.6]; BOT.go(c[0], c[1], { tol: 0.8 }); BOT.use('c_card'); let n = 0; while (n++ < 400 && !F().midnight) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); } BOT.wait(2); BOT.taps();
      // the notices: the Owl, the bridge cabin, over the lift bridge and along the north bank to the lockhouse
      BOT.path([[-20, 11.4], [-30, 13.6]]); BOT.go(-32, 14.4, { tol: 0.5 }); BOT.use('mn_owl');
      BOT.path([[-27, 9], [-22.5, 7.6]]); BOT.go(-21.6, 7.2, { tol: 0.5 }); BOT.use('mn_cab');
      BOT.path([[-27, 7.2], [-27, 0], [-27, -6], [-17, -10], [0, -10], [17.5, -9.6], [30, -10], [34, -12.6]]); BOT.go(35, -13.8, { tol: 0.5 }); BOT.use('mn_lock');
      r.notices = !!F().m_notices;
      BOT.path([[30, -10], [24, -7], [24, 0], [24, 6], [10, 9], [-6, 10.6], [-13.6, 9.4]]); BOT.go(-14.8, 9.0, { tol: 0.5 }); BOT.use('m_notices_done'); r.nell = !!F().m_notices_done;
      r.mWager = wager(4, [-9.2, 9.4], 3);
      // Tuesday: the Lethe first, for the man at the end of the bar
      F().m_patrol = F().m_door = F().m_met = F().m_deal = F().v_hill = 1; F().deal = 'took';
      SC.story.startTuesday(); BOT.wait(1); BOT.taps(); BOT.wait(2);
      BOT.path([[-6, 16.4], [-6, 20.5], [-8.6, 25.6], [-11, 27.9]]); BOT.go(-11, 28.6, { tol: 0.4 }); BOT.use('t_otis');
      BOT.path([[-13.6, 27.4]]); BOT.go(-14.4, 27.8, { tol: 0.4 }); BOT.use('c_ghost');
      BOT.path([[-9, 26], [-8.6, 25.6], [-6, 20.5], [-6, 16.4], [-6, 13], [6, 12], [20, 11.5], [32, 12.6], [44, 12]]);
      r.tWager = wager(5, [47.3, 9.25], 0);
      BOT.path([[47, 13.6], [51, 13.6], [52.6, 12], [56, 12], [61.5, 12]]); BOT.go(63.4, 12, { tol: 0.4 }); BOT.use('t_name');
      BOT.path([[56, 12], [52.6, 12], [51, 13.6], [47, 13.6], [44, 12], [32, 12.6], [20, 11.5], [6, 12], [-6, 13], [-6, 16.4], [-6, 20.5], [-8.6, 25.6], [-13.6, 27.4]]); BOT.go(-14.4, 27.8, { tol: 0.4 });
      const s0 = pl.scrip; BOT.use('t_ames'); r.ames = !!F().t_ames; r.silver = pl.scrip - s0;
      SC.story.openBoard(); BOT.step(2); const nb = (document.querySelector('.nb') || {}).textContent || ''; r.board = ['FINAL NOTICES', 'THE MAN AT THE END OF THE BAR', 'Last Orders'].filter(t => nb.includes(t)).length; if (SC.ui.menuOpen) SC.ui.menuFns.x(); BOT.step(2);
      return { r, log: BOT.log, hpLow: Math.round(BOT.hpLow), minD: +BOT.minD.toFixed(2), camWalls: BOT.cam.follow + BOT.cam.cine };
    }, { id: pathId });
    await snap('mtx-end');
    console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const R = out.r, pass = R.dusk.split(' ').filter(Boolean).length >= 1 && R.notices && R.nell && ['won', 'lost'].includes(R.mWager) && ['won', 'lost'].includes(R.tWager) && R.ames && R.silver === 25 && R.board === 3 && !errs.length && out.camWalls === 0 && !out.log.some(l => !l.startsWith('ok'));
    console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
  }
  /* MON=1: Monday's opening, from the end of Sunday: ON TO MONDAY, Nell's stall, the grey men, the card, midnight,
     the stair in the west wall, up the Rise, the patrol on the second landing, the gate, and the door at the top */
  if (process.env.MON) {
    const out = await ev(a => { const id = a.id;
      const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, front: 1, knocked: 1, word: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1, sunday: 1, josie_note: 1, hask_ok: 1, key: 1, hask_done: 1, pruitt_done: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: a.gave ? 0 : 1, gave: a.gave ? 1 : 0, v_canal: 1, v_market: 1, v_chapel: 1, v_diner: 1, tip_usher: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, rum_names: 1, rum_bank: 1, rum_judge: 1, rum_captain: 1, rum_devil: 1 };
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: id, rank: 2, echoes: 14, time: 5400, scrip: 150, up: { hp: 2, dmg: 1, well: 1 } }));
      SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); const F = () => SC.flags, r = {};
      const said = []; const b0 = SC.ui.barks; SC.ui.barks = function (list) { list.forEach(b => { if (b.voice === 'grey') said.push(b.text); }); return b0.apply(this, arguments); };
      SC.story.startMonday(); BOT.wait(1); BOT.taps(); BOT.wait(2); r.dusk = SC.gfx.tod.id;
      BOT.path([[-12, 9.6], [-14.2, 9.2]]); BOT.use('m_nell'); r.fightStarted = !!(SC.story.enc && SC.story.enc.id === 'grey1');
      BOT.fight(300); BOT.wait(2); r.greyDone = !!F().m_grey;
      const c = SC.story.cardAt || [-14, 11.6]; BOT.go(c[0], c[1], { tol: 0.8 }); BOT.use('c_card'); let n = 0; while (n++ < 400 && !F().midnight) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); } BOT.wait(2); BOT.taps();
      r.midnight = !!F().midnight;
      BOT.path([[-20, 11.4], [-30, 11.6], [-38.6, 12]]); BOT.go(-40.6, 12, { until: () => SC.world.areaId === 'hill' }); BOT.wait(1.5); BOT.taps(); r.hill = SC.world.areaId;
      BOT.path([[0, 26], [0, 12], [0, 6], [6, 5], [12, 5], [22, 5], [27, 5]]); BOT.go(30, 2, { until: () => !!SC.story.enc }); n = 0; while (n++ < 100 && !SC.story.enc) BOT.step(2);
      r.patrolStarted = !!F().m_patrol_seen; BOT.fight(300); BOT.wait(2); BOT.taps(); BOT.wait(2); BOT.taps(); r.gate = !!F().m_patrol;
      BOT.path([[30, -3], [29, -9], [24, -9], [14, -9], [6, -9], [0, -9], [-3, -12], [-3, -16.6]]); BOT.go(-3, -17.6, { tol: 0.5 }); BOT.use('m_door');
      n = 0; while (n++ < 400 && SC.world.areaId !== 'house') { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); } BOT.wait(1.5); BOT.taps(); r.house = SC.world.areaId;
      // up the stairs, and every question before her terms
      BOT.path([[0, 5], [0, -1], [0, -9], [0, -12], [0, -14.6]]); BOT.choice = a.refuse ? 1 : 0; BOT.use('m_met'); BOT.choice = 0;
      n = 0; while (n++ < 900 && !SC.ui.menuOpen) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(2); }
      r.deal = SC.flags.deal; r.first = !!SC.flags.c_first; r.greySaid = said.length + ': ' + said.slice(0, 4).join(' / '); SC.ui.barks = b0;
      r.endCard = SC.ui.menuOpen && /END OF MONDAY/.test(document.getElementById('menu').textContent);
      r.stats = { greys: SC.player.stats.greys || 0, blocked: SC.player.stats.blocked || 0, hpLow: Math.round(BOT.hpLow) + ' of ' + SC.player.maxHp(), chances: SC.player.stats.chances || 0 };
      return { r, log: BOT.log, minD: +BOT.minD.toFixed(2), camWalls: BOT.cam.follow + BOT.cam.cine, off: BOT.off, frames: BOT.total };
    }, { id: pathId, gave: !!process.env.GAVE, refuse: !!process.env.REFUSE });
    await snap('mon-end');
    console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const R = out.r, pass = R.dusk === 'monday' && R.fightStarted && R.greyDone && R.midnight && R.hill === 'hill' && R.patrolStarted && R.gate && R.house === 'house' && R.deal && R.first && R.endCard && !errs.length && out.camWalls === 0 && out.minD >= 1.2 && !out.log.some(l => !l.startsWith('ok'));
    console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
  }
  /* WANDER=1: how much of the street's talk a person hears just by walking about. A Saturday, twice round: Canal
     Street past its three pairs, under the arches to the market, past its two pairs and down into Bell Lane, and back */
  if (process.env.WANDER) {
    const out = await ev(id => {
      const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, v_canal: 1, v_market: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, rum_captain: 1, rum_devil: 1 };
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: id, rank: 1, echoes: 1, time: 600, scrip: 40, up: {} }));
      SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); const F = () => SC.flags, r = { rounds: [] };
      const count = () => ({ rumours: Object.keys(F()).filter(k => k.startsWith('rum_')).length, heard: Object.keys(F()).filter(k => k.startsWith('heard_')).length });
      for (let round = 0; round < 2; round++) {
        if (SC.world.areaId !== 'canal') { BOT.log.push('not on Canal Street at the start of round ' + round); break; }
        BOT.path([[-9.2, 11.4], [-6, 11.2], [2, 11.2], [-6, 11.2], [-9.6, 12.6], [-20, 11.4], [-34, 11.6], [-38, 11.6], [-27, 9.5]]); BOT.wait(6);
        BOT.path([[-27, 7.2], [-27, 0], [-27, -6], [-17, -12.4], [-17, -16]]); BOT.go(-17, -19, { until: () => SC.world.areaId === 'market' }); BOT.wait(1.2); BOT.taps();
        BOT.path([[0, -10], [1.0, -20.5], [0.6, -24], [-1.2, -36.5], [-1.2, -40], [1.8, -50], [1.8, -56], [1.0, -60], [-3.2, -61.5]]); BOT.wait(9);
        BOT.path([[1.0, -60], [1.8, -50], [1.8, -40], [0.6, -24], [0.6, -2]]); BOT.go(0, 2.2, { until: () => SC.world.areaId === 'canal' }); BOT.wait(1.2); BOT.taps();
        BOT.path([[-17, -12.4], [-27, -6], [-27, 0], [-27, 7.2], [-27, 11.4], [-9.2, 11.4]]); BOT.wait(2);
        r.rounds.push(count());
      }
      r.which = Object.keys(F()).filter(k => k.startsWith('rum_')).map(k => k.slice(4)).join(' ');
      return { r, log: BOT.log };
    }, pathId);
    console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const pass = out.r.rounds.length === 2 && !errs.length && !out.log.some(l => !l.startsWith('ok'));
    console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
  }
  /* FEXTRAS=1: Friday's optional extras, from a save at the ferry landing mark: Tally's three Friday wagers, the
     townsfolk talking along Ferry Street, Brother Cask's collectors at the west end, and the fire escape they leave down */
  if (process.env.FEXTRAS) {
    const out = await ev(id => {
      const fl = { intro: 1, path: id, e_alley: 1, clue_casings: 1, clue_otis: 1, e_street: 1, clue_runner: 1, clue_bike: 1, v_landing: 1, ch_1: 1, ch_2: 1, co_intro: 1, co_fight: 1, tip_scrip: 1, tip_climb: 1, tip_board: 1 };
      localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'landing', flags: fl, path: id, rank: 1, echoes: 3, time: 900, scrip: 60, up: { hp: 1 } }));
      SC.ui.closeMenu(); SC.story.load(); BOT.step(10); BOT.taps(); const F = () => SC.flags, r = {}, pl = SC.player;
      const wager = n => { BOT.go(47.3, 9.25, { tol: 0.5 }); SC.input.press('interact'); BOT.step(3); if (!SC.ui.menuOpen || !SC.ui.menuFns.w) return 'NO WAGER BUTTON';
        SC.ui.menuFns.w(); BOT.step(2); BOT.choice = n - 1; let k = 0; while (k++ < 60 && SC.ui.blocking()) BOT.taps(); BOT.choice = 0;
        if (!(SC.story.enc && SC.story.enc.id === 'wager')) return 'DID NOT START'; BOT.fight(200); BOT.wait(3);
        return F()['fw_' + n] ? 'won' : F().fw_lost ? 'lost' : 'NEITHER'; };
      r.wager1 = wager(1); if (!F().fw_1) F().fw_1 = 1; r.scripAfter1 = pl.scrip;
      r.wager2 = wager(2); if (!F().fw_2) F().fw_2 = 1; r.wager3 = wager(3); r.favour = Object.keys(SC.up).map(k => k + SC.up[k]).join(' ');
      // along Ferry Street, past every pair, then back past them all again
      const heard = () => Object.keys(F()).filter(k => k.startsWith('fh_'));
      const walk = () => { BOT.path([[40, 12], [32, 12.6], [29, 11.6], [20, 11.5], [6, 12], [-6, 12.4], [-11.4, 12.2], [-20, 12.4]]); BOT.wait(9); BOT.path([[-6, 12.4], [6, 12], [20, 11.5], [29, 11.6], [32, 12.6], [45, 12]]); BOT.wait(9); };
      walk(); r.heardFirst = heard().join(' '); walk(); r.heardAll = heard().join(' ');
      // Brother Cask's collectors at the west end
      const scrip0 = pl.scrip; BOT.path([[20, 11.5], [0, 12], [-20, 12.4]]); BOT.go(-29, 12.4, { until: () => !!SC.story.enc }); let n = 0; while (n++ < 200 && !SC.story.enc) BOT.step(2);
      r.collStarted = !!F().coll_seen; r.caskNamed = false; n = 0; while (n++ < 300 && SC.story.enc && SC.story.enc.wave < 1) { BOT.fight(1); }
      BOT.fight(300); BOT.wait(2); BOT.taps(); r.coll = F().coll_done ? 'cleared' : 'NOT CLEARED'; r.collPaid = pl.scrip - scrip0;
      // and up the fire escape they left down
      BOT.climb(-38, 17.6, 11); r.roofY = +pl.pos.y.toFixed(2);
      return { r, log: BOT.log, hpLow: Math.round(BOT.hpLow), minD: +BOT.minD.toFixed(2), camWalls: BOT.cam.follow + BOT.cam.cine };
    }, pathId);
    console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
    const R = out.r, pass = ['won', 'lost'].includes(R.wager1) && ['won', 'lost'].includes(R.wager2) && ['won', 'lost'].includes(R.wager3) && R.heardFirst.split(' ').length >= 3 && R.heardAll.split(' ').length > R.heardFirst.split(' ').length
      && R.collStarted && R.coll === 'cleared' && R.collPaid >= 50 && R.roofY > 10.5 && !errs.length && out.camWalls === 0 && !out.log.some(l => !l.startsWith('ok') && !l.startsWith('CLIMB'));
    console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
  }
  await ev(() => { SC.ui.menuFns.n(); SC.ui.menuFns.g(); BOT.step(2); }); await snap('p01-opening-page');
  // the opening: the set-up page, up off the street, into the alley, the three shots, the death page, Mr. Tally
  // (a comic page turns on the wall clock, a quarter of a second a panel, so those taps wait in real time)
  const turnPage = async () => { for (let i = 0; i < 14; i++) { const open = await page.evaluate(() => { if (SC.ui.pg) { SC.ui.tap(); BOT.step(4); } return !!SC.ui.pg; }); if (!open) break; await page.waitForTimeout(270); } };
  await turnPage();
  await ev(() => { let n = 0; while (n++ < 400 && !(SC.player.control && SC.story.pro && SC.story.pro.step === 'run')) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(9); } else BOT.step(3); }
    if (!SC.story.pro) BOT.log.push('OPENING did not start'); }); await snap('p02-street');
  await ev(() => { BOT.path([[1.5, 13.5], [0.2, 19.5]]); BOT.go(0.3, 36.5, { until: () => !SC.player.control, max: 500 }); BOT.step(100); }); await snap('p03-three-shots');
  await ev(() => { let n = 0; while (n++ < 900 && !SC.ui.pg) BOT.step(3); }); await snap('p04-death-page');
  await turnPage();
  await ev(() => { let n = 0; while (n++ < 900 && !SC.flags.intro) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(9); } else BOT.step(3); } if (!SC.flags.intro) BOT.log.push('OPENING did not finish'); BOT.wait(1.2); BOT.mark('intro'); }); await snap('p05-control');
  await ev(() => { BOT.go(1.5, 39.4); SC.input.press('interact'); BOT.step(3); let n = 0; while (!SC.echo.on && n++ < 400) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } BOT.wait(2.3); }); await snap('p05b-echo-alley');
  await ev(() => { let n = 0; while (n++ < 3000 && (SC.ui.blocking() || SC.echo.on || !SC.player.control)) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } if (!SC.flags.clue_casings) BOT.log.push('CASINGS not set');
    BOT.go(0, 34.3); SC.input.press('interact'); BOT.step(3); }); await snap('p06-paths');
  await ev(id => { SC.ui.menuFns[id](); BOT.wait(1.2); }, pathId); await snap('p07-bargain');
  await ev(() => { BOT.wait(2.2); BOT.mark('path'); BOT.step(40); }); await snap('p08-first-fight');
  await ev(() => { BOT.fight(); BOT.mark('alley'); BOT.choice = 0; if (!SC.world.van.on) BOT.log.push('VAN is not across the alley'); BOT.go(-1.6, 27.0); BOT.use('clue_otis');
    BOT.path([[-1.5, 26], [-5.5, 26], [-10, 26.5], [-13.4, 23.6], [-13.4, 21.9]]); BOT.use('mq_josie');
    BOT.path([[-13.4, 23.6], [-16.3, 25.6]]); BOT.use('clue_photowall'); BOT.path([[-17, 28.7], [-20, 28.7], [-22.4, 27.6], [-23.2, 30.7]]); BOT.use('safe');
    BOT.path([[-19, 28.7], [-8, 26], [-2.5, 26], [0.3, 26], [0.3, 36]]); BOT.mark('lethe iou=' + BOT.iou() + ' scrip=' + SC.player.scrip); BOT.climb(-2.7, 37.8, 11); }); await snap('p09-roof-west');
  await ev(() => { BOT.go(-14, 38.0); BOT.use('ruth_met'); BOT.path([[-25, 30], [-40, 21.5]]); BOT.path([[-20, 44], [-6, 44], [-3.6, 44]]); }); await snap('p10-plank');
  // down into the alley again, then the way the night goes now: in at the Lethe's side door, out at its front door
  await ev(() => { BOT.path([[5, 44], [20, 44.5], [36, 44.5], [40, 47], [20, 24], [6, 20.8]]); BOT.use(); if (SC.player.pos.y > 0.3) BOT.log.push('EAST LADDER did not bring us down');
    BOT.mark('rooftop detour iou=' + BOT.iou() + ' scrip=' + SC.player.scrip); BOT.path([[0.3, 26], [-2.5, 26], [-5.5, 25], [-6, 20.5]]); BOT.go(-6, 16.6, { until: () => !!SC.story.runner }); BOT.step(20);
    if (!SC.story.runner) BOT.log.push('LOOKOUT did not run'); }); await snap('p11-street');
  await ev(() => { BOT.mark('chase ' + BOT.chase()); BOT.go(9.2, 13.4); BOT.use('clue_bike');
    BOT.path([[20, 11], [38, 12], [45, 12], [47.3, 9.4]]); BOT.cross(['hp']); BOT.mark('landing crossing up=' + JSON.stringify(SC.up) + ' scrip=' + SC.player.scrip);
    BOT.path([[46.4, 13.2], [51, 14.4], [53, 12]]); BOT.go(58.5, 12, { until: () => !!SC.story.enc }); BOT.step(40); BOT.fight(); BOT.mark('pier waves=' + (SC.story.enc0 || ''));
    BOT.path([[63, 12], [64.2, 9.6]]); BOT.use('clue_manifest'); BOT.path([[64.2, 15.8], [63, 12], [53, 12], [51, 14.4], [46.4, 13.2], [45, 12], [39.2, 17.2], [45, 12]]); }); await snap('p12-landing');
  // the quay, Salt Lane and the satchel, then the yard from the river side
  await ev(() => { BOT.path([[47.2, 8], [47.3, 3], [48, -3]]); }); await snap('p12b-quay');
  await ev(() => { BOT.path([[48, -8.5], [44, -8.5], [41.4, -7.9]]); BOT.use('clue_photo'); BOT.go(42.6, -8.5); BOT.cross(['dmg', 'well']); BOT.mark('lane crossing up=' + JSON.stringify(SC.up) + ' scrip=' + SC.player.scrip);
    BOT.go(33, -8.5); BOT.go(26.5, -8.5, { until: () => !!SC.story.enc }); BOT.step(50); }); await snap('p13-yard');
  await ev(() => { BOT.fight(); BOT.mark('yard'); let n = 0; while (!SC.flags.seen_red && n++ < 900) { if (SC.ui.blocking()) BOT.taps(); else BOT.step(1); } }); await snap('p13b-watched');
  await ev(() => { BOT.wait(4.5); BOT.taps(); BOT.wait(3.5); BOT.taps(); if (!SC.flags.seen_red) BOT.log.push('RED was not seen');
    BOT.go(20, -8); BOT.go(11.9, -15); BOT.use('clue_masks'); BOT.path([[20, -8], [22.6, -6], [22.6, 1.3], [25.2, 0.8]]); BOT.climb(25.2, 0.7, 5.2); BOT.path([[27.4, -1.6], [29.2, -1.6], [25.2, -1.6]]); BOT.use(); if (SC.player.pos.y > 0.3) BOT.log.push('YARD LADDER did not bring us down');
    if (!SC.flags.locket) BOT.log.push('NO LOCKET'); BOT.path([[22.6, 1.3], [18, 4.4]]); BOT.use('gate'); BOT.wait(1.6); }); await snap('p14-gate');
  // the gate is a short cut now: back to Ruth with her locket, through the bar, and back again
  await ev(() => { BOT.path([[18, 8], [6, 12], [-6, 16.4], [-6, 20.5], [-5.5, 25], [-2.5, 26], [0.3, 26], [0, 33]]); BOT.climb(-2.7, 37.8, 11); BOT.go(-14, 38.0); BOT.use('ruth_done'); BOT.wait(1.2); }); await snap('p15-ruth');
  await ev(() => { BOT.go(-5.3, 37.8); BOT.use(); BOT.path([[0, 30], [0.3, 26], [-2.5, 26], [-5.5, 25], [-6, 20.5], [-6, 16.4], [6, 12], [18, 8], [18, 3], [20, -8], [26, -12], [28, -20.6]]); BOT.climb(28, -21.2, 7.6);
    BOT.path([[27, -36], [27, -38.5]]); BOT.use('clue_hideout'); BOT.path([[24, -30], [23.9, -27.5]]); BOT.use('radio_heard'); BOT.path([[29, -31], [29.0, -33]]); BOT.use('echo_josie'); BOT.go(30.8, -24.2); BOT.mark('josie room iou=' + BOT.iou()); }); await snap('p16-room');
  await ev(() => { BOT.path([[26, -29], [23.2, -31]]); BOT.climb(22.6, -31, 11); BOT.step(50); }); await snap('p17-meridian-roof');
  await ev(() => { BOT.fight(); BOT.mark('meridian roof'); BOT.path([[10, -34.2], [-1, -34.2], [-6, -34.2]]); BOT.wait(0.5); BOT.taps(); BOT.go(-13.5, -34.2, { until: () => !!SC.story.enc }); BOT.step(50); }); await snap('p18-pigeon-roof');
  await ev(() => { BOT.fight(); BOT.mark('pigeon roof'); BOT.go(-24.5, -29.6); BOT.go(-27.3, -26.7); BOT.use('clue_loft');
    BOT.path([[-27.5, -30], [-31, -38], [-31, -45.1], [-31, -38], [-26.6, -30.4], [-26, -24], [-26, -21]]); BOT.go(-26, -15.5, { until: () => !SC.player.control }); BOT.wait(1.6); }); await snap('p19-look-down');
  await ev(() => { BOT.taps(); BOT.wait(1.2); if (!SC.flags.sky_seen) BOT.log.push('LOOK DOWN did not play'); BOT.path([[-22.4, -9], [-21.5, 1.4]]); BOT.cross(['dmg', 'due', 'word', 'hp'], true); BOT.mark('tally asked ' + BOT.asked); BOT.mark('roof crossing up=' + JSON.stringify(SC.up));
    BOT.go(-26, 3.3); SC.input.press('interact'); BOT.step(20); }); await snap('p20-skylight');
  await ev(() => { let n = 0; while (n++ < 400 && !SC.player.control) BOT.step(1); BOT.wait(1.5); if (!SC.flags.sky || SC.player.pos.y > 4.3) BOT.log.push('DROP did not land in the office: y ' + SC.player.pos.y.toFixed(1)); BOT.mark('through the skylight');
    BOT.go(-26.6, -8.7); SC.input.press('interact'); BOT.step(3); n = 0; while (!SC.echo.on && n++ < 400) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } BOT.wait(2.5); }); await snap('p21-echo-office');
  await ev(() => { let n = 0; while (n++ < 3000 && (SC.ui.blocking() || SC.echo.on || !SC.player.control)) { if (SC.ui.blocking()) { SC.ui.tap(); BOT.step(8); } else BOT.step(1); } if (!SC.flags.ledger) BOT.log.push('LEDGER not set');
    BOT.go(-27.6, -10.9); BOT.use('clue_docket'); BOT.choice = 2; BOT.go(-26.5, -3); BOT.wait(0.6); BOT.taps(); BOT.mark('nell ' + SC.flags.nell_mood);
    BOT.path([[-22.9, -18.2], [-17, -18.2]]); BOT.go(-13.6, -18.2, { tol: 0.6 }); BOT.use("hatch"); BOT.wait(1.2); BOT.path([[-17, -18.2], [-22.9, -18.2], [-26.5, -3]]);
    BOT.boardRes = BOT.board([['casings', 'ledger'], ['bike', 'masks'], ['loft', 'ledger'], ['otis', 'photo'], ['ruth', 'masks'], ['docket', 'otis'], ['warning', 'ledger'], ['runner', 'photo'], ['tally', 'photo'], ['red', 'runner'], ['photowall', 'photo'], ['manifest', 'loft'], ['hideout', 'runner'], ['casings', 'bike']]); BOT.mark('board scrip=' + SC.player.scrip);
    BOT.go(-23.5, 3.7); }); await snap('p22-gallery');
  await ev(() => { BOT.go(-13.4, 3.7, { until: () => !SC.player.control }); BOT.wait(1.2); }); await snap('p23-boss-intro');
  await ev(() => { BOT.taps(); BOT.wait(1.5); let n = 0; while (SC.story.enc && n++ < 250) BOT.step(1); }); await snap('p24-boss');
  await ev(() => { BOT.fight(400); BOT.mark('boss'); BOT.wait(2.5); BOT.taps(); BOT.wait(1.5); });
  // story pages only take a tap every quarter second of real time, so page through them from out here
  for (let i = 0; i < 40; i++) {
    const busy = await ev(() => SC.ui.blocking() && !SC.ui.menuOpen);
    if (!busy) { if (await ev(() => SC.ui.menuOpen)) break; await ev(() => BOT.wait(0.5)); continue; }
    if (i === 3) await snap('p25-cliffhanger');
    await ev(() => { SC.ui.tap(); BOT.step(6); }); await page.waitForTimeout(280);
  }
  let res = await ev(() => {
    BOT.wait(1);
    return { pad: BOT.pad ? { device: SC.input.device, kind: SC.input.padKind, rumbles: BOT.pad.rumbles, cant: BOT.pad.cant } : null, route: BOT.route, camWalls: BOT.cam, board: BOT.boardRes, deds: Object.keys(SC.flags).filter(k => k.startsWith('ded_')).length, pages: BOT.pages, calls: Object.keys(SC.flags).filter(k => k.startsWith('call_')).join(' '), iou: BOT.iou(), scrip: SC.player.scrip, up: SC.up, ruth: !!SC.flags.ruth_done, log: BOT.log, minD: +BOT.minD.toFixed(2), minAt: BOT.minAt, offscreenFrames: BOT.off, offAt: BOT.offAt, followFrames: BOT.total, hpLow: Math.round(BOT.hpLow), flags: Object.keys(SC.flags).join(' '), ended: !!SC.story.done, menu: SC.ui.menuOpen, clock: Math.round(BOT.frames / 30), stats: SC.player.stats, rank: SC.player.rank };
  });
  await snap('p26-end');
  // ON TO SATURDAY: the same page goes on into the weekend, Dez and all, with no reload
  res.onward = await ev(() => { if (!SC.ui.menuFns || !SC.ui.menuFns.p) return { weekend: false, note: 'no end menu' }; const path = SC.player.path, scrip = SC.player.scrip; window.__still = 1; SC.ui.menuFns.p(); BOT.step(45);
    return { weekend: SC.story === SC.story2 && SC.world.areaId === 'block' && (!!SC.ui.pg || SC.cine.active()), samePage: window.__still === 1, path: SC.player.path === path ? path : 'CHANGED', scripKept: SC.player.scrip >= Math.min(40, scrip), act: localStorage.getItem('second-chance-act') }; });
  if (process.env.ROUTE) require('fs').writeFileSync(path.join(__dirname, 'route.json'), JSON.stringify(res.route));
  res.routePoints = res.route.length; delete res.route;
  console.log(JSON.stringify(res, null, 1));
  console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no console errors');
  const pass = res.ended && res.deds >= 12 && res.pages >= 2 && res.onward.weekend && res.onward.samePage && res.onward.path !== 'CHANGED' && res.onward.scripKept && !errs.length && res.minD >= 1.2 && res.offscreenFrames / Math.max(1, res.followFrames) < 0.01 && !res.log.some(l => !l.startsWith('ok')) && (!res.pad || (res.pad.device === 'pad' && !res.pad.cant.length)) && res.camWalls.follow + res.camWalls.cine === 0;
  if (process.env.FULL) { console.log('FRIDAY ' + (pass ? 'PASS' : 'FAIL') + ', on into the weekend'); await weekend(true, { pass }); }
  console.log(pass ? 'PASS' : 'FAIL');
  await browser.close(); process.exit(pass ? 0 : 1);
})();
