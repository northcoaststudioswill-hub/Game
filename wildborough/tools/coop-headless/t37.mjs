// Round 36: the music stand and the bandstand share one tune at a time. Starting a gig used to cut your partner off
// mid-busk, and walking off stage left a "Play" prompt stuck on you (outranking every door and person) until the concert ended.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const B = g.park.busk, Band = g.park.band;
{ const d0 = g.state.day; g.state.hour = 18.5; for (let d = d0; d < d0 + 14 && !Band.isConcertTime(); d++) g.state.day = d; } S.step(10);
ck(!!Band.concert, 'a concert is on');
// Player 1 busks at the stand, Player 2 tries to join the band
S.place(0, B.x - 0.5, B.z + 0.75, 2.4); S.step(3); B.start(P[0], 0); S.step(30);
ck(B.play && B.play.p === P[0], 'Player 1 is busking');
Band.menu(P[1]); const opt = P[1].dialog && P[1].dialog.options.find((o) => /Join the band/.test(o.label));
ck(!!opt, 'Player 2 sees the bandstand menu');
Band.startGig(P[1]); S.step(10);
ck(B.play && B.play.p === P[0] && !Band.gig, 'joining the band does not cut Player 1 off mid-tune');
if (P[1].dialog) g.dialogue.close(P[1]);
for (let f = 0; f < 60 * 60 && B.play; f++) S.step(1);
ck(!B.play, 'Player 1\'s tune finishes');
// now Player 2 plays on stage, then walks off mid-tune
Band.startGig(P[1]); S.step(30);
ck(Band.gig && B.play && B.play.p === P[1], 'Player 2 is on stage');
const n0 = g.interactions.nearest(P[1]); ck(n0 && /Play/.test(n0.label), 'Player 2 gets the Play prompt while playing');
S.place(1, P[1].pos.x + 12, P[1].pos.z + 12, 0); S.step(10);
ck(!B.play && !Band.gig, 'walking off stage packs up and frees the stage');
let stuck = 0; for (let k = 0; k < 6; k++) { S.place(1, P[1].pos.x + 2, P[1].pos.z, 0); S.step(3); const n = g.interactions.nearest(P[1]); if (n && /Play ♪/.test(n.label)) stuck++; }
ck(stuck === 0, 'no Play prompt follows Player 2 around afterwards');
Band.menu(P[0]); const o2 = P[0].dialog && P[0].dialog.options.find((o) => /Join the band/.test(o.label));
ck(o2 && !o2.disabled, 'the stage is open again for Player 1'); if (P[0].dialog) g.dialogue.close(P[0]);
// a player who leaves the game mid-tune frees the stand
B.start(P[1], 1); S.step(10); g.removePlayer(1); S.step(10);
ck(!B.play, 'if Player 2 leaves mid-tune, the stand is free again');
ck(err() === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
