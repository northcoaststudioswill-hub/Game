// Town traffic: a couple of valley folk drive the (now joined-up) roads by day – a coupe running the main street
// end to end and the Valley Post van shuttling between the plaza, the harbour and the lighthouse. They keep to the
// right, slow for corners, and stop for anyone (or anything) in front of them. Not saved; they can't be boarded.
import { createCharacter } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { ROAD_POINTS } from '../world/terrain.js';
import { clamp, wrapAngle } from '../core/util.js';

const DRIVERS = [
  { type: 'car', paint: 'terracotta', route: () => ROAD_POINTS.main.filter((q) => q[0] < 100), look: { bodyType: 'slim', faceType: 'oval', skinTone: 'bisque', hairStyle: 'swept', hairColor: 'rust', outfit: 'casual', primaryColor: 'sky', secondaryColor: 'cream', accentColor: 'mustard', seed: 401 } },
  { type: 'van', paint: 'mustard', route: () => [...ROAD_POINTS.harbor, ...ROAD_POINTS.lighthouse], look: { bodyType: 'sturdy', faceType: 'round', skinTone: 'honeySkin', hairStyle: 'crop', hairColor: 'ink', outfit: 'mechanic', primaryColor: 'teal', secondaryColor: 'cream', accentColor: 'terracotta', hat: 'cap', hatColor: 'teal', seed: 402 } },
];
const KEEP_RIGHT = 1.7, CRUISE = 8.5;

