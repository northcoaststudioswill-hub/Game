// Round 41: outdoor seats on a slope sit on the ground. Each bench, deck chair and picnic table rests at the lowest
// ground under it, so no corner hangs in the air, and the seats, the colliders and the people sitting all share that
// height. A few seats moved or turned to level ground, and two signposts and three crates moved off the road.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { PROPS } = await import(W + '/world/layout.js'); const { PROP_COLLIDE, propBaseY } = await import(W + '/world/world.js');
const { ROAD_POINTS } = await import(W + '/world/terrain.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)]; const H = (x, z) => g.world.height(x, z);
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
g.state.hour = 12; S.step(10);
// 1. no corner of a seat floats
const SEATS = ['bench', 'deckChair', 'picnicTable'];
let worst = 0, worstAt = ''; let sunkMax = 0;
PROPS.forEach(([t, x, z, rot]) => { if (!SEATS.includes(t)) return; const c = PROP_COLLIDE[t]; const y = propBaseY(H, t, x, z, rot); const co = Math.cos(rot), si = Math.sin(rot);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const ax = a * c[1] * 0.9, az = b * c[2] * 0.9; const h = H(x + ax * co + az * si, z - ax * si + az * co); if (y - h > worst) { worst = y - h; worstAt = `${t} ${x},${z}`; } sunkMax = Math.max(sunkMax, h - y); } });
ck(worst < 0.06, `no bench, deck chair or picnic table has a leg in the air (worst ${worst.toFixed(2)} m ${worstAt})`);
ck(sunkMax < 0.4, `none digs more than 0.4 m into the hillside (deepest ${sunkMax.toFixed(2)} m)`);
// 2. the seat height the players use is the height the bench is drawn at
const bad = g.cozy.benches.filter((b) => Math.abs(b.y - (propBaseY(H, PROPS[b.i][0], b.x, b.z, b.rot) )) > 1e-6);
ck(bad.length === 0 && g.cozy.benches.length > 10, `every bench seat sits at the bench's own height (${g.cozy.benches.length} benches)`);
const pubBad = g.yard.list.filter((it) => it.pub && Math.abs(it.y - (propBaseY(H, 'picnicTable', it.rec.x, it.rec.z, it.rec.rot) + 0.03)) > 1e-6);
ck(pubBad.length === 0, 'every public picnic table seats people at its own height');
// 3. both players sit on the overlook bench (moved and turned to face down the valley) at its height, then stand
const bi = PROPS.findIndex((p) => p[0] === 'bench' && p[1] === -93 && p[2] === -161.6); const b = g.cozy.benches.find((q) => q.i === bi);
ck(!!b && Math.sin(b.rot) * (6 - b.x) + Math.cos(b.rot) * (10 - b.z) > 0.97 * Math.hypot(6 - b.x, 10 - b.z), 'the Ridge Overlook bench faces down the valley');
const it = g.interactions.items.get('bench' + bi);
S.place(0, b.x + Math.sin(b.rot) * 1.0 + 0.5, b.z + Math.cos(b.rot) * 1.0, b.rot + Math.PI); S.place(1, b.x + Math.sin(b.rot) * 1.0 - 0.5, b.z + Math.cos(b.rot) * 1.0, b.rot + Math.PI); S.step(3);
it.act(P[0]); S.step(5); it.act(P[1]); S.step(10);
ck(Math.abs(P[0].pos.y - b.y) < 0.15 && Math.abs(P[1].pos.y - b.y) < 0.15, `both players sit at the seat's height (${P[0].pos.y.toFixed(2)}, ${P[1].pos.y.toFixed(2)} vs ${b.y.toFixed(2)})`);
S.stick(0, 0, -1); S.stick(1, 0, -1); S.step(30); S.stick(0, 0, 0); S.stick(1, 0, 0); S.step(30);
ck(Math.hypot(P[0].pos.x - b.x, P[0].pos.z - b.z) > 1.2 && Math.hypot(P[1].pos.x - b.x, P[1].pos.z - b.z) > 1.2, 'both stand up and walk away from it');
// 4. nothing but street furniture stands on a road's paving
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const gap = (x, z) => { let e = 1e9; for (const p of Object.values(ROAD_POINTS)) for (let k = 0; k < p.length - 1; k++) e = Math.min(e, seg(x, z, p[k][0], p[k][1], p[k + 1][0], p[k + 1][1]) - p.width / 2); return e; };
const moved = [['signpost', 61, -3], ['signpost', -17, -24.5], ['crate', -53, -1], ['barrel', -55.5, -1], ['crate', 30.5, 110.5]];
ck(moved.every(([t, x, z]) => PROPS.some((p) => p[0] === t && p[1] === x && p[2] === z) && gap(x, z) > 0), 'the two signposts and three crates and barrels that stood on the road now stand beside it');
// 5. residents sit on a sloped bench at its height
const T = g.townLife; T.update(0.016); for (const p of P) S.place(p.slot, 0, 0, 0); S.step(5);
const bs = T.spots.find((q) => q.kind === 'bench' && q.b && Math.abs(q.b.x - 23.5) < 0.01 && Math.abs(q.b.z - 106) < 0.01);
const n = g.npcs.list.find((q) => q.visible && q.loc === 'world' && !g.npcs.rec(q.id).employer) || g.npcs.list[0];
n.visible = true; n.loc = 'world'; n.away = false; n.companion = null; n.eventDest = null; n.talkingTo = null; n.chatWith = null; n.pos.set(bs.x, H(bs.x, bs.z), bs.z); n.dest = null;
let sat = false; for (let go = 0; go < 4 && !sat; go++) { /* (called away? ask again) */ if (n.job) g.workdays.end(n); n.eventDest = n.errand = n.chatWith = null; n.visible = true; n.loc = 'world'; n.pos.set(bs.x, H(bs.x, bs.z), bs.z); n.dest = null; T.start(n, bs); for (let f = 0; f < 60 * 12 && !sat && n.poi && n.poi.s === bs; f++) { S.step(1); sat = !!n.poi && n.poi.s === bs && n.poi.phase === 'do' && n.activity === 'sit'; } }
ck(sat && Math.abs(n.pos.y - bs.b.y) < 0.02, `${n.def.name.split(' ')[0]} sits on the sloped pier-side bench at its height (${n.pos.y.toFixed(2)} vs ${bs.b.y.toFixed(2)})`);
T.stop(n); S.step(5);
ck(err() === e0, 'no errors');
out(`t42: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
