import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
const section = (n) => { flush(); out('\n=== ' + n); };
g.state.hour = 11; g.state.funds = 2000; S.step(5);
const posOf = (id) => { const it = g.interactions.items.get(id); return typeof it.pos === 'function' ? it.pos() : it.pos; };
const goTo = (slot, id, dx = 0) => { const q = posOf(id); for (let a = 0; a < 24; a++) { const r = 1.0 + (a >= 12 ? 0.6 : 0), x = q.x + Math.sin(a / 12 * 6.283) * r + dx, z = q.z + Math.cos(a / 12 * 6.283) * r; S.place(slot, x, z); S.P(slot).yaw = Math.atan2(q.x - x, q.z - z); S.step(1); const n = g.interactions.nearest(S.P(slot)); if (n && n.it.id === id) return true; } return false; };
const gap = () => Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z).toFixed(2);
const parts = (process.env.PARTS || 'picnic,tennis,balloon,menu,ko,stove').split(',');
if (parts.includes('picnic')) {
  section('picnic');
  out('reach ' + goTo(0, 'picnic') + ' ' + goTo(1, 'picnic')); out('labels ' + S.label(0) + ' / ' + S.label(1));
  S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(60); out(`P1 emote=${P1.emote} P2 emote=${P2.emote} gap ${gap()}`);
  S.step(400); flush(); S.stick(0, 0, -1); S.stick(1, 0, -1); S.step(20); S.stick(0, 0, 0); S.stick(1, 0, 0); S.step(10);
}
if (parts.includes('tennis')) {
  section('tennis');
  out('reach ' + goTo(0, 'court_tennis') + ' ' + goTo(1, 'court_tennis', 1.2)); out('labels ' + S.label(0) + ' / ' + S.label(1));
  S.press(0, 'x'); S.step(60); out(S.st(0) + ' court=' + !!P1.court); out(S.st(1) + ' court=' + !!P2.court);
  for (let i = 0; i < 60 * 25; i++) { if (i % 40 === 0) { S.press(0, 'x'); S.press(1, 'x'); } if (i % 90 === 0) { S.stick(0, Math.sin(i) * 0.8, 0); S.stick(1, Math.cos(i) * 0.8, 0); } S.step(1); }
  S.stick(0, 0, 0); S.stick(1, 0, 0); out('after 25 s: P1 court=' + !!P1.court + ' P2 court=' + !!P2.court); S.press(0, 'b'); S.press(1, 'b'); S.step(60); out('after B: P1 court=' + !!P1.court + ' P2 court=' + !!P2.court + ' ' + S.st(0));
}
if (parts.includes('balloon')) {
  section('balloon');
  out('reach ' + goTo(0, 'balloon') + ' ' + goTo(1, 'balloon')); out('labels ' + S.label(0) + ' / ' + S.label(1));
  const f0 = g.state.funds; S.press(0, 'x'); S.step(60); out(S.st(0)); out('P2 label now ' + S.label(1)); S.press(1, 'x'); S.step(60); out(S.st(1)); out('funds spent ' + (f0 - g.state.funds));
  S.step(60 * 50); out('after 50 s: ' + S.st(0) + ' | ' + S.st(1) + ' gap ' + gap());
}
if (parts.includes('menu')) {
  section('menus');
  S.place(0, 40, -80, 0); S.place(1, 42, -80, 0); S.step(30);
  const h0 = g.state.hour; S.press(0, 'menu'); S.step(60); out('P1 menu ' + P1.menuOpen + ' paused ' + g.paused + ' views ' + S.views());
  S.stick(1, 0, -1); S.step(60); S.stick(1, 0, 0); out('P2 still walks: ' + S.st(1));
  S.press(1, 'menu'); S.step(60); out('both menus: paused ' + g.paused + ' hour moved ' + ((g.state.hour - h0) * 60).toFixed(1) + ' min');
  S.press(0, 'b'); S.step(30); S.press(0, 'b'); S.step(30); S.press(1, 'b'); S.step(30); S.press(1, 'b'); S.step(30); out('after B: P1 menu ' + P1.menuOpen + ' P2 menu ' + P2.menuOpen + ' views ' + S.views());
}
if (parts.includes('ko')) {
  section('knocked out');
  S.place(0, 40, -80, 0); S.place(1, 43, -80, -Math.PI / 2); S.step(30);
  P1.rec.health = 0; S.step(20); out(S.st(0) + ' koT ' + (P1.koT || 0).toFixed(1)); out('P2 label ' + S.label(1));
  S.walk({ 1: { x: P1.pos.x + 0.9, z: P1.pos.z } }, { maxS: 4, stop: 0.6 }); P2.yaw = Math.atan2(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z); S.step(5); out('P2 label near ' + S.label(1));
  S.press(1, 'x'); S.step(120); out(S.st(0) + ' health ' + P1.rec.health);
}
if (parts.includes('stove')) {
  section('cooking at home together');
  const door = posOf('door_home'); S.place(0, door.x, door.z - 1.2, 0); S.place(1, door.x + 0.5, door.z - 1.3, 0); S.step(5); S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(30);
  P1.give && P1.give('fish', 2); P1.give && P1.give('wildMint', 2);
  out('reach ' + goTo(0, 'home_stove') + ' ' + goTo(1, 'home_stove', 0.8)); out('labels ' + S.label(0) + ' / ' + S.label(1));
  S.press(0, 'x'); S.step(40); out(S.st(0)); S.press(1, 'x'); S.step(40); out(S.st(1));
  for (let i = 0; i < 4; i++) { S.press(0, 'b'); S.press(1, 'b'); S.step(20); }
}
flush(); out('\ngame errors ' + JSON.stringify(g.playtest.errors.slice(0, 4)) + '\nframe errors ' + JSON.stringify(S.errors.slice(0, 4)));
