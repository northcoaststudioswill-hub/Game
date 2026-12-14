// Round 38: every prompt in the valley, used by both players at once. For each interaction with a fixed spot,
// Player 1 uses it, Player 2 uses it while Player 1 is still busy, then both let go and walk away.
// Reports script errors and anyone left unable to walk. START/COUNT pick a slice, LOC=world|all.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = process.env.SWAP ? [S.P(1), S.P(0)] : [S.P(0), S.P(1)];
const items = process.env.DYN ? [...g.interactions.items.values()].filter((it) => typeof it.pos === 'function') : [...g.interactions.items.values()].filter((it) => it.pos && typeof it.pos !== 'function' && Number.isFinite(it.pos.x) && (process.env.LOC === 'all' || !it.loc || it.loc === 'world') && (process.env.LOC === 'all' ? it.loc && it.loc !== 'world' : Math.abs(it.pos.x) < 600));
const a = +process.env.START || 0, n = +process.env.COUNT || items.length; const list = items.slice(a, a + n);
out(`interactions ${items.length}, testing ${a}..${a + list.length - 1}`);
const funds = () => { g.state.funds = 99999; };
let bad = 0, frozen = 0, tested = 0;
const reset = () => { for (const p of P) { try { if (p.dialog) g.dialogue.close(p); if (p.uiBox && p.uiBox.done) p.uiBox.done(); g.letGo(p); if (p.menuOpen && g.device) g.device.close(p); } catch (e) { out('reset ' + e.message); } } };
for (const it of list) {
  funds(); g.state.hour = +process.env.HOUR || 12;
  if (g.interactions.items.get(it.id) !== it) continue;
  const q = typeof it.pos === 'function' ? it.pos() : it.pos; if (!q || !Number.isFinite(q.x) || Math.abs(q.x) > 600) continue; const e0 = g.playtest.errors.length + S.errors.length;
  try {
    const put = (i, x, z) => (it.loc && it.loc !== 'world' ? P[i].teleport(x, g.groundAt(x, z, (q.y || 0) + 3, it.loc), z, it.loc, 0) : S.place(P[i].slot, x, z, 0));
    put(0, q.x, q.z); put(1, q.x + 0.7, q.z); S.step(2);
    let used = 0;
    const l0 = it.label && it.label(P[0]); if (l0) { it.act(P[0]); used++; S.step(20); }
    if (P[0].dialog && P[0].dialog.options && P[0].dialog.options.length) { const o = P[0].dialog.options.find((o) => !o.disabled); if (o && o.fn) { try { o.fn(); } catch (e) { out(`${it.id} option: ${e.message}`); bad++; } S.step(10); } }
    const l1 = it.label && it.label(P[1]); if (l1) { it.act(P[1]); used++; S.step(20); }
    if (P[1].dialog && P[1].dialog.options && P[1].dialog.options.length) { const o = P[1].dialog.options.find((o) => !o.disabled); if (o && o.fn) { try { o.fn(); } catch (e) { out(`${it.id} option2: ${e.message}`); bad++; } S.step(10); } }
    S.step(60); if (used) tested++;
  } catch (e) { out(`${it.id} threw: ${e.message}`); bad++; }
  reset(); S.step(5);
  for (const p of P) { if (it.loc && it.loc !== 'world') S.place(p.slot, p.slot ? 121 : 118, p.slot ? 56 : 54, 0); else S.place(p.slot, q.x + (p.slot ? 3 : -3), q.z + 3, 0); }
  S.step(5); reset();
  const st = P.map((p) => [p.pos.x, p.pos.z]);
  for (const p of P) S.stick(p.slot, 0, -1); S.step(30); for (const p of P) S.stick(p.slot, 0, 0); S.step(2);
  for (const p of P) { const m = Math.hypot(p.pos.x - st[p.slot][0], p.pos.z - st[p.slot][1]); if (m < 0.4) { const p2 = p; S.stick(p.slot, 1, 0); S.step(30); S.stick(p.slot, 0, 0); if (Math.hypot(p2.pos.x - st[p.slot][0], p2.pos.z - st[p.slot][1]) < 0.4) { frozen++; out(`${it.id}: ${S.who ? S.who(p) : p.slot} can't walk afterwards (mode ${p.mode}, emote ${p.emote}, uiBox ${!!p.uiBox}, dialog ${!!p.dialog}, menu ${p.menuOpen}, photo ${!!p.photo}, cut ${!!g.cutscene}, grace ${p.uiGrace}, build ${!!p.build}, loc ${p.loc})`); } } }
  const e1 = g.playtest.errors.length + S.errors.length;
  if (e1 > e0) { bad++; out(`${it.id}: ${e1 - e0} error(s): ${String([...g.playtest.errors, ...S.errors].slice(-1)[0]).slice(0, 200)}`); }
}
out(`done: ${list.length} spots, ${tested} used, ${bad} with errors, ${frozen} left frozen`); process.exit(0);
