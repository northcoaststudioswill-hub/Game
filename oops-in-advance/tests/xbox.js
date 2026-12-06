// Every new system on an Xbox pad, and only the pad: the market, extras (scenes, cast, jukebox), access & assist,
// quick jobs (all six kinds, the hold job held on A), the post-credits, the end-of-episode cards, J banking, glyphs.
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
const fake = () => { const mk = () => ({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0,
  buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })), axes: [0, 0, 0, 0], vibrationActuator: { playEffect: () => Promise.resolve() } }); window.__pad = mk(); navigator.getGamepads = () => [window.__pad, null, null, null]; };
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await pg.addInitScript(fake); await pg.goto(GAME); await pg.waitForTimeout(500);
  await pg.evaluate(() => window.dispatchEvent(new Event('gamepadconnected')));
  const W = ms => pg.waitForTimeout(ms), ev = (f, a) => pg.evaluate(f, a), res = [], ok = (c, m) => res.push((c ? 'PASS ' : 'FAIL ') + m);
  const XB = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, VIEW: 8, MENU: 9, U: 12, D: 13, L: 14, R: 15 };
  const set = (k, on) => ev(([i, on]) => { __pad.buttons[i].pressed = on; __pad.buttons[i].value = on ? 1 : 0; }, [XB[k], on]);
  const btn = async (k, ms = 60) => { await set(k, true); await W(ms); await set(k, false); await W(70); };
  const stick = async (x, ms) => { await ev(x => { __pad.axes[0] = x; }, x); await W(ms); await ev(() => { __pad.axes[0] = 0; }); await W(50); };
  const st = () => ev(() => ({ st: G.st, top: uiTop() ? uiTop().id : null, sel: uiTop() ? uiTop().sel : null, input: INPUT, glyph: glyphMode() }));
  const goRow = async label => { const i = await ev(l => SCREENS[uiTop().id].items(uiTop()).findIndex(t => t.label === l), label); if (i < 0) return false; for (let k = 0; k < 20 && (await st()).sel !== i; k++) await btn('D'); return (await st()).sel === i; };
  // title -> file -> main
  await btn('A'); await W(300); await btn('A'); await W(200); let s = await st(); if (s.top === 'files') { await btn('A'); await W(200); } s = await st();
  ok(s.top === 'main' && s.input === 'pad', 'A through title and files: ' + JSON.stringify(s));
  ok(s.glyph === 'xbox', 'prompts are Xbox: ' + s.glyph);
  // market
  await ev(() => { SAVE.jbank = 10; SAVE.owed = 0; SAVE.stock = {}; });
  ok(await goRow("Brick's Market"), 'd-pad to the Market'); await btn('A'); s = await st(); ok(s.top === 'market', 'A opens the Market');
  await btn('A'); ok(await ev(() => SAVE.jbank === 8 && SAVE.owed === 2 && SAVE.stock.lives === 1), 'A buys the visor, half up front');
  await btn('D'); await btn('A'); ok(await ev(() => SAVE.jbank === 6 && SAVE.stock.cool === 1), "A buys Gary's cans");
  await pg.screenshot({ path: 'xb_market.png' });
  await btn('B'); s = await st(); ok(s.top === 'main', 'B leaves the Market');
  // extras
  ok(await goRow('Extras'), 'to Extras'); await btn('A'); ok((await st()).top === 'extras', 'Extras open');
  await btn('A'); s = await st(); ok(s.top === 'scenes', 'Scenes');
  await btn('R'); ok(await ev(() => uiTop().ep === 1 || uiTop().ep === 0), 'd-pad right changes the episode');
  await ev(() => { SAVE.eps.forEach(e => { e.clear = 1; e.reached = 9; }); uiTop().ep = 0; });
  await btn('D'); await btn('A'); await W(300); s = await st(); ok(s.st === 'cards', 'A plays a scene: ' + s.st);
  await btn('MENU'); await W(150); s = await st(); ok(s.st === 'ui' && s.top === 'scenes', 'Menu skips the scene, back to Scenes: ' + JSON.stringify(s));
  await btn('B'); await btn('D'); await btn('A'); s = await st(); ok(s.top === 'gallery', 'Cast');
  for (let k = 0; k < 5; k++) await btn('R'); ok(await ev(() => uiTop().g === 5), 'd-pad flips the gallery: ' + await ev(() => uiTop().g));
  await stick(0.9, 260); ok(await ev(() => uiTop().g >= 6), 'the stick flips it too');
  await pg.screenshot({ path: 'xb_gallery.png' });
  await btn('B'); await btn('D'); await btn('A'); s = await st(); ok(s.top === 'juke', 'Jukebox');
  await btn('R'); await btn('R'); await btn('D'); await btn('A'); ok(await ev(() => songName === 'gas'), 'A plays a song: ' + await ev(() => songName));
  await btn('B'); ok(await ev(() => songName === 'title'), 'B leaves, the theme comes back');
  await btn('B'); s = await st(); ok(s.top === 'main', 'back to main');
  // access & assist
  ok(await goRow('Options'), 'Options'); await btn('A'); ok(await goRow('Access & assist'), 'to Access & assist'); await btn('A'); s = await st(); ok(s.top === 'access', 'Access opens');
  await btn('R'); ok(await ev(() => SET.assist === 1), 'right: Kinder bosses');
  await btn('D'); await btn('R'); ok(await ev(() => SET.tspd === 2), 'text speed: Fast');
  await btn('D'); await btn('A'); ok(await ev(() => SET.cbs === 1), 'colour-safe on');
  await btn('D'); await btn('A'); ok(await ev(() => !REBIND), 'key remap rows are off on a pad (no stuck "press a key")');
  await pg.screenshot({ path: 'xb_access.png' });
  await btn('B'); await btn('B'); s = await st(); ok(s.top === 'main', 'B, B back to main');
  // play: the stock arrives, assist, a boss
  await ev(() => { uiTop().sel = 0; }); await btn('A'); await W(400);
  for (let k = 0; k < 120 && (await st()).st !== 'play'; k++) await btn('A', 40);
  s = await st(); ok(s.st === 'play', 'A through the open into play: ' + s.st + ' ' + await ev(() => JSON.stringify([G.cardI, G.cards.length, G.cards[G.cardI], G.cardT, G.ep, G.act])));
  ok(await ev(() => G.lives >= 6 && G.p.cool >= 2 && !Object.keys(SAVE.stock || {}).length), 'market order delivered: lives ' + await ev(() => G.lives));
  const x0 = await ev(() => G.p.x); await stick(1, 500); ok((await ev(() => G.p.x)) > x0 + 10, 'stick walks');
  await btn('MENU'); s = await st(); ok(s.st === 'pause', 'Menu pauses');
  ok(await goRow("Brick's Market"), 'Market in pause'); await btn('A'); await ev(() => { uiTop().sel = 3; }); const p0 = await ev(() => G.pate); await btn('A');
  ok(await ev(p0 => G.pate >= p0 + 30 || G.lives > 6, p0), 'pate bought in pause lands now');
  await btn('B'); await btn('MENU'); await W(100); ok((await st()).st === 'play', 'Menu resumes');
  // assist boss
  ok(await ev(() => { loadAct(nActs(G.ep) - 1); startPlay(); const B = BOSSES[EP().boss].make(); startArena(); return G.boss.hp < B.hp; }), 'Kinder bosses: fewer hits');
  // every quick job on the pad, win each
  const ids = ['plunge', 'pump20', 'valve', 'report', 'button', 'holdnote'];
  for (const id of ids) {
    await ev(id => { G.mom = null; runCards([{ who: MOMENTS[id].host, moment: id }, { who: 'narr', text: 'END' }], () => { G.st = 'play'; }); }, id); await W(1350);
    const kind = await ev(id => MOMENTS[id].kind, id); let down = false;
    for (let k = 0; k < 100 && await ev(() => G.mom && G.mom.ph === 'intro'); k++) await W(30);
    for (let k = 0; k < 900; k++) {
      const m = await ev(() => G.mom && { ph: G.mom.ph, v: G.mom.v, pos: G.mom.pos, zc: G.mom.zc, w: G.mom.w, seq: G.mom.seq, i: G.mom.i, tgt: G.mom.D.target, sp: G.mom.D.speed, bc: G.mom.bc, t: G.mom.t, a: G.mom.a, hits: G.mom.hits });
      if (!m || m.ph !== 'play') break;
      if (kind === 'mash') await btn('A', 25);
      else if (kind === 'stop') { await ev(() => new Promise(res => { const f = () => { const M = G.mom; if (!M || M.ph !== 'play') return res(); if (M.v + M.D.speed * 2 >= M.D.target) { __pad.buttons[0].pressed = true; __pad.buttons[0].value = 1; setTimeout(() => { __pad.buttons[0].pressed = false; __pad.buttons[0].value = 0; res(); }, 60); } else requestAnimationFrame(f); }; f(); })); await W(30); }
      else if (kind === 'zone') { if (Math.abs(m.pos - m.zc) < m.w / 2 - 0.05) await btn('A', 20); else await W(5); }
      else if (kind === 'seq') { const k2 = m.seq[m.i]; await btn({ jump: 'A', throw: 'X', btn: 'B', left: 'L', right: 'R' }[k2], 40); }
      else if (kind === 'hold') { const want = m.v < m.bc; if (want !== down) { down = want; await set('A', down); } await W(10); }
      else await W(100);
    }
    if (down) await set('A', false);
    const r = await ev(() => G.mom && G.mom.ok); ok(r === true, `quick job ${id} (${kind}) won on the pad ` + await ev(() => G.mom && JSON.stringify([G.mom.hits, G.mom.miss, G.mom.t, G.mom.ph])));
    if (id === 'holdnote') await pg.screenshot({ path: 'xb_hold.png' });
    await W(1500); await btn('A'); await W(100);
  }
  // end of episode, then the post-credits all the way through with A
  const c6 = await ev(() => { G.jar = 4; G.momWins = 3; channelSix(() => { G.st = 'menu'; }); return G.cards.map(c => c.who).slice(0, 4).join(','); }); ok(c6 === 'june,zeke,june,brick', 'end of episode: June, Zeke, June, Brick: ' + c6);
  for (let k = 0; k < 60 && (await st()).st === 'cards'; k++) await btn('A', 30);
  ok((await st()).st === 'menu', 'A through Channel Six');
  await ev(() => { G.ep = LAST; G.postDone = 0; afterCredits(); });
  for (let k = 0; k < 120 && (await st()).st === 'cards'; k++) { const m = await ev(() => G.cards[G.cardI] && G.cards[G.cardI].moment); if (m) { await btn('MENU'); break; } await btn('A', 30); }
  ok((await st()).st !== 'cards', 'post-credits plays through on A (and Menu skips the job): ' + (await st()).st);
  console.log(res.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  console.log(res.filter(r => r.startsWith('PASS')).length + '/' + res.length);
  await b.close();
})();
