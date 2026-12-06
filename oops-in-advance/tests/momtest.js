// play every quick job with real input: once to win (keys, or pad, or touch), once to lose
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
const fake = () => { const mk = () => ({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }); window.__pad = mk(); navigator.getGamepads = () => [window.__pad, null, null, null]; };
const EPOF = { report: 0, pump20: 1, park: 1, plunge: 2, dodge: 3, recount: 3, still: 4, sand: 4, valve: 5, button: 6 };
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const D of ['keys', 'xbox', 'touch']) {
    const ctx = await b.newContext(D === 'touch' ? { ...devices['iPhone 13 landscape'] } : { viewport: { width: 960, height: 540 } });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
    if (D === 'xbox') await pg.addInitScript(fake);
    await pg.goto(GAME); await pg.waitForTimeout(500);
    if (D === 'xbox') await pg.evaluate(() => window.dispatchEvent(new Event('gamepadconnected')));
    const box = await pg.locator('#c').boundingBox();
    const XB = { jump: 0, throw: 2, btn: 1, left: 14, right: 15 }, KEY = { jump: 'z', throw: 'x', btn: 'c', left: 'ArrowLeft', right: 'ArrowRight' }, EL = { jump: '#bj', throw: '#bt', btn: '#bb' };
    const press = async (k) => {
      if (D === 'keys') { await pg.keyboard.down(KEY[k]); await pg.waitForTimeout(34); await pg.keyboard.up(KEY[k]); }
      else if (D === 'xbox') { await pg.evaluate(i => { __pad.buttons[i].pressed = true; __pad.buttons[i].value = 1; }, XB[k]); await pg.waitForTimeout(34); await pg.evaluate(i => { __pad.buttons[i].pressed = false; __pad.buttons[i].value = 0; }, XB[k]); }
      else {
        if (k === 'left' || k === 'right') { const bb = await pg.locator('#dpad').boundingBox(); const X = bb.x + bb.width / 2 + (k === 'left' ? -40 : 40), Y = bb.y + bb.height / 2;
          await pg.evaluate(([X, Y]) => new Promise(r => { const el = document.querySelector('#dpad'), o = { bubbles: true, pointerId: 9, pointerType: 'touch', clientX: X, clientY: Y }; el.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { el.dispatchEvent(new PointerEvent('pointerup', o)); r(); }, 40); }), [X, Y]); }
        else if (k === 'jump') await pg.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.4);
        else { const bb = await pg.locator(EL[k]).boundingBox(); const X = bb.x + bb.width / 2, Y = bb.y + bb.height / 2;
          await pg.evaluate(([s, X, Y]) => new Promise(r => { const el = document.querySelector(s), o = { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: X, clientY: Y }; el.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { el.dispatchEvent(new PointerEvent('pointerup', o)); r(); }, 40); }), [EL[k], X, Y]); }
      }
      await pg.waitForTimeout(30);
    };
    for (const id in EPOF) for (const want of [true, false]) { if (process.argv[2] && !process.argv[2].split(',').includes(id)) continue;
      await pg.evaluate(([id, ep]) => { G.st = 'menu'; startEpisode(ep, 2); G.pate = 0; runCards([{ who: MOMENTS[id].host, moment: id }, { who: 'narr', text: 'END' }], () => { G.st = 'menu'; }); }, [id, EPOF[id]]);
      const kind = await pg.evaluate(id => MOMENTS[id].kind, id);
      await pg.waitForTimeout(1300); // intro
      const t0 = Date.now(); let presses = 0;
      while (Date.now() - t0 < 12000) {
        const s = await pg.evaluate(() => G.mom ? { ph: G.mom.ph, v: G.mom.v, pos: G.mom.pos, zc: G.mom.zc, w: G.mom.w, seq: G.mom.seq, i: G.mom.i, tgt: G.mom.D.target, sp: G.mom.D.speed } : null);
        if (!s || s.ph !== 'play') break;
        if (kind === 'mash') { if (want) { await press('jump'); presses++; } else await pg.waitForTimeout(100); }
        else if (kind === 'stop' && want && D === 'touch') { await pg.evaluate(() => new Promise(res => { const f = () => { const M = G.mom; if (!M || M.ph !== 'play') return res(); if (Math.abs(M.v + M.D.speed * 2 - M.D.target) <= Math.abs(M.D.speed)) { const el = document.getElementById('bj'), r = el.getBoundingClientRect(), o = { bubbles: true, pointerId: 5, pointerType: 'touch', clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; el.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { el.dispatchEvent(new PointerEvent('pointerup', o)); res(); }, 50); } else requestAnimationFrame(f); }; f(); })); }
        else if (kind === 'stop') { const pred = s.v + s.sp * 4; if (!want || (s.sp > 0 ? pred >= s.tgt - 0.02 : pred <= s.tgt + 0.02)) { if (want || Math.abs(s.v - s.tgt) > 3) await press('jump'); else await pg.waitForTimeout(30); } }
        else if (kind === 'zone') { if (want ? Math.abs(s.pos - s.zc) < s.w / 2 - 0.05 : Math.abs(s.pos - s.zc) > s.w / 2 + 0.15) await press('jump'); else await pg.waitForTimeout(5); }
        else if (kind === 'seq') { await press(want ? s.seq[s.i] : (s.seq[s.i] === 'jump' ? 'throw' : 'jump')); await pg.waitForTimeout(40); }
        else if (kind === 'resist') { if (!want) await press('jump'); await pg.waitForTimeout(100); }
      }
      const r = await pg.evaluate(() => G.mom ? { ph: G.mom.ph, ok: G.mom.ok } : null);
      if (want && id === 'plunge') await pg.screenshot({ path: `ctl/mom_${D}_${id}.png` });
      await pg.waitForTimeout(1500); await press('jump'); await pg.waitForTimeout(200);
      const after = await pg.evaluate(() => ({ text: G.cards[G.cardI] && G.cards[G.cardI].text, pate: G.pate, st: G.st }));
      const pass = r && r.ph === 'done' && r.ok === want && after.text && after.text !== 'END';
      out.push(`${pass ? 'PASS' : 'FAIL'} ${D} ${id} p${presses}/${((Date.now()-t0)/1000).toFixed(1)}s want ${want} got ${JSON.stringify(r)} err ${await pg.evaluate(() => JSON.stringify(window.__lastErr))} → "${(after.text || '').slice(0, 40)}" pate ${after.pate}`);
    }
    if (errs.length) out.push('FAIL errs ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  console.log(out.filter(l => l.startsWith('FAIL')).join('\n') || 'all pass'); console.log(out.length, 'checks');
  await b.close();
})();
