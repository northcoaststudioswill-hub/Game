// The new systems, together, across reloads: settings, keys, the market and the tab, Js, assist, jobs, the jar, extras.
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const URL = GAME;
  await pg.goto(URL); await pg.waitForTimeout(500); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(500);
  const W = ms => pg.waitForTimeout(ms), ev = (f, a) => pg.evaluate(f, a), res = [], ok = (c, m) => res.push((c ? 'PASS ' : 'FAIL ') + m);
  const key = async (k, ms = 50) => { await pg.keyboard.down(k); await W(ms); await pg.keyboard.up(k); await W(50); };
  // a new file, settings, keys
  await key('KeyZ'); await W(300); await key('KeyZ'); await W(300); if (await ev(() => uiTop() && uiTop().id === 'files')) { await key('KeyZ'); await W(200); }
  ok(await ev(() => uiTop() && uiTop().id === 'main'), 'new file 1');
  await ev(() => { SET.assist = 2; SET.tspd = 0; SET.cbs = 1; SET.keys = { jump: 'KeyV', throw: 'KeyB', btn: 'KeyN' }; applyKeys(); saveSet(); SAVE.jbank = 9; writeSave(); });
  await ev(() => { uiPush('market'); }); await W(200); await key('KeyV'); // V is jump now, and jump is ok: buy the visor
  ok(await ev(() => SAVE.jbank === 7 && SAVE.owed === 2 && SAVE.stock.lives === 1), 'remapped jump buys in the market');
  // reload: everything stays
  await pg.reload(); await W(600);
  ok(await ev(() => SET.assist === 2 && SET.tspd === 0 && SET.cbs === 1 && KEYS.KeyV === 'jump ok' && !KEYS.KeyZ && KEYS.KeyB === 'throw back' && KEYS.KeyN === 'btn'), 'after a reload: assist, text speed, colour-safe, keys');
  ok(await ev(() => { const s = readSlot(1); return s.jbank === 7 && s.owed === 2 && s.stock.lives === 1; }), 'after a reload: the bank, the tab, the order');
  ok(await ev(() => glyphFor('jump').cap === 'V' && glyphFor('throw').cap === 'B'), 'prompts show the new keys');
  // into episode 1 on file 1
  await ev(() => { SLOT = 1; SAVE = readSlot(1); G.st = 'menu'; startEpisode(0, 0); });
  for (let k = 0; k < 80 && (await ev(() => G.st)) !== 'play'; k++) await key('KeyV', 30);
  ok(await ev(() => G.st === 'play'), 'into play on the remapped key');
  ok(await ev(() => G.lives === 6 && !Object.keys(SAVE.stock).length), 'the visor arrived: lives ' + await ev(() => G.lives));
  ok(await ev(() => (applyStock(), G.lives === 6)), 'and only once');
  // assist 2: dying keeps lives
  await ev(() => { die('spawn'); }); await W(200); await ev(() => afterDeath()); ok(await ev(() => G.lives === 6), 'Kinder everything: no life lost');
  await ev(() => { respawn(); });
  // Js: two pay the tab, the third banks; the bonus round still comes at three
  const J = await ev(() => { const js = G.ents.filter(e => e.t === 'J'); const out = []; for (const e of js.slice(0, 3)) { collect(e); out.push([SAVE.owed, SAVE.jbank]); } return { n: js.length, out, J: G.J, wait: G.bonusWait }; });
  ok(J.n >= 3 && J.out[0][0] === 1 && J.out[1][0] === 0 && J.out[2][1] === 8 && J.J === 3 && J.wait > 0, 'Js: pay the tab, then bank; bonus still triggers ' + JSON.stringify(J));
  await ev(() => { G.got = Object.assign({}, G.got); finishEpisode(); }); // they're found now
  // rewatching: the same Js don't bank twice
  const rew = await ev(() => { startEpisode(0, 0); G.st = 'play'; startPlay(); const before = SAVE.jbank; G.ents.filter(e => e.t === 'J').slice(0, 3).forEach(collect); return [before, SAVE.jbank]; });
  ok(rew[0] === rew[1], 'rewatch: found Js do not bank again ' + rew);
  // a scene with a quick job, slow text, colour-safe, won, then replayed from Extras (the scene must not have changed)
  const len0 = await ev(() => SCENES[1][2].length);
  await ev(() => { G.ep = 1; playScene(1, SCENES[1][2].slice(), { id: 'scenes', o: { ep: 1 } }); });
  for (let k = 0; k < 500; k++) {
    const m = await ev(() => G.st === 'cards' && G.mom && { ph: G.mom.ph, v: G.mom.v, tgt: G.mom.D.target, sp: G.mom.D.speed });
    if (m && m.ph === 'play') { await ev(() => new Promise(res => { const f = () => { const M = G.mom; if (!M || M.ph !== 'play') return res(); if (M.v + M.D.speed * 2 >= M.D.target) { const ks = (KEYS['KeyV'] || 'jump').split(' '); ks.forEach(press); setTimeout(() => { ks.forEach(release); res(); }, 50); } else requestAnimationFrame(f); }; f(); })); await W(30); continue; }
    if (await ev(() => G.st !== 'cards')) break; await key('KeyV', 30);
  }
  ok(await ev(() => G.momWins >= 1), "Vern's pump won inside a replayed scene (slow text) " + await ev(() => G.momWins));
  ok(await ev(l => SCENES[1][2].length === l, len0), 'the scene itself is unchanged after the job');
  ok(await ev(() => G.st === 'ui' && uiTop().id === 'scenes'), 'back to Scenes after it ' + await ev(() => G.st + ' ' + (uiTop() && uiTop().id) + ' ' + G.cardI + '/' + G.cards.length));
  // end of an episode: the jar, the fund (persists), Brick's invoice
  const c6 = await ev(() => { G.ep = 2; G.jar = 3; G.momWins = 2; const f0 = SAVE.fund || 0; channelSix(() => { G.st = 'menu'; }); return { f0, f1: SAVE.fund, cards: G.cards.slice(0, 5).map(c => c.who + ': ' + c.text.slice(0, 40)) }; });
  ok(c6.f1 === c6.f0 + 15, 'the jar goes into the wedding fund ' + JSON.stringify(c6));
  await pg.reload(); await W(500); ok(await ev(() => readSlot(1).fund === 15), 'the fund survives a reload');
  // the finale's post-credits, twice from Extras: the hold job works both times
  for (let r = 0; r < 2; r++) {
    await ev(() => { SLOT = 1; SAVE = readSlot(1); SAVE.eps[LAST].clear = 1; openMain(); uiPush('extras'); playScene(LAST, SPECIALS[2].cards(), null); });
    let down = false;
    for (let k = 0; k < 900; k++) {
      const m = await ev(() => G.st === 'cards' && G.mom && { ph: G.mom.ph, v: G.mom.v, bc: G.mom.bc });
      if (m && m.ph === 'play') { const want = m.v < m.bc; if (want !== down) { down = want; if (down) await pg.keyboard.down('KeyV'); else await pg.keyboard.up('KeyV'); } await W(12); continue; }
      if (down) { await pg.keyboard.up('KeyV'); down = false; }
      if (await ev(() => G.st !== 'cards')) break; await key('KeyV', 25);
    }
    ok(await ev(() => G.st === 'ui' && uiTop().id === 'extras'), `post-credits replay ${r + 1}: played through to Extras`);
  }
  ok(await ev(() => POSTCREDITS.filter(c => c.moment).length === 1 && POSTCREDITS.length === 27), 'POSTCREDITS unchanged ' + await ev(() => POSTCREDITS.length));
  // pause in a boss with kinder bosses: buy cans, they land now
  const boss = await ev(() => { SET.assist = 1; startEpisode(3, nActs(3) - 1); G.st = 'play'; startPlay(); startArena(); G.p.cool = 0; SAVE.jbank = 5; SAVE.owed = 0; G.st = 'pause'; buyItem(MARKET[1], {}); return [G.p.cool, G.boss.hp, BOSSES[EP().boss].make().hp]; });
  ok(boss[0] >= 2 && boss[1] < boss[2], 'boss + pause + market: cans now, kinder boss ' + boss);
  console.log(res.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); console.log(res.filter(r => r.startsWith('PASS')).length + '/' + res.length);
  await b.close();
})();
