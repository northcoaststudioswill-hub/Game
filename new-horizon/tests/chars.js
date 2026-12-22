// Character cost probe: node tests/chars.js [shots-dir or -] [tiers, e.g. 2,0] [stages, e.g. cabin,boat]
// With the crowd's realistic bodies on, stands Ezra at a few fixed spots on each graphics tier and prints what the
// PEOPLE cost there: draw calls and triangles with and without them (same frame, people hidden), how many are in each
// level of detail (window.__chars.stats()), skinned meshes and bones drawn, texture count, and the JS time per frame
// spent posing them (sync = the page's per-person animation, drive = the realistic bodies following their rigs).
// Given a folder it also saves screenshots from the same spots (crowd and close-up; lit, red emergency light, underwater,
// boat deck) so two builds can be compared side by side.
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), THREE_JS = path.join(__dirname, 'vendor', 'three.min.js');
const SHOTS = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null, TIERS = (process.argv[3] || '2,0').split(',').map(Number), ONLY = process.argv[4] ? process.argv[4].split(',') : null, want = (k) => !ONLY || ONLY.indexOf(k) >= 0; // stages: wake,cabin,red,boat,water,wet
(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  for (const tier of TIERS) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    await p.route('**/three@0.149.0/build/three.min.js', (r) => r.fulfill({ path: THREE_JS, contentType: 'application/javascript' }));
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((tier) => {
      localStorage.setItem('nh.testSink', 'bow'); localStorage.setItem('nh.testBombs', '0'); localStorage.setItem('nh.testCrowd', '1'); localStorage.setItem('nh.gfx', String(tier)); localStorage.setItem('nh.testFam', 'together');
      let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // the same night every time
    }, tier);
    await p.goto('file://' + path.join(ROOT, 'flood-test.html')); await p.waitForTimeout(1800); p.setDefaultTimeout(180000); await p.click('#startBtn');
    // wait for the crowd's bodies (loaded in the background, attached a few per frame)
    for (let i = 0; i < 40; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => { const G = window.__G(); return !!window.NH_CROWD_DATA && G.ents.filter((e) => e.m.avatar).length >= G.ents.length - 4; })) break; }
    const tp = (x, z, dk) => p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; E.vx = E.vz = 0; G.trail.length = 0; G.pleaT = 999; }, [x, z, dk]);
    const fam = () => p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; ['noor', 'ila'].forEach((id, i) => { const e = G.byId[id]; if (!e) return; if (e.m.root.parent) e.m.root.parent.remove(e.m.root); e.deck = E.deck; D[E.deck].group.add(e.m.root); e.x = E.x + (i ? 0.55 : -0.6); e.z = E.z + 0.15; e.vx = e.vz = 0; if (e.trail) e.trail.length = 0; }); });
    const cam = (c) => p.evaluate((c) => { window.__dbgCam = c; }, c);
    // crowd shots are taken without the HUD (speech bubbles sit right over the people)
    const shot = async (name) => { if (!SHOTS) return; await p.evaluate((hide) => { let st = document.getElementById('probeHud'); if (!st) { st = document.createElement('style'); st.id = 'probeHud'; document.head.appendChild(st); } st.textContent = hide ? 'body > *:not(canvas) { visibility: hidden !important; }' : ''; }, /^crowd/.test(name)); await p.waitForTimeout(700); await p.screenshot({ path: path.join(SHOTS, 't' + tier + '-' + name + '.png') }); };
    const measure = async (name) => {
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => new Promise((res) => {
        const R = window.__R, S = window.__scene, G = window.__G(), CH = window.__chars || {};
        const roots = () => [G.ezra.m.root].concat(G.ents.map((e) => e.m.root)).concat(CH.objects ? CH.objects() : []);
        let hide = false; const orig = R.render;
        R.render = function (sc, cam2) { if (!hide || sc !== S) return orig.apply(this, arguments); const rs = roots(), was = rs.map((o) => o.visible); rs.forEach((o) => { o.visible = false; }); const out = orig.apply(this, arguments); rs.forEach((o, i) => { o.visible = was[i]; }); return out; };
        const auto = R.info.autoReset; R.info.autoReset = false; R.info.reset();
        let n = 0, on = [], off = [], sync = 0, drive = 0, drives = 0, t0 = performance.now(), tOn = 0;
        const N = 8, med = (a, k) => a.map((x) => x[k]).sort((x, y) => x - y)[a.length >> 1], step = () => {
          // frames alternate: people shown, people hidden (so passing effects do not land on one side only)
          if (n > 0) (hide ? off : on).push([R.info.render.calls, R.info.render.triangles]); R.info.reset();
          if (!hide && CH.stats) { const s = CH.stats(); sync += s.syncMs || 0; drive += s.driveMs || 0; drives += s.drives || 0; }
          n++; hide = n % 2 === 0; if (n === 2 * N + 1) tOn = (performance.now() - t0) / n;
          if (n < 2 * N + 1) return requestAnimationFrame(step);
          hide = false; on = { calls: med(on, 0), tris: med(on, 1) }; off = { calls: med(off, 0), tris: med(off, 1) };
          R.render = orig; R.info.autoReset = auto;
          let skinned = 0, bones = 0, meshes = 0; const seen = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; }; roots().filter(seen).forEach((o) => o.traverseVisible((m) => { if (m.isMesh) meshes++; if (m.isSkinnedMesh) { skinned++; bones += m.skeleton.bones.length; } }));
          let inDeck = G.ents.filter((e) => e.deck === G.ezra.deck).length;
          const s = CH.stats ? CH.stats() : {};
          res({ ms: +tOn.toFixed(0), calls: on.calls, tris: on.tris, charCalls: on.calls - off.calls, charTris: on.tris - off.tris, onDeck: inDeck, lod: s.lod || null, charMeshes: meshes, skinned, bones, syncMs: +(sync / (N + 1)).toFixed(2), driveMs: +(drive / (N + 1)).toFixed(2), drives: +(drives / (N + 1)).toFixed(1), tex: R.info.memory.textures, geo: R.info.memory.geometries, prog: R.info.programs.length });
        };
        requestAnimationFrame(step); }));
      console.log(('T' + tier + ' ' + name).padEnd(22), JSON.stringify(r));
    };
    console.log('tier ' + tier + ' (' + ['Low', 'Medium', 'High', 'Ultra'][tier] + '): charCalls/charTris = what the people add to the frame; syncMs/driveMs = JS per frame posing them');
    if (want('wake')) await measure('wake');
    // a staged crowd, the same every time: the longest clear run on the cabin deck, fourteen people stood along it from
    // 2.5 m to 34 m ahead of Ezra, camera looking down the line
    const line = (dk, fan) => p.evaluate(([dk, fan]) => {
      const G = window.__G(), D = window.__DECKS[dk], E = G.ezra; let best = null; const co = (D.cors || []).filter((c) => c[2] >= 14 && c[3] >= 1.5).sort((a, b) => b[2] - a[2])[0]; if (co) best = [co[0] + 7, co[1] + co[3] / 2, Math.min(30, co[2] - 9)];
      for (let len = 36; len >= 12 && !best; len -= 4) for (let z = 4; z <= 16 && !best; z += 0.5) for (let x = 6; x + len < 88 && !best; x += 1) { if (!D.coll.some((c) => c.x0 < x + len && c.x1 > x - 1.5 && c.z0 < z + 1.3 && c.z1 > z - 1.3)) best = [x, z, len]; }
      if (!best) best = [20, 10, 30];
      if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D.group.add(E.m.root); window.__api.showDeck(dk); } E.x = best[0]; E.z = best[1]; E.vx = E.vz = 0; G.trail.length = 0; G.pleaT = 999; window.__api.CAM.yaw = Math.PI / 2; window.__api.CAM.pitch = 0.12;
      const es = G.ents.filter((e) => !e.family && e.state !== 'escaped' && e.state !== 'lost' && e.state !== 'trapped' && e.state !== 'pinned').sort((a, b) => (a.id < b.id ? -1 : 1)).slice(0, 14);
      es.forEach((e, i) => { if (e.m.root.parent) e.m.root.parent.remove(e.m.root); e.deck = dk; D.group.add(e.m.root); e.x = best[0] + 2.5 + i * (best[2] - 3) / 13; e.z = best[1] + (fan ? (0.7 + i * 0.3) * (i % 2 ? 1 : -1) : (i % 2 ? 0.5 : -0.5)); e.vx = e.vz = 0; e.state = 'idle'; if (e.trail) e.trail.length = 0; });
      return best; }, [dk, fan]);
    const down = { yaw: -Math.PI / 2 + 0.12, dist: 1.2, h: 1.5, look: 1.3, xray: -0.6 }; // near plane past Ezra
    if (want('cabin')) {
    await line('C'); await cam(down); await p.waitForTimeout(2500); await line('C'); await measure('cabin deck crowd'); await line('C'); await shot('crowd-lit');
    await fam(); await cam({ yaw: 0.5, rel: true, dist: 1.9, h: 1.5, look: 1.2 }); await p.waitForTimeout(600); await shot('close-lit');
    await fam(); await cam({ yaw: 0.3, rel: true, dist: 1.15, h: 1.36, look: 1.31, fov: 26 }); await shot('face-lit');
    }
    if (want('red')) {
    await cam(null); await line('C'); await p.evaluate(() => { window.__api.spectacle('lights'); }); await p.waitForTimeout(14000); await line('C'); await cam(down); await shot('crowd-red');
    await fam(); await cam({ yaw: 0.5, rel: true, dist: 1.9, h: 1.5, look: 1.2 }); await p.waitForTimeout(600); await shot('close-red');
    await fam(); await cam({ yaw: 0.3, rel: true, dist: 1.15, h: 1.36, look: 1.31, fov: 26 }); await shot('face-red');
    }
    // the open deck: the same fourteen fanned out so each can be seen, nearest 2.5 m, farthest about 30 m
    if (want('boat')) {
    const wide = { yaw: -Math.PI / 2, dist: 2.6, h: 1.75, look: 1.35, xray: -0.7 }; // the near plane is pushed past Ezra, so he does not hide the line
    await line('A', true); await cam(wide); await p.waitForTimeout(2500); await line('A', true); await measure('boat deck crowd'); await line('A', true); await shot('crowd-boat');
    await fam(); await cam({ yaw: 0.5, rel: true, dist: 1.9, h: 1.5, look: 1.2 }); await p.waitForTimeout(600); await shot('close-boat');
    }
    if (want('water')) {
    // underwater: run the night on until some deck has deep water, and stand the family in it
    await cam(null);
    const deep = await p.evaluate(() => { const G = window.__G(), A = window.__api; for (let i = 0; i < 40; i++) { for (const dk of ['E', 'D']) for (let x = 6; x < 86; x += 2) if (A.depthAt(dk, x, G.t, 10) > 2.1 && A.depthAt(dk, x, G.t, 10) < 2.6) return [dk, x]; A.sim(15); } return null; });
    if (deep) { await tp(deep[1], 10, deep[0]); await fam(); await p.waitForTimeout(1500); await measure('underwater'); await cam({ yaw: 0.5, rel: true, dist: 1.3, h: 1.3, look: 1.1 }); await p.waitForTimeout(800); await shot('close-underwater'); await cam(null); }
    else console.log('no deep water found');
    }
    if (want('wet')) {
    // out of the water and onto the open deck: still wet (darker, glossier), then sooted as after a blast
    await tp(40, 10, 'A'); await fam(); await p.evaluate(() => { const G = window.__G(); [G.ezra, G.byId.noor, G.byId.ila].forEach((e) => { if (e) e.m.wetK = 1; }); });
    await cam({ yaw: 0.5, rel: true, dist: 1.9, h: 1.5, look: 1.2 }); await p.waitForTimeout(900); await shot('close-wet');
    await p.evaluate(() => { const G = window.__G(); [G.ezra, G.byId.noor, G.byId.ila].forEach((e) => { if (e) { e.m.wetK = 0; e.soot = 0.8; } }); }); await p.waitForTimeout(900); await shot('close-soot'); await cam(null);
    }
    if (errs.length) console.log('PAGE ERRORS:', errs.slice(0, 4));
    await p.close();
  }
  await b.close();
})();
