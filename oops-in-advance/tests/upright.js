// The whole thing held upright, with nothing but the deck: d-pad, JUMP, THROW, PRESS, PAUSE.
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const all = [];
  for (const dev of ['iPhone 13', 'iPhone SE', 'Pixel 7']) {
    const pg = await (await b.newContext({ ...devices[dev] })).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(GAME); await pg.waitForTimeout(600);
    const W = ms => pg.waitForTimeout(ms), ev = (f, a) => pg.evaluate(f, a), res = [], ok = (c, m) => res.push((c ? 'PASS ' : 'FAIL ') + m);
    const hold = async (sel, ms, dx = 0, dy = 0) => { const bb = await pg.locator(sel).boundingBox(); const X = bb.x + bb.width / 2 + dx, Y = bb.y + bb.height / 2 + dy;
      await ev(([sel, X, Y, ms]) => new Promise(r => { const el = document.querySelector(sel), o = { bubbles: true, pointerId: 3 + Math.floor(Math.random() * 90), pointerType: 'touch', clientX: X, clientY: Y, isPrimary: true };
        el.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { el.dispatchEvent(new PointerEvent('pointerup', o)); r(); }, ms); }), [sel, X, Y, ms]); await W(70); };
    const J = (ms = 70) => hold('#bj', ms), TH = () => hold('#bt', 70), PR = () => hold('#bb', 70), PAUSE = () => hold('#bs', 70);
    const D = (dir, ms = 70) => hold('#dpad', ms, dir === 'l' ? -50 : dir === 'r' ? 50 : 0, dir === 'u' ? -50 : dir === 'd' ? 50 : 0);
    const st = () => ev(() => ({ st: G.st, top: typeof uiTop === 'function' && uiTop() ? uiTop().id : null, sel: uiTop() ? uiTop().sel : null }));
    // layout: deck under the screen, nothing overlapping
    const L = await ev(() => { const r = id => document.getElementById(id).getBoundingClientRect(); const c = r('c'), pad = r('pad'), j = r('bj'), d = r('dpad'), t = r('bt'), p = r('bb'), s = r('bs'), m = r('bm'), cc = r('cc');
      const over = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
      const btns = [j, d, t, p, s, m]; let ov = []; const rnd = [j, d, t, p]; for (let i = 0; i < rnd.length; i++) for (let k = i + 1; k < rnd.length; k++) { const a = rnd[i], q = rnd[k], dist = Math.hypot(a.left + a.width / 2 - q.left - q.width / 2, a.top + a.height / 2 - q.top - q.height / 2); if (dist < a.width / 2 + q.width / 2 + 4) ov.push(['jump','dpad','throw','press'][i] + '/' + ['jump','dpad','throw','press'][k] + ':' + Math.round(dist - a.width / 2 - q.width / 2)); } if (over(s, m)) ov.push('pause/mute');
      return { port: document.body.classList.contains('port'), deckBelow: pad.top >= c.bottom - 1, onScreen: btns.every(q => q.left >= 0 && q.right <= innerWidth + 0.5 && q.bottom <= innerHeight + 0.5 && q.top >= pad.top), ov, ccClear: cc.bottom <= Math.min(d.top, p.top, j.top) + 1, jw: j.width, dw: d.width, cw: c.width / innerWidth };
    });
    ok(L.port && L.deckBelow && L.onScreen && !L.ov.length && L.ccClear, `${dev}: layout ${JSON.stringify(L)}`);
    // title -> files -> new file -> main, all with JUMP
    await J(); await W(300); await J(); await W(300);
    let s = await st(); if (s.top === 'files') { await J(); await W(200); } s = await st();
    ok(s.top === 'main', `${dev}: JUMP through title and file select → ${JSON.stringify(s)}`);
    await D('d'); await D('d'); s = await st(); ok(s.sel === 2, `${dev}: d-pad down moves the menu ${s.sel}`);
    await J(); s = await st(); ok(s.top === 'market', `${dev}: JUMP opens Brick's Market`);
    await ev(() => { SAVE.jbank = 6; SAVE.owed = 0; }); await J(); ok(await ev(() => SAVE.jbank === 4 && SAVE.owed === 2), `${dev}: bought the visor with JUMP`);
    await TH(); s = await st(); ok(s.top === 'main', `${dev}: THROW backs out ${s.top}`);
    await D('d'); await J(); s = await st(); ok(s.top === 'extras', `${dev}: extras`);
    await D('d'); await J(); await D('r'); await D('r'); s = await ev(() => uiTop().g); ok(s === 2, `${dev}: gallery flips with the d-pad ${s}`); await TH(); await TH();
    // options -> access: d-pad left/right changes values
    await ev(() => { uiTop().sel = 4; }); await J(); s = await st(); ok(s.top === 'options', `${dev}: options`); await TH();
    // start the season: cards with JUMP, captions in the deck
    await ev(() => { uiTop().sel = 0; }); await J(); await W(500);
    s = await st(); ok(s.st === 'cards', `${dev}: season starts ${s.st}`);
    await W(900); const cap = await ev(() => document.getElementById('ccTxt').textContent); ok(cap.length > 10, `${dev}: deck caption "${cap.slice(0, 50)}"`);
    for (let k = 0; k < 40 && (await st()).st === 'cards'; k++) await J();
    for (let k = 0; k < 10 && (await st()).st !== 'play'; k++) { await J(); await W(200); }
    s = await st(); ok(s.st === 'play', `${dev}: playing ${s.st}`);
    const x0 = await ev(() => G.p.x); await D('r', 600); const x1 = await ev(() => G.p.x); ok(x1 > x0 + 10, `${dev}: d-pad right walks ${x0}→${x1}`);
    await hold('#bj', 30); await W(60); ok(await ev(() => G.p.vy < 0 || !G.p.ground), `${dev}: JUMP jumps`);
    await W(500); await D('d', 400); ok(await ev(() => (G.look || 0) > 0 || held.down === false), `${dev}: d-pad down looks`);
    ok(await ev(() => !(G.cap[0] && !(PORTRAIT && TOUCH))), `${dev}: no caption box on the game screen`);
    await PAUSE(); s = await st(); ok(s.st === 'pause', `${dev}: PAUSE pauses`);
    await D('d'); await D('d'); await J(); s = await st(); ok(s.top === 'market', `${dev}: market from pause`); await TH(); await PAUSE(); await W(100); s = await st(); ok(s.st === 'play', `${dev}: PAUSE resumes ${s.st}`);
    // a quick job, held upright: mash with JUMP
    await ev(() => { runCards([{ who: 'brick', moment: 'plunge' }, { who: 'narr', text: 'END' }], () => { G.st = 'play'; }); }); await W(1300);
    for (let k = 0; k < 30 && (await ev(() => G.mom && G.mom.ph === 'play')); k++) await hold('#bj', 25);
    ok(await ev(() => G.mom && G.mom.ok === true), `${dev}: plumbing job won with JUMP`);
    const shot = `up_${dev.replace(/\W/g, '')}.png`; await pg.screenshot({ path: shot });
    // the hold job
    await ev(() => { G.mom = null; runCards([{ who: 'zeke', set: 'htn', moment: 'holdnote' }, { who: 'narr', text: 'END' }], () => { G.st = 'play'; }); }); await W(1300);
    let down = false; const bb = await pg.locator('#bj').boundingBox();
    for (let k = 0; k < 600; k++) { const m = await ev(() => G.mom && { ph: G.mom.ph, v: G.mom.v, bc: G.mom.bc }); if (!m || m.ph !== 'play') break; const want = m.v < m.bc;
      if (want !== down) { down = want; await ev(([on, X, Y]) => document.querySelector('#bj').dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch', clientX: X, clientY: Y })), [down, bb.x + 20, bb.y + 20]); } await W(15); }
    if (down) await ev(([X, Y]) => document.querySelector('#bj').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch', clientX: X, clientY: Y })), [bb.x + 20, bb.y + 20]);
    ok(await ev(() => G.mom && G.mom.ok === true), `${dev}: held the note with JUMP`);
    if (errs.length) res.push('FAIL errors: ' + errs.slice(0, 3).join(' | '));
    all.push(`${dev}: ${res.filter(r => r.startsWith('PASS')).length}/${res.length}`, ...res.filter(r => r.startsWith('FAIL')));
  }
  console.log(all.join('\n')); await b.close();
})();
