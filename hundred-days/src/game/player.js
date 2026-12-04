/**
 * The player citizen: third-person movement, seats, energy, and the follow camera.
 */
import * as THREE from 'three';
import { CLIPS } from '../animation/clips.js';
import { Body } from './citizens.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Player {
  constructor(game, dna) {
    this.game = game;
    this.world = game.world;
    this.dna = dna;
    this.env = { ground: () => this.world.ground(), seatY: 0.46, surfaceY: 0, targets: {} };
    this.body = new Body(game.scene, dna, this.env);
    this.state = 'free';
    this.energy = 1;
    this.drawn = 0; // wind drawn at the stools today
    this.vel = new THREE.Vector3();
    this.radius = 0.28;
    this.seat = null;
    this.awake = true;
    this.moving = 0;
    this.body.play('idle', { fade: 0 });
  }
  get pos() { return this.body.pos; }
  headPos(out) { return this.body.headPos(out); }

  /** Energy cap follows the Heartwell: a failing reserve can't wind anyone fully. */
  cap(reserve) { return 0.35 + 0.65 * reserve; }

  update(dt, input, camYaw, ctx) {
    const B = this.body;
    const hoursDt = ctx.gameDt;
    if (this.state === 'free') {
      let mx = input.move.x, my = input.move.y;
      const m = Math.min(1, Math.hypot(mx, my));
      const tired = this.energy < 0.15;
      const run = input.run && m > 0.5 && !tired;
      if (m > 0.08) {
        // camera-relative direction
        const fwd = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
        const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
        const dir = right.multiplyScalar(mx).add(fwd.multiplyScalar(my)).normalize();
        const yaw = Math.atan2(dir.x, dir.z);
        const d = wrap(yaw - B.yaw);
        B.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * (run ? 7 : 9));
        const clip = run ? 'run' : 'walk';
        if (B.anim.base.name !== clip) B.play(clip, { fade: 0.25, from: B.anim.base.gait ? B.anim.base.t : 0 });
        const nominal = B.anim.strideLength(clip) / B.anim.clipDur(CLIPS[clip]);
        const k = run ? 1 : Math.max(0.45, m);
        B.anim.base.speed = k;
        const facing = Math.max(0, Math.cos(Math.min(Math.abs(d), Math.PI / 2)));
        const sp = nominal * k * (0.35 + 0.65 * facing);
        B.pos.x += Math.sin(B.yaw) * sp * dt;
        B.pos.z += Math.cos(B.yaw) * sp * dt;
        this.moving = run ? 2 : 1;
      } else {
        if (B.anim.base.name !== 'idle') B.play('idle', { fade: 0.3 });
        this.moving = 0;
      }
      this.world.resolve(B.pos, this.radius);
      for (const c of ctx.bodies) {
        if (c === this || !c.awake) continue;
        const dx = B.pos.x - c.pos.x, dz = B.pos.z - c.pos.z, dd = Math.hypot(dx, dz);
        if (dd < 0.55 && dd > 1e-4) { B.pos.x += (dx / dd) * (0.55 - dd) * 0.5; B.pos.z += (dz / dd) * (0.55 - dd) * 0.5; }
      }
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
    // energy: walking costs, running costs more, stools refill up to the Heartwell's cap
    const cap = this.cap(ctx.reserve);
    if (this.state === 'seated' && this.seat?.group === 'stool') {
      // in the last weeks the Watch rations the stools: a fixed share of wind per citizen per day
      let gain = Math.max(0, Math.min(cap - this.energy, hoursDt * 0.45));
      if (ctx.ration) gain = Math.min(gain, Math.max(0, ctx.ration - this.drawn));
      this.energy += gain; this.drawn += gain;
      this.rationed = ctx.ration && this.drawn >= ctx.ration - 1e-4;
    }
    else if (this.state === 'seated') this.energy = Math.max(0, this.energy - hoursDt * 0.01);
    else this.energy = Math.max(0, this.energy - hoursDt * (0.035 + (this.moving === 2 ? 0.09 : this.moving ? 0.02 : 0)));
    if (this.energy > cap) this.energy = Math.max(cap, this.energy - hoursDt * 0.2);
    this.dna.condition.energy = Math.max(0.12, this.energy);
    if (this._gaitE === undefined || Math.abs(this._gaitE - this.energy) > 0.08) { this._gaitE = this.energy; B.anim.updateGait(); }
  }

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

/** Third-person orbit camera with smoothing and simple occlusion against the district. */
export class FollowCam {
  constructor(camera, world) {
    this.camera = camera;
    this.world = world;
    this.yaw = Math.PI; // behind the player looking north
    this.pitch = 0.32;
    this.dist = 4.4;
    this.target = new THREE.Vector3();
    this.cur = null;
  }
  /**
   * shot: optional { focus, yaw, dist, pitch } the camera eases toward (conversations); the
   * player's own orbit settings are kept and restored afterwards.
   */
  update(dt, focus, input, auto, shot = null) {
    this.yaw += input.look.x;
    this.pitch = Math.max(-0.25, Math.min(1.25, this.pitch + input.look.y));
    this.dist = Math.max(1.6, Math.min(11, this.dist * (1 + input.zoom * 0.25)));
    const k = Math.min(1, dt * 2.5);
    this.blend = (this.blend || 0) + ((shot ? 1 : 0) - (this.blend || 0)) * k;
    if (shot) this.shot = shot;
    if (this.blend > 0.001 && this.shot) {
      const s = this.shot, b = this.blend;
      focus = focus.clone().lerp(s.focus, b);
      const yaw = this.yaw + wrap(s.yaw - this.yaw) * b;
      return this._place(dt, focus, yaw, this.pitch + (s.pitch - this.pitch) * b, this.dist + (s.dist - this.dist) * b);
    }
    this._auto(dt, input, auto);
    return this._place(dt, focus, this.yaw, this.pitch, this.dist);
  }
  _auto(dt, input, auto) {
    // gently swing behind the player while they walk and the camera isn't being steered
    if (auto && auto.moving && Math.abs(input.look.x) < 1e-4) {
      const behind = auto.yaw + Math.PI;
      const d = wrap(behind - this.yaw);
      if (Math.abs(d) < 2.4) this.yaw += d * Math.min(1, dt * 0.6 * auto.moving);
    }
  }
  _place(dt, focus, yaw, pitch, dist) {
    if (!this.cur) this.cur = focus.clone();
    this.cur.lerp(focus, Math.min(1, dt * 7));
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    // occlusion: march out from the focus and stop before walls and the Heartwell
    let d = dist;
    for (let s = 0.4; s <= dist; s += 0.2) {
      const p = this.cur.clone().addScaledVector(dir, s);
      const blocked = !this.world.inWalkable(p.x, p.z, -0.6) || (Math.hypot(p.x, p.z) < 2.3 && p.y < 6.2) || (Math.hypot(p.x, p.z) < 3.4 && p.y < 0.8);
      if (blocked) { d = Math.max(0.8, s - 0.3); break; }
    }
    this.curDist = this.curDist === undefined ? d : d < this.curDist ? d : this.curDist + (d - this.curDist) * Math.min(1, dt * 3);
    this.camera.position.copy(this.cur).addScaledVector(dir, this.curDist);
    this.camera.position.y = Math.max(0.25, this.camera.position.y);
    this.camera.lookAt(this.cur);
  }
}
