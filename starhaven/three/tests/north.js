// The north of the Winter Wood: the hills that closed the wood on its north side are opened between the village and the
// creek's end. A path leaves the road for Father's hut, the Frozen Tarn, the frozen fall and the ridge; deer that bolt;
// seven things to look at, and her hearts given back for seeing them all. The old wood keeps its edges everywhere else.
// Usage: node starhaven/three/tests/north.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = [];
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f).catch(() => false)) return true; await page.waitForTimeout(120); } return false; };
  await ev(() => { localStorage.removeItem('starhaven3d.save'); SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.start(); });
  check('The prologue begins', await until(() => SH.story.ready, 60000));
  check('The north wood is built, with its seven things to look at', await ev(() => SH.north.built && SH.north.deer.length === 3 && SH.story.things.filter(t => /^north-/.test(t.id)).length === 7));
  const walk = await ev(() => { const W = SH.world, bad = []; for (const P of W.NPATHS) { let prev = null; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.25); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, r = W.resolve(x, z, 0.35), h = W.height(r[0], r[1]); if (Math.hypot(r[0] - x, r[1] - z) > 0.5) bad.push(['push', x, z]); if (prev != null && Math.abs(h - prev) > 0.3) bad.push(['step', x, z, prev, h]); prev = h; } } } return bad.slice(0, 6); });
  check('Road, hut, tarn shore, behind the fall and up the ridge: one walk, no wall of air, no step', walk.length === 0, walk);
  check('Each thing can be stood at', await ev(() => SH.story.things.filter(t => /^north-/.test(t.id)).every(t => { const r = SH.world.resolve(t.x, t.z, 0.35); return Math.hypot(r[0] - t.x, r[1] - t.z) < 0.6; })));
  check('The wood still ends: north of the tarn, and the old edge west and east of the opening', await ev(() => { const W = SH.world; return W.resolve(100, 160, 0.35)[1] <= 130.01 && W.resolve(20, 80, 0.35)[1] <= 46.01 && W.resolve(148, 80, 0.35)[1] <= 46.01; }));
  check('The tarn is a bowl of ice with an islet standing out of it', await ev(() => { const W = SH.world; return Math.abs(W.height(92, 96) - W.TARN.y) < 0.05 && W.height(W.ISLE.x, W.ISLE.z) > W.TARN.y + 0.8 && W.height(W.RIDGE.x, W.RIDGE.z) > 7; }));
  const place = (x, z, yaw) => ev(a => { const p = SH.actors.player; p.pos.set(a[0], SH.world.height(a[0], a[1]), a[1]); p.vel && p.vel.set(0, 0, 0); if (a[2] != null) { p.yaw = a[2]; SH.cam.snapBehind(); } }, [x, z, yaw]);
  await until(() => !SH.story.busy, 30000);
  // deer: grazing far off, heads up as she comes, gone when she is close
  await place(104, 86, 1.5); await page.waitForTimeout(900); await page.screenshot({ path: `${out}/north-0-tarn.png` });
  const d0 = await ev(() => SH.north.deer.map(d => [d.x, d.z, d.state]));
  await place(115, 90); const fled = await until(() => SH.north.deer.every(d => d.state !== 'graze' && Math.hypot(d.x - d.hx, d.z - d.hz) > 4), 8000);
  check('The deer graze until she is close, and then they are gone', d0.every(d => d[2] === 'graze') && fled && await ev(() => SH.north.deer.every(d => d.z < SH.world.zMax(d.x) && d.x > 56 && d.x < 146)), await ev(() => SH.north.deer.map(d => [Math.round(d.x), Math.round(d.z), d.state])));
  // look at everything; she is hurt first, so the gift can be seen
  await ev(() => { SH.actors.player.hp = 2; }); const ids = ['door', 'block', 'boat', 'hole', 'cairn', 'fall', 'ridge']; let seenOk = true;
  for (const k of ids) { await until(() => !SH.story.busy, 30000); const t = await ev(k => { const t = SH.story.things.find(q => q.id === 'north-' + k), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); return [t.x, t.z]; }, k); await page.waitForTimeout(250);
    await ev(() => { SH.actors.player.hp = Math.min(SH.actors.player.hp, 2); SH.story.interact(); }); await page.waitForTimeout(k === 'ridge' ? 700 : 200); if (k === 'ridge') await page.screenshot({ path: `${out}/north-1-ridge-view.png` });
    await until(() => !SH.story.busy && SH.cam.mode !== 'cine', 40000); if (!(await ev(k => (SH.story.northSeen || {})[k] === 1, k))) { seenOk = false; console.log('  not seen: ' + k, t); } }
  check('All seven read, one at a time', seenOk);
  check('Seeing all of it makes her whole again, and the camera is hers', await ev(() => SH.actors.player.hp === SH.T.hearts && SH.cam.mode !== 'cine'), await ev(() => [SH.actors.player.hp, SH.T.hearts, SH.cam.mode]));
  check('Reading one again changes nothing', await (async () => { await ev(() => { SH.actors.player.hp = 2; const t = SH.story.things.find(q => q.id === 'north-door'), p = SH.actors.player; p.pos.set(t.x, 0.15, t.z); }); await page.waitForTimeout(250); await ev(() => SH.story.interact()); await until(() => !SH.story.busy, 20000); return ev(() => SH.actors.player.hp === 2); })());
  check('No script errors', errs.length === 0, errs);
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
