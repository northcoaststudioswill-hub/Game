// Starhaven 3D fight check: the cut trails and sparks, the finishing cut, a wolf's warning ring and red eyes, a
// perfect dodge, the bow's over-the-shoulder view with its reticle, and a lost-name stone being read.
// Usage: node starhaven/three/tests/fight.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/fight'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a);
  const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.start(); });
  await until(() => SH.story.ready, 60000);
  // set the scene: Wren in the wood, a wolf in front of her, awake
  await ev(() => {
    SH.test.frozen = true; SH.flags.wolvesAwake = 1; SH.flags.armed = 1; SH.flags.invulnerable = 1;
    const p = SH.actors.player; p.pos.set(84, 0, SH.world.roadZ(84)); p.yaw = Math.PI / 2; SH.cam.snapBehind(); SH.cam.yaw = Math.PI / 2 + 0.6;
    const [w, w2] = SH.actors.wolves; w.pos.set(86.2, 0, SH.world.roadZ(86)); w.aggro = true; w.state = 'circle'; w.st = w.t; w.hp = 99; w2.pos.set(70, 0, 20); w2.aggro = false;
    SH.test.step(30);
  });
  // first cut, caught mid-sweep
  await ev(() => { const w = SH.actors.wolves[0]; w.state = 'hurt'; w.st = w.t; SH.input.press('attack'); SH.test.step(9); SH.test.render(); }); await shot('01-cut1');
  await ev(() => { SH.test.step(4); SH.test.render(); }); await shot('02-impact');
  // the finishing cut
  await ev(() => { const p = SH.actors.player; p.combo = 2; p.state = 'free'; SH.test.step(2); p.state = 'attack'; p.st = p.t; p.k = 0; p.hit = {}; p.slashed = false; const w = SH.actors.wolves[0]; p.pos.set(84, 0, SH.world.roadZ(84)); p.yaw = Math.PI / 2; w.pos.set(p.pos.x + 1.6, 0, p.pos.z); w.state = 'hurt'; w.st = w.t; SH.test.step(10); SH.test.render(); }); await shot('03-finisher');
  await ev(() => SH.test.step(30));
  // a wolf gathering itself to spring: the red ring closing, its eyes gone red
  await ev(() => { const p = SH.actors.player, w = SH.actors.wolves[0]; p.state = 'free'; p.pos.set(84, 0, SH.world.roadZ(84)); p.yaw = Math.PI / 2; w.pos.set(p.pos.x + 3.2, 0, p.pos.z + 0.6); w.state = 'crouch'; w.st = w.t; w.warned = false; SH.cam.yaw = Math.PI / 2 + 0.3; SH.test.step(12); SH.test.render(); }); await shot('04-warning');
  // the perfect dodge, the instant it springs
  const dodge = await ev(() => { const p = SH.actors.player; SH.test.step(22); SH.input.press('dodge'); SH.test.step(6); SH.test.render(); return { counter: p.counter, perfect: SH.actors.perfect || 0, scale: SH.fx.scale }; }); await shot('05-perfect-dodge');
  await ev(() => { SH.test.step(30); const p = SH.actors.player, w = SH.actors.wolves[0]; p.counter = 1; p.pos.set(84, 0, SH.world.roadZ(84)); p.yaw = Math.PI / 2; SH.cam.yaw = Math.PI / 2 + 0.6; w.pos.set(p.pos.x + Math.sin(p.yaw) * 1.5, 0, p.pos.z + Math.cos(p.yaw) * 1.5); w.state = 'hurt'; w.st = w.t; p.state = 'free'; SH.input.press('attack'); SH.test.step(13); SH.test.render(); }); await shot('06-counter');
  // the bow, drawn: the camera over her shoulder, the reticle, then at full draw
  await ev(() => { SH.test.step(40); const p = SH.actors.player; for (const w of SH.actors.wolves) { w.pos.set(70, 0, 30); w.aggro = false; } p.pos.set(100, 0, 2); p.yaw = Math.PI / 2; SH.cam.lock = null; SH.cam.snapBehind(); SH.test.step(4); SH.input.held.bow = true; SH.test.step(14); SH.test.render(); }); await shot('07-bow-draw');
  await ev(() => { SH.test.step(30); SH.test.render(); }); await shot('08-bow-full');
  const arrow = await ev(() => { SH.input.held.bow = false; SH.test.step(8); SH.test.render(); const a = SH.actors.arrows[SH.actors.arrows.length - 1]; return a ? { y: a.pos.y, x: a.pos.x } : null; }); await shot('09-loose');
  // a lost name
  await ev(() => { SH.test.frozen = false; const p = SH.actors.player, n = SH.world.names[0]; p.pos.set(n.x + Math.sin(n.r) * 1.7, 0, n.z + Math.cos(n.r) * 1.7); p.yaw = n.r + Math.PI; SH.cam.snapBehind(); SH.cam.yaw = n.r + Math.PI + 0.7; });
  await page.waitForTimeout(700); await shot('10-name-stone');
  await ev(() => { SH.test.hold = 700; SH.story.interact(); }); await page.waitForTimeout(1400); await shot('11-name-read');
  await until(() => !SH.story.busy, 20000);
  // read the rest from where they stand, for the reward
  const names = await ev(async () => { SH.test.hold = 10; for (let i = 1; i < 5; i++) { const n = SH.world.names[i], p = SH.actors.player; p.pos.set(n.x - 1.4, 0, n.z); SH.test.step(2); SH.story.interact(); await new Promise(r => { const t = setInterval(() => { if (!SH.story.busy) { clearInterval(t); r(); } }, 50); }); } return { found: SH.story.names, hearts: SH.T.hearts, hp: SH.actors.player.hp }; });
  await page.waitForTimeout(500); await shot('12-all-names');
  console.log(JSON.stringify({ dodge, arrow, names }));
  console.log('errors', errs.slice(0, 6)); await b.close();
})();
