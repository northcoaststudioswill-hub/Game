// Round 61: the polish run. Kerbs, lamplight, wet ground, the ruins' floor and arch, rooms, and the footing under everybody.
import { start } from './common.mjs';
import { roadEdge, lampCount, LAMP, WET, SEE } from '../../src/render/groundmaps.js';
let ok = 0, bad = 0; const ck = (c, t) => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + t); };
const S = await start({}), g = S.g, T = g.world.terrain, H = g.world.height, P1 = S.P(0), P2 = S.P(1);
// roads
let inside = 0, n = 0, tuft = 0; const { ROAD_POINTS } = await import('../../src/world/terrain.js');
for (const pts of Object.values(ROAD_POINTS)) for (const p of pts) { n++; if (roadEdge(p[0], p[1]) < -0.8) inside++; if (T.grassAt(p[0], p[1]) > 0.01) tuft++; }
ck(inside === n, `the middle of every road is on the road (${inside}/${n})`); ck(tuft === 0, 'no grass grows through a road');
let jump = 0; for (let x = -100; x < 100; x += 0.37) for (const z of [-20, 5, 40]) if (Math.abs(roadEdge(x + 0.1, z) - roadEdge(x, z)) > 0.2) jump++; ck(jump === 0, 'the edge of a road is a smooth curve, not a staircase');
// ruins: the floor sits on the ground all round, and you stand on top of it
let gap = 0; for (let a = 0; a < 6.28; a += 0.2) for (const r of [6, 14, 19, 20.5]) gap = Math.max(gap, 36.25 - H(-132 + Math.cos(a) * r, -184 + Math.sin(a) * r)); ck(gap < 0.35, `the ruins' floor rests on the ground everywhere (worst gap ${gap.toFixed(2)} m)`);
S.place(0, -126, -184); S.place(1, -124, -184); S.step(30); ck(Math.abs(P1.pos.y - 36.25) < 0.06, `you stand on the ruins' floor, not in it (${P1.pos.y.toFixed(2)})`);
// the climb up to it by road is one you can walk
const lane = Object.values(ROAD_POINTS).flat().filter((p) => Math.hypot(p[0] + 132, p[1] + 184) < 46); let steep = 0; for (let i = 1; i < lane.length; i++) { const d = Math.hypot(lane[i][0] - lane[i - 1][0], lane[i][1] - lane[i - 1][1]); if (d < 4 && d > 0.5) steep = Math.max(steep, Math.abs(H(lane[i][0], lane[i][1]) - H(lane[i - 1][0], lane[i - 1][1])) / d); } ck(lane.length > 5 && steep < 0.75, `the road up to the ruins can be climbed (steepest ${steep.toFixed(2)})`);
// the arch: through the middle, not through the legs
S.place(0, -132, -165.5); S.place(1, -128, -160); S.step(5); S.walk({ 0: { x: -132, z: -174 } }, { maxS: 6, stop: 0.6 }); ck(P1.pos.z < -172.5, 'you can walk through the arch at the ruins'); 
S.place(0, -129.9, -167.5); S.step(5); const pushed = g.world.col.near(-129.9, -170, 0.2, 'world').length; ck(pushed > 0, 'and its legs are solid');
// lamplight
ck(lampCount() > 40, `lamps and windows light the ground (${lampCount()})`);
g.state.hour = 12; S.step(30); ck(LAMP.lampK.value < 0.01, 'no lamplight at noon'); g.state.hour = 22; S.step(60); ck(LAMP.lampK.value > 0.95, 'full lamplight at ten at night');
const red = (x, z) => LAMP.lampMap.value.image.data[(Math.floor(z + 260) * 520 + Math.floor(x + 260)) * 2]; ck(red(6, 11) > 0 && red(-200, -200) === 0, 'it falls on the plaza and not on the wild hills');
const c0 = lampCount(); g.builder.data.placed.push({ id: 9901, t: 'lamppost', x: -30, z: 60, r: 0 }); S.step(60); ck(red(-30, 60) > 0, 'a lamppost you put up lights its own patch'); g.builder.data.placed.pop(); S.step(60); ck(red(-30, 60) === 0 && lampCount() === c0, 'and takes it away again when you pack it up');
// rain
g.weather.update = () => {}; g.state.hour = 12; g.weather.now.rain = 0.9; S.step(60 * 25); const wet = WET.wetK.value; g.weather.now.rain = 0; S.step(60 * 20); const later = WET.wetK.value; S.step(60 * 90); ck(wet > 0.9 && later > 0.4 && later < wet && WET.wetK.value === 0, `the ground gets wet, stays wet a while, and dries (${wet.toFixed(2)}, ${later.toFixed(2)}, ${WET.wetK.value.toFixed(2)})`);
// footing
S.place(0, 6, 24); S.place(1, 8, 24); S.step(10); ck(g.glow.pads.count >= 2, `a soft shade under everyone in sight (${g.glow.pads.count})`);
g.interiors.enter(P1, 'inn'); g.interiors.enter(P2, 'inn'); S.step(20); ck(!g.glow.pads.visible, 'none of it drawn from indoors'); ck(!SEE.seeA.value.w, 'nothing melts away indoors');
// rooms
const R = Object.values(g.interiors.list); ck(R.every((r) => (r.surf.posts || []).length === 4), 'every room has its four corners closed');
const { patternMat } = await import('../../src/render/patterns.js'); const m = patternMat('floor', 'checker', 'cream', 16, 12, true); ck(Math.abs(m.map.repeat.x - 1 / 1.2) < 1e-6, 'floor tiles are their real size on a floor measured in metres');
console.log(`${ok} pass ${bad} fail`); process.exit(bad ? 1 : 0);
