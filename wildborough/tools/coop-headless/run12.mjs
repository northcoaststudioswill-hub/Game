import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
const section = (n) => { flush(); out('\n=== ' + n); };
g.state.hour = 10; g.state.funds = 2000; S.step(5);
const gap = () => Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z).toFixed(1);
const parts = (process.env.PARTS || 'drive,fish').split(',');
if (parts.includes('drive')) {
  section('driving together');
  const v = g.vehicles.list.filter((o) => !o.traffic && o.seats && o.seats.length >= 2 && o.type !== 'scooter').sort((a, b) => (b.owned - a.owned))[0];
  v.owned = true; v.auto = null; v.x = 40; v.z = -80; v.y = g.world.height(40, -80); v.yaw = 0; g.vehicles.place(v); out(`vehicle ${v.spec.name} type ${v.type} seats ${v.seats.length} at ${v.x.toFixed(0)},${v.z.toFixed(0)}`);
  S.place(0, v.x + 2.5, v.z, -Math.PI / 2); S.place(1, v.x - 2.5, v.z, Math.PI / 2); S.step(5);
  out('labels ' + S.label(0) + ' / ' + S.label(1)); S.press(0, 'x'); S.step(20); out('P2 label now ' + S.label(1)); S.press(1, 'x'); S.step(20);
  out(`P1 ${P1.mode} P2 ${P2.mode} views ${S.views()}`);
  const x0 = v.x, z0 = v.z; S.set(0, 'rt', 1); S.step(60 * 6); S.set(0, 'rt', 0); S.step(60);
  out(`drove ${Math.hypot(v.x - x0, v.z - z0).toFixed(0)} m; P2 at ${P2.pos.x.toFixed(0)},${P2.pos.z.toFixed(0)} car ${v.x.toFixed(0)},${v.z.toFixed(0)} views ${S.views()}`);
  S.press(1, 'menu'); S.step(30); S.set(0, 'rt', 1); S.step(120); S.set(0, 'rt', 0); out('P2 menu while riding: ' + P2.menuOpen + ' P2 mode ' + P2.mode); S.press(1, 'b'); S.step(20); S.press(1, 'b'); S.step(20);
  S.press(1, 'x'); S.step(30); out(`P2 hops out mid-ride: P2 ${P2.mode} at gap ${gap()}`); S.set(0, 'rt', 1); S.step(60 * 5); S.set(0, 'rt', 0); S.step(30);
  out('after driving off: gap ' + gap() + ' views ' + S.views());
  S.press(0, 'x'); S.step(30); out('P1 out: ' + P1.mode);
}
if (parts.includes('fish')) {
  section('fishing side by side');
  P1.rec.equipment.includes('rod') || P1.rec.equipment.push('rod'); P2.rec.equipment.includes('rod') || P2.rec.equipment.push('rod');
  let spot = null;
  for (let r = 0; r < 120 && !spot; r += 2) for (let a = 0; a < 24 && !spot; a++) { const x = 60 + Math.sin(a / 24 * 6.283) * r, z = 110 + Math.cos(a / 24 * 6.283) * r; S.place(0, x, z, a / 24 * 6.283 + Math.PI); S.step(1); if (g.tools.waterAhead(P1) && P1.pos.y > 0.3) spot = { x, z, yaw: P1.yaw }; }
  out('spot ' + JSON.stringify(spot)); S.place(0, spot.x, spot.z, spot.yaw); for (const d of [1.4, -1.4, 2.2, -2.2, 3, -3]) { const sx = Math.cos(spot.yaw) * d, sz = -Math.sin(spot.yaw) * d; S.place(1, spot.x + sx, spot.z + sz, spot.yaw); S.step(1); if (g.tools.waterAhead(P2)) break; } S.step(5);
  out('water ahead P2 ' + !!g.tools.waterAhead(P2));
  g.tools.rod(P1); S.step(20); g.tools.rod(P2); S.step(10); out('fishing ' + !!P1.fishing + ' ' + !!P2.fishing + ' buddy ' + !!g.anglers.buddy(P1));
  for (let i = 0; i < 60 * 40; i++) { for (const p of [P1, P2]) if (p.fishing && p.fishing.phase === 'bite') g.tools.rod(p); else if (!p.fishing && i % 300 === 0) g.tools.rod(p); S.step(1); }
}
flush(); out('\ngame errors ' + JSON.stringify(g.playtest.errors.slice(0, 4)) + '\nframe errors ' + JSON.stringify(S.errors.slice(0, 4)));
