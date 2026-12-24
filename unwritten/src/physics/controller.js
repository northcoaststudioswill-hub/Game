// Third-person character controller (kinematic).
// Owns position/velocity/facing and the high-level action state machine:
//   ground | air | dodge | climb | interact | attack | wave | held | cling
// It knows nothing about rendering; the Animator reads its public fields.

import * as THREE from 'three';
import { damp, clamp, clamp01, angleDiff, lerp, smoothstep, easeInOutSine, easeOutCubic } from '../core/math.js';
import { ATTACK_DEFS, HEAVY, PLUNGE } from '../animation/motions.js';

export const MOVE = {
  walk: 1.75, run: 4.6, sprint: 7.2, crouch: 1.7,
  accel: 30, decel: 26, airAccel: 10,
  gravityUp: 19, gravityDown: 27, jumpSpeed: 6.9, maxFall: 30,
  // a step up to stepUp is walked (the Makers' treads are 0.5); anything taller is a jump and a mantle (from 0.55)
  stepUp: 0.55, snapDown: 0.6,
  radius: 0.33, height: 1.72,
  dodgeTime: 0.48, dodgeSpeed: 11.5, dodgeCooldown: 0.12,
  dodgeIFrames: 0.34,                       // seconds from the start of a dodge he cannot be touched; the rest is recovery
  dodgeCancel: 0.84,                        // past this fraction of a dodge, a jump or a new direction may end it early
  coyote: 0.14, jumpBuffer: 0.16, dodgeBuffer: 0.3, anticipation: 0.05,
  // stairs: the body glides along the treads' nosing line (feet still land on each tread); running slows on them
  stairUp: 0.68, stairDown: 0.84,
};

// moving as a wave of light: quick, floating, no hands to climb or strike with
export const WAVE = { speed: 8.5, surge: 12.5, accel: 20, turn: 6.5, rise: 8.2, gravity: 15, maxFall: 7, stepUp: 0.55 };

const _wish = new THREE.Vector3();
const LOCKED = { moveX: 0, moveY: 0, attackHeld: false, heavyPressed: false, heavyHeld: false, sprintHeld: false, jumpHeld: false, jumpPressed: false, dodgePressed: false, crouchPressed: false, attackPressed: false, interactPressed: false, walkTogglePressed: false };

export class CharacterController {
  constructor(world) {
    this.world = world;
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.speed = 0; this.turnRate = 0; this.accelFwd = 0; this.braking = 0;
    this.state = 'ground'; this.stateT = 0; this.stateTime = 0;
    this.grounded = true; this.airTime = 0;
    this.crouching = false; this.crouchAmt = 0;
    this.walkToggle = false;
    this.anticip = 0; this.jumpT = -1;
    this.coyote = 0; this.jumpBuffer = 0; this.dodgeBuffer = 0; this.dodgeCd = 0; this.jumpCut = false;
    // the tread under his feet, kept apart from the body's height (pos.y), which glides over stairs
    this.footY = 0; this.footOk = false; this.footX = 0; this.footZ = 0;
    this.slope = 0; this.groundVy = 0; this.stairMul = 1; this.edge = { on: false, r: 0.8 }; this.edgeNear = false;   // rise per metre along his travel (+ uphill), the body's vertical speed on the ground
    this.dodgePhase = ''; this.recovery = 0;  // 'iframes' | 'recovery' | '' and seconds of committed recovery left (for combat)
    this.attackIndex = 0; this.attackQueued = false; this.attackHitOpen = false;
    this.attackPower = 1;                    // gameplay hook (reinforced arm etc.)
    this.charging = false; this.heavyCharge = 0; this.chargeT = 0; this.holdT = 0;   // the heavy
    this.dash = false; this.riposte = false; this.riposteT = 0; this.plungeLanded = false;
    this.hurtT = 0;                          // [combat] flinching from a Draft's stroke: no blow begins (see hurt())
    this.slowT = 0; this.slowK = 1;          // [the Clay Pits] his feet clogged with slip: slower on the ground (see clog())
    this.rayHold = -1; this.rayCharge = 0;   // the ray, held to charge
    // holding a pose (Ochre's memory): hold Interact with nothing to reach; a blow straight out of it is an ambush
    this.canPose = false; this.posing = false; this.poseHold = 0; this.poseT = 0; this.poseAmt = 0; this.ambushT = 0; this.ambush = false;
    this.climb = { ledgeYLocal: 0, handsLocal: [new THREE.Vector3(), new THREE.Vector3()], from: new THREE.Vector3(), hang: new THREE.Vector3(), mid: new THREE.Vector3(), to: new THREE.Vector3(), handsWorld: [new THREE.Vector3(), new THREE.Vector3()], duration: 1 };
    this.interactLocal = new THREE.Vector3(); this.interactWorld = new THREE.Vector3(); this.interactDuration = 1.4; this.onInteractPeak = null;
    this.lookYaw = 0; this.lookPitch = 0; this.focus = null; this.focusAmt = 0;
    this.invulnerable = false;
    this.events = [];
    this.hardLand = 0;
    this.locked = false;                     // a scripted moment (changing form): no input reaches the body
    this.wall = null;                        // [the Hod] what he can take hold of that is not a ledge: { grab(c), step(c, dt, input, mag) }
    this.toss = -1; this.call = 0; this.caught = 0;   // [the plumb] throwing it (seconds in, -1 not), a hand out for it, and it coming into the hand (gameplay/plumb.js)
    this.armed = false; this.aim = 0; this.aimPitch = 0; this.recoil = 0; this.fireCd = 0; this.camYaw = 0; this.sinceShot = 9; this.rayBuf = 0; this.squared = this.armHeld = this.rayHot = false; this.rayReady = true; this.aimYaw = this.aimTo = null;   // the ray arm
  }

  /** Enter or leave the wave state (the form change itself is staged by gameplay/waveform.js). */
  setWave(on) {
    if (on) { this.crouching = false; this.braking = 0; this.jumpT = -1; this.anticip = 0; this.setState('wave'); }
    else if (this.state === 'wave') this.setState('ground');
  }

  teleport(x, y, z, yaw = 0) {
    this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.state = 'ground'; this.stateT = 0; this.braking = 0; this.footOk = false; this.bodyVy = 0;
  }

