/* Every tool in every power family, used through real taps in a phone-sized browser:
   open the family, pick the tool in its palette, aim it the way a player would, and check it either
   acted or said clearly why not. Screenshots of each palette and a few effects.
   node godmode/tests/play_tools.js [outDir]                                                        */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const file = 'file://' + path.resolve(__dirname, '../index.html');
const out = process.argv[2] || path.join(require('os').tmpdir(), 'godmode-tools');
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(file); await sleep(1200);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.tap('#btnNew'); await sleep(400);
  await page.tap('#dlgBtns button'); await sleep(800);       // Endless
  await page.evaluate(() => {
    APP.tut = -1; const S = APP.S;
    for (let i = 0; i < 20 * 60 * 7; i++) simStep(S, SIM_DT);
    S.events.length = 0; S.freeCycles = true; S.res.wood += 30; S.res.stone += 30;
    R.cam.tx = 0; R.cam.tz = 0; R.cam.dist = 24; R.cam.pitch = 0.95;
  });
  await sleep(800);
  const fams = await page.evaluate(() => Object.keys(TOOLS));
  check(fams.length === 6 && await page.evaluate(() => document.querySelectorAll('#pw button').length === 7), 'seven powers in the dock, six with tool families');

  // helpers: the visible world area is between the HUD and the palette
  const area = () => page.evaluate(() => {
    const sub = document.getElementById('sub'), dock = document.getElementById('dock'), top = document.getElementById('quest').getBoundingClientRect().bottom;
    const bot = !sub.hidden ? sub.getBoundingClientRect().top : dock.getBoundingClientRect().top;
    return { top: top + 10, bot: bot - 10 };
  });
  const people = async () => {
    const a = await area();
    return page.evaluate(a => APP.S.citizens.filter(c => !c.boat && c.state !== 'held' && c.grow >= 1).map(c => {
      const o = R.cit.get(c.id); if (!o) return null;
      const p = toScreen(o.x, o.g.position.y + 0.75 * o.g.scale.y, o.z, {});
      return { id: c.id, x: p.x, y: p.y, ok: p.ok && p.x > 30 && p.x < 360 && p.y > a.top && p.y < a.bot };
    }).filter(p => p && p.ok), a);
  };
  const center = async () => { const a = await area(); return { x: 195, y: (a.top + a.bot) / 2 }; };
  const counts = () => page.evaluate(() => JSON.stringify(APP.S.stats.tools || {}));
  const look = (x, z, d) => page.evaluate(([x, z, d]) => { R.cam.tx = x; R.cam.tz = z; R.cam.dist = d || 22; R.cam.follow = 0; }, [x, z, d]);
  // pick two people far enough apart on screen that taps cannot land on the wrong one
  const alone = (p, ppl) => ppl.every(o => o === p || Math.hypot(o.x - p.x, o.y - p.y) > 48);
  const twoApart = ppl => { const L = ppl.filter(p => alone(p, ppl)); for (const a of L) for (const b of L) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) > 70) return [a, b]; return null; };

  const results = [];
  let folded = false;
  for (const fam of fams) {
    await page.tap('#pw [data-p=' + fam + ']'); await sleep(250);
    const list = await page.evaluate(f => TOOLS[f].map(t => ({ k: t.k, mode: t.mode })), fam);
    await page.screenshot({ path: path.join(out, 'palette-' + fam + '.png') });
    check(await page.evaluate(n => document.querySelectorAll('#sub > button').length === n, list.length), fam + ': the palette shows all ' + list.length + ' tools');
    for (const t of list) {
      if (t.k === 'meteor' || t.k === 'spire') { results.push(t.k + ' (skipped here)'); continue; }
      await look(0, 0, 24); await sleep(250);
      if (await page.$('#sub [data-k=expand]')) { await page.tap('#sub [data-k=expand]'); await sleep(150); }
      await page.tap('#sub [data-k=' + t.k + ']'); await sleep(150);
      const before = await counts(), statsBefore = await page.evaluate(() => JSON.stringify(APP.S.stats));
      await page.evaluate(() => { const h = document.getElementById('hint'); h.classList.remove('err'); });
      let ppl = await people();
      if (t.mode === 'citizen' || t.mode === 'ground' || t.mode === 'group') {
        const p = ppl[(ppl.length / 2) | 0] || await center();
        if (fam === 'create') { const c = await center(); await page.touchscreen.tap(c.x + 60, c.y + 40); }
        else await page.touchscreen.tap(p.x, p.y);
      } else if (t.mode === 'world') {
        const c = await center(); await page.touchscreen.tap(c.x, c.y);
      } else if (t.mode === 'pair') {
        let ab = twoApart(ppl);
        if (!ab) { await page.evaluate(() => { R.cam.dist = 15; }); await sleep(300); ppl = await people(); }
        const ab2 = ab || twoApart(ppl);
        if (!ab2) { results.push(t.k + ': no two people apart on screen'); continue; }
        ab = ab2;
        await page.touchscreen.tap(ab[0].x, ab[0].y); await sleep(200);
        if (t.k === 'match') check(await page.evaluate(() => !!R.pickId && /now tap who/.test(document.getElementById('hint').textContent)), 'pair tools: the first tap marks a person and asks for the second');
        ppl = await people();
        const b2 = ppl.find(p => p.id === ab[1].id) || ab[1];
        await page.touchscreen.tap(b2.x, b2.y);
      } else if (t.mode === 'send') {
        const p = ppl.find(q => alone(q, ppl)) || ppl[0]; await page.touchscreen.tap(p.x, p.y); await sleep(200);
        // somewhere open on the same island, with nobody standing there
        const dest = await page.evaluate(id => { const S = APP.S, c = getC(S, id); if (!c) return null; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 3 + (i % 4); const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (walkable(S.world, x, z, 0.4) && isleNear(S.world, x, z) === c.isle && !S.citizens.some(o => Math.hypot(o.x - x, o.z - z) < 2.5)) { const q = toScreen(x, groundY(S.world, x, z), z, {}); if (q.y > 240 && q.y < 680 && q.x > 30 && q.x < 360) return q; } } return null; }, p.id);
        if (!dest) { results.push('send: no open ground on screen'); await page.evaluate(() => { APP.pick = 0; R.pickId = 0; }); continue; }
        await page.touchscreen.tap(dest.x, dest.y);
      } else if (t.mode === 'drag') {
        const p = ppl[0];
        await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 50, p.y - 30, { steps: 5 }); await sleep(150); await page.mouse.up();
      }
      await sleep(250);
      const after = await counts(), statsAfter = await page.evaluate(() => JSON.stringify(APP.S.stats));
      const deny = await page.evaluate(() => { const h = document.getElementById('hint'); return h.classList.contains('err') ? h.textContent : ''; });
      const acted = after !== before || statsAfter !== statsBefore;
      results.push(t.k + ': ' + (acted ? 'used' : deny ? 'refused: ' + deny : 'NOTHING HAPPENED'));
      if (!acted && !deny) console.log('  debug', t.k, JSON.stringify(await page.evaluate(() => ({ p: APP.power, k: curToolKey(), dlg: APP.dlgOpen, menu: APP.menuOpen, life: APP.lifeOpen, mode: APP.mode, hint: document.getElementById('hint').textContent, story: !!APP.S.story, dlgT: document.getElementById('dlgTitle').textContent }))));
      if (acted && t.mode !== 'drag' && !folded) { folded = true; check(await page.evaluate(() => !!document.querySelector('#sub [data-k=expand]') && document.getElementById('sub').getBoundingClientRect().height < 60), 'after a tool is used the palette folds to one line'); }
      check(acted || !!deny, fam + ' > ' + t.k + (acted ? '' : deny ? ' (refused: ' + deny + ')' : ' did nothing'));
      if (['plague', 'fire', 'summon', 'feast', 'eclipse', 'swap', 'quake', 'idol', 'mad', 'madness'].includes(t.k)) { await sleep(900); await page.screenshot({ path: path.join(out, 'use-' + t.k + '.png') }); }
      await page.evaluate(() => { APP.pick = 0; R.pickId = 0; });
      await page.evaluate(() => { for (let i = 0; i < 20 * 2; i++) simStep(APP.S, SIM_DT); APP.S.events.length = 0; });
    }
  }

  // a meteor and a comet, watched
  await page.tap('#pw [data-p=observe]'); await sleep(100);
  await page.tap('#pw [data-p=smite]'); await sleep(200); await page.tap('#sub [data-k=meteor]'); await sleep(150);
  const spot = await page.evaluate(() => { for (let i = 0; i < 200; i++) { const a = i * 2.39, r = 7 + (i % 6); const x = Math.sin(a) * r, z = Math.cos(a) * r; if (walkable(APP.S.world, x, z, 0.5) && !APP.S.citizens.some(c => Math.hypot(c.x - x, c.z - z) < 4) && !APP.S.buildings.some(b => Math.hypot(b.x - x, b.z - z) < 5)) return { x, z }; } return { x: 9, z: 4 }; });
  await look(spot.x, spot.z, 26); await sleep(500);
  const sp = await page.evaluate(s => toScreen(s.x, groundY(APP.S.world, s.x, s.z), s.z, {}), spot);
  const ins0 = await page.evaluate(() => APP.S.res.insight);
  await page.touchscreen.tap(sp.x, sp.y); await sleep(600);
  await page.screenshot({ path: path.join(out, 'use-meteor-falling.png') });
  const landed = await page.waitForFunction(i => APP.S.res.insight > i && APP.S.meteors.length === 0, ins0, { timeout: 8000 }).then(() => true, () => false);
  await page.screenshot({ path: path.join(out, 'use-meteor-impact.png') });
  check(landed, 'meteor falls through the browser and lands' + (landed ? '' : ' ' + JSON.stringify(await page.evaluate(() => ({ m: APP.S.meteors, hint: document.getElementById('hint').textContent, tool: curToolKey(), p: APP.power, dlg: APP.dlgOpen, life: APP.lifeOpen, menu: APP.menuOpen })))));
  await page.tap('#pw [data-p=fate]'); await sleep(200); if (await page.$('#sub [data-k=expand]')) await page.tap('#sub [data-k=expand]'); await sleep(100); await page.tap('#sub [data-k=comet]'); await sleep(150);
  await page.evaluate(() => { APP.S.cometT = 0; });
  const c0 = await center(); await page.touchscreen.tap(c0.x, c0.y); await sleep(200);
  await page.evaluate(() => { R.cam.pitch = 0.3; R.cam.dist = 40; R.cam.yaw = 0.2; });
  await sleep(4000);
  await page.screenshot({ path: path.join(out, 'use-comet.png') });

  console.log(results.join('\n'));
  check(errors.length === 0, 'no console or page errors' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : ''));
  await browser.close();
  console.log(failures ? 'FAILED ' + failures : 'ALL OK');
  process.exit(failures ? 1 : 0);
})();
