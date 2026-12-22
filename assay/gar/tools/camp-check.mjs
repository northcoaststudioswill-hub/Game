// Is anybody in House Violet's camp stood in anything? node tools/camp-check.mjs
import { readFileSync } from 'node:fs';
import { campSolids } from '../src/world/campsite.js';
import { NIGHTS } from '../src/game/nights.js';
const S = campSolids(), bad = [], BODY = 0.33, gap = (x, z) => Math.min(...S.map(([a, b, r]) => Math.hypot(x - a, z - b) - r));
const src = readFileSync(new URL('../src/game/main.js', import.meta.url), 'utf8'), cut = (n) => { const a = src.indexOf('const ' + n + ' = ['); return src.slice(a, src.indexOf('\n];', a)); };
const rows = (t) => [...t.matchAll(/id: '(\w+)'.*?at: \[([-\d.]+), ([-\d.]+)\]/g)].map(m => ({ id: m[1], at: [+m[2], +m[3]] }));
// what he can walk to from the fire
const st = 0.15, key = (x, z) => Math.round(x / st) + ',' + Math.round(z / st), seen = new Set([key(3.3, 8.4)]), q = [[3.3, 8.4]];
while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[st, 0], [-st, 0], [0, st], [0, -st]]) { const a = x + dx, b = z + dz, k = key(a, b); if (seen.has(k) || (a / 11) ** 2 + ((b - 8.2) / 4.8) ** 2 > 1 || gap(a, b) < BODY) continue; seen.add(k); q.push([a, b]); } }
const near = ([x, z], r) => { for (let a = -r; a <= r; a += st) for (let b = -r; b <= r; b += st) if (Math.hypot(a, b) <= r && seen.has(key(x + a, z + b))) return true; return false; };
let n = 0; const stop = (w, p) => { n++; if (!near(p, 0.75)) bad.push(`${w}: cannot be walked to`); }, person = (w, p) => { n++; const g = gap(...p); if (g < 0.24) bad.push(`${w}: ${g.toFixed(2)} m clear`); };
for (const s of rows(cut('CAMP_SPOTS'))) stop('day three, ' + s.id, s.at); for (const f of rows(cut('CAMP_FOLK'))) if (f.id !== 'thorne') person('day three, ' + f.id, f.at);
for (const id of ['lamp', 'cloak', 'last']) { const N = NIGHTS[id]; person(id + ', spawn', N.spawn); for (const s of N.spots) if (!s.hidden) stop(`${id}, ${s.id}`, s.at); for (const f of N.folk) { person(`${id}, ${f.id}`, f.at); if (f.ring) person(`${id}, ${f.id} in the circle`, f.ring); } }
console.log(bad.length ? bad.join('\n') : `clear: ${S.length} solids, ${n} places`); process.exit(bad.length ? 1 : 0);
