// Round 44: five hidden places out in the empty corners of the valley (sim/pois.js): the Old Windmill, the Lantern
// Tree, the Skywatch Tower, Fernwater Springs and Saltwind Camp. Each is found by walking up to it, nothing floats
// or is buried on its slope, both of you can use each one at the same time, and nobody gets wedged among the pieces.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { POIS, POI_IDS } = await import(W + '/sim/pois.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const toasts = []; const t0 = g.toast.bind(g); g.toast = (p, text, k) => { toasts.push(text); return t0(p, text, k); };
const banners = []; const b0 = g.banner.bind(g); g.banner = (p, a, b) => { banners.push(a + ' | ' + b); return b0(p, a, b); };
const H = (x, z) => g.world.height(x, z), I = (id) => g.interactions.items.get(id);
const walkOff = () => { for (const pl of P) S.stick(pl.slot, 0, 1); S.step(40); for (const pl of P) S.stick(pl.slot, 0, 0); S.step(5); };
g.state.hour = 11; S.step(10);
const A = g.pois.at;
ck(g.pois.ready && POI_IDS.every((id) => A[id]), 'all five places are built');
ck(Object.keys(g.pois.D.found).length === 0, 'none is marked found before you walk there');
const row0 = g.pois.rows(P[0])[0]; ck(/0\/5/.test(row0.label) && /Nearest one/.test(row0.sub), 'the map tab hints at the nearest one: ' + row0.sub);

// ---- ground: every piece sits on its own ground
const flat = (name, x, z, y, r, lo, hi) => { let mn = 1e9, mx = -1e9; for (let k = 0; k < 8; k++) { const h = H(x + Math.sin(k * 0.785) * r, z + Math.cos(k * 0.785) * r); mn = Math.min(mn, h); mx = Math.max(mx, h); } const ok = y - mn <= hi && mx - y <= lo; if (!ok) out(`  ${name}: base ${y.toFixed(2)} ground ${mn.toFixed(2)}..${mx.toFixed(2)}`); return ok; };
let g1 = 0; const pieces = [
  ['mill tower', A.mill.x, A.mill.z, A.mill.y, 2.6, 1.3, 0.05], ['mill post', A.mill.bx, A.mill.bz, A.mill.by, 0.2, 0.5, 0.05],
  ['lantern trunk', A.lantern.x, A.lantern.z, A.lantern.y, 0.9, 0.9, 0.05], ['lantern bench', A.lantern.bench.x, A.lantern.bench.z, A.lantern.bench.y, 0.5, 0.45, 0.12],
  ['camp fire', A.camp.x, A.camp.z, A.camp.y, 0.7, 0.25, 0.12], ['camp tent', A.camp.tent.x, A.camp.tent.z, A.camp.tent.y, 1.4, 0.75, 0.05], ['camp crate', A.camp.crate.x, A.camp.crate.z, A.camp.crate.y, 0.4, 0.4, 0.12], ['camp lamp', A.camp.lamp.x, A.camp.lamp.z, A.camp.lamp.y, 0.15, 0.4, 0.05],
  ...A.springs.rocks.map((r, i) => ['spring rock ' + i, r.x, r.z, r.y, r.r, 0.6, 0.2]),
];
for (const p of pieces) if (flat(...p)) g1++;
ck(g1 === pieces.length, `nothing floats and nothing is buried (${g1}/${pieces.length} pieces within their slope)`);
const Sp = A.springs; ck(Sp.water > Sp.hi && Sp.water - Sp.lo < 0.9 && Sp.floor - Sp.lo < 0.6, `the spring's water lies just over its highest bank (water ${Sp.water.toFixed(2)}, ground ${Sp.lo.toFixed(2)}..${Sp.hi.toFixed(2)})`);
const T = A.tower; ck(H(T.foot.x, T.foot.z) >= T.y - 0.35 && H(T.foot.x, T.foot.z) - T.y < 1.6, `the tower stairs meet the ground (foot ${H(T.foot.x, T.foot.z).toFixed(2)}, base ${T.y.toFixed(2)})`);
for (const [lx, lz] of T.legs) if (H(lx, lz) < T.y - 2.3) { fail++; out('FAIL tower leg hangs in the air'); }

