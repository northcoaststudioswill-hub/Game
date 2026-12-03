// The Sun Garden: an arch in the Dawnhold's east wall by Rowan's terrace, and beyond it the rose walk, the aviary and
// swing, steps down to the sundial, the Long Water, the orangery, a tea table, and the belvedere over the cloud.
// Seven things to look at; a spark for seeing them all. The rest of the Dawnhold keeps its walls.
// Usage: node starhaven/three/tests/garden.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = [];
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f).catch(() => false)) return true; await page.waitForTimeout(120); } return false; };
  await ev(() => { localStorage.removeItem('starhaven3d.save'); SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.start(); }); await until(() => SH.story.ready, 60000);
  await ev(() => SH.story.jumpDawn()); await page.waitForTimeout(2500);
  check('She arrives in the Dawnhold and the garden is there', await until(() => SH.story.step === 'dawnhold' && !SH.story.busy, 60000) && await ev(() => SH.garden.built && SH.story.things.filter(t => /^garden-/.test(t.id)).length === 7));
  const walk = await ev(() => { const W = SH.world, D = SH.dawn.DZ, bad = [], P = [[14, 2], [28, 2], [38, 2], [43, 2], [45.5, 2], [47, -2.5], [50, -4], [54.5, -8], [54.5, -28.4], [45.5, -28.4], [45.5, -8], [50, -4], [54, 4], [50, 6.5], [50, 17.5], [50, 7], [56, 2], [66, 2], [72, 2]]; let prev = null;
    for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = D + az + (bz - az) * k / n, r = W.resolve(x, z, 0.35), h = W.height(r[0], r[1]); if (Math.hypot(r[0] - x, r[1] - z) > 0.5) bad.push(['push', +x.toFixed(1), +(z - D).toFixed(1)]); if (prev != null && Math.abs(h - prev) > 0.25) bad.push(['step', +x.toFixed(1), +(z - D).toFixed(1)]); prev = h; } } return bad.slice(0, 6); });
  check('Terrace, arch, rose walk, steps, sundial, round the Long Water, orangery, belvedere: one walk', walk.length === 0, walk);
  check('The east wall still stands either side of the arch; the garden ends at its balustrade', await ev(() => { const W = SH.world, D = SH.dawn.DZ; return W.resolve(27.7, D - 12, 0.35)[0] < 27.4 && W.resolve(27.7, D + 14, 0.35)[0] < 27.4 && W.resolve(90, D + 2, 0.35)[0] < 76 && W.resolve(60, D - 50, 0.35)[1] > D - 36.6 && W.resolve(-40, D, 0.35)[0] >= -27.01; }));
  check('Every thing can be stood at', await ev(() => SH.story.things.filter(t => /^garden-/.test(t.id)).every(t => { const r = SH.world.resolve(t.x, t.z, 0.35); return Math.hypot(r[0] - t.x, r[1] - t.z) < 0.6; })));
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(40, 0, D + 2); p.yaw = Math.PI / 2; SH.cam.snapBehind(); });
  check('Walking in, the garden is named', await until(() => SH.garden.seen, 5000)); await page.waitForTimeout(900); await page.screenshot({ path: `${out}/garden-0-walk.png` });
  const sp0 = await ev(() => Object.keys(SH.save.get().sparks || {}).length); let ok = true;
  for (const k of ['aviary', 'swing', 'sundial', 'water', 'orangery', 'tea', 'belvedere']) { await until(() => !SH.story.busy && SH.cam.mode !== 'cine', 30000);
    await ev(k => { const t = SH.story.things.find(q => q.id === 'garden-' + k), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); }, k); await page.waitForTimeout(250); await ev(() => SH.story.interact());
    if (k === 'belvedere') { await page.waitForTimeout(600); await page.screenshot({ path: `${out}/garden-1-sun.png` }); }
    await until(() => !SH.story.busy && SH.cam.mode !== 'cine', 40000); if (!(await ev(k => (SH.story.gardenSeen || {})[k] === 1, k))) { ok = false; console.log('  not seen: ' + k); } }
  check('All seven read', ok);
  check('A spark for the whole garden, once, and the camera is hers again', await ev(() => (SH.save.get().sparks || {})['dawn:garden'] === 1 && SH.cam.mode !== 'cine') && await ev(() => Object.keys(SH.save.get().sparks || {}).length) === sp0 + 1);
  check('The story goes on: Ilse can still dress her', await (async () => { await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(-12.8, 0, D + 3.4); }); await page.waitForTimeout(300); await ev(() => SH.story.interact()); return until(() => SH.flags.dressed && !SH.story.busy, 30000); })());
  check('No script errors', errs.length === 0, errs);
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