export class Traffic {
  constructor(game) { this.game = game; this.list = []; }
  start() {
    const g = this.game;
    for (const t of this.list) t.ch.root.parent && t.ch.root.parent.remove(t.ch.root);
    this.list = [];
    for (const d of DRIVERS) {
      const pts = d.route(); if (!pts || pts.length < 2) continue;
      // sparse waypoints (every ~8 m) along the dense road profile
      const path = []; let last = null;
      for (const q of pts) if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 8) { path.push({ x: q[0], z: q[1] }); last = q; }
      const i0 = Math.floor(path.length * (d.type === 'car' ? 0.3 : 0.1)), a = path[i0], b = path[i0 + 1];
      const v = g.vehicles.spawn({ type: d.type, x: a.x, z: a.z, rot: Math.atan2(b.x - a.x, b.z - a.z), paint: d.paint, traffic: true });
      v.traffic = true;
      const ch = createCharacter({ ...d.look, name: 'driver' }); g.scene.add(ch.root);
      const t = { v, ch, anim: new Animator(ch), path, i: i0 + 1, dir: 1, wait: 0 };
      v.auto = { drive: (veh, dt) => this.drive(t, dt) };
      this.list.push(t);
    }
  }
  /** Steering for one traffic vehicle: follow the path offset to the right, slow on bends, stop for obstacles. */
  drive(t, dt) {
    const g = this.game, v = t.v, P = t.path;
    let w = P[t.i];
    if (Math.hypot(w.x - v.x, w.z - v.z) < 6) {
      t.i += t.dir;
      if (t.i >= P.length || t.i < 0) { t.dir = -t.dir; t.i += 2 * t.dir; t.wait = 2.5; t.uturn = { gear: 1, s: 0, t: 0 }; } // end of the road: pause, turn round
      w = P[t.i];
    }
    const prev = P[clamp(t.i - t.dir, 0, P.length - 1)], sx = w.x - prev.x, sz = w.z - prev.z, sl = Math.hypot(sx, sz) || 1;
    const tx = w.x - (sz / sl) * KEEP_RIGHT, tz = w.z + (sx / sl) * KEEP_RIGHT; // right-hand side of the segment
    const ang = wrapAngle(Math.atan2(tx - v.x, tz - v.z) - v.yaw);
    // anything in a short cone ahead? people, pets, creatures, other vehicles
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), look = 6 + Math.abs(v.speed) * 0.9;
    const blocks = (x, z, r = 1) => { const dx = x - v.x, dz = z - v.z, f = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx); return f > 0 && f < look + v.spec.hl && s < v.spec.hw + r; };
    let blocked = false;
    for (const p of g.players) if (p && p.loc === 'world' && blocks(p.pos.x, p.pos.z)) blocked = true;
    if (!blocked) for (const n of g.npcs.list) if ((n.loc || 'world') === 'world' && n.visible && blocks(n.pos.x, n.pos.z)) { blocked = true; break; }
    if (!blocked && g.pets) for (const p of g.pets.list) if (p.loc === 'world' && blocks(p.pos.x, p.pos.z, 0.6)) { blocked = true; break; }
    if (!blocked) for (const o of g.vehicles.list) if (o !== v && blocks(o.x, o.z, o.spec.hw + 0.4)) { blocked = true; break; }
    if (t.wait > 0) { t.wait -= dt; blocked = true; }
    t.blockedT = blocked ? (t.blockedT || 0) + dt : 0;
    if (t.blockedT > 3 && !t.honked && g.players.some((p) => p && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) < 14)) { if (g.roadLife) g.roadLife.horn(null, v); else g.audio.sfx('chime', { x: v.x, z: v.z }); t.honked = true; }
    if (!blocked) t.honked = false;
    // wedged against something solid while trying to go: back up with the wheel turned the other way
    t.stuckT = !blocked && Math.abs(v.speed) < 0.6 ? (t.stuckT || 0) + dt : 0;
    if (t.stuckT > 2.5) { t.reverse = 1.6; t.stuckT = 0; t.tries = (t.tries || 0) + 1; }
    if (t.tries > 3 && !g.players.some((p) => p && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) < 45)) { // properly wedged and nobody watching: reset onto the road
      const a = P[t.i], b = P[clamp(t.i + t.dir, 0, P.length - 1)]; v.x = a.x; v.z = a.z; v.yaw = Math.atan2(b.x - a.x, b.z - a.z); v.speed = 0; t.tries = 0;
    }
    if (Math.abs(v.speed) > 3) t.tries = 0;
    if (t.reverse > 0) { t.reverse -= dt; return { gas: 0, brake: 0.8, steerIn: -Math.sign(ang || 1) }; }
    // the end of the road: shuffle round in a three-point turn and keep the wheels on the cobbles
    if (t.uturn) {
      const U = t.uturn; U.t += dt; if (!U.s) U.s = ang >= 0 ? 1 : -1;
      if (Math.abs(ang) < 0.45 || U.t > 25) t.uturn = null;
      else if (!blocked) {
        const L = v.spec.hl + 0.2; let edge = 1e9; const ex = v.x + fx * L * U.gear, ez = v.z + fz * L * U.gear;
        for (let i = Math.max(0, Math.min(t.i, t.i - t.dir) - 1); i < Math.min(P.length - 1, Math.max(t.i, t.i - t.dir) + 2); i++) { const a = P[i], b = P[i + 1], dx = b.x - a.x, dz = b.z - a.z, k = clamp(((ex - a.x) * dx + (ez - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); edge = Math.min(edge, Math.hypot(ex - a.x - dx * k, ez - a.z - dz * k)); }
        U.hold = Math.max(0, (U.hold || 0) - dt); if (edge > 2.9 && !U.hold) { U.gear = -U.gear; U.hold = 0.9; }
        const sp = v.speed * U.gear; t.stuckT = 0; // (slow, on full lock)
        return U.gear > 0 ? { gas: sp < 2.4 ? 0.5 : 0, brake: sp > 3.4 ? 0.4 : 0, steerIn: U.s } : { gas: 0, brake: sp < 2.2 ? 0.6 : 0, steerIn: -U.s };
      }
    }
    const turnK = clamp(1 - Math.abs(ang) / 1.2, 0.25, 1), want = CRUISE * turnK;
    const sp = v.speed;
    return { gas: blocked || sp > want ? 0 : 0.5, brake: blocked ? (sp > 0.6 ? 1 : 0) : sp > want + 2 ? 0.4 : 0, steerIn: clamp(ang * 2.2, -1, 1) };
  }
  update(dt) {
    const g = this.game;
    for (const t of this.list) {
      const v = t.v; if (v.off) continue;
      // the driver sits in seat 0 and turns the wheel
      const seat = v.seats[0]; if (!seat) continue;
      const far = !g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) < 120);
      t.ch.root.visible = !far;
      if (far) continue;
      t.anim.update(dt, { state: 'drive', steer: v.steer, speed: Math.abs(v.speed), seatY: seat.seatY - 0.03, knee: v.spec && v.spec.knee, grip: v.spec && v.spec.hands });
      seat.node.updateWorldMatrix(true, false);
      t.ch.root.position.setFromMatrixPosition(seat.node.matrixWorld);
      t.ch.root.quaternion.setFromRotationMatrix(seat.node.matrixWorld);
    }
  }
}
