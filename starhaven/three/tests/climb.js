// Starhaven 3D Climb: a bot plays the broken stair with Caelum's jump, double jump and dash, frame by frame, to
// prove each gap can be crossed (and that the dash gap needs the dash); drops into the cells to see Rowan; rises by
// the shaft of light; reaches the summit. Usage: node starhaven/three/tests/climb.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/climb'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a); const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev(() => SH.story.jumpClimb()); await until(() => !SH.story.busy, 40000);
  await ev(() => { const p = SH.actors.player; p.pos.set(0, 0, SH.umbra.UZ + 46); SH.cam.snapBehind(); }); await until(() => SH.actors.player.climb && !SH.story.busy, 40000);
  await page.waitForTimeout(600); await shot('01-stair');
  // one hop: from where she stands to platform i, with the moves given; returns where she landed
  const hop = (i, moves) => ev(([i, moves]) => {
    const S = SH, p = S.actors.player, P = S.umbra.PLATS[i]; S.test.frozen = true; let used = { double: false, dash: false };
    const face = () => { S.cam.yaw = Math.atan2(P.x - p.pos.x, P.z - p.pos.z); };
    const all = S.umbra.PLATS.concat([{ x: 0, z: S.umbra.UZ + 48, r: 3.8, top: 0 }]), from = all.find(q => Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < q.r && Math.abs(q.top - p.pos.y) < 0.2) || { x: p.pos.x, z: p.pos.z, r: 0.5 };
    face(); S.input.script = { x: 0, y: 1 };
    let jumped = false;
    for (let f = 0; f < 600; f++) {
      face();
      const cur = S.umbra.groundAt(p.pos.x, p.pos.z, p.pos.y), dist = Math.hypot(P.x - p.pos.x, P.z - p.pos.z);
      if (!jumped && Math.hypot(p.pos.x - from.x, p.pos.z - from.z) > from.r - (moves.edge || 0.3)) { S.input.press('dodge'); jumped = true; }   // take off at the edge
      else if (jumped && p.air && moves.double && !used.double && p.vy < (moves.doubleVy == null ? 0.5 : moves.doubleVy)) { S.input.press('dodge'); used.double = true; }
      else if (jumped && p.air && moves.dash && used.double && !used.dash && p.vy < 0.5) { S.input.press('bow'); used.dash = true; }
      S.input.script = { x: 0, y: jumped && dist < Math.min(0.6, P.r * 0.5) ? 0 : 1 };   // ease off once over it
      S.test.step(1);
      if (jumped && !p.air && f > 5) break;
      if (p.pos.y < -20) break;
    }
    S.input.script = { x: 0, y: 0 }; for (let k = 0; k < 20; k++) S.test.step(1); S.input.script = null;
    const onIt = Math.hypot(P.x - p.pos.x, P.z - p.pos.z) < P.r && Math.abs(p.pos.y - P.top) < 0.15; S.test.render();   // stays frozen: no real time passes between hops
    return { i, onIt, y: +p.pos.y.toFixed(2), used };
  }, [i, moves]);
  const res = [];
  res.push(await hop(0, { edge: 0.9 }));
  res.push(await hop(1, { jumpAt: 1.3 }));
  res.push(await hop(2, { jumpAt: 1.2, double: true })); await shot('02-double');
  res.push(await hop(3, { jumpAt: 1.4, double: true }));
  // the dash gap: first without the dash (she should fall into the cells), then with it
  const noDash = await hop(4, { jumpAt: 0.3, double: true, doubleVy: 0.2 }); res.push({ noDash });
  await ev(() => { SH.test.frozen = false; }); await until(() => SH.flags.sawCells && !SH.story.busy, 30000); await page.waitForTimeout(400); await shot('03-cells');
  await ev(() => { const p = SH.actors.player, c = SH.umbra.CELLS, cg = SH.umbra.rowanCage; p.pos.set(cg.x + 2.2, c.top, cg.z - 0.6); p.yaw = Math.atan2(cg.x - p.pos.x, cg.z - p.pos.z); SH.cam.snapBehind(); SH.cam.yaw = p.yaw - 0.4; SH.flags.invulnerable = 1; }); await page.waitForTimeout(800); await shot('04-rowan-cage');
  await ev(() => { SH.test.hold = 30; SH.story.interact(); }); await until(() => !SH.story.busy, 30000);
  await ev(() => { const p = SH.actors.player, L = SH.umbra.lift; p.pos.set(L.x, SH.umbra.CELLS.top, L.z); }); await page.waitForTimeout(500); await until(() => !SH.story.busy && SH.actors.player.pos.y > 3, 20000); res.push({ lifted: await ev(() => +SH.actors.player.pos.y.toFixed(2)) });
  res.push(await hop(4, { jumpAt: 0.3, double: true, doubleVy: 0.2, dash: true })); await shot('05-dash');
  res.push(await hop(5, { jumpAt: 1.2 }));
  res.push(await hop(6, { jumpAt: 1.2 }));
  res.push(await hop(7, { jumpAt: 1.0 }));
  await ev(() => { SH.test.frozen = false; }); await until(() => SH.flags.climbed, 10000); await ev(() => { SH.test.hold = 700; }); await page.waitForTimeout(1500); await shot('06-summit');
  // the Swallowing Dark: run north, jump each gap with what it needs, and stay ahead of it
  await until(() => SH.umbra.dark && SH.umbra.dark.on && !SH.story.busy, 40000); await ev(() => { SH.test.hold = 30; });
  const chase = await ev(() => {
    const S = SH, p = S.actors.player, R = S.umbra.ROAD; S.test.frozen = true; let minLead = 99, caught = false, gi = 0, stage = 0;
    for (let f = 0; f < 60 * 40; f++) {
      S.cam.yaw = Math.atan2(2 - p.pos.x, 3); S.input.script = { x: 0, y: 1 };
      const g = R[gi];
      if (g && stage === 0 && p.pos.z > g.z1 - 0.5 && !p.air) { S.input.press('dodge'); stage = 1; }
      else if (g && stage === 1 && p.air && gi >= 1 && p.vy < 0.5) { S.input.press('dodge'); stage = 2; }
      else if (g && stage === 2 && p.air && gi >= 2 && p.vy < 0.3) { S.input.press('bow'); stage = 3; }
      S.test.step(1);
      if (stage > 0 && !p.air) { gi++; stage = 0; (window.__trace = window.__trace || []).push([gi, +(p.pos.z - S.umbra.UZ).toFixed(1), +p.pos.y.toFixed(1), S.story.step, !!(S.umbra.dark && S.umbra.dark.on)]); }
      if (f % 60 === 0) (window.__trace2 = window.__trace2 || []).push([+(p.pos.z - S.umbra.UZ).toFixed(1), +p.pos.y.toFixed(1), p.air, S.story.busy]);
      if (S.umbra.dark && S.umbra.dark.on) minLead = Math.min(minLead, p.pos.z - S.umbra.dark.z);
      if (S.story.busy) { caught = !S.flags.ranDark; break; }
    }
    S.input.script = null; S.test.frozen = false; S.test.render(); return { minLead: +minLead.toFixed(2), caught, ranDark: !!S.flags.ranDark, z: +(p.pos.z - S.umbra.UZ).toFixed(1) };
  }); res.push({ chase }); console.log(JSON.stringify(await ev(() => [window.__trace, window.__trace2])));
  await ev(() => { SH.test.hold = 900; }); await page.waitForTimeout(3000); await shot('07-the-light');
  await until(() => document.querySelector('#page h3').textContent === 'THE DARK', 60000); await ev(() => { SH.test.pageHold = 1200; });
  await until(() => document.getElementById('d-text').textContent.indexOf('Hello, Wren') >= 0, 60000); await page.waitForTimeout(200); await shot('08-lit');
  console.log(JSON.stringify(res)); console.log('errors', errs.slice(0, 6)); await b.close();
})();
