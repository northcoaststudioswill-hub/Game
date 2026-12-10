/* Render bot: a crowded, explored world, measured. Draw calls, triangles, time per frame by part,
   and whether GPU memory (geometries, textures) grows while the bot uses every kind of tool for a while.
   node godmode/tests/bot_render.js                                                                   */
const { chromium } = require('playwright');
const path = require('path');
const file = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '../index.html'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(file); await sleep(1000);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.tap('#btnNew'); await sleep(300); await page.tap('#dlgBtns button'); await sleep(600);
  const fresh = async () => { await page.evaluate(() => { setSim(newSim(424242, false)); APP.S.events.length = 0; R.cam.tx = 0; R.cam.tz = 0; R.cam.dist = 26; R.cam.pitch = 0.85; R.cam.yaw = 0.7; }); await sleep(1500); return page.evaluate(() => R.renderer.info.memory.geometries); };
  const g0 = await fresh();
  await page.evaluate(() => {
    APP.tut = -1; const S = APP.S;
    for (let i = 0; i < 20 * 60 * 40 && S.citizens.length < 38; i++) simStep(S, SIM_DT);
    S.events.length = 0;
    // time each part of the frame
    const T = window.__T = {};
    const wrap = name => { const f = window[name]; window[name] = function () { const t = performance.now(); const r = f.apply(this, arguments); T[name] = (T[name] || 0) + performance.now() - t; return r; }; };
    ['renderFrame', 'syncCitizens', 'syncBuildings', 'syncNodes', 'updateFx', 'syncGod', 'updateAtmos', 'updateSky', 'syncBoats', 'updateSea', 'paintFog', 'updateUI', 'simStep', 'handleEvents'].forEach(n => { try { wrap(n); } catch (e) {} });
  });
  const measure = async (label, secs) => {
    await page.evaluate(() => { for (const k in __T) __T[k] = 0; window.__F = 0; const f = () => { __F++; if (!__stopF) requestAnimationFrame(f); }; window.__stopF = false; requestAnimationFrame(f); window.__t0 = performance.now(); });
    await sleep(secs * 1000);
    const r = await page.evaluate(() => { __stopF = true; const ms = performance.now() - __t0; const T = {}; for (const k in __T) T[k] = +(__T[k] / __F).toFixed(2); const i = R.renderer.info; const used = new Set(); R.scene.traverse(o => { if (o.geometry) used.add(o.geometry.uuid); }); return { inScene: used.size, fps: +(__F / ms * 1000).toFixed(1), calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, tex: i.memory.textures, px: R.renderer.getPixelRatio().toFixed(2), people: APP.S.citizens.length, T }; });
    console.log(label + ': ' + JSON.stringify(r));
    return r;
  };
  await page.evaluate(() => { R.cam.tx = 0; R.cam.tz = 0; R.cam.dist = 26; R.cam.pitch = 0.85; R.cam.yaw = 0.7; });
  await sleep(800);
  const a = await measure('village, crowded', 5);
  await page.evaluate(() => { R.cam.dist = 70; R.cam.pitch = 0.6; });
  await sleep(800);
  await measure('zoomed all the way out', 5);
  await page.evaluate(() => { R.cam.dist = 26; });
  // chaos for a while at 4x, then measure again
  await page.evaluate(() => { setSpeed(4); APP.S.freeCycles = true; });
  for (let i = 0; i < 90; i++) {
    await page.evaluate(i => {
      const S = APP.S, fams = Object.keys(TOOLS), fam = fams[i % fams.length], L = TOOLS[fam], t = L[(i * 7) % L.length];
      const c = S.citizens[(i * 13) % Math.max(1, S.citizens.length)], c2 = S.citizens[(i * 17 + 3) % Math.max(1, S.citizens.length)];
      if (t.mode !== 'drag' && c) useTool(S, fam, t.k, { x: c.x + 2, z: c.z, id: c.id, id2: c2 && c2.id, bel: i % 4 });
      if (S.prayers.length && i % 5 === 0) answerPrayer(S, S.prayers[0].id, i % 2 === 0);
    }, i);
    await sleep(700);
  }
  await page.evaluate(() => { setSpeed(1); });
  await sleep(1500);
  const b = await measure('after 60s of chaos at 4x', 5);
  console.log('geometries uploaded ' + a.geos + ' -> ' + b.geos + ', in the scene ' + a.inScene + ' -> ' + b.inScene + ' (uploaded but not in the scene: ' + (a.geos - a.inScene) + ' -> ' + (b.geos - b.inScene) + '), textures ' + a.tex + ' -> ' + b.tex);
  const g1 = await fresh();
  // a second round of chaos: caches (heads per skin and hair, the meteor and comet models) fill once; anything else would keep growing
  await page.evaluate(() => { const S = APP.S; S.freeCycles = true; for (let i = 0; i < 20 * 60 * 25 && S.citizens.length < 36; i++) simStep(S, SIM_DT); S.events.length = 0; setSpeed(4); });
  for (let i = 0; i < 60; i++) {
    await page.evaluate(i => { const S = APP.S, fams = Object.keys(TOOLS), fam = fams[(i * 5) % fams.length], L = TOOLS[fam], t = L[(i * 11) % L.length]; const c = S.citizens[(i * 7) % Math.max(1, S.citizens.length)], c2 = S.citizens[(i * 3 + 1) % Math.max(1, S.citizens.length)]; if (t.mode !== 'drag' && c) useTool(S, fam, t.k, { x: c.x + 2, z: c.z, id: c.id, id2: c2 && c2.id, bel: i % 4 }); }, i);
    await sleep(500);
  }
  await page.evaluate(() => setSpeed(1));
  const g2 = await fresh();
  console.log('LEAK CHECK: fresh world ' + g0 + ' geometries; after one round of chaos ' + g1 + '; after a second round ' + g2 + (g2 > g1 + 6 ? '  <-- STILL GROWING: LEAK' : '  (plateau: caches, no leak)'));
  console.log('errors: ' + (errors.length ? errors.slice(0, 5).join(' | ') : 'none'));
  await browser.close();
})();
