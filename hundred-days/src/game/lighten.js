/**
 * Lighter triangle lists for the detailed characters, worked out in the background.
 *
 * A near body is 50-70 thousand triangles because it is built to be looked at from arm's length. From across a room
 * most of those are smaller than a pixel. simplify() removes the corners that matter least, one at a time (the error
 * is the distance to the planes that met there), and only ever keeps corners that already exist: the vertices, their
 * skinning, colours, patterns and facial morphs are untouched, and all that is stored is a shorter index list.
 *
 * It runs in a worker, a mesh at a time, while the title is up and through the first seconds of play. If workers are
 * not allowed the full lists stay in use: heavier, never wrong.
 */

/** Everything inside, nothing from outside: its source text is the worker. errors: metres, ascending. */
export function simplify({ P, N, C, B, W, G, F, index, errors }) {
  const nv = P.length / 3, sqrt = Math.sqrt;
  // corners at the same point are one point with several faces ("wedges")
  const pid = new Int32Array(nv), first = [], size = 1 << Math.ceil(Math.log2(nv + 1) + 1), head = new Int32Array(size).fill(-1), chain = new Int32Array(nv).fill(-1), ib = new Int32Array(P.buffer, P.byteOffset, P.length);
  for (let i = 0; i < nv; i++) {
    const h = (Math.imul(ib[i * 3], 73856093) ^ Math.imul(ib[i * 3 + 1], 19349663) ^ Math.imul(ib[i * 3 + 2], 83492791)); const s = (h ^ (h >>> 15)) & (size - 1);
    let j = head[s]; while (j >= 0 && !(P[j * 3] === P[i * 3] && P[j * 3 + 1] === P[i * 3 + 1] && P[j * 3 + 2] === P[i * 3 + 2])) j = chain[j];
    if (j < 0) { chain[i] = head[s]; head[s] = i; pid[i] = first.length; first.push(i); } else pid[i] = pid[j];
  }
  const np = first.length, Q = new Float64Array(np * 11), cross = new Float64Array(3);
  const normal = (a, b, c) => { const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], bx = P[b * 3] - ax, by = P[b * 3 + 1] - ay, bz = P[b * 3 + 2] - az, cx = P[c * 3] - ax, cy = P[c * 3 + 1] - ay, cz = P[c * 3 + 2] - az; cross[0] = by * cz - bz * cy; cross[1] = bz * cx - bx * cz; cross[2] = bx * cy - by * cx; };
  const plane = (p, x, y, z, d, w) => { const o = p * 11; Q[o] += w * x * x; Q[o + 1] += w * x * y; Q[o + 2] += w * x * z; Q[o + 3] += w * x * d; Q[o + 4] += w * y * y; Q[o + 5] += w * y * z; Q[o + 6] += w * y * d; Q[o + 7] += w * z * z; Q[o + 8] += w * z * d; Q[o + 9] += w * d * d; Q[o + 10] += w; };
  let I = Uint32Array.from(index), nt = I.length / 3;
  { let k = 0; for (let t = 0; t < nt; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; if (pid[a] !== pid[b] && pid[b] !== pid[c] && pid[a] !== pid[c]) { I[k++] = a; I[k++] = b; I[k++] = c; } } nt = k / 3; }
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; normal(a, b, c); const l = sqrt(cross[0] * cross[0] + cross[1] * cross[1] + cross[2] * cross[2]); if (l < 1e-14) continue;
    const x = cross[0] / l, y = cross[1] / l, z = cross[2] / l, d = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]); for (const v of [a, b, c]) plane(pid[v], x, y, z, d, l);
  }
  const out = [], start = new Int32Array(np + 1), touched = new Uint8Array(np), border = new Uint8Array(np), map = new Int32Array(nv);
  let bordered = false;
  const pairs = new Int32Array(16); // wedge of p -> wedge of q, for the collapse being looked at
  for (const limit of errors) {
    for (let pass = 0; pass < 24; pass++) {
      // which triangles meet at each point
      start.fill(0); for (let i = 0; i < nt * 3; i++) start[pid[I[i]] + 1]++; for (let i = 0; i < np; i++) start[i + 1] += start[i];
      const at = new Int32Array(nt * 3), fill = start.slice(); for (let i = 0; i < nt * 3; i++) at[fill[pid[I[i]]]++] = (i / 3) | 0;
      // open edges: used one way only
      border.fill(0); const edges = new Map(), key = (a, b) => a * np + b; for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const e = key(pid[I[t * 3 + k]], pid[I[t * 3 + (k + 1) % 3]]); edges.set(e, (edges.get(e) || 0) + 1); }
      const openA = [], openB = []; const isOpen = (a, b) => (edges.get(key(a, b)) || 0) + (edges.get(key(b, a)) || 0) === 1;
      for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const v = I[t * 3 + k], w = I[t * 3 + (k + 1) % 3], a = pid[v], b = pid[w]; if (isOpen(a, b)) { border[a] = border[b] = 1; if (!bordered) { // a wall standing on the hem holds it in place
        normal(v, w, I[t * 3 + (k + 2) % 3]); const ex = P[w * 3] - P[v * 3], ey = P[w * 3 + 1] - P[v * 3 + 1], ez = P[w * 3 + 2] - P[v * 3 + 2], x = ey * cross[2] - ez * cross[1], y = ez * cross[0] - ex * cross[2], z = ex * cross[1] - ey * cross[0], l = sqrt(x * x + y * y + z * z); if (l > 0) { const d = -(x * P[v * 3] + y * P[v * 3 + 1] + z * P[v * 3 + 2]) / l, m = (ex * ex + ey * ey + ez * ez) * 4; plane(a, x / l, y / l, z / l, d, m); plane(b, x / l, y / l, z / l, d, m); } } } }
      bordered = true; void openA; void openB;
      // the price of moving point p onto its neighbour q
      const price = (v, w) => {
        const p = pid[v], q = pid[w], o = p * 11, x = P[w * 3], y = P[w * 3 + 1], z = P[w * 3 + 2]; if (G[v] !== G[w] || border[p] && !isOpen(p, q)) return Infinity;
        const e = x * (Q[o] * x + 2 * (Q[o + 1] * y + Q[o + 2] * z + Q[o + 3])) + y * (Q[o + 4] * y + 2 * (Q[o + 5] * z + Q[o + 6])) + z * (Q[o + 7] * z + 2 * Q[o + 8]) + Q[o + 9];
        const dx = x - P[v * 3], dy = y - P[v * 3 + 1], dz = z - P[v * 3 + 2], len = sqrt(dx * dx + dy * dy + dz * dz); if (len > limit * 26) return Infinity;
        const turn = 1 - (N[v * 3] * N[w * 3] + N[v * 3 + 1] * N[w * 3 + 1] + N[v * 3 + 2] * N[w * 3 + 2]); if (turn > 0.6) return Infinity;
        let tint = 0; if (C) for (let k = 0; k < 3; k++) tint += Math.abs(C[v * 3 + k] - C[w * 3 + k]); if (tint > 0.09) return Infinity; // a trimming's edge, however thin, stays an edge
        let hold = 0; for (let k = 0; k < 4; k++) { const b = B[v * 4 + k], s = W[v * 4 + k]; if (s > 0.01) { let r = 0; for (let m = 0; m < 4; m++) if (B[w * 4 + m] === b) r += W[w * 4 + m]; hold += Math.max(0, s - r); } }
        return (sqrt(Math.max(0, e) / Math.max(1e-18, Q[o + 10])) + len * (turn * 0.22 + tint * 0.14 + hold * 0.12)) * F[v];
      };
      const cv = [], cw = [], cc = [];
      for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const v = I[t * 3 + k], w = I[t * 3 + (k + 1) % 3]; if (pid[v] > pid[w] && edges.has(key(pid[w], pid[v]))) continue; const a = price(v, w), b = price(w, v), c = Math.min(a, b); if (c <= limit) { cv.push(a <= b ? v : w); cw.push(a <= b ? w : v); cc.push(c); } }
      if (!cc.length) break;
      const cost = Float32Array.from(cc), order = new Uint32Array(cost.length).map((_, i) => i).sort((a, b) => cost[a] - cost[b]);
      touched.fill(0); for (let i = 0; i < nv; i++) map[i] = i; let done = 0;
      for (const c of order) {
        const v = cv[c], w = cw[c], p = pid[v], q = pid[w]; if (touched[p] || touched[q]) continue;
        // every face of p needs a partner at q along this edge
        let n = 0, ok = true;
        for (let s = start[p]; s < start[p + 1]; s++) { const t = at[s] * 3; let a = -1, b = -1; for (let k = 0; k < 3; k++) { const u = I[t + k]; if (pid[u] === p) a = u; else if (pid[u] === q) b = u; } if (b >= 0) { let m = 0; while (m < n && pairs[m * 2] !== a) m++; if (m === n) { if (n === 8) { ok = false; break; } pairs[n * 2] = a; pairs[n * 2 + 1] = b; n++; } } }
        if (!ok) continue;
        for (let s = start[p]; ok && s < start[p + 1]; s++) {
          const t = at[s] * 3; let a = -1, hasQ = false; for (let k = 0; k < 3; k++) { const u = I[t + k]; if (pid[u] === p) a = u; else if (pid[u] === q) hasQ = true; }
          let m = 0; while (m < n && pairs[m * 2] !== a) m++; if (m === n) { ok = false; break; }
          if (hasQ) continue;
          normal(I[t], I[t + 1], I[t + 2]); const x = cross[0], y = cross[1], z = cross[2], r = pairs[m * 2 + 1];
          normal(I[t] === a ? r : I[t], I[t + 1] === a ? r : I[t + 1], I[t + 2] === a ? r : I[t + 2]);
          const d = x * cross[0] + y * cross[1] + z * cross[2]; if (d < 0.35 * sqrt((x * x + y * y + z * z) * (cross[0] * cross[0] + cross[1] * cross[1] + cross[2] * cross[2])) || d <= 0) ok = false;
        }
        if (!ok) continue;
        for (let m = 0; m < n; m++) map[pairs[m * 2]] = pairs[m * 2 + 1];
        for (let k = 0; k < 11; k++) Q[q * 11 + k] += Q[p * 11 + k];
        for (let s = start[p]; s < start[p + 1]; s++) for (let k = 0; k < 3; k++) touched[pid[I[at[s] * 3 + k]]] = 1;
        done++;
      }
      if (!done) break;
      let k = 0; for (let t = 0; t < nt; t++) { const a = map[I[t * 3]], b = map[I[t * 3 + 1]], c = map[I[t * 3 + 2]]; if (pid[a] !== pid[b] && pid[b] !== pid[c] && pid[a] !== pid[c]) { I[k++] = a; I[k++] = b; I[k++] = c; } } nt = k / 3;
      if (done < 12) break;
    }
    out.push(nv > 65535 ? I.slice(0, nt * 3) : Uint16Array.from(I.subarray(0, nt * 3)));
  }
  return out;
}

