// Every game mode, driven by one kind of input at a time: keyboard, keyboard + mouse, Xbox pad, a generic
// (non-standard) pad, and touch. State is set up by script; every step forward has to come from the device.
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
const URL = GAME;
const fake = (kind) => {
  const std = kind === 'xbox';
  const mk = () => ({ id: std ? 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)' : 'USB Gamepad (Vendor: 0079 Product: 0011)',
    index: 0, connected: true, mapping: std ? 'standard' : '', timestamp: 0,
    buttons: Array.from({ length: std ? 17 : 12 }, () => ({ pressed: false, value: 0, touched: false })), axes: std ? [0, 0, 0, 0] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 1.2857] });
  window.__pad = mk(); window.__on = true;
  navigator.getGamepads = () => [window.__on ? window.__pad : null, null, null, null];
};
const DEV = ['keys', 'mouse', 'xbox', 'generic', 'touch', 'portrait'];
(async () => {
  const b = await chromium.launch();
  const results = {};
  for (const D of (process.argv[2] ? process.argv[2].split(',') : DEV)) {
    const isT = D === 'touch' || D === 'portrait';
    const ctx = await b.newContext(isT ? { ...devices[D === 'portrait' ? 'iPhone 13' : 'iPhone 13 landscape'] } : { viewport: { width: 960, height: 540 } });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    if (D === 'xbox' || D === 'generic') await pg.addInitScript(fake, D);
    await pg.goto(URL); await pg.waitForTimeout(700);
    if (D === 'xbox' || D === 'generic') await pg.evaluate(() => { const e = new Event('gamepadconnected'); window.dispatchEvent(e); });
    const box = await pg.locator('#c').boundingBox();
    const W = ms => pg.waitForTimeout(ms);
    const ev = (f, a) => pg.evaluate(f, a);
    const res = []; const ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); };
    // ---- the device's verbs ----
    const KEY = { jump: 'z', ok: 'z', back: 'Escape', start: 'Enter', throw: 'x', btn: 'c', left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
    const XB = { jump: 0, ok: 0, back: 1, start: 9, throw: 2, btn: 1, left: 14, right: 15, up: 12, down: 13 };
    const GEN = { jump: 0, ok: 0, back: 1, start: 9, throw: 2, btn: 1 };
    const HAT = { up: -1, right: -0.4286, down: 0.1429, left: 0.7143 };
    const canvasXY = (x, y) => [box.x + x / 480 * box.width, box.y + y / 270 * box.height];
    const click = async (x, y) => { const [X, Y] = canvasXY(x, y); if (isT) await pg.touchscreen.tap(X, Y); else await pg.mouse.click(X, Y); await W(90); };
    const hover = async (x, y) => { const [X, Y] = canvasXY(x, y); await pg.mouse.move(X, Y); await W(60); };
    const tapEl = async (sel, ms = 80) => {
      const bb = await pg.locator(sel).boundingBox(); if (!bb) throw new Error('no ' + sel);
      const X = bb.x + bb.width / 2, Y = bb.y + bb.height / 2;
      // pointer events with pointerType touch, held for ms
      await pg.evaluate(([sel, X, Y, ms]) => new Promise(r => { const el = document.querySelector(sel);
        const o = { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: X, clientY: Y, isPrimary: true };
        el.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { el.dispatchEvent(new PointerEvent('pointerup', o)); r(); }, ms); }), [sel, X, Y, ms]);
      await W(60);
    };
    const dpadHold = async (dir, ms) => {
      const bb = await pg.locator('#dpad').boundingBox(); const X = bb.x + bb.width / 2 + (dir === 'left' ? -40 : dir === 'right' ? 40 : 0), Y = bb.y + bb.height / 2 + (dir === 'up' ? -40 : dir === 'down' ? 40 : 0);
      await pg.evaluate(([X, Y, ms]) => new Promise(r => { const el = document.querySelector('#dpad'); const o = { bubbles: true, pointerId: 9, pointerType: 'touch', clientX: X, clientY: Y };
        el.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { el.dispatchEvent(new PointerEvent('pointerup', o)); r(); }, ms); }), [X, Y, ms]);
      await W(60);
    };
    const padSet = async (a, on) => {
      if (D === 'xbox') await ev(([i, on]) => { __pad.buttons[i].pressed = on; __pad.buttons[i].value = on ? 1 : 0; }, [XB[a], on]);
      else if (GEN[a] != null) await ev(([i, on]) => { __pad.buttons[i].pressed = on; __pad.buttons[i].value = on ? 1 : 0; }, [GEN[a], on]);
      else await ev(([v, on]) => { __pad.axes[9] = on ? v : 1.2857; }, [HAT[a], on]);
    };
    // press: the plain way this device does it. In touch, "ok/jump" outside play is a tap on the canvas.
    const press = async (a, ms = 70, where) => {
      if (D === 'keys' || (D === 'mouse' && ['left', 'right', 'up', 'down', 'throw', 'btn', 'jump'].includes(a) && !where)) { await pg.keyboard.down(KEY[a]); await W(ms); await pg.keyboard.up(KEY[a]); await W(60); return; }
      if (D === 'xbox' || D === 'generic') { await padSet(a, true); await W(ms); await padSet(a, false); await W(60); return; }
      if (D === 'mouse') { // menus and scenes by mouse
        if (a === 'back') { const [X, Y] = canvasXY(240, 135); await pg.mouse.click(X, Y, { button: 'right' }); await W(90); return; }
        if (a === 'start') { await pg.keyboard.press('Enter'); await W(80); return; }
        if (where) return click(...where);
        return click(240, 120);
      }
      // touch
      if (a === 'jump' && where !== 'canvas') return tapEl('#bj', ms);
      if (a === 'throw') return tapEl('#bt', ms);
      if (a === 'btn') return tapEl('#bb', ms);
      if (a === 'start') return tapEl('#bs', ms);
      if (a === 'left' || a === 'right') return dpadHold(a, ms);
      if (where && where !== 'canvas') return click(...where);
      return click(240, 120);
    };
    const advance = async () => { if (isT || D === 'mouse') return click(240, 120); return press('jump'); };
    const st = () => ev(() => G.st);
    try {
      // ---- title → files → main ----
      await advance(); await W(100); ok(await st() === 'ui', `${D}: title opens files (${await st()})`);
      if (D === 'mouse') { await hover(80, 140); }
      if (D === 'mouse' || isT) await click(80, 140); else await press('ok');
      await W(100); ok(await ev(() => uiTop() && uiTop().id) === 'main', `${D}: file → main`);
      // ---- main → Continue ----
      if (D === 'mouse' || isT) { const r = await ev(() => uiTop().rects[0]); if (D === 'mouse') await hover(r.x + 20, r.y + r.h / 2); await click(r.x + 20, r.y + r.h / 2); } else await press('ok');
      await W(100); ok(await st() === 'cards', `${D}: Continue → cards (${await st()})`);
      // ---- cards: next, then skip ----
      const i0 = await ev(() => G.cardI); await advance(); await advance(); await advance(); await W(50);
      ok(await ev(() => G.cardI) > i0, `${D}: cards advance (${i0} → ${await ev(() => G.cardI)})`);
      if (D === 'mouse') { const r = await ev(() => CTL.rects.find(q => q.act === 'start')); ok(!!r, `${D}: skip chip present`); if (r) await click(r.x + r.w / 2, 264); }
      else await press('start');
      await W(100); ok(await st() === 'ep', `${D}: skip scene → ep card (${await st()})`);
      await W(400); await advance(); await W(200); ok(await st() === 'play', `${D}: ep card → play (${await st()})`);
      // ---- play: move, jump, throw, button, talk ----
      await W(300);
      const x0 = await ev(() => G.p.x); await press('right', 500); ok(await ev(() => G.p.x) > x0 + 15, `${D}: walks right`);
      const x1 = await ev(() => G.p.x); await press('left', 400); ok(await ev(() => G.p.x) < x1 - 10, `${D}: walks left`);
      await ev(() => { G.p.vy = 0; }); await W(200);
      await press('jump', 120); await W(30); ok(await ev(() => G.p.vy < -0.5 || !G.p.ground), `${D}: jumps`);
      await W(600); await ev(() => { G.p.zuc = 3; }); await press('throw'); ok(await ev(() => G.p.zuc) === 2, `${D}: throws`);
      await ev(() => { G.p.btn = 1; }); await press('btn'); await W(50); ok(await ev(() => G.p.btn) === 0 || await st() !== 'play', `${D}: presses the button`);
      await W(300); await ev(() => { G.st = 'play'; G.flash = 0; });
      // ---- pause and back ----
      await press('start'); await W(60); ok(await st() === 'pause', `${D}: pause (${await st()})`);
      if (isT) { const r = await ev(() => uiTop().rects[0]); await click(r.x + 20, r.y + r.h / 2); }
      else if (D === 'mouse') { const r = await ev(() => uiTop().rects[0]); await hover(r.x + 20, r.y + r.h / 2); await click(r.x + 20, r.y + r.h / 2); }
      else await press('back'); await W(60);
      ok(await st() === 'play', `${D}: resume (${await st()})`);
      // ---- die → respawn ----
      await ev(() => { G.lives = 5; die('spawn'); }); await W(2300); ok(await st() === 'dead', `${D}: dead (${await st()})`);
      await advance(); await W(150); ok(await st() === 'play', `${D}: respawn (${await st()})`);
      // ---- the exit → act card → the run ----
      await ev(() => finishAct()); await W(100); ok(await st() === 'actcard', `${D}: act card`);
      await W(450); await advance(); await W(300);
      let s = await st(); if (s === 'cards') { await press('start'); await W(100); s = await st(); }
      if (s === 'couch') { await press('jump', 70); await W(1300); s = await st(); if (s === 'cards') { await press('start'); await W(100); } }
      if (s === 'wheel') { await advance(); await W(3000); }
      ok(await st() === 'run', `${D}: run act (${await st()})`);
      await W(900);
      const tl = await ev(() => G.run.tl); await press(tl > -1 ? 'left' : 'right'); ok(await ev(() => G.run.tl) !== tl, `${D}: changes lane`);
      await press('jump'); await W(40); ok(await ev(() => G.run.vy > 0 || !G.run.ground), `${D}: run jump`);
      await press('throw'); ok(await ev(() => G.run.spin > 0 || G.run.spinCd > 0), `${D}: run spin`);
      for (let k = 0; k < 40 && !(await ev(() => G.run.ground)); k++) await W(25);
      if (D === 'portrait') await dpadHold('down', 80); else if (D !== 'touch') { await press('down'); } else await press('btn'); ok(await ev(() => G.run.sbuf > 0 || G.run.slide > 0), `${D}: run slide`);
      await press('start'); await W(60); ok(await st() === 'pause', `${D}: pause in run`);
      if (isT || D === 'mouse') await press('start'); else await press('back'); await W(80); ok(await st() === 'run', `${D}: resume run (${await st()})`);
      // ---- couch vote ----
      await ev(() => { G.couch = { q: COUCH[0][0], sel: 0, t: 30, picked: -1 }; G.st = 'couch'; }).catch(() => {});
      if (await st() === 'couch') {
        if (D === 'mouse') { await hover(360, 140); await click(360, 140); } else if (isT) await click(360, 140); else { await press('right'); await press('jump'); }
        ok(await ev(() => G.couch.picked) === 1, `${D}: couch votes B`);
      } else ok(false, `${D}: couch setup`);
      // ---- wheel: walk away, then spin ----
      await ev(() => { G.wheel = { a: 0, v: 0, st: 'ask', t: 40, res: -1 }; G.st = 'wheel'; G.stT = 0; }); await W(100);
      if (D === 'mouse' || isT) { const r = await ev(() => CTL.rects.find(q => q.act === 'back')); ok(!!r, `${D}: walk-away chip`); if (r) await click(r.x + r.w / 2, 264); }
      else await press('back');
      await W(100); ok(await st() !== 'wheel', `${D}: walks away from the wheel (${await st()})`);
      await ev(() => { G.wheel = { a: 0, v: 0, st: 'ask', t: 40, res: -1 }; G.st = 'wheel'; G.stT = 0; }); await W(100);
      await advance(); ok(await ev(() => G.wheel.st) === 'spin', `${D}: spins the wheel`);
      for (let k = 0; k < 40 && await ev(() => G.wheel.st) !== 'done'; k++) await advance();
      await W(1500); ok(await ev(() => G.wheel.st) === 'done', `${D}: wheel stops`); await W(800); await advance(); await W(100);
      ok(['play', 'run'].includes(await st()), `${D}: wheel → back to it (${await st()})`);
      // ---- bonus round ----
      await ev(() => startBonus()); await W(600);
      if (D === 'mouse') { await hover(45 + 135 + 60, 200); await click(45 + 135 + 60, 200); } else if (isT) await click(45 + 135 + 60, 200); else { await press('right'); await press('jump'); }
      ok(await ev(() => G.bonus.res != null || G.bonus.i > 0), `${D}: bonus answer`);
      // ---- CAMERA TWO: the turn ----
      await ev(() => { G.st = 'menu'; startEpisode(0, 3); G.st = ''; G.cardsDone = null; startPlay(); }); await W(200);
      await ev(() => startTurn(1)); await W(1300); await advance(); await W(120); ok(['play', 'run'].includes(await st()), `${D}: camera two rolls (${await st()})`);
      // ---- the end of an episode ----
      await ev(() => { G.st = 'menu'; startEpisode(0, 7); G.st = ''; G.cardsDone = null; startPlay(); finishEpisode(); }); await W(800);
      await advance(); await W(800); ok(await st() === 'nobody', `${D}: clear → nobody (${await st()})`);
      await advance(); await W(200); ok(await st() === 'cards', `${D}: channel six`);
      if (D === 'mouse') { const r = await ev(() => CTL.rects.find(q => q.act === 'start')); if (r) await click(r.x + r.w / 2, 264); } else await press('start');
      await W(200); ok(await st() === 'menu', `${D}: → episode menu (${await st()})`);
      // ---- the menu: pick and back ----
      const m0 = await ev(() => G.menuSel), mx = 18 + 113 * ((m0 + 1) % 2) + 50 - await ev(() => G.menuScroll || 0);
      if (D === 'mouse') { await hover(mx, 150); } else if (isT) await click(mx, 150); else await press(m0 > 0 ? 'left' : 'right');
      ok(await ev(() => G.menuSel) !== m0, `${D}: menu picks (${m0} → ${await ev(() => G.menuSel)})`);
      if (D === 'mouse' || isT) await click(240, 258); else await press('back');
      await W(100); ok(await st() === 'ui', `${D}: menu → main (${await st()})`);
      // ---- credits skip ----
      await ev(() => startCredits()); await W(1200);
      if (D === 'mouse' || isT) await click(240, 135); else await press('start'); await W(200); ok(await st() !== 'credits', `${D}: credits skip (${await st()})`);
    } catch (e) { ok(false, `${D}: threw ${e.message.split('\n')[0]}`); }
    if (errs.length) ok(false, `${D}: page errors ${errs.slice(0, 3).join(' | ')}`);
    await pg.screenshot({ path: `ctl/dev_${D}.png` });
    results[D] = res; await ctx.close();
  }
  for (const D in results) { const f = results[D].filter(r => r.startsWith('FAIL')); console.log(`${D}: ${results[D].length - f.length}/${results[D].length}`); f.forEach(x => console.log('  ' + x)); }
  await b.close();
})();
