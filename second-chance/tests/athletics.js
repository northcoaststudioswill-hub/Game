// The moves that need no button, checked one by one with the real controls: running into things, and the new fight moves.
//   node tests/athletics.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const shots = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file://' + path.resolve(__dirname, '../index.html') + '#part2'); await page.waitForTimeout(1200);
  await page.evaluate(() => {
    localStorage.clear(); SC.manual = true; const pl = SC.player, I = SC.input, cam = SC.cam, W = SC.world;
    SC.ui.closeMenu(); SC.state = 'play'; SC.ui.showHud(true); pl.setPath('ember'); pl.control = true; pl.hp = pl.maxHp(); pl.model.group.visible = true; SC.flags = SC.flags || {};
    const step = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); };
    // hold the stick toward a world direction, the way a thumb would, relative to the camera
    const hold = (dx, dz) => { const cy = cam.yaw; I.script = { x: -dx * Math.cos(cy) + dz * Math.sin(cy), y: dx * Math.sin(cy) + dz * Math.cos(cy) }; };
    window.A = { step, hold, log: [], seen: {},
      at(area, x, z, yaw) { if (W.areaId !== area) { SC.story.people = []; W.loadArea(area, null); } SC.clearEnemies(); I.script = null; I.clear && ['attack', 'dodge', 'power', 'interact'].forEach(k => I.clear(k)); pl.place(x, W.ground(x, z, 3), z, yaw); pl.setState('idle'); cam.mode = 'follow'; cam.lock = null; cam.snapBehind(yaw); step(8); },
      run(dx, dz, secs, watch) { for (let i = 0; i < secs * 30; i++) { hold(dx, dz); step(1); A.seen[pl.state] = (A.seen[pl.state] || 0) + 1; if (watch) watch(i); } I.script = null; step(10); },
      pos: () => [pl.pos.x, pl.pos.y, pl.pos.z].map(v => +v.toFixed(2)) };
  });
  const snap = async n => { if (shots) { await page.evaluate(() => SC.gfx.render()); await page.waitForTimeout(150); await page.screenshot({ path: path.join(shots, n + '.png') }); } };
  const ev = (f, a) => page.evaluate(f, a);
  const res = {};
  // 1. the diner counter: a vault over it, between two stools, onto the floor behind
  res.vault = await ev(() => { A.at('diner', -0.5, -3.2, 0); A.seen = {}; let mid = null;
    A.run(0, 1, 1.6, i => { if (SC.player.state === 'vault' && !mid) mid = A.pos(); });
    return { mid, end: A.pos(), seen: Object.keys(A.seen), ok: SC.player.pos.z > 2.0 && !!A.seen.vault }; });
  await ev(() => { A.at('diner', -0.5, -3.2, 0); for (let i = 0; i < 40 && SC.player.state !== 'vault'; i++) { A.hold(0, 1); A.step(1); } A.step(5); }); await snap('a1-vault');
  // 2. Canal Street: up onto a parked car's roof, then on along it
  res.climb = await ev(() => { A.at('canal', -3, 15.6, Math.PI); A.seen = {}; let top = 0;
    A.run(0, -1, 2.2, () => { top = Math.max(top, SC.player.pos.y); });
    return { top: +top.toFixed(2), seen: Object.keys(A.seen), ok: top > 1.3 && !!A.seen.climbup }; });
  await ev(() => { A.at('canal', -3, 15.6, Math.PI); for (let i = 0; i < 60 && !(SC.player.state === 'climbup' && SC.player.st > 0.3); i++) { A.hold(0, -1); A.step(1); } }); await snap('a2-climb');
  // 3. the canal railing: never over it into the water
  res.railing = await ev(() => { A.at('canal', 0, -8, Math.PI); A.seen = {}; A.run(0, 1, 2.0); return { end: A.pos(), seen: Object.keys(A.seen), ok: SC.player.pos.z < -4.0 && !A.seen.vault }; });
  // 4. a sprint along the street, then the slide into three Hollows: they go down; then the stomp on one of them
  res.slide = await ev(() => { A.at('canal', -36, -10, Math.PI / 2); A.seen = {}; const pl = SC.player;
    const E = [0, 1, 2].map(i => SC.spawnEnemy('hollow', -20 + i * 0.4, 0, -10.6 + i * 0.6, null)); E.forEach(e => { e.state = 'chase'; e.cool = 99; e.model.group.scale.set(1, 1, 1); });
    let sprinted = false; for (let i = 0; i < 80; i++) { A.hold(1, 0); A.step(1); if (pl.sprinting) sprinted = true; if (pl.pos.x > -23.5 && pl.sprinting) break; }
    SC.input.press('dodge'); A.step(3); const sliding = pl.state === 'slide'; for (let i = 0; i < 20; i++) { A.hold(1, 0); A.step(1); }
    SC.input.script = null; const down = E.filter(e => e.state === 'down').length; A.step(2);
    // the stomp: walk to the nearest one on the ground and attack
    const d = E.filter(e => e.state === 'down').sort((a, b) => a.pos.distanceTo(pl.pos) - b.pos.distanceTo(pl.pos))[0];
    let stomped = false;
    if (d) { E.forEach(e => { if (e !== d && e.state !== 'down') e.remove(); });
      for (let i = 0; i < 25 && d.pos.distanceTo(pl.pos) > 1.95; i++) { const dx = d.pos.x - pl.pos.x, dz = d.pos.z - pl.pos.z, L = Math.hypot(dx, dz); A.hold(dx / L, dz / L); A.step(1); }
      SC.input.script = null; const hp0 = d.hp, st0 = d.state + d.st.toFixed(2); SC.input.press('attack'); A.step(2); stomped = pl.state === 'attack' && pl.combo === 7; A.step(6); A.dbg = [st0, d.state + d.st.toFixed(2), hp0, d.hp, d.pos.distanceTo(pl.pos).toFixed(2)]; A.step(14); }
    return { dbg: A.dbg, sprinted, sliding, down, stomped, stomps: pl.stats.stomps || 0, sweeps: pl.stats.sweeps || 0, ok: sprinted && sliding && down >= 1 && stomped && (pl.stats.stomps || 0) >= 1 }; });
  await ev(() => { A.at('canal', -36, -10, Math.PI / 2); const pl = SC.player; [0, 1].forEach(i => { const e = SC.spawnEnemy('hollow', -20, 0, -10.6 + i * 0.8, null); e.state = 'chase'; e.cool = 99; e.model.group.scale.set(1, 1, 1); });
    for (let i = 0; i < 80; i++) { A.hold(1, 0); A.step(1); if (pl.pos.x > -23.5 && pl.sprinting) break; } SC.input.press('dodge'); A.step(6); }); await snap('a3-slide');
  // 5. surrounded: the end of the string turns into a spin kick that hits all round
  res.spin = await ev(() => { A.at('canal', 0, -9, Math.PI); SC.clearEnemies(); const pl = SC.player;
    const E = [[0, -7.6], [1.3, -9.6], [-1.3, -9.8]].map(p => { const e = SC.spawnEnemy('hollow', p[0], 0, p[1], null); e.state = 'chase'; e.model.group.scale.set(1, 1, 1); e.hp = e.maxHp = 400; e.bind(6); return e; });
    let spun = false; const tr = []; for (let n = 0; n < 6; n++) { SC.input.press('attack'); for (let i = 0; i < 8; i++) { A.step(1); if (pl.spin && pl.combo === 2) spun = true; } tr.push(pl.state + pl.combo); }
    A.step(16); const hit = E.filter(e => e.hp < 400).length;
    return { spun, hit, tr, spins: pl.stats.spins || 0, ok: spun && hit === 3 }; });
  await ev(() => { A.at('canal', 0, -9, Math.PI); const pl = SC.player; [[0, -7.6], [1.3, -9.6], [-1.3, -9.8]].forEach(p => { const e = SC.spawnEnemy('hollow', p[0], 0, p[1], null); e.state = 'chase'; e.cool = 99; e.model.group.scale.set(1, 1, 1); e.hp = 400; });
    for (let n = 0; n < 4; n++) { SC.input.press('attack'); A.step(8); } A.step(3); }); await snap('a4-spin');
  // 6. up on a car roof with a Hollow below: attack drops him onto it, with the slam
  res.drop = await ev(() => { A.at('canal', -3, 15.6, Math.PI); for (let i = 0; i < 70 && !(SC.player.pos.y > 1.3 && SC.player.state === 'run'); i++) { A.hold(0, -1); A.step(1); } SC.input.script = null; A.step(10);
    const pl = SC.player, high = pl.pos.y > 1.3, e = SC.spawnEnemy('hollow', pl.pos.x + 0.4, 0, pl.pos.z - 3.8, null); e.state = 'chase'; e.cool = 99; e.model.group.scale.set(1, 1, 1); const hp0 = e.hp;
    pl.yaw = Math.atan2(e.pos.x - pl.pos.x, e.pos.z - pl.pos.z); SC.input.press('attack'); A.step(2); const dropping = pl.state === 'drop'; A.step(40);
    return { high, dropping, landed: pl.pos.y < 0.2, hurt: e.hp < hp0, ok: high && dropping && pl.pos.y < 0.2 && e.hp < hp0 }; });
  // 7. off the market's crate stack: a drop taken running is rolled out of
  res.roll = await ev(() => { A.at('canal', -27, -8, Math.PI); const pl = SC.player; pl.pos.y = 4.5; pl.onGround = false; pl.vy = 0; pl.setState('run'); let rolled = false;
    for (let i = 0; i < 40; i++) { A.hold(0, 1); A.step(1); if (pl.state === 'landroll') rolled = true; } SC.input.script = null; A.step(10); return { rolled, ok: rolled && pl.onGround }; });
  console.log(JSON.stringify(res, null, 1)); console.log(errs.length ? 'ERRORS ' + errs.join('\n') : 'no console errors');
  const pass = Object.values(res).every(r => r.ok) && !errs.length; console.log(pass ? 'PASS' : 'FAIL');
  await browser.close(); process.exit(pass ? 0 : 1);
})();
