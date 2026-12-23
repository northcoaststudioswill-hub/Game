// The Quiet Between: where things pass through each other. For every chapter it builds a map of everything solid you can see, then
// compares that with where she can really stand, where people are standing, and where the camera ends up.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/clip-scan.cjs 8765 [chapters]      JSON=dir also writes what it found · CAM=0 skips the camera · PLAY=20 lets it run 20 s first
// WALK   she can stand with her body inside something            AIR    something stops her where there's nothing to see
// BODY   somebody is standing inside something, or someone else  FLOOR  somebody's feet are above or below the ground they're on
// LENS   the camera is inside something                          HID    something stands between the camera and her
const { chromium } = require('playwright'), fs = require('fs'), E = process.env, PORT = process.argv[2] || '8765', SIM = fs.readFileSync(__dirname + '/fast-sim.js', 'utf8');
const ALL = 'ox berth ff2 medals midwatch struck harbor terra outpost landing escape meridian lowmarket hull vaults tug depot run daily outworks'.split(' ');
function scan(o) {
  const V = new QB.camera.position.constructor(), figs = new Set(), R = 10, H = 10, out = { walk: [], air: [], body: [], floor: [], lens: [], hid: [] }; // R, H: cells to a metre, across and up
  const P = QB.player, isFig = m => { for (let q = m; q; q = q.parent) if (figs.has(q)) return true; return false; };
  QB.scene.updateMatrixWorld(true); const people = [];
  QB.scene.traverse(m => { if (m.userData && m.userData.fig) figs.add(m); });
  for (const f of o.faces ? eval(o.faces) : QB.FACES) if (f.h && f.h.root) { figs.add(f.h.root); if (f.h.rdMesh) figs.add(f.h.rdMesh); if (f.h !== P.h && !people.includes(f.h)) people.push(f.h); } figs.add(P.h.root);
  for (const c of QB.crates || []) if (c.mesh || c.m) figs.add(c.mesh || c.m);
  // every solid surface as points in a hash: key -> [y list, mesh]
  const cells = new Map(), names = [], K = (x, z) => (Math.round(x * R) + 50000) * 100000 + Math.round(z * R) + 50000; let tris = 0;
  const seen = m => { for (let q = m; q; q = q.parent) if (!q.visible && !(q.userData && q.userData.own) && !(q.userData && q.userData.room)) return false; return true; };
  const solidMat = m => m && m.visible !== false && !(m.transparent && (m.opacity < .6 || !m.depthWrite || m.blending === 2)) && m.side !== undefined && !(m.isShaderMaterial && m.transparent);
  const near = (x, z) => QB.WALK.some(a => x > a.x0 - 1 && x < a.x1 + 1 && z > a.z0 - 1 && z < a.z1 + 1), up = 5;
  const add = (x, y, z, i) => { const k = K(x, z); let c = cells.get(k); if (!c) cells.set(k, c = new Map()); const h = Math.round(y * H); if (!c.has(h)) c.set(h, i); };
  QB.scene.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || m.userData.qbBatch || !seen(m) || isFig(m)) return; const g = m.geometry, A = g && g.attributes.position; if (!A) return;
    const mats = [].concat(m.material); if (!mats.some(solidMat)) return; const I = g.index, n = Math.min(I ? I.count : A.count, g.drawRange.count === Infinity ? 1e9 : g.drawRange.start + g.drawRange.count), id = names.push(m) - 1, inst = m.isInstancedMesh ? m.count : 1, M = m.matrixWorld.clone();
    const ok = Array.isArray(m.material) && g.groups.length ? (i => { const q = g.groups.find(q => i >= q.start && i < q.start + q.count); return q && solidMat(m.material[q.materialIndex]); }) : () => solidMat(mats[0]);
    for (let s = 0; s < inst; s++) { if (m.isInstancedMesh) { m.getMatrixAt(s, M); M.premultiply(m.matrixWorld); } const W = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { V.fromBufferAttribute(A, i).applyMatrix4(M); W[i * 3] = V.x; W[i * 3 + 1] = V.y; W[i * 3 + 2] = V.z; }
      for (let i = g.drawRange.start; i + 2 < n; i += 3) { if (!ok(i)) continue; const a = (I ? I.getX(i) : i) * 3, b = (I ? I.getX(i + 1) : i + 1) * 3, c = (I ? I.getX(i + 2) : i + 2) * 3;
        const y0 = Math.min(W[a + 1], W[b + 1], W[c + 1]), y1 = Math.max(W[a + 1], W[b + 1], W[c + 1]); if (y0 > up || y1 < -.6) continue;
        const ux = W[b] - W[a], uy = W[b + 1] - W[a + 1], uz = W[b + 2] - W[a + 2], vx = W[c] - W[a], vy = W[c + 1] - W[a + 1], vz = W[c + 2] - W[a + 2], L = Math.hypot(ux, uy, uz), Q = Math.hypot(vx, vy, vz), nu = Math.min(4000, Math.max(1, Math.ceil(L / .07))), nv = Math.min(4000, Math.max(1, Math.ceil(Q / .07))); if (nu * nv > 4e6) continue; tris++;
        if (!near((W[a] + W[b] + W[c]) / 3, (W[a + 2] + W[b + 2] + W[c + 2]) / 3) && L < 4 && Q < 4) continue;
        for (let p = 0; p <= nu; p++) { const u = p / nu; for (let q = 0; q <= nv; q++) { const v = q / nv; if (u + v > 1.0001) break; const y = W[a + 1] + uy * u + vy * v; if (y > up || y < -.6) continue; const x = W[a] + ux * u + vx * v, z = W[a + 2] + uz * u + vz * v; if (near(x, z)) add(x, y, z, id); } } } } });
  const who = i => { const m = names[i], c = [].concat(m.material)[0], pr = []; for (let q = m; q && q !== QB.scene; q = q.parent) if (q.name || q.userData.name) pr.push(q.name || q.userData.name); return (pr.join('<') || m.geometry.type.replace('Geometry', '')) + (c.color ? '#' + c.color.getHexString() : '') + (m.geometry.attributes.position.count > 3000 ? '(merged)' : ''); };
  // is there anything solid within r of x,z between heights y0 and y1?
  const hit = (x, z, y0, y1, r) => { const n = Math.ceil(r * R); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { if (Math.hypot(i, j) / R > r) continue; const c = cells.get(K(x + i / R, z + j / R)); if (c) for (const [h, id] of c) if (h / H >= y0 && h / H <= y1) return [h / H, id]; } return null; };
  // ---- WALK
  const rad = .38, open = (x, z) => { if (!QB.inWalk(x, z, rad)) return false; for (const b of QB.blockers) { if (b.on === false) continue; const dx = x - Math.max(b.x0, Math.min(b.x1, x)), dz = z - Math.max(b.z0, Math.min(b.z1, z)); if (dx * dx + dz * dz < rad * rad) return false; } return true; };
  const S = .2, map = new Map(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const a of QB.WALK) { x0 = Math.min(x0, a.x0); x1 = Math.max(x1, a.x1); z0 = Math.min(z0, a.z0); z1 = Math.max(z1, a.z1); } const stand = [];
  for (let i = Math.ceil(x0 / S); i <= x1 / S; i++) for (let j = Math.ceil(z0 / S); j <= z1 / S; j++) { const x = i * S, z = j * S; if (!open(x, z)) continue; stand.push([x, z]); const h = hit(x, z, .3, 1.65, .16); if (h) map.set(i + ',' + j, [i, j, h]); }
  while (map.size) { const [k0, v0] = map.entries().next().value, st = [v0], g = []; map.delete(k0); while (st.length) { const v = st.pop(); g.push(v); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = (v[0] + a) + ',' + (v[1] + b), q = map.get(k); if (q) { map.delete(k); st.push(q); } } }
    const X = g.map(v => v[0] * S), Z = g.map(v => v[1] * S), c = {}; let lo = 9, hi = 0; for (const v of g) { const w = who(v[2][1]); c[w] = (c[w] || 0) + 1; lo = Math.min(lo, v[2][0]); hi = Math.max(hi, v[2][0]); }
    out.walk.push({ n: g.length, x: [Math.min(...X), Math.max(...X)], z: [Math.min(...Z), Math.max(...Z)], y: [lo, hi], what: Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => q[0] + '×' + q[1]) }); }
  out.walk.sort((a, b) => b.n - a.n);
  // ---- AIR: how far she's kept from what she can see, round the edge of each blocker
  for (const b of QB.blockers) { if (b.on === false || b.x1 - b.x0 < .05) continue; let n = 0, bad = 0; const ed = []; for (let x = b.x0; x <= b.x1 + .01; x += .2) ed.push([x, b.z0, 0, -1], [x, b.z1, 0, 1]); for (let z = b.z0; z <= b.z1 + .01; z += .2) ed.push([b.x0, z, -1, 0], [b.x1, z, 1, 0]);
    for (const [x, z, nx, nz] of ed) { if (!open(x + nx * .5, z + nz * .5)) continue; n++; if (!hit(x, z, .05, 2.2, .42)) bad++; } if (n > 1 && bad / n > .5 && bad > 2) out.air.push({ x: [b.x0, b.x1], z: [b.z0, b.z1], y1: b.y1, bad: bad + '/' + n }); }
  // ---- BODY, FLOOR
  const ps = []; for (const h of people) { let q = h.root, vis = true; for (; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue; h.root.getWorldPosition(V); const p = { n: [h.name, h.cast, h.o && h.o.cast, h.o && h.o.name, h.opts && h.opts.name].find(q => typeof q === 'string') || '?', x: V.x, y: V.y, z: V.z, h }; let hip = null, head = null; if (h.head) { h.head.getWorldPosition(V); head = [V.x, V.y, V.z]; } if (h.hips) { h.hips.getWorldPosition(V); hip = [V.x, V.y, V.z]; } p.head = head; p.hip = hip; if (near(p.x, p.z)) ps.push(p); }
  for (const p of ps) { const seat = p.hip && p.hip[1] - p.y < .7, a = seat && p.head ? hit(p.head[0], p.head[2], p.y + .85, p.head[1], .1) : hit(p.x, p.z, p.y + .35, p.y + 1.6, .1); if (a) out.body.push({ who: p.n, x: p.x, z: p.z, at: a[0], what: who(a[1]), seat });
    for (const q of ps) if (q !== p && ps.indexOf(q) > ps.indexOf(p) && Math.hypot(q.x - p.x, q.z - p.z) < .42 && Math.abs(q.y - p.y) < 1) out.body.push({ who: p.n + ' and ' + q.n, x: p.x, z: p.z, what: 'each other' });
    let foot = 1e9; p.h.root.traverse(m => { if (!m.isMesh || !m.visible) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; for (let i = 0; i < 8; i++) { V.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld); if (Math.hypot(V.x - p.x, V.z - p.z) < .6) foot = Math.min(foot, V.y); } });
    let fl = null; const c = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = cells.get(K(p.x + i / R, p.z + j / R)); if (q) for (const h of q.keys()) if (h / H < p.y + .45) c.push(h / H); } if (c.length) fl = Math.max(...c); if (fl === null || Math.abs(p.y - fl) > .16) out.floor.push({ who: p.n, x: p.x, z: p.z, y: p.y, ground: fl, foot }); }
  // ---- LENS, HID
  if (o.cam) { const pts = stand.filter((q, i) => (Math.round(q[0] / S) + Math.round(q[1] / S) * 3) % 5 === 0 && Math.round(q[0] / S) % 5 === 0 && !hit(q[0], q[1], .3, 1.65, .16)), want = Math.min(o.cam, pts.length), step = pts.length / want, A = new Map(), B = new Map(); let n = 0;
    const cap = document.getElementById('choice'); for (let i = 0; i < want; i++) { const [x, z] = pts[Math.floor(i * step)], yaw = i * 2.399963; P.x = x; P.z = z; P.vx = P.vz = 0; if (QB.G.ride || QB.G.cut) break; QB.camSet(yaw, .22); for (let k = 0; k < 26; k++) QBSIM.step(); if (Math.hypot(P.x - x, P.z - z) > 1.5) continue; n++;
      const c = QB.camera.position, l = hit(c.x, c.z, c.y - .1, c.y + .1, .1), D = Math.hypot(c.x - P.x, c.y - 1.45, c.z - P.z); if (l) { A.set(i, { x, z, yaw: yaw % 6.283, cam: [c.x, c.y, c.z], what: who(l[1]) }); continue; }
      let blk = 0, id; const N = Math.ceil(D / .08); for (let k = 2; k < N; k++) { const t = k / N; if (D * (1 - t) < .4) break; const px = c.x + (P.x - c.x) * t, py = c.y + (1.35 - c.y) * t, pz = c.z + (P.z - c.z) * t, q = cells.get(K(px, pz)), h = Math.round(py * H); if (q && q.has(h)) { blk++; id = q.get(h); } } if (blk) B.set(i, { x, z, yaw: yaw % 6.283, cam: [c.x, c.y, c.z], what: who(id) }); }
    out.lens = [...A.values()]; out.hid = [...B.values()]; out.cam = n; }
  out.stand = stand.length; out.tris = tris; out.people = ps.length; return JSON.parse(JSON.stringify(out, (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v)); }