// ---- finding
let found = 0;
for (const id of POI_IDS) { const n0 = banners.length; S.place(0, POIS[id].x + 9, POIS[id].z + 6, 0); S.place(1, POIS[id].x + 60, POIS[id].z + 40, 0); S.step(4); if (g.pois.D.found[id] !== undefined && banners.slice(n0).some((b) => b.includes(POIS[id].name))) found++; }
ck(found === 5, `walking up to each place finds it (${found}/5)`);
ck(P[0].rec.journal.filter((j) => /^Found the /.test(j.text)).length === 5 && P[1].rec.journal.filter((j) => /^Found the /.test(j.text)).length === 5, 'both journals note all five');
ck(toasts.some((t) => /all five hidden places/.test(t)), 'finding the last one is marked');
ck(g.pois.places().length === 5 && g.nav.places(P[0]).filter((p) => POI_IDS.some((id) => p[0].includes(POIS[id].name))).length === 5, 'found places can be pinned');
ck(/5\/5/.test(g.pois.rows(P[0])[0].label), 'the map tab counts them');

// ---- windmill
{ const M = A.mill, it = I('poi_mill'); g.state.funds = 100;
  S.place(0, M.bx + 1.2, M.bz, -Math.PI / 2); S.place(1, M.bx + 80, M.bz, 0); S.step(3);
  const near = g.interactions.nearest(P[0]); ck(near && near.it.id === 'poi_mill', 'the turning bar offers its prompt');
  const r0 = M.sails.rotation.z; S.step(30); const idle = Math.abs(M.sails.rotation.z - r0);
  for (let i = 0; i < 5; i++) { it.act(P[0]); S.step(20); }
  ck(g.state.funds === 110 && toasts.some((t) => /catch the wind at last/.test(t)), 'one of you alone can get the sails going with a few pushes');
  S.place(1, M.bx - 1.2, M.bz, Math.PI / 2); S.step(3); const n0 = toasts.length;
  it.act(P[0]); S.step(8); ck(/Push with /.test(it.label(P[1])), 'the prompt tells your partner to push with you');
  it.act(P[1]); S.step(2);
  ck(g.state.funds === 140 && toasts.slice(n0).some((t) => /sails fly round/.test(t)), 'both pushing together sends the sails flying (+30)');
  const r1 = M.sails.rotation.z; S.step(30); ck(Math.abs(M.sails.rotation.z - r1) > idle * 5, 'and the sails really spin faster');
  it.act(P[0]); S.step(4); it.act(P[1]); S.step(4); ck(g.state.funds === 140, 'the reward is once a day'); }

// ---- lantern tree
{ const L = A.lantern, it = I('poi_lantern'), sit = I('poi_lantern_sit'); g.state.hour = 20;
  S.place(0, L.x + 1.6, L.z, -Math.PI / 2); S.place(1, L.x - 1.6, L.z, Math.PI / 2); S.step(3);
  ck(it.label(P[0]) === 'Light a lantern', 'the tree offers a lantern to light');
  it.act(P[0]); S.step(5); const half = L.glows.filter((m) => m.visible).length;
  ck(half === 4 && it.label(P[0]) === null && it.label(P[1]) === 'Light the second lantern', 'one lit: half the tree glows, and the second is left for your partner');
  const tg0 = g.together ? JSON.stringify(g.state.together || {}) : ''; const n0 = toasts.length;
  it.act(P[1]); S.step(5);
  ck(L.glows.every((m) => m.visible) && toasts.slice(n0).some((t) => /light the Lantern Tree/.test(t)), 'both lit: the whole tree glows');
  ck(it.label(P[0]) === null && it.label(P[1]) === null, 'no prompt is left once it is alight');
  g.state.hour = 2; g.state.day += 1; S.step(5); ck(L.glows.every((m) => m.visible), 'it stays lit past midnight');
  g.state.hour = 7; S.step(5); ck(L.glows.every((m) => !m.visible) && it.label(P[0]) === 'Light a lantern', 'and is ready to light again next day');
  // alone in the game you may light both
  S.place(0, L.bench.x - 0.5, L.bench.z + 1, Math.PI); S.place(1, L.bench.x + 0.5, L.bench.z + 1, Math.PI); S.step(3);
  ck(g.interactions.nearest(P[0]) && g.interactions.nearest(P[0]).it.id === 'poi_lantern_sit', 'the bench prompt wins at the bench');
  sit.act(P[0]); S.step(2); ck(/beside/.test(sit.label(P[1]) || ''), 'the bench invites your partner beside you'); sit.act(P[1]); S.step(10);
  ck(P[0].emote === 'bench' && P[1].emote === 'bench' && P[0].benchAt.b !== P[1].benchAt.b && Math.abs(P[0].pos.y - L.bench.y) < 0.1, 'both of you sit under the tree, side by side');
  ck(sit.label(P[0]) === null, 'no third seat is offered'); walkOff();
  ck(!P[0].benchAt && !P[1].benchAt && Math.hypot(P[0].pos.x - L.bench.x, P[0].pos.z - L.bench.z) > 1.5, 'and both get up and walk away'); }

