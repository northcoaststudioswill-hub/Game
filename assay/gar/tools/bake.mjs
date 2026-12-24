// Sculpts every body the game builds, once, into bodies/ (see src/char/baked.js, which reads them). Run after changing how anybody is
// made, then build. Only what has changed is done again. node tools/bake.mjs [part of n, e.g. 0/3, to share the work out] [name]
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'fs';
import { gzipSync } from 'zlib';
import { createRequire } from 'module';
import { createHash } from 'crypto';
import { shape } from './shape.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const at = new URL('../', import.meta.url), dir = new URL('bodies/', at), ver = shape(), work = new URL(`.bake/${ver}/`, at), [part = '0/1', only] = process.argv.slice(2), [me, of] = part.split('/').map(Number); mkdirSync(dir, { recursive: true }); mkdirSync(work, { recursive: true });
const js = (await build({ entryPoints: [new URL('src/game/main.js', at).pathname], bundle: true, loader: { '.txt': 'text' }, minify: true, format: 'iife', write: false, target: 'es2020', define: { __BODIES__: '{}' } })).outputFiles[0].text;
const html = readFileSync(new URL('src/game/index.html', at), 'utf8').replace('/*BUNDLE*/', () => js.replace(/<\/script/g, '<\\/script'));
// the encoder, run in the page: see unpack() for the other side of it
const pack = (recs) => {
  const { squares, facing, oct, N1, runs } = BAKE.kit, head = []; let s;
  const raw = (a) => s.push(runs(Array.from(a))), run = (a) => raw(a.map((x, i) => x - (i ? a[i - 1] : 0)));
  const LV = { uv: 16383, tw: 4095, ao: 127, fw: 255, color: 1023, strand: 511, along: 255 };
  for (const [t, { groups: g, index, attrs }] of recs) {
    const v = attrs[0][2].length / 3, a = [], P = attrs[0][2], m = [], I = [], QS = []; s = [];
    // pairs of triangles back into the squares they were cut from, each turned to start at its latest corner; sorted by which way the square lies, then along the grid
    for (const [from, len] of g.length ? g : [[0, index.length]]) {
      const q = [], odd = [];
      for (let t = from; t < from + len; t += 3) {
        const T = [index[t], index[t + 1], index[t + 2]], U = t + 5 < from + len ? [index[t + 3], index[t + 4], index[t + 5]] : null; let hit = null;
        if (U) for (let r = 0; r < 3 && !hit; r++) for (let s = 0; s < 3 && !hit; s++) { const [x, y, z] = [T[r], T[(r + 1) % 3], T[(r + 2) % 3]], [e, f, w] = [U[s], U[(s + 1) % 3], U[(s + 2) % 3]]; if (x === e && z === f) hit = x > z ? [x, y, z, w] : [z, w, x, y]; }
        if (hit && hit[0] > hit[1] && hit[0] > hit[3] && hit[0] > hit[2]) { q.push(hit); t += 3; } else odd.push(...T);
      }
      const near = 3, kind = ([V, b, , d]) => { const lo = Math.min(V - b, V - d), hi = Math.max(V - b, V - d); return (lo > near ? 0 : hi < 420 ? 1 : 2) * 2 + (V - b < V - d ? 1 : 0); };
      q.sort((x, y) => kind(x) - kind(y) || x[0] - y[0]); m.push([q.length, odd.length / 3]);
      run(q.map(x => x[0])); run(q.map(x => x[0] - x[1])); run(q.map(x => x[0] - x[3])); raw(q.map(x => x[2] - (x[1] + x[3] - x[0]))); run(odd);
      for (const [V, b, c, d] of q) { I.push(V, b, c, V, c, d); QS.push(V, b, c, d); } I.push(...odd);
    }
    if (I.length !== index.length) throw new Error(t + ': triangles lost');
    let PQ = null;   // the corners as they will be read back: what the facings are guessed from
    for (const [name, k, A] of attrs) {
      if (name === 'position') { const lo = [0, 1, 2].map(c => { let m = Infinity; for (let j = 0; j < v; j++) m = Math.min(m, P[j * 3 + c]); return v ? m : 0; }), step = /head|hand|scalp|beard|hood/.test(t) ? 5e-5 : 1e-4, G = squares(QS, v), Q = new Int32Array(v * 3), D = new Int32Array(v * 3); PQ = new Float32Array(v * 3);
        for (let c = 0; c < 3; c++) for (let j = 0; j < v; j++) { Q[v * c + j] = Math.round((P[j * 3 + c] - lo[c]) / step); PQ[j * 3 + c] = lo[c] + Q[v * c + j] * step; }
        for (let j = 0; j < v; j++) for (let c = 0; c < 3; c++) { const q = G[j * 3], z = v * c; D[z + j] = Q[z + j] - (q >= 0 ? Q[z + q] + Q[z + G[j * 3 + 1]] - Q[z + G[j * 3 + 2]] : j ? Q[z + j - 1] : 0); } for (let c = 0; c < 3; c++) raw(D.subarray(v * c, v * c + v)); a.push([name, 3, 'x', lo, 0, step]); continue; }
      if (name === 'normal') { const F = facing(PQ, I), D = new Int32Array(v * 2); for (let j = 0; j < v; j++) { if (!A[j * 3] && !A[j * 3 + 1] && !A[j * 3 + 2]) continue; /* no facing of its own: its triangles' */ const [x, y] = oct(A[j * 3], A[j * 3 + 1], A[j * 3 + 2]); D[j] = Math.round((x + 1) * N1) - F[j * 2]; D[v + j] = Math.round((y + 1) * N1) - F[j * 2 + 1]; } raw(D); a.push([name, 3, 'n']); continue; }
      if (name === 'skinIndex') { for (let c = 0; c < k; c++) raw(Uint8Array.from({ length: v }, (_, j) => A[j * k + 3] || A[j * k + c] ? A[j * k + c] : 0)); a.push([name, k, 'j']); continue; }
      if (name === 'skinWeight') { for (let c = 0; c < k; c++) raw(Uint8Array.from({ length: v }, (_, j) => Math.round(A[j * k + c] * 255))); a.push([name, k, 'w']); continue; }
      // a drawing laid on straight (a face's, or a body's plan): four numbers for each way, not one for each corner
      if (name === 'uv' && v > 8) { const fit = []; for (let c = 0; c < 2; c++) { const M = [0, 1, 2, 3].map(() => new Float64Array(5)); for (let j = 0; j < v; j++) { const r = [P[j * 3], P[j * 3 + 1], P[j * 3 + 2], 1]; for (let x = 0; x < 4; x++) { for (let y = 0; y < 4; y++) M[x][y] += r[x] * r[y]; M[x][4] += r[x] * A[j * 2 + c]; } }
          for (let i = 0; i < 4; i++) { let m = i; for (let r = i; r < 4; r++) if (Math.abs(M[r][i]) > Math.abs(M[m][i])) m = r; [M[i], M[m]] = [M[m], M[i]]; for (let r = 0; r < 4; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let x = i; x < 5; x++) M[r][x] -= f * M[i][x]; } } fit.push(M.map((r, i) => r[4] / r[i])); }
        let e = 0; for (let j = 0; j < v; j++) for (let c = 0; c < 2; c++) e = Math.max(e, Math.abs(fit[c][0] * P[j * 3] + fit[c][1] * P[j * 3 + 1] + fit[c][2] * P[j * 3 + 2] + fit[c][3] - A[j * 2 + c])); if (e < 2e-5) { a.push([name, 2, 'l', fit]); continue; } }
      const L = LV[name] ?? 4095, lo = [], hi = []; for (let c = 0; c < k; c++) { let m = Infinity, M = -Infinity; for (let j = 0; j < v; j++) { const x = A[j * k + c]; if (x < m) m = x; if (x > M) M = x; } if (!(M > m)) M = (m = v ? m : 0) + 1e-6; lo.push(m); hi.push(M); run(Int32Array.from({ length: v }, (_, j) => Math.round((A[j * k + c] - m) / (M - m) * L))); }
      a.push([name, k, 'q', lo, hi, L]);
    }
    head.push({ t, v, i: index.length, m, g, a, s });
  }
  return head;
};
// read it back and hold it against the sculpt: every corner where it was, every triangle still there and the same way round
const check = (a, recs) => {
  const L = BAKE.kit.unpack(JSON.parse(a)), w = {}; if (L.length !== recs.length) throw new Error('meshes missing');
  const tris = (I) => { let n = 0, h = 0; for (let i = 0; i < I.length; i += 3) { let [a, b, c] = [I[i], I[i + 1], I[i + 2]]; while (a > b || a > c) [a, b, c] = [b, c, a]; h = (h + Math.imul(Math.imul(a + 1, 73856093) ^ Math.imul(b + 1, 19349663) ^ Math.imul(c + 1, 83492791), 0x5bd1e995)) | 0; n++; } return n + ':' + h; };
  recs.forEach(([t, r], i) => { const m = L[i]; if (m.tag !== t || tris(m.index) !== tris(r.index)) throw new Error(t + ': triangles differ'); for (const [s, n, k] of r.groups) if (tris(m.index.subarray(s, s + n)) !== tris(r.index.subarray(s, s + n))) throw new Error(t + ': groups differ');
    r.attrs.forEach(([n, k, A], j) => { const O = m.attrs[j][2]; let e = 0; for (let x = 0; x < A.length; x++) { if (n === 'normal' && !A[x - x % 3] && !A[x - x % 3 + 1] && !A[x - x % 3 + 2]) continue; const d = Math.abs(A[x] - O[x]); if (!(d <= 1e9)) throw new Error(t + ' ' + n + ': not a number'); if (d > e) e = d; } w[n] = Math.max(w[n] || 0, e); }); });
  return w;
};
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24), made = {}, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let n = 0, all = 0;
for (const q of ['mobile', 'high']) {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.route('http://bake/**', r => r.request().url().includes('/?') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await p.goto('http://bake/?bake=1&q=' + q); await p.waitForFunction(() => window.BAKE); const list = await p.evaluate(() => BAKE.bodies.map(([d, o]) => [d.name, BAKE.keyOf(d, o)]));
  await p.evaluate(`window.pack = ${pack.toString()}; window.check = ${check.toString()}`);
  for (let i = 0; i < list.length; i++) {
    const [name, key] = list[i], f = slug(name) + '-' + q[0]; if (made[key]) continue; made[key] = f; const to = new URL(key + '.json', work);
    if (n++ % of !== me || (only && !f.includes(only)) || existsSync(to)) continue;
    const t = Date.now(), [s, w] = await p.evaluate((i) => { let r = null; BAKE.Baked.rec = (d, o, rec) => { r = rec; }; const [d, o] = BAKE.bodies[i]; BAKE.buildCharacter(d, o); const a = JSON.stringify(pack(r)); return [a, check(a, r)]; }, i);
    writeFileSync(to, s); console.log(f, (gzipSync(s).length / 1024).toFixed(0) + ' KB', ((Date.now() - t) / 1000).toFixed(1) + ' s', 'off by', Object.entries(w).map(([k, v]) => k + ' ' + v.toExponential(0)).join(', '));
  }
  await p.close();
}
await b.close();
// once every one is made they are put in bodies/, each named for who it is and what is in it, and the ones nobody asks for any more are cleared away
if (Object.keys(made).every(k => existsSync(new URL(k + '.json', work)))) {
  const files = {}; for (const k in made) { const z = readFileSync(new URL(k + '.json', work)); files[k] = made[k] + '-' + createHash('sha1').update(z).digest('hex').slice(0, 8); all += gzipSync(z).length; writeFileSync(new URL(files[k] + '.json', dir), z); }
  const want = new Set(Object.values(files)); for (const f of readdirSync(dir)) if (f !== 'list.json' && !want.has(f.slice(0, -5))) unlinkSync(new URL(f, dir));
  writeFileSync(new URL('list.json', dir), JSON.stringify({ shape: ver, files }, null, 1)); console.log('all there:', want.size, 'bodies,', (all / 1e6).toFixed(1), 'MB as sent');
}
