// Performance probe: node tests/perf.js [label]
// Loads the built flood-test.html on the software renderer and prints, for a few staged moments, what one frame costs:
// draw calls, triangles, lights, live geometries/textures/shader programs, and frame time with the post stack on.
// The software renderer is far slower than a phone GPU, so compare numbers between builds, not against 60 fps.
const path = require('path'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), THREE_JS = path.join(__dirname, 'vendor', 'three.min.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  await p.route('**/three@0.149.0/build/three.min.js', (r) => r.fulfill({ path: THREE_JS, contentType: 'application/javascript' }));
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('nh.testSink', 'bow'); localStorage.setItem('nh.testBombs', '2'); localStorage.setItem('nh.testCrowd', '1'); });
  // PERF_GFX=0..3 forces a graphics tier (the software renderer otherwise picks Low, which has no post stack)
  if (process.env.PERF_GFX) await p.addInitScript((t) => { localStorage.setItem('nh.gfx', t); }, process.env.PERF_GFX);
  await p.goto('file://' + path.join(ROOT, 'flood-test.html')); await p.waitForTimeout(1800); await p.click('#startBtn'); await p.waitForTimeout(1500);
  const tp = (x, z, dk) => p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; G.trail.length = 0; }, [x, z, dk]);
  const measure = async (name) => {
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => new Promise((res) => {
      const R = window.__R, S = window.__scene; let n = 0, t0 = performance.now(), calls = 0, tris = 0;
      const auto = R.info.autoReset; R.info.autoReset = false; R.info.reset();
      const step = () => { calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles); R.info.reset();
        if (++n < 12) return requestAnimationFrame(step);
        let lights = 0, meshes = 0, visible = 0; S.traverse((o) => { if (o.isLight && o.visible && o.intensity > 0) lights++; if (o.isMesh) meshes++; });
        S.traverseVisible((o) => { if (o.isMesh) visible++; }); R.info.autoReset = auto;
        res({ ms: +((performance.now() - t0) / n).toFixed(0), calls, tris, lights, meshes, visible, geo: R.info.memory.geometries, tex: R.info.memory.textures, prog: R.info.programs.length, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(0) : 0, post: window.NH_POST && window.NH_POST.stats ? window.NH_POST.stats() : undefined }); };
      requestAnimationFrame(step); }));
    console.log(name.padEnd(22), JSON.stringify(r));
  };
  console.log('moment'.padEnd(22), 'ms = frame time on the software renderer; calls/tris are per frame (all passes)');
  await measure('wake on deck');
  await tp(45, 10, 'C'); await measure('cabin deck corridor');
  await tp(45, 10, 'A'); await measure('boat deck');
  await tp(20, 10, 'E'); await measure('engine deck');
  await p.evaluate(() => { const E = window.__G().ezra, B = window.__api.BOMBS ? window.__api.BOMBS() : []; if (B.length && window.__api.blow) window.__api.blow(0); }); await measure('after a blast');
  if (errs.length) console.log('PAGE ERRORS:', errs.slice(0, 3));
  await b.close();
})();
