// Last pass: carrying furniture together on moving day. When one of you lags or snags, the piece tugs you towards your
// partner; if you stretch too far it warns you and gives you a moment to close up; only staying apart drops it.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const toasts = []; const t0 = g.toast.bind(g); g.toast = (p, text, k) => { toasts.push(text); return t0(p, text, k); };
g.state.hour = 10; S.step(10);
// always the hardest route: past the corner of the cafe (which job came up used to decide whether this passed)
const hard = () => { const J = g.state.moving; return J && !J.none && g.npcs.byId[J.npc].def.home === 'res3' && g.npcs.byId[J.to].def.home === 'inn'; };
for (let i = 0; i < 2000 && !hard(); i++) { g.state.moving = null; g.moving.roll(); }
const J = g.state.moving; const gap = () => Math.hypot(P[0].pos.x - P[1].pos.x, P[0].pos.z - P[1].pos.z);
const lift = () => { S.place(0, J.x + 1.2, J.z, -Math.PI / 2); S.place(1, J.x - 1.2, J.z, Math.PI / 2); S.step(5); S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(20); };
lift(); ck(g.moving.held.length === 2, 'both of you lift an end');
// Player 1 walks off; Player 2 lets go of the stick: the sofa pulls Player 2 along
const p2a = { x: P[1].pos.x, z: P[1].pos.z }; S.walk({ 0: { x: J.tx, z: J.tz } }, { maxS: 3, stop: 0.5 }); S.step(5);
const moved2 = Math.hypot(P[1].pos.x - p2a.x, P[1].pos.z - p2a.z);
ck(g.moving.held.length === 2 && moved2 > 1.5, `when one of you walks on, the other is pulled along (${moved2.toFixed(1)} m) and keeps hold`);
// a short stretch past the limit warns, and closing up again keeps the piece
S.step(10); toasts.length = 0; const d0 = gap();
S.place(1, P[0].pos.x - 4.2 * (P[0].pos.x - P[1].pos.x) / d0, P[0].pos.z - 4.2 * (P[0].pos.z - P[1].pos.z) / d0, P[1].yaw); S.step(12);
const warned = toasts.some((t) => /slipping/i.test(t)); S.place(1, P[0].pos.x - 2 * (P[0].pos.x - P[1].pos.x) / gap(), P[0].pos.z - 2 * (P[0].pos.z - P[1].pos.z) / gap(), P[1].yaw); S.step(60);
ck(warned && g.moving.held.length === 2, 'a sudden stretch warns you it\'s slipping, and closing up saves it');
// staying apart drops it
{ const mx = (P[0].pos.x + P[1].pos.x) / 2, mz = (P[0].pos.z + P[1].pos.z) / 2, ux = (P[0].pos.x - mx) / (gap() / 2), uz = (P[0].pos.z - mz) / (gap() / 2); for (let i = 0; i < 300 && g.moving.held.length; i++) { S.steer(0, mx + ux * 12, mz + uz * 12, { stop: 0.5 }); S.steer(1, mx - ux * 12, mz - uz * 12, { stop: 0.5 }); S.step(1); } S.stick(0, 0, 0); S.stick(1, 0, 0); S.step(30); }
ck(g.moving.held.length === 0 && toasts.some((t) => /slipped|Thump/.test(t)), 'pulling apart on purpose still sets it down');
// carry it all the way together
lift(); ck(g.moving.held.length === 2, 'you pick it up again');
S.walk({ 0: { x: J.tx, z: J.tz } }, { maxS: 150, stop: 1.0 }); S.step(60);
ck(g.state.moving.done, 'one of you leads it all the way to the door while the other just holds on (held ' + g.moving.held.length + ' gap ' + gap().toFixed(1) + ' at ' + P[0].pos.x.toFixed(0) + ',' + P[0].pos.z.toFixed(0) + ')');
ck(err() === e0, 'no errors');
out(`t44: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
