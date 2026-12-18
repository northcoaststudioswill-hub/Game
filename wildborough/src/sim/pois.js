// Round 44: five places to find out in the emptier corners of the valley. Each one is somewhere to wander to and
// has a small thing to do that's better with two: push the windmill's bar together, light the lantern tree, climb
// the skywatch tower, soak in the warm springs, sit by the cliff-top campfire. None of them is needed for anything
// else: they are there to be stumbled on. Every piece is set on its own ground, so nothing floats on a slope.
import * as THREE from 'three';
import { createProp, mergeProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, cone, lathe } from '../gen/geo.js';
import { createRock } from '../gen/nature.js';
import { fmtMoney } from '../core/util.js';
import { groundUnder, propBaseY } from '../world/world.js';

export const POIS = {
  mill: { name: 'Old Windmill', icon: '🌬️', x: -170, z: -74, hint: 'Out on the windy downs in the far west.', found: 'An old stone windmill, sails still turning.' },
  lantern: { name: 'Lantern Tree', icon: '🏮', x: 57, z: -110, hint: 'In the quiet hills north of the forest.', found: 'A great old tree hung with paper lanterns.' },
  tower: { name: 'Skywatch Tower', icon: '🔭', x: 24, z: -170, hint: 'High up on the northern mountain.', found: 'A lookout tower on the mountain, with a telescope and a bell.' },
  springs: { name: 'Fernwater Springs', icon: '♨️', x: 196.5, z: 83.5, hint: 'Tucked in a hollow in the far south-east.', found: 'A warm spring steaming in a hidden hollow.' },
  camp: { name: 'Saltwind Camp', icon: '🏕️', x: -180, z: 103, hint: 'On the cliff top in the far south-west.', found: 'A little camp on the cliff, fire still warm.' },
};
export const POI_IDS = Object.keys(POIS);
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const TOGETHER = 40, FIND_R = 14;
const UP = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3();

/** A straight round stick from a to b ([x,y,z] each), for branches and braces. */
function stick(parent, a, b, rad, mat) {
  _a.set(...a); _b.set(...b); const d = _b.clone().sub(_a), len = d.length();
  const m = part(parent, cyl(rad, rad, +len.toFixed(2), 6), mat, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] });
  m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}