// ---- skywatch tower
{ g.state.hour = 11; g.state.day += 1; const n0 = toasts.length;
  const ux = (T.x - T.foot.x) / Math.hypot(T.x - T.foot.x, T.z - T.foot.z), uz = (T.z - T.foot.z) / Math.hypot(T.x - T.foot.x, T.z - T.foot.z);
  for (const pl of P) S.place(pl.slot, T.foot.x - ux * (0.5 + pl.slot * 0.9), T.foot.z - uz * (0.5 + pl.slot * 0.9), 0);
  S.step(5); const tg = [{ x: T.x + ux * 0.6 - uz * 0.7, z: T.z + uz * 0.6 + ux * 0.7 }, { x: T.x - ux * 0.4 + uz * 0.5, z: T.z - uz * 0.4 - ux * 0.5 }];
  for (let k = 0; k < 900; k++) { const l0 = S.steer(0, tg[0].x, tg[0].z, { stop: 0.4 }), l1 = S.steer(1, tg[1].x, tg[1].z, { stop: 0.4 }); S.step(1); if (l0 < 0.4 && l1 < 0.4) break; }
  for (const pl of P) S.stick(pl.slot, 0, 0); S.step(10);
  ck(P.every((pl) => Math.abs(pl.pos.y - T.top) < 0.15), `both of you climb the stairs to the top (y ${P.map((pl) => pl.pos.y.toFixed(2))}, top ${T.top.toFixed(2)})`);
  ck(toasts.slice(n0).some((t) => /top of the Skywatch Tower/.test(t)), 'being up there together is noticed');
  S.place(0, T.x, T.z + 0.7, 0); S.step(2);
  const nn = g.interactions.nearest(P[0]); ck(nn && nn.it.id === 'poi_scope', 'the telescope offers its prompt up top');
  const n1 = toasts.length; nn.it.act(P[0]); S.step(2); ck(toasts.slice(n1).some((t) => /You can see/.test(t)), 'the telescope shows the view by day');
  S.place(1, T.x + 40, T.z + 60, 0); S.step(3); const n2 = toasts.length; I('poi_bell').act(P[0]); S.step(2);
  ck(toasts.slice(n2).some((t) => /A bell rings out from the mountain.*to the north/.test(t)), 'the bell tells your partner which way you are: ' + (toasts.slice(n2).find((t) => /bell rings/.test(t)) || ''));
  P[0].teleport(T.x + 0.3, H(T.x + 0.3, T.z + 0.6), T.z + 0.6, 'world', 0); S.step(5); const un = g.interactions.nearest(P[0]);
  ck(Math.abs(P[0].pos.y - H(P[0].pos.x, P[0].pos.z)) < 0.3 && !(un && /^poi_/.test(un.it.id)), 'you can walk under the platform, and the telescope and bell are out of reach from there');
  // the rail holds: run at it from the middle in 8 directions and never leave the deck except by the stairs
  let fell = 0; for (let d = 0; d < 8; d++) { if (d === 0) continue; S.place(0, T.x + 0.2, T.z + 0.2, 0); S.step(2); const ex = T.x + Math.sin(d * Math.PI / 4 + T.rot + Math.PI) * 6, ez = T.z + Math.cos(d * Math.PI / 4 + T.rot + Math.PI) * 6; for (let k = 0; k < 70; k++) { S.steer(0, ex, ez); S.step(1); } S.stick(0, 0, 0); S.step(3); if (P[0].pos.y < T.top - 0.5) { fell++; out('  fell off going dir ' + d); } }
  ck(fell === 0, 'the rail keeps you on the deck'); }

// ---- springs
{ const it = I('poi_springs'); g.state.day += 1; P[0].rec.health = 1; P[1].rec.health = 1;
  { const ga = 0.5 + Math.PI / 2; S.place(0, Sp.x + Math.sin(ga) * 5.5, Sp.z + Math.cos(ga) * 5.5, 0); S.step(3); for (let k = 0; k < 400; k++) { if (S.steer(0, Sp.x, Sp.z, { stop: 1 }) < 1) break; S.step(1); } S.stick(0, 0, 0); S.step(8); }
  ck(Math.hypot(P[0].pos.x - Sp.x, P[0].pos.z - Sp.z) < 2.6 && Math.abs(P[0].pos.y - Sp.floor) < 0.12, `you can wade in from the bank (y ${P[0].pos.y.toFixed(2)}, pool floor ${Sp.floor.toFixed(2)})`);
  S.place(1, Sp.x - 1, Sp.z + 1, 0); S.step(3); const n0 = toasts.length;
  ck(/Soak in the warm spring/.test(it.label(P[0])), 'the spring offers a soak'); it.act(P[0]); S.step(3); ck(/beside/.test(it.label(P[1])), 'and a place beside your partner'); it.act(P[1]); S.step(10);
  ck(P[0].emote === 'bench' && P[1].emote === 'bench' && P[0].benchAt.b !== P[1].benchAt.b && P[0].pos.y < Sp.water - 0.4, 'both of you soak, in two different spots');
  ck(toasts.slice(n0).some((t) => /soak in Fernwater Springs/.test(t)) && P[0].rec.health === P[0].rec.maxHealth && P[1].rec.health === P[1].rec.maxHealth, 'soaking together restores both your hearts');
  walkOff(); S.step(20);
  ck(P.every((pl) => !pl.benchAt && pl.pos.y >= Math.min(Sp.floor, H(pl.pos.x, pl.pos.z)) - 0.1), `you climb out again without sinking (y ${P.map((pl) => pl.pos.y.toFixed(2))})`);
  P[0].rec.health = 1; S.place(0, Sp.x + 0.5, Sp.z, 0); S.place(1, Sp.x + 50, Sp.z, 0); S.step(3); it.act(P[0]); S.step(60 * 7); ck(P[0].rec.health >= 2, 'a soak on your own slowly restores hearts too'); walkOff(); }

