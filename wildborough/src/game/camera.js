// Third-person orbit camera with collision, plus the dynamic split-screen view manager.
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp, smooth, wrapAngle } from '../core/util.js';

export class CameraRig {
  constructor() {
    this.cam = new THREE.PerspectiveCamera(55, 1, 0.1, 900);
    this.yaw = Math.PI * 0.75; this.pitch = 0.32; this.dist = 6.8; this.distGoal = 6.8;
    this.target = new THREE.Vector3(); this.pos = new THREE.Vector3(); this.look = new THREE.Vector3();
    this.idleT = 0; this.first = true;
  }
  /** focus: world point to orbit; opts.dist override; opts.behindYaw: gently recentre behind a heading while moving */
  update(dt, input, focus, world, loc, opts = {}) {
    const lx = input ? input.lx : 0, ly = input ? input.ly : 0;
    const invertY = opts.invertY ? -1 : 1, sens = input && input.mouseLook ? 1 : opts.sens ?? 1;
    this.yaw -= lx * dt * 2.2 * sens * (input && input.mouseLook ? 1.6 : 1);
    this.pitch = clamp(this.pitch + ly * dt * 1.4 * sens * invertY, opts.minPitch ?? -0.25, 1.2);
    if (Math.abs(lx) + Math.abs(ly) > 0.01) this.idleT = 0; else this.idleT += dt;
    if (opts.behindYaw !== undefined && this.idleT > 1.2 && opts.moving) this.yaw = dampAngle(this.yaw, opts.behindYaw + Math.PI, (opts.vehicle ? 2.2 : 0.8) * (opts.steady ? 0.4 : 1), dt);
    const dGoal = opts.dist || this.distGoal;
    this.dist = damp(this.dist, dGoal, 4, dt);
    if (this.first) { this.target.copy(focus); this.first = false; }
    this.target.x = damp(this.target.x, focus.x, 14, dt); this.target.z = damp(this.target.z, focus.z, 14, dt); this.target.y = damp(this.target.y, focus.y, 8, dt);
    const cp = Math.cos(this.pitch);
    const want = (this._want || (this._want = new THREE.Vector3())).set(this.target.x + Math.sin(this.yaw) * cp * this.dist, this.target.y + Math.sin(this.pitch) * this.dist + 0.4, this.target.z + Math.cos(this.yaw) * cp * this.dist);
    // collision: shorten the boom when something solid is in the way; never below terrain
    if (world && opts.room) { if (opts.ceiling !== undefined) want.y = Math.min(want.y, opts.ceiling - 0.4); } // rooms cut away the walls in front instead
    else if (world) {
      // under a porch or an awning: look out from under it, not up into it
      let ty = this.target.y; if (loc === 'world') { const roof = world.col.coverAt(this.target.x, this.target.z, this.target.y, loc); if (roof < ty + 2.2) { ty = Math.min(ty, roof - 0.52); want.y = Math.min(want.y, roof - 0.52); } }
      let t = world.col.raycast(this.target.x, ty, this.target.z, want.x, want.y, want.z, loc, 0.45);
      // boxed in (wall right behind): try swinging the boom higher over the obstacle before pulling it in
      if (t < 0.6 && loc === 'world') {
        const hp = Math.min(1.15, this.pitch + 0.65), cq = Math.cos(hp);
        const alt = (this._alt || (this._alt = new THREE.Vector3())).set(this.target.x + Math.sin(this.yaw) * cq * this.dist, this.target.y + Math.sin(hp) * this.dist + 0.4, this.target.z + Math.cos(this.yaw) * cq * this.dist);
        const ta = world.col.raycast(this.target.x, ty, this.target.z, alt.x, alt.y, alt.z, loc, 0.45);
        if (ta > t + 0.15) { this.liftK = damp(this.liftK || 0, 1, 5, dt); } else this.liftK = damp(this.liftK || 0, 0, 3, dt);
        if (this.liftK > 0.01) { want.lerp(alt, this.liftK); t = world.col.raycast(this.target.x, ty, this.target.z, want.x, want.y, want.z, loc, 0.45); }
      } else this.liftK = damp(this.liftK || 0, 0, 3, dt);
      // still jammed up against the back of your head, and you're only standing there: walk round to whichever side has room
      if (t < 0.3 && loc === 'world' && opts.still && this.idleT > 0.6) {
        this.roomT = (this.roomT || 0) - dt; if (this.roomT <= 0) { this.roomT = 0.4; this.roomTo = null; for (const a of [0.5, -0.5, 0.9, -0.9, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5]) { const y = this.yaw + a; if (world.col.raycast(this.target.x, ty, this.target.z, this.target.x + Math.sin(y) * cp * this.dist, want.y, this.target.z + Math.cos(y) * cp * this.dist, loc, 0.45) > 0.6) { this.roomTo = y; break; } } }
        if (this.roomTo != null) this.yaw = dampAngle(this.yaw, this.roomTo, 2.5, dt);
      } else { this.roomTo = null; this.roomT = 0; }
      if (t < 1) want.lerpVectors(this.target, want, Math.max(0.15, t));
      // squeezed right in (a tree or wall at your back): rise up over the head rather than ending up inside it
      if (t < 0.4 && loc === 'world') want.y = Math.max(want.y, this.target.y + 1.3 + (0.4 - Math.max(0.15, t)) * 4);
      // …but not up through an awning or a porch roof: tuck in just under it
      if (loc === 'world') { const lid = Math.min(world.col.coverAt(want.x, want.z, this.target.y, loc), t < 0.4 ? world.col.coverAt(this.target.x, this.target.z, this.target.y, loc) : Infinity) - 0.3; if (want.y > lid) want.y = lid; }
      if (loc === 'world') { const top = world.col.topAt(want.x, want.z, this.target.y + 2, loc); const g = Math.max(world.height(want.x, want.z), top) + 0.6; if (want.y < g) want.y = g; }
      else if (opts.ceiling !== undefined) want.y = Math.min(want.y, opts.ceiling - 0.4);
    }
    this.pos.copy(want);
    this.cam.position.copy(this.pos);
    this.cam.lookAt(this.target.x, this.target.y + 0.35, this.target.z);
  }
  forward() { return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) }; }
}

