// Valley races. Talk to the chequered flag by the garage: pick a road, scooters or cars, and line up against residents who each
// drive the way they live. Out along the road, round the barrel, and back to the line past whoever came to watch.
//  · You race your own machine if you own one, or borrow one. Both of you can enter, each in your own view.
//  · Rings mark the way and can't be skipped. Tuck in behind someone for a slipstream; time the start for a flyer.
//  · Most residents are easygoing. Dash in a car and Pim on a scooter are not.
import * as THREE from 'three';
import { ROADS, ROAD_WIDTH } from '../world/layout.js';
import { VEHICLE_TYPES } from '../gen/vehicle.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { createProp } from '../gen/props.js';
import { clamp, wrapAngle, fmtMoney } from '../core/util.js';
import { firstName } from '../core/names.js';
import { Crowd, free, keen, borrow, show, giveBack } from './crowd.js';

const hyp = Math.hypot, PI = Math.PI, pick = (a) => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a);
const STEP = 2, LANE = 1.6, TURN = 4.4, OPEN = [8, 21.5], nth = (n) => ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][n];
const cut = (pts, f) => pts.filter(f), rev = (a) => a.slice().reverse();
const WEST = () => [...rev(cut(ROADS.main, (q) => q[0] >= 60)), ...rev(cut(ROADS.main, (q) => q[0] > -14 && q[0] < 60))]; // along the main street, from up the east road
export const COURSES = {
  pine: { name: 'Pinewood Dash', icon: '🌲', say: 'Up into the woods and back. Short and quick.', pay: 60, lead: 34, pts: () => [...cut(ROADS.main, (q) => q[0] > 20 && q[0] < 60), ...ROADS.forest] },
  coast: { name: 'Coast Run', icon: '🗼', say: 'Through town, along the harbour, round the lighthouse barrel, and home.', pay: 90, lead: 40, pts: () => [...WEST(), ...ROADS.harbor, ...ROADS.lighthouse.slice(1)] },
  long: { name: 'The Long Coast', icon: '🌊', say: 'The whole beach road and back. Bring a sandwich.', pay: 130, lead: 40, pts: () => [...WEST(), ...cut(ROADS.harbor, (q) => q[1] < 86), ...ROADS.coast] },
};
// how each of them drives: pace and corner (1 = as fast as it goes), wob (how much they wander), slip (lapses a minute), start, ace
export const RIVALS = {
  dash: { pace: 1, corner: 1.02, wob: 0.1, slip: 0.4, start: 0.9, ace: true, on: ['car', 'scooter'], say: ['Try to keep up!', 'Blink and you\'ll miss me.'], win: 'Told you. Best of three?', lose: 'You BEAT me? Again. Right now.' },
  pim: { pace: 1, corner: 1.06, wob: 0.15, slip: 0.5, start: 1, ace: true, on: ['scooter'], say: ['Express delivery!', 'Neither rain nor you!'], win: 'Signed, sealed, delivered!', lose: 'You should do my round!' },
  oona: { pace: 0.93, corner: 0.86, wob: 0.1, slip: 0.6, start: 0.6, on: ['car', 'scooter'], say: ['I tuned this myself.', 'Listen to that engine.'], win: 'It\'s all in the carburettor.', lose: 'Fine. I\'ll look at your engine.' },
  fennel: { pace: 0.89, corner: 0.95, wob: 0.2, slip: 0.8, start: 0.7, on: ['car'], say: ['Shall we make it interesting?', 'I know a shortcut. I don\'t.'], win: 'A sound investment.', lose: 'I had you down at four to one.' },
  rosalind: { pace: 0.87, corner: 0.93, wob: 0.1, slip: 0.7, start: 0.5, on: ['car'], say: ['Purely for research.', 'Fascinating. We\'re airborne.'], win: 'As I calculated.', lose: 'My notes will be thorough.' },
  teddy: { pace: 0.85, corner: 0.84, wob: 0.35, slip: 1.6, start: 1, on: ['car'], say: ['I left something in the oven!', 'Wheeee!'], win: 'Pies! Pies for everyone!', lose: 'Worth it. Who\'s hungry?' },
  juno: { pace: 0.86, corner: 0.95, wob: 0.3, slip: 2, start: 0.4, on: ['car', 'scooter'], say: ['Look at the foxgloves!', 'Mind the verge!'], win: 'Did I win? I was looking at a hedge.', lose: 'Lovely drive, though.' },
  marlo: { pace: 0.82, corner: 0.9, wob: 0.1, slip: 1, start: 0.3, on: ['car'], say: ['After you. No, after you.', 'I do love a sea breeze.'], win: 'Oh! Goodness. Sorry, everyone.', lose: 'Drinks at the inn?' },
  hollis: { pace: 0.8, corner: 0.8, wob: 0.25, slip: 2.4, start: 0.4, on: ['car'], say: ['Wave to the voters!', 'Is there a speed limit? I set it.'], win: 'A victory for the whole town!', lose: 'I let you win. It polls well.' },
  sable: { pace: 0.9, corner: 0.96, wob: 0.08, slip: 0.5, start: 0.5, on: ['scooter'], say: ['Quietly does it.', 'Mind the wildlife.'], win: 'The trick is to look ahead.', lose: 'Well ridden.' },
  agnes: { pace: 0.91, corner: 1, wob: 0.1, slip: 0.9, start: 0.8, on: ['scooter'], say: ['I MAPPED this road!', 'Coming through, dear!'], win: 'Sixty years of practice.', lose: 'My knees were off today.' },
  ilse: { pace: 0.82, corner: 0.88, wob: 0.3, slip: 1.8, start: 0.4, on: ['scooter'], say: ['There\'s a poem in this.', 'Oh no. Oh no. Oh yes.'], win: 'I shall write about this.', lose: 'The road was the poem.' },
};
const PAINT = { dash: 'terracotta', pim: 'coral', oona: 'mustard', fennel: 'moss', rosalind: 'lilac', teddy: 'teal', juno: 'cream', marlo: 'midnight', hollis: 'plum', sable: 'moss', agnes: 'sky', ilse: 'midnight' };

