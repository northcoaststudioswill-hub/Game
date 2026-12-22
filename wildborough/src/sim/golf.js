// Mini-golf at the community park: six holes on the putting green east of the animal park.
// Stand behind your ball (it goes away from you), press Interact to start the power bar and again to putt.
// Each player has their own ball, so two can play a round side by side.
import * as THREE from 'three';
import { COMMONS } from '../world/layout.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { fmtMoney } from '../core/util.js';

const R = 0.085, MAXS = 8, FEE = 5;
// rects/blocks are [x0, z0, x1, z1] in course coordinates; a block with `slide` moves along z by ±amp
export const HOLES = [
  { name: 'The Straight', par: 2, color: 'mint', rects: [[0, 0, 2.6, 9]], tee: [1.3, 8], cup: [1.3, 1.1], blocks: [] },
  { name: 'The Brick', par: 2, color: 'sage', rects: [[4, 0, 6.6, 9]], tee: [5.3, 8], cup: [5.3, 1.1], blocks: [[4.85, 4.1, 5.75, 4.9]] },
  { name: 'Dog-leg', par: 3, color: 'mint', rects: [[8, 0, 10.6, 9], [8, 0, 14, 2.6]], tee: [9.3, 8], cup: [13, 1.3], blocks: [] },
  { name: 'The Shuttle', par: 3, color: 'sage', rects: [[0, 11, 9, 13.6]], tee: [8, 12.3], cup: [1, 12.3], blocks: [[4.2, 11.9, 4.8, 12.7, { slide: 0.6, speed: 1.5 }]] },
  { name: 'Zig-zag', par: 3, color: 'mint', rects: [[11, 11, 13.6, 20.6]], tee: [12.3, 19.6], cup: [12.3, 12], blocks: [[11, 13.9, 12.6, 14.5], [12, 16.9, 13.6, 17.5]] },
  { name: 'The Hairpin', par: 4, color: 'sage', rects: [[0, 15.4, 9, 20.6]], tee: [1, 16.5], cup: [1, 19.5], blocks: [[0, 17.7, 6.6, 18.3]] },
];
export const GOLF_PAR = HOLES.reduce((a, h) => a + h.par, 0);

