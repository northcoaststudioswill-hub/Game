// The file a sculpted body travels in (see baked.js; tools/bake.mjs writes them): plain JSON, a mesh at a time, each with its lists of whole numbers. What can be guessed from
// what has been read already is written as how far off the guess was: a corner from the other three of its square, a facing from the triangles
const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; return z < 0 ? [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)] : [x, y]; };
export const N1 = 511;
// for each corner, the three it is guessed from: two beside it and the one across (-1 where no square has it for its last corner: the corner before it is the guess)
export function squares(Q, v) { const G = new Int32Array(v * 3).fill(-1); for (let i = 0; i < Q.length; i += 4) { const V = Q[i] * 3; if (G[V] < 0) { G[V] = Q[i + 1]; G[V + 1] = Q[i + 3]; G[V + 2] = Q[i + 2]; } } return G; }
// the facing of each corner by its triangles alone
export function facing(P, I) {
  const n = new Float32Array(P.length);
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { n[q] += x; n[q + 1] += y; n[q + 2] += z; } }
  const o = new Int32Array(P.length / 3 * 2); for (let j = 0; j < o.length / 2; j++) { const [x, y] = oct(n[j * 3], n[j * 3 + 1], n[j * 3 + 2]); o[j * 2] = Math.round((x + 1) * N1); o[j * 2 + 1] = Math.round((y + 1) * N1); } return o;
}
export { oct };
// a run of one number is written [number, how many]
export const runs = (a) => { const o = []; for (let i = 0; i < a.length;) { let j = i + 1; while (j < a.length && a[j] === a[i]) j++; if (j - i > 3) o.push([a[i], j - i]); else for (let k = i; k < j; k++) o.push(a[k]); i = j; } return o; };
export function unpack(file) {
  return file.map(({ t, v, i, m, g, a, s }) => {
    let next = 0;
    const raw = (n) => { const S = s[next++], o = new Int32Array(n); let at = 0; for (let k = 0; k < S.length; k++) { const x = S[k]; if (typeof x === 'number') o[at++] = x; else { o.fill(x[0], at, at + x[1]); at += x[1]; } } if (at !== n) throw new Error(t + ': the file is short'); return o; };
    const run = (n) => { const o = raw(n); let v = 0; for (let k = 0; k < n; k++) o[k] = v += o[k]; return o; };
    const I = v < 65535 ? new Uint16Array(i) : new Uint32Array(i), out = { tag: t, groups: g, index: I, attrs: [] }, Q = []; let at = 0;
    for (const [n, odd] of m) {   // each run: its squares (last corner, how far back its two neighbours are, how far the one across is from where they say), then triangles left over
      const [A, X, Y, Z] = [run(n), run(n), run(n), raw(n)];
      for (let k = 0; k < n; k++) { const V = A[k], b = V - X[k], d = V - Y[k], c = b + d - V + Z[k]; Q.push(V, b, c, d); I[at++] = V; I[at++] = b; I[at++] = c; I[at++] = V; I[at++] = c; I[at++] = d; }
      const T = run(odd * 3); for (const x of T) I[at++] = x;
    }
    for (const [name, k, kind, lo, hi, L] of a) {
      const o = kind === 'j' ? new Uint16Array(v * k) : new Float32Array(v * k);
      if (kind === 'x') { const G = squares(Q, v), S = new Int32Array(v * 3); for (let c = 0; c < 3; c++) S.set(raw(v), v * c); for (let j = 0; j < v; j++) for (let c = 0; c < 3; c++) { const q = G[j * 3], z = v * c; S[z + j] += q >= 0 ? S[z + q] + S[z + G[j * 3 + 1]] - S[z + G[j * 3 + 2]] : j ? S[z + j - 1] : 0; } for (let c = 0; c < 3; c++) for (let j = 0; j < v; j++) o[j * 3 + c] = lo[c] + S[v * c + j] * L; }
      else if (kind === 'q') for (let c = 0; c < k; c++) { const s = run(v), m = (hi[c] - lo[c]) / L; for (let j = 0; j < v; j++) o[j * k + c] = lo[c] + s[j] * m; }
      else if (kind === 'n') { const F = facing(out.attrs[0][2], I), D = raw(v * 2); for (let j = 0; j < v; j++) { let x = (F[j * 2] + D[j]) / N1 - 1, y = (F[j * 2 + 1] + D[v + j]) / N1 - 1; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const u = x; x = (1 - Math.abs(y)) * (u < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } const l = 1 / Math.sqrt(x * x + y * y + z * z); o[j * 3] = x * l; o[j * 3 + 1] = y * l; o[j * 3 + 2] = z * l; } }
      else if (kind === 'j' || kind === 'w') { for (let c = 0; c < k; c++) { const S = raw(v); for (let j = 0; j < v; j++) o[j * k + c] = S[j]; } if (kind === 'w') for (let j = 0; j < v; j++) { let s = 0; for (let c = 0; c < k; c++) s += o[j * k + c]; for (let c = 0; c < k; c++) o[j * k + c] /= s; } }
      else if (kind === 'l') { const P = out.attrs[0][2]; for (let j = 0; j < v; j++) for (let c = 0; c < k; c++) o[j * k + c] = lo[c][0] * P[j * 3] + lo[c][1] * P[j * 3 + 1] + lo[c][2] * P[j * 3 + 2] + lo[c][3]; }
      out.attrs.push([name, k, o]);
    }
    return out;
  });
}
