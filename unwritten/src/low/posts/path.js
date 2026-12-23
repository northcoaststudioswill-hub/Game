// The way a note goes from one post to another: along the roads. The roads' lines (height.js roadLine) joined where
// they meet, through the Way-House in the middle; the shortest way over them; and that way as an even, eased line with
// its length. No THREE.

import { roadLine } from '../height.js';
import { ROADS, POSTS, SITES } from '../plan.js';

let N = null;                                             // [{ x, z, to: [[index, metres]...] }]
function net() {
  if (N) return N; N = []; const link = (a, b, k = 1) => { if (a === b) return; const d = Math.hypot(N[a].x - N[b].x, N[a].z - N[b].z) * k; N[a].to.push([b, d]); N[b].to.push([a, d]); }, add = (x, z) => N.push({ x, z, to: [] }) - 1;
  const ends = []; for (const R of ROADS) { const L = roadLine(R.id); let p = -1; L.forEach((q, i) => { if (i % 2 && i !== L.length - 1) return; const n = add(q.x, q.z); if (p >= 0) link(p, n); else ends.push([n, R.id]); p = n; }); ends.push([p, R.id]); N[p].road = R.id; }
  const hub = add(SITES.house.x, SITES.house.z); N[hub].hub = true;
  for (const [e, id] of ends) { if (Math.hypot(N[e].x - N[hub].x, N[e].z - N[hub].z) < 20) { link(e, hub); continue; } let b = -1, bd = 16; N.forEach((q, i) => { if (i === hub || i === e) return; const d = Math.hypot(q.x - N[e].x, q.z - N[e].z); if (d < bd && !near(e, i, 6)) { bd = d; b = i; } }); if (b >= 0) link(e, b, 1.3); void id; }
  for (const P of POSTS) { let b = 0, bd = 1e9; const n = N.length; N.forEach((q, i) => { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd && i !== hub) { bd = d; b = i; } }); add(P.x, P.z); N[n].post = P.id; link(n, b); if (P.id === 'house') { N[n].to.length = 0; N[b].to = N[b].to.filter((q) => q[0] !== n); link(n, hub); } }
  return N;
}
/** Whether b is within k steps of a along the net already. */
function near(a, b, k) { let F = [a]; const S = new Set(F); while (k--) { const G = []; for (const f of F) for (const [t] of N[f].to) if (!S.has(t)) { S.add(t); G.push(t); } F = G; } return S.has(b); }

/** Metres along the roads from post a to every post, by id. */
export function reach(a) { const { d } = walk(a), out = {}; N.forEach((q, i) => { if (q.post) out[q.post] = d[i]; }); return out; }
function walk(a) {
  net(); const n = N.length, d = new Float64Array(n).fill(1e9), from = new Int32Array(n).fill(-1), done = new Uint8Array(n), s = N.findIndex((q) => q.post === a); d[s] = 0;
  for (;;) { let b = -1, bd = 1e9; for (let i = 0; i < n; i++) if (!done[i] && d[i] < bd) { bd = d[i]; b = i; } if (b < 0) break; done[b] = 1; if (N[b].post && b !== s) continue; for (const [t, w] of N[b].to) if (d[b] + w < d[t]) { d[t] = d[b] + w; from[t] = b; } }
  return { d, from };
}
/** The way from a to b: { P: [[x, z, metres along]...] about a metre and a half apart, L, hub (metres to the house's middle, or -1) }. */
export function route(a, b) {
  const { from } = walk(a), P = []; let i = N.findIndex((q) => q.post === b); while (i >= 0) { P.push([N[i].x, N[i].z, N[i].hub ? 1 : 0]); i = from[i]; } P.reverse();
  let Q = P; for (let k = 0; k < 3; k++) { const R = [Q[0]]; for (let j = 0; j + 1 < Q.length; j++) { const [ax, az] = Q[j], [bx, bz] = Q[j + 1]; R.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); } R.push(Q[Q.length - 1]); Q = R; }
  const out = []; let s = 0, c = 0; for (let j = 0; j < Q.length; j++) { if (j) { const [ax, az] = Q[j - 1], [bx, bz] = Q[j], l = Math.hypot(bx - ax, bz - az); while (c <= s + l) { const t = l ? (c - s) / l : 0; out.push([ax + (bx - ax) * t, az + (bz - az) * t, c]); c += 1.5; } s += l; } }
  out.push([Q[Q.length - 1][0], Q[Q.length - 1][1], s]);
  let hub = -1, hd = 9; for (const q of out) { const d = Math.hypot(q[0] - SITES.house.x, q[1] - SITES.house.z); if (d < hd) { hd = d; hub = q[2]; } }
  return { P: out, L: s, hub };
}
