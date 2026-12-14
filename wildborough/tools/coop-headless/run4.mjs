import { start } from './common.mjs';
const S = await start({ W: +(process.env.W || 1280), H: +(process.env.H || 720), mobile: !!process.env.MOBILE }); const g = S.g, out = S.out;
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
const section = (n) => { flush(); out('\n=== ' + n); };
g.state.hour = 10.5; S.step(5);
const PART = process.env.PART || 'talk';
if (PART === 'talk') {
  // a resident whose prompt is plain talk
  let n = null;
  for (const [cand] of g.npcs.list.filter((m) => m.loc === 'world' && m.visible && m.activity !== 'sleep' && !m.away && !m.talkingTo).map((m) => [m])) {
    S.place(0, cand.pos.x - 1.3, cand.pos.z, Math.PI / 2); S.step(2); S.P(0).yaw = Math.atan2(cand.pos.x - S.P(0).pos.x, cand.pos.z - S.P(0).pos.z);
    if (/^Talk to/.test(S.label(0))) { n = cand; break; }
  }
  section(`talk with ${n.def.name} (${n.activity})`);
  S.place(1, n.pos.x - 0.6, n.pos.z - 1.4); S.P(1).yaw = Math.atan2(n.pos.x - S.P(1).pos.x, n.pos.z - S.P(1).pos.z); S.step(20);
  out(S.st(0)); out(S.st(1)); out('labels ' + S.label(0) + ' / ' + S.label(1));
  S.press(0, 'x'); S.step(40); out(S.st(0));
  section('P2 presses X while P1 is talking');
  S.press(1, 'x'); S.step(60); out(S.st(1)); out('nextUp ' + (n.nextUp ? S.who(n.nextUp) : '-'));
  section('P1 chats');
  S.press(0, 'a'); S.step(120); out(S.st(0)); S.press(0, 'a'); S.step(90); out(S.st(0));
  section('P1 closes');
  for (let i = 0; i < 6 && S.P(0).dialog; i++) { S.press(0, 'b'); S.step(25); }
  S.step(30); out('npc waitT ' + (n.waitT || 0).toFixed(1) + ' glanceAt ' + (n.glanceAt ? S.who(n.glanceAt) : '-') + ' yaw→P2 err ' + (Math.abs(((Math.atan2(S.P(1).pos.x - n.pos.x, S.P(1).pos.z - n.pos.z) - n.yaw + 9 * Math.PI) % (2 * Math.PI)) - Math.PI)).toFixed(2));
  section('P2 talks now');
  S.press(1, 'x'); S.step(60); out(S.st(1)); S.press(1, 'a'); S.step(120); out(S.st(1));
  for (let i = 0; i < 6 && S.P(1).dialog; i++) { S.press(1, 'b'); S.step(25); }
  section('both walk off');
  S.walk({ 0: { x: n.pos.x - 12, z: n.pos.z }, 1: { x: n.pos.x - 12, z: n.pos.z + 1.5 } }, { maxS: 12 });
  S.step(60);
}
if (PART === 'bench') {
  const b = [...g.interactions.items.values()].find((x) => /^bench\d+/.test(x.id) && x.loc === 'world');
  const q = typeof b.pos === 'function' ? b.pos() : b.pos;
  section(`bench ${b.id} at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
  const near = (slot) => { for (let a = 0; a < 16; a++) { const x = q.x + Math.sin(a / 16 * 6.283) * 1.1, z = q.z + Math.cos(a / 16 * 6.283) * 1.1; S.place(slot, x, z); S.P(slot).yaw = Math.atan2(q.x - x, q.z - z); S.step(1); if (/bench/i.test(S.label(slot))) return true; } return false; };
  out('near ' + near(0) + ' ' + near(1));
  out('labels ' + S.label(0) + ' / ' + S.label(1));
  S.press(0, 'x'); S.step(40); out(S.st(0) + ' emote=' + S.P(0).emote + ' benchAt=' + !!S.P(0).benchAt);
  out('P2 label now: ' + S.label(1));
  S.press(1, 'x'); S.step(40); out(S.st(1) + ' emote=' + S.P(1).emote + ' benchAt=' + !!S.P(1).benchAt);
  out('seat gap ' + Math.hypot(S.P(0).pos.x - S.P(1).pos.x, S.P(0).pos.z - S.P(1).pos.z).toFixed(2));
  S.step(600); flush();
  out('after 10 s: ' + S.st(0) + ' / ' + S.st(1));
  // together benches
  const tb = Object.entries(g.together.benches || {})[0];
  if (tb) { const [id, B] = tb; const s0 = B.seats[0]; section(`together bench ${id} seats ${B.seats.length}`);
    S.press(0, 'b'); S.press(1, 'b'); S.step(30); S.P(0).emote = null; S.P(1).emote = null; if (g.cozy.standUp) { g.cozy.standUp(S.P(0)); g.cozy.standUp(S.P(1)); }
    const keys = [...g.interactions.items.keys()].filter((k) => k.includes(id)); out('items ' + keys.join(','));
    const bq = g.interactions.items.get(keys.find((k) => !k.startsWith('easel')) || keys[0]); const pq = typeof bq.pos === 'function' ? bq.pos() : bq.pos; q.x = pq.x; q.z = pq.z;
    out('near ' + near(0) + ' ' + near(1));
    out('labels ' + S.label(0) + ' / ' + S.label(1)); S.press(0, 'x'); S.step(40); S.press(1, 'x'); S.step(60); out(S.st(0) + ' benchAt=' + !!S.P(0).benchAt); out(S.st(1) + ' benchAt=' + !!S.P(1).benchAt);
    S.step(900); flush(); }
}
if (PART === 'drive') {
  const v = g.vehicles.list ? g.vehicles.list[0] : null; const it = g.interactions.items.get('veh1'); const q = typeof it.pos === 'function' ? it.pos() : it.pos;
  section('scooter at ' + q.x.toFixed(1) + ',' + q.z.toFixed(1));
  S.place(0, q.x + 1.2, q.z, -Math.PI / 2); S.place(1, q.x - 1.4, q.z + 0.5, Math.PI / 2); S.step(10);
  out('labels ' + S.label(0) + ' / ' + S.label(1)); S.press(0, 'x'); S.step(40); out(S.st(0)); out('P2 label ' + S.label(1)); S.press(1, 'x'); S.step(40); out(S.st(1));
  S.set(0, 'rt', true); S.step(240); S.set(0, 'rt', false); S.step(60); out(S.st(0)); out(S.st(1)); out('views ' + S.views());
  S.press(0, 'b'); S.step(60); S.press(0, 'x'); S.step(60); out(S.st(0)); out(S.st(1));
}
flush(); out('\nerrors: ' + JSON.stringify(S.errors.slice(0, 6), null, 1));
