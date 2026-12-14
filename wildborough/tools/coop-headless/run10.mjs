import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
const section = (n) => { flush(); out('\n=== ' + n); };
g.state.hour = 10; g.state.funds = 2000; S.step(5);
const gap = () => Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z).toFixed(2);
const parts = (process.env.PARTS || 'ko,moving,waypost,stove,golf').split(',');
if (parts.includes('ko')) {
  section('knocked out, partner helps');
  S.place(0, 40, -80, 0); S.place(1, 44, -80, -Math.PI / 2); S.step(30);
  P1.hurt(99); S.step(10); out(S.st(0) + ' koT ' + P1.koT.toFixed(1) + ' P2 label ' + S.label(1));
  S.walk({ 1: { x: P1.pos.x + 1.0, z: P1.pos.z } }, { maxS: 4, stop: 0.5 }); P2.yaw = Math.atan2(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z); S.step(2); out('P2 label near ' + S.label(1));
  S.press(1, 'x'); S.step(90); out(S.st(0) + ' health ' + P1.rec.health + '/' + P1.rec.maxHealth);
  S.step(200);
}
if (parts.includes('moving')) {
  section('moving day for two');
  for (let i = 0; i < 40 && (!g.state.moving || g.state.moving.none); i++) { g.state.moving = null; g.moving.roll(); }
  const J = g.state.moving; out('job ' + JSON.stringify({ npc: J.npc, to: J.to, d: Math.hypot(J.tx - J.x, J.tz - J.z).toFixed(0) }));
  S.place(0, J.x + 1.2, J.z); S.place(1, J.x - 1.2, J.z); P1.yaw = -Math.PI / 2; P2.yaw = Math.PI / 2; S.step(5);
  out('labels ' + S.label(0) + ' / ' + S.label(1)); S.press(0, 'x'); S.step(20); out('P2 label ' + S.label(1)); S.press(1, 'x'); S.step(20);
  out('held ' + g.moving.held.length);
  const t0 = S.frames; S.walk({ 0: { x: J.tx + 0.9, z: J.tz }, 1: { x: J.tx - 0.9, z: J.tz } }, { maxS: 90, stop: 1.6 });
  out(`walked ${((S.frames - t0) / 60).toFixed(0)} s, done=${g.state.moving.done} held=${g.moving.held.length} gap ${gap()} left ${Math.hypot(P1.pos.x - J.tx, P1.pos.z - J.tz).toFixed(1)}`);
  S.step(120);
}
if (parts.includes('waypost')) {
  section('waypost together');
  const ids = Object.keys(g.wayposts.posts); g.state.wayposts = {}; for (const id of ids) g.state.wayposts[id] = true; g.wayposts.load();
  const w = g.interactions.items.get('wp_' + ids[0]).pos; S.place(0, w.x + 1.6, w.z, -Math.PI / 2); S.place(1, w.x + 3, w.z + 1, 0); S.step(5);
  out('label ' + S.label(0)); S.press(1, 'menu'); S.step(20); out('P2 opens menu: ' + P2.menuOpen);
  S.press(0, 'x'); S.step(20); out(S.st(0)); S.press(0, 'down'); S.step(5); S.press(0, 'x'); S.step(40);
  out(S.st(0)); out(S.st(1) + ' gap ' + gap()); S.press(1, 'b'); S.step(20); S.press(1, 'b'); S.step(20);
  const w2 = g.interactions.items.get('wp_' + ids[1]).pos; S.place(0, w2.x + 1.6, w2.z, -Math.PI / 2); S.place(1, w2.x + 3, w2.z + 1, 0); S.step(5);
  S.press(0, 'x'); S.step(20); S.press(0, 'x'); S.step(40); out('no menu now: ' + S.st(1) + ' gap ' + gap());
}
if (parts.includes('stove')) {
  section('home stove together');
  g.interiors.enter(P1, 'home'); S.step(10); g.interiors.enter(P2, 'home'); S.step(10);
  out(S.st(0) + ' | ' + S.st(1)); const sp = g.interactions.items.get('home_stove').pos;
  for (const [s, dx] of [[0, 0], [1, 1.1]]) { const p = S.P(s); p.teleport(sp.x + dx, p.pos.y, sp.z + 1.2, 'home', Math.PI); }
  S.step(5); out('labels ' + S.label(0) + ' / ' + S.label(1));
  P1.give('fish', 2); P1.give('wildMint', 2); P2.give('carrot', 2);
  S.press(0, 'x'); S.step(30); out(S.st(0)); S.press(1, 'x'); S.step(30); out(S.st(1));
  for (let i = 0; i < 3; i++) { S.press(0, 'b'); S.press(1, 'b'); S.step(20); }
}
if (parts.includes('golf')) {
  section('golf for two');
  const sg = g.interactions.items.get('golf_sign').pos; S.place(0, sg.x - 1, sg.z, Math.PI / 2); S.place(1, sg.x - 1, sg.z + 1, Math.PI / 2); S.step(5);
  out('labels ' + S.label(0) + ' / ' + S.label(1)); S.press(0, 'x'); S.step(30); out(S.st(0) + ' P2 label ' + S.label(1)); S.press(1, 'x'); S.step(30); out(S.st(1));
  out('rounds ' + JSON.stringify([!!g.golf.rounds[0], !!g.golf.rounds[1]]));
  S.step(120);
}
flush(); out('\ngame errors ' + JSON.stringify(g.playtest.errors.slice(0, 4)) + '\nframe errors ' + JSON.stringify(S.errors.slice(0, 4)));
