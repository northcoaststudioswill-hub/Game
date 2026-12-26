// whitcomb. node test/map.test.mjs : proves the map. Every door shut unless said otherwise.
import * as M from '../game/src/mapdata.js';
import * as C from '../game/src/collide.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const S = M.SPAWN, W = (a, b) => C.walkDist(a.x, a.z, b.x, b.z), nav = a => W(a, a) === 0 && !C.blocked(a.x, a.z, .5);
for (const d of M.DOORS) C.addSolid(d.id, d);
const everything = [['spawn', S], ['echo', M.FIRST_ECHO], ...M.SHRINES.flatMap(s => [[s.id, s], [s.id + ' respawn', s.respawn]]), ...M.DOORS.flatMap(d => [[d.id + ' far', d.far], [d.id + ' near', d.near]]),
  ...M.ARENAS.flatMap(a => [[a.id, a.bossAt], [a.id + ' enter', a.enter], [a.id + ' outside', a.outside]]), ...M.SPAWNS.map(s => [s.id, s]), ...M.NODES.map(n => [n.id, n]), ...M.PLOTS.map((p, i) => ['plot' + i, p]), ...M.RAID_FROM.map((p, i) => ['raid' + i, p])];
for (const [k, p] of everything) { ok(nav(p), k + ' stands in a wall ' + p.x + ',' + p.z); ok(M.inPoly(p.x, p.z, M.RIM), k + ' outside rim'); }
const behindGate = p => M.zoneAt(p.x, p.z).id === 'array';
for (const [k, p] of everything) { const r = W(S, p) < Infinity; ok(behindGate(p) ? !r : r, k + (r ? ' reachable before the gate opens' : ' unreachable, doors shut')); }
C.removeSolid('g1');
for (const [k, p] of everything) ok(W(S, p) < Infinity, k + ' unreachable with only the gate open');
const R = Object.fromEntries(M.SHRINES.map(s => [s.id, s.respawn])), A = Object.fromEntries(M.ARENAS.map(a => [a.id, a.enter])), D = Object.fromEntries(M.DOORS.map(d => [d.id, d]));
const row = (n, id, a, b) => { const long = W(a, b); C.removeSolid(id); const short = W(a, b); C.addSolid(id, D[id]); console.log(n.padEnd(30), 'long', long, 'm  short', short, 'm'); ok(short < long * .6, n + ' shortcut is not funny'); };
row('d1 wake -> First Relay', 'd1', S, R.r1); row('d2 First Relay -> Splicer', 'd2', R.r1, A.splicer); row('d3 First Relay -> Dish middle', 'd3', R.r1, { x: 8, z: -20 }); row('d4 Dish Relay -> Counterweight', 'd4', R.r2, A.counterweight); row('d5 Array Relay -> Winchyard', 'd5', R.r3, { x: -62, z: -46 });
for (const a of M.ARENAS) { C.addSolid('fog', a.mouth); ok(W(a.outside, a.enter) === Infinity, a.id + ' leaks with its fog up'); C.removeSolid('fog'); }
for (const d of M.DOORS) { ok(M.farSideOf(d, d.far) && !M.farSideOf(d, d.near), d.id + ' sides'); }
for (const s of M.SHRINES) for (const e of M.SPAWNS) ok(Math.hypot(s.x - e.x, s.z - e.z) > 12, e.id + ' too close to ' + s.id);
for (const p of M.PLOTS) ok(M.canBuild(p.x, p.z), 'plot not buildable ' + p.x);
// random walkers: nothing may escape or end up inside a wall
let rnd = 1; const rr = () => (rnd = rnd * 16807 % 2147483647) / 2147483647, t0 = performance.now(); let steps = 0;
for (let i = 0; i < 300; i++) { const b = { x: S.x, z: S.z, r: .45 }, st = M.NODES[i % M.NODES.length]; b.x = st.x; b.z = st.z; let a = rr() * 6.28; for (let k = 0; k < 400; k++) { if (C.moveBody(b, Math.sin(a) * .5, Math.cos(a) * .5) && rr() < .3) a = rr() * 6.28; steps++; } ok(M.inPoly(b.x, b.z, M.RIM) && !C.blocked(b.x, b.z, .4), 'walker stuck in wall ' + b.x + ',' + b.z); }
const tm = performance.now() - t0; // chaser from Dish to First Relay
const b = { x: 60, z: 34, r: .45 }, o = { x: 0, z: 0 }; let k = 0; const c0 = performance.now(); while (Math.hypot(b.x - S.x, b.z - S.z) > 1 && k++ < 4000) { C.chase(b, S.x, S.z, 'player', o, 300); C.moveBody(b, o.x * .1, o.z * .1); } ok(k < 4000, 'chaser never arrived, at ' + b.x + ',' + b.z);
console.log('move', (tm / steps * 1000).toFixed(1), 'us  chase', ((performance.now() - c0) / k * 1000).toFixed(1), 'us, arrived after', k, 'steps');
if (process.argv[2]) for (let z = -104; z < 104; z += 4) { let l = ''; for (let x = -104; x < 104; x += 2) { const at = (q, r = 2) => q.some(p => Math.abs(p.x - x - 1) <= 1 && Math.abs(p.z - z - 2) <= r); l += at([S]) ? '@' : at(M.SHRINES) ? 'R' : at(M.DOORS) ? 'D' : at(M.ARENAS) ? 'B' : at(M.SPAWNS) ? 'e' : at(M.NODES) ? '*' : C.blocked(x + 1, z + 2, .9) ? '#' : M.inPoly(x + 1, z + 2, M.RIM) ? '.' : ' '; } console.log(l); }
console.log(bad ? bad + ' FAILED' : 'map ok', M.WALLS.length + ' walls', M.SPAWNS.length + ' enemies', M.NODES.length + ' nodes'); process.exit(bad ? 1 : 0);
