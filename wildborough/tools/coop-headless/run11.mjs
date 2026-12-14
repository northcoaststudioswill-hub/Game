import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1), G = g.park.golf;
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
g.state.hour = 10; g.state.funds = 2000; S.step(5);
const sg = g.interactions.items.get('golf_sign').pos; S.place(0, sg.x - 1, sg.z, Math.PI / 2); S.place(1, sg.x - 1, sg.z + 1, Math.PI / 2); S.step(5);
S.press(0, 'x'); S.step(20); S.press(0, 'x'); S.step(30); S.press(1, 'x'); S.step(20); S.press(1, 'x'); S.step(30);
out('rounds ' + JSON.stringify([G.rounds[0] && G.rounds[0].hole, G.rounds[1] && G.rounds[1].hole]) + ' views ' + S.views());
for (let k = 0; k < 14; k++) for (const s of [0, 1]) {
  const r = G.rounds[s]; if (!r || r.moving) { S.step(30); continue; }
  const lab = S.label(s); if (k < 2) out(`P${s + 1} label: ${lab}`);
  if (!/Putt|Hit/.test(lab)) { // walk up behind the ball
    const it = g.interactions.items.get('golf_putt' + s), q = it.pos(); if (q) { S.walk({ [s]: { x: q.x - 0.8, z: q.z } }, { maxS: 6, stop: 0.4 }); S.P(s).yaw = Math.PI / 2; S.step(3); }
  }
  S.press(s, 'x'); S.step(40); S.press(s, 'x'); S.step(150);
}
flush(); out('rounds ' + JSON.stringify([G.rounds[0] && { h: G.rounds[0].hole, st: G.rounds[0].strokes }, G.rounds[1] && { h: G.rounds[1].hole, st: G.rounds[1].strokes }]));
out('game errors ' + JSON.stringify(g.playtest.errors.slice(0, 4)) + ' frame errors ' + JSON.stringify(S.errors.slice(0, 4)));
