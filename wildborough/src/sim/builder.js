// Build mode: either player can place decorations and toys anywhere outdoors, snapped to a half-metre grid.
// A translucent ghost shows the piece in front of you (green fits, red doesn't, with the reason).
// Everything is saved in state.build.placed and rebuilt on load; picking a piece back up refunds it.
import * as THREE from 'three';
import { PLACEABLES, BUILD_LIMIT as BASE_LIMIT } from '../data/progression.js';
import { createProp } from '../gen/props.js';
import { PROP_COLLIDE } from '../world/world.js';
import { Toys } from './toys.js';
import { clamp, fmtMoney } from '../core/util.js';

const limit = (g) => BASE_LIMIT + (g.skills && g.skills.any('architect') ? 80 : 0);
export const ORDER = Object.keys(PLACEABLES);
const STEP = Math.PI / 4;
const okMat = new THREE.MeshBasicMaterial({ color: '#7CE0A0', transparent: true, opacity: 0.45, depthWrite: false });
const badMat = new THREE.MeshBasicMaterial({ color: '#F07A6A', transparent: true, opacity: 0.45, depthWrite: false });
const pickMat = new THREE.MeshBasicMaterial({ color: '#F1D486', transparent: true, opacity: 0.35, depthWrite: false });

export class Builder {
  constructor(game) {
    this.game = game; this.root = new THREE.Group(); this.root.name = 'placed'; game.scene.add(this.root);
    this.items = new Map(); this.ramps = [];
    this.toys = new Toys(game, this);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40), okMat); this.ring.rotation.x = -Math.PI / 2;
  }
  get data() { const st = this.game.state; return st.build || (st.build = { placed: [], next: 1, best: {}, score: [0, 0] }); }
  load() {
    for (const id of [...this.items.keys()]) this.despawn(id);
    for (const rec of this.data.placed) if (PLACEABLES[rec.t]) this.spawn(rec);
    this.toys.load();
  }
  /** Height a piece rests at: terrain, or a walkable surface like the plaza tiles. */
  baseY(x, z) {
    const w = this.game.world, h = w.height(x, z);
    return Math.max(h, w.col.topAt(x, z, h + 0.35, 'world', 0)) - 0.03;
  }
  spawn(rec) {
    const def = PLACEABLES[rec.t], g = this.game, col = g.world.col;
    const y = this.baseY(rec.x, rec.z);
    const obj = createProp(def.prop, def.cfg || {});
    obj.position.set(rec.x, y, rec.z); obj.rotation.y = rec.rot; this.root.add(obj);
    const it = { rec, def, obj, y, cols: [] };
    for (const c of this.colliders(rec, def, y)) { c.placed = rec.id; it.cols.push(col.add(c)); }
    if (rec.t === 'ramp') this.ramps.push(it);
    this.items.set(rec.id, it);
    this.toys.added(it);
    return it;
  }
  despawn(id) {
    const it = this.items.get(id); if (!it) return;
    this.toys.removed(it);
    for (const c of it.cols) this.game.world.col.remove(c);
    it.obj.parent && it.obj.parent.remove(it.obj);
    this.ramps = this.ramps.filter((r) => r !== it);
    this.items.delete(id);
  }
  colliders(rec, def, y) {
    const { x, z, rot } = rec, out = [], c = Math.cos(rot), s = Math.sin(rot);
    const at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    switch (rec.t) {
      case 'bouncePad': out.push({ type: 'circle', x, z, r: 1.0, y0: y - 1, y1: y + 0.27, walkable: true }); break;
      case 'ramp': {
        out.push({ type: 'box', x, z, hx: 1.3, hz: 2.1, rot, y0: y - 1, y1: y + 1.25, walkable: true, ghost: true, ramp: { lo: y, hi: y + 1.25, len: 3.95 } });
        const [bx, bz] = at(0, 1.98); out.push({ type: 'box', x: bx, z: bz, hx: 1.3, hz: 0.12, rot, y0: y - 1, y1: y + 0.55 });
        break;
      }
      case 'raceRing': for (const sx of [-2.25, 2.25]) { const [px, pz] = at(sx, 0); out.push({ type: 'circle', x: px, z: pz, r: 0.12, y0: y - 1, y1: y + 2.3 }); } break;
      case 'goal': {
        for (const sx of [-2.2, 2.2]) { const [px, pz] = at(sx, -0.8); out.push({ type: 'box', x: px, z: pz, hx: 0.08, hz: 0.85, rot, y0: y - 1, y1: y + 2.2 }); }
        const [bx, bz] = at(0, -1.6); out.push({ type: 'box', x: bx, z: bz, hx: 2.2, hz: 0.08, rot, y0: y - 1, y1: y + 0.6 });
        break;
      }
      case 'campfire': out.push({ type: 'circle', x, z, r: 0.75, y0: y - 1, y1: y + 0.5 }); for (const sx of [-1.55, 1.55]) { const [px, pz] = at(sx, 0); out.push({ type: 'box', x: px, z: pz, hx: 0.2, hz: 0.65, rot, y0: y - 1, y1: y + 0.36, walkable: true }); } break;
      case 'birdFeeder': out.push({ type: 'circle', x, z, r: 0.16, y0: y - 1, y1: y + 2.3 }); break;
      case 'fireworks': out.push({ type: 'box', x, z, hx: 0.56, hz: 0.42, rot, y0: y - 1, y1: y + 0.45, walkable: true }); break;
      case 'ball': case 'steppingStones': break;
      case 'swingSeat': for (const sx of [-1.35, 1.35]) { const [px, pz] = at(sx, 0); out.push({ type: 'box', x: px, z: pz, hx: 0.1, hz: 0.75, rot, y0: y - 1, y1: y + 2.4 }); } out.push({ type: 'box', x, z, hx: 1.2, hz: 0.35, rot, y0: y - 1, y1: y + 0.6, seat: true }); break;
      case 'washline': for (const sx of [-2, 2]) { const [px, pz] = at(sx, 0); out.push({ type: 'circle', x: px, z: pz, r: 0.08, y0: y - 1, y1: y + 2.1 }); } break;
      case 'hammock': for (const sx of [-1.75, 1.75]) { const [px, pz] = at(sx, 0); out.push({ type: 'circle', x: px, z: pz, r: 0.12, y0: y - 1, y1: y + 2 }); } break;
      case 'picnicTable': out.push({ type: 'box', x, z, hx: 0.95, hz: 0.95, rot, y0: y - 1, y1: y + 0.8, seat: true }); break;
      case 'telescope': out.push({ type: 'circle', x, z, r: 0.3, y0: y - 1, y1: y + 1.7 }); break;
      case 'wishingWell': out.push({ type: 'circle', x, z, r: 0.88, y0: y - 1, y1: y + 0.8 }); break;
      case 'windChime': out.push({ type: 'circle', x, z, r: 0.1, y0: y - 1, y1: y + 2.1 }); break;
      case 'birdbath': out.push({ type: 'circle', x, z, r: 0.5, y0: y - 1, y1: y + 0.98 }); break;
      case 'stringLights': for (const sx of [-2.2, 2.2]) { const [px, pz] = at(sx, 0); out.push({ type: 'circle', x: px, z: pz, r: 0.1, y0: y - 1, y1: y + 2.5 }); } break;
      case 'gazebo': out.push({ type: 'circle', x, z, r: 2.4, y0: y - 1, y1: y + 0.18, walkable: true }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 8; out.push({ type: 'circle', x: x + Math.sin(a + rot) * 2.1, z: z + Math.cos(a + rot) * 2.1, r: 0.12, y0: y - 1, y1: y + 2.7 }); if (i) out.push({ type: 'box', x: x + Math.sin(b + rot) * 1.95, z: z + Math.cos(b + rot) * 1.95, hx: 0.75, hz: 0.06, rot: rot + b + Math.PI / 2, y0: y - 1, y1: y + 0.9 }); } break;
      default: {
        const pc0 = PROP_COLLIDE[def.prop]; if (!pc0) break;
        const cfg = def.cfg || {};
        const pc = cfg.len && (def.prop === 'hedge' || def.prop === 'flowerbed') ? [pc0[0], cfg.len / 2, def.prop === 'flowerbed' ? (cfg.wid || 1.1) / 2 : pc0[2], pc0[3]] : pc0;
        const walk = ['crate', 'bench', 'planter', 'flowerbed', 'streetTree', 'cafeTable'].includes(def.prop);
        out.push(pc[0] === 'circle' ? { type: 'circle', x, z, r: pc[1], y0: y - 1, y1: y + pc[2], walkable: walk } : { type: 'box', x, z, hx: pc[1], hz: pc[2], rot, y0: y - 1, y1: y + pc[3], walkable: walk });
      }
    }
    return out;
  }
  /** Top of any placed ramp under (x,z) for vehicles (they don't use the walkable surfaces). */
  rampTop(x, z, y) {
    let best = -Infinity;
    for (const it of this.ramps) {
      const c = it.cols[0], dx = x - c.x, dz = z - c.z;
      if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue;
      const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
      if (Math.abs(lx) > c.hx || Math.abs(lz) > c.hz) continue;
      const top = c.ramp.lo + clamp((lz + c.hz) / c.ramp.len, 0, 1) * (c.ramp.hi - c.ramp.lo);
      if (top <= y + 0.9 && top > best) best = top;
    }
    return best;
  }

  // ------------------------------------------------------------ build mode per player
  open(p) {
    const g = this.game;
    const hd = g.houses && g.houses.decorAt(p.loc); if (hd) return hd.open(p);
    if (p.loc !== 'world') { g.toast(p, 'Build mode works outdoors and in your homes.'); return; }
    if (p.mode !== 'foot') { g.toast(p, 'Hop out first.'); return; }
    if (p.dialog) g.dialogue.close(p); if (p.menuOpen) g.device.close(p);
    const last = this.data.last && this.data.last[p.slot];
    p.build = { idx: Math.max(0, ORDER.indexOf(last)), rot: Math.round(p.yaw / STEP) * STEP, ghost: null, gkey: '', x: 0, z: 0, why: null, target: null };
    p.uiGrace = 0.25;
    this.makeGhost(p);
    g.audio.sfx('click');
    if (!this.data.seen) { this.data.seen = true; g.banner(p, '🔨 Build mode', 'Place toys and decorations anywhere outdoors. Everything you pick up is refunded.'); }
  }
  close(p) {
    const b = p.build; if (!b) return;
    if (b.ghost) b.ghost.parent && b.ghost.parent.remove(b.ghost);
    if (b.mark) b.mark.parent && b.mark.parent.remove(b.mark);
    p.build = null; p.uiGrace = 0.25;
  }
  def(p) { return PLACEABLES[ORDER[p.build.idx]]; }
  /** Price after perks (one Builder with Bulk buyer discounts for both). */
  cost(def) { const g = this.game; return Math.round(def.cost * (g.skills && g.skills.any('bulk') ? 0.85 : 1) * (this.duo() ? 0.9 : 1)); }
  /** Both of you in build mode, close together: building together takes 10% off. */
  duo() { const ps = this.game.players.filter((p) => p && p.build && !p.build.home && p.loc === 'world'); return ps.length === 2 && Math.hypot(ps[0].pos.x - ps[1].pos.x, ps[0].pos.z - ps[1].pos.z) < 15; }
  makeGhost(p) {
    const b = p.build, t = ORDER[b.idx], def = PLACEABLES[t];
    if (b.ghost) b.ghost.parent.remove(b.ghost);
    const gh = createProp(def.prop, def.cfg || {});
    gh.traverse((o) => { if (o.isMesh) { o.material = okMat; o.castShadow = false; o.receiveShadow = false; } });
    gh.renderOrder = 2; this.game.scene.add(gh); b.ghost = gh; b.gkey = t;
    if (!b.mark) { b.mark = this.ring.clone(); this.game.scene.add(b.mark); }
    b.mark.scale.setScalar(def.r);
    (this.data.last || (this.data.last = {}))[p.slot] = t;
  }
  /** Called from Player.update while p.build is set (instead of the normal interact/tool/emote buttons). */
  control(p, pressed) {
    if (p.build.home) return this.game.houses.decorAt(p.build.house).control(p, pressed);
    const g = this.game, b = p.build;
    if (p.loc !== 'world' || p.mode === 'vehicle' || p.mode === 'ko') return this.close(p);
    if (pressed.back || pressed.menu) { this.close(p); g.toast(p, 'Build mode off.'); return; }
    if (pressed.lb || pressed.rb) { b.idx = (b.idx + (pressed.rb ? 1 : -1) + ORDER.length) % ORDER.length; this.makeGhost(p); g.audio.sfx('tick'); }
    if (pressed.left || pressed.right) { b.rot += pressed.right ? -STEP : STEP; g.audio.sfx('tick'); }
    if (pressed.down) { this.catalogue(p); return; }
    const def = this.def(p), d = 1.4 + def.r;
    b.x = Math.round((p.pos.x + Math.sin(p.yaw) * d) * 2) / 2; b.z = Math.round((p.pos.z + Math.cos(p.yaw) * d) * 2) / 2;
    b.why = this.check(ORDER[b.idx], b.x, b.z, b.rot);
    b.target = this.pickTarget(p);
    const y = this.baseY(b.x, b.z);
    b.ghost.position.set(b.x, y + 0.02, b.z); b.ghost.rotation.y = b.rot + (def.flip ? Math.PI : 0);
    const m = b.why ? badMat : okMat;
    if (b.ghost.userData.m !== m) { b.ghost.traverse((o) => { if (o.isMesh) o.material = m; }); b.ghost.userData.m = m; b.mark.material = m; }
    b.ghost.visible = !b.target || !!pressed.act;
    b.mark.position.set(b.x, y + 0.06, b.z);
    if (b.target) { b.mark.position.set(b.target.rec.x, b.target.y + 0.06, b.target.rec.z); b.mark.scale.setScalar(b.target.def.r); b.mark.material = pickMat; b.ghost.userData.m = null; }
    else b.mark.scale.setScalar(def.r);
    if (pressed.act) this.place(p);
    if (pressed.tool && b.target) this.pickUp(p, b.target);
  }
  catalogue(p) {
    const g = this.game, b = p.build;
    const opts = ORDER.map((t, i) => { const d = PLACEABLES[t]; return { label: `${d.icon} ${d.name} · ${fmtMoney(this.cost(d))}`, hint: d.desc || `${d.name} – decoration.`, fn: () => { g.dialogue.close(p); if (p.build) { b.idx = i; this.makeGhost(p); } } }; });
    opts.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Build', sub: `${this.data.placed.length}/${limit(g)} placed · ${fmtMoney(g.state.funds)}`, text: 'Pick something to place. Toys come first.', sel: b.idx, options: opts };
  }
  /** Why a piece can't go here, or null if it fits. */
  check(t, x, z, rot) {
    const g = this.game, w = g.world, def = PLACEABLES[t];
    if (this.data.placed.length >= limit(g)) return 'Build limit reached – pick something up first';
    if (g.state.funds < this.cost(def)) return `Needs ${fmtMoney(this.cost(def))}`;
    if (Math.abs(x) > 236 || Math.abs(z) > 236) return 'Too close to the edge of the valley';
    const h = w.height(x, z);
    if (h < 0.1) return 'Too wet here';
    const n = w.terrain.normal(x, z, this._n || (this._n = new THREE.Vector3()));
    if (n.y < 0.84) return 'Too steep';
    if (!def.roads && w.terrain.isRoad(x, z)) return 'Keep the road clear';
    const r = def.r * 0.85;
    for (const c of w.col.near(x, z, r + 6, 'world')) {
      if (c.ghost && !c.placed) continue;
      if (c.type === 'circle') { if (Math.hypot(x - c.x, z - c.z) < c.r + r) return 'Something is in the way'; continue; }
      const dx = x - c.x, dz = z - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
      const ex = lx - clamp(lx, -c.hx, c.hx), ez = lz - clamp(lz, -c.hz, c.hz);
      if (Math.hypot(ex, ez) < r) return 'Something is in the way';
    }
    for (const it of this.items.values()) if (Math.hypot(it.rec.x - x, it.rec.z - z) < (def.r + it.def.r) * 0.8) return 'Too close to your other things';
    for (const [id, it] of g.interactions.items) if (it.loc === 'world' && id.startsWith('door_')) { const q = it.pos(); if (Math.hypot(q.x - x, q.z - z) < 2.6 + def.r) return 'Keep the doorway clear'; }
    for (const v of g.vehicles.list) if (Math.hypot(v.x - x, v.z - z) < v.spec.radius + def.r) return 'A vehicle is parked here';
    for (const p of g.players) if (p && p.loc === 'world' && Math.hypot(p.pos.x - x, p.pos.z - z) < def.r + 0.3 && t !== 'bouncePad') return 'Step back a little';
    return null;
  }
  pickTarget(p) {
    const b = p.build; let best = null, bd = 1e9;
    for (const it of this.items.values()) {
      const d = Math.min(Math.hypot(it.rec.x - b.x, it.rec.z - b.z) - it.def.r, Math.hypot(it.obj.position.x - p.pos.x, it.obj.position.z - p.pos.z) - it.def.r - 1.2);
      if (d < 0.6 && d < bd) { bd = d; best = it; }
    }
    return best;
  }
  place(p) {
    const g = this.game, b = p.build, t = ORDER[b.idx], def = PLACEABLES[t];
    if (b.target) { g.toast(p, `Pick up the ${b.target.def.name} first ([tool]), or step away from it.`); return; }
    if (b.why) { g.toast(p, b.why); g.audio.sfx('bump', p.pos); return; }
    const data = this.data, rec = { id: data.next++, t, x: b.x, z: b.z, rot: (((b.rot + (def.flip ? Math.PI : 0)) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), by: p.slot };
    data.placed.push(rec);
    const price = this.cost(def); rec.paid = price; g.state.funds -= price;
    const it = this.spawn(rec);
    it.obj.scale.setScalar(0.01); it.pop = 0;
    g.audio.sfx('build', it.obj.position); g.input.rumble(p.source, 0.2, 70);
    p.anim.play('interact', 0.4);
    g.toast(p, `${def.icon} ${def.name} placed · −${fmtMoney(price)}`, 'money');
    const firsts = data.firsts || (data.firsts = {}); p.rec.xp.builder = (p.rec.xp.builder || 0) + (firsts[t] ? 1 : 3); firsts[t] = 1;
    g.bus.emit('placed', t);
    const q = g.partnerOf && g.partnerOf(p); if (q && (q.loc !== 'world' || Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) > 40)) g.toast(q, `🔨 ${p.name} built a ${def.name.toLowerCase()}.`);
  }
  pickUp(p, it) {
    const g = this.game, data = this.data;
    data.placed = data.placed.filter((r) => r !== it.rec);
    this.despawn(it.rec.id);
    const back = it.rec.paid ?? it.def.cost; g.state.funds += back;
    g.audio.sfx('pickup', it.obj.position); p.anim.play('interact', 0.4);
    g.toast(p, `${it.def.icon} ${it.def.name} picked up · +${fmtMoney(back)}`, 'money');
  }
  /** HUD prompt for a player in build mode. */
  hint(p) {
    if (p.build.home) return this.game.houses.decorAt(p.build.house).hint(p);
    const b = p.build, def = this.def(p);
    const head = b.target ? `<span class="bm-item">✋ ${b.target.def.name}</span> [tool] pick up (+${fmtMoney(b.target.rec.paid ?? b.target.def.cost)})`
      : `<span class="bm-item">${def.icon} ${def.name} · ${fmtMoney(this.cost(def))}</span>${b.why ? ` <span class="bm-why">${b.why}</span>` : ' [act] place'}`;
    return `${head}<small>${this.duo() ? '🤝 Building together: 10% off · ' : ''}[swap] change · [left][right] turn · [down] catalogue · [back] done</small>`;
  }
  update(dt) {
    for (const it of this.items.values()) if (it.pop !== undefined) { it.pop = Math.min(1, it.pop + dt * 4); const t = it.pop - 1; it.obj.scale.setScalar(Math.max(0.01, 1 + 2.7 * t * t * t + 1.7 * t * t)); if (it.pop >= 1) it.pop = undefined; }
    for (const p of this.game.players) if (p && p.build && !p.build.home && (p.menuOpen || p.photo || p.loc !== 'world')) this.close(p);
    this.toys.update(dt);
  }
}
