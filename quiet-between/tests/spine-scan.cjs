// The Quiet Between: finds things on the Spine that are drawn but not solid. On foot, tests/clip-scan.cjs does this; up here there's no
// floor to walk, so this looks at the whole volume she can fly through, one leg at a time.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/spine-scan.cjs 8765 fore yard ride lock out        (or just some; each is a page of its own, all at once; about a minute)
// Every surface that's drawn is marked on a 20 cm grid. Then every point 40 cm apart where the flight code says her body fits is looked up:
// a surface there is one she flies straight through. They come out in clumps, biggest first, with where they are.   MIN=6 the smallest clump listed
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const SIM = fs.readFileSync(path.join(__dirname, 'fast-sim.js'), 'utf8'), [port, ...want] = process.argv.slice(2), MIN = +process.env.MIN || 6;
const LEGS = { fore: [-130, 6], yard: [-256, -128, 0, 26, -150], ride: [-301, -250, 9, 9, -262], lock: [-341, -299, 9, 9, -320], out: [-470, -341, 9, 10, -360] };
async function one(b, leg) {
  const p = await (await b.newContext({ viewport: { width: 320, height: 200 } })).newPage(); p.on('pageerror', e => console.log(leg, 'ERR', e.message)); await p.addInitScript(SIM);
  await p.addInitScript(() => localStorage.setItem('qb-save', JSON.stringify({ coldOpen: 1, onboarded: 1, tutDone: 1, weekDone: 1, hours: 300 })));
  await p.goto(`http://localhost:${port}/index.html?nocine&gfx=low#spine`); await p.waitForFunction(() => window.QB && !document.getElementById('start').disabled, null, { timeout: 200000 });
  await p.evaluate(() => { QBSIM.takeOver(1); document.getElementById('start').click(); }); for (let i = 0; i < 40; i++) if (await p.evaluate(() => { QBSIM.run(() => QB.G.phase === 'play', 300); return QB.G.phase === 'play'; })) break;
  const r = await p.evaluate(([leg, [z0, z1, ...at], MIN]) => {
    let t0 = QB.G.t;
    for (const k of ["lift", "lift2"]) QB_AFT.enc[k].started = QB_AFT.enc[k].done = true; QB.XS.ride = QB.XS.rideDur - .01; QBSIM.run(() => QB.G.t - t0 > 1 && QB.ZG.on, 20000); if (leg !== 'fore') { QB_AFT.at(leg, 3000); const P = QB.player; [P.x, P.fy, P.z] = at; P.vx = P.vz = 0; } // where she is decides what's drawn
    t0 = QB.G.t; QBSIM.run(() => { QB.capSkip(); QB.player.hp = 100; return QB.G.t - t0 > 1; }, 20000);
    if (!QB.ZG.on || !QB.ZG.rooms) throw Error('not flying yet');
    const Z = QB.ZG, R = 5, occ = new Set(), K = (x, y, z) => (Math.round(x * R) + 2000) * 4e8 + (Math.round(y * R) + 2000) * 1e5 + Math.round(z * R) + 50000, V = new QB.camera.position.constructor(); QB.scene.updateMatrixWorld(true);
    const figs = new Set(); for (const f of QB.FACES) if (f.h) { figs.add(f.h.root); if (f.h.rdMesh) figs.add(f.h.rdMesh); } figs.add(QB.player.h.root); for (const e of QB.enemies) figs.add(e.h.root);
    (function walk(o) { if (figs.has(o) || !o.visible || o.userData.soft) return; for (const c of o.children) walk(c); if (!o.isMesh || o.isSkinnedMesh) return; const m = [].concat(o.material)[0]; if (!m || m.transparent && (m.opacity < .6 || !m.depthWrite) || m.blending === 2) return;
      const A = o.geometry.attributes.position, I = o.geometry.index; if (!A) return;
      for (let s = 0; s < (o.isInstancedMesh ? o.count : 1); s++) { const M = o.matrixWorld.clone(); if (o.isInstancedMesh) { o.getMatrixAt(s, M); M.premultiply(o.matrixWorld); } const W = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { V.fromBufferAttribute(A, i).applyMatrix4(M); W[i * 3] = V.x; W[i * 3 + 1] = V.y; W[i * 3 + 2] = V.z; }
        const N = I ? I.count : A.count; for (let i = 0; i + 2 < N; i += 3) { const a = (I ? I.getX(i) : i) * 3, b = (I ? I.getX(i + 1) : i + 1) * 3, c = (I ? I.getX(i + 2) : i + 2) * 3; const lo = Math.min(W[a + 2], W[b + 2], W[c + 2]), hi = Math.max(W[a + 2], W[b + 2], W[c + 2]); if (hi < z0 || lo > z1) continue;
          const ux = W[b] - W[a], uy = W[b + 1] - W[a + 1], uz = W[b + 2] - W[a + 2], vx = W[c] - W[a], vy = W[c + 1] - W[a + 1], vz = W[c + 2] - W[a + 2], nu = Math.ceil(Math.hypot(ux, uy, uz) / .16) || 1, nv = Math.ceil(Math.hypot(vx, vy, vz) / .16) || 1; if (nu * nv > 4e5) continue;
          for (let p = 0; p <= nu; p++) for (let q = 0; q <= nv * (1 - p / nu); q++) { const x = W[a] + ux * p / nu + vx * q / nv, y = W[a + 1] + uy * p / nu + vy * q / nv, z = W[a + 2] + uz * p / nu + vz * q / nv; if (Math.abs(x) < 70 && y > -30 && y < 70 && z > z0 && z < z1) occ.add(K(x, y, z)); } } } })(QB.scene);
    const pts = new Map(); let room = 0, bad = 0; for (const [i, j, k] of (function* () { for (let k = Math.ceil(z0 / .4); k <= z1 / .4; k++) for (let i = -160; i <= 90; i++) for (let j = -70; j <= 160; j++) yield [i, j, k]; })()) { const x = i * .4, y = j * .4, z = k * .4; if (!occ.has(K(x, y, z)) || !Z.free(x, y, z, .4)) continue; bad++; pts.set(i + ',' + j + ',' + k, [i, j, k]); }
    const cl = []; while (pts.size) { const [k0, v0] = pts.entries().next().value; pts.delete(k0); const g = [v0]; for (let h = 0; h < g.length; h++) { const [i, j, k] = g[h]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const q = (i + a) + ',' + (j + b) + ',' + (k + c), v = pts.get(q); if (v) { pts.delete(q); g.push(v); } } }
      if (g.length >= MIN) cl.push([g.length, ...[0, 1, 2].map(d => [Math.min(...g.map(v => v[d])) * .4, Math.max(...g.map(v => v[d])) * .4].map(v => v.toFixed(1)).join('..'))]); }
    return { bad, solids: Z.solids.length, at: [QB.player.x, QB.player.fy, QB.player.z].map(v => +v.toFixed(1)), cl: cl.sort((a, b) => b[0] - a[0]) }; }, [leg, LEGS[leg], MIN]);
  console.log(`${leg}: ${r.bad} points in ${r.cl.length} clumps · ${r.solids} solids · she's at ${r.at}\n` + r.cl.slice(0, 40).map(c => `   ${String(c[0]).padStart(4)}  x ${c[1]}  y ${c[2]}  z ${c[3]}`).join('\n')); await p.close(); }
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), L = want.length ? want : Object.keys(LEGS); while (L.length) await Promise.all(L.splice(0, 3).map(l => one(b, l))); await b.close(); })().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
