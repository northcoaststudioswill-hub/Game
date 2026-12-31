// Round 40: the valley's own picnic tables seat players and residents alike (they were scenery before), residents
// lie back in a deck chair one at a time, and nobody is thanked for a table that was always there.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { PROPS } = await import(W + '/world/layout.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const toasts = []; const t0 = g.toast.bind(g); g.toast = (p, text, k) => { toasts.push(text); return t0(p, text, k); };
g.seaside.tick = 1e9; // (nobody goes off to the beach while this is looking at the park)
g.state.hour = 12; S.step(10);
const tables = PROPS.map((p, i) => [p, i]).filter(([p]) => p[0] === 'picnicTable');
const pub = g.yard.list.filter((it) => it.pub);
ck(pub.length === tables.length && tables.length >= 4, `every public picnic table can be sat at (${pub.length}/${tables.length})`);
// the park lawn table: both players sit, stay put, get the picnic moment, then stand and walk off
const park = pub.find((it) => it.rec.x === -19.5);
const it0 = g.interactions.items.get('toy_' + park.rec.id);
S.place(0, park.rec.x + 1.6, park.rec.z, 0); S.place(1, park.rec.x - 1.6, park.rec.z, 0); S.step(3);
ck(/picnic table/.test(it0.label(P[0]) || ''), 'Player 1 sees "Sit at the picnic table"');
it0.act(P[0]); S.step(5); ck(/Sit beside/.test(it0.label(P[1]) || ''), 'Player 2 is offered a seat beside Player 1');
it0.act(P[1]); S.step(5);
const seat0 = [P[0].pos.x, P[0].pos.z], seat1 = [P[1].pos.x, P[1].pos.z];
const n0 = toasts.length; S.step(60 * 5);
const stayed = P.every((p, i) => p.emote === 'bench' && Math.hypot(p.pos.x - [seat0, seat1][i][0], p.pos.z - [seat0, seat1][i][1]) < 0.05);
ck(stayed, 'both stay seated (the table does not push anyone off)');
ck(Math.hypot(seat0[0] - seat1[0], seat0[1] - seat1[1]) > 0.6, 'on two different seats');
ck(toasts.slice(n0).some((t) => /🧺/.test(t)), 'and get the picnic moment together');
for (const p of P) S.stick(p.slot, 0, 1); S.step(40); for (const p of P) S.stick(p.slot, 0, 0); S.step(5);
ck(P.every((p) => p.emote !== 'bench'), 'both can get up again');
let walked = 0; for (const p of P) { const x0 = p.pos.x, z0 = p.pos.z; S.stick(p.slot, 0.7, -0.7); S.step(40); S.stick(p.slot, 0, 0); if (Math.hypot(p.pos.x - x0, p.pos.z - z0) > 1.5) walked++; } S.step(3);
ck(walked === 2, 'and walk away from the table');
// residents: public table seats are spots, not "built" (no thank-you), deck chairs are single seats
const T = g.townLife; T.update(0.016);
const pubSpots = T.spots.filter((s) => s.it && s.it.pub); ck(pubSpots.length === tables.length * 4 && pubSpots.every((s) => !s.built), 'residents can sit at the public tables, and nobody is thanked for them');
const chairs = g.cozy.benches.filter((b) => b.solo); const chairSpots = T.spots.filter((s) => s.kind === 'bench' && s.b && s.b.solo);
ck(chairs.length >= 2 && chairSpots.length === chairs.length, `a deck chair is one resident seat (${chairSpots.length} spots for ${chairs.length} chairs)`);
// walk a resident to the park table and sit them down; then the seat is taken for players
const s = pubSpots.find((q) => q.it === park); const n = g.npcs.list.find((q) => q.visible && q.loc === 'world' && !g.npcs.rec(q.id).employer) || g.npcs.list[0];
n.visible = true; n.loc = 'world'; n.pos.set(s.x + 3, g.world.height(s.x + 3, s.z), s.z); n.away = false; n.companion = null; n.eventDest = null; n.talkingTo = null; n.chatWith = null;
for (const p of P) S.place(p.slot, park.rec.x + 12, park.rec.z + 12, 0);
let sat = false; for (let go = 0; go < 4 && !sat; go++) { // (somebody may call them away, or a friend stop them for a chat: that's the town being the town, so ask again)
  if (n.job) g.workdays.end(n); n.eventDest = n.errand = n.chatWith = n.talkingTo = null; n.visible = true; n.loc = 'world'; n.pos.set(s.x + 3, g.world.height(s.x + 3, s.z), s.z); T.start(n, s); for (let f = 0; f < 60 * 12 && !sat && n.poi; f++) { S.step(1); sat = n.poi && n.poi.phase === 'do'; } }
ck(sat && n.activity === 'sit' && Math.hypot(n.pos.x - s.seat.x, n.pos.z - s.seat.z) < 0.05, `${n.def.name.split(' ')[0]} walks over and sits at the park table`);
ck(!g.yard.free(park).includes(s.seat) && g.yard.free(park).length === 3, 'that seat is then taken; three stay free for you');
const scopes = PROPS.filter((p) => p[0] === 'telescope').length, baths = PROPS.filter((p) => p[0] === 'birdbath').length;
ck(T.spots.filter((q) => q.kind === 'telescope' && !q.it).length === scopes && T.spots.filter((q) => q.kind === 'birdbath' && !q.it).length === baths * 2, 'the lookout telescopes and birdbaths are places residents pause too');
T.stop(n); S.step(5);
const bb = T.spots.find((q) => q.kind === 'birdbath' && !q.it && Math.hypot(q.x - (-23), q.z - 51) < 2);
n.pos.set(bb.x + 4, g.world.height(bb.x + 4, bb.z), bb.z); T.probe(bb); T.start(n, bb); let at = false; for (let f = 0; f < 60 * 20 && !at; f++) { S.step(1); at = n.poi && n.poi.phase === 'do'; }
ck(at, 'a resident stops by the park birdbath');
S.step(60 * 3);
ck(err() === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
