// The Wildborough balloon: a hot-air balloon tethered at the community park. A ride lifts you over the plaza,
// north towards the mountains, round the western meadows and back along the coast – about a minute and a half
// of looking at the valley. Your partner can come along if they're standing close when you board.
import * as THREE from 'three';
import { COMMONS } from '../world/layout.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { fmtMoney } from '../core/util.js';

const FARE = 15, SPEED = 9;
// [x, z, height above the ground at launch, what you see]
const ROUTE = [[25, 71, 0], [22, 60, 16], [8, 14, 34, 'The plaza and the fountain, small as a teacup.'], [-4, -52, 42, 'Town Hall\'s dome, and the mountain road winding north.'], [-62, -96, 58, 'The ruins on the ridge. From up here you can see the old walls make a ring.'],
  [-124, -30, 50, 'The western meadows. Those moving dots are Mossbacks.'], [-112, 62, 42, 'Seaview Cottage and the coast road.'], [-40, 118, 36, 'The beach, and the island obelisk out in the bay.'], [52, 122, 34, 'The pier and the lighthouse.'], [48, 92, 20], [25, 71, 0]];

export class Balloon {
  constructor(game) {
    this.game = game; this.ride = null; this.t = 0;
    const [bx, bz] = COMMONS.balloon, W = game.world, y = this.y0 = W.height(bx, bz);
    const g = this.g = group(game.scene, { p: [bx, y, bz], name: 'balloon' });
    // basket
    part(g, roundedBox(1.7, 0.12, 1.7, 0.04), M('wood', 'honey'), { p: [0, 0.3, 0] });
    for (const [x, z, w, d] of [[0, 0.82, 1.7, 0.08], [0, -0.82, 1.7, 0.08], [0.82, 0, 0.08, 1.7], [-0.82, 0, 0.08, 1.7]]) part(g, roundedBox(w, 0.95, d, 0.03), M('wood', 'clay'), { p: [x, 0.8, z] });
    part(g, torus(1.2, 0.05, 6, 4), M('brass'), { p: [0, 1.3, 0], r: [Math.PI / 2, 0, Math.PI / 4] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, cyl(0.02, 0.02, 3.4, 5), M('brass'), { p: [sx * 0.95, 2.9, sz * 0.95], r: [sz * 0.1, 0, -sx * 0.1], cast: false });
    part(g, cyl(0.16, 0.2, 0.3, 10), M('darkMetal'), { p: [0, 3.2, 0] });
    this.flame = part(g, sphere(0.2, 10, 8), glowM('ember', 'burner'), { p: [0, 3.5, 0], s: [1, 1.6, 1], cast: false });
    // envelope: a big striped globe
    const env = group(g, { p: [0, 8.6, 0] });
    part(env, sphere(4.2, 28, 20), M('porcelain', 'coral'), { s: [1, 1.12, 1] });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; part(env, sphere(4.24, 10, 20), M('porcelain', i % 2 ? 'cream' : 'teal'), { s: [0.2, 1.118, 1], r: [0, a, 0], cast: false }); }
    part(env, cyl(1.1, 0.7, 1.6, 16, true), M('porcelain', 'cream'), { p: [0, -4.6, 0] });
    part(env, torus(4.22, 0.08, 6, 36), M('brass'), { r: [Math.PI / 2, 0, 0] });
    W.col.add({ type: 'box', x: bx, z: bz, hx: 0.9, hz: 0.9, y0: y - 1, y1: y + 1.3 });
    game.interactions.add({ id: 'balloon', pos: { x: bx, y, z: bz + 1.9 }, r: 2.4, prio: 0.4, label: (p) => (this.ride ? null : `🎈 Take a balloon ride · ${fmtMoney(FARE)}`), act: (p) => this.board(p) });
    for (const slot of [0, 1]) game.interactions.add({ id: 'balloon_land' + slot, pos: () => { const r = this.ride, p = r && r.riders.find((q) => q.slot === slot); return p ? p.pos : null; }, r: 3, prio: 4, label: (p) => (p.slot === slot && this.ride && this.ride.d > 20 ? 'Ask to land (end the ride)' : null), act: () => this.land() });
    // arc-length table over a Catmull-Rom path through the route
    this.pts = []; let len = 0; const P = (i) => ROUTE[Math.max(0, Math.min(ROUTE.length - 1, i))];
    for (let i = 0; i < ROUTE.length - 1; i++) for (let k = 0; k < 24; k++) {
      const t = k / 24, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      const cr = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t * t * t);
      const q = { x: cr(0), z: cr(1), h: Math.max(0, cr(2)), seg: i };
      if (this.pts.length) { const l = this.pts[this.pts.length - 1]; len += Math.hypot(q.x - l.x, q.z - l.z, q.h - l.h); }
      q.d = len; this.pts.push(q);
    }
    this.len = len;
  }
  board(p) {
    const g = this.game; if (this.ride) return;
    if (g.state.funds < FARE) { g.toast(p, `A ride is ${fmtMoney(FARE)}.`); return; }
    g.state.funds -= FARE;
    const riders = [p], q = g.partnerOf && g.partnerOf(p);
    if (q && q.loc === 'world' && q.mode === 'foot' && !q.dialog && !q.menuOpen && q.pos.distanceTo(p.pos) < 7) riders.push(q); // not someone mid-shop or in their menu
    for (const r of riders) { if (g.emotes) g.emotes.stop(r); if (r.court) r.court.end('left'); r.emote = 'balloon'; r.vel.set(0, 0, 0); }
    this.ride = { riders, d: 0, said: {} };
    g.audio.sfx('chime'); g.banner(null, '🎈 Up we go', 'Hold on to the basket. Look around with the camera – the whole valley is down there.');
  }
  land() {
    const g = this.game, r = this.ride; if (!r) return; this.ride = null;
    const [bx, bz] = COMMONS.balloon;
    r.riders.forEach((p, i) => { p.emote = null; p.teleport(bx + (i ? 1.2 : -0.6), this.y0 + 0.2, bz + 2.6, 'world', 0); });
    this.g.position.set(bx, this.y0, bz);
    if (r.d > this.len * 0.9) { g.audio.sfx('discover'); g.toast(null, '🎈 Back on the grass. What a view.'); if (g.cozy) g.cozy.tick('balloon'); const st = g.state.park || (g.state.park = {}); st.flights = (st.flights || 0) + 1; }
  }
  update(dt) {
    const g = this.game, r = this.ride; this.t += dt;
    const [bx, bz] = COMMONS.balloon;
    this.flame.visible = !!r && Math.sin(this.t * 7) > -0.3;
    if (!r) { this.g.position.y = this.y0 + 0.25 + Math.sin(this.t * 0.9) * 0.12; this.g.rotation.y = Math.sin(this.t * 0.3) * 0.2; return; }
    if (r.riders.some((p) => p.loc !== 'world' || p.emote !== 'balloon')) { this.land(); return; }
    const ease = Math.min(1, r.d / 20 + 0.15, (this.len - r.d) / 20 + 0.1);
    r.d += SPEED * ease * dt;
    if (r.d >= this.len) { this.land(); return; }
    let i = 0; while (i < this.pts.length - 2 && this.pts[i + 1].d < r.d) i++;
    const a = this.pts[i], b = this.pts[i + 1], t = (r.d - a.d) / Math.max(1e-4, b.d - a.d);
    const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, hgt = a.h + (b.h - a.h) * t;
    const y = Math.max(this.y0 + hgt, g.world.height(x, z) + Math.min(14, hgt)) + Math.sin(this.t * 0.8) * 0.15;
    this.g.position.set(x, y, z); this.g.rotation.y += dt * 0.06;
    r.riders.forEach((p, k) => {
      const ox = Math.sin(this.g.rotation.y + k * Math.PI) * 0.38, oz = Math.cos(this.g.rotation.y + k * Math.PI) * 0.38;
      p.pos.set(x + ox, y + 0.37, z + oz); p.vel.set(0, 0, 0); p.grounded = true; p.ch.root.position.copy(p.pos);
    });
    const say = ROUTE[a.seg + 1]; if (say && say[3] && !r.said[a.seg] && t > 0.6) { r.said[a.seg] = true; g.toast(null, `🎈 ${say[3]}`); }
  }
}
