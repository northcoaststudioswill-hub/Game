// Can she be seen in a fight? Fights in awkward places, and how often something that is drawn stands between the lens and her.
//   node tools/seen.cjs [place,place] [--foes watch:1,mend:1] [--secs 20] [--snap dir]      PAGE=<file>
// Counted on the triangles as they are drawn (what has faded away doesn't count): her head, chest and hips, ten times a second.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d), PAGE = path.resolve(process.env.PAGE || path.join(__dirname, '..', 'game.html'));
const places = (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'canal,20:-9,-13:20,30:3,-40:2,3:-34').split(','), foes = arg('--foes', 'watch:1').split(',').map((f) => ({ kind: f.split(':')[0], n: +f.split(':')[1] || 1 })), secs = +arg('--secs', 20), snap = arg('--snap', ''), view = arg('--size', '960x540').split('x').map(Number);
const clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: view[0], height: view[1] } }); p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 300)));
  await p.addInitScript(`(${clock})()`); await p.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
  await p.goto('file://' + PAGE + '?new&debug&quality=low&day=60&h=14'); await p.waitForFunction('window.__done === true', null, { timeout: 90000 });
  await p.evaluate(() => { const { G } = __api, V = __v; window.G = G; G.sound.update = () => {}; G.campaign.S.bridge = 'down'; window.draw = G.post.render.bind(G.post); if (G.dialog) G.closeDialog(); V.start(); }); await p.waitForTimeout(400);
  await p.evaluate(() => {
    window.near = (c, r) => {
      const out = []; G.world.scene ||= G.scene; const M = [], root = G.scene || G.world.group.parent; root.updateMatrixWorld(true);
      root.traverse((m) => { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !g?.attributes?.aMat || !m.visible) return; const q = g.attributes.position, w = g.attributes.aMat, ix = g.index, n = ix ? ix.count : q.count, e = m.matrixWorld.elements; const far = m.matrixWorld.elements;
        for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k)), v = []; for (const j of t) { const x = q.getX(j), y = q.getY(j), z = q.getZ(j); v.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); } if (Math.min(Math.hypot(v[0] - c.x, v[2] - c.z), Math.hypot(v[3] - c.x, v[5] - c.z), Math.hypot(v[6] - c.x, v[8] - c.z)) < r) { v.push(w.getW(t[0]), [].concat(m.material).some((x) => x.side === 2) ? 1 : 0); out.push(v); } } }); return out; };
    // the same sum as LENS_FRAG in src/game/city/lens.js
    window.lensFade = (x, y, z) => { const E = G.cam.camera.position, W = G.world.focus, d = [W.x - E.x, W.y - E.y, W.z - E.z], q = [x - E.x, y - E.y, z - E.z], t = Math.max(0, Math.min(0.9, (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))), r = 0.95 + (0.2 - 0.95) * t / 0.9, ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }; return ss(r * 0.5, r, Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t)) * ss(0.6, 1.4, Math.hypot(...q)); };
    window.hit = (T, a, b) => { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; for (const v of T) { const e1 = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], e2 = [v[6] - v[0], v[7] - v[1], v[8] - v[2]], P = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * P[0] + e1[1] * P[1] + e1[2] * P[2]; if (Math.abs(det) < 1e-9 || (det < 0 && !v[10])) continue; // from behind it isn't drawn
      const s = [a.x - v[0], a.y - v[1], a.z - v[2]], u = (s[0] * P[0] + s[1] * P[1] + s[2] * P[2]) / det; if (u < 0 || u > 1) continue; const Q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], w = (d[0] * Q[0] + d[1] * Q[1] + d[2] * Q[2]) / det; if (w < 0 || u + w > 1) continue; const t = (e2[0] * Q[0] + e2[1] * Q[1] + e2[2] * Q[2]) / det; if (t > 0.01 && t < 0.97 && (v[9] !== 1 || lensFade(a.x + d[0] * t, a.y + d[1] * t, a.z + d[2] * t) > 0.5)) return { t, id: v[9], x: a.x + d[0] * t, y: a.y + d[1] * t, z: a.z + d[2] * t }; } return null; };
  });
  if (snap) fs.mkdirSync(snap, { recursive: true });
  for (const pl of places) {
    const r = await p.evaluate(async ([pl, foes, secs]) => {
      const F = G.fight, V = __v, go = async (s) => { for (let i = 0; i < s * 60; i++) { V.step(1000 / 60); if (i % 30 === 29) await new Promise((r) => V.real.st(r, 0)); } }; G.post.render = () => {}; if (G.dialog) G.closeDialog(); G.paused = false; G.player.state = 'free'; F.taught = { first: 1 };
      const at = pl.includes(':') ? { x: +pl.split(':')[0], z: +pl.split(':')[1] } : pl, spot = typeof at === 'string' ? G.campaign.spot(at).pos : at; G.player.body.pos.set(spot.x, G.world.floor(spot.x, spot.z), spot.z); G.cam.cur = null; await go(0.5);
      F.start({ foes, music: null, place: at }).catch(() => {}); for (let i = 0; i < 40 && F.phase !== 'on'; i++) await go(0.2); if (F.phase !== 'on') return { pl, none: true };
      const T = near(F.c, F.R + 9), C = G.cam.camera, res = { pl, n: 0, hid: 0, part: 0, foe: 0, lens: 0, run: 0, worst: 0, by: {} }, h = { x: 0, y: 0, z: 0 }; let ang = 0; window.shots = [];
      for (let k = 0; k < secs * 10; k++) {
        // round and round them, at arm's length, with a step in now and then
        const f = F.target || F.foes.find((x) => x.live); if (!f || F.phase !== 'on') break; F.ilse.turns = F.ilse.max; for (const x of F.foes) x.hp = x.max; ang = Math.sin(k * 0.031) > 0 ? 1 : -1; __pad.axes = [0.9 * ang, k % 40 < 8 ? -0.8 : 0.15, 0, 0]; __pad.buttons[6] = { pressed: k % 60 < 25, value: k % 60 < 25 ? 1 : 0 }; await go(0.1);
        const me = F.ilse.pos, seen = (q, ys) => ys.map((y) => { h.x = q.x; h.y = q.y + y; h.z = q.z; const o = hit(T.filter((v) => (v[9] ? (G.world.fades[v[9]] ?? 1) > 0.55 || (v[0] < -56 && (G.world.quarter.U.uFade.value[v[9]] ?? 1) > 0.55) : true)), C.position, h); return o; });
        const m = seen(me, [1.45, 1.1, 0.75]), n = m.filter(Boolean).length; res.n++; if (n === 3) { res.hid++; res.run++; res.worst = Math.max(res.worst, res.run / 10); } else res.run = 0; if (n) { res.part++; const o = m.find(Boolean), key = `${o.id}@${o.x.toFixed(0)},${o.y.toFixed(1)},${o.z.toFixed(0)}`; res.by[key] = (res.by[key] || 0) + 1; } if (seen(f.pos, [1.45, 1.0]).every(Boolean)) res.foe++;
        { const L = T.filter((v) => Math.hypot(v[0] - C.position.x, v[2] - C.position.z) < 5 && (v[9] ? (v[0] < -56 ? G.world.quarter.U.uFade.value[v[9]] : G.world.fades[v[9]]) ?? 1 : 1) > 0.55); let c = 0; for (const x of [-0.75, -0.25, 0.25, 0.75]) for (const y of [-0.3, 0.2, 0.7]) { const q = C.position.clone().set(x, y, 0.5).unproject(C).sub(C.position).normalize().multiplyScalar(1.1).add(C.position); if (hit(L, C.position, q)) c++; } if (c >= 3) { res.lens++; if (shots.length < 2) { draw(); shots.push(document.querySelector('canvas').toDataURL('image/jpeg', 0.7)); } } }
        if (n === 3 && shots.length < 2) { draw(); shots.push(document.querySelector('canvas').toDataURL('image/jpeg', 0.7)); }
      }
      __pad.axes = [0, 0, 0, 0]; __pad.buttons[6] = { pressed: false, value: 0 }; F.cancel(); await go(1); return res;
    }, [pl, foes, secs]);
    if (r.none) { console.log(`${pl}: no fight`); continue; }
    const pc = (x) => ((100 * x) / r.n).toFixed(0).padStart(3) + '%'; console.log(`${pl.padEnd(9)} hidden ${pc(r.hid)}  partly ${pc(r.part)}  longest ${r.worst.toFixed(1)} s  foe hidden ${pc(r.foe)}  lens covered ${pc(r.lens)}   ${Object.entries(r.by).sort((a, c) => c[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} x${n}`).join('  ')}`);
    if (snap) { const s = await p.evaluate(() => window.shots); s.forEach((d, i) => fs.writeFileSync(path.join(snap, `${pl.replace(':', '_')}-${i}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); }
  }
  await b.close();
})();
