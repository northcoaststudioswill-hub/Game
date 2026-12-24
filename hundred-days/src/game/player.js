/**
 * The player citizen: third-person movement, seats, energy, and the follow camera.
 */
import * as THREE from 'three';
import { CLIPS } from '../animation/clips.js';
import { Body } from './citizens.js';
import { Mover } from './move/mover.js';

const UP = new THREE.Vector3(0, 1, 0), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Player {
  constructor(game, dna) {
    this.game = game;
    this.world = game.world;
    this.dna = dna;
    this.env = {
      ground: (x, z) => (this.lift !== undefined ? { y: this.lift, n: UP } : this.move?.owns ? this.footing(x, z) : this.world.ground(x, z)),
      floor: (x, z) => this.lift ?? (this.move?.owns ? this.body.pos.y : this.world.floor(x, z)), seatY: 0.46, surfaceY: 0, targets: {} };
    this.body = new Body(game.scene, dna, this.env);
    this.state = 'free';
    this.energy = 1;
    this.drawn = 0; // wind drawn at the stools today
    this.vel = new THREE.Vector3();
    this.radius = 0.28;
    this.pace = 0; // 0..1, how far into her stride she is when running
    this.lean = 0; // seconds spent pushing against somebody
    this.seat = null;
    this.awake = true;
    this.moving = 0;
    this.body.play('idle', { fade: 0 });
    this.move = new Mover(this); // off the pavement: jumps, ledges, ladders, roofs
  }
  /** The slates under one foot. */
  footing(x, z) { const F = this.move.F, y = this.body.pos.y, h = F.floor(x, z, y); return Math.abs(h - y) > 0.5 ? { y, n: UP } : { y: h, n: F.normal(x, z, y, this._fn ||= new THREE.Vector3()).clone() }; }
  get pos() { return this.body.pos; }
  /** Where others look: her eyes. */
  headPos(out) { out = this.body.headPos(out); out.y += this.body.char.M.headH * 0.3; return out; }

  /** Metres a second she keeps up over a run of any length: what every time limit is measured by. */
  get runSpeed() { const A = this.body.anim; return (A.strideLength('run') / A.clipDur(CLIPS.run)) * 1.16; }

  /** Energy cap follows the Heartwell: a failing reserve can't wind anyone fully. */
  cap(reserve) { return 0.35 + 0.65 * reserve; }

  update(dt, input, camYaw, ctx) {
    const B = this.body;
    const hoursDt = ctx.gameDt, MV = this.move;
    MV.begin(dt, input, ctx);
    if (this.state === 'free') {
      let mx = input.move.x, my = input.move.y;
      const m = Math.min(1, Math.hypot(mx, my));
      const tired = this.energy < 0.15;
      const bag = this.game.courier?.round; // what she is carrying, and how well it is going (trade/round.js)
      const run = input.run && m > 0.5 && !tired && bag?.canRun !== false, x0 = B.pos.x, z0 = B.pos.z; let sp = 0, want = B.yaw;
      if (m > 0.08) {
        // camera-relative direction
        const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
        const yaw = Math.atan2(-fz * mx + fx * my, fx * mx + fz * my);
        const d = wrap((want = yaw) - B.yaw);
        B.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * (run ? 7 : 9));
        const clip = MV.blockT > 0.2 || this.stuckT > 0.25 ? 'idle' : run ? 'run' : 'walk'; // stopped by an edge: no running on the spot
        if (B.anim.base.name !== clip) B.play(clip, { fade: 0.25, from: B.anim.base.gait ? B.anim.base.t : 0 }); const gait = run ? 'run' : 'walk';
        const nominal = B.anim.strideLength(gait) / B.anim.clipDur(CLIPS[gait]);
        // a run gathers way over the first second; a walk at full stick is a courier's walk, not a stroll
        this.pace = run ? Math.min(1, this.pace + dt) : 0;
        const k = (run ? 1 + 0.2 * this.pace : Math.max(0.45, m) * 1.12) * (bag ? bag.pace(run) : 1) * MV.pace * (this.game.still?.pace ?? 1);
        B.anim.base.speed = clip === 'idle' ? 1 : k;
        const facing = Math.max(0, Math.cos(Math.min(Math.abs(d), Math.PI / 2)));
        sp = nominal * k * (0.35 + 0.65 * facing);
        B.pos.x += Math.sin(B.yaw) * sp * dt;
        B.pos.z += Math.cos(B.yaw) * sp * dt;
        this.moving = clip === 'idle' ? 0 : run ? 2 : 1;
      } else {
        if (B.anim.base.name !== 'idle') B.play('idle', { fade: 0.3 });
        this.moving = 0; this.pace = Math.max(0, this.pace - dt * 4);
      }
      MV.walk(x0, z0, dt, { m, run, sp, want });
      // leaning on a wall or a barricade that gives no ground: she stands
      this.stuckT = sp > 0.3 && dt > 0 && Math.hypot(B.pos.x - x0, B.pos.z - z0) < sp * dt * 0.12 ? Math.min(0.4, (this.stuckT || 0) + dt) : Math.max(0, (this.stuckT || 0) - dt * 4);
      // people are solid until she has leaned on them for a moment; then they let her through, so that no
      // ring of talkers and no crowd round the Heartwell can shut her in
      const R = 0.55 - 0.37 * Math.max(0, Math.min(1, (this.lean - 0.2) / 0.35)), px = B.pos.x, pz = B.pos.z;
      let touching = false;
      for (const c of MV.owns ? [] : ctx.bodies) {
        if (c === this || !c.awake) continue;
        const dx = B.pos.x - c.pos.x, dz = B.pos.z - c.pos.z, dd = Math.hypot(dx, dz);
        if (dd < 0.62) touching = true;
        if (dd < R && dd > 1e-4) { B.pos.x += (dx / dd) * (R - dd) * 0.5; B.pos.z += (dz / dd) * (R - dd) * 0.5; }
      }
      if (touching && m > 0.3) { this.lean = Math.min(0.8, this.lean + dt * (Math.hypot(B.pos.x - px, B.pos.z - pz) > 0.004 || this.lean > 0.55 ? 1 : 0.6)); } else this.lean = Math.max(0, this.lean - dt * 1.5);
    } else if (this.state === 'turnToSeat') {
      const d = wrap(this.seat.yaw - B.yaw);
      B.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 6);
      const a = this.seat.approach;
      B.pos.lerp(a, Math.min(1, dt * 8));
      if (Math.abs(d) < 0.04) {
        B.yaw = this.seat.yaw; B.pos.copy(this.seat.pos);
        this.env.seatY = this.seat.seatY;
        B.play('sitDown', { fade: 0.25 }); this.state = 'sitdown';
      }
    } else if (this.state === 'sitdown') {
      if (B.anim.base.t >= B.anim.clipDur(B.anim.base.clip) - 0.02) { this.state = 'seated'; B.play(this.seat.group === 'stool' ? 'recharge' : 'sit', { fade: 0.35 }); }
    } else if (this.state === 'standup') {
      if (B.anim.base.t >= B.anim.clipDur(B.anim.base.clip) - 0.02) {
        B.pos.copy(this.seat.approach);
        this.seat.occupant = null; this.seat = null;
        B.play('idle', { fade: 0.15 }); this.state = 'free';
      }
    } else if (this.state === 'collapsed') {
      // handled by the game (fade to morning)
    }
    // energy: walking costs, running costs more, stools refill up to the Heartwell's cap. As that cap comes down
    // everything costs less, so that a short spring in the last weeks still gets her over the bridge and back
    const cap = this.cap(ctx.reserve);
    if (this.state === 'seated' && this.seat?.group === 'stool') {
      // in the last weeks the Watch rations the stools: a fixed share of wind per citizen per day
      let gain = Math.max(0, Math.min(cap - this.energy, hoursDt * 1.05));
      if (ctx.ration) gain = Math.min(gain, Math.max(0, ctx.ration - this.drawn));
      this.energy += gain; this.drawn += gain;
      this.rationed = ctx.ration && this.drawn >= ctx.ration - 1e-4;
    }
    // the Low Water lives on what the plaza breathes out: any seat there gives a little back, slowly
    else if (this.state === 'seated' && this.leaks(this.seat)) this.energy = Math.max(this.energy, Math.min(cap, 0.35, this.energy + hoursDt * 0.2));
    else if (this.state === 'seated') this.energy = Math.max(0, this.energy - hoursDt * 0.01);
    else this.energy = Math.max(0, this.energy - hoursDt * (this.energy < 0.18 ? 0.5 : 1) * Math.min(1, cap / 0.75) * (0.035 + (this.moving === 2 || this.state === 'move' ? 0.09 : this.moving ? 0.02 : 0) * (this.moving && this.game.courier ? this.game.courier.round.effort(this.moving === 2) : 1)));
    if (ctx.day >= 100 && ctx.hour >= 18) this.energy = Math.max(0.03, this.energy); // on the last night there is always an arm to hold
    if (this.energy > cap) this.energy = Math.max(cap, this.energy - hoursDt * 0.2);
    this.dna.condition.energy = Math.max(0.12, this.energy);
    MV.end(dt);
    if (this._gaitE === undefined || Math.abs(this._gaitE - this.energy) > 0.08) { this._gaitE = this.energy; B.anim.updateGait(); }
  }

  /** Is this a seat over one of the Low Water's warm gratings? (all of them are) */
  leaks(seat) { return typeof seat?.id === 'string' && seat.id.startsWith('low:'); }

  sitOn(seat) {
    if (seat.occupant) return false;
    seat.occupant = this; this.seat = seat;
    this.state = 'turnToSeat';
    this.body.play('idle', { fade: 0.2 });
    return true;
  }
  standUp() {
    if (this.state !== 'seated') return;
    this.state = 'standup';
    this.body.play('standUp', { fade: 0.25 });
  }
}

