// Pictures of the Stillness: node tools/still.cjs out-prefix '[[name, day, hour, [cx,cy,cz], [tx,ty,tz], js?], ...]'
// cam null: wherever the game puts it. One page for all of them; js runs before the picture is taken.
const { chromium } = require('playwright');
(async () => {
  const [out, list] = process.argv.slice(2), browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 600 } }), logs = [];
  page.on('console', (m) => { if (!/GPU stall/.test(m.text())) logs.push(m.type() + ': ' + m.text().slice(0, 600)); }); page.on('pageerror', (e) => logs.push('PAGEERROR ' + e.message + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await page.goto('file://' + require('path').resolve(__dirname, '..', process.env.PAGE || 'game.html') + '?new&debug&day=2&h=10');
  await page.waitForFunction('window.__done === true', null, { timeout: 300000 });
  await page.evaluate(() => { const { G, THREE } = window.__api, up = G.cam.update.bind(G.cam); window.__cam = null; G.cam.update = (...a) => { up(...a); const c = window.__cam; if (c) { G.camera.position.set(...c[0]); G.camera.lookAt(...c[1]); } }; void THREE; });
  for (const [name, day, hour, at, to, js] of JSON.parse(list)) {
    const r = await page.evaluate(([d, h, a, t, j]) => { const { G, startDay } = window.__api; if (d !== null) { G.campaign.muted = 'all'; G.closeDialog(); G.still.people.clear(); G.day = d; G.hour = h; G.loadedPos = false; startDay(true); G.campaign.S.dawned = d; } window.__cam = a ? [a, t] : null; let r; if (j) r = eval(j); return JSON.stringify([+G.still.true?.toFixed(1), G.still.next()?.name, r ?? '']); }, [day, hour, at, to, js || '']);
    await page.waitForFunction((f) => window.__api.G.frame > f + 7, await page.evaluate('window.__api.G.frame'), { timeout: 120000 }); await page.screenshot({ path: out + name + '.png', timeout: 300000 }); console.log(name, r, await page.evaluate(() => { const i = window.__api.G.renderer.info.render; return i.calls + ' draws ' + i.triangles; }));
  }
  console.log([...new Set(logs)].join('\n')); await browser.close();
})();
