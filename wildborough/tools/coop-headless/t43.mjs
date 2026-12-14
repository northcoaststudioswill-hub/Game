// Round 41, part two: round bases set down on slopes rest on the ground. The twin stones' plinths, the three braziers,
// the sandcastle plots on the sloping beach (whose walk-on top held people up in the air on the low side) and the
// bench you two find together.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)]; const THREE = await import('three');
const H = (x, z) => g.world.height(x, z);
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
g.state.hour = 12; for (const p of P) S.place(p.slot, 6, 20, 0); S.step(20);
const rim = (o, r, y) => { o.updateMatrixWorld(true); let up = -9, dn = 9; for (let k = 0; k < 16; k++) { const v = new THREE.Vector3(Math.sin(k * 0.39) * r, y, Math.cos(k * 0.39) * r).applyMatrix4(o.matrixWorld); const d = v.y - H(v.x, v.z); up = Math.max(up, d); dn = Math.min(dn, d); } return [up, dn]; };
// twin stones
if (!g.twins.ready) g.twins.init();
const twins = Object.values(g.twins.pairs || {}).flatMap((q) => q.stones); let tw = 0, twBad = [];
for (const s of twins) { const [up] = rim(s.o, 1.3, 0); tw++; if (up > 0.1) twBad.push(up.toFixed(2)); }
ck(tw >= 4 && twBad.length === 0, `every twin stone's plinth rests on the ground (${tw} stones${twBad.length ? ', high by ' + twBad.join(' ') : ''})`);
// braziers
const br = g.chapter2.braziers || []; const brBad = br.filter((b) => rim(b.g, 0.5, 0)[0] > 0.1);
ck(br.length === 3 && brBad.length === 0, 'the three braziers stand on their feet, not on air');
// sandcastle plots
const plots = g.scene.children.filter((c) => /^castle_plot/.test(c.name)); const pr = plots.map((o) => rim(o, 1.2, 0.03));
ck(plots.length === 3 && pr.every(([up, dn]) => up < 0.08 && dn > -0.08), `the sandcastle plots lie on the sand (${pr.map(([u, d]) => u.toFixed(2) + '/' + d.toFixed(2)).join(', ')})`);
// both players walk across a plot's low side: they stay on the sand, not on an invisible shelf
const c0 = g.pastimes.castles[0]; S.place(0, c0.x - 1.2, c0.z + 1.4, 0); S.place(1, c0.x + 1.2, c0.z + 1.4, 0); S.step(30);
const off = P.map((p) => p.pos.y - H(p.pos.x, p.pos.z));
ck(off.every((d) => Math.abs(d) < 0.08), `both of you stand on the sand at the plot's low edge (${off.map((d) => d.toFixed(2)).join(', ')} m off)`);
S.stick(0, 1, 0); S.stick(1, -1, 0); S.step(40); S.stick(0, 0, 0); S.stick(1, 0, 0); S.step(10);
const off2 = P.map((p) => p.pos.y - H(p.pos.x, p.pos.z));
ck(off2.every((d) => Math.abs(d) < 0.08), `and still after walking across it (${off2.map((d) => d.toFixed(2)).join(', ')} m off)`);
// building a castle there still works for both (the plot's prompt is where it was)
const it = g.interactions.items.get('castle0'); S.place(0, c0.x, c0.z - 1.5, 0); S.step(5);
const lab = it.label(P[0]); ck(typeof lab === 'string' && lab.length > 0, `the plot still offers its prompt ("${lab}")`);
// the bench you find together sits on its lowest leg
const tg = Object.values(g.together.benches || {});
ck(tg.every((B) => rim(B.o, 0.9, 0)[0] < 0.25), `the bench you find together rests on the ground (${tg.length} found so far)`);
ck(err() === e0, 'no errors');
out(`t43: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
