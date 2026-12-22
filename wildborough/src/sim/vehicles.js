// Vehicles: arcade handling over the heightfield, seats for both players, expressive suspension,
// purchase/ownership, paint + upgrades, cargo, and a simple autopilot for hired drivers.
import * as THREE from 'three';
import { createVehicle, VEHICLE_TYPES } from '../gen/vehicle.js';
import { SPAWN } from '../world/layout.js';
import { ROAD_POINTS } from '../world/terrain.js';
import { clamp, damp, dampAngle, wrapAngle, lerp } from '../core/util.js';

export const PAINTS = ['teal', 'terracotta', 'mustard', 'midnight', 'coral', 'moss', 'lilac', 'cream', 'sky', 'plum'];
let NEXT = 1;
export class Vehicles {
  constructor(game) { this.game = game; this.list = []; }
  load() {
    for (const v of this.list) { this.game.scene.remove(v.root); if (v.col) this.game.world.col.remove(v.col); }
    this.list = [];
    const saved = this.game.state.vehicles;
    const recs = saved && saved.length ? saved : SPAWN.vehicles.map((v) => ({ ...v, upgrades: {} }));
    for (const r of recs) this.spawn(r);
  }
  save() { this.game.state.vehicles = this.list.filter((v) => !v.traffic).map((v) => ({ type: v.type, x: v.x, z: v.z, rot: v.yaw, owned: v.owned, paint: v.paint, forSale: v.forSale, upgrades: v.upgrades, company: v.company })); }
  spawn(r) {
    const g = this.game;
    const v = { id: 'veh' + NEXT++, type: r.type, spec: VEHICLE_TYPES[r.type], x: r.x, z: r.z, y: g.world.height(r.x, r.z), yaw: r.rot || 0, vy: 0, speed: 0, side: 0, steer: 0,
      owned: !!r.owned, forSale: r.forSale || 0, paint: r.paint || 'teal', upgrades: r.upgrades || {}, company: !!r.company, seats: null, occ: [], pitch: 0, roll: 0, bodyP: 0, bodyR: 0, bodyPV: 0, bodyRV: 0, cargo: [], airborne: false, engine: 0 };
    this.build(v);
    // a solid box so people (and other vehicles) bump into it; you can hop up onto the roof
    v.col = g.world.col.add({ type: 'box', x: v.x, z: v.z, hx: v.spec.hw, hz: v.spec.hl, rot: v.yaw, y0: v.y - 0.2, y1: v.y + v.spec.h, loc: 'world', vehicle: v, noCam: true, walkable: v.type !== 'scooter' });
    this.list.push(v);
    g.interactions.add({ id: v.id, pos: () => ({ x: v.x, y: v.y, z: v.z }), r: v.spec.radius + 1.6, prio: -0.2,
      label: (p) => this.label(v, p), act: (p) => this.interact(v, p), acceptsCarry: true });
    return v;
  }
  remove(v) { const g = this.game; g.scene.remove(v.root); if (v.col) g.world.col.remove(v.col); g.interactions.remove(v.id); this.list = this.list.filter((o) => o !== v); }
  build(v) {
    if (v.root) this.game.scene.remove(v.root);
    const m = createVehicle({ type: v.type, paint: v.paint, trim: v.upgrades.chrome ? 'brass' : 'cream', accent: v.paint === 'mustard' ? 'terracotta' : 'mustard' });
    Object.assign(v, { root: m.root, body: m.body, wheels: m.wheels, seats: m.seats, cargoNode: m.cargo, mesh: m });
    v.occ = v.occ.length ? v.occ : m.seats.map(() => null);
    this.game.scene.add(v.root);
    this.place(v);
    this.refreshCargo(v);
    if (this.game.roadLife) this.game.roadLife.fit(v);
  }
  label(v, p) {
    if (p.mode === 'vehicle' || v.traffic) return null;
    if (p.carry) return v.owned && v.spec.cargo > v.cargo.length ? `Load cargo into ${v.spec.name}` : null;
    if (!v.owned) return v.forSale ? `Buy ${v.spec.name} – ◈${v.forSale}` : null;
    if (v.auto) return `${v.spec.name} – out on a route`;
    const free = v.occ.findIndex((o) => !o);
    if (free < 0) return null;
    if (v.cargo.length && !v.occ[0]) return `Drive ${v.spec.name} (${v.cargo.length} cargo)`;
    return free === 0 ? `Drive ${v.spec.name}` : `Ride with ${v.occ[0] ? v.occ[0].name : 'partner'}`;
  }
  buy(v, p) {
    const g = this.game; if (v.owned || !v.forSale) return; // your partner got there first
    g.addFunds(-v.forSale, `Bought the ${v.spec.name}`); v.owned = true; v.forSale = 0;
    g.banner(p, 'New wheels!', `The ${v.spec.name} is yours. Press [act] near it to drive.`); g.share(p, `${p.name} bought the ${v.spec.name}.`);
    g.bus.emit('vehicleBought', { p, v });
  }
  interact(v, p) {
    const g = this.game;
    if (v.traffic) return;
    if (p.carry) { if (v.owned && v.spec.cargo > v.cargo.length) { v.cargo.push(p.carry); p.carry = null; p.anim.stopAction('carry'); this.refreshCargo(v); g.audio.sfx('thunk', p.pos); } return; }
    if (!v.owned) {
      if (g.state.funds < v.forSale) { g.toast(p, `Not enough glints (◈${v.forSale}). Try the contract board.`); return; }
      g.dialogue.buy(p, v.spec.name, v.forSale, `Seats ${v.spec.seats}. Yours to drive, park and repaint.`, () => this.buy(v, p)); return;
    }
    if (v.auto) return;
    this.enter(v, p);
  }
  enter(v, p, seat) {
    seat = seat ?? v.occ.findIndex((o) => !o);
    if (seat < 0) return;
    v.occ[seat] = p; p.mode = 'vehicle'; p.vehicle = { veh: v, seat }; p.vel.set(0, 0, 0); p.carry = null; p.anim.stopAction('carry');
    p.anim.snap = true;
    this.game.audio.sfx('door', p.pos);
    if (seat === 0) this.game.audio.engine(true);
    this.game.bus.emit('enterVehicle', { p, v, seat });
  }
  exit(p) {
    const { veh: v, seat } = p.vehicle;
    v.occ[seat] = null; p.vehicle = null; p.mode = 'foot';
    const s = v.seats[seat], c = Math.cos(v.yaw), sn = Math.sin(v.yaw);
    let ex = s.exit[0], ez = s.exit[2];
    for (const side of [1, -1]) {
      const x = v.x + (ex * side) * c + ez * sn, z = v.z - (ex * side) * sn + ez * c;
      const test = { x, z }; const blocked = this.game.world.col.resolve(test, 0.4, this.game.world.height(x, z), 1.7, 'world');
      if (!blocked || side === -1) { p.teleport(test.x, this.game.groundAt(test.x, test.z, v.y + 2, 'world'), test.z, 'world', v.yaw); break; }
    }
    this.game.audio.sfx('door', p.pos);
    // the driver hopped out with you still aboard: so you're not left wondering why nothing moves
    if (seat === 0) for (const q of v.occ) if (q && q !== p && q.mode === 'vehicle') this.game.toast(q, `${p.name} hopped out. Press [act] to get out too.`);
    if (seat === 0 && !this.list.some((o) => o.occ[0] && o.occ[0].mode === 'vehicle')) this.game.audio.engine(false);
  }
  refreshCargo(v) {
    if (!v.cargoNode) return;
    v.cargoNode.clear();
    v.cargo.forEach((c, i) => { const b = this.game.contracts.cargoMesh(c); b.position.set((i % 2 - 0.5) * 0.6, Math.floor(i / 2) * 0.48, (i % 2) * 0.1); v.cargoNode.add(b); });
  }
  place(v) {
    if (v.col) this.game.world.col.move(v.col, v.x, v.z, v.yaw, v.y - 0.2, v.y + v.spec.h);
    v.root.position.set(v.x, v.y, v.z);
    v.root.rotation.set(0, v.yaw, 0);
    v.root.rotateX(-v.pitch); v.root.rotateZ(v.roll);
  }
  update(dt) {
    const g = this.game, H = g.world.height;
    for (const v of this.list) {
      if (v.off) continue; // off the road while there's a race on
      const driver = v.occ[0];
      let gas = 0, brake = 0, steerIn = 0, hand = false;
      if (driver && driver.mode === 'vehicle' && !driver.menuOpen && !driver.dialog) { const s = driver.input; gas = s.gas; brake = s.brake; steerIn = -s.mx; hand = s.held.jump;
        // on a touch screen the stick drives too: push up to go, pull back to brake and reverse
        if (driver.source === 'touch') { if (s.my > 0.25) gas = Math.max(gas, Math.min(1, (s.my - 0.15) / 0.7)); else if (s.my < -0.35) brake = Math.max(brake, Math.min(1, (-s.my - 0.25) / 0.6)); } }
      else if (v.auto) ({ gas, brake, steerIn } = v.auto.drive ? v.auto.drive(v, dt) : this.autopilot(v, dt));
      if (v.hold) { gas = 0; brake = 0; v.speed = 0; } // on the grid, waiting for GO
      v.brakeIn = brake;
      const spec = v.spec, onRoad = g.world.terrain.isRoad(v.x, v.z);
      const maxS = spec.maxSpeed * (v.upgrades.turbo ? 1.22 : 1) * (v.raceK || 1) * (onRoad ? 1 : lerp(spec.offroad, 0.9, v.upgrades.offroad ? 1 : 0));
      // throttle / brake / reverse
      if (gas > 0.05) v.speed += spec.accel * gas * dt * (v.speed < 0 ? 2.5 : 1);
      if (brake > 0.05) { if (v.speed > 0.6) v.speed -= 22 * brake * dt; else v.speed = Math.max(-6, v.speed - 7 * brake * dt); }
      if (gas < 0.05 && brake < 0.05) v.speed = damp(v.speed, 0, 0.9, dt);
      if (v.speed > maxS) v.speed = damp(v.speed, maxS, 2.5, dt);
      v.steer = damp(v.steer, steerIn, 7, dt);
      const sp = Math.abs(v.speed);
      const steerK = clamp(sp / 5, 0, 1) * (1 - 0.4 * clamp(sp / spec.maxSpeed, 0, 1));
      const prevYaw = v.yaw;
      if (!v.airborne) v.yaw += v.steer * spec.turn * steerK * Math.sign(v.speed || 1) * dt * (hand ? 1.5 : 1);
      // lateral slip → drift feel
      const grip = hand ? 1.2 : spec.grip;
      v.side = damp(v.side, -wrapAngle(v.yaw - prevYaw) / Math.max(dt, 1e-4) * sp * 0.08, grip, dt);
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
      const ox = v.x, oz = v.z;
      v.x += (fx * v.speed + fz * v.side) * dt; v.z += (fz * v.speed - fx * v.side) * dt;
      v.x = clamp(v.x, -244, 244); v.z = clamp(v.z, -244, 244);
      // collisions: three circles along the body (nose, middle, tail) so long vehicles don't poke into walls
      const hw = spec.hw, off = Math.max(0, spec.hl - hw), cy = v.y, ch = spec.h;
      let hitAny = false;
      for (let pass = 0; pass < 2; pass++) for (const k of [off, 0, -off]) {
        const pt = { x: v.x + fx * k, z: v.z + fz * k };
        if (g.world.col.resolve(pt, hw, cy, ch, 'world', v.col)) { v.x += pt.x - (v.x + fx * k); v.z += pt.z - (v.z + fz * k); hitAny = true; }
      }
      if (hitAny) {
        const movedK = Math.hypot(v.x - ox, v.z - oz) / Math.max(1e-4, Math.abs(v.speed) * dt);
        if (sp > 4 && !v.bumpT) { g.audio.sfx('bump', { x: v.x, z: v.z }); if (driver) g.input.rumble(driver.source, clamp(sp / 20, 0.2, 0.9), 160); v.bumpT = 0.3; }
        if (movedK < 0.5) v.speed *= 0.55; else v.speed *= 0.97; // glancing blows keep some speed
      }
      if (v.bumpT) v.bumpT = Math.max(0, v.bumpT - dt);
      // deep water blocks
      const gh = H(v.x, v.z);
      if (gh < -0.7) { v.x = ox; v.z = oz; v.speed *= -0.2; if (driver && !v.waterWarned) { g.toast(driver, 'Too deep to drive – a Tidewalker could carry you.'); v.waterWarned = true; setTimeout(() => (v.waterWarned = false), 4000); } }
      // vertical & orientation
      const L = v.type === 'van' ? 1.6 : v.type === 'car' ? 1.25 : 0.65, Wd = v.type === 'scooter' ? 0.2 : 0.85;
      const B = g.builder, Hr = B && B.ramps.length ? (x, z) => Math.max(H(x, z), B.rampTop(x, z, v.y)) : H;
      const hf = Hr(v.x + fx * L, v.z + fz * L), hb = Hr(v.x - fx * L, v.z - fz * L);
      const hl = Hr(v.x + fz * Wd, v.z - fx * Wd), hr = Hr(v.x - fz * Wd, v.z + fx * Wd);
      const ground = Math.max((hf + hb + hl + hr) / 4, Hr(v.x, v.z));
      if (v.y > ground + 0.25) { v.airborne = true; v.vy -= 22 * dt; v.y += v.vy * dt; if (v.y <= ground) { v.y = ground; if (v.vy < -5) { g.audio.sfx('thunk', v); v.bodyPV -= v.vy * 0.06; } v.vy = 0; v.airborne = false; } }
      else { const prevY = v.y; v.y = ground; v.vy = (v.y - prevY) / Math.max(dt, 1e-4); if (v.vy > 3 && sp > 10) { v.vy *= 0.8; v.airborne = true; v.y += 0.05; } v.airborne = v.airborne && v.y > ground + 0.05; }
      v.pitch = damp(v.pitch, Math.atan2(hf - hb, L * 2), 10, dt); v.roll = damp(v.roll, Math.atan2(hl - hr, Wd * 2) * (v.type === 'scooter' ? 0 : 1) + (v.type === 'scooter' ? -v.steer * clamp(sp / 10, 0, 1) * 0.35 : 0), 10, dt);
      // expressive suspension (springy body sway from accel + cornering)
      const accel = (v.speed - (v.prevSpeed ?? v.speed)) / Math.max(dt, 1e-4); v.prevSpeed = v.speed;
      const kP = clamp(-accel * 0.006, -0.08, 0.08), kR = clamp(v.steer * sp * 0.005, -0.09, 0.09) * (v.type === 'scooter' ? 0 : 1);
      v.bodyPV += (kP - v.bodyP) * 90 * dt; v.bodyPV *= Math.exp(-9 * dt); v.bodyP += v.bodyPV * dt;
      v.bodyRV += (kR - v.bodyR) * 90 * dt; v.bodyRV *= Math.exp(-8 * dt); v.bodyR += v.bodyRV * dt;
      v.body.rotation.set(v.bodyP, 0, v.bodyR); v.body.position.y = Math.sin(g.time * 30) * 0.004 * clamp(sp / 5, 0, 1) * (onRoad ? 0.5 : 2);
      for (const [i, w] of v.wheels.entries()) { w.userData.spin.rotation.x += v.speed * dt / w.userData.r; if (i === 0 || i === 1 || (v.type === 'scooter' && i === 0)) w.rotation.y = v.steer * 0.45; }
      this.place(v);
      if (driver && driver.mode === 'vehicle') g.audio.engineLevel(sp / spec.maxSpeed, gas);
      v.engine = sp;
    }
  }
  /** Autopilot along a road loop (hired drivers). */
  autopilot(v, dt) {
    const a = v.auto;
    if (!a.path) { a.path = [...ROAD_POINTS.main.slice().reverse(), ...ROAD_POINTS.harbor, ...ROAD_POINTS.harbor.slice().reverse(), ...ROAD_POINTS.main].map((p) => ({ x: p[0], z: p[1] })); a.i = 0; }
    const t = a.path[a.i % a.path.length];
    const dx = t.x - v.x, dz = t.z - v.z, d = Math.hypot(dx, dz);
    if (d < 5) { a.i = (a.i + 1) % a.path.length; if (a.i === 0) a.loops = (a.loops || 0) + 1; }
    const ang = wrapAngle(Math.atan2(dx, dz) - v.yaw);
    const near = this.game.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) < 7);
    return { gas: near ? 0 : Math.abs(ang) > 0.8 ? 0.3 : 0.55, brake: near ? 1 : 0, steerIn: clamp(ang * 2, -1, 1) };
  }
  owned() { return this.list.filter((v) => v.owned); }
  repaint(v, paint) { v.paint = paint; const occ = v.occ; this.build(v); v.occ = occ; }
  add(type, x, z, rot, extra = {}) { return this.spawn({ type, x, z, rot, owned: true, paint: extra.paint || 'mustard', upgrades: {}, ...extra }); }
}