  setState(s) { this.state = s; this.stateT = 0; this.stateTime = 0; if (s !== 'ground' && s !== 'dodge') this.footOk = false; }
  /** Invulnerable this frame (a dodge's opening): the name combat reads. */
  get invuln() { return this.invulnerable; }
  get busy() { return this.state !== 'ground' && this.state !== 'air'; }

  /** Begin the reach animation toward a world point; `onPeak` fires when the hand arrives. */
  startInteract(worldPoint, duration = 1.5, onPeak = null) {
    if (this.state !== 'ground') return false;
    this.interactWorld.copy(worldPoint); this.interactDuration = duration; this.onInteractPeak = onPeak;
    this.crouching = false;
    this.setState('interact');
    return true;
  }

  update(dt, input, camYaw, camPitch = 0) {
    const W = this.world, P = MOVE;
    if (this.locked) input = LOCKED;
    this._dt = dt;
    this.camYaw = camYaw; this.fireCd = Math.max(0, this.fireCd - dt); this.sinceShot += dt; this.rayBuf = Math.max(0, this.rayBuf - dt);
    this.events.length = 0;
    const prevYaw = this.yaw;
    const fwdX = Math.sin(camYaw), fwdZ = Math.cos(camYaw);
    // camera-relative wish direction (right = (-fz, 0, fx))
    _wish.set(input.moveY * fwdX - input.moveX * fwdZ, 0, input.moveY * fwdZ + input.moveX * fwdX);
    let mag = Math.min(1, _wish.length());
    if (mag > 1e-4) _wish.multiplyScalar(1 / _wish.length()); else mag = 0;
    const wishYaw = Math.atan2(_wish.x, _wish.z);
    const prevSpeedF = this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw);

    this.jumpBuffer = input.jumpPressed ? P.jumpBuffer : Math.max(0, this.jumpBuffer - dt);
    this.dodgeBuffer = input.dodgePressed ? P.dodgeBuffer : Math.max(0, this.dodgeBuffer - dt);
    this.dodgeCd = Math.max(0, this.dodgeCd - dt);
    this.hardLand = Math.max(0, this.hardLand - dt);
    this.riposteT = Math.max(0, this.riposteT - dt);
    this.hurtT = Math.max(0, this.hurtT - dt);
    if (this.slowT > 0) this.slowT = Math.max(0, this.slowT - dt);
    if (input.attackHeld) this.holdT += dt; else this.holdT = 0;
    if (!this.armed) { this.rayHold = -1; this.rayCharge = 0; this.squared = false; }
    if (input.walkTogglePressed) this.walkToggle = !this.walkToggle;
    this.stateTime += dt;

    switch (this.state) {
      case 'ground': this._ground(dt, input, mag, wishYaw); break;
      case 'air': this._air(dt, input, mag, wishYaw); break;
      case 'dodge': this._dodge(dt, input, mag, wishYaw); break;
      case 'climb': this._climb(dt); break;
      case 'interact': this._interact(dt); break;
      case 'attack': this._attack(dt, input, mag, wishYaw); break;
      case 'wave': this._wave(dt, input, mag, wishYaw); break;
      case 'held': this._held(dt, input); break;
      case 'cling': if (this.wall) this.wall.step(this, dt, input, mag); else this.setState('air'); break;   // [the Hod] on something that moves (low/hod/rider.js)
    }

