const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + __dirname + '/../index.html'); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx');
await p.evaluate(() => { const T = __tm, S = T.S; T.FAST = true; S.domeDay = 2; S.cand = [2]; T.wrap(); S.jar = 60; T.special('party'); T.FAST = false; T.render(); });
await p.screenshot({ path: 'shots/20-domeday.png' });
await p.evaluate(() => { __tm.S.organ.got = 28; __tm.S.sets[2].reeds.push({ t: 'bel', id: 99, hp: 1 }, { t: 'kit', id: 98, hp: 1 }); __tm.render(); });
await p.click('[data-c=brick]'); await p.click('[data-set=drain]'); await p.click('[data-c=gary]'); await p.click('[data-set=drain]'); await p.click('[data-roll=drain]'); await p.click('#sk'); await p.screenshot({ path: 'shots/21-lastscene.png' }); await p.click('#nx'); await p.screenshot({ path: 'shots/22-win.png' });
await p.click('#c-guide').catch(() => {}); console.log(JSON.stringify({ errs, over: await p.evaluate(() => __tm.S.over) })); await b.close(); })();
