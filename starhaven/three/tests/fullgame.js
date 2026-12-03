// Starhaven 3D: the WHOLE game in one run, the way a player gets through it. No jumps: BEGIN on the title; the prologue
// and Chapter 1 (as tests/playthrough.js plays them); Chapter 1's last page reloads into the Ash Yard; its last page out
// into Starhaven; the marked door into the Training Ring; out into the city; the Library; the terrace (the Tether); the
// rooftops; the north wall; the Five's house (the evening); the end of Chapter 2; Chapter 3's open bay; up into the Vault; home into Chapter 4's Night of Glass. Each part is played by its own test's
// steps (tests/<part>.js, minus the jump straight into it). Between parts it walks to the door the city marks.
// It watches for what breaks a run: a page error, an error the game caught and logged, a part that never ends, a
// moment with no control, no dialogue, no page and nothing happening (a freeze). On any of those it says where.
// Usage: node starhaven/three/tests/fullgame.js OUT_DIR
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const AsyncFunction = (async () => {}).constructor;
// a test's own steps, as a function of (page, out, errs, b, path, fs): from after it loads the page to before its last check
function steps(file, from, to, strip) {
  const L = fs.readFileSync(path.join(__dirname, file), 'utf8').split('\n'); let body = L.slice(from - 1, to - 1).join('\n');
  for (const [a, b] of strip || []) body = a instanceof RegExp ? body.replace(a, b) : body.split(a).join(b);
  return new AsyncFunction('page', 'out', 'errs', 'b', 'path', 'fs', '__dirname', body + '\n;return typeof results !== "undefined" ? results : (typeof steps !== "undefined" ? steps.map(s => s.ok) : []);');
}
function partSteps(name) {
  const src = fs.readFileSync(path.join(__dirname, name + '.js'), 'utf8').split('\n');
  const go = src.findIndex(l => /await page\.goto\(/.test(l)) + 2, end = src.findIndex(l => /check\('No script errors'/.test(l)) + 1;
  const f = steps(name + '.js', go, end, [[/SH\.startAt\('[a-zA-Z]+'\);?/g, ''], ["localStorage.removeItem('starhaven3d.save');", ''], ].concat(src.slice(go - 1, end - 1).some(l => /const FILE\b/.test(l)) ? [] : [[/^/, "const FILE = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html');\n"]]));
  return f;
}
(async () => {
  const out = process.argv[2] || '/tmp/fullgame'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = [], log = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); await page.route(/fonts\./, r => r.abort());
  const say = (s) => { console.log(s); log.push(s); };
  const ev = (f, a) => page.evaluate(f, a).catch(() => null);
  const where = () => ev(() => ({ step: SH.story.step, busy: SH.story.busy, control: SH.actors.player && SH.actors.player.control, goal: document.getElementById('goal').textContent, dlg: document.getElementById('dialog').classList.contains('show') ? document.getElementById('d-text').textContent.slice(0, 90) : null,
    page: document.getElementById('page').classList.contains('show') ? document.querySelector('#page h3').textContent : null, gameErrors: (SH.errors || []).slice(-3), x: SH.actors.player && Math.round(SH.actors.player.pos.x), z: SH.actors.player && Math.round(SH.actors.player.pos.z) }));
  const ready = async (ms) => page.waitForFunction(() => window.SH && SH.story && SH.actors && SH.actors.player && SH.ready !== false, null, { timeout: ms || 30000, polling: 200 }).then(() => true).catch(() => false);
  // tap through the page on screen until the game reloads itself (a part's end), then wait for the new one to stand up
  const tapToReload = async (ms) => { let nav = false; const onNav = f => { if (f === page.mainFrame()) nav = true; }; page.on('framenavigated', onNav); const t0 = Date.now();
    while (!nav && Date.now() - t0 < (ms || 60000)) { const s = await ev(() => ({ ch: document.querySelectorAll('#choices .choice').length, show: document.getElementById('page').classList.contains('show') || document.getElementById('dialog').classList.contains('show') }));
      if (s && s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s && s.show) await page.mouse.click(422, 330).catch(() => {}); await page.waitForTimeout(150); }
    page.off('framenavigated', onNav); if (!nav) return false; await page.waitForLoadState('load').catch(() => {}); return ready(); };
  const sum = []; let broke = null;
  const part = async (name, fn, ms) => { const t0 = Date.now(); let res = null, crash = null;
    try { res = await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error('did not finish in ' + Math.round((ms || 900000) / 60000) + ' min')), ms || 900000))]); } catch (e) { crash = String(e).slice(0, 300); }
    const ge = await ev(() => (SH.errors || []).slice()); const w = await where(); const passed = Array.isArray(res) ? res.filter(Boolean).length : 0, total = Array.isArray(res) ? res.length : 0;
    const ok = !crash && passed === total && !(ge && ge.length) && !errs.length;
    sum.push({ name, ok, passed, total, secs: Math.round((Date.now() - t0) / 1000), crash, gameErrors: ge, pageErrors: errs.slice(), where: w });
    say(`${ok ? 'OK  ' : 'FAIL'} ${name}: ${passed}/${total} in ${Math.round((Date.now() - t0) / 1000)}s` + (crash ? ' CRASH ' + crash : '') + (ge && ge.length ? ' GAME ERRORS ' + JSON.stringify(ge) : '') + (errs.length ? ' PAGE ERRORS ' + JSON.stringify(errs) : ''));
    if (!ok) { say('   where: ' + JSON.stringify(w)); await page.screenshot({ path: path.join(out, 'broke-' + name + '.png') }).catch(() => {}); }
    errs.length = 0; return ok; };

  // ---- 1. BEGIN, the prologue, Chapter 1 (the playthrough's own steps, to the last page of Chapter 1)
  const pt = fs.readFileSync(path.join(__dirname, 'playthrough.js'), 'utf8').split('\n'); const from = pt.findIndex(l => /const steps = \[\]; let n = 0;/.test(l)) + 1, to = pt.findIndex(l => /await run\('continue'/.test(l)) + 1;
  await part('prologue and Chapter 1', () => steps('playthrough.js', from, to)(page, (fs.mkdirSync(path.join(out, 'pt'), { recursive: true }), path.join(out, 'pt')), errs, b, path, fs, __dirname), 2400000);
  fs.mkdirSync(path.join(out, 'pt'), { recursive: true });
  // ---- 2. Chapter 1's last page reloads into the Ash Yard
  const CHAIN = [['ash', 'jumpAsh'], ['ring', 'jumpRing'], ['lib', 'jumpLib'], ['tether', 'jumpTether'], ['roofs', 'jumpRoofs'], ['wall', 'jumpWall'], ['evening', 'jumpEvening']];
  for (let i = 0; i < CHAIN.length; i++) {
    const [name, jump] = CHAIN[i];
    if (i === 0) { const ok = await tapToReload(90000); await part('Chapter 1 ends and reloads into the Ash Yard', async () => [ok && await ev(() => SH.story.step === 'ash' || SH.save.get().last === 'jumpAsh')], 120000); }
    else {   // out into the city, and to the door it marks
      const inCity = await tapToReload(90000) && await page.waitForFunction(() => SH.story.step === 'hub' && !SH.story.busy && SH.actors.player.control, null, { timeout: 60000, polling: 200 }).then(() => true).catch(() => false);
      await part(`out into Starhaven, ${jump} marked`, async () => { if (!inCity) return [false];
        const d = await ev(j => { const t = SH.story.things.find(q => q.state === 'next' && /^door-/.test(q.id)); return t && t.door.part === j ? [t.x, t.z] : null; }, jump);
        if (!d) return [false]; await ev(([x, z]) => { const p = SH.actors.player; p.pos.set(x, SH.world.height(x, z), z); }, d); await page.waitForTimeout(300);
        let nav = false; const onNav = f => { if (f === page.mainFrame()) nav = true; }; page.on('framenavigated', onNav); await page.keyboard.press('e');
        const t0 = Date.now(); while (!nav && Date.now() - t0 < 20000) { await page.waitForTimeout(200); } page.off('framenavigated', onNav);
        return [nav && await ready(), await ev(j => SH.save.get().last === j || SH.story.step !== 'hub', jump)]; }, 180000);
    }
    await page.waitForTimeout(800);
    // the part itself, played by its own test's steps
    await part(name, () => partSteps(name)(page, (fs.mkdirSync(path.join(out, name), { recursive: true }), path.join(out, name)), errs, b, path, fs, __dirname), 1500000);
    fs.mkdirSync(path.join(out, name), { recursive: true });
  }
  // ---- 3. the end of Chapter 2 sails on into Chapter 3: the Tide's Bay, then up from its pier into the Hanging Vault
  const toTide = await tapToReload(90000);
  await part('the end of Chapter 2 sails on to the Tide\'s Bay', async () => [toTide, await ev(() => SH.world.inTide(SH.actors.player.pos.x) || SH.story.busy)], 120000);
  for (const name of ['tide', 'vault']) { await part(name, () => partSteps(name)(page, (fs.mkdirSync(path.join(out, name), { recursive: true }), path.join(out, name)), errs, b, path, fs, __dirname), 1500000); fs.mkdirSync(path.join(out, name), { recursive: true }); }
  // ---- 4. the end of Chapter 3 sails home into Chapter 4: the Night of Glass (its test restarts the part the way
  // CONTINUE does, so it keeps its own start)
  await part('the end of Chapter 3 sails home into the Night of Glass', async () => [await page.waitForFunction(() => SH.story.step === 'siege' || SH.save.get().last === 'jumpSiege', null, { timeout: 90000, polling: 300 }).then(() => true).catch(() => false)], 120000);
  { const src = fs.readFileSync(path.join(__dirname, 'siege.js'), 'utf8').split('\n'), go = src.findIndex(l => /const URL = /.test(l)) + 1, end = src.findIndex(l => /check\('No script errors'/.test(l)) + 1;
    const f = steps('siege.js', go, end, [[/^  await page\.goto\(URL\); await ev\(\(\) => \{ localStorage\.clear\(\);.*$/m, '']]);   // (its helpers, then its steps; not the wipe of the save)
    await part('siege', () => f(page, (fs.mkdirSync(path.join(out, 'siege'), { recursive: true }), path.join(out, 'siege')), errs, b, path, fs, __dirname), 1500000); }
  // ---- 5. the Night of Glass goes straight on into the Lamplighter
  await part('the Night of Glass goes on into the Lamplighter', async () => { const t0 = Date.now(); let ok = false; while (Date.now() - t0 < 90000 && !ok) { ok = await page.evaluate(() => typeof SH !== 'undefined' && SH.story && SH.story.step === 'lamps').catch(() => false); if (!ok && await page.evaluate(() => typeof SH !== 'undefined' && SH.ui && SH.ui.blocking()).catch(() => false)) await page.mouse.click(422, 330); await page.waitForTimeout(200); } return [ok]; }, 120000);
  { const src = fs.readFileSync(path.join(__dirname, 'lamps.js'), 'utf8').split('\n'), go = src.findIndex(l => /const URL = /.test(l)) + 1, end = src.findIndex(l => /check\('No script errors'/.test(l)) + 1;
    const f = steps('lamps.js', go, end, [[/^  await page\.goto\(URL\); await ev\(\(\) => \{ localStorage\.clear\(\);.*$/m, '']]);
    await part('lamps', () => f(page, (fs.mkdirSync(path.join(out, 'lamps'), { recursive: true }), path.join(out, 'lamps')), errs, b, path, fs, __dirname), 1500000); }
  fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(sum, null, 1));
  const bad = sum.filter(s => !s.ok); say(`\n${sum.length - bad.length} of ${sum.length} stretches played through clean.` + (bad.length ? ' Broke at: ' + bad.map(s => s.name).join('; ') : ''));
  await b.close();
})();