    // derived values for animation
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    const tr = dt > 0 ? angleDiff(prevYaw, this.yaw) / dt : 0;
    this.turnRate = damp(this.turnRate, tr, 10, dt);
    const sf = this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw);
    this.accelFwd = damp(this.accelFwd, dt > 0 ? clamp((sf - prevSpeedF) / dt, -30, 30) : 0, 8, dt);
    this.crouchAmt = damp(this.crouchAmt, this.crouching && (this.state === 'ground') ? 1 : 0, 11, dt);
    if (this.state !== 'ground' && this.posing) { this.posing = false; this.poseHold = 0; }
    this.poseAmt = damp(this.poseAmt, this.posing ? 1 : 0, this.posing ? 4 : 9, dt);
    if (this.ambushT > 0) this.ambushT -= dt;
    this.lookYaw = angleDiff(this.yaw, camYaw); this.lookPitch = camPitch;
    this.grounded = this.state !== 'air' && this.state !== 'climb' && this.state !== 'held' && this.state !== 'cling';
    this.invulnerable = this.state === 'dodge' && this.stateTime < P.dodgeIFrames;
    this.dodgePhase = this.state !== 'dodge' ? '' : this.invulnerable ? 'iframes' : 'recovery';
    this.recovery = this.state === 'dodge' ? (this.invulnerable ? 0 : Math.max(0, P.dodgeTime * P.dodgeCancel - this.stateTime)) : this.hardLand;
    this.aim = damp(this.aim, this.armed && (this.state === 'ground' || this.state === 'air') ? 1 : 0, this.armed ? 17 : 10, dt);
    this.aimPitch = damp(this.aimPitch, this.aimTo ?? clamp(camPitch - 0.1, -1, 0.9), 24, dt);
    this.recoil = damp(this.recoil, 0, 9, dt);
  }

  // ------------------------------------------------------------------ helpers
  _moveHorizontal(dt, stepUp) {
    const ox = this.pos.x, oz = this.pos.z;
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    const steep = this.world.limitSlope(this.pos, ox, oz);
    if (this.world.resolve(this.pos, MOVE.radius, MOVE.height, stepUp) || steep) {
      // slide: remove the velocity component going into the wall
      const nx = this.world.hitX, nz = this.world.hitZ, vn = this.vel.x * nx + this.vel.z * nz;
      if (vn < 0) { this.vel.x -= nx * vn; this.vel.z -= nz * vn; }
      // and no faster than he actually got anywhere (wedged in a corner he stands, he does not run on the spot)
      if (dt > 0) {
        const ax = (this.pos.x - ox) / dt, az = (this.pos.z - oz) / dt, a2 = ax * ax + az * az, v2 = this.vel.x * this.vel.x + this.vel.z * this.vel.z;
        if (a2 < v2) { const k = Math.sqrt(a2 / v2); this.vel.x *= k; this.vel.z *= k; }
      }
    }
  }

  /** Where his feet are: the tracked tread, unless something moved him (a teleport, a scripted move). */
  _footBase() {
    if (this.footOk && Math.abs(this.footY - this.pos.y) < 0.6 && Math.abs(this.footX - this.pos.x) + Math.abs(this.footZ - this.pos.z) < 1) return this.footY;
    return this.pos.y;
  }

  /** Moves over the ground: walls are met and treads stepped from the feet's level, and the body glides along
   *  stairs instead of dropping or popping at every tread. Returns false when the ground fell away (more than `snap`). */
  _groundMove(dt, snap) {
    const P = MOVE, W = this.world;
    const had = this.footOk, base = this._footBase(), py = this.pos.y, fx = this.footX, fz = this.footZ;
    this.pos.y = base; this._moveHorizontal(dt, P.stepUp); this.pos.y = py;
    const g = W.groundHeight(this.pos.x, this.pos.z, base + P.stepUp);
    if (base - g > snap) { this.footOk = false; this.edge.on = false; this.groundVy = 0; return false; }
    const dg = had && base === this.footY ? g - base : 0;
    if (!had) this.edge.on = false;
    const H = this._bodyLevel(g, dg, fx, fz), y0 = this.pos.y;
    this.footY = g; this.footOk = true; this.footX = this.pos.x; this.footZ = this.pos.z;
    // on a stair: carried along its line at his speed and eased onto it; elsewhere held close to the ground.
    // Never far below or above the tread underfoot.
    // The body is a critically damped spring after that level, fed the rate the level itself moves at (along a
    // stair's line, or the ground's own rise over even slopes), so it keeps up without lag and a corner in the
    // line (a stair's head or foot, a fresh estimate at a tread) is rounded off instead of felt as a jolt.
    const stair = this.edge.on || this.edgeNear;
    this.slopeFF = damp(this.slopeFF || 0, stair ? this.slope : 0, 12, dt);
    const sp = Math.hypot(this.vel.x, this.vel.z);
    // the ground's own rise, eased (a pebble's edge is one frame's jump, a slope goes on)
    this.groundRate = damp(this.groundRate || 0, !stair && had && Math.abs(dg) < 0.08 && dt > 0 ? clamp(dg / dt, -sp, sp) : 0, 14, dt);
    const hv = stair ? this.slopeFF * sp : this.groundRate;
    const w = stair ? 13 : 22;
    let vy = this.bodyVy || 0;
    if (dt > 0) {
      const h = Math.min(dt, 1 / 30);
      // and pulled harder the further it strays from the tread underfoot (a stop and a turn back near an edge)
      const far = Math.max(0, Math.abs(y0 - g) - 0.33) * Math.sign(g - y0);
      vy += (w * w * (H - y0) + 2 * w * (hv - vy) + 700 * far) * h;
    }
    let y = y0 + vy * dt;
    const yc = clamp(y, g - 0.44, g + 0.44);
    if (yc !== y) { vy = dt > 0 ? (yc - y0) / dt : 0; y = yc; }
    if (!stair && Math.abs(H - y) < 0.002 && Math.abs(vy - hv) < 0.05) { y = H; vy = hv; }
    this.pos.y = y; this.vel.y = 0; this.bodyVy = vy;
    this.groundVy = damp(this.groundVy, vy, 10, dt);
    return true;
  }

  /** The body's level over ground g (dg: how far the ground underfoot just stepped; fx, fz: where the feet were).
   *  Over even ground and slopes it is g. On a stair it is the line through the middle of each riser, found from
   *  the treads he crosses (their rise and their spacing), so the body glides while the feet land on each tread. */
  _bodyLevel(g, dg, fx, fz) {
    const P = MOVE, W = this.world, E = this.edge, x = this.pos.x, z = this.pos.z;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    let dx = Math.sin(this.yaw), dz = Math.cos(this.yaw);
    if (sp > 0.2) { dx = this.vel.x / sp; dz = this.vel.z / sp; }
    const yMax = g + P.stepUp + 0.05, adg = Math.abs(dg);
    this.edgeNear = false;
    // crossing a tread's edge (somewhere between where the feet were and are)
    if (adg > 0.08 && adg <= P.stepUp + 0.06) {
      // where along this frame's step the edge was: two halvings (the ground there is the old tread or the new)
      let lo = 0, hi = 1;
      for (let k = 0; k < 2; k++) { const m = (lo + hi) * 0.5, h = W.groundHeight(fx + (x - fx) * m, fz + (z - fz) * m, yMax); if (Math.abs(h - g) < adg * 0.5) hi = m; else lo = m; }
      const ex = fx + (x - fx) * (lo + hi) * 0.5, ez = fz + (z - fz) * (lo + hi) * 0.5;
      // and where the next one is, ahead along his way: the line runs from the middle of this riser to the middle of that
      const h = g - dg * 0.5;
      let hn = W.groundHeight(ex + dx * 0.85, ez + dz * 0.85, yMax), a0 = 0.06, a1 = 0.85, r = 0, dn = 0;
      if (Math.abs(hn - g) < 0.06) { a0 = 0.85; a1 = 1.6; hn = W.groundHeight(ex + dx * a1, ez + dz * a1, yMax); }
      const off = Math.abs(hn - g) > P.stepUp + 0.06;                    // off the side, or a wall: no telling; go on as before
      if (!off && Math.abs(hn - g) >= 0.06) {
        dn = hn - g;
        for (let k = 0; k < 4; k++) { const m = (a0 + a1) * 0.5, hm = W.groundHeight(ex + dx * m, ez + dz * m, yMax); if (Math.abs(hm - g) < 0.06) a0 = m; else { a1 = m; dn = hm - g; } }
        r = (a0 + a1) * 0.5;
      }
      E.on = true; E.x = ex; E.z = ez; E.dx = dx; E.dz = dz; E.dg = dg; E.h = h;
      E.last = !off && !(r > 0.2 && dn * dg > 0);                        // the stair's last edge (or a lone step): beyond it the floor goes on
      if (off || E.last) { E.r = E.r || 0.8; E.k = dg / E.r; E.half = Math.abs(dg) * 0.5 + 0.02; }
      else { E.r = r; E.k = (dn + dg) * 0.5 / r; E.half = Math.max(Math.abs(dg), Math.abs(dn)) * 0.5 + 0.02; }
    }
    if (E.on) {
      const d = (x - E.x) * E.dx + (z - E.z) * E.dz;
      if (Math.abs(d) > E.r * 1.6) E.on = false;
      else {
        let L = E.h + d * E.k;
        if (E.last && d > 0) L = E.dg < 0 ? Math.max(L, g) : Math.min(L, g);
        L = clamp(L, g - E.half, g + E.half);
        // how much of the line to follow: all of it going with the stair, less going across it, none standing (eased)
        const al = dx * E.dx + dz * E.dz;
        const wt = Math.abs(al) * smoothstep(0.1, 0.8, sp);
        E.w = damp(E.w ?? 0, wt, wt > E.w ? 30 : 8, this._dt);       // on at once when moving; off gently when he stops
        this.slope = E.k * al * E.w * (E.last && d > 0 && L === g ? 0 : 1);
        return g + (L - g) * E.w;
      }
    }
    // approaching the first tread: begin down (or up) toward the line before reaching its edge
    this.slope = 0;
    if (sp < 0.3) return g;
    // (on open ground, where the last look found nothing, only every other frame: it is 0.4 m ahead)
    if (this._clear && (this._probeN = (this._probeN | 0) + 1) & 1) return g;
    const a = 0.4, hf = W.groundHeight(x + dx * a, z + dz * a, yMax), s = hf - g;
    this._clear = Math.abs(s) < 0.08 || Math.abs(s) > P.stepUp + 0.06;
    if (this._clear) return g;
    const hm = W.groundHeight(x + dx * a * 0.5, z + dz * a * 0.5, yMax), dEdge = Math.abs(hm - g) > 0.04 ? 0.1 : 0.3;
    this.edgeNear = true; this.slope = s * 0.5 / a;
    return g + s * 0.5 * (1 - dEdge / a);
  }

  _steer(dt, mag, wishYaw, targetSpeed, accel, turnSpeed) {
    const tx = Math.sin(wishYaw) * targetSpeed * (mag > 0 ? 1 : 0), tz = Math.cos(wishYaw) * targetSpeed * (mag > 0 ? 1 : 0);
    const dx = tx - this.vel.x, dz = tz - this.vel.z, d = Math.hypot(dx, dz);
    const a = (mag > 0 ? accel : MOVE.decel) * dt;
    if (d <= a || d < 1e-6) { this.vel.x = tx; this.vel.z = tz; } else { this.vel.x += dx / d * a; this.vel.z += dz / d * a; }
    if (mag > 0.05) this.yaw += clamp(angleDiff(this.yaw, wishYaw), -turnSpeed * dt, turnSpeed * dt);
  }

  _tryClimb(minH, maxH) {
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const L = this.world.findLedge(this.pos, fx, fz, MOVE.radius, minH, maxH);
    if (!L) return this.wall ? this.wall.grab(this) : false;
    return this.climbTo(L);
  }
  /** Up over an edge: { top, x, z, nx, nz } (findLedge's). */
  climbTo(L, seconds = 0) {
    const c = this.climb, h = L.top - this.pos.y;
    this.yaw = Math.atan2(-L.nx, -L.nz);
    c.from.copy(this.pos);
    c.hang.set(L.x + L.nx * 0.36, Math.max(this.pos.y, L.top - 1.42), L.z + L.nz * 0.36);
    c.mid.set(L.x + L.nx * 0.30, L.top - 0.58, L.z + L.nz * 0.30);
    c.to.set(L.x - L.nx * 0.40, L.top, L.z - L.nz * 0.40);
    const rx = -L.nz, rz = L.nx;                                   // along the edge
    c.handsWorld[0].set(L.x - rx * 0.21 - L.nx * 0.05, L.top + 0.02, L.z - rz * 0.21 - L.nz * 0.05);
    c.handsWorld[1].set(L.x + rx * 0.21 - L.nx * 0.05, L.top + 0.02, L.z + rz * 0.21 - L.nz * 0.05);
    // make sure hand 0 is the character's left
    const lx = Math.cos(this.yaw), lz = -Math.sin(this.yaw);
    if ((c.handsWorld[0].x - L.x) * lx + (c.handsWorld[0].z - L.z) * lz < 0) { const t = c.handsWorld[0]; c.handsWorld[0] = c.handsWorld[1]; c.handsWorld[1] = t; }
    c.duration = seconds || 0.62 + 0.36 * clamp01((h - 0.5) / 1.6);
    c.top = L.top;
    this.vel.set(0, 0, 0); this.crouching = false;
    this.setState('climb');
    this.events.push({ type: 'climb' });
    return true;
  }

  _startJump() { this.jumpT = MOVE.anticipation; this.jumpBuffer = 0; }

  _startAttack(index, opts = {}) {
    this.attackSeq = (this.attackSeq || 0) + 1; this.attackIndex = index; this.attackQueued = false; this.attackHitOpen = false; this.attackHitDone = false;
    this.crouching = false;
    this.dash = !!opts.dash; this.plungeLanded = false;
    this.charging = !!ATTACK_DEFS[index].charge; this.chargeT = opts.charged || 0; this.heavyCharge = 0;
    // a riposte: the first blow after a perfect dodge lands twice as hard
    this.riposte = this.riposteT > 0; this.riposteT = 0;
    // soft targeting: turn to the best target ahead and lunge far enough to reach it
    const T = this.strikeTarget = this.targeter ? this.targeter.forStrike(this.yaw) : null;
    if (T) { const dx = T.x - this.pos.x, dz = T.z - this.pos.z; if (Math.hypot(dx, dz) > 0.3) this.yaw = Math.atan2(dx, dz); }
    // straight out of a pose, at one that was not after him: the model moves
    this.ambush = this.ambushT > 0 && !!T && T.mode === 'life'; this.ambushT = 0;
    if (this.ambush) this.events.push({ type: 'ambush' });
    this.setState('attack');
  }

  /**
   * [combat] A Draft's stroke reached him (drafts.js hurtPlayer). A light one: a flinch, no blow begins for a
   * tenth of a second. A hard one: knocked off his line for a moment (slowed, no jump, no blow), and a blow still
   * winding is broken off. Short on purpose: it never lasts long enough for the next stroke to catch him in it.
   */
  hurt(hard) {
    this.hurtT = Math.max(this.hurtT, hard ? 0.3 : 0.12); this.charging = false; this.hurtSeq = (this.hurtSeq || 0) + 1; this.hurtHard = !!hard;
    if (!hard) return;
    this.hardLand = Math.max(this.hardLand, 0.24);
    const def = ATTACK_DEFS[this.attackIndex];
    if (this.state === 'attack' && !def.plunge && this.stateT < def.hit[1]) { this.attackQueued = false; this.attackHitOpen = false; this.setState('ground'); }
  }

  /** How hard the current blow lands (times the arm's own power): the move, a run-in, a riposte, the charge. */
  get strikeMul() {
    const def = ATTACK_DEFS[this.attackIndex];
    let m = def.power || (this.attackIndex === 2 ? 1.5 : 1);
    if (def.charge) m += 1.4 * this.heavyCharge;
    if (this.dash) m *= 1.35;
    if (this.riposte) m *= 2;
    if (this.ambush) m *= 2;
    return m;
  }

  /**
   * [Ahn-Meru] Lifted off the ground and held by something (meru/life/setter.js: the Setter's two-peel scoop).
   * While held he does not move himself: the holder sets pos every frame. A strike or a dodge pressed while
   * held is not lost: it goes out as a { type: 'struggle', kind: 'strike' | 'dodge' } event for the holder to
   * judge (in time, it breaks his hold). release() lets him drop from where he is, as from a jump.
   */
  hold() {
    this.crouching = false; this.braking = 0; this.jumpT = -1; this.anticip = 0; this.charging = false; this.posing = false;
    this.attackQueued = false; this.attackHitOpen = false; this.rayHold = -1; this.vel.set(0, 0, 0);
    this.setState('held');
  }
  release(vx = 0, vy = 0, vz = 0) {
    if (this.state !== 'held') return;
    this.vel.set(vx, vy, vz); this.airTime = 0; this.coyote = 0; this.jumpCut = true;
    this.setState('air');
  }
  _held(dt, input) {
    this.vel.set(0, 0, 0);
    if (input.attackPressed || input.heavyPressed) this.events.push({ type: 'struggle', kind: 'strike' });
    if (input.dodgePressed || input.jumpPressed) this.events.push({ type: 'struggle', kind: 'dodge' });
    this.dodgeBuffer = 0; this.jumpBuffer = 0;   // spent on the struggle, not saved for after
  }

  /**
   * [The Clay Pits] His feet clogged with slip (pits/life/mill.js: the pug-mill's thrown slip, or a patch of it on
   * the floor): for `seconds` his speed on the ground is `k` of what it would be (a walk, a run, a sprint alike).
   * A dodge shakes it off at once; a jump, a blow and the air are untouched. Nothing else changes, and with no
   * clog nothing at all does.
   */
  clog(seconds, k = 0.5) { this.slowK = this.slowT > 0 ? Math.min(this.slowK, k) : k; this.slowT = Math.max(this.slowT, seconds); }
  get clogged() { return this.slowT > 0; }

  _startDodge(mag, wishYaw) {
    this.slowT = 0;                           // [the Clay Pits] a dodge shakes the slip off his feet
    if (mag > 0.2) this.yaw = wishYaw;
    this.dodgeBuffer = 0; this.braking = 0; this.jumpT = -1; this.anticip = 0;
    this.dodgeYaw = this.yaw; this.crouching = false;
    this.setState('dodge');
    this.events.push({ type: 'dodge' });
  }

  // ------------------------------------------------------------------ states
  _ground(dt, input, mag, wishYaw) {
    const P = MOVE, W = this.world;
    if (this._pose(dt, input, mag)) mag = 0;
    if (input.crouchPressed) this.crouching = !this.crouching;
    const sq = this.squared, sprinting = input.sprintHeld && mag > 0.5 && !this.crouching && !sq;
    if (sprinting) this.walkToggle = false;
    let target;
    if (this.crouching) target = P.crouch * Math.min(1, mag * 1.2);
    else if (sprinting) target = P.sprint;
    else if (this.walkToggle) target = P.walk * mag;
    else target = mag < 0.55 ? P.walk * (mag / 0.55) : lerp(P.walk, P.run, (mag - 0.55) / 0.45);
    if (sq) target = Math.min(target, 3.1);   // aiming: he goes any way, facing what he aims at
    if (this.hardLand > 0) target *= 0.35;
    if (this.slowT > 0) target *= this.slowK;  // [the Clay Pits] clogged with slip
    // a stair: slower climbing it, a little slower running down it (a walk is left alone)
    const st = smoothstep(0.18, 0.5, Math.abs(this.slope));
    this.stairMul = damp(this.stairMul, 1 - st * (1 - (this.slope > 0 ? P.stairUp : P.stairDown)), 6, dt);
    target *= lerp(1, this.stairMul, smoothstep(1.6, 3.6, target));
    let turnSpeed = lerp(15, 8.5, clamp01(this.speed / P.sprint));
    // reversing at speed: plant, brake and turn as the body slows, rather than spinning on the spot
    const rev = Math.abs(angleDiff(this.yaw, wishYaw));
    if (sq) this.braking = 0;
    if (!sq && mag > 0.3 && rev > 2.0 && this.speed > P.run * 0.75) this.braking = Math.max(this.braking, 0.32);
    if (this.braking > 0) {
      this.braking -= dt;
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), sf = Math.max(0, this.vel.x * fx + this.vel.z * fz);
      const ns = Math.max(0, sf - P.decel * 1.25 * dt);                 // a hard stop along the old heading
      this.vel.x = fx * ns; this.vel.z = fz * ns;
      if (mag > 0.05) this.yaw += clamp(angleDiff(this.yaw, wishYaw), -3.2 * dt, 3.2 * dt);
      if (ns < P.walk || mag < 0.05) this.braking = 0;
    } else {
      this._steer(dt, mag, wishYaw, target, P.accel * (this.jumpT >= 0 ? 0.3 : 1), sq ? 0 : turnSpeed); if (sq) this._square(dt);
      const L = this.lockTarget;
      if (L && !sq && mag < 0.3) this.yaw += clamp(angleDiff(this.yaw, Math.atan2(L.x - this.pos.x, L.z - this.pos.z)), -10 * dt, 10 * dt);
    }
    // stay on the ground over slopes and stairs (the body glides; the feet find each tread)
    if (!this._groundMove(dt, P.snapDown)) {
      this.coyote = P.coyote; this.vel.y = 0; this.airTime = 0; this.jumpCut = true;
      this.setState('air'); this.jumpT = -1; this.anticip = 0;
      return;
    }

    // jump (with a brief anticipation) or ledge climb
    if (this.jumpT >= 0) {
      this.jumpT -= dt;
      this.anticip = 1 - clamp01(this.jumpT / P.anticipation);
      if (this.jumpT <= 0) {
        this.jumpT = -1; this.anticip = 0;
        this.vel.y = P.jumpSpeed; this.airTime = 0; this.coyote = 0; this.jumpCut = false; this.crouching = false;
        this.setState('air');
        this.events.push({ type: 'jump' });
        return;
      }
    } else {
      this.anticip = 0;
      if (this.jumpBuffer > 0 && this.hardLand <= 0) {
        if (!this._tryClimb(0.55, 2.25)) this._startJump(); else { this.jumpBuffer = 0; return; }
      }
    }
    if (this.dodgeBuffer > 0 && this.dodgeCd <= 0) { this._startDodge(mag, wishYaw); return; }
    if (this.armed) { this._rayInput(dt, input); if (!this.armHeld) return; }   // (held up, his other hand is still his own)
    if (this.hurtT > 0) return;               // [combat] flinching from a stroke: no blow begins yet
    if (input.heavyPressed) { if (mag > 0.3) this.yaw = wishYaw; this._startAttack(HEAVY); return; }
    if (input.attackPressed) {
      if (mag > 0.3) this.yaw = wishYaw;
      this._startAttack(0, { dash: this.speed > MOVE.run + 0.8 });     // at a sprint: a running lunge
    }
  }

  /** Holding a pose: Interact held, still, with nothing to reach. Any real move breaks it. Returns whether he holds it. */
  _pose(dt, input, mag) {
    const leave = mag > 0.3 || input.jumpPressed || input.dodgePressed || input.crouchPressed || input.attackPressed || input.heavyPressed || this.armed || !this.canPose;
    if (!this.posing) {
      if (this.canPose && input.interactHeld && mag < 0.2 && this.speed < 0.8 && !this.crouching && !this.armed) {
        this.poseHold += dt;
        if (this.poseHold > 0.45) { this.posing = true; this.poseT = 0; this.events.push({ type: 'pose' }); }
      } else this.poseHold = 0;
      return this.posing;
    }
    if (leave) {
      this.posing = false; this.poseHold = 0; this.ambushT = 0.8;
      this.events.push({ type: 'unpose', held: this.poseT });
      return false;
    }
    this.poseT += dt; this.vel.x *= 0.5; this.vel.z *= 0.5;
    return true;
  }

  /** Round to face what he aims at. */
  _square(dt) { this.yaw += clamp(angleDiff(this.yaw, this.aimYaw ?? this.camYaw), -15 * dt, 15 * dt); }

  /**
   * The ray arm (gameplay/aim.js). The press fires, at once, or as soon as the arm is up; held on, the next one gathers,
   * and letting go looses it. With the arm up to stay (armHeld false) the strike buttons fire; held up by the aim
   * button, only fire does, and a strike is a strike.
   */
  _rayInput(dt, input) {
    const press = input.firePressed || (!this.armHeld && (input.attackPressed || input.heavyPressed)), held = input.fireHeld || (!this.armHeld && (input.attackHeld || input.heavyHeld));
    if (press) { this.rayBuf = 0.45; if (this.rayHot) { this.rayBuf = 0; this.events.push({ type: 'dry' }); } }
    if (this.rayBuf > 0 && this.fireCd <= 0 && this.aim > 0.6 && this.rayReady && !this.rayHot) { this.rayBuf = 0; this.rayHold = 0; this._fire(0); return; }
    if (this.rayHold < 0) return;
    if (held && !this.rayHot) {
      const k = this.rayCharge; this.rayHold += dt; this.rayCharge = clamp01((this.rayHold - 0.32) / 0.75);
      if (k === 0 && this.rayCharge > 0) this.events.push({ type: 'gather' });
    } else { const k = this.rayCharge; this.rayHold = -1; this.rayCharge = 0; if (k > 0.3 && !this.rayHot) this._fire(k); }
  }
  _fire(charge) { this.fireCd = 0.34; this.events.push({ type: 'fire', charge }); }

  _wave(dt, input, mag, wishYaw) {
    const V = WAVE, W = this.world;
    const target = (input.sprintHeld ? V.surge : V.speed) * mag;
    this._steer(dt, mag, wishYaw, target, V.accel, V.turn);
    this._moveHorizontal(dt, V.stepUp);
    // floats: rises on a surge, sinks slowly, and glides down drops instead of falling
    const g = W.groundHeight(this.pos.x, this.pos.z, this.pos.y + V.stepUp);
    const onGround = this.pos.y - g < 0.05;
    if (input.jumpPressed && onGround) { this.vel.y = V.rise; this.events.push({ type: 'jump' }); }
    this.vel.y = Math.max(this.vel.y - V.gravity * dt, -V.maxFall);
    this.pos.y += this.vel.y * dt;
    if (this.pos.y <= g) { this.pos.y = g; this.vel.y = 0; }
    this.airTime = onGround ? 0 : this.airTime + dt;
  }

  _air(dt, input, mag, wishYaw) {
    const P = MOVE, W = this.world;
    this.airTime += dt; this.coyote -= dt;
    // late jump just after walking off an edge
    if (this.coyote > 0 && this.jumpBuffer > 0) { this.vel.y = P.jumpSpeed; this.coyote = 0; this.jumpBuffer = 0; this.jumpCut = false; this.events.push({ type: 'jump' }); }
    if (!this.jumpCut && !input.jumpHeld && this.vel.y > 2.2) { this.vel.y *= 0.55; this.jumpCut = true; }
    if (this.armed) this._rayInput(dt, input);
    if ((!this.armed || this.armHeld) && (input.attackPressed || input.heavyPressed)) {
      // high enough above the ground: the plunge
      const below = this.pos.y - W.groundHeight(this.pos.x, this.pos.z, this.pos.y + 0.25);
      if (below > 0.75) { if (mag > 0.3) this.yaw = wishYaw; this._startAttack(PLUNGE); this.vel.y = Math.min(this.vel.y, 2.5); return; }
    }
    this.vel.y -= (this.vel.y > 0 ? P.gravityUp : P.gravityDown) * dt;
    if (this.vel.y < -P.maxFall) this.vel.y = -P.maxFall;

    const cur = Math.hypot(this.vel.x, this.vel.z);
    if (mag > 0) this._steer(dt, mag, wishYaw, Math.max(P.run * mag, Math.min(cur, P.sprint)), P.airAccel, this.squared ? 0 : 7);
    if (this.squared) this._square(dt);
    this._moveHorizontal(dt, 0.12);
    this.pos.y += this.vel.y * dt;

    // catch a ledge when moving into it near the top of the arc
    if (this.vel.y < 3.2 && this.airTime > 0.08 && (mag > 0.2 || cur > 1.5)) {
      if (this._tryClimb(0.30, 2.05)) return;
    }
    const g = W.groundHeight(this.pos.x, this.pos.z, this.pos.y + 0.25);
    if (this.vel.y <= 0 && this.pos.y <= g) {
      const impact = -this.vel.y;
      this.pos.y = g; this.vel.y = 0;
      this.setState('ground');
      this.footY = g; this.footOk = true; this.footX = this.pos.x; this.footZ = this.pos.z; this.bodyVy = 0;
      this.events.push({ type: 'land', impact });
      if (impact > 15) { this.hardLand = 0.32; this.vel.x *= 0.4; this.vel.z *= 0.4; }
    }
  }

  _dodge(dt, input, mag, wishYaw) {
    const P = MOVE;
    this.stateT = clamp01(this.stateTime / P.dodgeTime);
    const t = this.stateT;
    const sp = lerp(P.dodgeSpeed, P.run * 0.8, easeInOutSine(smoothstep(0.25, 1, t)));
    if (mag > 0.2) this.dodgeYaw += clamp(angleDiff(this.dodgeYaw, wishYaw), -2.5 * dt, 2.5 * dt);
    this.yaw = this.dodgeYaw;
    this.vel.x = Math.sin(this.yaw) * sp; this.vel.z = Math.cos(this.yaw) * sp;
    if (!this._groundMove(dt, P.snapDown + 0.2)) { this.airTime = 0; this.jumpCut = true; this.setState('air'); this.dodgeCd = P.dodgeCooldown; return; }
    if (t >= 1) { this.dodgeCd = P.dodgeCooldown; this.setState('ground'); }
    // the tail of the recovery: a jump, or the stick pushed somewhere new, takes over (the i-frames are long over)
    else if (t > P.dodgeCancel && (this.jumpBuffer > 0 || (mag > 0.3 && Math.abs(angleDiff(this.yaw, wishYaw)) > 0.6))) { this.dodgeCd = P.dodgeCooldown; this.setState('ground'); }
    else if ((t > 0.72 || (this.riposteT > 0 && t > 0.15)) && input.attackPressed) { this.dodgeCd = P.dodgeCooldown; this._startAttack(0); }
  }

  _climb(dt) {
    const c = this.climb;
    this.stateT = clamp01(this.stateTime / c.duration);
    const t = this.stateT;
    if (t < 0.18) this.pos.lerpVectors(c.from, c.hang, easeOutCubic(t / 0.18));
    else if (t < 0.60) this.pos.lerpVectors(c.hang, c.mid, easeInOutSine((t - 0.18) / 0.42));
    else {
      const u = easeInOutSine((t - 0.60) / 0.40);
      this.pos.lerpVectors(c.mid, c.to, u);
      this.pos.y = lerp(c.mid.y, c.to.y, Math.min(1, u * 1.35));       // rise first, then travel forward
    }
    // character-space targets for the animator
    const cy = Math.cos(-this.yaw), sy = Math.sin(-this.yaw);
    for (let i = 0; i < 2; i++) {
      const dx = c.handsWorld[i].x - this.pos.x, dz = c.handsWorld[i].z - this.pos.z;
      c.handsLocal[i].set(dx * cy + dz * sy, c.handsWorld[i].y - this.pos.y, -dx * sy + dz * cy);
    }
    c.ledgeYLocal = c.top - this.pos.y;
    this.vel.set(0, 0, 0);
    if (t >= 1) { this.pos.copy(c.to); this.setState('ground'); }
  }

  _interact(dt) {
    this.stateT = clamp01(this.stateTime / this.interactDuration);
    this.vel.x = damp(this.vel.x, 0, 14, dt); this.vel.z = damp(this.vel.z, 0, 14, dt);
    const dx = this.interactWorld.x - this.pos.x, dz = this.interactWorld.z - this.pos.z;
    this.yaw += clamp(angleDiff(this.yaw, Math.atan2(dx, dz)), -7 * dt, 7 * dt);
    const cy = Math.cos(-this.yaw), sy = Math.sin(-this.yaw);
    this.interactLocal.set(dx * cy + dz * sy, this.interactWorld.y - this.pos.y, -dx * sy + dz * cy);
    // do not ask the arm to hyper-extend: stop a little short of the object
    const reach = Math.hypot(this.interactLocal.x, this.interactLocal.z);
    if (reach > 0.62) { this.interactLocal.x *= 0.62 / reach; this.interactLocal.z *= 0.62 / reach; }
    if (this.onInteractPeak && this.stateT > 0.32) { const f = this.onInteractPeak; this.onInteractPeak = null; f(); }
    const g = this.world.groundHeight(this.pos.x, this.pos.z, this.pos.y + MOVE.stepUp);
    this.pos.y = damp(this.pos.y, g, 20, dt);
    if (this.stateT >= 1) this.setState('ground');
  }

  _attack(dt, input, mag, wishYaw) {
    const def = ATTACK_DEFS[this.attackIndex], hold = (def.hold || 0) * def.duration;
    // the plunge: falling hard, held in the gather, until the ground
    if (def.plunge && !this.plungeLanded) {
      this.stateTime = Math.min(this.stateTime, hold);
      this.stateT = this.stateTime / def.duration;
      this.vel.y -= MOVE.gravityDown * 2.2 * dt; if (this.vel.y < -24) this.vel.y = -24;
      const L = this.lockTarget || this.strikeTarget;
      if (L) {                                   // drop onto it: drift to land just short of it
        const dx = L.x - this.pos.x, dz = L.z - this.pos.z, d = Math.hypot(dx, dz) || 1, v = clamp((d - 0.9) * 5, 0, 8);
        this.vel.x = damp(this.vel.x, dx / d * v, 12, dt); this.vel.z = damp(this.vel.z, dz / d * v, 12, dt);
        this.yaw += clamp(angleDiff(this.yaw, Math.atan2(dx, dz)), -8 * dt, 8 * dt);
      } else if (mag > 0.3) this._steer(dt, mag, wishYaw, MOVE.run * 0.6, MOVE.airAccel, 4);
      else { this.vel.x *= Math.exp(-3 * dt); this.vel.z *= Math.exp(-3 * dt); }
      this._moveHorizontal(dt, 0.12);
      this.pos.y += this.vel.y * dt;
      const g = this.world.groundHeight(this.pos.x, this.pos.z, this.pos.y + 0.25);
      if (this.pos.y <= g) {
        const impact = -this.vel.y;
        this.pos.y = g; this.vel.set(0, 0, 0); this.plungeLanded = true; this.stateTime = hold + 0.001;
        this.events.push({ type: 'land', impact: Math.min(impact, 14) }, { type: 'plunge', impact });
      }
      return;
    }
    // the heavy: the wind-up is held while the button is, and the charge grows
    if (def.charge && this.charging) {
      this.chargeT += dt;
      this.heavyCharge = clamp01(this.chargeT / 0.9);
      const held = input.attackHeld || input.heavyHeld;
      if ((!held && this.stateTime >= hold * 0.8) || this.chargeT > 3) { this.charging = false; this.events.push({ type: 'release', charge: this.heavyCharge }); }
      else this.stateTime = Math.min(this.stateTime, hold);
    }
    this.stateT = clamp01(this.stateTime / def.duration);
    const t = this.stateT;
    if (input.attackPressed && t > 0.15) this.attackQueued = true;
    // small steering early (or tracking the target), then commit; lunge forward through the strike
    const T = this.strikeTarget;
    let close = false, dist = 0;
    if (T) {
      const dx = T.x - this.pos.x, dz = T.z - this.pos.z; dist = Math.hypot(dx, dz);
      if (t < def.hit[1] && dist > 0.3) this.yaw += clamp(angleDiff(this.yaw, Math.atan2(dx, dz)), -(t < def.hit[0] ? 12 : 5) * dt, (t < def.hit[0] ? 12 : 5) * dt);
      const bR = T.bodyR || 0; dist -= bR;           // a large Draft: close to its edge, not its middle
      close = dist < 0.9;                            // there already: no running through it
    } else if (mag > 0.3 && (t < 0.3 || this.charging)) this.yaw += clamp(angleDiff(this.yaw, wishYaw), -(this.charging ? 4 : 9) * dt, (this.charging ? 4 : 9) * dt);
    let lunge = close ? 0 : (def.lunge + (this.dash ? 1.6 : 0)) * 4.2 * smoothstep(def.hit[0] - 0.16, def.hit[0] + 0.04, t) * (1 - smoothstep(def.hit[1] - 0.1, def.hit[1] + 0.12, t));
    // with a target: close the rest of the gap by the end of the blow (a longer, faster lunge)
    if (T && !close && t < def.hit[1] && !this.charging) {
      // be there early in the hit window, not at its end: from three metres out a quick blow is over in a fifth of a second
      const want = (dist - 0.85) / Math.max(0.06, (Math.min(def.hit[1] - 0.06, def.hit[0] + 0.1) - t) * def.duration);
      lunge = Math.max(lunge, Math.min(want, 13) * smoothstep(Math.max(0, def.hit[0] - 0.34), def.hit[0] - 0.1, t));
    }
    // a run-in carries his speed into the first frames of the blow
    if (this.dash && t < def.hit[0]) lunge = Math.max(lunge, MOVE.run * (1 - t / def.hit[0]));
    this.vel.x = Math.sin(this.yaw) * lunge; this.vel.z = Math.cos(this.yaw) * lunge;
    if (this.charging && mag > 0.3) { this.vel.x = Math.sin(wishYaw) * 0.9 * mag; this.vel.z = Math.cos(wishYaw) * 0.9 * mag; }   // a slow step while winding
    this._moveHorizontal(dt, MOVE.stepUp);
    const g = this.world.groundHeight(this.pos.x, this.pos.z, this.pos.y + MOVE.stepUp);
    if (this.pos.y - g > MOVE.snapDown + 0.2 && !def.plunge) { this.airTime = 0; this.jumpCut = true; this.charging = false; this.setState('air'); return; }
    this.pos.y = damp(this.pos.y, g, 24, dt);

    const wasOpen = this.attackHitOpen;
    this.attackHitOpen = t >= def.hit[0] && t <= def.hit[1];
    if (this.attackHitOpen && !wasOpen) this.events.push({ type: 'attack', index: this.attackIndex });

    // holding Strike through a light blow winds straight into the heavy
    if (this.attackIndex < HEAVY && this.holdT > 0.34 && t >= def.hit[1]) { this._startAttack(HEAVY, { charged: this.holdT - 0.34 }); return; }
    if (this.attackQueued && t >= def.chain && this.attackIndex < 2) { this._startAttack(this.attackIndex + 1); return; }
    if (input.dodgePressed && (t > def.hit[1] || this.charging) && this.dodgeCd <= 0) { this.charging = false; this._startDodge(mag, wishYaw); return; }
    if (t >= 1 || (t > 0.80 && mag > 0.3)) this.setState('ground');
  }

}
