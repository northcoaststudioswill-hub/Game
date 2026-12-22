// Round 34: the new things to buy. Both players can buy and place each new indoor piece and each new yard piece, they cost money, block where they should, and nothing throws.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { FURNITURE, FURN_ORDER } = await import(W + '/sim/homedecor.js');
const { ORDER, PLACEABLES } = await import(W + '/sim/builder.js').then(async (m) => ({ ORDER: m.ORDER, PLACEABLES: (await import(W + '/data/progression.js')).PLACEABLES }));
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const e0 = () => g.playtest.errors.length + S.errors.length; const err0 = e0();
g.state.hour = 11; g.state.funds = 50000; S.step(5);
// ---- indoors: each new piece, alternating players
const NEW_IN = ['teaUrn', 'breadOven', 'coldCase', 'binCrock', 'larder', 'cabinet', 'barrel', 'crate', 'menuBoard'];
for (const p of P) { g.interiors.enter(p, 'home'); } S.step(20);
const hd = g.homeDecor, o = hd.home.origin;
let placedIn = 0, paidOk = 0, colOk = 0, wallOk = false;
NEW_IN.forEach((t, k) => {
  const p = P[k % 2], def = FURNITURE[t];
  hd.open(p); S.step(2);
  if (!p.build) return out('could not open decorating for ' + t);
  hd.choose(p, FURN_ORDER.indexOf(t));
  let done = false;
  for (let gx = -4; gx <= 4 && !done; gx += 0.5) for (let gz = -3; gz <= 3 && !done; gz += 0.5) for (let a = 0; a < 4 && !done; a++) {
    const yaw = a * Math.PI / 2; p.yaw = yaw; p.pos.set(o.x + gx, 0, o.z + gz);
    hd.control(p, {}); if (p.build.why) continue;
    const f0 = g.state.funds, n0 = hd.data.items.length;
    hd.control(p, { act: true });
    if (hd.data.items.length === n0 + 1) {
      done = true; placedIn++;
      const rec = hd.data.items[hd.data.items.length - 1];
      if (rec.t === t && g.state.funds < f0) paidOk++;
      const it = hd.items.get(rec.id);
      if (!def.box || (it && it.cols.length)) colOk++;
      if (t === 'menuBoard' && def.mount === 'wall') wallOk = (rec.y || 0) > 1;
    }
  }
  hd.close(p);
});
ck(placedIn === NEW_IN.length, `all ${NEW_IN.length} new indoor pieces can be placed (${placedIn})`);
ck(paidOk === NEW_IN.length, 'each one costs money the first time');
ck(colOk === NEW_IN.length, 'the solid ones get a collider');
ck(wallOk, 'the chalkboard hangs on a wall');
// recolour every new piece through its colours without errors
const ec = e0(); for (const t of NEW_IN) for (const c of FURNITURE[t].colors) { const ob = (await import(W + '/gen/props.js')).createProp(t, { color: c }); if (!ob) out('no prop ' + t); }
ck(e0() === ec, 'every colour of every new piece builds');
for (const p of P) g.interiors.exit(p); S.step(30);
// ---- outdoors: the four new yard pieces
const NEW_OUT = ['mailbox', 'signpost', 'washline', 'parasol'];

S.step(10);
ck(P.every((p) => p.loc === 'world'), 'both players back outside');
const B = g.builder; let placedOut = 0, colsOut = 0, paidOut = 0;
NEW_OUT.forEach((t, k) => {
  const p = P[k % 2]; B.open(p); S.step(2); if (!p.build) return out('no build mode for ' + t);
  p.build.idx = ORDER.indexOf(t); B.makeGhost(p);
  let done = false;
  for (let r = 6; r < 90 && !done; r += 3) for (let a = 0; a < 16 && !done; a++) {
    const x = Math.sin(a / 16 * 6.283) * r - 20, z = Math.cos(a / 16 * 6.283) * r + 40;
    p.pos.set(x, g.world.height(x, z), z); p.yaw = a; B.control(p, {}); if (p.build.why || p.build.target) continue;
    const f0 = g.state.funds, n0 = B.data.placed.length; B.control(p, { act: true });
    if (B.data.placed.length === n0 + 1) { done = true; placedOut++; const rec = B.data.placed[n0]; if (g.state.funds < f0) paidOut++; const it = B.items.get(rec.id); if (t === 'parasol' ? it.cols.length === 0 : it.cols.length > 0) colsOut++; if (t === 'washline') out('washline cols ' + it.cols.length); }
  }
  B.close(p);
});
ck(placedOut === 4, `all 4 new yard pieces can be placed (${placedOut})`);
ck(paidOut === 4, 'each costs money');
ck(colsOut === 4, 'mailbox, signpost and washing-line posts block; the parasol does not');
// pick everything up again: full refund
const f1 = g.state.funds; const placed = [...B.items.values()].filter((it) => NEW_OUT.includes(it.rec.t)); const refund = placed.reduce((s, it) => s + it.rec.paid, 0);
for (const it of placed) B.pickUp(P[0], it);
ck(g.state.funds === f1 + refund, 'picking them up refunds what you paid');
for (const t of NEW_OUT) ck(!!PLACEABLES[t].desc, `${t} has a shop line`);
ck(e0() === err0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