/**
 * Dynamic split-screen. When both players are near each other (same location), a shared camera frames them both.
 * When they separate, the screen splits with a smooth slide; cameras blend from the shared pose to each player's own.
 */
export class ViewManager {
  constructor(renderer) {
    this.renderer = renderer; this.mode = 'dynamic'; this.split = 0; this.shared = new CameraRig(); this.wasShared = false;
    this.mergeDist = 14; this.splitDist = 20; this.views = [];
    this.tmpCams = [new THREE.PerspectiveCamera(55, 1, 0.1, 900), new THREE.PerspectiveCamera(55, 1, 0.1, 900)];
  }
  wantsSplit(players) {
    if (players.length < 2) return false;
    if (this.mode === 'split') return true;
    if (players.some((p) => p.photo)) return true;
    const [a, b] = players;
    if (a.racing && b.racing) return true; // (you each need to see your own road)
    if (a.loc !== b.loc) return true;
    if (a.menuOpen && b.menuOpen) return true;
    const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) + Math.abs(a.pos.y - b.pos.y) * 2;
    return this.split > 0.5 ? d > this.mergeDist : d > this.splitDist;
  }
  /** One view can't show you both with a building in between (it used to end up looking at the wall), nor if it's lost sight of one of you: split until you're back together. */
  lose(dt, players, world) {
    this.apartT = Math.max(0, (this.apartT || 0) - dt); const [a, b] = players; if (!a || !b || a.loc !== 'world' || b.loc !== 'world' || !world || !world.buildings) { this.wallT = this.outT = 0; return; }
    let wall = false; const n = 8; for (const id in world.buildings) { const c = world.buildings[id].collider; if (!c || wall || Math.min(a.pos.y, b.pos.y) > c.y1 - 0.5) continue; const mx = (a.pos.x + b.pos.x) / 2 - c.x, mz = (a.pos.z + b.pos.z) / 2 - c.z; if (mx * mx + mz * mz > 900) continue; for (let i = 1; i < n && !wall; i++) { const x = a.pos.x + (b.pos.x - a.pos.x) * i / n - c.x, z = a.pos.z + (b.pos.z - a.pos.z) * i / n - c.z; if (Math.abs(x * c.cos - z * c.sin) < c.hx && Math.abs(x * c.sin + z * c.cos) < c.hz) wall = true; } }
    let out = false; if (!wall && this.split === 0 && this.wasShared) for (const p of players) { const q = (this._see || (this._see = new THREE.Vector3())).copy(p.pos); q.y += 0.9; q.project(this.shared.cam); if (q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1) out = true; }
    this.wallT = wall ? (this.wallT || 0) + dt : 0; this.outT = out ? (this.outT || 0) + dt : 0; if (this.wallT > 0.25) this.apartT = 0.9; else if (this.outT > 0.7) this.apartT = 3;
  }
  update(dt, players, world, W, H) {
    const two = players.length === 2;
    this.lose(dt, players, world); const target = two && (this.wantsSplit(players) || this.apartT > 0) ? 1 : 0;
    this.split = clamp(this.split + (target ? dt : -dt) / 0.55, 0, 1);
    const s = smooth(this.split);
    this.views.length = 0;
    if (!players.length || !players[0]) return this.views;
    if (!two) { this.views.push({ player: players[0], cam: players[0].rig.cam, x: 0, y: 0, w: W, h: H }); return this.views; }
    const portrait = H > W * 1.05;
    // shared camera follows the midpoint
    if (s < 1) {
      const [a, b] = players;
      const mid = (this._mid || (this._mid = new THREE.Vector3())).addVectors(a.focusPoint(), b.focusPoint()).multiplyScalar(0.5);
      const sep = a.pos.distanceTo(b.pos);
      const lx = a.input.lx + b.input.lx, ly = (a.input.ly + b.input.ly);
      const lim = a.camLimits ? a.camLimits() : {};
      this.shared.update(dt, { lx, ly }, mid, world, a.loc, { dist: lim.dist ? clamp(lim.dist + sep * 0.5, lim.dist, lim.dist + 5) : clamp(7 + sep * 0.75, 7, 22), ceiling: lim.ceiling, minPitch: lim.minPitch, room: lim.room });
      if (!this.wasShared) { this.shared.yaw = a.rig.yaw; this.shared.first = true; }
      this.wasShared = true;
    } else this.wasShared = false;
    // when fully merged, keep personal rigs aligned with shared so the split starts seamlessly
    if (s === 0) for (const p of players) { p.rig.yaw = this.shared.yaw; p.rig.pitch = this.shared.pitch; }
    players.forEach((p, i) => {
      const cam = this.tmpCams[i];
      if (s === 0) cam.copy(this.shared.cam);
      else if (s === 1) cam.copy(p.rig.cam);
      else { cam.position.lerpVectors(this.shared.cam.position, p.rig.cam.position, s); cam.quaternion.slerpQuaternions(this.shared.cam.quaternion, p.rig.cam.quaternion, s); }
      cam.fov = 55; p.viewShared = s === 0;
    });
    if (s === 0) { this.views.push({ player: null, players, cam: this.tmpCams[0], x: 0, y: 0, w: W, h: H }); return this.views; }
    if (portrait) {
      const h1 = Math.round(H * (1 - 0.5 * s));
      this.views.push({ player: players[0], cam: this.tmpCams[0], x: 0, y: H - h1, w: W, h: h1 });
      this.views.push({ player: players[1], cam: this.tmpCams[1], x: 0, y: 0, w: W, h: Math.max(1, H - h1) });
    } else {
      const w1 = Math.round(W * (1 - 0.5 * s));
      this.views.push({ player: players[0], cam: this.tmpCams[0], x: 0, y: 0, w: w1, h: H });
      this.views.push({ player: players[1], cam: this.tmpCams[1], x: w1, y: 0, w: Math.max(1, W - w1), h: H });
    }
    return this.views;
  }
  /** Camera each player steers with (for camera-relative movement). */
  controlRig(p) { return this.split < 0.5 && this.views.length === 1 && this.views[0].players ? this.shared : p.rig; }
}
