// Round 35: text boxes. Playtest notes, save codes and the playtest report open one shared text box. When your partner
// opened one while yours was up, yours vanished and you were left standing frozen for good.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
g.state.hour = 11; S.step(10);
const D = g.device;
D.codeBox(P[0], 'Playtest note', 'test', '', () => true); S.step(5);
ck(P[0].uiBox === true, 'Player 1 opens a note box and stands still to type');
D.codeBox(P[1], 'Playtest note', 'test', '', () => true); S.step(5);
ck(P[0].uiBox === true && D.box && D.box.owner === P[0], 'Player 2 opening one does not snatch Player 1\'s half-written note');
ck(P[1].uiBox !== true, 'Player 2 is told to wait, and can still move');
D.box.done(); S.step(30);
ck(!P[0].uiBox, 'closing the note frees Player 1');
const x0 = P[0].pos.x, z0 = P[0].pos.z; S.stick(0, 0, -1); S.step(40); S.stick(0, 0, 0);
ck(Math.hypot(P[0].pos.x - x0, P[0].pos.z - z0) > 1, 'Player 1 can walk again');
D.codeBox(P[1], 'Playtest note', 'test', '', () => true); S.step(5);
ck(P[1].uiBox === true, 'now Player 2 can open one');
D.codeBox(P[1], 'Export save code', 'test', 'ABC'); S.step(5);
ck(P[1].uiBox === true && D.box.owner === P[1], 'opening a second box yourself swaps it cleanly');
D.box.done(); S.step(30);
ck(!P[1].uiBox && !D.box, 'and closing it frees you');
D.codeBox(P[1], 'Playtest note', 'test', '', () => true); S.step(5);
g.removePlayer(1); S.step(10);
ck(!D.box, 'if Player 2 leaves mid-note, their box closes instead of hanging on screen');
ck(err() === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