export class Golf {
  static HOLES = HOLES;
  constructor(game) {
    this.game = game; this.rounds = {}; this.t = 0;
    const [ox, oz] = COMMONS.golf, W = game.world, y = this.y = W.height(ox + 7, oz + 10) + 0.02;
    this.ox = ox; this.oz = oz;
    const root = group(game.scene, { p: [ox, y, oz], name: 'golf' });
    HOLES.forEach((h, hi) => {
      const felt = M('felt', h.color === 'mint' ? '#7FB98F' : '#93B56C'), wall = M('wood', 'clay'), cap = M('enamel', 'cream');
      for (const [x0, z0, x1, z1] of h.rects) part(root, roundedBox(x1 - x0, 0.05, z1 - z0, 0.01), felt, { p: [(x0 + x1) / 2, 0.03 + hi * 0.0004, (z0 + z1) / 2], cast: false });
      for (const [x0, z0, x1, z1] of h.rects) W.col.add({ type: 'box', x: ox + (x0 + x1) / 2, z: oz + (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0: y - 1, y1: y + 0.055, walkable: true, ghost: true });
      const inside = (x, z) => h.rects.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
      // kerbs along the outline of the union of rectangles
      for (const [x0, z0, x1, z1] of h.rects) for (const [ax, az, bx, bz, nx, nz] of [[x0, z0, x1, z0, 0, -1], [x0, z1, x1, z1, 0, 1], [x0, z0, x0, z1, -1, 0], [x1, z0, x1, z1, 1, 0]]) {
        const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 0.2); let run = null;
        for (let k = 0; k <= n; k++) {
          const t = (k + 0.5) / n, px = ax + (bx - ax) * t, pz = az + (bz - az) * t, open = k < n && !inside(px + nx * 0.1, pz + nz * 0.1);
          if (open && run === null) run = k;
          if (!open && run !== null) { const a = run / n, b2 = k / n, cx = ax + (bx - ax) * (a + b2) / 2, cz = az + (bz - az) * (a + b2) / 2, l = len * (b2 - a) + 0.14; part(root, roundedBox(nx ? 0.14 : l, 0.19, nx ? l : 0.14, 0.03), wall, { p: [cx + nx * 0.07, 0.085, cz + nz * 0.07] }); part(root, roundedBox(nx ? 0.18 : l + 0.04, 0.045, nx ? l + 0.04 : 0.18, 0.02), cap, { p: [cx + nx * 0.07, 0.195, cz + nz * 0.07], cast: false }); run = null; }
        }
      }
      h.meshes = h.blocks.map(([x0, z0, x1, z1]) => part(root, roundedBox(x1 - x0, 0.26, z1 - z0, 0.05), M('wood', hi % 2 ? 'coral' : 'mustard'), { p: [(x0 + x1) / 2, 0.15, (z0 + z1) / 2] }));
      // the cup's rim, a numbered marker by each tee, and the tee mat
      part(root, torus(0.145, 0.018, 6, 24), M('porcelain', 'white'), { p: [h.cup[0], 0.064, h.cup[1]], r: [Math.PI / 2, 0, 0], cast: false });
      part(root, cyl(0.13, 0.13, 0.012, 20), M('ink'), { p: [h.cup[0], 0.062, h.cup[1]], cast: false });
      part(root, cyl(0.012, 0.012, 1.1, 6), M('brass'), { p: [h.cup[0], 0.6, h.cup[1]] });
      for (const [dx, dy, w2, h2] of [[0.1, 1.03, 0.18, 0.24], [0.24, 1.03, 0.12, 0.17], [0.33, 1.03, 0.08, 0.1]]) part(root, roundedBox(w2, h2, 0.014, 0.006), M('enamel', 'coral'), { p: [h.cup[0] + dx, dy, h.cup[1]], cast: dx < 0.2 }); part(root, sphere(0.03, 8, 6), M('brass'), { p: [h.cup[0], 1.16, h.cup[1]], cast: false });
      part(root, roundedBox(0.72, 0.012, 0.72, 0.005), M('felt', '#3E7A5C'), { p: [h.tee[0], 0.06, h.tee[1]], cast: false }); part(root, cyl(0.06, 0.06, 0.012, 14), M('porcelain', 'white'), { p: [h.tee[0], 0.068, h.tee[1]], cast: false });
      { const [x0, z0, x1, z1] = h.rects[0], mx = h.tee[0] - x0 < x1 - h.tee[0] ? x0 - 0.4 : x1 + 0.4, mz = h.tee[1]; part(root, cyl(0.03, 0.035, 0.5, 8), M('wood', 'clay'), { p: [mx, 0.25, mz] }); part(root, cyl(0.17, 0.17, 0.05, 20), M('enamel', 'midnight'), { p: [mx, 0.58, mz], r: [Math.PI / 2, 0, 0] }); part(root, torus(0.17, 0.02, 6, 20), M('brass'), { p: [mx, 0.58, mz], cast: false }); for (const sd of [-1, 1]) for (let k = 0; k <= hi; k++) part(root, sphere(0.024, 8, 6), M('porcelain', 'white'), { p: [mx + ((k % 3) - Math.min(hi, 2) / 2 + (hi > 2 && k > 2 ? (2 - (hi - 3)) / 2 : 0)) * 0.085, 0.58 + (hi > 2 ? (k < 3 ? 0.045 : -0.045) : 0), mz + sd * 0.028], cast: false }); }
    });
    // sign + putter rack at the entrance
    const sx = this.sx = ox - 1.6, sz = this.sz = oz + 6.2;
    const sign = group(game.scene, { p: [sx, y, sz] });
    part(sign, cyl(0.05, 0.06, 1.5, 8), M('enamel', 'midnight'), { p: [0, 0.75, 0] }); part(sign, roundedBox(0.06, 0.6, 1.0, 0.08), M('enamel', 'pine'), { p: [0, 1.6, 0] }); part(sign, sphere(0.1, 10, 8), M('porcelain', 'white'), { p: [-0.05, 1.62, 0] });
    W.col.add({ type: 'circle', x: sx, z: sz, r: 0.2, y0: y - 1, y1: y + 2 });
    game.interactions.add({ id: 'golf_sign', pos: { x: sx - 0.8, y, z: sz }, r: 2.3, prio: 0.4, label: (p) => (this.rounds[p.slot] ? '⛳ Hand in your putter (end the round)' : `⛳ Play mini-golf · ${fmtMoney(FEE)}`), act: (p) => (this.rounds[p.slot] ? this.end(p, true) : this.menu(p)) });
    for (const slot of [0, 1]) game.interactions.add({ id: 'golf_putt' + slot, pos: () => { const r = this.rounds[slot]; return r && !r.moving ? { x: ox + r.x, y, z: oz + r.z } : null; }, r: 2.4, prio: 3,
      label: (p) => { const r = this.rounds[slot]; return p.slot !== slot || !r ? null : r.charge !== null ? 'Hit!' : 'Putt (stand behind the ball)'; }, act: (p) => this.putt(p) });
  }
  get data() { const st = this.game.state; const d = st.park || (st.park = {}); d.golf = d.golf || { best: 0, rounds: 0, aces: 0, paid: -1 }; return d.golf; }
  menu(p) {
    const g = this.game, d = this.data;
    p.dialog = { kind: 'shop', title: 'Mini-golf', sub: `Par ${GOLF_PAR}${d.best ? ` · best ${d.best}` : ''}`, sel: 0, text: 'Six holes. Stand behind your ball – it goes away from you. Press Interact to start the power bar, and again to putt. Finish at par or better for a prize.', options: [
      { label: `⛳ Play a round · ${fmtMoney(FEE)}`, disabled: g.state.funds < FEE, fn: () => { g.state.funds -= FEE; g.dialogue.close(p); this.start(p); } }, { label: 'Not now', fn: () => g.dialogue.close(p) }] };
  }
  start(p) {
    const ball = part(this.game.scene, sphere(R, 12, 10), M('porcelain', p.slot ? 'butter' : 'white', 'golfball'), {});
    const aim = new THREE.Mesh(roundedBox(0.05, 0.01, 1, 0.004), new THREE.MeshBasicMaterial({ color: '#FFF3B0', transparent: true, opacity: 0.85, depthWrite: false })); this.game.scene.add(aim);
    this.rounds[p.slot] = { p, hole: 0, strokes: 0, card: [], x: 0, z: 0, vx: 0, vz: 0, moving: false, charge: null, ball, aim, wait: 0 };
    p.sportProp = 'putter'; this.tee(p.slot);
    this.game.audio.sfx('chime'); this.game.toast(p, `⛳ Hole 1: ${HOLES[0].name} · par ${HOLES[0].par}`);
  }
  tee(slot) { const r = this.rounds[slot], h = HOLES[r.hole]; r.x = h.tee[0] + (slot ? 0.25 : 0); r.z = h.tee[1]; r.vx = r.vz = 0; r.moving = false; r.charge = null; r.strokes = 0; }
  end(p, quit) {
    const r = this.rounds[p.slot]; if (!r) return;
    this.game.scene.remove(r.ball); this.game.scene.remove(r.aim); delete this.rounds[p.slot]; p.sportProp = null;
    if (quit) this.game.toast(p, '⛳ Round abandoned.');
  }
  dir(r) { const p = r.p, dx = this.ox + r.x - p.pos.x, dz = this.oz + r.z - p.pos.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d, d]; }
  putt(p) {
    const r = this.rounds[p.slot]; if (!r || r.moving) return;
    if (r.charge === null) { r.charge = 0; return; }
    const pw = 0.5 - 0.5 * Math.cos(r.charge * 3.4), sp = 1.2 + pw * 9.5, [dx, dz] = this.dir(r);
    r.vx = dx * sp; r.vz = dz * sp; r.moving = true; r.charge = null; r.strokes++;
    p.anim.play('attack', 0.45); this.game.audio.sfx('tick', p.pos);
  }
  holeOut(r) {
    const g = this.game, p = r.p, h = HOLES[r.hole], d = this.data, s = r.strokes, diff = s - h.par;
    r.card.push(s);
    const word = s === 1 ? 'Hole in one!' : diff <= -2 ? 'Eagle!' : diff === -1 ? 'Birdie!' : diff === 0 ? 'Par.' : diff === 1 ? 'Bogey.' : `${s} strokes.`;
    if (s === 1) { d.aces++; g.state.funds += 15; p.anim.play('celebrate', 1.5); }
    g.audio.sfx(diff <= 0 ? 'discover' : 'pickup'); g.toast(p, `⛳ ${h.name}: ${word}${s === 1 ? ` +${fmtMoney(15)}` : ''}`);
    r.hole++;
    if (r.hole < HOLES.length) { this.tee(p.slot); g.toast(p, `Hole ${r.hole + 1}: ${HOLES[r.hole].name} · par ${HOLES[r.hole].par}`); return; }
    const total = r.card.reduce((a, b) => a + b, 0), under = total <= GOLF_PAR;
    let pay = 0; if (under) { pay = d.paid === g.state.day ? 12 : 40; d.paid = g.state.day; g.state.funds += pay; }
    const best = !d.best || total < d.best; if (best) d.best = total; d.rounds++;
    g.banner(p, `⛳ ${total} strokes`, `${r.card.join(' · ')} · par ${GOLF_PAR}${under ? ` · at par or better: +${fmtMoney(pay)}` : ''}${best ? ' · a new personal best' : ''}`);
    if (g.cozy) g.cozy.tick('golf');
    this.end(p, false);
  }
  update(dt) {
    const g = this.game; this.t += dt;
    // sliding blocks move even when nobody plays (cheap)
    for (const h of HOLES) h.blocks.forEach((b, i) => { const o = b[4]; if (o && o.slide) { o.off = Math.sin(this.t * o.speed) * o.slide; h.meshes[i].position.z = (b[1] + b[3]) / 2 + o.off; } });
    for (const slot of Object.keys(this.rounds)) {
      const r = this.rounds[slot], p = r.p, h = HOLES[r.hole];
      if (p.loc !== 'world' || Math.hypot(p.pos.x - (this.ox + 7), p.pos.z - (this.oz + 10)) > 34) { this.end(p, true); continue; }
      if (r.charge !== null) { r.charge += dt; if (Math.hypot(p.pos.x - this.ox - r.x, p.pos.z - this.oz - r.z) > 3) r.charge = null; }
      // a sliding block shoves the ball out of its way
      for (const [x0, z0, x1, z1, o] of h.blocks) if (o && o.slide && r.x > x0 - R && r.x < x1 + R && r.z > z0 + o.off - R && r.z < z1 + o.off + R) {
        const mid = (z0 + z1) / 2 + o.off, side = r.z > mid ? 1 : -1; r.z = side > 0 ? z1 + o.off + R + 0.01 : z0 + o.off - R - 0.01; r.vz = side * 1.6; r.moving = true;
      }
      if (r.moving) {
        const ok = (x, z) => h.rects.some(([x0, z0, x1, z1]) => x > x0 + R && x < x1 - R && z > z0 + R && z < z1 - R) && !h.blocks.some(([x0, z0, x1, z1, o]) => { const f = o && o.off ? o.off : 0; return x > x0 - R && x < x1 + R && z > z0 + f - R && z < z1 + f + R; });
        let rem = dt; const sp0 = Math.hypot(r.vx, r.vz), steps = Math.max(1, Math.ceil(sp0 * dt / 0.05));
        for (let k = 0; k < steps; k++) {
          const st = rem / (steps - k); rem -= st;
          const nx = r.x + r.vx * st; if (ok(nx, r.z)) r.x = nx; else { r.vx *= -0.78; g.audio.sfx('tick'); }
          const nz = r.z + r.vz * st; if (ok(r.x, nz)) r.z = nz; else { r.vz *= -0.78; }
          const dc = Math.hypot(r.x - h.cup[0], r.z - h.cup[1]), sp = Math.hypot(r.vx, r.vz);
          if (dc < 0.15 && sp < 5.5) { r.moving = false; r.vx = r.vz = 0; this.holeOut(r); break; }
          if (dc < 0.3 && sp < 2) { r.vx += (h.cup[0] - r.x) * 6 * st; r.vz += (h.cup[1] - r.z) * 6 * st; } // the lip pulls a slow ball in
        }
        if (!this.rounds[slot] || !r.moving) continue;
        const sp = Math.hypot(r.vx, r.vz), ns = Math.max(0, sp * (1 - 0.55 * dt) - 0.9 * dt);
        if (ns < 0.06) { r.vx = r.vz = 0; r.moving = false; if (r.strokes >= MAXS) { g.toast(p, `That's ${MAXS}. Pick it up – on to the next.`); this.holeOut(r); continue; } }
        else { r.vx *= ns / sp; r.vz *= ns / sp; }
      }
      r.ball.position.set(this.ox + r.x, this.y + 0.055 + R, this.oz + r.z);
      const [dx, dz, d] = this.dir(r), show = !r.moving && d < 3.2;
      r.aim.visible = show;
      if (show) { const pw = r.charge === null ? 0.25 : 0.5 - 0.5 * Math.cos(r.charge * 3.4), len = 0.5 + pw * 3; r.aim.scale.set(1, 1, len); r.aim.position.set(this.ox + r.x + dx * (len / 2 + 0.15), this.y + 0.08, this.oz + r.z + dz * (len / 2 + 0.15)); r.aim.rotation.y = Math.atan2(dx, dz); }
    }
  }
  hud(p) {
    const r = this.rounds[p.slot]; if (!r) return '';
    const h = HOLES[r.hole], tot = r.card.reduce((a, b) => a + b, 0), pw = r.charge === null ? -1 : Math.round((0.5 - 0.5 * Math.cos(r.charge * 3.4)) * 10);
    return `<div class="dn-top"><b>⛳ Hole ${r.hole + 1}/${HOLES.length}</b><span>${h.name} · par ${h.par}</span><span>strokes ${r.strokes}</span><span>total ${tot}</span></div><div class="dn-row"><span class="dn-tk ${pw < 0 ? 'dim' : ''}">${pw < 0 ? (r.moving ? '…' : 'Stand behind the ball · Interact for power, again to putt') : 'Power ' + '▮'.repeat(pw) + '▯'.repeat(10 - pw)}</span></div>`;
  }
}