module.exports = { scan };
if (require.main === module) (async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const h of process.argv.length > 3 ? process.argv.slice(3) : ALL) { const c = await b.newContext({ viewport: { width: 640, height: 360 } }), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', h, e.message.slice(0, 200)));
    try { await p.addInitScript(SIM); await p.addInitScript(s => localStorage.setItem('qb-save', JSON.stringify(Object.assign({ coldOpen: 1, onboarded: 1, tutDone: 1, weekDone: 1, hours: 300 }, s))), JSON.parse(E.SAVE || '{}'));
      await p.goto(`http://localhost:${PORT}/index.html?nocine&gfx=low#${h}`); await p.waitForFunction(() => window.QB && !document.getElementById('start').disabled, null, { timeout: 200000 }); await p.click('#start'); await p.waitForFunction(() => QB.G.phase === 'play', null, { timeout: 200000 });
      await p.evaluate(s => { QBSIM.takeOver(1); let n = 0; QBSIM.run(() => { QB.capSkip(); QB.player.hp = 100; return n++ > s * 60; }, 60000); }, +(E.PLAY || 4));
      const r = await p.evaluate(`(${scan})({cam:${E.CAM === undefined ? 160 : +E.CAM}})`); if (E.JSON) fs.writeFileSync(`${E.JSON}/${h}.json`, JSON.stringify(r));
      const f = v => Array.isArray(v) ? v.join('..') : v; console.log(`\n== ${h}: WALK ${r.walk.length} · AIR ${r.air.length} · BODY ${r.body.length} · FLOOR ${r.floor.length} · LENS ${r.lens.length} · HID ${r.hid.length} of ${r.cam || 0} looks (${r.stand} places, ${r.people} people)`);
      for (const [k, l] of [['WALK', 16], ['AIR', 10], ['BODY', 10], ['FLOOR', 10], ['LENS', 6], ['HID', 8]]) for (const q of r[k.toLowerCase()].slice(0, l)) console.log('  ' + k + ' ' + Object.entries(q).map(([a, v]) => a + ' ' + f(v)).join('  '));
    } catch (e) { console.log(`\n== ${h}: could not look: ${e.message.slice(0, 300)}`); } await c.close(); } await b.close(); })();
