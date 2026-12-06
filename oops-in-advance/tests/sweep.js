const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  const play = (e, a) => `INPUT='touch'; startEpisode(${e}, ${a}, true); G.cardsDone && G.cardsDone(); startPlay(); G.p.inv=999; for (let f = 0; f < 60; f++) step(); G.hint = 0;`;
  const shots = {
    run: play(0, 1) + "G.run.z = 40; for (let f=0;f<30;f++) step(); say('june', 'That bale is wearing my hat. My good hat. The Sunday hat.');",
    chase: play(1, 4) + "for (let f=0;f<200;f++) step();",
    boss: "INPUT='touch'; startEpisode(0, 0); G.cardsDone(); loadAct(nActs(0) - 1); startPlay(); startArena(); G.p.inv = 9999; for (let i = 0; i < 200; i++) step(); G.cap = [];",
    couch: "INPUT='touch'; startEpisode(0, 0); G.cardsDone(); const q = COUCH[0][0]; loadAct(q[0]); G.couch = { q, sel: 0, t: 0, picked: -1 }; G.st = 'couch'; G.stT = 0; for (let f=0;f<60;f++) step();",
    wheel: play(0, 1) + "G.wheel = { a: 1, v: 0, st: 'ask', t: 0, res: -1 }; G.st = 'wheel'; G.stT = 0;",
    scene: "INPUT='touch'; startEpisode(2, 0); for (let i=0;i<4;i++){ G.cardI++; } G.cardT = 999;",
    pause: play(2, 1) + "pauseGame();",
  };
  for (const [k, js] of Object.entries(shots)) { try { await pg.evaluate(js); } catch (e) { console.log(k, 'ERR', e.message.slice(0, 120)); } await pg.waitForTimeout(250); await pg.screenshot({ path: `${OUTDIR}/sw3_${k}.png` }); console.log(k, await pg.evaluate(() => G.st)); }
  console.log('errs', errs); await b.close();
})();
