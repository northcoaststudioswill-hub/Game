// Round 32: the shared clock. Going to bed waits for a partner who is in the middle of something; otherwise both wake to morning.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P1 = S.P(0), P2 = S.P(1);
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
g.state.hour = 21; S.step(5);
P2.rec.equipment.includes('rod') || P2.rec.equipment.push('rod');
let spot = null;
for (let r = 0; r < 120 && !spot; r += 2) for (let a = 0; a < 24 && !spot; a++) { const x = 60 + Math.sin(a / 24 * 6.283) * r, z = 110 + Math.cos(a / 24 * 6.283) * r; S.place(1, x, z, a / 24 * 6.283 + Math.PI); S.step(1); if (g.tools.waterAhead(P2) && P2.pos.y > 0.3) spot = 1; }
g.tools.rod(P2); S.step(30);
g.interiors.enter(P1, 'home'); S.step(30);
const e0 = g.playtest.errors.length + S.errors.length, day0 = g.state.day;
g.economy.sleep(P1); S.step(10);
ck(g.state.day === day0 && g.state.hour > 20 && !!P2.fishing, 'going to bed waits while your partner is fishing');
g.tools.endFishing(P2); S.step(10);
g.economy.sleep(P1); S.step(10);
ck(g.state.day === day0 + 1 && Math.abs(g.state.hour - 7) < 0.2, 'once they are done, bed takes you both to morning');
ck(P2.rec.health === P2.rec.maxHealth, 'your partner wakes refreshed too');
g.state.hour = 13; S.step(5); const h0 = g.state.hour; g.economy.sleep(P1); S.step(5);
ck(Math.abs(g.state.hour - (h0 + 3)) < 0.3, 'a nap still skips three hours when your partner is free');
// a resident busy with one of you nods to the other and turns to them next
g.state.hour = 11; S.step(5);
const n = g.npcs.list.find((o) => o.visible && o.loc === 'world' && o.lod === 0 && !o.talkingTo) || g.npcs.list.find((o) => o.visible && o.loc === 'world' && !o.talkingTo && !o.eventDest);
S.place(0, n.pos.x + 1.2, n.pos.z, -Math.PI / 2); S.place(1, n.pos.x - 1.2, n.pos.z, Math.PI / 2); S.step(3);
g.dialogue.open(P1, n); g.dialogue.open(P2, n); S.step(5);
ck(n.talkingTo === P1 && !P2.dialog && n.nextUp === P2, 'talking to a resident your partner is chatting with gets a nod and puts you next');
ck(g.playtest.errors.length + S.errors.length === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
