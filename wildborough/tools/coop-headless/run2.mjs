import { start } from './common.mjs';
const S = await start({ W: 1280, H: 720 }); const g = S.g, out = S.out;
let mark = S.frames;
const section = (name) => { out('\n=== ' + name); mark = S.frames; };
const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
// 1. Go home together
section('walk to home door together');
const door = S.near(0, 'door_home');
S.walk({ 0: { x: door.x - 0.6, z: door.z - 1.2 }, 1: { x: door.x + 0.9, z: door.z - 1.6 } }, { maxS: 20 });
out(S.st(0)); out(S.st(1)); out('labels: ' + S.label(0) + ' / ' + S.label(1)); out('views: ' + S.views());
S.press(0, 'x'); S.step(90); flush();
out(S.st(0)); out(S.st(1)); out('views: ' + S.views()); out('P2 label: ' + S.label(1));
S.press(1, 'x'); S.step(90); flush(); out(S.st(0)); out(S.st(1)); out('views: ' + S.views());
// look around inside
const it = g.interiors.get(S.P(0).loc); out('interior ' + S.P(0).loc + ' spawn ' + (it && JSON.stringify(it.spawn)));
S.step(120); flush();
// what can we do inside?
const ins = [...g.interactions.items.values()].filter((x) => x.loc === S.P(0).loc).map((x) => { let l; try { l = x.label(S.P(0)); } catch (e) { l = 'ERR'; } return x.id + ':' + (l || '-').toString().replace(/<[^>]+>/g, '').slice(0, 30); });
out('inside items: ' + ins.join(' | '));
// P1 leaves, P2 stays
section('P1 leaves, P2 stays inside');
const exit = [...g.interactions.items.values()].find((x) => x.loc === S.P(0).loc && /exit|leave|outside|door/i.test(x.id + (x.label(S.P(0)) || '')));
out('exit item ' + (exit && exit.id));
if (exit) { const q = typeof exit.pos === 'function' ? exit.pos() : exit.pos; S.walk({ 0: { x: q.x, z: q.z } }, { maxS: 12, stop: 0.6 }); out('P1 label at exit: ' + S.label(0)); S.press(0, 'x'); S.step(120); }
flush(); out(S.st(0)); out(S.st(1)); out('views: ' + S.views());
S.step(240); flush(); out('views after 4s: ' + S.views());
// P2 comes out
if (exit) { const q = typeof exit.pos === 'function' ? exit.pos() : exit.pos; S.walk({ 1: { x: q.x, z: q.z } }, { maxS: 12, stop: 0.6 }); S.press(1, 'x'); S.step(120); }
flush(); out(S.st(0)); out(S.st(1)); out('views: ' + S.views());
out('\nerrors: ' + JSON.stringify(S.errors.slice(0, 6), null, 1));
