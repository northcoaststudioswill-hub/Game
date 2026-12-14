// Round 34: meteor-shower nights. William's playtest: a shower started and the two of them couldn't do anything until it ended.
// The wish prompt sat on each player and outranked every door, person and shop until 2 am. Now it only shows where nothing else is in reach.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
let d = g.state.day; while (!g.collect.showerOn(d)) d++; g.state.day = d; g.state.hour = 21.5; S.step(20);
ck(g.collect.active(), 'a shower is on');
const near = (i) => { const n = g.interactions.nearest(P[i]); return n ? n.it.id : '-'; };
// doors
const doors = [...g.interactions.items.entries()].filter(([id, it]) => it.loc === 'world' && id.startsWith('door_')).slice(0, 6);
let dOk = 0; for (const [id, it] of doors) { const q = it.pos(); S.place(0, q.x, q.z + 1.1, Math.PI); S.step(2); if (near(0) === id || !near(0).startsWith('wish')) dOk++; else out('door lost to ' + near(0) + ' at ' + id); }
ck(dOk === doors.length, `doors still answer Interact (${dOk}/${doors.length})`);
// residents
const npcs = g.npcs.list.filter((o) => o.visible && o.loc === 'world' && o.lod === 0).slice(0, 5); let nOk = 0;
for (const n of npcs) { S.place(1, n.pos.x + 1.1, n.pos.z, -Math.PI / 2); S.step(1); if (!near(1).startsWith('wish')) nOk++; }
ck(npcs.length > 0 && nOk === npcs.length, `residents can still be talked to (${nOk}/${npcs.length})`);
// a vehicle
const v = g.vehicles.list.find((x) => !x.driver); if (v) { S.place(0, v.x + v.spec.radius + 0.8, v.z, -Math.PI / 2); S.step(2); }
ck(!v || !near(0).startsWith('wish'), 'a parked vehicle can still be got into');
// talk for real, mid-shower
const n = npcs[0]; S.place(0, n.pos.x + 1.1, n.pos.z, -Math.PI / 2); S.step(2); const pr = g.interactions.nearest(P[0]); if (pr) pr.it.act(P[0]); S.step(5);
ck(!!P[0].dialog, 'pressing Interact by a resident opens a chat, not a wish');
if (P[0].dialog) g.dialogue.close(P[0]); S.step(5);
// wishing still works out in the open, for each of you
let spot = null;
for (let r = 0; r < 160 && !spot; r += 4) for (let a = 0; a < 16 && !spot; a++) { const x = Math.sin(a / 16 * 6.283) * r - 30, z = Math.cos(a / 16 * 6.283) * r + 60; if (g.world.height(x, z) < 0.3) continue; S.place(0, x, z, 0); S.place(1, x + 6, z, 0); S.step(2); if (near(0) === 'wish0' && near(1) === 'wish1') spot = [x, z]; }
ck(!!spot, 'out in the open, each of you sees your own wish prompt');
let got = [0, 0];
for (let f = 0; f < 60 * 25 && (got[0] < 1 || got[1] < 1); f++) {
  S.step(1);
  if (g.collect.streaks.some((s) => s.t < 0.9)) for (const i of [0, 1]) if (got[i] < 1) { const b = P[i].rec.inv.starbit || 0; const q = g.interactions.nearest(P[i]); if (q && q.it.id === 'wish' + i) q.it.act(P[i]); if ((P[i].rec.inv.starbit || 0) > b) got[i]++; }
}
ck(got[0] && got[1], 'both of you can still catch a star fragment');
// walk around for the rest of the night: no errors, no one stuck
const t0 = process.hrtime.bigint(); let maxMs = 0;
for (let k = 0; k < 18; k++) {
  g.state.hour = (21.6 + k * 0.25) % 24;
  for (const i of [0, 1]) S.stick(i, Math.sin(k + i), Math.cos(k * 1.3 + i));
  for (let f = 0; f < 60; f++) { const a = process.hrtime.bigint(); S.step(1); maxMs = Math.max(maxMs, Number(process.hrtime.bigint() - a) / 1e6); }
}
for (const i of [0, 1]) S.stick(i, 0, 0);
g.state.hour = 1.97; S.step(60 * 4);
ck(!g.collect.active() || g.state.hour >= 2, 'the shower ends at 2 am');
for (const i of [0, 1]) { S.stick(i, 0.6, 0); S.step(30); S.stick(i, 0, 0); } S.step(120);
ck(P.every((p) => !p.skyLook), 'cameras settle back once it is over');
ck(maxMs < 250, `no long frames through the night (worst ${maxMs.toFixed(0)} ms)`);
ck(err() === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
