// smoke test: market, extras (scenes, gallery, jukebox), access screen, rebinding, assist, post-credits hold, end-of-episode cards
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await pg.goto(GAME); await pg.waitForTimeout(400);
  const key = async (k, n = 1) => { for (let i = 0; i < n; i++) { await pg.keyboard.down(k); await pg.waitForTimeout(40); await pg.keyboard.up(k); await pg.waitForTimeout(40); } };
  const shot = n => pg.screenshot({ path: `ss_${n}.png` });
  const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
  await pg.evaluate(() => { openMain(); SAVE.jbank = 9; SAVE.eps.forEach(e => { e.clear = 1; e.reached = 9; }); });
  await pg.waitForTimeout(200); await shot('main');
  // market
  await pg.evaluate(() => openMarket()); await pg.waitForTimeout(300); await shot('market');
  await key('z'); await pg.waitForTimeout(200);
  let s = await pg.evaluate(() => ({ jb: SAVE.jbank, ow: SAVE.owed, st: SAVE.stock }));
  ok(s.jb === 7 && s.ow === 2 && s.st.lives === 1, 'buy visor half up front ' + JSON.stringify(s)); await shot('market_sold');
  await key('ArrowDown', 5); await key('z'); await key('z'); s = await pg.evaluate(() => ({ jb: SAVE.jbank, ow: SAVE.owed, ad: SAVE.ad }));
  ok(s.ad === 1 && s.jb === 3 && s.ow === 6, 'buy commercial, then refuse twice ' + JSON.stringify(s));
  await key('Escape');
  // extras
  await pg.evaluate(() => { openMain(); uiPush('extras'); }); await pg.waitForTimeout(200); await shot('extras');
  await key('z'); await pg.waitForTimeout(200); await shot('scenes');
  for (let ep = 0; ep < 7; ep++) {
    const n = await pg.evaluate(ep => sceneCatalog(ep).length, ep);
    for (let r = 0; r < n; r++) {
      await pg.evaluate(([ep, r]) => { const L = sceneCatalog(ep); playScene(ep, L[r].cards(), { id: 'scenes', o: { ep } }); }, [ep, r]);
      for (let k = 0; k < 4; k++) { await key('z'); }
      await key('Enter'); await pg.waitForTimeout(80);
      const st = await pg.evaluate(() => [G.st, uiTop() && uiTop().id]);
      if (st[0] !== 'ui' || st[1] !== 'scenes') ok(0, `scene ep${ep} row${r} came back to ${st}`);
    }
  }
  ok(1, 'played every scene row');
  await pg.evaluate(() => { openMain(); uiPush('extras'); }); await key('ArrowDown'); await key('z'); await key('ArrowRight', 3); await pg.waitForTimeout(150); await shot('gallery');
  await pg.evaluate(() => { for (let i = 0; i < GALLERY.length; i++) { uiTop().g = i; drawUI && 0; } });
  for (let i = 0; i < 23; i++) { await key('ArrowRight'); } ok(1, 'gallery cycled');
  await pg.evaluate(() => { uiTop().g = GALLERY.findIndex(g => g[0] === 'diane'); }); await pg.waitForTimeout(100); await shot('gallery_diane');
  await key('Escape'); await key('ArrowDown'); await key('z'); await key('ArrowRight', 2); await key('ArrowDown'); await key('z'); await pg.waitForTimeout(300); await shot('juke');
  ok(await pg.evaluate(() => songName === 'gas'), 'jukebox plays gas: ' + await pg.evaluate(() => songName));
  await key('Escape'); ok(await pg.evaluate(() => songName === 'title'), 'jukebox back restores title');
  // specials
  for (let k = 0; k < 3; k++) { await pg.evaluate(k => { openMain(); uiPush('extras'); playScene(0, SPECIALS[k].cards(), null); }, k); await pg.waitForTimeout(200); await shot('special' + k); await key('Enter'); }
  // access
  await pg.evaluate(() => { openMain(); uiPush('options'); }); await pg.waitForTimeout(150); await shot('options');
  await pg.evaluate(() => { uiPush('access'); }); await pg.waitForTimeout(150);
  await key('ArrowDown', 3); await key('z'); await key('KeyV'); await pg.waitForTimeout(100);
  ok(await pg.evaluate(() => SET.keys.jump === 'KeyV' && KEYS.KeyV === 'jump ok' && !KEYS.KeyZ && KEYS.Space === 'jump ok'), 'rebind jump to V');
  await key('ArrowDown'); await key('KeyV'); await key('KeyV'); await pg.waitForTimeout(100);
  ok(await pg.evaluate(() => SET.keys.throw === 'KeyV' && SET.keys.jump === 'KeyX' && KEYS.KeyX === 'jump ok'), 'swap throw onto V, jump onto X');
  await shot('access');
  await pg.evaluate(() => { SET.keys = {}; applyKeys(); SET.cbs = 1; SET.assist = 1; SET.tspd = 2; });
  ok(await pg.evaluate(() => KEYS.KeyZ === 'jump ok' && KEYS.KeyX === 'throw back' && KEYS.KeyC === 'btn' && KEYS.KeyK === 'btn'), 'keys reset');
  // assist boss
  const hp = await pg.evaluate(() => { G.st = 'menu'; startEpisode(0, nActs(0) - 1); G.st = 'play'; startPlay(); startArena(); return [G.boss.hp, G.p.cool, G.boss.max]; });
  ok(hp[1] >= 2, 'assist: boss hp ' + hp[0] + ', cans ' + hp[1]);
  // post-credits with the hold job, colour-safe on
  await pg.evaluate(() => { G.ep = 6; G.postDone = 0; runCards(POSTCREDITS.slice(), () => { G.st = 'menu'; }); });
  await pg.waitForTimeout(300); await shot('post0');
  await pg.evaluate(() => { G.cardI = G.cards.findIndex(c => c.moment) - 1; G.cardT = 999; }); await key('z'); await pg.waitForTimeout(300); await shot('post_pre');
  await pg.waitForTimeout(1100); console.log(await pg.evaluate(() => JSON.stringify([G.st, G.cardI, G.cards[G.cardI], G.mom && G.mom.ph])));
  const t0 = Date.now(); let down = false;
  while (Date.now() - t0 < 14000) {
    const m = await pg.evaluate(() => G.mom && { ph: G.mom.ph, v: G.mom.v, bc: G.mom.bc, got: G.mom.got });
    if (!m || m.ph !== 'play') break;
    const want = m.v < (m.bc || 0.5); if (want !== down) { down = want; if (down) await pg.keyboard.down('z'); else await pg.keyboard.up('z'); }
    await pg.waitForTimeout(20);
  }
  await pg.keyboard.up('z'); await pg.waitForTimeout(100); await shot('hold');
  const res = await pg.evaluate(() => G.mom && G.mom.ok); ok(res === true, 'hold that note: won');
  await pg.waitForTimeout(1500); await key('z'); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => G.cards[G.cardI] && /Held/.test(G.cards[G.cardI].text)), 'feed replies after the hold');
  // end of episode cards + channel six
  await pg.evaluate(() => { G.st = 'menu'; startEpisode(2, 2); G.jar = 7; G.momWins = 2; SAVE.owed = 3; channelSix(() => { G.st = 'menu'; }); });
  const cards = await pg.evaluate(() => G.cards.map(c => c.who + ': ' + c.text));
  console.log(cards.join('\n'));
  await pg.waitForTimeout(300); await shot('june');
  // J banking with debt
  const jb = await pg.evaluate(() => { SAVE.owed = 1; SAVE.jbank = 0; SAVE.eps[0].ids = {}; G.ep = 0; startEpisode(0, 0); G.st = 'play'; startPlay(); const e = G.ents.find(e => e.t === 'J'); collect(e); const e2 = G.ents.find(e => e.t === 'J' && !e.dead); if (e2) collect(e2); return [SAVE.owed, SAVE.jbank, !!e2]; });
  ok(jb[0] === 0 && (jb[2] ? jb[1] === 1 : true), 'J pays the tab, then banks ' + jb);
  // flyer
  await pg.evaluate(() => { SET.cbs = 0; }); 
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no errors');
  await b.close();
})();
