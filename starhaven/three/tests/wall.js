// Chapter 2, night on the north wall: the Five on the wall; Iris calls (a gold beam) and the first wave comes up two
// ladders; Garrick bashes, Thane lays lanterns, Vesper pins; the second wave up all four; the Hound: a cut out of the
// light rings off it; in a lantern's light it softens and can be cut; its pounce parried; it falls; Iris's vision.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(200); await page.screenshot({ path: `${out}/wall-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f, a).catch(() => false)) return true; await page.waitForTimeout(100); } return false; };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  // clear the glasslings that are up: cut each down and light its shards (keeping her safe)
  const clearGlass = () => ev(() => { const p = SH.actors.player; p.inv = 5; p.hp = 5; for (const w of SH.wall.foes) { if (w.dead || w.kind !== 'glassling' || w.state === 'climb') continue; if (w.state !== 'shattered') SH.actors.hurtWolf(w, 9, 0, 1, {}); if (w.state === 'shattered') SH.lib.paintLantern({ pos: w.pos.clone(), yaw: 0 }); } });

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpWall'); });
  await advance(() => SH.wall.active && !SH.story.busy, 60000);
  check('The wall at night, the Five on it, the first wave called', await ev(() => SH.story.step === 'wall' && ['garrick', 'iris', 'thane', 'vesper', 'caelum'].every(id => SH.actors.npcs.find(n => n.id === id && !n.hidden)) && SH.wall.wave === 1));
  await until(() => SH.wall.beamT > 0, 8000);
  check('Iris calls the ladder: a gold beam where they will climb', await ev(() => SH.wall.beam.material.opacity > 0.1));
  await until(() => SH.wall.foes.filter(w => w.kind === 'glassling').length >= 4, 20000); await page.waitForTimeout(1500);
  await snap('wave1');
  // let the Five act for a while
  const acted = { g: false, t: false, v: false };
  for (let i = 0; i < 60 && !(acted.g && acted.t && acted.v); i++) { await page.waitForTimeout(300);
    const a = await ev(() => ({ g: !!SH.flags.toldGarrick, t: !!SH.flags.toldThane, v: !!SH.flags.toldBindW })); Object.assign(acted, { g: acted.g || a.g, t: acted.t || a.t, v: acted.v || a.v }); await ev(() => { SH.actors.player.hp = 5; SH.actors.player.inv = 2; }); }
  check('Garrick bashes, Thane lays a lantern, Vesper pins one', acted.g && acted.t && acted.v, acted);
  for (let i = 0; i < 40 && await ev(() => SH.wall.wave === 1); i++) { await clearGlass(); await advance(() => !SH.story.busy, 3000); await page.waitForTimeout(300); }
  check('The first wave cleared, the second comes up all four ladders', await until(() => SH.wall.wave === 2, 20000));
  for (let i = 0; i < 60 && !(await ev(() => !!SH.wall.hound)); i++) { await clearGlass(); await advance(() => !SH.story.busy || !!SH.wall.hound, 3000); await page.waitForTimeout(300); }
  await advance(() => SH.wall.hound && SH.wall.hound.state === 'prowl' && !SH.story.busy, 30000);
  check('The Glasswright\'s Hound comes over the wall, with its name and bar', await ev(() => SH.wall.hound && document.getElementById('boss').classList.contains('on')));
  await snap('hound');
  // out of the light: a cut rings off it
  const hard = await ev(() => { SH.lib.clearLanterns(); const w = SH.wall.hound; w.soft = 0; return SH.actors.hurtWolf(w, 2, 0, 1, {}); });
  check('Out of the light, a cut rings off it', hard === false);
  // in a lantern's light it softens
  await ev(() => { const w = SH.wall.hound; SH.lib.paintLantern({ pos: w.pos.clone(), yaw: 0 }); });
  await until(() => SH.wall.hound.soft > 0.6, 5000);
  const soft = await ev(() => { const w = SH.wall.hound, hp = w.hp; const ok = SH.actors.hurtWolf(w, 2, 0, 1, {}); return { ok, hp, now: w.hp }; });
  check('In a lantern\'s light it softens and a cut goes in', soft.ok && soft.now < soft.hp, soft);
  await snap('soft');
  // its pounce, parried
  let parried = false; for (let i = 0; i < 6 && !parried; i++) {
    await until(() => SH.wall.hound.parryWin, 15000);
    await ev(() => { const p = SH.actors.player, w = SH.wall.hound; p.yaw = Math.atan2(w.pos.x - p.pos.x, w.pos.z - p.pos.z); p.state = 'free'; p.cool = 0; p.inv = 0; const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d > 3) { p.pos.x = w.pos.x - dx / d * 2.5; p.pos.z = w.pos.z - dz / d * 2.5; } SH.input.press('dodge'); });
    await page.waitForTimeout(150); parried = await ev(() => (SH.wall.hound.parried || 0) > 0); await ev(() => { SH.actors.player.hp = 5; }); }
  check('Its pounce can be parried', parried);
  // bring it down in the light
  for (let i = 0; i < 30 && await ev(() => !SH.wall.hound.dead); i++) { await ev(() => { const w = SH.wall.hound; SH.lib.paintLantern({ pos: w.pos.clone(), yaw: 0 }); w.soft = 1; SH.actors.hurtWolf(w, 4, 0, 1, { ctr: true }); SH.actors.player.hp = 5; }); await page.waitForTimeout(150); }
  check('Lit and cut, the Hound falls', await ev(() => SH.wall.hound.dead));
  const end = await advance(() => document.getElementById('page').classList.contains('show') && /NORTH WALL/.test(document.querySelector('#page h3').textContent), 60000);
  await snap('end');
  check('The wall holds; Iris sees iron reaching south', end);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
