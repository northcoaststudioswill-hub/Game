import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out;
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
const section = (n) => { flush(); out('\n=== ' + n); };
g.state.hour = 10.5; S.step(5);
let n = null;
for (const cand of g.npcs.list.filter((m) => m.loc === 'world' && m.visible && m.activity !== 'sleep' && !m.away && !m.talkingTo)) {
  S.place(0, cand.pos.x - 1.3, cand.pos.z); S.step(2); S.P(0).yaw = Math.atan2(cand.pos.x - S.P(0).pos.x, cand.pos.z - S.P(0).pos.z);
  if (/^Talk to/.test(S.label(0))) { n = cand; break; }
}
S.place(1, n.pos.x - 1.6, n.pos.z - 2.6); S.step(10);
section('outing with ' + n.def.name);
S.press(0, 'x'); S.step(40); out(S.st(0));
const opts = S.P(0).dialog.options.map((o) => o.label); const hi = opts.findIndex((l) => /hang out/i.test(l));
for (let i = 0; i < hi; i++) { S.press(0, 'down'); S.step(12); }
S.press(0, 'a'); S.step(60); out(S.st(0)); if (S.P(0).dialog) { S.press(0, 'a'); S.step(60); out(S.st(0)); }
// follow the resident with both players for up to 60 s
const comp = g.friends && g.friends.c ? g.friends.c : null;
for (let i = 0; i < 60 * 70; i++) {
  S.steer(0, n.pos.x - 1.4, n.pos.z - 0.8, { stop: 1.6, run: Math.hypot(S.P(0).pos.x - n.pos.x, S.P(0).pos.z - n.pos.z) > 5 });
  S.steer(1, n.pos.x + 1.0, n.pos.z - 1.6, { stop: 1.6, run: Math.hypot(S.P(1).pos.x - n.pos.x, S.P(1).pos.z - n.pos.z) > 5 });
  S.step(1);
  if (i % 600 === 0) out(`t+${i / 60}s ${n.def.name} at (${n.pos.x.toFixed(0)},${n.pos.z.toFixed(0)}) act=${n.activity} d1=${Math.hypot(S.P(0).pos.x - n.pos.x, S.P(0).pos.z - n.pos.z).toFixed(1)} d2=${Math.hypot(S.P(1).pos.x - n.pos.x, S.P(1).pos.z - n.pos.z).toFixed(1)}`);
  if (S.log.slice(-3).some((l) => /banner.*(Day out|outing|hang)/i.test(l.s))) break;
}
for (const s of [0, 1]) S.stick(s, 0, 0);
section('high five & hug');
S.place(1, S.P(0).pos.x + 0.9, S.P(0).pos.z); S.step(10);
S.press(0, 'down'); S.step(20); out(S.st(0)); const eo = S.P(0).dialog ? S.P(0).dialog.options.map((o) => o.label.replace(/<[^>]+>/g, '')) : []; out('emote menu: ' + eo.join(' | '));
const hf = eo.findIndex((l) => /high five/i.test(l)); for (let i = 0; i < hf; i++) { S.press(0, 'down'); S.step(10); } S.press(0, 'a'); S.step(30); out(S.st(0)); out(S.st(1));
S.step(120);
section('hop');
S.walk({ 1: { x: S.P(0).pos.x + 50, z: S.P(0).pos.z + 20 } }, { run: true, maxS: 20 });
out('dist ' + Math.hypot(S.P(1).pos.x - S.P(0).pos.x, S.P(1).pos.z - S.P(0).pos.z).toFixed(1) + ' hopWhy=' + g.together.hopWhy(S.P(0)));
g.together.hop(S.P(0)); S.step(30); out('after hop dist ' + Math.hypot(S.P(1).pos.x - S.P(0).pos.x, S.P(1).pos.z - S.P(0).pos.z).toFixed(1) + ' views ' + S.views());
flush(); out('errors ' + JSON.stringify(S.errors.slice(0, 4)));
