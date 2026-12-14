// Round 36: a pet agility run ends cleanly if its owner leaves the game mid-run
// (the pet used to keep running the course for whoever was left).
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const A = g.park.agility, Pets = g.pets;
if (!Pets.list.length) { const k = Object.keys(Pets.data.strays)[0]; Pets.finishAdopt(k, P[1], 'Biscuit'); S.step(5); }
const q = Pets.list.find((x) => x.rec.look.kind !== 'cat') || Pets.list[0];
ck(!!q, 'there is a pet to run');
if (q) {
  q.leader = 1; q.loc = 'world'; q.rec.needs.energy = 1; q.rec.mode = 'follow';
  S.place(1, 66, A.z - 2, 0); q.pos.set(66, P[1].pos.y, A.z - 1); S.step(5);
  A.start(P[1]); S.step(5);
  ck(A.run && A.run.owner === P[1], 'Player 2 starts an agility run');
  S.step(60 * 4);
  ck(A.run && A.run.phase === 'go', 'the run is under way');
  S.place(0, 64, A.z + 4, 0); S.step(5); // Player 1 watches from beside the course
  g.removePlayer(1); S.step(30);
  ck(!A.run && !q.agil, 'the run is called off when Player 2 leaves the game');
  const n = g.interactions.nearest(P[0]); ck(!n || !/Cheer/.test(n.label), 'no cheer prompt is left behind');
  S.step(120);
}
ck(err() === e0, 'no errors');
out(`${pass} passed, ${fail} failed`); process.exit(0);