export class Pois {
  constructor(game) { this.game = game; this.ready = false; this.t = 0; this.at = {}; this.m = { spin: 0, push: {}, solo: 0, soloT: -99 }; this.wasSoak = new Set(); this.bellT = -99; }
  get D() { const st = this.game.state, D = st.pois || (st.pois = { found: {}, did: {}, lan: null }); D.found = D.found || {}; D.did = D.did || {}; return D; }
  /** True once a day per key: the together moments and the small rewards. */
  once(k) { const D = this.D, day = this.game.state.day; if (D.did[k] === day) return false; D.did[k] = day; return true; }
  /** The night a lantern belongs to: lanterns lit in the evening stay lit past midnight, until six. */
  get night() { const st = this.game.state; return st.hour < 6 ? st.day - 1 : st.day; }
  get lan() { const D = this.D, k = this.night; if (!D.lan || D.lan.k !== k) D.lan = { k, n: 0, by: {} }; return D.lan; }
  get toys() { const b = this.game.builder; return b && b.toys && b.toys.fx ? b.toys : null; }
  near(x, z, r) { return this.game.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - x, p.pos.z - z) < r); }

  // ------------------------------------------------------------ shared: seats and moments
  seated(seats) { return this.game.players.filter((p) => p && p.benchAt && seats.includes(p.benchAt.b)); }
  seatLabel(p, seats, text) {
    if (p.benchAt || p.mode !== 'foot' || p.carry || p.loc !== 'world') return null;
    const on = this.seated(seats); if (on.length >= seats.length) return null;
    const q = this.game.partnerOf(p); return q && on.includes(q) ? `${text} beside ${q.name}` : text;
  }
  sit(p, seats) {
    const g = this.game; if (!g.cozy || p.benchAt || p.mode !== 'foot' || p.carry) return null;
    const taken = this.seated(seats).map((q) => q.benchAt.b), free = seats.filter((s) => !taken.includes(s)); if (!free.length) return null;
    const seat = free.sort((a, b) => Math.hypot(a.x - p.pos.x, a.z - p.pos.z) - Math.hypot(b.x - p.pos.x, b.z - p.pos.z))[0];
    g.cozy.sitAt(p, seat, seat.c2 || undefined); return seat;
  }
  moment(key, text, p) {
    const g = this.game; if (!this.once(key)) return false;
    if (g.together) g.together.grow(TOGETHER);
    g.toast(null, text); g.audio.sfx('chime', p && p.pos);
    for (const q of g.players) if (q && g.skills) g.skills.gain(q, 'explorer', 3);
    return true;
  }

  // ------------------------------------------------------------ build
  init() {
    const g = this.game, W = g.world; this.ready = true;
    this.H = (x, z) => W.height(x, z);
    this.root = group(g.scene, { name: 'pois' });
    this.mill(); this.lantern(); this.tower(); this.springs(); this.camp();
  }

  mill() {
    const g = this.game, H = this.H, col = g.world.col, { x, z } = POIS.mill, y = groundUnder(H, x, z, 2.7, 1.2);
    const r = group(this.root, { p: [x, y, z] });
    part(r, lathe([[2.6, -1.3], [2.6, 0], [2.4, 0.5], [1.55, 8.8], [1.7, 9.0]], 18, 'poimill'), M('stone', 'ivory'));
    part(r, cone(2.05, 2.0, 14), M('roof', 'terracotta'), { p: [0, 10.0, 0] });
    part(r, roundedBox(1.0, 1.9, 0.3, 0.06), M('wood', 'rust'), { p: [0, 0.95, 2.3] });
    for (const [wy, wa] of [[3.6, 1.2], [6.2, -1.0], [5.0, 3.1]]) { const rr = 2.4 - (wy - 0.5) * 0.1; part(r, roundedBox(0.5, 0.7, 0.16, 0.05), M('enamel', 'midnight'), { p: [Math.sin(wa) * rr, wy, Math.cos(wa) * rr], r: [0, wa, 0] }); }
    part(r, cyl(0.18, 0.18, 1.3, 10), M('darkMetal'), { p: [0, 8.2, 1.95], r: [Math.PI / 2, 0, 0] });
    const sails = group(r, { p: [0, 8.2, 2.6], name: 'sails' });
    part(sails, sphere(0.3, 10, 8), M('brass'));
    for (let i = 0; i < 4; i++) { const a = group(sails, { r: [0, 0, i * Math.PI / 2] }); part(a, roundedBox(0.14, 5.0, 0.1, 0.03), M('wood', 'clay'), { p: [0, 2.5, 0] }); part(a, roundedBox(1.1, 3.5, 0.04, 0.02), M('ceramic', 'cream'), { p: [0.62, 3.1, 0], cast: false }); }
    mergeProp(r);
    col.add({ type: 'circle', x, z, r: 2.65, y0: y - 2, y1: y + 11, loc: 'world' });
    // the turning post, a few steps east of the door: its own ground, so it never floats
    const bx = x + 5.2, bz = z + 1.5, by = groundUnder(H, bx, bz, 0.4, 0.4);
    const post = group(this.root, { p: [bx, by, bz] });
    part(post, cyl(0.16, 0.22, 1.2, 10), M('wood', 'rust'), { p: [0, 0.5, 0] });
    part(post, cyl(0.3, 0.3, 0.1, 12), M('darkMetal'), { p: [0, 1.05, 0] });
    const bar = group(post, { p: [0, 0.98, 0], name: 'millbar' });
    part(bar, roundedBox(2.6, 0.1, 0.1, 0.03), M('wood', 'honey'));
    col.add({ type: 'circle', x: bx, z: bz, r: 0.3, y0: by - 1, y1: by + 1.1, loc: 'world' });
    g.interactions.add({ id: 'poi_mill', pos: { x: bx, y: by, z: bz }, r: 2.3, prio: 0.4,
      label: (p) => { if (p.mode !== 'foot' || p.carry) return null; const q = g.partnerOf(p); return q && this.m.push[q.slot] !== undefined && this.t - this.m.push[q.slot] < 4 ? `Push with ${q.name}` : "Push the windmill's turning bar"; },
      act: (p) => this.pushMill(p) });
    this.at.mill = { x, z, y, sails, bar, bx, bz, by };
  }
  pushMill(p) {
    const g = this.game, m = this.m, now = this.t, q = g.partnerOf(p); if (p.mode !== 'foot' || p.carry) return;
    p.anim.play('interact', 0.9); m.push[p.slot] = now; m.spin = Math.min(7, m.spin + 1.3); g.audio.sfx('thunk', p.pos);
    if (q && m.push[q.slot] !== undefined && now - m.push[q.slot] < 4) {
      m.spin = 9;
      if (this.once('mill')) { g.addFunds(30); g.audio.sfx('ring', p.pos); if (g.together) g.together.grow(TOGETHER); for (const k of g.players) if (k) k.anim.play('celebrate', 1.4); g.toast(null, `🌬️ ${p.name} and ${q.name} put their backs into it and the old sails fly round. A sack of flour drops from the chute · +${fmtMoney(30)}`); }
      else g.toast(p, '🌬️ Round they go again. The millstone rumbles inside.');
      return;
    }
    m.solo = now - m.soloT < 6 ? m.solo + 1 : 1; m.soloT = now;
    if (m.solo === 1) g.toast(p, q ? `🌬️ The bar creaks round a little. Heavy work for one: push together with ${q.name}, or keep at it.` : '🌬️ The bar creaks round a little. Keep pushing.');
    if (m.solo >= 5 && this.once('millsolo')) { g.addFunds(10); g.audio.sfx('coin', p.pos); g.toast(p, `🌬️ The sails catch the wind at last. A handful of flour comes down the chute · +${fmtMoney(10)}`); }
  }

  lantern() {
    const g = this.game, H = this.H, col = g.world.col, { x, z } = POIS.lantern, y = groundUnder(H, x, z, 1.0, 0.6);
    const r = group(this.root, { p: [x, y, z] });
    part(r, lathe([[1.15, -0.9], [0.85, 0.5], [0.62, 3.5], [0.5, 6.5], [0.3, 8.6]], 14, 'poitree'), M('wood', 'rust'));
    for (const [px, py, pz, s] of [[0, 8.4, 0, 2.8], [2, 7.5, 0.6, 1.9], [-1.8, 7.7, -0.8, 2], [0.4, 7.4, -2.2, 1.8], [-0.6, 7.3, 2.1, 1.8], [0, 9.8, 0, 1.7]]) part(r, sphere(s, 18, 12), M('vegetation', 'moss'), { p: [px, py, pz] });
    const glows = [];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2, rr = 2.2 + (i % 3) * 0.45, lx = Math.sin(a) * rr, lz = Math.cos(a) * rr, ly = 3.3 + (i % 2) * 0.6 + (i % 3) * 0.15;
      stick(r, [Math.sin(a) * 0.4, 5.0, Math.cos(a) * 0.4], [lx, 6.3, lz], 0.07, M('wood', 'rust'));
      stick(r, [lx, 6.3, lz], [lx, ly + 0.2, lz], 0.012, M('darkMetal'));
      part(r, cyl(0.07, 0.12, 0.08, 8), M('enamel', 'midnight'), { p: [lx, ly + 0.17, lz] });
      part(r, sphere(0.125, 10, 8), M('frosted', ['cream', 'blush', 'butter'][i % 3]), { p: [lx, ly, lz], s: [1, 1.25, 1], cast: false });
      const gl = part(r, sphere(0.14, 10, 8), glowM(['butter', 'ember', 'coral'][i % 3], 'poilan'), { p: [lx, ly, lz], s: [1, 1.25, 1], cast: false, name: 'lan' + i }); gl.visible = false; glows.push(gl);
    }
    mergeProp(r);
    col.add({ type: 'circle', x, z, r: 0.85, y0: y - 1, y1: y + 9, loc: 'world' });
    g.interactions.add({ id: 'poi_lantern', pos: { x, y: H(x, z), z }, r: 2.6, prio: 0.5,
      label: (p) => { const L = this.lan, q = g.partnerOf(p); if (p.benchAt || p.mode !== 'foot' || L.n >= 2 || (L.by[p.slot] && q)) return null; return L.n ? 'Light the second lantern' : 'Light a lantern'; },
      act: (p) => this.light(p) });
    // a bench for two under the boughs, looking back down the valley
    const bx = x, bz = z + 3.3, by = propBaseY(H, 'bench', bx, bz, 0);
    const bench = createProp('bench', { color: 'sage' }); bench.position.set(bx, by, bz); this.root.add(bench);
    const c2 = { type: 'box', x: bx, z: bz, hx: 0.95, hz: 0.3, rot: 0, y0: by - 1, y1: by + 0.9, loc: 'world' }; col.add(c2);
    const seats = [-0.45, 0.45].map((sx) => ({ x: bx + sx, z: bz, y: by + 0.02, rot: 0, out: 0.9, c2, spot: 'lanterntree' }));
    g.interactions.add({ id: 'poi_lantern_sit', pos: { x: bx, y: by, z: bz + 0.9 }, r: 1.7, prio: 0.3, label: (p) => this.seatLabel(p, seats, 'Sit under the Lantern Tree'),
      act: (p) => { if (!this.sit(p, seats)) return; g.caption(p, this.lan.n >= 2 ? '🏮 Every lantern is lit. Moths circle, and the whole tree hums with warm light.' : '🏮 The paper lanterns turn slowly on their strings. They are waiting for a light.'); } });
    this.at.lantern = { x, z, y, glows, seats, bench: { x: bx, z: bz, y: by } };
  }
  light(p) {
    const g = this.game, L = this.lan, q = g.partnerOf(p), A = this.at.lantern; if (L.n >= 2 || (L.by[p.slot] && q)) return;
    L.n++; L.by[p.slot] = (L.by[p.slot] || 0) + 1; p.anim.play('interact', 1.1); g.audio.sfx('chime', p.pos);
    if (this.toys) for (let i = 0; i < 14; i++) this.toys.fx.emit(A.x + (Math.random() - 0.5) * 5, A.y + 3.5 + Math.random() * 1.5, A.z + (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 0.4, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 0.4, 1.6 + Math.random(), 'butter', -0.2, 1);
    if (L.n < 2) { g.toast(p, q ? `🏮 You light a lantern and half the tree wakes up. One more: that one is ${q.name}'s to light.` : '🏮 You light a lantern and half the tree wakes up. One more to go.'); return; }
    const two = Object.keys(L.by).length >= 2;
    if (two && g.together) g.together.grow(TOGETHER);
    for (const k of g.players) if (k && g.skills) g.skills.gain(k, 'explorer', 3);
    g.audio.sfx('discover', p.pos);
    g.toast(null, two ? `🏮 ${q.name} and ${p.name} light the Lantern Tree. It will glow over the hills until morning.` : '🏮 The whole Lantern Tree is alight. It will glow over the hills until morning.');
  }

  tower() {
    const g = this.game, H = this.H, col = g.world.col, { x, z } = POIS.tower, PR = 2.6, RISE = 4.0, N = 11, run = 0.5, sz0 = -PR + 0.05;
    const y = Math.min(H(x, z), H(x + 2, z), H(x - 2, z), H(x, z + 2), H(x, z - 2)), top = y + RISE;
    // the stairs come down on whichever side (not the south: that is the view) meets the hillside best
    const footD = PR + N * run + 0.4; let th0 = Math.PI / 2, bc = 1e9;
    for (const t of [0, Math.PI / 2, -Math.PI / 2]) { const h = H(x - Math.sin(t) * footD, z - Math.cos(t) * footD), c = h >= y ? h - y : (y - h) * 3; if (c < bc) { bc = c; th0 = t; } }
    const co = Math.cos(th0), si = Math.sin(th0), Wp = (lx, lz) => [x + lx * co + lz * si, z - lx * si + lz * co];
    const th = group(this.root, { p: [x, y, z], r: [0, th0, 0] });
    const legs = [[1.6, 1.6], [-1.6, 1.6], [1.6, -1.1], [-1.6, -1.1]];
    for (const [lx, lz] of legs) part(th, cyl(0.14, 0.18, 6.4, 8), M('wood', 'rust'), { p: [lx, RISE - 0.2 - 3.2, lz] });
    stick(th, [1.6, 0.3, 1.6], [-1.6, RISE - 0.4, 1.6], 0.06, M('wood', 'clay')); stick(th, [-1.6, 0.3, 1.6], [1.6, RISE - 0.4, 1.6], 0.06, M('wood', 'clay'));
    stick(th, [1.6, 0.3, 1.6], [1.6, RISE - 0.4, -1.1], 0.06, M('wood', 'clay')); stick(th, [-1.6, 0.3, 1.6], [-1.6, RISE - 0.4, -1.1], 0.06, M('wood', 'clay'));
    part(th, cyl(PR, PR, 0.22, 20), M('wood', 'honey'), { p: [0, RISE - 0.11, 0] });
    const gap = Math.PI, posts = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; if (Math.abs(((a - gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.24) continue; posts.push(a); part(th, cyl(0.05, 0.05, 0.9, 6), M('wood', 'clay'), { p: [Math.sin(a) * (PR - 0.12), RISE + 0.45, Math.cos(a) * (PR - 0.12)] }); }
    for (let i = 0; i < posts.length - 1; i++) { const a0 = posts[i], a1 = posts[i + 1]; if (a1 - a0 > 0.5) continue; const am = (a0 + a1) / 2, len = 2 * (PR - 0.12) * Math.sin((a1 - a0) / 2); part(th, roundedBox(len + 0.06, 0.07, 0.07, 0.02), M('wood', 'honey'), { p: [Math.sin(am) * (PR - 0.12) * Math.cos((a1 - a0) / 2), RISE + 0.88, Math.cos(am) * (PR - 0.12) * Math.cos((a1 - a0) / 2)], r: [0, am + Math.PI / 2, 0] }); }
    // straight stairs down from the gap in the rail
    for (let i = 0; i < N; i++) part(th, roundedBox(1.1, 0.12, 0.5, 0.03), M('wood', 'honey'), { p: [0, RISE - (i + 1) * RISE / N, sz0 - (i + 0.5) * run] });
    for (const sx of [-0.6, 0.6]) part(th, roundedBox(0.08, 0.1, Math.hypot(RISE, N * run), 0.02), M('wood', 'clay'), { p: [sx, RISE / 2, sz0 - N * run / 2], r: [-Math.atan2(RISE, N * run), 0, 0] });
    // a mast with a pennant, and the bell on an arm
    const mx = -1.5, mz = -1.2;
    part(th, cyl(0.07, 0.09, 4.2, 8), M('wood', 'rust'), { p: [mx, RISE + 2.1, mz] });
    part(th, roundedBox(0.8, 0.07, 0.07, 0.02), M('wood', 'rust'), { p: [mx + 0.35, RISE + 1.9, mz] });
    const bell = group(th, { p: [mx + 0.65, RISE + 1.85, mz], name: 'bell' });
    part(bell, cyl(0.09, 0.24, 0.34, 12), M('brass'), { p: [0, -0.2, 0] }); part(bell, sphere(0.06, 8, 6), M('darkMetal'), { p: [0, -0.4, 0] });
    const flag = group(th, { p: [mx, RISE + 3.9, mz], name: 'flag' });
    part(flag, roundedBox(0.9, 0.5, 0.03, 0.01), M('ceramic', 'coral'), { p: [0.48, 0, 0], cast: false });
    for (const a of [0.9, 2.2, 4.1, 5.4]) part(th, sphere(0.13, 8, 6), glowM('ember', 'street'), { p: [Math.sin(a) * (PR - 0.12), RISE + 1.0, Math.cos(a) * (PR - 0.12)], cast: false });
    mergeProp(th);
    // the telescope looks south, down the whole valley
    const sx = x, sz = z + 2.15;
    const scope = createProp('telescope'); scope.position.set(sx, top, sz); this.root.add(scope);
    for (const [lx, lz] of legs) { const [wx, wz] = Wp(lx, lz); col.add({ type: 'circle', x: wx, z: wz, r: 0.24, y0: y - 3, y1: top - 0.3, loc: 'world' }); }
    col.add({ type: 'circle', x, z, r: PR, y0: top - 0.3, y1: top, walkable: true, loc: 'world' });
    for (const a of posts) { const [wx, wz] = Wp(Math.sin(a) * (PR - 0.1), Math.cos(a) * (PR - 0.1)); col.add({ type: 'circle', x: wx, z: wz, r: 0.22, y0: top, y1: top + 1, loc: 'world' }); }
    const [mwx, mwz] = Wp(mx, mz), [bwx, bwz] = Wp(mx + 0.9, mz + 0.4), [rx, rz] = Wp(0, sz0 - N * run / 2), [fx, fz] = Wp(0, sz0 - N * run - 0.6);
    col.add({ type: 'circle', x: mwx, z: mwz, r: 0.2, y0: top, y1: top + 2, loc: 'world' });
    col.add({ type: 'circle', x: sx, z: sz, r: 0.3, y0: top, y1: top + 1.7, loc: 'world' });
    col.add({ type: 'box', x: rx, z: rz, hx: 0.55, hz: N * run / 2, rot: th0, y0: y - 1, y1: top, walkable: true, ghost: true, ramp: { lo: y, hi: top, len: N * run } });
    g.interactions.add({ id: 'poi_scope', pos: { x: sx, y: top, z: sz - 0.9 }, r: 1.5, prio: 0.6, label: (p) => (p.mode !== 'foot' || p.pos.y < top - 1 ? null : g.cozy && g.cozy.night() ? 'Look through the telescope' : 'Look through the telescope · stars after dark'),
      act: (p) => { if (!g.cozy || p.pos.y < top - 1) return; if (g.cozy.night()) g.cozy.stargaze(p); else g.cozy.lookout(p, sx, sz, 0); } });
    g.interactions.add({ id: 'poi_bell', pos: { x: bwx, y: top, z: bwz }, r: 1.4, prio: 0.5, label: (p) => (p.mode !== 'foot' || p.pos.y < top - 1 ? null : 'Ring the tower bell'), act: (p) => { if (p.pos.y >= top - 1) this.ring(p); } });
    this.at.tower = { x, z, y, top, PR, bell, flag, rot: th0, legs: legs.map(([lx, lz]) => Wp(lx, lz)), foot: { x: fx, z: fz } };
  }
  ring(p) {
    const g = this.game, q = g.partnerOf(p), A = this.at.tower; if (this.t - this.bellT < 2.5) return;
    this.bellT = this.t; p.anim.play('interact', 0.8); g.audio.sfx('ring', p.pos);
    const up = (k) => k && k.loc === 'world' && Math.hypot(k.pos.x - A.x, k.pos.z - A.z) < A.PR + 0.3 && k.pos.y > A.top - 0.5;
    if (q && g.isHere(q) && !up(q)) { g.toast(q, `🔔 A bell rings out from the mountain. ${p.name} is up at the Skywatch Tower, to the ${this.dir(q, A.x, A.z)}.`); g.toast(p, `🔔 The bell carries right across the valley. ${q.name} will hear that.`); }
    else g.toast(p, '🔔 The bell carries right across the valley.');
  }

  springs() {
    const g = this.game, H = this.H, col = g.world.col, { x, z } = POIS.springs, R = 2.6;
    let lo = H(x, z), hi = lo; for (let k = 0; k < 16; k++) { const h = H(x + Math.sin(k * 0.3927) * R, z + Math.cos(k * 0.3927) * R); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    const water = hi + 0.08, floor = water - 0.28;
    const r = group(this.root, { p: [x, 0, z] });
    const hgt = +(water - lo + 0.9).toFixed(2);
    part(r, cyl(R + 0.3, R + 0.5, hgt, 28), M('stone', 'stone'), { p: [0, water + 0.02 - hgt / 2, 0] });
    part(r, cyl(R, R, 0.05, 28), M('ceramic', '#3F8088'), { p: [0, water - 0.01, 0], cast: false });
    part(r, cyl(R - 0.05, R - 0.05, 0.05, 28), M('glass', '#8FD0CC'), { p: [0, water + 0.04, 0], cast: false });
    const rocks = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.5, rx = x + Math.sin(a) * 3.7, rz = z + Math.cos(a) * 3.7, rock = createRock({ seed: 440 + i, size: 0.8 + (i % 3) * 0.15 }), rr = Math.min(0.75, (rock.userData.radius || 0.8) * 0.7);
      const ry = groundUnder(H, rx, rz, rr, 0.5) - 0.12; rock.position.set(rx, ry, rz); this.root.add(rock); rocks.push({ x: rx, z: rz, y: ry, r: rr });
      col.add({ type: 'circle', x: rx, z: rz, r: rr, y0: ry - 1, y1: ry + 0.9, loc: 'world' });
    }
    const la = 0.5 + Math.PI / 6, lx = x + Math.sin(la) * 3.5, lz = z + Math.cos(la) * 3.5, ly = groundUnder(H, lx, lz, 0.2, 0.4);
    part(r, cyl(0.05, 0.07, 1.6, 8), M('wood', 'rust'), { p: [lx - x, ly + 0.7, lz - z] });
    part(r, sphere(0.16, 10, 8), glowM('butter', 'street'), { p: [lx - x, ly + 1.6, lz - z], cast: false });
    col.add({ type: 'circle', x: lx, z: lz, r: 0.16, y0: ly - 1, y1: ly + 1.7, loc: 'world' });
    mergeProp(r);
    // the pool floor is solid, a step down from the rim: you wade in
    col.add({ type: 'circle', x, z, r: R + 0.4, y0: lo - 1.5, y1: floor, walkable: true, loc: 'world' });
    const seats = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + 0.3; return { x: x + Math.sin(a) * 1.55, z: z + Math.cos(a) * 1.55, y: water - 0.62, rot: a + Math.PI, out: 0.7, spot: 'springs' }; });
    g.interactions.add({ id: 'poi_springs', pos: { x, y: floor, z }, r: 3.4, prio: 0.3, label: (p) => this.seatLabel(p, seats, p.rec.health < p.rec.maxHealth ? 'Soak in the warm spring (restores hearts)' : 'Soak in the warm spring'),
      act: (p) => { if (!this.sit(p, seats)) return; g.audio.sfx('splash', p.pos); g.caption(p, '♨️ Warm right to the shoulders. Steam curls up through the ferns.'); } });
    this.at.springs = { x, z, lo, hi, water, floor, R, seats, rocks };
  }

  camp() {
    const g = this.game, H = this.H, col = g.world.col, { x, z } = POIS.camp, y = groundUnder(H, x, z, 0.9, 0.4) - 0.04;
    const fire = createProp('campfire'); fire.position.set(x, y, z); this.root.add(fire);
    col.add({ type: 'circle', x, z, r: 0.85, y0: y - 1, y1: y + 0.5, loc: 'world' });
    const seats = [-1, 1].map((s) => { const c2 = { type: 'box', x: x + s * 1.55, z, hx: 0.22, hz: 0.66, rot: 0, y0: y - 1, y1: y + 0.4, loc: 'world' }; col.add(c2); return { x: x + s * 1.55, z, y: y - 0.1, rot: -s * Math.PI / 2, out: -0.95, c2, spot: 'camp' }; });
    seats.forEach((s, i) => g.interactions.add({ id: 'poi_camp_sit' + i, pos: { x: s.x, y, z: s.z }, r: 1.5, prio: 0.4, label: (p) => (this.seated([s]).length ? null : this.seatLabel(p, seats, 'Sit by the fire')),
      act: (p) => { if (this.seated([s]).length) return; const got = this.sit(p, [s]); if (got) g.caption(p, '🔥 The fire pops. Below the cliff the sea keeps time.'); } }));
    g.interactions.add({ id: 'poi_camp_fire', pos: { x, y, z }, r: 2.3, prio: 0.1, label: (p) => (p.mode !== 'foot' || !this.toys ? null : p.rec.health < p.rec.maxHealth ? 'Roast a snack (restores hearts)' : 'Roast a snack'), act: (p) => { const T = this.toys; if (T) T.roast({ rec: { x, z, id: 44 }, y }, p); } });
    // the tent, back from the cliff edge, with a crate and a lamp
    const tx = x + 0.6, tz = z - 4.4, ty = groundUnder(H, tx, tz, 1.5, 0.7);
    const t = group(this.root, { p: [tx, ty, tz] });
    part(t, cyl(1.5, 1.5, 2.8, 3), M('ceramic', 'butter'), { p: [0, 0.7, 0], r: [-Math.PI / 2, 0, 0] });
    part(t, cyl(0.85, 0.85, 0.06, 3), M('enamel', 'ink'), { p: [0, 0.38, 1.4], r: [-Math.PI / 2, 0, 0], cast: false });
    part(t, cyl(0.04, 0.04, 2.4, 6), M('wood', 'rust'), { p: [0, 1.1, 1.45] });
    mergeProp(t);
    col.add({ type: 'box', x: tx, z: tz, hx: 1.3, hz: 1.45, rot: 0, y0: ty - 1, y1: ty + 1.6, loc: 'world' });
    const cx = x - 2.6, cz = z - 3.4, cy = propBaseY(H, 'crate', cx, cz, 0.4);
    const crate = createProp('crate'); crate.position.set(cx, cy, cz); crate.rotation.y = 0.4; this.root.add(crate);
    col.add({ type: 'circle', x: cx, z: cz, r: 0.5, y0: cy - 1, y1: cy + 0.8, loc: 'world' });
    const px = x + 3.1, pz = z - 2.4, py = groundUnder(H, px, pz, 0.2, 0.4);
    const lamp = group(this.root, { p: [px, py, pz] });
    part(lamp, cyl(0.05, 0.07, 1.9, 8), M('wood', 'rust'), { p: [0, 0.85, 0] });
    part(lamp, sphere(0.16, 10, 8), glowM('ember', 'street'), { p: [0, 1.9, 0], cast: false });
    col.add({ type: 'circle', x: px, z: pz, r: 0.16, y0: py - 1, y1: py + 1.9, loc: 'world' });
    this.at.camp = { x, z, y, seats, flames: fire.getObjectByName('flames'), tent: { x: tx, z: tz, y: ty }, crate: { x: cx, z: cz, y: cy }, lamp: { x: px, z: pz, y: py } };
  }

  // ------------------------------------------------------------ finding them
  dir(p, x, z) { const a = Math.atan2(x - p.pos.x, -(z - p.pos.z)); return DIRS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; }
  nearestUnfound(p) {
    const D = this.D; let best = null;
    for (const id of POI_IDS) { if (D.found[id] !== undefined) continue; const P = POIS[id], d = Math.hypot(P.x - p.pos.x, P.z - p.pos.z); if (!best || d < best.d) best = { id, d, dir: this.dir(p, P.x, P.z) }; }
    return best;
  }
  find(id, p) {
    const g = this.game, D = this.D, P = POIS[id]; if (D.found[id] !== undefined) return;
    D.found[id] = g.state.day; const n = Object.keys(D.found).length;
    g.banner(null, `${P.icon} ${P.name}`, `${P.found} · Places found ${n}/${POI_IDS.length}`); g.audio.sfx('discover', p.pos);
    for (const q of g.players) if (q) { q.rec.journal.unshift({ day: g.state.day, text: `Found the ${P.name}. ${P.found}` }); if (g.skills) g.skills.gain(q, 'explorer', 6); }
    g.bus.emit('discovered', { d: { name: P.name }, p });
    if (n === POI_IDS.length) { g.addFunds(100); g.toast(null, `🧭 That's all five hidden places found. The valley has no secrets left · +${fmtMoney(100)}`, 'big'); }
  }
  /** Found places, for the pin menu. */
  places() { const D = this.D; return POI_IDS.filter((id) => D.found[id] !== undefined).map((id) => [`${POIS[id].icon} ${POIS[id].name}`, POIS[id].x, POIS[id].z]); }
  rows(p) {
    const D = this.D, n = Object.keys(D.found).length, next = p && p.loc === 'world' ? this.nearestUnfound(p) : null;
    const sub = n === POI_IDS.length ? 'All found: ' + POI_IDS.map((id) => POIS[id].name).join(', ') + '.' : next ? `Nearest one still out there: about ${Math.round(next.d / 10) * 10}m ${next.dir}. ${POIS[next.id].hint}` : 'There are places out in the wilds that nobody has marked on the map yet.';
    return [{ label: `🧭 Hidden places · ${n}/${POI_IDS.length} found`, bar: n / POI_IDS.length, sub }];
  }

  // ------------------------------------------------------------ every frame
  update(dt) {
    const g = this.game; if (!g.started) return;
    if (!this.ready) this.init();
    this.t += dt; const t = this.t, A = this.at, D = this.D;
    for (const p of g.players) {
      if (!p || p.loc !== 'world') continue;
      for (const id of POI_IDS) if (D.found[id] === undefined && Math.hypot(p.pos.x - POIS[id].x, p.pos.z - POIS[id].z) < FIND_R) this.find(id, p);
    }
    // windmill: always turning a little, faster after a push
    const m = this.m; m.spin *= Math.exp(-dt * 0.35);
    A.mill.sails.rotation.z -= (0.3 + m.spin) * dt; A.mill.bar.rotation.y -= m.spin * 0.5 * dt;
    // lanterns
    const L = this.lan; for (let i = 0; i < A.lantern.glows.length; i++) { const gl = A.lantern.glows[i]; gl.visible = L.n >= 2 || (L.n === 1 && i % 2 === 0); if (gl.visible) gl.scale.setScalar(1 + Math.sin(t * 2.1 + i * 1.7) * 0.06), gl.scale.y *= 1.25; }
    // tower: pennant and bell, and the two of you up top
    const T = A.tower; T.flag.rotation.y = Math.sin(t * 1.7) * 0.5 + 0.4; const sw = Math.max(0, 1 - (t - this.bellT) / 2.5); T.bell.rotation.z = Math.sin((t - this.bellT) * 9) * 0.5 * sw;
    const up = g.players.filter((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - T.x, p.pos.z - T.z) < T.PR && p.pos.y > T.top - 0.4);
    if (up.length >= 2) { const h = g.state.hour; this.moment('tower', `🔭 ${up[0].name} and ${up[1].name} at the top of the Skywatch Tower. ${h >= 20 || h < 5 ? 'The whole valley is lamplight below and stars above.' : h >= 17 ? 'The sun goes down gold over the western downs.' : 'You can see the whole valley from here, right down to the sea.'}`, up[0]); }
    // springs: steam, a soak for two, and a tidy step out of the water
    const S = A.springs;
    if (this.toys && this.near(S.x, S.z, 55) && Math.random() < dt * 7) { const a = Math.random() * 6.28, rr = Math.random() * (S.R - 0.3); this.toys.fx.emit(S.x + Math.cos(a) * rr, S.water + 0.1, S.z + Math.sin(a) * rr, (Math.random() - 0.5) * 0.2, 0.35 + Math.random() * 0.4, (Math.random() - 0.5) * 0.2, 2 + Math.random() * 1.5, 'white', -0.15, 0.8); }
    const soak = this.seated(S.seats);
    for (const p of this.wasSoak) if (!soak.includes(p)) { this.wasSoak.delete(p); if (g.players.includes(p) && p.loc === 'world' && p.pos.y < S.floor) p.pos.y = S.floor + 0.02; }
    for (const p of soak) this.wasSoak.add(p);
    if (soak.length >= 2 && this.moment('springs', `♨️ ${soak[0].name} and ${soak[1].name} soak in Fernwater Springs until their fingers wrinkle. Hearts restored.`, soak[0])) for (const p of soak) p.rec.health = p.rec.maxHealth;
    // camp: fire, and the two of you beside it
    const C = A.camp, fl = C.flames;
    if (fl) { fl.scale.set(1 + Math.sin(t * 13) * 0.08, 1 + Math.sin(t * 9.3) * 0.14 + Math.sin(t * 23) * 0.05, 1 + Math.cos(t * 11) * 0.08); fl.rotation.y += dt * 0.8; }
    if (this.toys && this.near(C.x, C.z, 60) && Math.random() < dt * 9) this.toys.fx.emit(C.x + (Math.random() - 0.5) * 0.4, C.y + 0.6, C.z + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.5, 1.5 + Math.random() * 1.5, (Math.random() - 0.5) * 0.5, 1.2 + Math.random(), Math.random() < 0.5 ? 'ember' : 'butter', -0.4, 1.2);
    const by = this.seated(C.seats);
    if (by.length >= 2) { const h = g.state.hour; this.moment('camp', h >= 18 || h < 5 ? `🏕️ ${by[0].name} and ${by[1].name} trade stories across the fire while the sea goes dark below the cliff.` : `🏕️ ${by[0].name} and ${by[1].name} sit by the fire on the cliff top, watching the gulls ride the wind.`, by[0]); }
  }
}
