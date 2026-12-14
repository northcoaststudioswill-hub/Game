// Round 31: what the button-mash runs turned up. Player 2 leaving mid-high-five, a toast to someone who has left,
// and Player 2's put-down controller no longer taking over Player 1.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out;
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
g.state.hour = 10; S.step(5);
S.place(0, 40, -80, 0); S.place(1, 41.5, -80, 0); S.step(10);
const e0 = g.playtest.errors.length + S.errors.length;
const p2 = S.P(1);
g.emotes.highFive(S.P(0), p2); S.step(3);
g.saveNow(true); g.removePlayer(1); S.step(240);
ck(g.playtest.errors.length + S.errors.length === e0, 'Player 2 leaving in the middle of a high five throws nothing');
ck(g.emotes.timers.length === 0, 'the high five timers are cleared, not left firing every frame');
let threw = false; try { g.toast(p2, 'hello'); g.banner(p2, 'hi', 'there'); } catch (e) { threw = true; }
ck(!threw, 'a toast or banner for a player who has left is skipped quietly');
const src0 = S.P(0).source;
S.press(1, 'b', 3); S.step(10); S.stick(1, 0.9, 0); S.step(20); S.stick(1, 0, 0); S.step(10);
ck(S.P(0).source === src0 && !S.P(1), 'bumping the second controller does not take over Player 1');
S.P(0).dialog = null; g.emotes.open(S.P(0)); S.step(15); S.press(0, 'b', 2); S.step(15);
ck(!S.P(0).dialog, 'Player 1 still backs out of a menu with B on their own controller');
S.press(1, 'menu'); S.step(30);
ck(!!S.P(1) && S.P(1).source !== S.P(0).source, 'Start on the second controller still brings Player 2 back');
S.place(0, 40, -80, 0); S.place(1, 41.5, -80, 0); S.step(5);
g.emotes.highFive(S.P(0), S.P(1)); S.step(120);
ck(g.playtest.errors.length + S.errors.length === e0 && g.emotes.timers.length === 0, 'a full high five with both players still works');
// a resident working by the café patio used to pin you against a table and a planter, unable to move any way
S.place(0, 29.1, -13.6, 0); S.step(5); { const p = S.P(0); let best = 0; for (let a = 0; a < 8; a++) { const x0 = p.pos.x, z0 = p.pos.z; S.stick(0, Math.sin(a * Math.PI / 4), -Math.cos(a * Math.PI / 4)); S.step(45); S.stick(0, 0, 0); S.step(5); best = Math.max(best, Math.hypot(p.pos.x - x0, p.pos.z - z0)); if (best > 2) break; } ck(best > 2, `you can always squeeze past a resident in a tight spot (moved ${best.toFixed(1)} m)`); }
// and in the open, residents are still solid
{ const n = g.npcs.list.find((o) => o.visible && o.loc === 'world' && o.lod === 0 && !o.talkingTo); if (n) { const p = S.P(0); S.place(0, n.pos.x - 0.5, n.pos.z, 0); S.step(3); ck(Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) > 0.6, 'out in the open you still step around residents rather than through them'); } }
out(`${pass} pass ${fail} fail`); process.exit(0);
