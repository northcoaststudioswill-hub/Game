// Round 35: the top of the beach, the coast path and the island. Deck chairs hold one each, the island lookout works,
// and nobody gets wedged.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { PROPS } = await import(W + '/world/layout.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
g.state.hour = 11; S.step(10);
const start0 = PROPS.findIndex((p) => p[0] === 'umbrella' && (p[1] === -13 || p[1] === -14.5)); // moved to level sand in round 41
const mine = PROPS.map((p, i) => [p, i]).filter(([, i]) => i >= start0 && i < start0 + 11);
ck(start0 > 0 && mine.length === 11, 'the 11 new pieces are in the valley');
// benches seat you and your partner
let seatOk = 0; const benches = mine.filter(([p]) => p[0] === 'bench');
for (const [p, i] of benches) {
  const it = g.interactions.items.get('bench' + i); const q = it.pos;
  S.place(0, q.x, q.z, p[3] + Math.PI); S.place(1, q.x + Math.cos(p[3]) * 0.6, q.z - Math.sin(p[3]) * 0.6, p[3] + Math.PI); S.step(3);
  it.act(P[0]); S.step(2); it.act(P[1]); S.step(10);
  const both = P[0].emote === 'bench' && P[1].emote === 'bench' && Math.hypot(P[0].pos.x - P[1].pos.x, P[0].pos.z - P[1].pos.z) > 0.5;
  if (both) seatOk++; else out(`bench ${i}: ${P[0].emote} ${P[1].emote}`);
  for (const pl of P) { S.stick(pl.slot, 0, 1); } S.step(40); for (const pl of P) S.stick(pl.slot, 0, 0); S.step(5);
}
ck(seatOk === benches.length, `the ${benches.length} new benches seat both of you (${seatOk})`);
ck(P.every((p) => p.emote !== 'bench'), 'you can get up again');
// deck chairs: one each
const chairs = mine.filter(([p]) => p[0] === 'deckChair');
{ const [[c1, i1], [c2, i2]] = chairs; const a = g.interactions.items.get('bench' + i1), b = g.interactions.items.get('bench' + i2);
  S.place(0, a.pos.x, a.pos.z, c1[3] + Math.PI); S.step(3); a.act(P[0]); S.step(5);
  S.place(1, a.pos.x + 0.3, a.pos.z, c1[3] + Math.PI); S.step(3); ck(a.label(P[1]) === null, 'a deck chair someone is lying in offers no seat to the other');
  S.place(1, b.pos.x, b.pos.z, c2[3] + Math.PI); S.step(3); b.act(P[1]); S.step(5);
  ck(P[0].emote === 'bench' && P[1].emote === 'bench' && Math.hypot(P[0].pos.x - c1[1], P[0].pos.z - c1[2]) < 0.6 && Math.hypot(P[1].pos.x - c2[1], P[1].pos.z - c2[2]) < 0.6, 'you lie back side by side, one deck chair each');
  for (const pl of P) S.stick(pl.slot, 0, 1); S.step(40); for (const pl of P) S.stick(pl.slot, 0, 0); S.step(5);
  ck(P.every((p) => p.emote !== 'bench'), 'and get up again'); }
// telescopes, by day and by night
const scopes = mine.filter(([p]) => p[0] === 'telescope'); let day = 0, night = 0;
for (const [p, i] of scopes) {
  const it = g.interactions.items.get('scope' + i); if (!it) { out('no scope ' + i); continue; }
  S.place(0, it.pos.x, it.pos.z, p[3]); S.step(3); const n = g.interactions.nearest(P[0]);
  if (n && n.it === it) { const b = g.playtest.errors.length; it.act(P[0]); S.step(3); if (g.playtest.errors.length === b) day++; }
  else out('scope ' + i + ' nearest is ' + (n && n.it.id));
}
g.state.hour = 22; S.step(10);
for (const [p, i] of scopes) { const it = g.interactions.items.get('scope' + i); S.place(0, it.pos.x, it.pos.z, p[3]); S.step(3); if (/stars|telescope/i.test(it.label(P[0]))) { it.act(P[0]); S.step(3); night++; } }
ck(day === scopes.length, `each lookout telescope shows you something by day (${day}/${scopes.length})`);
ck(night === scopes.length, 'and stars at night');
g.state.hour = 11; S.step(5);
// walk out from beside every piece, all eight ways
let trapped = 0;
for (const [p] of mine) {
  for (const off of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) {
    const x = p[1] + off[0], z = p[2] + off[1]; let best = 0;
    for (let k = 0; k < 8 && best < 2; k++) { S.place(0, x, z, 0); S.step(3); const x0 = P[0].pos.x, z0 = P[0].pos.z; S.stick(0, Math.sin(k * Math.PI / 4), -Math.cos(k * Math.PI / 4)); S.step(40); S.stick(0, 0, 0); S.step(2); best = Math.max(best, Math.hypot(P[0].pos.x - x0, P[0].pos.z - z0)); }
    if (best < 2) { trapped++; out(`trapped near ${p[0]} at ${x},${z}`); }
  }
}
ck(trapped === 0, 'nobody gets wedged among the new pieces');
// placed props have colliders (players bump the table, not walk through it)
const tbl = mine.find(([p]) => p[0] === 'deckChair')[0];
ck(g.world.col.near(tbl[1], tbl[2], 1.2, 'world').some((c) => c.type === 'box' && Math.abs(c.x - tbl[1]) < 0.05), 'deck chairs are solid when nobody is in them');
ck(err() === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
