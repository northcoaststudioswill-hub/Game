// Round 28-29: hangout checks for two (emote menu, busy partner, picnic seats, view bench).
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
g.state.hour = 18; S.step(5);
const gap = () => Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z);
const opts = (p) => (p.dialog ? p.dialog.options.map((o) => o.label).join(' | ') : '');
S.place(0, 40, -80, Math.PI / 2); S.place(1, 41.6, -80, -Math.PI / 2); S.step(20);
S.press(0, 'down'); S.step(10); ck(/High five Otis/.test(opts(P1)) && /Hug Otis/.test(opts(P1)), 'emote menu offers a high five and a hug when Otis is right there');
S.press(0, 'x'); S.step(90); ck(S.dump(0).includes('High five with Otis'), 'the high five lands for both');
S.step(30); P2.carry = { prop: 'cargoBox', drop: () => {} }; S.press(0, 'down'); S.step(10);
ck(!/Hug|High five Otis/.test(opts(P1)), 'no hug or high five while Otis is carrying something'); S.press(0, 'b'); S.step(30); P2.carry = null;
S.place(0, -13.8, 63); S.place(1, -12.4, 63.2);
for (const s of [0, 1]) { const p = S.P(s); p.yaw = Math.atan2(-13 - p.pos.x, 64 - p.pos.z); }
S.step(5); S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(40);
ck(P1.emote === 'sit' && P2.emote === 'sit' && gap() > 0.8 && gap() < 1.6, `picnic for two: side by side, not on top of each other (gap ${gap().toFixed(2)})`);
S.stick(0, 0, 1); S.stick(1, 0, 1); S.step(30); S.stick(0, 0, 0); S.stick(1, 0, 0); S.step(30);
const B = g.together.benches.dunes; S.place(0, B.x + Math.sin(B.rot) * 1.6, B.z + Math.cos(B.rot) * 1.6, B.rot + Math.PI); S.place(1, B.x + Math.sin(B.rot) * 1.6 + 1, B.z + Math.cos(B.rot) * 1.6, B.rot + Math.PI); S.step(5);
S.press(0, 'x'); S.step(30); ck(/Sit beside June/.test(S.label(1)), 'Otis is offered "Sit beside June" at a view bench');
const m = S.frames; S.press(1, 'x'); S.step(60 * 4); ck(P1.emote === 'bench' && P2.emote === 'bench' && S.dump(m).includes('A place for two'), 'both seated, and the moment for two plays');
S.press(1, 'down'); S.step(10); ck(!/Hug/.test(opts(P2)), 'no hug offered while sitting on the bench'); S.press(1, 'b'); S.step(10);
ck(g.playtest.errors.length === 0 && S.errors.length === 0, 'no errors (' + JSON.stringify(g.playtest.errors.concat(S.errors).slice(0, 2)) + ')');
out(`${pass} pass ${fail} fail`);
