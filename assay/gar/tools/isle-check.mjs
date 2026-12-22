// Is anything on Teal's island stood in anything else? node tools/isle-check.mjs
import { ISLAND as L, islandSolids, bedSolids } from '../src/world/isle.js';
import { NIGHTS } from '../src/game/nights.js';
import { STACKDAY } from '../src/game/stackday.js';
const N = NIGHTS.island, S = islandSolids(), B = bedSolids(), all = [...S, ...B], bad = [], BODY = 0.35;
const gap = (x, z, set = all) => Math.min(...set.map(([a, b, r]) => Math.hypot(x - a, z - b) - r));
const need = (what, [x, z], set, by = BODY) => { const g = gap(x, z, set); if (g < by) bad.push(`${what}: ${g.toFixed(2)} m clear, wants ${by}`); };
for (const s of N.spots) if (!s.hidden) need('stop ' + s.id, s.at);
for (const s of STACKDAY.stages[0].spots) need('day 31 ' + s.id, s.at, S);
need('spawn', N.spawn); need('respawn', N.respawn); need('day 31 spawn', STACKDAY.stages[0].spawn, S);
N.guards.forEach((g, i) => g.route.forEach((a, k) => { const b = g.route[(k + 1) % g.route.length]; for (let t = 0; t <= 1; t += 0.05) { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = gap(...p); if (d < 0.38) { bad.push(`round ${i} leg ${k}: ${d.toFixed(2)} m clear at ${p.map(v => v.toFixed(1))}`); break; } } }));
B.forEach((b, i) => { const d = gap(b[0], b[1], S) - b[2]; if (d < 0.05) bad.push(`bed ${i / 3 | 0}: ${d.toFixed(2)} from something`); });
// the big things have room to walk between them
const big = { stack: [...L.stack, 2.2], stair: [...L.stair, 0.5], pump: [L.pump[0], L.pump[1], 1.5], captain: [L.tents[0][0], L.tents[0][1], 1.7], tentNE: [L.tents[1][0], L.tents[1][1], 1.7], tentSE: [L.tents[2][0], L.tents[2][1], 1.7], crate: [...L.crate, 0.5], stand: [...L.stand, 0.25], cook: [...L.cook, 0.42] };
const K = Object.keys(big); K.forEach((a, i) => K.slice(i + 1).forEach(b => { if (a === 'stack' && b === 'stair') return; const A = big[a], C = big[b], d = Math.hypot(A[0] - C[0], A[1] - C[1]) - A[2] - C[2]; if (d < 0.8) bad.push(`${a} and ${b}: ${d.toFixed(2)} m between`); }));
// and each stop can be walked to from the ford
const st = 0.2, key = (x, z) => Math.round(x / st) + ',' + Math.round(z / st), seen = new Set(), q = [[3, 8]]; seen.add(key(3, 8));
while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[st, 0], [-st, 0], [0, st], [0, -st]]) { const a = x + dx, b = z + dz, k = key(a, b); if (seen.has(k) || Math.hypot(a * 0.36, b * 0.62) > 5.2 || gap(a, b) < BODY - 0.02) continue; seen.add(k); q.push([a, b]); } }
for (const s of N.spots) if (!s.hidden && s.id !== 'tboard') { let ok = false; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (seen.has(key(s.at[0] + i * st, s.at[1] + j * st))) ok = true; if (!ok) bad.push('cannot walk to ' + s.id); }
console.log(bad.length ? bad.join('\n') : `clear: ${S.length} solids, ${B.length / 3} beds, ${N.spots.length} stops, ${N.guards.length} rounds`); process.exit(bad.length ? 1 : 0);
