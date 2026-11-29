// Do feet slide? Planted-foot speed (a foot on the floor should not move) through a sprint, hard cuts, spins, crossovers and
// step-backs, and the ball's distance into the body during dribble moves. node tests/footslide.mjs [file.html]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 300, height: 200 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => window.__tick(10));
// one scenario: a script of key sets per frame; returns per-frame planted-foot slide (m/s) and the ball's depth into the body
const run = (name, script, mode) => p.evaluate(([name, script, mode]) => { window.__pinMode = mode;
  const P = __pit; P.uiClose(); P.startPractice('free'); window.__tick(150); const M = P.MT, me = M.me; M.phase = 'live'; me.x = -6; me.z = 8; me.face = Math.PI / 2;
  M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; const V = new THREE.Vector3(), W2 = new THREE.Vector3(); const out = { slide: [], ball: [], moves: 0 }; let prev = null, lastSt = '';
  for (let i = 0; i < script.length; i++) {
    const K = P.keys; for (const k in K) K[k] = false; for (const k of script[i]) K[k] = true; window.__tick(1);
    if (M.B.holder !== me) { M.B.state = 'held'; M.B.holder = me; me.live = 'drib'; }       // keep the ball on him
    if (me.st === 'move' && lastSt !== 'move') out.moves++; lastSt = me.st;
    const J = me.rig.joints, f = {}; for (const s of ['R', 'L']) { J['an' + s].getWorldPosition(V); f[s] = [V.x, V.y, V.z]; }
    // the support foot: the lower one, when it is on the floor in both frames (same measure as runfeel.mjs)
    if (prev && me.y < 0.02) { const s = f.R[1] < f.L[1] ? 'R' : 'L'; if (f[s][1] < 0.06 && prev[s][1] < 0.06) out.slide.push({ v: Math.hypot(f[s][0] - prev[s][0], f[s][2] - prev[s][2]) * 60, st: me.st, w: me.rig.gait ? me.rig.gait.w : 0, sw: me.strideW || 0 }); }
    prev = f;
    // the drawn ball overlapping the trunk: ball centre to the segment hips→chest, against trunk radius (0.15) + ball radius (0.12)
    if (M.B.state === 'held' && M.B.mesh) { J.hips.getWorldPosition(V); J.chest.getWorldPosition(W2); const B = M.B.mesh.position, ax = W2.x - V.x, ay = W2.y - V.y, az = W2.z - V.z, L2 = ax * ax + ay * ay + az * az;
      const t = Math.max(0, Math.min(1, ((B.x - V.x) * ax + (B.y - V.y) * ay + (B.z - V.z) * az) / L2)), cx = V.x + ax * t, cy = V.y + ay * t, cz = V.z + az * t;
      out.ball.push({ d: 0.27 - Math.hypot(B.x - cx, B.y - cy, B.z - cz), st: me.st }); }   /* > 0: the ball is that far into the body */
  }
  out.dbg = window.__pinDbg; window.__pinDbg = null; return out;
}, [name, script, mode]);
const rep = (n, k) => Array.from({ length: n }, () => k);
const scen = {
  'sprint straight': [...rep(30, ['KeyD']), ...rep(100, ['KeyD', 'ShiftLeft'])],
  'hard cuts (sprint, reverse)': [].concat(...Array.from({ length: 5 }, (_, i) => rep(28, [i % 2 ? 'KeyA' : 'KeyD', 'ShiftLeft']))),
  'spins (skill stick ↗)': [].concat(...Array.from({ length: 5 }, () => [...rep(14, ['KeyD']), ...rep(3, ['KeyD', 'KeyI', 'KeyL']), ...rep(24, ['KeyD'])])),
  'crossovers (skill stick ←→)': [].concat(...Array.from({ length: 6 }, (_, i) => [...rep(12, ['KeyD']), ...rep(3, ['KeyD', i % 2 ? 'KeyJ' : 'KeyL']), ...rep(20, ['KeyD'])])),
  'step-backs (skill stick ↙↘)': [].concat(...Array.from({ length: 5 }, () => [...rep(16, ['KeyD']), ...rep(3, ['KeyD', 'KeyK', 'KeyL']), ...rep(26, [])])),
};
const pct = (a, q) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
for (const mode of (process.env.PIN_MODES || 'glide').split(',')) for (const [n, s] of Object.entries(scen)) {
  const r = await run(n, s, mode), sl = r.slide.map(x => x.v), inside = r.ball.filter(x => x.d > 0.03).length, close = r.ball.length ? Math.max(0, ...r.ball.map(x => x.d)) : 0;
  const byst = {}; for (const x of r.slide) (byst[x.st + (x.sw > 0.3 ? '/runclip' : '')] = byst[x.st + (x.sw > 0.3 ? '/runclip' : '')] || []).push(x.v);
  console.log(`${mode.padEnd(7)} ${n.padEnd(30)} planted foot p50 ${pct(sl, .5).toFixed(2)} p90 ${pct(sl, .9).toFixed(2)} p99 ${pct(sl, .99).toFixed(2)} max ${pct(sl, 1).toFixed(2)} m/s, frames over 3 m/s ${sl.filter(v => v > 3).length}/${sl.length} · moves ${r.moves} · ball >3 cm into the body ${inside}/${r.ball.length} frames (deepest ${(close * 100).toFixed(0)} cm) · p90 by state ${Object.entries(byst).map(([k, v]) => k + ' ' + pct(v, .9).toFixed(2)).join(', ')}`);
}
await b.close();