let worker = null, dead = false; const waiting = new Map(); let ids = 0;
function start() {
  if (worker || dead) return;
  try {
    const src = `const f = ${simplify.toString()}; onmessage = (e) => { const r = f(e.data.job); postMessage({ id: e.data.id, r }, r.map((a) => a.buffer)); };`;
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = (e) => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); f?.(e.data.r); };
    worker.onerror = (e) => { e.preventDefault?.(); dead = true; worker = null; waiting.clear(); };
  } catch (e) { dead = true; }
}
/** Ask for lighter lists of a skinned geometry. fine: how much more careful to be, per bone. then([index arrays]). */
export function lighten(geo, errors, fine, then) {
  start(); if (dead) return;
  const A = geo.attributes, n = A.position.count, F = new Float32Array(n), G = new Int32Array(n), S = A.skinIndex;
  const flat = (a, k) => { if (!a) return null; if (a.itemSize === k && !a.isInterleavedBufferAttribute && !a.normalized) return new Float32Array(a.array); const o = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) o[i * k + c] = a.getComponent(i, c); return o; };
  for (let i = 0; i < n; i++) { F[i] = fine[S.getX(i)] || 1; G[i] = (A.pat ? Math.round(A.pat.getW(i)) : 0) + (A.matp ? 16 * Math.round(A.matp.getX(i) * 20) + 512 * Math.round(A.matp.getY(i) * 10) : 0); }
  const job = { P: flat(A.position, 3), N: flat(A.normal, 3), C: flat(A.color, 3), B: new Uint16Array(S.array), W: flat(A.skinWeight, 4), G, F, index: new Uint32Array(geo.index.array), errors };
  waiting.set(++ids, then); worker.postMessage({ id: ids, job }, [job.P.buffer, job.N.buffer, job.B.buffer, job.W.buffer, job.G.buffer, job.F.buffer, job.index.buffer]);
}
export const lightenLeft = () => waiting.size;