/** The way round: smoothed road centre, then the line people take: right-hand side out, round the barrel, right-hand side home. */
export function layCourse(id, W) {
  const C = COURSES[id]; let P = C.pts().filter((q, i, a) => !i || hyp(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 1.5);
  for (let k = 0; k < 3; k++) { const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(P[P.length - 1]); P = o; }
  const even = (a) => { const o = [a[0]]; let need = STEP; for (let i = 1; i < a.length; i++) { let p = a[i - 1]; const q = a[i]; let d = hyp(q[0] - p[0], q[1] - p[1]); while (d >= need) { const t = need / d; p = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; o.push(p); d -= need; need = STEP; } need -= d; } return o; };
  P = even(P); const dir = (a, i) => { const p = a[Math.max(0, i - 1)], q = a[Math.min(a.length - 1, i + 1)], l = hyp(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const E = P.length - 1 - Math.ceil(TURN / STEP) - 1, S = Math.round(C.lead / STEP), at = (i, sgn) => { const [fx, fz] = dir(P, i), k = clamp(1 - (E - i) * STEP / 16, 0, 1), o = (LANE + (TURN - LANE) * k * k * (3 - 2 * k)) * sgn; return [P[i][0] - fz * o, P[i][1] + fx * o]; };
  const line = []; for (let i = 0; i <= E; i++) line.push(at(i, 1));
  const [fx, fz] = dir(P, E), T = P[E]; for (let a = 0.25; a < PI - 0.2; a += 0.3) line.push([T[0] - fz * TURN * Math.cos(a) + fx * TURN * Math.sin(a), T[1] + fx * TURN * Math.cos(a) + fz * TURN * Math.sin(a)]);
  for (let i = E; i >= 0; i--) line.push(at(i, -1));
  // where the start and finish fall on the evened line
  let L = even(line);
  if (W) for (let k = 0; k < 6; k++) { // lean the line away from lamp posts and corners of things
    for (const q of L) { const p = { x: q[0], z: q[1] }; if (W.col.resolve(p, 1.5, W.height(p.x, p.z), 1.6, 'world')) { q[0] = p.x; q[1] = p.z; } }
    if (k < 5) L = L.map((q, i, a) => !i || i === a.length - 1 ? q : [(a[i - 1][0] + q[0] * 2 + a[i + 1][0]) / 4, (a[i - 1][1] + q[1] * 2 + a[i + 1][1]) / 4]);
  }
  const near = (x, z, lo, hi) => { let b = lo, bd = 1e9; for (let i = lo; i < hi; i++) { const d = hyp(L[i][0] - x, L[i][1] - z); if (d < bd) { bd = d; b = i; } } return b; }, mid = L.length >> 1;
  const i0 = near(...at(S, 1), 0, mid), iF = near(...at(S, -1), mid, L.length), curv = L.map((_, i) => { const a = dir(L, Math.max(1, i - 2)), b = dir(L, Math.min(L.length - 2, i + 2)); return Math.abs(wrapAngle(Math.atan2(b[0], b[1]) - Math.atan2(a[0], a[1]))) / (4 * STEP); });
  const gates = []; const n = Math.round((iF - i0) * STEP / 34); for (let k = 1; k <= n; k++) gates.push(Math.round(i0 + (iF - i0) * k / n));
  return { id, L, i0, iF, curv, gates, dir: (i) => dir(L, i), barrel: T, line: P[S], face: dir(P, S), len: (iF - i0) * STEP };
}

export class Racing {
  constructor(game) {
    this.game = game; this.race = null; this.left = []; this.lay = {}; this.pick = {};
    const y = game.world.height(56, 12);
    game.interactions.add({ id: 'races', pos: { x: 56, y, z: 12 }, r: 3, prio: 0.4, label: (p) => (p.mode !== 'foot' ? null : this.race ? '🏁 A race is on' : this.open() ? '🏁 Enter a race' : '🏁 Races run from 8 till late evening'), act: (p) => { if (!this.race && this.open()) this.menu(p); } });
  }
  get D() { const st = this.game.state; return st.racing || (st.racing = { best: {}, place: {}, beat: {}, paid: {}, wins: 0, runs: 0 }); }
  open() { const h = this.game.state.hour; return h >= OPEN[0] && h < OPEN[1]; }
  course(id) { return this.lay[id] || (this.lay[id] = layCourse(id, this.game.world)); }
  /** Your partner, if they're close by and not in the middle of something. */
  mate(p) { const g = this.game, q = g.partnerOf && g.partnerOf(p); return q && q.loc === 'world' && (q.mode === 'foot' || q.mode === 'vehicle' && !q.vehicle.veh.isMount) && !q.dialog && !q.menuOpen && !q.court && !q.fishing && !q.carry && !q.benchAt && !q.photo && !q.emote && hyp(q.pos.x - 56, q.pos.z - 12) < 45 ? q : null; }
  own(p, cls, taken = []) {
    const V = this.game.vehicles.list.filter((v) => v.owned && !v.auto && !v.company && !v.isMount && v.type === cls && !taken.includes(v) && !v.occ.some((o) => o && o !== p)); return V.sort((a, b) => hyp(a.x - 56, a.z - 12) - hyp(b.x - 56, b.z - 12))[0] || null; }
  menu(p) {
    const g = this.game, q = this.mate(p), st = this.pick[p.slot] || (this.pick[p.slot] = { cls: this.own(p, 'car') ? 'car' : 'scooter', both: true }), D = this.D, both = !!q && st.both, again = () => { g.dialogue.close(p); this.menu(p); };
    const options = Object.entries(COURSES).map(([id, c]) => { const k = id + '_' + st.cls, b = D.best[k], pl = D.place[k]; return { label: `${c.icon} ${c.name}${pl ? ` · ${['', '🥇', '🥈', '🥉', '4th', '5th', '6th'][pl]}` : ''}`, hint: `${c.say}${b ? ` Best ${b.toFixed(1)} s.` : ''} Win for ${fmtMoney(this.prize(id, 1))}.`, fn: () => { g.dialogue.close(p); this.start(id, st.cls, both ? [p, this.mate(p)].filter(Boolean) : [p]); } }; });
    options.push({ label: st.cls === 'car' ? '🚗 Racing cars' : '🛵 Racing scooters', hint: `${this.own(p, st.cls) ? `You'll take your own ${VEHICLE_TYPES[st.cls].name}.` : `Dash will lend you a ${VEHICLE_TYPES[st.cls].name}.`} Choose to switch.`, fn: () => { st.cls = st.cls === 'car' ? 'scooter' : 'car'; again(); } });
    if (q) options.push({ label: st.both ? `👥 Both of you race` : `👤 Just ${p.name}`, hint: 'Choose to switch.', fn: () => { st.both = !st.both; again(); } });
    options.push({ label: 'Not now', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Valley races', sub: `${D.runs} run · ${D.wins} won`, sel: 0, options, text: 'Out along the road, round the barrel and home. Go through every ring. Tuck in behind someone for a slipstream, and press the pedal just before GO for a flying start.' };
  }
  prize(id, place) { const base = COURSES[id].pay * [0, 1, 0.6, 0.35][place] || 0, k = this.D.paid[id] === this.game.state.day ? 0.3 : 1; return Math.round(base * k / 5) * 5; }

  // ------------------------------------------------------------------ the start
  start(id, cls, players) {
    const g = this.game, V = g.vehicles, C = this.course(id); if (this.race) return false; this.sweep(true);
    for (const p of players) { if (g.emotes) g.emotes.stop(p); if (p.mode === 'vehicle') V.exit(p); }
    const R = this.race = { id, cls, C, t: -4.4, state: 'grid', racers: [], out: 0, meshes: [], beep: 4 }, taken = [];
    // who turns up: always one of the quick ones if they're about, and whoever else fancies it
    const pool = Object.keys(RIVALS).filter((k) => RIVALS[k].on.includes(cls) && g.npcs.byId[k] && free(g, g.npcs.byId[k])).sort(() => Math.random() - 0.5), ace = pool.find((k) => RIVALS[k].ace), al = g.invites && g.state.invites && g.state.invites.along, dare = al && al.kind === 'race' && al.day === g.state.day && RIVALS[al.npc].on.includes(cls) && keen(g, g.npcs.byId[al.npc]) ? al.npc : null, who = [...new Set([ace, dare, ...pool.filter((k) => !RIVALS[k].ace)])].filter(Boolean).slice(0, 5 - players.length);
    // the grid: the quick ones at the back
    const order = [...rev(who), ...players]; order.splice(1, 0, ...order.splice(order.length - players.length, players.length)); // you start on the second row
    order.forEach((o, k) => {
      const i = C.i0 - 2 - k * 3, [fx, fz] = C.dir(i), off = k % 2 ? -1 : 1, x = C.L[i][0] - fz * off, z = C.L[i][1] + fx * off, yaw = Math.atan2(fx, fz), human = typeof o !== 'string';
      let v = human ? this.own(o, cls, taken) : null, loan = false; if (!v) { v = V.spawn({ type: cls, x, z, rot: yaw, paint: human ? (o.slot ? 'mustard' : 'sky') : PAINT[o], traffic: true }); v.traffic = true; loan = true; } else taken.push(v);
      const r = { v, loan, i, gate: 0, s: 0, place: k + 1, time: 0, done: false, out: false, off, grid: { x, z, yaw }, draft: 0, k };
      if (human) { r.p = o; r.name = o.name; r.gasT = null; V.enter(v, o, 0); o.racing = true; }
      else { const n = borrow(g, g.npcs.byId[o]); Object.assign(r, { n, name: firstName(n.def), T: RIVALS[o], id: o, lane: off * 0.7, ph: rnd(0, 9), slipT: rnd(4, 14), slip: 0, stuck: 0, back: 0, sayT: rnd(6, 25), launch: Math.random() < RIVALS[o].start }); v.auto = { drive: (veh, dt) => this.drive(r, dt) }; }
      this.put(v, x, z, yaw); v.hold = true; v.raceK = 1; v.col.enabled = false; R.racers.push(r); // (they slide off each other: see bump)
    });
    this.build(R); this.traffic(true); this.clear(R);
    const near = (n) => { let b = null, bd = 1e9; for (const r of R.racers) { const d = hyp(r.v.x - n.pos.x, r.v.z - n.pos.z); if (d < bd) { bd = d; b = r; } } return b && { x: b.v.x, z: b.v.z, hot: R.state === 'go' && bd < 17 }; };
    R.crowd = new Crowd(g, this.stands(C), near, 9);
    g.audio.sfx('chime'); for (const p of players) g.banner(p, `${COURSES[id].icon} ${COURSES[id].name}`, `Against ${who.map((k) => firstName(g.npcs.byId[k].def)).join(', ')}${players.length > 1 ? `, and ${players.find((q) => q !== p).name}` : ''}. Press the pedal just before GO.`);
    return true;
  }
  put(v, x, z, yaw) { v.x = x; v.z = z; v.yaw = yaw; v.y = this.game.world.height(x, z); v.speed = 0; v.side = 0; v.vy = 0; v.steer = 0; v.airborne = false; this.game.vehicles.place(v); }
  /** Places to watch from: either side of the line, and the outside of the sharpest corners. */
  stands(C) {
    const out = [], side = (i, o) => { const [fx, fz] = C.dir(i); return { x: C.L[i][0] - fz * o, z: C.L[i][1] + fx * o }; }, R = ROAD_WIDTH / 2 - LANE + 2.2;
    for (const k of [2, 4]) out.push(side(C.i0 + k, R + 0.3), side(C.iF - k, R + 0.3)); out.push(side(C.i0 + 6, R + 0.6));
    const bends = []; for (let i = C.i0 + 14; i < C.iF - 14; i++) if (C.curv[i] > 0.05 && Math.abs(i - (C.i0 + C.iF) / 2) > 10 && !bends.some((b) => hyp(C.L[b][0] - C.L[i][0], C.L[b][1] - C.L[i][1]) < 30)) bends.push(i);
    bends.sort((a, b) => C.curv[b] - C.curv[a]); for (const b of bends.slice(0, 2)) out.push(side(b, R + 0.6), side(b + 1, R + 1.5));
    return out.filter((s) => !this.game.world.terrain.isRoad(s.x, s.z));
  }
  build(R) {
    const g = this.game, H = g.world.height, C = R.C, [lx, lz] = C.line, [fx, fz] = C.face, add = (o) => { R.meshes.push(o); return o; }, HW = ROAD_WIDTH / 2 + 0.7;
    // the line, chequered, and an arch over it
    const G = add(group(g.scene, { p: [lx, 0, lz], r: [0, Math.atan2(fx, fz), 0], name: 'race_line' }));
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) { const x = -3.25 + i * 0.5, z = -0.25 + j * 0.5, wx = lx + x * fz + z * fx, wz = lz - x * fx + z * fz; part(G, roundedBox(0.5, 0.02, 0.5, 0.005, 1), M('porcelain', (i + j) % 2 ? 'ink' : 'white'), { p: [x, H(wx, wz) + 0.045, z], cast: false }); }
    const base = [-1, 1].map((s) => H(lx + s * HW * fz, lz - s * HW * fx)), top = Math.max(...base) + 4.6;
    [-1, 1].forEach((s, k) => { part(G, cyl(0.11, 0.15, top - base[k], 14), M('enamel', 'cream'), { p: [s * HW, (top + base[k]) / 2, 0] }); part(G, cyl(0.3, 0.34, 0.22, 16), M('brass'), { p: [s * HW, base[k] + 0.1, 0] }); part(G, sphere(0.2, 14, 10), M('brass'), { p: [s * HW, top + 0.12, 0] }); });
    part(G, roundedBox(HW * 2, 0.78, 0.1, 0.05), M('enamel', 'terracotta'), { p: [0, top - 0.5, 0] }); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) part(G, roundedBox(0.24, 0.24, 0.02, 0.005, 1), M('porcelain', (i + j) % 2 ? 'ink' : 'white'), { p: [-1.8 + i * 0.24, top - 0.62 + j * 0.24, s * 0.055], cast: false });
    // the barrel you go round
    const [bx, bz] = C.barrel, B = add(createProp('barrel', { color: 'terracotta' })); B.position.set(bx, H(bx, bz), bz); g.scene.add(B); const fl = createProp('raceFlag', {}); fl.position.set(0, 0.6, 0); B.add(fl);
    R.col = g.world.col.add({ type: 'circle', x: bx, z: bz, r: 0.45, y0: H(bx, bz) - 1, y1: H(bx, bz) + 1.6 });
    R.rings = C.gates.map((i, k) => { const [x, z] = C.L[i], d = C.dir(i), m = add(group(g.scene, { p: [x, H(x, z) + 1.9, z], r: [0, Math.atan2(d[0], d[1]), 0] })), last = k === C.gates.length - 1; part(m, torus(2.5, 0.13, 8, 36), glowM(last ? 'mustard' : 'glow', 'race'), { cast: false }); m.visible = false; return m; });
  }
  /** Anything left standing in the road is wheeled onto the verge first. */
  clear(R) {
    const W = this.game.world, C = R.C, mine = new Set(R.racers.map((r) => r.v)); let n = 0;
    for (const v of this.game.vehicles.list) {
      if (mine.has(v) || v.off || v.occ.some(Boolean)) continue; let b = -1, bd = 1e9; C.L.forEach(([x, z], i) => { const d = hyp(x - v.x, z - v.z); if (d < bd) { bd = d; b = i; } }); if (bd > v.spec.hl + 1.6) continue;
      const [dx, dz] = C.dir(b), yaw = Math.atan2(dx, dz); let best = null; for (const o of [4.6, 5.6, 7, 9, -7.8, -9]) for (const k of [0, 3, -3, 6]) { if (best) break; const i = clamp(b + k, 0, C.L.length - 1), x = C.L[i][0] - dz * o, z = C.L[i][1] + dx * o, y = W.height(x, z); if (y > 0.4 && !W.col.resolve({ x, z }, v.spec.hl, y, 1.6, 'world', v.col) && Math.min(...C.L.map((q) => hyp(q[0] - x, q[1] - z))) > v.spec.hw + 2.4) best = [x, z]; }
      if (best) { this.put(v, best[0], best[1], yaw); n++; }
    }
    return n;
  }
  /** The road's closed: the coupe and the post van wait somewhere else till it's over. */
  traffic(off) {
    const g = this.game; for (const t of g.traffic.list) { const v = t.v; if (!!v.off === off) continue; v.off = off; v.root.visible = !off; v.col.enabled = !off; if (off) { t.ch.root.visible = false; v.speed = 0; continue; }
      const far = t.path.map((q, i) => [i, Math.min(...g.players.filter(Boolean).map((p) => hyp(p.pos.x - q.x, p.pos.z - q.z)))]).sort((a, b) => b[1] - a[1])[0][0], i = clamp(far, 1, t.path.length - 2), a = t.path[i], b = t.path[i + 1]; t.i = i + 1; t.dir = 1; t.uturn = null; this.put(v, a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)); }
  }
  // ------------------------------------------------------------------ how residents drive
  drive(r, dt) {
    const R = this.race, v = r.v, C = r.C || (r.C = R.C), T = r.T, L = C.L; if (r.parked) return { gas: 0, brake: 0, steerIn: 0 };
    r.ph += dt; const sp = Math.abs(v.speed), stopAt = Math.min(L.length - 3, C.iF + 6 + (r.slot || 0) * 4);
    // lapses: a butterfly, a wave, a pie. They run a bit wide and lift off
    if (!r.done) { r.slipT -= dt; if (r.slipT <= 0) { r.slipT = 60 / T.slip * rnd(0.6, 1.4); r.slip = rnd(0.7, 1.3); } } r.slip = Math.max(0, r.slip - dt);
    // someone slower in front: pick the emptier side
    let want = (r.k % 2 ? -0.6 : 0.6) * (T.ace ? 0.4 : 1), hold = 1, clear = true; const [dx, dz] = C.dir(Math.min(r.i, L.length - 2));
    if (R) for (const o of R.racers) if (o !== r && !o.out && Math.cos(o.v.yaw - v.yaw) < 0 && hyp(o.v.x - v.x, o.v.z - v.z) < 45) clear = false; // someone's coming the other way: stay on our side
    if (R) for (const o of R.racers) { if (o === r || o.out) continue; const ax = o.v.x - v.x, az = o.v.z - v.z, f = ax * dx + az * dz, s = -ax * dz + az * dx; if (f > 0 && f < 14 && Math.abs(s) < 2 * v.spec.hw + 0.4 && o.v.speed < v.speed + 1.5) { want = s > 0.25 || (clear && s > -0.9) ? (clear ? s - 2 * v.spec.hw - 0.5 + r.lane : -1.25) : 1.2; if (f < 2 * v.spec.hl + 1 && Math.abs(s) < 1.5 * v.spec.hw) hold = 0.8; } }
    r.lane += clamp(want - r.lane, -2.6 * dt, 2.6 * dt); r.lane = clamp(r.lane, clear ? -2.7 : -1.3, 1.3); const off = clamp(r.lane + Math.sin(r.ph * 0.9) * T.wob + (r.slip > 0 ? 0.7 : 0), clear ? -2.8 : -1.3, 1.4), j = Math.min(L.length - 1, r.i + 2 + Math.round((3 + sp * 0.36) / STEP)), [jx, jz] = C.dir(j);
    const tx = L[j][0] - jz * off, tz = L[j][1] + jx * off, ang = wrapAngle(Math.atan2(tx - v.x, tz - v.z) - v.yaw);
    // as fast as the next bends allow (the easygoing ones would sooner have company than a trophy)
    let lim = v.spec.maxSpeed * T.pace * (v.raceK || 1); for (let k = 0; k < 16; k++) { const q = r.i + k; if (q >= L.length) break; const c = C.curv[q]; if (c > 0.012) lim = Math.min(lim, Math.sqrt((15 * T.corner * T.corner) / c + 2 * 9 * k * STEP)); }
    if (R && !r.done) { const lead = Math.max(...R.racers.filter((o) => o.p && !o.out).map((o) => o.s), -99), gap = r.s - lead; if (lead > -99) { if (T.ace) lim *= 1 - clamp((gap - 8) / 70, 0, 0.16); else lim *= 1 - clamp((gap - (T.pace - 0.93) * 170) / 40, 0, 0.42); } }
    if (r.done) lim = Math.min(lim, Math.sqrt(Math.max(0, 2 * 6 * (stopAt - r.i) * STEP)), 14); if (r.done && r.i >= stopAt - 1 && sp < 2) { r.parked = true; v.speed = 0; }
    if (r.slip > 0) lim *= 0.8; lim *= hold;
    // wedged: back off, and failing that be set down on the road again
    if (!v.hold && !r.done) { r.stuck = sp < 1 ? r.stuck + dt : 0; if (r.stuck > 1.6) { r.stuck = 0; r.back = 0.9; r.tries = (r.tries || 0) + 1; if (r.tries > 1) { r.tries = 0; r.back = 0; this.rescue(r); } } }
    if (r.back > 0) { r.back -= dt; return { gas: 0, brake: 0.9, steerIn: -Math.sign(ang || 1) }; }
    return { gas: v.speed < lim ? 1 : 0, brake: v.speed > lim + 1.2 ? clamp((v.speed - lim) / 5, 0.2, 1) : 0, steerIn: clamp(ang * 2.8, -1, 1) };
  }
  /** Racers nudge each other along rather than crashing: side by side they slide apart, nose to tail the one behind eases off. */
  bump(dt) {
    const L = this.race.racers; for (const r of L) r.knock = Math.max(0, (r.knock || 0) - dt);
    for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) {
      if (i === j) continue; const a = L[i].v, b = L[j].v, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), dx = b.x - a.x, dz = b.z - a.z, f = dx * fx + dz * fz, s = dx * fz - dz * fx, W = a.spec.hw + b.spec.hw + 0.12, D = a.spec.hl + b.spec.hl + 0.1;
      if (f < 0 || f > D || Math.abs(s) > W || (f === 0 && i > j)) continue; const oS = W - Math.abs(s), oF = D - f, k = Math.min(1, 9 * dt), hit = Math.abs(a.speed - b.speed);
      if (oS < oF) { const m = (s >= 0 ? 1 : -1) * oS * 0.5 * k; if (!a.hold && !L[i].parked) { a.x -= fz * m; a.z += fx * m; } if (!b.hold && !L[j].parked) { b.x += fz * m; b.z -= fx * m; } }
      else if (a.speed > b.speed) { const v = (a.speed + b.speed) / 2; a.speed = Math.max(b.speed * 0.96, a.speed - 14 * dt); if (Math.cos(b.yaw - a.yaw) > 0.5 && !L[j].parked) b.speed = Math.min(v, b.speed + 5 * dt); const m = oF * k; a.x -= fx * m; a.z -= fz * m; }
      if (hit > 3 && !L[i].knock) { L[i].knock = 0.6; this.game.audio.sfx('bump', { x: a.x, y: a.y, z: a.z }); if (L[i].p && this.game.input.rumble) this.game.input.rumble(L[i].p.source, 0.25, 90); }
    }
  }
  rescue(r) { const C = this.race.C, t = this.race.t, again = r.savedT !== undefined && t - r.savedT < 9; r.savedT = t; r.hop = again ? (r.hop || 0) + 4 : 0; const i = clamp(Math.min(r.i + r.hop, r.gate < C.gates.length ? C.gates[r.gate] - 1 : 1e9), C.i0 - 20, C.L.length - 3), [dx, dz] = C.dir(i); this.put(r.v, C.L[i][0], C.L[i][1], Math.atan2(dx, dz)); r.stuck = 0; r.lost = 0; }
  // ------------------------------------------------------------------ keeping track
  track(r, dt) {
    const R = this.race, C = R.C, v = r.v, L = C.L, cap = !r.done && r.gate < C.gates.length ? C.gates[r.gate] + 1 : L.length - 1; let b = r.i, bd = 1e9;
    for (let i = Math.max(0, r.i - 6); i <= Math.min(cap, r.i + 14); i++) { const d = hyp(L[i][0] - v.x, L[i][1] - v.z); if (d < bd) { bd = d; b = i; } } r.i = b; r.away = bd;
    const G = C.gates[r.gate]; if (G !== undefined && !r.done) { const d = C.dir(G), f = (v.x - L[G][0]) * d[0] + (v.z - L[G][1]) * d[1], s = Math.abs(-(v.x - L[G][0]) * d[1] + (v.z - L[G][1]) * d[0]), last = r.gate === C.gates.length - 1; if (f > 0 && f < 9 && s < (last ? 6 : 6.5) && r.i > G - 12) { r.gate++; if (r.p) this.game.audio.sfx('ring', { x: v.x, y: v.y, z: v.z }); if (last) this.cross(r); } }
    if (!r.done) r.s = Math.min((r.i - C.i0) * STEP, C.len - 0.1);
    // a tow from whoever's in front
    let tow = false; if (v.speed > 8 && !r.done) for (const o of R.racers) { if (o === r || o.out) continue; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), ax = o.v.x - v.x, az = o.v.z - v.z, f = ax * fx + az * fz; if (f > 2 && f < 13 && Math.abs(ax * fz - az * fx) < 1.5 && Math.cos(o.v.yaw - v.yaw) > 0.8 && o.v.speed > 7) tow = true; }
    r.draft = clamp(r.draft + (tow ? dt * 1.2 : -dt * 0.7), 0, 1); r.fly = Math.max(0, (r.fly || 0) - dt); v.raceK = 1 + 0.09 * r.draft + (r.fly > 0 ? 0.12 : 0);
    if (r.p && !r.done) { // stuck against something, or lost: back on the road
      const gas = r.p.input ? Math.max(r.p.input.gas || 0, r.p.source === 'touch' && r.p.input.my > 0.25 ? 1 : 0) : 0; r.stuck = gas > 0.3 && Math.abs(v.speed) < 1.2 ? (r.stuck || 0) + dt : 0; r.lost = bd > 16 ? (r.lost || 0) + dt : 0; if (r.stuck > 2.5 || r.lost > 4) { this.rescue(r); this.game.toast(r.p, 'Back on the road!'); }
    }
  }
  cross(r) {
    const g = this.game, R = this.race; r.done = true; r.time = R.t; r.place = ++R.out; r.s = R.C.len + 100 - r.place; r.slot = R.out - 1; if (r.n) { this.say(r, r.place === 1 ? r.T.win : null); return; }
    r.p.anim.play('celebrate', 1.6); r.p.ch.face.expression = 'happy'; r.p.exprT = 3; g.audio.sfx(r.place === 1 ? 'fanfare' : 'discover'); R.crowd.all(); g.banner(r.p, `${['', '🥇', '🥈', '🥉', '🏁', '🏁'][r.place]} ${nth(r.place)}!`, `${r.time.toFixed(1)} seconds.`); if (g.input && g.input.rumble) g.input.rumble(r.p.source, 0.6, 250);
  }
  retire(r, why) { if (r.done || r.out) return; r.out = true; r.v.hold = false; r.v.col.enabled = true; if (r.p) r.p.racing = false; if (r.p && this.game.isHere(r.p)) this.game.toast(r.p, why); }
  say(r, line) { if (r.n && line && this.game.reactions) this.game.reactions.say(r.n, line, 2.6); }
  results() {
    const g = this.game, R = this.race, D = this.D, key = R.id + '_' + R.cls, humans = R.racers.filter((r) => r.p); R.state = 'after'; R.after = 0;
    for (const r of R.racers.filter((q) => !q.done && !q.out).sort((a, b) => b.s - a.s)) { r.done = true; r.place = ++R.out; r.time = null; r.slot = R.out - 1; } for (const r of R.racers) if (r.out) r.place = 99;
    R.table = R.racers.slice().sort((a, b) => a.place - b.place); const fin = humans.filter((r) => !r.out); if (!fin.length) { this.finish(); return; } D.runs++; g.state.stats.races = (g.state.stats.races || 0) + 1;
    const best = Math.min(...fin.map((r) => r.place)), pays = [];
    for (const r of fin) {
      const p = r.p, pay = this.prize(R.id, r.place) || 0; pays.push(pay); const rec = !D.best[key] || r.time < D.best[key]; if (rec) D.best[key] = Math.round(r.time * 10) / 10;
      const beaten = R.racers.filter((o) => o.n && o.place > r.place); for (const o of beaten) D.beat[o.id] = (D.beat[o.id] || 0) + 1; for (const o of R.racers) if (o.n) g.npcs.befriend(o.n.id, p.slot, 0.4);
      const ace = beaten.find((o) => o.T.ace); if (ace) g.npcs.remember(ace.n.id, `${p.name} beat me in the ${COURSES[R.id].name}`, { w: 2 }); if (pay) g.toast(p, `${nth(r.place)} · +${fmtMoney(pay)}${rec ? ' · a new best time' : ''}`, 'big'); else if (rec) g.toast(p, 'A new best time.');
      if (r.place <= 3) for (const c of g.state.contracts.list) if (c.type === 'race' && c.status === 'active' && c.by === p.slot) g.contracts.complete(c, p, r.place === 1 ? 40 : 0);
    }
    const sum = pays.reduce((a, b) => a + b, 0); if (sum) g.state.funds += sum; if (best <= 3) D.paid[R.id] = g.state.day; if (best === 1) D.wins++; if (!D.place[key] || best < D.place[key]) D.place[key] = best;
    const foe = R.table.find((r) => r.n && r.T.ace) || R.table.find((r) => r.n); if (foe && foe.place > best) this.say(foe, foe.T.lose); if (fin.length > 1 && g.together) g.together.grow(20); if (g.cozy) g.cozy.tick('race');
    g.bus.emit('raceRun', { id: R.id, name: COURSES[R.id].name, place: best, winner: R.table[0], racers: R.racers }); g.log && g.log(`${COURSES[R.id].name}: ${R.table.slice(0, 3).map((r) => r.name).join(', ')}.`);
  }
  /** Everyone climbs down. Machines nobody owns are wheeled away once you're not looking. */
  finish() {
    const g = this.game, R = this.race; if (!R) return; this.race = null; for (const m of R.meshes) if (m.parent) m.parent.remove(m); if (R.col) g.world.col.remove(R.col); if (R.crowd) R.crowd.release();
    for (const r of R.racers) { const v = r.v; if (r.p) r.p.racing = false; v.hold = false; v.raceK = 1; v.col.enabled = true; if (r.n) { v.auto = { drive: () => ({ gas: 0, brake: 1, steerIn: 0 }) }; const c = Math.cos(v.yaw), s = Math.sin(v.yaw); giveBack(g, r.n, v.x - c * (v.spec.hw + 0.8), v.z + s * (v.spec.hw + 0.8)); } if (r.loan) this.left.push(v); }
    this.traffic(false); this.sweep();
  }
  sweep(all) { const g = this.game; this.left = this.left.filter((v) => { if (v.occ.some(Boolean)) { if (!all) return true; for (const p of v.occ) if (p) g.vehicles.exit(p); } if (!all && g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - v.x, p.pos.z - v.z) < 45)) return true; g.vehicles.remove(v); return false; }); }
  /** Starting or loading a game: nothing carries over. */
  reset() { const R = this.race; if (R) { this.race = null; for (const m of R.meshes) if (m.parent) m.parent.remove(m); if (R.col) this.game.world.col.remove(R.col); R.crowd.list = []; for (const r of R.racers) if (r.p) r.p.racing = false; else if (r.n) { r.n.away = false; r.n.borrowed = false; } } this.left = []; }
  update(dt) {
    const g = this.game, R = this.race; if (!g.started) return; if (!R) { if (this.left.length && (this.swT = (this.swT || 0) - dt) < 0) { this.swT = 1; this.sweep(); } return; }
    const was = R.t; R.t += dt; const humans = R.racers.filter((r) => r.p);
    for (const r of humans) if (!r.out && !r.done && (!g.players.includes(r.p) || r.p.mode !== 'vehicle' || r.p.vehicle.veh !== r.v)) this.retire(r, 'You\'re out of this one. The flag\'s there when you want another go.');
    if (R.state === 'grid') {
      for (const r of humans) { const s = r.p.input, gas = s ? Math.max(s.gas || 0, r.p.source === 'touch' ? s.my || 0 : 0) : 0; if (gas > 0.3) { if (r.gasT === null) r.gasT = R.t; } else r.gasT = null; }
      const n = Math.ceil(-R.t); if (n < R.beep && n <= 3 && n >= 1) { R.beep = n; g.audio.tone(520, 0.16, { type: 'triangle', vol: 0.12 }); }
      if (was < 0 && R.t >= 0) { R.state = 'go'; g.audio.tone(1040, 0.5, { type: 'triangle', vol: 0.14 }); R.crowd.all(); for (const r of R.racers) { r.v.hold = false; if (r.p ? r.gasT !== null && r.gasT > -0.7 : r.launch) { r.v.speed = 6; r.fly = 1.6; if (r.p) { g.toast(r.p, '🚀 Flying start!'); g.audio.sfx('rocket', r.v); } } } }
    }
    if (R.state !== 'grid') { this.bump(dt); for (const r of R.racers) if (!r.out) this.track(r, dt); }
    if (R.state === 'go') {
      const live = R.racers.filter((r) => !r.out).sort((a, b) => (b.done - a.done) || (a.done ? a.place - b.place : b.s - a.s)); live.forEach((r, i) => { if (!r.done) r.place = i + 1; });
      for (const r of R.racers) if (r.n && !r.done) { r.sayT -= dt; if (r.sayT < 0) { r.sayT = rnd(18, 34); if (humans.some((h) => hyp(h.v.x - r.v.x, h.v.z - r.v.z) < 16)) this.say(r, pick(r.T.say)); } }
      if (humans.every((r) => r.done || r.out)) { R.wait = (R.wait || 0) + dt; if (R.wait > 5 || R.racers.every((r) => r.done || r.out) || humans.every((r) => r.out)) this.results(); }
      if (this.race && R.t > 240) for (const r of humans) this.retire(r, 'They\'ve all gone home. Another go?');
    } else if (R.state === 'after') { R.after += dt; if (R.after > 9) { this.finish(); return; } }
    if (!this.race) return; R.crowd.update(dt);
    const next = new Set(); if (R.state !== 'after') for (const r of humans) if (!r.done && !r.out) { next.add(r.gate); next.add(r.gate + 1); } R.rings.forEach((m, i) => { m.visible = next.has(i); });
    for (const r of R.racers) if (r.n) { // at the wheel
      const n = r.n, v = r.v, seat = v.seats[0]; if (!seat) continue; const far = !g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - v.x, p.pos.z - v.z) < 140); show(n, !far); n.pos.set(v.x, v.y, v.z); n.yaw = v.yaw; n.lod = far ? 2 : 0; if (far) continue;
      if (n.exprT !== undefined) { n.exprT -= dt; if (n.exprT < 0) { n.ch.face.expression = 'neutral'; n.exprT = undefined; } }
      n.anim.update(dt, { state: seat.pose === 'ride' ? 'ride' : 'drive', steer: v.steer, speed: Math.abs(v.speed), seatY: seat.seatY + (v.type === 'scooter' ? 0.07 : -0.03), knee: v.spec.knee, grip: v.spec.hands }); seat.node.updateWorldMatrix(true, false); n.ch.root.position.setFromMatrixPosition(seat.node.matrixWorld); n.ch.root.quaternion.setFromRotationMatrix(seat.node.matrixWorld);
    }
  }
  hud(p) {
    const R = this.race; if (!R) return ''; const r = R.racers.find((q) => q.p === p); if (!r || r.out) return ''; const c = COURSES[R.id], n = R.racers.filter((q) => !q.out).length;
    if (R.state === 'after') return `<div class="dn-top"><b>${c.icon} ${c.name}</b></div><div class="dn-row">${R.table.filter((q) => !q.out).map((q) => `<span class="dn-tk${q === r ? '' : ' dim'}">${['', '🥇', '🥈', '🥉'][q.place] || nth(q.place)} ${q.name}${q.time ? ` ${q.time.toFixed(1)}` : ''}</span>`).join('')}</div>`;
    if (R.state === 'grid') return `<div class="dn-top"><b>${c.icon} ${c.name}</b><span class="dn-streak">${R.t > -3 ? Math.ceil(-R.t) : 'Ready…'}</span></div>`;
    const ahead = R.racers.find((q) => !q.out && q.place === r.place - 1), G = R.C.gates.length;
    return `<div class="dn-top"><b>${nth(r.place)}</b><span>of ${n}</span><span>ring ${Math.min(r.gate + (r.done ? 0 : 1), G)}/${G}</span><span>${(r.done ? r.time : R.t).toFixed(1)} s</span>${R.t < 1 ? '<span class="dn-streak">GO!</span>' : r.draft > 0.6 && !r.done ? '<span class="dn-streak">💨 slipstream</span>' : ''}</div>${ahead && !r.done ? `<div class="dn-row"><span class="dn-tk dim">${ahead.name} ${ahead.done ? 'is home' : `${Math.max(1, Math.round(ahead.s - r.s))} m ahead`}</span></div>` : ''}`;
  }
}
