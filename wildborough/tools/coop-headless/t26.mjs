// round 26: two-player playtest fixes, checked in the real game booted headless with two virtual controllers
// (run: node --import ./reg.mjs t26.mjs from the folder holding dom.mjs, sim.mjs, common.mjs, three-headless.mjs, hooks.mjs)
import { start } from './common.mjs';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const S = await start({}); const g = S.g, P1 = S.P(0), P2 = S.P(1);
g.state.hour = 10;
// 1. the frame clock moves on every frame
const t0 = g.time, h0 = g.state.hour; S.step(60);
ok(g.time - t0 > 0.9 && g.time - t0 < 1.1, 'one second of frames is one second of game time (the clock was stuck, so every frame counted as 1/20 s)');
ok(Math.abs((g.state.hour - h0) * 60 - 1) < 0.1, 'and a real second is one game minute again, at any frame rate');
// 2. a bench press sits you down and keeps you there
const b = [...g.interactions.items.values()].find((x) => /^bench\d+/.test(x.id)), q = b.pos;
const face = (slot) => { for (let a = 0; a < 16; a++) { const x = q.x + Math.sin(a / 16 * 6.283) * 1.1, z = q.z + Math.cos(a / 16 * 6.283) * 1.1; S.place(slot, x, z); S.P(slot).yaw = Math.atan2(q.x - x, q.z - z); S.step(1); if (/bench/i.test(S.label(slot))) return true; } return false; };
face(0); S.press(0, 'x'); S.step(20);
ok(P1.emote === 'bench' && !!P1.benchAt, 'pressing the button on a bench sits you down (the same press used to stand you straight back up)');
face(1); S.press(1, 'x'); S.step(20);
const gap = Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z);
ok(P2.benchAt && P1.benchAt && gap > 0.8 && gap < 1.1, 'your partner sits beside you on the same bench, not on top of you');
S.stick(0, 0, -1); S.step(10); S.stick(0, 0, 0); S.step(10);
ok(!P1.benchAt && P2.benchAt, 'moving gets you up and leaves your partner sitting');
S.stick(1, 0, -1); S.step(10); S.stick(1, 0, 0); S.step(20);
// 3. through a door together
const door = S.near(0, 'door_home');
S.place(0, door.x, door.z - 1.2, 0); S.place(1, door.x + 0.5, door.z - 1.3, 0); S.step(5);
S.press(0, 'x'); S.step(30); S.press(1, 'x'); S.step(30);
ok(P1.loc === 'home' && P2.loc === 'home' && Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z) > 0.7, 'the second of you through a door steps in beside the first, not inside them');
const ex = g.interactions.items.get('exit_home'); const eq = ex.pos;
S.place(0, eq.x, eq.z); S.place(1, eq.x, eq.z); P1.teleport(eq.x, P1.pos.y, eq.z, 'home'); P2.teleport(eq.x + 0.1, P2.pos.y, eq.z, 'home');
g.interiors.exit(P1); g.interiors.exit(P2); S.step(5);
ok(Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z) > 0.7, 'and the same on the way out');
// 4. walking into each other
S.place(0, 40, -80, 0); S.place(1, 40.05, -80, 0); S.step(30);
ok(Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z) > 0.5, 'two players standing in the same spot ease apart');
// 5. heading kept when the views merge
S.place(0, 40, -80, 0); S.place(1, 64, -80, -Math.PI / 2); S.step(90);
S.stick(1, 0, -1); let merged = false;
for (let i = 0; i < 480 && Math.hypot(P2.pos.x - P1.pos.x, P2.pos.z - P1.pos.z) > 1.6; i++) { S.step(1); if (g.views.controlRig(P2) === g.views.shared) merged = true; }
S.stick(1, 0, 0);
ok(merged && Math.hypot(P2.pos.x - P1.pos.x, P2.pos.z - P1.pos.z) < 2, 'holding the stick toward your partner keeps you heading their way as the two views merge into one');
// 6. the spade waits its turn
const it = g.interactions.items.get('veh1'), vq = typeof it.pos === 'function' ? it.pos() : it.pos;
P1.rec.inv.sapling = 2; S.place(0, vq.x + 1.3, vq.z, Math.PI); S.step(5);
ok(/Drive|Ride/.test(S.label(0)), 'with a sapling in your bag, the scooter beside you still gets your button, not "plant here"');
// 7. driver hops out, passenger hears about it
S.place(0, vq.x + 1.2, vq.z, -Math.PI / 2); S.place(1, vq.x - 1.4, vq.z + 0.5, Math.PI / 2); S.step(5);
const before = S.log.length; S.press(0, 'x'); S.step(30); S.press(1, 'x'); S.step(30); S.press(0, 'x'); S.step(30);
ok(P1.mode === 'foot' && P2.mode === 'vehicle' && S.log.slice(before).some((l) => /toast P2: June hopped out/.test(l.s)), 'when the driver hops out, the passenger is told how to get out too');
// 8. touch controls only when someone plays by touch
ok(!g.touch, '(desktop: no touch controls at all)');
console.log(`${pass} pass ${fail} fail`); if (S.errors.length) console.log('frame errors', S.errors.slice(0, 3));
process.exit(fail ? 1 : 0);