const ease = (rate, dt) => 1 - Math.exp(-rate * dt); // frame-rate independent smoothing
// whisker rays either side of the view: [yaw offset, weight], so the camera starts to move in before a corner reaches it
const WHISKERS = [[0.06, 0.85], [-0.06, 0.85], [0.14, 0.65], [-0.14, 0.65], [0.3, 0.3], [-0.3, 0.3]];
const MARGIN = 0.32; // kept between the lens and a wall; HARD is never crossed, however fast the camera turns
const HARD = 0.16;

/**
 * Third-person orbit camera. The courier walks a little left of centre with her head at mid-height,
 * so the way ahead stays in view. Buildings and the Heartwell pull the camera in (fast in, slow
 * out); everything thinner fades instead (District.updateFades).
 */
export class FollowCam {
  constructor(camera, world) {
    this.camera = camera;
    this.world = world;
    this.yaw = Math.PI; // behind the player looking north
    this.pitch = 0.23;
    this.dist = 5.2; // the player's zoom
    this.cur = null; // smoothed focus; null snaps everything on the next update
    this.pivot = new THREE.Vector3();
    this._focus = new THREE.Vector3();
    this._p = new THREE.Vector3();
    this.idle = 9; // seconds since the camera was last steered
  }
  /**
   * focus: the courier's chest. auto: { moving: 0 still, 1 walking, 2 running; yaw }.
   * Conversations have a camera of their own (ui/talkcam.js); this one carries on underneath, with
   * `quiet` set so that only one of them decides what fades.
   */
  update(dt, focus, input, auto) {
    const steered = Math.abs(input.look.x) + Math.abs(input.look.y) > 1e-4;
    this.idle = steered ? 0 : this.idle + dt;
    this.yaw += input.look.x;
    this.pitch = Math.max(-0.25, Math.min(1.25, this.pitch + input.look.y));
    this.dist = Math.max(1.6, Math.min(11, this.dist * (1 + input.zoom * 0.25)));
    if (this.cur && this.cur.distanceToSquared(focus) > 36) this.cur = null; // teleported
    const snap = !this.cur;
    if (snap) { this.cur = focus.clone(); this.zoomed = this.dist; this.run = 0; this.curDist = this.side = undefined; }
    this.zoomed += (this.dist - this.zoomed) * ease(12, dt);
    this.run += ((auto && auto.moving === 2 ? 1 : 0) - this.run) * ease(1.8, dt);
    this._auto(dt, auto);

    const room = this.world.roomAt(focus.x, focus.z); // less of a run-up indoors
    // up on the roofs: further back, looking a little down and ahead of her, so the next edge is in the picture
    const up = auto?.up || 0; this.up = (this.up || 0) + (up - (this.up || 0)) * ease(1.6, dt); this.far = (this.far || 0) + ((auto?.vista || 0) - (this.far || 0)) * ease(0.7, dt);
    if (snap) { this.up = up; this.far = 0; }
    this.wide = (this.wide || 0) + ((auto?.wide || 0) - (this.wide || 0)) * ease(2.6, dt); this.flow = (this.flow || 0) + ((auto?.flow || 0) - (this.flow || 0)) * ease(1.2, dt); if (snap) this.wide = this.flow = 0; // things that need seeing whole; and a run going well opens the picture a touch
    const tall = this.camera.aspect < 0.8 ? 1 : 0, dist = Math.min(this.zoomed * (1 + 0.14 * this.run + 0.16 * this.up + 0.75 * this.far + (0.14 + 0.1 * tall) * this.wide + 0.06 * this.flow), room ? room.camDist : auto?.near || 99);
    const lead = (this.lead ||= new THREE.Vector3()), on = this.up * (auto?.moving ? 1 : 0.25) * 1.15; if (auto) lead.x += (Math.sin(auto.yaw) * on - lead.x) * ease(2.2, dt), lead.z += (Math.cos(auto.yaw) * on - lead.z) * ease(2.2, dt);
    if (this.up > 0.01) { const n = Math.hypot(lead.x, lead.z), f = n > 0.05 ? Math.min(1, Math.max(0, this.world.rayLimit(focus, lead.x / n, 0, lead.z / n, n + 0.4, 0.1) - 0.4) / n) : 0; this.room = (this.room ?? 1) + (f - (this.room ?? 1)) * ease(f < (this.room ?? 1) ? 16 : 2, dt); this._focus.copy(focus).addScaledVector(lead, this.room); } else this._focus.copy(focus);
    // she has stopped to watch something: the camera stays where it is, turns a little towards them, and looks closer. It lets go as soon as she moves or looks elsewhere
    const at = !room && !snap && auto?.watch, wx = at ? at.x - focus.x : 0, wz = at ? at.z - focus.z : 0, wd = Math.hypot(wx, wz), ahead = wd > 1.5 && wd < 15 && -(wx * Math.sin(this.yaw) + wz * Math.cos(this.yaw)) / wd > 0.35;
    const look = (this.look ||= new THREE.Vector3()); this.watch = snap ? 0 : (this.watch || 0) + ((ahead ? 1 : 0) - (this.watch || 0)) * ease(ahead ? 1 : 2.4, dt);
    if (ahead) { // never so far round that she leaves the picture
      const q = this._p.set(wx, 0, wz).multiplyScalar(Math.min(0.55, 4 / wd)), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw), on = -(q.x * Math.sin(this.yaw) + q.z * Math.cos(this.yaw)), across = q.x * rx + q.z * rz, most = (this.camera.aspect < 0.8 ? 0.085 : 0.3) * (dist + on), over = across - Math.max(-most, Math.min(most, across));
      q.x -= rx * over; q.z -= rz * over; look.lerp(q, ease(3, dt));
    } if (this.watch < 0.005) this.watch = 0;
    if (this.idle > 1.1 && auto && !room) { const want = auto.pitch ?? null; if (want !== null) { this.pitch += (want - this.pitch) * ease(auto.quick ? 2.6 * auto.quick : 0.9, dt); this.tipped = true; } else if (this.tipped) { this.pitch += (0.23 - this.pitch) * ease(1.2, dt); if (Math.abs(this.pitch - 0.23) < 0.02) this.tipped = false; } } else if (this.idle < 0.05 && !up) this.tipped = false;
    const side = this.camera.aspect > 1 ? 0.2 + 0.075 * Math.min(dist, 6) : 0; // portrait screens keep her centred
    this.fall = auto?.fall || 0; this._place(dt, this._focus, this.yaw, this.pitch, dist, 0.3, side, snap);
  }
  /** Round behind her, quickly, whatever she's doing. */
  behind() { this.back = 0.7; }
  _auto(dt, auto) {
    if (this.back > 0 && auto) { this.back = Math.abs(wrap(auto.yaw + Math.PI - this.yaw)) < 0.03 || this.idle < 0.02 ? 0 : this.back - dt; this.yaw += wrap(auto.yaw + Math.PI - this.yaw) * ease(9, dt); this.pitch += (0.23 - this.pitch) * ease(6, dt); return; }
    // gently swing behind the player while they walk, once the camera has been left alone for a moment
    const h = this.hands?.assist, wait = h === 'lots' ? 0.4 : 0.9; if (!auto || !auto.moving || this.idle < wait || (h === 'off' && !auto.swing)) return; // how much help is the player's to say (pad/)
    const d = wrap(auto.yaw + Math.PI - this.yaw);
    if (Math.abs(d) < 2.4 || auto.swing) this.yaw += d * ease((auto.swing || (h === 'lots' ? 1.3 : 0.6) * auto.moving) * Math.min(1, this.idle - wait), dt);
  }
  _place(dt, focus, yaw, pitch, dist, lift, side, snap) {
    const W = this.world, c = this.cur, p = this.pivot;
    const k = ease(8, dt);
    c.x += (focus.x - c.x) * k; c.z += (focus.z - c.z) * k;
    c.y += (focus.y - c.y) * ease(4.5 + 5 * (this.fall || 0), dt); // slower: takes the bob out of the gait
    const cp = Math.cos(pitch), dy = Math.sin(pitch);
    const dx = Math.sin(yaw) * cp, dz = Math.cos(yaw) * cp, rx = Math.cos(yaw), rz = -Math.sin(yaw);
    // squeezed against a wall: look over her head rather than into her back
    const squeeze = this.curDist === undefined ? 0 : Math.max(0, 1 - this.curDist / 1.6);
    p.set(c.x, c.y + lift + (lift > 0 ? 0.28 * squeeze : 0), c.z);
    // sidestep, as far as there is room for it
    if (this.curDist !== undefined) side = Math.min(side, 0.1 + 0.35 * this.curDist);
    let room = side > 0.01 ? W.rayLimit(p, rx, 0, rz, side + 0.25, MARGIN) - 0.25 : 0;
    room = Math.max(0, Math.min(side, room));
    this.side = this.side === undefined ? room : room < this.side ? this.side + (room - this.side) * ease(10, dt) : this.side + (room - this.side) * ease(2, dt);
    p.x += rx * this.side; p.z += rz * this.side;

    let want = W.rayLimit(p, dx, dy, dz, dist, MARGIN);
    for (const [a, w] of WHISKERS) {
      const free = W.rayLimit(p, Math.sin(yaw + a) * cp, dy, Math.cos(yaw + a) * cp, dist, MARGIN);
      if (free < dist) want = Math.min(want, dist - (dist - free) * w);
    }
    if (this.curDist === undefined) this.curDist = want;
    else this.curDist += (want - this.curDist) * ease(want < this.curDist ? 14 : 2.4, dt);
    this.curDist = Math.max(0.3, Math.min(this.curDist, W.rayLimit(p, dx, dy, dz, dist, HARD)));

    const cam = this.camera;
    cam.position.set(p.x + dx * this.curDist, p.y + dy * this.curDist, p.z + dz * this.curDist);
    cam.position.y = Math.max(W.floor(cam.position.x, cam.position.z) + 0.25, cam.position.y);
    if (this.watch) p.addScaledVector(this.look, this.watch); cam.lookAt(p);
    const fov = (cam.userData.fov || 50) + 3.5 * this.run + 4.5 * (this.flow || 0) - (cam.aspect < 0.8 ? 11 : 8) * (this.watch || 0);
    if (Math.abs(fov - cam.fov) > 0.02) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (!this.quiet) W.updateFades(dt, cam.position, this._p.set(c.x, c.y - 0.1, c.z), snap);
  }
}
