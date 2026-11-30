// The white Stair in the Square of Names: it comes down, Rowan walks down its steps (his feet on them, never through
// them) and stands on the bottom step; then Wren and Rowan walk up it side by side, feet on the steps, to the Dawnhold.
// The world is stepped by hand (drawing only the frames kept), so a slow software renderer doesn't slow the walk.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await ev(() => SH.test.render()); await page.screenshot({ path: `${out}/stair-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const tapOn = () => ev(() => { const d = document.getElementById('dialog').classList.contains('show'), pg = document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show'), ch = document.querySelector('#choices .choice');
    if (ch) ch.click(); else if (d || pg) SH.ui.tap(); });
  // how far a foot sinks below the flat top of the step it is over (0 = none)
  const sink = id => ev(id => { const a = SH.actors, f = id === 'wren' ? a.player.fig : a.npcs.find(n => n.id === id).fig, v = new THREE.Vector3(), s = SH.world.stair; let worst = 0; if (!s) return 0;
    for (const j of ['ankL', 'ankR']) { f.J[j].getWorldPosition(v); if (Math.abs(v.z) > s.half) continue; const k = Math.round((v.x - s.x0) / s.run); if (k < 0 || k >= s.n) continue; const flat = k * s.rise + 0.32; const sk = flat - (v.y - (f.ankH || 0.07)); if (sk > worst && sk > ((SH._why || {}).sk || 0)) { worst = sk; SH._why = { sk: +sk.toFixed(3), id, j, ax: +v.x.toFixed(2), ay: +v.y.toFixed(2), flat: +flat.toFixed(2), wh: +SH.world.height(v.x, v.z).toFixed(2), ik: +(f.st.ikK || 0).toFixed(2), ankH: f.ankH, body: +(id === 'wren' ? a.player.pos.y : a.npcs.find(n => n.id === id).pos.y).toFixed(2) }; } }
    return worst; }, id);
  const stepW = n => ev(n => SH.test.step(n, 1 / 30), n);
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('begin'); });
  for (let i = 0; i < 600 && !(await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control)); i++) { await tapOn(); await page.waitForTimeout(100); }
  await ev(() => { SH.test.fast = false; SH.test.frozen = true; SH.test.noRender = true; SH.story.testSquare(); });
  // talk on until he is on the Stair, walking
  for (let i = 0; i < 600 && !(await ev(() => SH.actors.npcs.some(n => n.id === 'rowan' && n.walkTo))); i++) { await stepW(2); await tapOn(); await page.waitForTimeout(20); }
  await ev(() => { SH._why = null; }); let badDown = 0, worstDown = 0, high = 0, kept = 0;
  for (let i = 0; i < 4000; i++) { const st = await ev(() => { const r = SH.actors.npcs.find(n => n.id === 'rowan'); return { w: !!r.walkTo, x: r.pos.x, y: r.pos.y }; }); if (!st.w) break;
    await stepW(1); { const k = await sink('rowan'); worstDown = Math.max(worstDown, k); if (k > 0.05) badDown++; } if (st.y > 10) high++;
    if (st.x < 9 && kept < 4 && i % 20 === 0) { await snap('down'); kept++; } if (i % 15 === 0) await tapOn(); }
  await stepW(10); await page.waitForTimeout(400); await stepW(4); const end = await ev(() => { const r = SH.actors.npcs.find(n => n.id === 'rowan'); return { x: +r.pos.x.toFixed(2), y: +r.pos.y.toFixed(2) }; });
  check('Rowan walks down the Stair from high up', high > 20, { high });
  check('His feet never sink into a step on the way down (a single frame at a riser allowed)', badDown <= 1, { badDown, worstDown: +worstDown.toFixed(3), why: await ev(() => SH._why) });
  check('He stands on the bottom step, a little above them all', end.x > 2.4 && end.x < 3.0 && Math.abs(end.y - 0.68) < 0.05, end);
  for (let i = 0; i < 200 && !(await ev(() => !document.getElementById('dialog').classList.contains('show'))); i++) { await stepW(2); await page.waitForTimeout(20); }
  await snap('rowan-foot');
  for (let i = 0; i < 600 && !(await ev(() => SH.story.step === 'stair' && !SH.story.busy)); i++) { await stepW(2); await tapOn(); await page.waitForTimeout(30); }
  // she walks to the foot of it herself
  await ev(() => { const p = SH.actors.player; p.pos.set(-2.5, 0, 2.6); });
  for (let i = 0; i < 400 && !(await ev(() => SH.story.step === 'end')); i++) { await ev(() => { SH.actors.player.auto = { x: 2.5, z: 1.6 }; SH.actors.player.autoSpeed = 0.5; }); await stepW(2); }
  check('She walks to the foot of the Stair', await ev(() => SH.story.step === 'end'));
  await ev(() => { SH._why = null; }); let badUp = 0, worstUp = 0, worstUpR = 0, maxY = 0, kept2 = 0, side = null;
  for (let i = 0; i < 6000; i++) { if (await ev(() => document.getElementById('page').classList.contains('show') || SH.story.step === 'dawnhold')) break;
    await stepW(1); if (i % 10 === 0) await tapOn(); await page.waitForTimeout(4);
    { const k = await sink('wren'); worstUp = Math.max(worstUp, k); if (k > 0.05) badUp++; } worstUpR = Math.max(worstUpR, await sink('rowan'));
    const s = await ev(() => { const p = SH.actors.player, r = SH.actors.npcs.find(n => n.id === 'rowan'); return { y: p.pos.y, gap: Math.hypot(p.pos.x - r.pos.x, p.pos.z - r.pos.z), well: Math.hypot(p.pos.x, p.pos.z) }; });
    maxY = Math.max(maxY, s.y); if (s.y > 1.2) side = side || s; if (s.y > 1 && kept2 < 4 && i % 25 === 0) { await snap('up'); kept2++; } }
  check('She and Rowan go up it side by side', maxY > 3 && side && side.gap > 0.9 && side.gap < 1.8, { maxY: +maxY.toFixed(2), side });
  check('Her feet stay on the steps going up (a single frame at a riser allowed)', badUp <= 1, { badUp, worstUp: +worstUp.toFixed(3), why: await ev(() => SH._why) });
  check('His feet stay on the steps going up', worstUpR < 0.05, { worstUpR: +worstUpR.toFixed(3) });
  await ev(() => { SH.test.frozen = false; SH.test.noRender = false; SH.test.fast = true; });
  let top = false; for (let i = 0; i < 400 && !top; i++) { top = await ev(() => SH.story.step === 'dawnhold'); await tapOn(); await page.waitForTimeout(100); }
  check('...and at the top, the Dawnhold, the Stair gone', top && await ev(() => SH.world.stair === null));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
