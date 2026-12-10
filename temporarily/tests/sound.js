// the show's sound loads and plays without errors; Brick's wife's call; Tess on the sideline; previously on; end credits
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/S-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(400); await p.click('#nx');
const au = await p.evaluate(async () => { const A = LE.Audio; const out = { ctx: !!A.ctx, state: A.ctx && A.ctx.state, ph: Object.keys(A.PH).length }; for (const k of ['theme', 'titlecard', 'night', 'credits']) A.phrase(k); for (const k of ['kaching', 'powerdown', 'bark', 'ring', 'dundun', 'zap', 'clink', 'tada', 'shimmer', 'ratchet', 'applause']) A.fxs(k); A.laugh(true, true); A.bleep(); A.toon('Bro, that is my van, bro.', {}, 'brick', 1); await new Promise(r => setTimeout(r, 300)); return out; });
await p.evaluate(() => { const T = __tm; T.S.jar = 500; T.placeTower('brick', 10); T.placeTower('zeke', 8); T.placeTower('june', 9); T.placeTower('trish', 11); T.ui(); });
// Brick's wife at the morning meeting
const wife = []; for (let i = 0; i < 2; i++) { await p.evaluate(() => { const T = __tm; T.FORCE_EV = 'wife'; T.FAST = true; T.startNight(); let g = 0; while (T.S.phase === 'night' && g++ < 400) T.run(2); T.FAST = false; }); await p.evaluate(() => { const T = __tm, S = T.S; S.day--; S.phase = 'night'; T.R.q = []; T.R.en = []; T.step(.05); }); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('meet') && document.getElementById('meet').scrollIntoView()); await p.waitForTimeout(150); await sh('wife-' + i); wife.push(await p.evaluate(() => (document.getElementById('meet') || {}).innerText));
  await p.evaluate(i => document.getElementById('e' + i).click(), i); await p.waitForTimeout(200); await p.evaluate(() => document.getElementById('meet').scrollIntoView()); await sh('wife-' + i + 'b'); wife.push(await p.evaluate(() => document.getElementById('meet').innerText)); await p.evaluate(() => document.getElementById('nx').click()); }
const half = await p.evaluate(() => { const T = __tm; return T.S.wife === T.S.day; });
// a night: look for Tess and the time card
await p.evaluate(() => { __tm.FORCE_EV = null; __tm.startNight(); }); let tess = false; for (let i = 0; i < 40 && !tess; i++) { await p.evaluate(() => { for (let j = 0; j < 30; j++) __tm.step(.05); }); await p.waitForTimeout(120); tess = await p.evaluate(() => /SIDELINE/.test(document.getElementById('booth').innerText)); if (tess) await sh('tess'); }
const act = await p.evaluate(() => document.getElementById('actc').innerText);
// previously on: save, reload, continue
await p.evaluate(() => { const T = __tm; T.FAST = true; let g = 0; while (T.S.phase === 'night' && g++ < 400) T.run(2); T.FAST = false; document.getElementById('nx') && document.getElementById('nx').click(); });
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.waitForTimeout(400); const hasCt = await p.$('#ct'); if (hasCt) { await p.click('#ct'); await p.waitForTimeout(400); await sh('previously'); }
// end credits
await p.evaluate(() => { const T = __tm; T.S.day = T.S.domeDay; T.S.phase = 'night'; T.S.phase = 'day'; T.finish('win'); }); await p.waitForTimeout(500); const cr = await p.evaluate(() => !!document.querySelector('.credits')); if (cr) { await p.evaluate(() => document.querySelector('.credits').scrollIntoView()); await p.waitForTimeout(3000); await sh('credits'); }
console.log(JSON.stringify({ errs, au, wife, half, tess, act, cont: !!hasCt, cr }, null, 1)); await b.close(); })();