// ---- camp
{ const C = A.camp; g.state.day += 1; g.state.hour = 21; const s0 = I('poi_camp_sit0'), s1 = I('poi_camp_sit1');
  S.place(0, C.seats[0].x - 0.9, C.z, Math.PI / 2); S.place(1, C.seats[1].x + 0.9, C.z, -Math.PI / 2); S.step(3);
  const n = g.interactions.nearest(P[0]); ck(n && n.it.id === 'poi_camp_sit0', 'the log seat offers its prompt');
  const n0 = toasts.length; s0.act(P[0]); S.step(3); ck(s0.label(P[1]) === null && /beside/.test(s1.label(P[1])), 'a taken log is not offered twice'); s1.act(P[1]); S.step(10);
  ck(P[0].emote === 'bench' && P[1].emote === 'bench' && P[0].benchAt.b !== P[1].benchAt.b, 'both of you sit by the fire, one on each log');
  ck(Math.abs(Math.sin(P[0].yaw) - 1) < 0.01 && Math.abs(Math.sin(P[1].yaw) + 1) < 0.01, 'facing the fire and each other');
  ck(toasts.slice(n0).some((t) => /trade stories across the fire/.test(t)), 'an evening by the fire together is noticed');
  P[0].rec.health = 1; I('poi_camp_fire').act(P[0]); S.step(3); ck(P[0].rec.health === P[0].rec.maxHealth, 'roasting a snack at the fire restores hearts');
  walkOff(); ck(P.every((pl) => !pl.benchAt && Math.hypot(pl.pos.x - C.x, pl.pos.z - C.z) > 1.5), 'and both get up from the logs'); }

// ---- nobody gets wedged, and no prompt hides another
let trapped = 0; const spots = [];
for (const id of POI_IDS) for (let k = 0; k < 8; k++) for (const r of [2.2, 3.4, 4.8]) spots.push([id, POIS[id].x + Math.sin(k * 0.785) * r, POIS[id].z + Math.cos(k * 0.785) * r]);
S.place(1, 0, 0, 0);
for (const [id, x, z] of spots) { let best = 0;
  for (let k = 0; k < 8 && best < 2; k++) { S.place(0, x, z, 0); S.step(3); const x0 = P[0].pos.x, z0 = P[0].pos.z; S.stick(0, Math.sin(k * Math.PI / 4), -Math.cos(k * Math.PI / 4)); S.step(40); S.stick(0, 0, 0); S.step(2); best = Math.max(best, Math.hypot(P[0].pos.x - x0, P[0].pos.z - z0)); }
  if (best < 2) { trapped++; out(`trapped at ${id} ${x.toFixed(1)},${z.toFixed(1)}`); } }
ck(trapped === 0, `nobody gets wedged among the new pieces (${spots.length} spots, 8 ways each)`);
let hidden = 0; const mine = [...g.interactions.items.values()].filter((it) => /^poi_/.test(it.id));
for (const a of mine) for (const b of g.interactions.items.values()) { if (a === b || !b.pos || typeof b.pos === 'function' || (b.loc && b.loc !== 'world')) continue; const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d < 0.6 && Math.abs((a.pos.y || 0) - (b.pos.y || 0)) < 3) { hidden++; out(`  ${a.id} sits on ${b.id}`); } }
ck(mine.length === 9 && hidden === 0, `the nine new prompts do not sit on top of any other (${mine.length})`);
ck(err() === e0, 'no errors' + (err() !== e0 ? ': ' + JSON.stringify([...g.playtest.errors, ...S.errors]).slice(0, 600) : ''));
out(`${pass} pass ${fail} fail`); process.exit(0);
