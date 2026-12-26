// G.world (Moss): one country, its heights and its water. LAND in land.js, WATER in water.js, both without three.js; here only what the game sees: the texture, the night, the save.
import * as THREE from 'three';
import * as L from './land.js'; import * as W from './water.js';
import { bump, shape, setLand } from '../hill/shape.js';
const { N, NN, H, D, FX, FZ, CELL } = L;
export default function create(G) {
  const px = new Float32Array(NN * 4), gridTex = new THREE.DataTexture(px, N, N, THREE.RGBAFormat, THREE.FloatType); gridTex.generateMipmaps = false; gridTex.minFilter = gridTex.magFilter = THREE.NearestFilter;
  const paint = () => { for (let k = 0, q = 0; k < NN; k++) { px[q++] = H[k]; px[q++] = D[k]; px[q++] = FX[k]; px[q++] = FZ[k]; } gridTex.needsUpdate = true; };
  let job = null, plan = null, tick = 0, soaked = null;   // plan: {A: the land this evening, B: the land tomorrow, C: the cells between them}
  const grow = k => { const u = Math.min(1, Math.max(0, k / .34)); return 1 - (1 - u) * (1 - u); };
  // he lies down: now, while everybody climbs off, find out what the night will do
  function* think(s) { const A = H.slice(); L.stamp({ x: s.x, z: s.z, h: s.h, w: s.w, dish: s.dish || 0, long: s.len || s.long || 1, yaw: s.len ? Math.PI / 2 - s.yaw : s.yaw || 0 }); const old = D.slice(), g = W.nights(s); for (;;) { const r = g.next(); if (r.done) break; const now = H.slice(); H.set(A); D.set(old); yield; H.set(now); } const B = H.slice(), C = []; for (let k = 0; k < NN; k++) if (Math.abs(A[k] - B[k]) > .002) C.push(k); H.set(A); plan = { A, B, C, dry: soaked }; W.at(0); soaked = W.soakAt(1); H.set(A); paint(); }
  const finish = () => { while (job && !job.next().done); job = null; }, play = f => { if (plan) { const g = grow(f); for (const k of plan.C) H[k] = plan.A[k] + (plan.B[k] - plan.A[k]) * g; } W.at(f); paint(); };
  G.events.on('lie', e => { finish(); plan = null; job = think(e.night || e); });
  const w = {
    low: G.quality === 'low', size: L.SIZE, grid: H, gridTex, GLSL: L.GLSL, land: L.land, depth: L.depth, bedNear: L.bedNear, isBed: (x, z) => L.bed[L.cellOf(x, z)], rivers: () => W.S.rivers, lakes: () => W.S.lakes, get sea() { return W.S.seaReached; }, his: k => W.S.Y?.[k] > 0, X: k => L.X(k % N), Z: k => L.X(k / N | 0), start: { x: 0, z: 0 },
    height: (x, z) => L.land(x, z) + bump(x - shape.x, z - shape.z, shape.h, shape.w, shape.dish),
    water: (x, z) => Math.max(0, L.depth(x, z) - bump(x - shape.x, z - shape.z, shape.h, shape.w, shape.dish)),
    flow(x, z, o = {}) { const k = L.cellOf(x, z); o.x = FX[k]; o.z = FZ[k]; return o; },
    wet(x, z) { const g = soaked || W.wetGrid, c = L.SIZE / 128, i = Math.min(127, Math.max(0, (x + L.HALF) / c | 0)), j = Math.min(127, Math.max(0, (z + L.HALF) / c | 0)); const v = g[j * 128 + i], d = plan?.dry; if (!d) return v; const n = G.day?.phase === 'night' ? G.day.k : 0, u = Math.min(1, Math.max(0, (n - .42) / .16 - (1 - v) * 1.1)), o = d[j * 128 + i]; return o + (v - o) * u; },   // first the water comes, then the ground drinks, outwards from the bank
    get wetGrid() { return soaked || W.wetGrid; },
    stamp(s) { if (s.slice && (plan || job)) return; const a = H.slice(); L.stamp(s); for (let k = 0; k < NN; k++) if (a[k] !== H[k] && D[k] > -6) D[k] = Math.max(-6, D[k] - (H[k] - a[k])); paint(); },   // while the night runs, the land grows by the plan, not by slices
    lie(s) { finish(); job = think(s); finish(); }, at: play, night(s) { w.lie(s); play(1); plan = null; },
    save: () => W.save(), load(o) { W.load(o); soaked = W.soakAt(1); paint(); },
    frame(dt) { const d = G.day; if (job) { if (d?.phase === 'night') finish(); else if (job.next().done) job = null; } if (!d || !plan) return; if (d.phase === 'night') { if ((tick += dt) > 1 / 14) { tick = 0; play(d.k); } } else if (d.phase === 'dawn' || d.phase === 'day') { play(1); plan = null; } },
  };
  setLand(L.land); W.begin(); soaked = W.soakAt(1); paint(); return w;
}
