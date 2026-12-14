import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
g.state.hour = 10; S.step(5);
const v = g.vehicles.list.filter((o) => !o.traffic && o.seats && o.seats.length >= 2 && o.type !== 'scooter')[0];
v.owned = true; v.auto = null; v.x = 40; v.z = -80; v.y = g.world.height(40, -80); v.yaw = 0; g.vehicles.place(v);
S.place(0, v.x + 2.5, v.z, -Math.PI / 2); S.place(1, v.x - 2.5, v.z, Math.PI / 2); S.step(5); S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(20);
const trace = (tag, n) => { for (let i = 0; i < n; i += 30) { S.step(30); out(`${tag} car ${v.x.toFixed(1)},${v.z.toFixed(1)} spd ${(v.speed ?? 0).toFixed(2)} P1 ${P1.mode} P2 ${P2.mode} ${P2.pos.x.toFixed(1)},${P2.pos.z.toFixed(1)}`); } };
S.set(0, 'rt', 1); trace('drive', 240); S.press(1, 'x'); trace('after P2 out', 300); S.set(0, 'rt', 0);
out('errors ' + JSON.stringify(g.playtest.errors.concat(S.errors).slice(0, 3)));
