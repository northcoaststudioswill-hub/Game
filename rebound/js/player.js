// The unified movement system. One body, five ways of moving (on foot, board,
// rubber, heavy, sticky, crystal) that hand momentum to each other with no animation locks.
// Crystal: Kip balances on a glass gem. Precise and floaty (hold jump to glide), LT stands
// still to aim, and the gem bends the Lightworks beam the way Kip faces. Land hard and it shatters.
// Sticky: Kip is on foot with gooey Moxie on his back. Walls and ceilings grab,
// and B in the air swings from a rail or goo hook overhead. Goo runs out while
// clinging and refills on the ground.
import THREE from './three.js';
import { clamp, lerp, damp, dampAngle, wrapAngle, approach, smooth } from './util.js';
import { makeGroundInfo, makeHitInfo } from './collision.js';
import { FORMS } from './sphere.js';
import { CONTACT, SOLE } from './character.js';

const UP = new THREE.Vector3(0, 1, 0);
const MODE = {
  foot:   { r: 0.34, h: 1.45, step: 0.45, ride: 0 },
  board:  { r: 0.36, h: 1.6,  step: 0.32, ride: 0.13 },
  rubber: { r: 0.48, h: 2.4,  step: 0.5,  ride: 1.04 },
  heavy:  { r: 0.55, h: 2.5,  step: 0.5,  ride: 1.16 },
  sticky: { r: 0.34, h: 1.45, step: 0.45, ride: 0 },
  crystal: { r: 0.44, h: 2.3,  step: 0.45, ride: 0.98 },
};
const ON_FOOT = (m) => m === 'foot' || m === 'sticky';
// big jump: hold jump through the start of the rise and Kip's long legs kick again
const HOP_T = 0.14, HOP_KICK = 3.2;
// drainpipe climbing
const PIPE_UP = 3.6, PIPE_DOWN = 5;
const RUN_T = 3.2; // seconds on foot a combo survives after hopping off the board (get back on to keep it)
const GOO_SECS = 5;      // seconds of clinging per refill
const HAND_Y = 1.5;      // hands above the feet when hanging (the hang pose, measured)
const _swingA = new THREE.Vector3(), _swingD = new THREE.Vector3();
const FLIPS = {
  none: { name: 'Kickflip', pts: 300, roll: 1, yaw: 0 },
  left: { name: 'Heelflip', pts: 300, roll: -1, yaw: 0 },
  right: { name: 'Varial Flip', pts: 450, roll: 1, yaw: 1 },
  back: { name: 'Pop Shove-It', pts: 250, roll: 0, yaw: 1 },
  fwd: { name: 'Hardflip', pts: 500, roll: 1, yaw: -1, pitch: 1 },
  // the stick's diagonals: the bigger flips, a touch slower to come round (pull them early, or bail)
  fwdRight: { name: '360 Flip', pts: 650, roll: 1, yaw: 2, dur: 0.5 },
  fwdLeft: { name: 'Impossible', pts: 600, roll: 0, yaw: 0, pitch: 2, dur: 0.48 },
  backLeft: { name: 'Laser Flip', pts: 650, roll: -1, yaw: -2, dur: 0.5 },
  backRight: { name: 'Inward Heelflip', pts: 550, roll: -1, yaw: 1, dur: 0.46 },
};
const _rampUp = new THREE.Vector3();
const _bm = new THREE.Matrix4(), _zAxis = new THREE.Vector3(0, 0, 1);
const GRABS = { none: 'Indy', left: 'Melon', right: 'Stalefish', fwd: 'Nosegrab', back: 'Tailgrab' };
// Specials: unlocked while Moxie's HYPE meter is full. X+Y together in the air (touch: SPECIAL).
const _vm = new THREE.Matrix4(), V3h = (yaw) => new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
const VERT_TOP = 13.2; // m/s: the most a pumped line leaves the lip with (about 3.2 m of air; a pop on top adds up to a metre)
const PUMP_ACC = 9, PUMP_MAX = 15.5; // vert pumping: m/s² while dropping back in, top speed it can reach
// lip tricks: stall on a quarter pipe's coping (LT near the lip on a vert air); the stick picks which
const LIPS = {
  none: { name: 'Axle Stall', pts: 400, kind: 'axle', yaw: Math.PI / 2, tilt: 0 },
  fwd: { name: 'Rock to Fakie', pts: 450, kind: 'rock', yaw: Math.PI, tilt: 0.3 },
  back: { name: 'Blunt Stall', pts: 550, kind: 'blunt', yaw: Math.PI, tilt: -0.75 },
  left: { name: 'Disaster', pts: 500, kind: 'disaster', yaw: Math.PI * 0.62, tilt: 0.15 },
  right: { name: 'Handplant', pts: 700, kind: 'plant', yaw: Math.PI, tilt: -1.25 },
};
const SPECIALS = {
  none: { name: 'Moxie Orbit', kind: 'orbit' }, fwd: { name: 'Moxie Orbit', kind: 'orbit' },
  left: { name: 'Comet Flip', kind: 'comet' }, right: { name: 'Comet Flip', kind: 'comet' },
  back: { name: 'Hype Varial', kind: 'varial' },
};
const GRINDS = ['50-50', 'Boardslide', 'Nosegrind', 'Crooked', '5-0', 'Smith', 'Feeble', 'Overcrook'];
// how the board sits on the rail for each grind: yaw across it, roll (an edge on it), pitch (nose or tail down)
const GRIND_POSE = [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, -0.16], [0.63, 0.12, -0.08], [0, 0, 0.16], [0.35, -0.28, 0.12], [-0.42, 0.22, 0.14], [-0.7, -0.14, -0.1]];

export class Player {
  constructor(game) {
    this.g = game;
    this.pos = new THREE.Vector3(0, 0, 8);
    this.vel = new THREE.Vector3();
    this.vertUp = new THREE.Vector3();
    this.visOff = new THREE.Vector3(); this._snapFrom = null; // eases the body onto a rail instead of popping
    this.yaw = Math.PI;
    this.mode = 'foot'; this.state = 'air';
    this.ground = makeGroundInfo(); this.hit = makeHitInfo();
    this.normal = new THREE.Vector3(0, 1, 0);
    this.coyote = 0; this.airT = 0; this.jumpHeld = false; this.doubleJumped = false;
    this.flip = null; this.flipsThisAir = 0; this.grabbing = null; this.grabT = 0;
    this.spinAcc = 0; this.vertAir = false; this.launchCol = null;
    this.rail = null; this.railS = 0; this.railDir = 1; this.railSpeed = 0; this.grindType = 0; this.balance = 0; this.balVel = 0; this.grindT = 0;
    this.wallN = new THREE.Vector3(); this.wallT = 0; this.wallCD = 0;
    this.hangTop = 0; this.slideT = 0; this.spinT = 0; this.spinCD = 0; this.pounding = 0; this.bailT = 0;
    this.throwT = 0; this.carrying = false;
    this.hearts = 3; this.maxHearts = 3; this.invuln = 0;
    this.checkpoint = new THREE.Vector3(0, 0, 8); this.checkYaw = Math.PI;
    this.pushPhase = 0; this.runPhase = 0; this.rollPhase = 0;
    this.unlocked = { board: true, rubber: false, heavy: false, sticky: false, crystal: false };
    this.goo = 1; this.anchor = new THREE.Vector3(); this.ropeL = 3; this.swingCD = 0; this.clingCol = null;
    this.manualNose = false; this.lastGroundY = 0; this.peakY = 0;
    this.lastWallCol = null;
    this.indoor = false; this.rideHeight = 0;
    this.stepT = 0; this.landBuffer = 0;
    this.trickRot = { roll: 0, yaw: 0, pitch: 0 };
    this.bounceCount = 0; this.locked = false; this.turnRate = 0; this.flipAnim = 0; this.pushing = 0; this.braking = false;
  }

  get kip() { return this.g.kip; }
  get mox() { return this.g.moxie; }
  get input() { return this.g.input; }
  get combo() { return this.g.combo; }
  get cfg() { return MODE[this.mode]; }
  get speedH() { return Math.hypot(this.vel.x, this.vel.z); }
  get grounded() { return this.state === 'ground' || this.state === 'manual' || this.state === 'slide'; }

  // stick direction relative to the camera (x,z, magnitude 0..1)
  wish() {
    const m = this.input.move, cam = this.g.camRig;
    const f = cam.forward(), r = cam.right();
    return new THREE.Vector3(f.x * -m.y + r.x * m.x, 0, f.z * -m.y + r.z * m.x);
  }
  stickDir() { // relative to facing for trick selection
    const m = this.input.move;
    if (Math.hypot(m.x, m.y) < 0.4) return 'none';
    if (Math.abs(m.x) > Math.abs(m.y)) return m.x < 0 ? 'left' : 'right';
    return m.y < 0 ? 'fwd' : 'back';
  }
  // eight ways, for flips and grinds: a diagonal is the 40° wedge round each corner, the rest as stickDir
  stickDir8() {
    const m = this.input.move;
    if (Math.hypot(m.x, m.y) >= 0.5) {
      const a = Math.atan2(Math.abs(m.y), Math.abs(m.x)); // 45° on a diagonal
      if (Math.abs(a - Math.PI / 4) < 0.35) return (m.y < 0 ? 'fwd' : 'back') + (m.x < 0 ? 'Left' : 'Right');
    }
    return this.stickDir();
  }

  respawn() {
    this.pos.copy(this.checkpoint); this.vel.set(0, 0, 0); this.yaw = this.checkYaw; this.pumpT = 0;
    this.state = 'air'; this.setMode('foot', true); this.hearts = this.maxHearts; this.invuln = 1.5;
    this.combo.fail();
    this.mox.state = 'follow'; this.mox.pos.copy(this.pos).add(new THREE.Vector3(1.5, 1, 0)); this.mox.vel.set(0, 0, 0);
    this.g.camRig.snap(this);
    this.g.hud?.toast('Back on your feet!');
  }

  hurt(from, dmg = 1) {
    if (this.g.talking || this.g.cine?.on) return false; // nothing hurts mid-conversation or in a cutscene
    if (this.invuln > 0 || this.state === 'bail') return false;
    this.hearts -= dmg; this.invuln = 1.6;
    const away = this.pos.clone().sub(from); away.y = 0; away.normalize();
    this.vel.set(away.x * 8, 7, away.z * 8); this.state = 'air';
    this.combo.fail();
    this.g.audio.hurt(); this.g.fx.addShake(0.5); this.kip.squash.kick(-5);
    this.g.rumble?.(0.6, 1, 320);
    this.g.hud?.hearts(this.hearts, this.maxHearts);
    if (this.hearts <= 0) setTimeout(() => this.respawn(), 600);
    return true;
  }

  setMode(m, quiet) {
    this.pipe = null; // (off the board, the stick and the camera go straight back to normal)
    const prev = this.mode;
    if (prev === m) return;
    this.mode = m;
    const mox = this.mox;
    if (prev === 'sticky' && (this.state === 'cling' || this.state === 'ceil' || this.state === 'swing')) { this.state = 'air'; this.clingCol = null; }
    if (m === 'foot') {
      mox.state = 'follow';
      mox.setForm(mox.form === 'board' ? 'ball' : mox.form, true);
      mox.pos.copy(this.pos).add(new THREE.Vector3(0, mox.radius + 0.1, 0));
      mox.vel.copy(this.vel).multiplyScalar(0.6); mox.vel.y = Math.max(mox.vel.y, 3);
      if (this.state === 'grind' || this.state === 'wallride' || this.state === 'manual' || this.state === 'lip') this.state = 'air';
      this.flip = null; this.grabbing = null;
    } else {
      if (this.carrying) this.carrying = false;
      mox.state = m === 'sticky' ? 'stuck' : 'ridden';
      mox.setForm(m, quiet);
      if (prev === 'foot' && !quiet) { this.g.fx.burst(this.pos, FORMS[m].color, 14, 3); }
    }
    // keep the body above ground when the ride height grows
    if (this.state !== 'air' && MODE[m].ride > MODE[prev].ride) this.pos.y += 0.01;
    this.kip.squash.kick(4);
    if (this.state === 'air' && prev !== 'foot' && m !== 'foot' && !quiet) {
      // one scoring shapeshift per jump: a stylish move, not a D-pad mash
      if (!this.airShifted) { this.combo.add('Shapeshift', 100, 0.5); this.airShifted = true; }
      this.g.audio.trick();
    }
    if (this.state === 'manual' && m !== 'board') this.state = 'ground';
    if (this.state === 'lip' && m !== 'board') { this.state = 'air'; this.pos.addScaledVector(this.lipUp, -0.4); }
    if (this.state === 'slide' && !ON_FOOT(m)) this.state = 'ground';
  }

  tryForm(f) {
    if (f !== 'foot' && !this.unlocked[f] && this.g.act3?.solo) { this.g.hud?.toast(this.unlocked.board ? 'Not without Moxie' : 'She\'s gone. It\'s just your own two feet'); return; }
    if (f !== 'foot' && !this.unlocked[f]) { this.g.hud?.toast(`${FORMS[f].name} form not found yet`); return; }
    if (this.carrying) { // reshape the held sphere instead of mounting
      if (f === 'foot') return;
      this.mox.setForm(f); return;
    }
    if (f === this.mode) f = 'foot';
    if (f !== 'foot' && this.mode === 'foot') {
      const d = this.mox.pos.distanceTo(this.pos);
      if (d > 4) { this.g.fx.burst(this.mox.pos, 0x35d6e8, 10, 3); this.g.fx.burst(this.pos, 0x35d6e8, 10, 3); }
      this.g.audio.chirp(1.4);
    }
    const wasBoard = this.mode === 'board', wasFoot = ON_FOOT(this.mode);
    if (f === 'foot' && this.mode !== 'foot') {
      // hop off: a little vertical pop keeps it flowing
      if (this.grounded) { this.vel.y = 5; this.state = 'air'; }
    }
    this.setMode(f);
    // CAVEMAN: hop off mid-combo and the run meter starts; get back on the board before it empties and
    // the combo carries on (more if you jump back on in the air)
    if (wasBoard && f === 'foot' && this.combo.active) { this.runT = RUN_T; this.combo.add('Hop Off', 60, 0.5); }
    else if (wasFoot && f === 'board' && this.runT > 0 && this.combo.active) {
      const air = this.state === 'air'; this.runT = 0;
      this.combo.add(air ? 'Air Caveman' : 'Caveman', air ? 400 : 250); this.g.audio.trick(); this.kip.squash.kick(4);
    }
  }

  update(dt) {
    const inp = this.input;
    if (this.locked) { this.vel.set(0, 0, 0); this.animate(dt); return; }
    this.invuln = Math.max(0, this.invuln - dt);
    this.wallCD = Math.max(0, this.wallCD - dt);
    this.perchCD = Math.max(0, (this.perchCD || 0) - dt);
    this.pipeCD = Math.max(0, (this.pipeCD || 0) - dt);
    this.railCD = Math.max(0, (this.railCD || 0) - dt);
    this.spinCD = Math.max(0, this.spinCD - dt);
    if (this.state !== 'air') this.airShifted = false; // one scoring shapeshift per jump
    // HYPE: every combo point fills Moxie's meter; it fades slowly outside combos. Once it is full it LIGHTS
    // UP, the way the series' special meter does: specials are free for as long as it stays lit, it burns
    // down over about 25 seconds, and points keep topping it up, so a good run keeps it lit. A bail puts it out.
    const cb = this.combo.active ? this.combo.base : 0, gain = Math.max(0, cb - (this._hypeBase || 0));
    if (!this.lit && (this.hype || 0) >= 1) { this.lit = true; this.g.audio.tone?.(660, 990, 0.25, 'triangle', 0.08); }
    if (this.lit) {
      this.hype = Math.min(1, (this.hype || 0) - dt / 25 + gain / 9000);
      if (this.hype <= 0.001) { this.lit = false; this.hype = 0; }
    } else if (gain > 0) this.hype = Math.min(1, (this.hype || 0) + gain / 4500);
    else if (!this.combo.active) this.hype = Math.max(0, (this.hype || 0) - dt * 0.03);
    this._hypeBase = cb;
    if (this.special && (this.mode !== 'board' || this.state !== 'air')) this.special = null;
    // FOCUS (right stick click): half-speed time for as long as the HYPE meter lasts, or until clicked again
    if (inp.take('focus', 0)) {
      if (this.slowmo) this.slowmo = false;
      else if ((this.hype || 0) > 0.08) { this.slowmo = true; this.g.audio.tone?.(520, 260, 0.35, 'sine', 0.08); }
      else this.g.hud?.toast('Focus needs HYPE: land some tricks first');
    }
    if (this.slowmo) { this.hype = Math.max(0, (this.hype || 0) - dt * 0.3); if (this.hype <= 0 || this.state === 'bail') this.slowmo = false; }
    // form switching – any time, any state
    if (inp.take('form1', 0)) this.tryForm('board');
    if (inp.take('form2', 0)) this.tryForm('rubber');
    if (inp.take('form3', 0)) this.tryForm('heavy');
    // D-pad down: hop off; on foot it reaches for Sticky (press again to put the goo away)
    // (with the run meter going, the same button puts Kip straight back on the board)
    if (inp.take('foot', 0)) this.tryForm(this.runT > 0 && ON_FOOT(this.mode) && !this.carrying ? 'board' : this.mode === 'foot' && this.unlocked.sticky && !this.carrying ? 'sticky' : 'foot');
    if (inp.take('form4', 0)) this.tryForm('sticky');
    if (inp.take('form5', 0)) this.tryForm('crystal');
    const bumperSpin = inp.feel && this.mode === 'board' && this.state === 'air';
    if (!bumperSpin && (inp.take('formNext', 0) || inp.take('formPrev', 0))) {
      const order = ['foot', 'board', 'rubber', 'heavy', 'sticky', 'crystal'].filter((f) => f === 'foot' || this.unlocked[f]);
      const dir = inp.pressT.formNext >= inp.pressT.formPrev ? 1 : -1;
      const i = order.indexOf(this.mode);
      this.tryForm(order[(i + dir + order.length) % order.length] === this.mode ? 'foot' : order[(i + dir + order.length) % order.length]);
    }

    // grind entry from anywhere (context-sensitive): falls onto rails, or press grind near one
    this.swingCD = Math.max(0, this.swingCD - dt);
    if (this.grounded || this.state === 'grind') this.goo = Math.min(1, this.goo + dt * 1.4);
    this.mox.goo = this.mode === 'sticky' ? this.goo : 1;
    if (this.state !== 'grind' && this.state !== 'bail' && this.state !== 'hang' && this.state !== 'cling' && this.state !== 'ceil' && this.state !== 'swing' && this.state !== 'lip' && this.state !== 'perch' && this.state !== 'skitch' && this.state !== 'pipe') {
      if (!(this.mode === 'board' && this.state === 'air' && this.tryPerch())) this.checkGrind();
    }

    switch (this.state) {
      case 'bail': this.updateBail(dt); break;
      case 'grind': this.updateGrind(dt); break;
      case 'wallride': this.updateWallride(dt); break;
      case 'hang': this.updateHang(dt); break;
      case 'cling': this.updateCling(dt); break;
      case 'ceil': this.updateCeil(dt); break;
      case 'swing': this.updateSwing(dt); break;
      case 'lip': this.updateLip(dt); break;
      case 'perch': this.updatePerch(dt); break;
      case 'skitch': this.updateSkitch(dt); break;
      case 'pipe': this.updatePipe(dt); break;
      default:
        if (ON_FOOT(this.mode)) this.updateFoot(dt);
        else if (this.mode === 'board') this.updateBoard(dt);
        else if (this.mode === 'rubber') this.updateRubber(dt);
        else if (this.mode === 'crystal') this.updateCrystal(dt);
        else this.updateHeavy(dt);
        if (this.state !== 'lip' && this.state !== 'pipe') this.integrate(dt);
    }
    if (this.pos.y < -25) this.respawn();
    // combo clock
    let drain = 0;
    // on the board, transitions (and the flat just past one) drain slower: a vert line can chain wall to wall
    if (this.groundCol?.type === 'ramp') this.rampT = 0; else this.rampT = (this.rampT ?? 9) + dt;
    if (this.state === 'ground') drain = this.mode === 'board' ? (this.rampT < 0.6 ? 2.0 : 4.2) : ON_FOOT(this.mode) || this.mode === 'crystal' ? 1.5 : this.mode === 'heavy' ? (this.speedH > 8 ? 0.3 : 2.2) : 2.5;
    if (this.state === 'slide') drain = 0.8;
    if (this.runT > 0) {
      // the run meter owns the combo clock while Kip is off the board
      if (!this.combo.active || !ON_FOOT(this.mode) || this.state === 'bail') this.runT = 0;
      else { this.runT -= dt; this.combo.clock = Math.max(0.001, this.runT); if (this.runT <= 0) { this.runT = 0; this.combo.bank(); } }
    } else this.combo.tick(dt, drain);
    this.animate(dt);
  }

  // ---------------------------------------------------------------- foot
  updateFoot(dt) {
    const inp = this.input, w = this.wish(), wl = Math.min(1, w.length());
    const ground = this.state === 'ground' || this.state === 'slide';
    const sprint = inp.held.sprint || wl > 0.98 && inp.device === 'touch';
    const max = this.carrying ? 6.2 : sprint ? 10.5 : 7.4;
    if (this.state === 'slide') {
      this.slideT -= dt;
      const f = Math.exp(-1.6 * dt); this.vel.x *= f; this.vel.z *= f;
      this.applySlope(dt, 0.6);
      if (inp.take('jump', 0.15)) { // long jump out of a slide
        this.vel.x *= 1.15; this.vel.z *= 1.15; this.vel.y = 8.2; this.state = 'air'; this.jumpHeld = true;
        this.combo.add('Long Jump', 120); this.g.audio.jump(); this.kip.squash.kick(5); return;
      }
      if (this.slideT <= 0 || this.speedH < 2.5) this.state = 'ground';
      return;
    }
    // acceleration toward wish
    const tx = w.x * max, tz = w.z * max;
    const acc = ground ? (wl > 0.1 ? 62 : 46) : 24;
    const hs = this.speedH;
    if (!ground && hs > max && wl > 0.1) {
      // preserve momentum carried in from boards/bounces; only steer
      const k = Math.min(1, 3 * dt);
      const dir = new THREE.Vector3(w.x, 0, w.z).normalize();
      this.vel.x = lerp(this.vel.x, dir.x * hs, k); this.vel.z = lerp(this.vel.z, dir.z * hs, k);
    } else {
      this.vel.x = approach(this.vel.x, tx, acc * dt * Math.max(0.3, Math.abs(tx - this.vel.x) / (max + 0.01)) + (ground ? 0 : 0));
      this.vel.z = approach(this.vel.z, tz, acc * dt * Math.max(0.3, Math.abs(tz - this.vel.z) / (max + 0.01)));
      if (ground && hs > max) { const f = Math.exp(-6 * dt); this.vel.x *= f; this.vel.z *= f; }
    }
    if (wl > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(w.x, w.z), ground ? 16 : 7, dt);
    // jumping
    const canJump = ground || this.coyote > 0;
    if (canJump && inp.take('jump', 0.15)) {
      this.vel.y = this.carrying ? 8.6 : 9.6; this.state = 'air'; this.coyote = 0; this.jumpHeld = true; this.doubleJumped = false;
      this.g.audio.jump(); this.kip.squash.kick(6); this.g.fx.dust(this.pos, 4);
      // BIG JUMP: keep holding jump and Kip's long legs kick again on the way up (tap: a short hop)
      this.hopK = this.mode === 'foot' && !this.carrying ? HOP_T : 0;
      return;
    }
    if (this.hopK > 0) {
      if (ground || !inp.held.jump || this.vel.y <= 0) this.hopK = 0;
      else if ((this.hopK -= dt) <= 0) {
        this.hopK = 0; this.vel.y += HOP_KICK; this.hopped = true;
        this.kip.squash.kick(7); this.g.audio.tone?.(330, 660, 0.16, 'triangle', 0.06); this.g.fx.dust(this.pos, 3);
      }
    }
    if (ground) this.hopped = false;
    // DRAINPIPES: jump at one or push into it on foot and Kip grabs on (climbing buildings)
    if (this.mode === 'foot' && !this.carrying && (this.pipeCD || 0) <= 0 && this.tryPipe(ground, w)) return;
    if (!ground) {
      if (!this.doubleJumped && !this.carrying && inp.take('jump', 0.1)) {
        this.vel.y = 8.8; this.doubleJumped = true; this.jumpHeld = true;
        this.g.audio.doubleJump(); this.kip.squash.kick(5); this.flipAnim = 1;
        this.combo.add('Double Jump', 60, 0.5);
        if (wl > 0.1) { const d = new THREE.Vector3(w.x, 0, w.z).normalize(); const hs2 = Math.max(this.speedH, 6); this.vel.x = d.x * hs2; this.vel.z = d.z * hs2; }
      }
      // ground pound
      if (inp.take('grind', 0.1) && this.pounding === 0 && !this.carrying) {
        if (this.mode === 'sticky' && this.trySwing()) return;
        this.pounding = 0.14; this.vel.set(0, 3, 0); this.g.audio.tone(600, 200, 0.2, 'square', 0.06);
      }
    }
    if (this.pounding > 0) {
      this.pounding -= dt;
      if (this.pounding <= 0) { this.pounding = -1; this.vel.y = -28; }
      else this.vel.set(0, Math.max(0, this.vel.y), 0);
    }
    // slide
    if (ground && hs > 5.2 && inp.take('grind', 0.1) && !this.carrying) {
      this.state = 'slide'; this.slideT = 0.7; const d = new THREE.Vector3(this.vel.x, 0, this.vel.z).normalize();
      this.vel.x = d.x * (hs + 2.5); this.vel.z = d.z * (hs + 2.5);
      this.combo.add('Slide', 60, 0.5); this.g.fx.dust(this.pos, 8); this.g.audio.noise(0.4, 800, 0.15, 'bandpass');
    }
    // spin attack
    if (inp.take('trick', 0.1) && this.spinCD <= 0 && !this.carrying) {
      this.spinT = 0.45; this.spinCD = 0.55;
      if (!ground && this.vel.y < 2) this.vel.y = 3.5;
      this.g.audio.noise(0.35, 1200, 0.15, 'bandpass', 0, 2); this.g.audio.tone(300, 700, 0.3, 'triangle', 0.06);
    }
    if (this.spinT > 0) this.spinT -= dt;
    // carrying / throwing / picking up (Sticky Moxie rides on Kip's back instead)
    if (this.mode === 'foot') this.handleCarry(dt);
  }

  handleCarry(dt) {
    const inp = this.input, mox = this.mox;
    if (this.throwT > 0) this.throwT -= dt;
    if (this.carrying) {
      if (inp.take('grab', 0.1) || inp.take('trick', 0.1)) {
        const bowl = inp.pressT.trick > inp.pressT.grab;
        const f = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        this.carrying = false; mox.state = 'thrown';
        mox.pos.copy(this.pos).add(f.clone().multiplyScalar(0.7)).add(new THREE.Vector3(0, bowl ? 0.8 : 2.2, 0));
        const power = mox.form === 'heavy' ? 0.75 : 1;
        mox.vel.copy(f).multiplyScalar((bowl ? 15 : 13) * power).add(new THREE.Vector3(this.vel.x * 0.5, bowl ? 1 : 6 * power, this.vel.z * 0.5));
        this.throwT = 0.4; this.g.audio.tone(400, 200, 0.15, 'triangle', 0.15);
        this.combo.add(bowl ? 'Bowl' : 'Throw', 40, 0.5);
      }
      return;
    }
    const d = mox.pos.distanceTo(this.pos.clone().add(new THREE.Vector3(0, 0.5, 0)));
    if (mox.state !== 'ridden' && d < 1.7 && inp.pressed('grab', 0.1) && !this.g.wantsInteract) {
      inp.consume('grab');
      this.carrying = true; mox.state = 'carried'; mox.vel.set(0, 0, 0);
      this.g.audio.chirp(1.1); mox.setMood('happy', 1);
    } else if (mox.state !== 'ridden' && d > 1.7 && inp.heldFor('grab') > 0.45 && !this.g.wantsInteract) {
      // recall: Moxie zooms back
      mox.state = 'follow';
      const to = this.pos.clone().sub(mox.pos); to.y = 0; const len = to.length();
      if (len > 1) { mox.vel.x = to.x / len * Math.min(22, len * 3); mox.vel.z = to.z / len * Math.min(22, len * 3); mox.vel.y = 6; }
    }
    // kicking Moxie by running into it
    if (mox.state === 'follow' || mox.state === 'rest' || mox.state === 'thrown') {
      const hs = this.speedH;
      const dx = mox.pos.x - this.pos.x, dz = mox.pos.z - this.pos.z, dd = Math.hypot(dx, dz);
      if (dd < mox.radius + 0.4 && Math.abs(mox.pos.y - mox.radius - this.pos.y) < 0.8 && hs > 3 && mox.form !== 'heavy') {
        mox.vel.x = dx / dd * hs * 1.4; mox.vel.z = dz / dd * hs * 1.4; mox.vel.y = 4; mox.state = 'thrown';
        this.g.audio.bounce(mox.form, 5); mox.setMood('wow', 0.5);
      }
    }
  }

  // ---------------------------------------------------------------- board
  // RIDING A PIPE. The wall turns him round and the camera whips after him (js/camera.js). While it's still swinging, up means
  // go and so does pushing the way he's already heading on screen: both hold his line dead straight. (Handing back even 20
  // degrees early bent him off line every time across, until he missed the wall.) Once the camera has settled behind him it's
  // ordinary steering again. Off a lone ramp in the street he only holds it if the stick was simply never let go.
  pipeWish(w) {
    const p = this.pipe; if (!p || p.back) return w; const m = this.input.move, l = Math.min(1, Math.hypot(m.x, m.y)), hx = Math.sin(this.yaw), hz = Math.cos(this.yaw), f = this.g.camRig.yaw;
    const k = Math.sin(f) * hx + Math.cos(f) * hz; if (this.vertAir || (k < 0 && this.vel.y > 0.5 && this.normal.y < 0.93)) return w; if (k > 0.9995) { p.back = true; return w; }
    if (p.lat && (l < 0.25 || (m.x * p.lat[0] + m.y * p.lat[1]) / l < 0.64)) p.lat = null;
    if (l < 0.25 || !(p.ahead || p.lat)) return w;
    if (k > 0 && -m.y / l < 0.85 && (w.x * hx + w.z * hz) / l < 0.85) return w; // (behind him by now, and he's leaning or braking: let him)
    if (p.ahead && -(hx * p.up.x + hz * p.up.z) > 0.95) return w.set(-p.up.x * l, 0, -p.up.z * l); // (as good as straight across: make it straight, or a narrow pipe slides out from under him)
    return w.set(hx * l, 0, hz * l);
  }
  // the wall has just turned him round (hx, hz: the way he was heading): was the stick with him?
  pipeTurn(hx, hz) { const p = this.pipe, m = this.input.move, l = Math.hypot(m.x, m.y); if (!p) return; p.back = false; p.lat = null; if (l < 0.25) return; const w = this.wish(); if ((w.x * hx + w.z * hz) / l > 0.2) p.lat = [m.x / l, m.y / l]; }
  pipeTick(dt) {
    const c = this.groundCol, q = this.state === 'ground' && c?.type === 'ramp' && c.profile === 'quarter' && !c.tags.openBack, p = this.pipe;
    if (!p) { if (q && this.vel.y > 1.2 && this.normal.y < 0.93) this.pipe = { t: 0, d: 0, n: 0, back: true, up: c.upDir(new THREE.Vector3()) }; return; }
    if (this.mode !== 'board' || this.state === 'grind' || this.state === 'bail' || this.state === 'lip') { this.pipe = null; return; }
    if (q || this.vertAir) { p.t = p.d = 0; if (q) c.upDir(p.up);
      // rolled up, ran out, rolling back: he's riding switch now, whatever the stick says
      if (q && this.vel.y < -0.4) { const hx = Math.sin(this.yaw), hz = Math.cos(this.yaw); if (this.vel.x * hx + this.vel.z * hz < -0.3) { this.pipeTurn(hx, hz); p.ahead ??= this.wallAhead(p.up); p.whip = true; this.yaw = wrapAngle(this.yaw + Math.PI); } } return; }
    p.t += dt; p.d += this.speedH * dt; if (p.t > (p.ahead ? 3.4 : 1.8) || p.d > (p.ahead ? 34 : 14) || this.speedH < 1) this.pipe = null;
  }
  // is there another wall across from this one? (then it's a pipe or a bowl, not a lone ramp in the street)
  wallAhead(up) {
    const P = this.pos, o = new THREE.Vector3(); for (const c of this.g.world.colliders) { if (c.type !== 'ramp' || c.profile !== 'quarter' || Math.abs(c.x - P.x) > 34 || Math.abs(c.z - P.z) > 34 || Math.abs(c.y1 - P.y) > 6) continue; const dx = c.x - P.x, dz = c.z - P.z, a = -(dx * up.x + dz * up.z); if (a < 3 || a > 32 || Math.abs(dx * -up.z + dz * up.x) > Math.max(c.hx, c.hz) + 1) continue; c.upDir(o); if (o.x * up.x + o.z * up.z < -0.7) return true; } return false;
  }
  // A VERT AIR. He never stands up in it: he stays square to the wall, body out over the pipe, wheels toward the ramp. The nose
  // points up as he leaves, he kick-turns over the top, and he comes in nose first just under the coping. All of it is one
  // angle, A, turned about the axis that sticks out of the wall (0 = nose straight up, PI = nose straight down); his spin
  // is added to it, so the physics, the board and the body can't disagree.
  vertStart(up) {
    const f = V3h(this.yaw), s = V3h(this.yaw).set(up.z, 0, -up.x); // s: along the coping, the way a positive turn goes
    const a0 = Math.atan2(f.dot(s), f.dot(up)); this.vert = { a0: clamp(a0, -1.2, 1.2), dir: Math.abs(a0) > 0.12 ? Math.sign(a0) : (this._vdir = -(this._vdir || 1)), s, ny: clamp(this.launchNY, 0, 0.7), u: 0, A: a0 };
  }
  vertTick(dt) {
    const v = this.vert; if (!v || !this.vertAir) return; const g = this.gravity(), lip = (this.launchCol?.y1 ?? this.pos.y) - 0.7, h = Math.max(0, this.pos.y - lip), left = (this.vel.y + Math.sqrt(Math.max(0, this.vel.y * this.vel.y + 2 * g * h))) / g;
    v.u = clamp(this.airT / Math.max(0.05, this.airT + left), 0, 1); 
    // stay a hand's width off the coping: popped early he's further out, so he's drawn in as he rises
    const c0 = this.launchCol; if (c0?.type === 'ramp' && this.pos.y > c0.y1 - 0.5) { const d = c0.hz - ((this.pos.x - c0.x) * this.vertUp.x + (this.pos.z - c0.z) * this.vertUp.z); v.out = clamp((0.16 - d) * 5, -2.2, 0.8); } else v.out = 0.1;
    // let go of the spin on the way down and he squares himself up for the wall
    const m = this.input.move, turning = Math.abs(m.x) > 0.3 || (this.input.feel && (this.input.held.formPrev || this.input.held.formNext)); if (!turning && this.vel.y < 1) { const near = Math.round(this.spinAcc / Math.PI) * Math.PI; this.spinAcc = damp(this.spinAcc, near, 7, dt); }
    const k = smooth(clamp((v.u - 0.2) / 0.6, 0, 1)); v.A = v.a0 + (Math.PI * v.dir - v.a0) * k + this.spinAcc;
    const c = Math.cos(v.A), q = Math.sin(v.A), u = this.vertUp; this.yaw = Math.atan2(u.x * c + v.s.x * q, u.z * c + v.s.z * q);
  }
  // his up (out of the wall, tipping skyward a little over the top) and the whole orientation, for the body and the board
  vertQuat() {
    const v = this.vert, u = this.vertUp, th = lerp(Math.asin(v.ny), 0.1, smooth(clamp(v.u * 1.6, 0, 1))) + 0.78 * Math.sin(Math.PI * v.u) * (1 - 0.25 * v.u), c = Math.cos(th), q = Math.sin(th);
    const U = (this._vU ||= new THREE.Vector3()).set(-u.x * c, q, -u.z * c), N = (this._vN ||= new THREE.Vector3()).set(u.x * q, c, u.z * q), F = (this._vF ||= new THREE.Vector3()).copy(N).multiplyScalar(Math.cos(v.A)).addScaledVector(v.s, Math.sin(v.A)), X = (this._vX ||= new THREE.Vector3()).crossVectors(U, F);
    return (this._vQ ||= new THREE.Quaternion()).setFromRotationMatrix(_vm.makeBasis(X, U, F));
  }
  updateBoard(dt) {
    this.pipeTick(dt); const inp = this.input, w = this.pipeWish(this.wish()), wl = Math.min(1, w.length());
    const hs = this.speedH;
    if (this.state === 'ground' || this.state === 'manual') {
      const n = this.normal;
      // powerslide: hold B while rolling (no rail in reach: checkGrind already ran). Runs before the
      // board's grip so the slide owns the velocity. The board swings
      // sideways, sheds speed, scores as a linking trick; let go with the stick held to cut a sharp turn.
      this.bHeldT = inp.held.grind ? (this.bHeldT || 0) + dt : 0;
      if (this.pslide) { this.updatePslide(dt, w, wl); if (this.state === 'ground' && inp.take('jump', 0.14)) { this.endPslide(w, wl, true); this.ollie(9.2); } return; }
      if (this.state === 'ground' && this.bHeldT > 0.08 && hs > 5 && !(this.revertT < 0.45)) this.startPslide(w, wl);
      // steering: carve the velocity with the board heading
      if (wl > 0.2) {
        const want = Math.atan2(w.x, w.z);
        const diff = wrapAngle(want - this.yaw);
        if (Math.abs(diff) > 2.5 && hs > 2) {
          // pulling back: powerslide brake
          const k = Math.max(0, hs - 11 * dt); this.vel.x *= k / hs; this.vel.z *= k / hs;
          if (Math.random() < 0.5) this.g.fx.sparks(this.pos, this.vel.clone().normalize(), 1);
          this.braking = true;
        } else {
          this.braking = false;
          const rate = lerp(4.2, 2.6, clamp(hs / 16, 0, 1));
          this.yaw += clamp(diff, -rate * dt, rate * dt);
        }
      } else this.braking = false;
      // velocity follows the board (with a bit of slip)
      const f = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      const along = this.vel.x * f.x + this.vel.z * f.z;
      const sp = Math.abs(along) > 0.5 || hs < 0.5 ? along : hs;
      const dirSign = sp >= 0 ? 1 : -1;
      const tx = f.x * Math.abs(sp) * dirSign, tz = f.z * Math.abs(sp) * dirSign;
      const grip = 1 - Math.exp(-10 * dt);
      this.vel.x = lerp(this.vel.x, tx, grip); this.vel.z = lerp(this.vel.z, tz, grip);
      // pushing
      const pushing = (wl > 0.3 && !this.braking) || inp.held.sprint;
      const cruise = inp.held.sprint ? 13 : 10;
      // speed: unchanged from before (steady acceleration while pushing, up to cruise)
      // (no pushing up a wall: a foot can't reach the ground there, and sprinting up a vert wall cancelled
      // its pull entirely)
      const want = pushing && this.state !== 'manual' && Math.abs(along) < cruise && n.y > 0.9;
      if (want) { const a = (inp.held.sprint ? 13 : 9) * dt; this.vel.x += f.x * a * (dirSign); this.vel.z += f.z * a * (dirSign); }
      // the look: whole push strokes. One that starts always runs to the end of its foot contact, so riding at
      // cruise speed (where pushing flickers on and off) no longer twitches the leg.
      // strokes only while clearly below cruise: at top speed Kip just rides (the physics still tops up)
      const look = want && Math.abs(along) < cruise - 0.8;
      if (!this.stroking && look) { this.stroking = true; if (!(this.pushing > 0.05)) this.pushU = 0; this.pushLen = clamp(Math.abs(along) * 0.35, 0.35, 0.52); }
      if (this.stroking) {
        const prevU = this.pushU;
        this.pushU += dt / (inp.held.sprint ? 0.62 : 0.8);
        if (this.pushU >= 1) { this.pushU -= 1; this.pushLen = clamp(Math.abs(along) * 0.35, 0.35, 0.52); }
        if (prevU < CONTACT && this.pushU >= CONTACT && !look) this.stroking = false;
        this.pushing = 1;
      } else {
        this.pushing = Math.max(0, (this.pushing || 0) - dt * 4);
        if (this.pushing > 0) this.pushU = Math.min(0.999, this.pushU + dt / 0.8); // the foot finishes its swing home
      }
      // rolling resistance + slopes
      const fr = Math.exp(-(this.pipe && !pushing ? 0.2 : 0.06) * dt); // (hands off in a pipe, it dies away)
      this.vel.x *= fr; this.vel.z *= fr;
      // pump: a clean vert landing drives speed through the transition, so a vert line can build height
      // (it's the rider's work: push or hold sprint through the transition. With no input a vert line now
      // dies away slowly, since landings keep their speed.)
      if (this.pumpT > 0) this.pumpT -= dt;
      if (this.pumpT > 0 && pushing) {
        const v = this.vel, sp = v.length();
        if (this.groundCol?.type === 'ramp' && sp > 1 && sp < PUMP_MAX) { const k = 1 + PUMP_ACC * dt / sp; v.x *= k; v.y *= k; v.z *= k; }
      }
      // and before he's reached the lip at all: working the transition on the way down gets a line going from nothing
      if (this.pipe && pushing && this.groundCol?.type === 'ramp' && this.vel.y < -0.2) { const v = this.vel, sp = v.length(); if (sp > 0.5 && sp < 11) v.multiplyScalar(1 + 8 * dt / sp); }
      // ramps pull less than the air does (about half, as the series does): a quarter carries Kip up it at cruise
      // speed and the air off the top is bigger, while falls still land hard
      this.applySlope(dt, 0.5);
      // fakie: if rolling backwards fast, flip heading (switch stance)
      if (along < -2 && wl < 0.2) { this.yaw = wrapAngle(this.yaw + Math.PI); }
      // revert: B right after a quarter-pipe landing pivots the board 180 and keeps the line alive
      if (this.revertWin > 0) {
        this.revertWin -= dt;
        if (this.state === 'ground' && this.combo.active && inp.take(inp.feel ? 'sprint' : 'grind', 0.3)) {
          this.revertWin = 0; this.revertT = 0;
          this.combo.add('Revert', 120, 0.5); this.combo.clock = Math.max(this.combo.clock, 2.4);
          this.g.audio.land?.(0.6); this.g.fx.sparks(this.pos, this.vel.clone().normalize().negate(), 6);
          this.g.rumble?.(0.2, 0.3, 80);
        }
      }
      // manual
      const flick = inp.feel ? this.manualFlick(dt) : null;
      if (this.state === 'manual' && this.manualT > 0.3 && inp.take('manual', 0.12)) { this.endManual(); this.g.audio.land?.(0.3); }
      else if (this.state === 'ground' && inp.take('manual', 0.12)) this.startManual();
      else if (this.state === 'ground' && flick) this.startManual(flick === 'nose');
      if (this.state === 'manual') this.updateManual(dt);
      // ollie
      // skater: hold to crouch, let go to pop (a tap pops about 1.5 m, a full charge of 0.37 s, the series' own charge time, about 2.5 m)
      if (inp.feel) {
        if ((this.state === 'ground' || this.state === 'manual' || this.coyote > 0) && inp.takeRelease('jump', 0.14)) {
          inp.consume('jump');
          this.ollie(8.9 + 2.6 * clamp((inp.holdLen.jump || 0) / 0.37, 0, 1));
          this.jumpHeld = false;
          return;
        }
        inp.consume('jump'); // a press on the board only crouches
      } else if ((this.state === 'ground' || this.state === 'manual' || this.coyote > 0) && inp.take('jump', 0.14)) {
        this.ollie(9.2);
        return;
      }
    } else { // air
      if (this.lipSrc && inp.take('manual', 0.15) && this.tryLip()) return;
      if (this.plantWin > 0) { this.plantWin -= dt; if (inp.take('jump', 0.15)) { this.wallplant(this.plantN); return; } }
      // transfers (RT, the series' transfer trigger): on the way up out of vert, take it over the lip into
      // whatever is on the other side (a spine, a hip, the deck); falling over a ramp, drop into it (acid drop)
      if (this.vertAir && inp.feel && this.airT < 0.16 && inp.takeRelease('jump', 0.05)) { this.vel.y += clamp((2.9 + 2.6 * clamp((inp.holdLen.jump || 0) / 0.37, 0, 1)) * 0.42, 0.8, 2.3); this.g.audio.ollie(); } // let go a hair late: it still counts
      if ((this.vertAir || this.canTransfer()) && this.vel.y > 0 && this.meantTransfer() && inp.take('sprint', 0.2)) this.transfer();
      else if (!this.vertAir && !this.transferring && this.vel.y < 2 && inp.pressed('sprint', 0.2) && this.tryAcid()) inp.consume('sprint');
      if (this.transferring) this.yaw = dampAngle(this.yaw, this.transferYaw + this.spinAcc, 6, dt);
      this.airControl(dt, 5, 0);
      this.updateAirTricks(dt);
    }
  }

  startPslide(w, wl) {
    const hs = this.speedH;
    const dir = new THREE.Vector3(this.vel.x / hs, 0, this.vel.z / hs);
    // slide to the side the stick leans (frontside / backside), else the natural side
    const right = new THREE.Vector3(-dir.z, 0, dir.x);
    const side = wl > 0.3 ? (w.x * right.x + w.z * right.z >= 0 ? 1 : -1) : 1;
    this.pslide = { t: 0, dir, side, scored: false, travel: Math.atan2(dir.x, dir.z) };
    this.g.audio.noise?.(0.35, 600, 0.25, 'bandpass'); this.g.fx.dust(this.pos, 8); this.g.rumble?.(0.3, 0.2, 120);
  }
  updatePslide(dt, w, wl) {
    const s = this.pslide, inp = this.input;
    s.t += dt;
    // the stick bends the slide's path a little
    if (wl > 0.3) { const want = Math.atan2(w.x, w.z); s.travel += clamp(wrapAngle(want - s.travel), -1.4 * dt, 1.4 * dt); }
    s.dir.set(Math.sin(s.travel), 0, Math.cos(s.travel));
    const sp = Math.max(0, this.speedH - 6.5 * dt);
    this.vel.x = s.dir.x * sp; this.vel.z = s.dir.z * sp;
    this.applySlope(dt, 1.0);
    this.yaw = dampAngle(this.yaw, s.travel + s.side * Math.PI / 2, 14, dt);
    if (!s.scored && s.t > 0.12) { s.scored = true; this.combo.add('Powerslide', 90, 0.5); }
    if (s.scored) this.combo.flow('Powerslide', 60, dt);
    if (Math.random() < 0.6) this.g.fx.dust(this.pos, 1);
    if (Math.random() < 0.35) this.g.fx.sparks(this.pos, s.dir.clone().negate(), 1);
    if (!inp.held.grind || sp < 2 || s.t > 1.8 || this.state !== 'ground') this.endPslide(w, wl, false);
  }
  endPslide(w, wl, quiet) {
    const s = this.pslide; if (!s) return;
    this.pslide = null; this.bHeldT = -0.25; // no instant re-slide while B is still down
    const sp = this.speedH;
    // let go with the stick held: snap out toward it (a sharp cut); otherwise carry on down the slide line
    let head = s.travel;
    if (wl > 0.3) { const want = Math.atan2(w.x, w.z); if (Math.abs(wrapAngle(want - s.travel)) < 2.0) head = want; }
    this.yaw = head;
    const k = head === s.travel ? 1 : 0.88;
    this.vel.x = Math.sin(head) * sp * k; this.vel.z = Math.cos(head) * sp * k;
    if (!quiet) this.g.audio.land?.(0.25);
  }

  ollie(power) {
    const n = this.normal;
    const pop = power, q = this.groundCol, rising = q?.type === 'ramp' && q.profile === 'quarter' && this.mode === 'board' && this.vel.y > 0.5;
    // letting go of A on the way up a quarter: high on it that's a bigger vert air, straight up and back in; low down it's
    // a hop that keeps heading up the wall (it used to kick him off the face, or clean over the deck)
    if (rising && n.y < 0.8 && !q.tags.openBack) { this.popAir = clamp((pop - 6) * 0.42, 0.8, 2.3); this.leaveGround(true); if (this.vertAir) { this.jumpHeld = true; this.popT = 0; this.stroking = false; this.pushing = 0; this.g.audio.ollie(); this.kip.squash.kick(6); this.mox.squash.kick(3); this.g.rumble?.(0.25, 0.1, 60); return; } }
    if (rising) this.vel.y += pop * 0.5; else if (n.y < 0.95) { this.vel.addScaledVector(n, pop * 0.55); this.vel.y += pop * 0.5; }
    else this.vel.y = Math.max(this.vel.y, 0) + pop;
    if (this.state === 'manual') this.endManual();
    this.state = 'air'; this.coyote = 0; this.jumpHeld = true; this.airT = 0; this.flipsThisAir = 0; this.spinAcc = 0; this.stroking = false; this.pushing = 0;
    this.combo.add('Ollie', 40, 0); this.popT = 0;
    this.g.audio.ollie(); this.kip.squash.kick(6); this.mox.squash.kick(3);
    this.g.rumble?.(0.25, 0.1, 60);
    this.g.fx.dust(this.pos, 4);
  }

  airControl(dt, acc, maxBoost) {
    const w = this.wish(); if (this.vertAir) w.set(0, 0, 0); /* on vert the stick only spins him: it used to push him along the pipe and out of the end */
    // spins: stick left/right rotates the body; trajectory unchanged
    const m = this.input.move;
    if (Math.abs(m.x) > 0.3 && this.mode === 'board') {
      const r = -m.x * 7.5 * dt;
      this.yaw += r; this.spinAcc += r;
    }
    // skater: LB / RB spin left / right
    const bs = this.input.feel && this.mode === 'board' ? (this.input.held.formPrev ? 1 : 0) - (this.input.held.formNext ? 1 : 0) : 0;
    if (bs && Math.abs(m.x) <= 0.3) { const r = bs * 7.5 * dt; this.yaw += r; this.spinAcc += r; }
    // drift
    if (w.lengthSq() > 0.04 && !(this.mode === 'board' && Math.abs(m.x) > 0.3)) {
      let wx = w.x, wz = w.z;
      const h0 = Math.hypot(this.vel.x, this.vel.z);
      if (this.airT < 0.03 || this.airHs0 == null) this.airHs0 = h0;
      this.vel.x += wx * acc * dt; this.vel.z += wz * acc * dt;
      // on the board the stick mostly steers in the air: it adds at most 15% to the takeoff speed
      const h1 = Math.hypot(this.vel.x, this.vel.z), cap = Math.max(3, this.airHs0 * 1.15);
      if (this.mode === 'board' && h1 > h0 && h1 > cap) { const k = Math.max(h0, cap) / h1; this.vel.x *= k; this.vel.z *= k; }
    }
    if (this.vertAir) {
      // vert lock: never drift out over the lip; sideways drift is allowed for lines along the ramp
      const o = this.vel.x * this.vertUp.x + this.vel.z * this.vertUp.z;
      { const k = o + (this.vert?.out ?? 0.2); this.vel.x -= this.vertUp.x * k; this.vel.z -= this.vertUp.z * k; } // close to the wall all the way, so he drops back in just under the coping
      // nor sideways out over another lip (a pool corner): if the ground just ahead is the deck, stop there
      const lip = this.launchCol?.y1;
      if (lip != null) {
        const ax = this.pos.x + this.vel.x * 0.12, az = this.pos.z + this.vel.z * 0.12;
        const gy = this.g.world.ground(ax, az, this.pos.y + 0.1, this._lipProbe || (this._lipProbe = { normal: new THREE.Vector3() })).y;
        if (gy >= lip - 0.05) { this.vel.x = -this.vertUp.x * 0.3; this.vel.z = -this.vertUp.z * 0.3; }
      }
      this.vertTick(dt);
    }
  }
  spinAccExtra() { return 0; }

  // spine / hip transfer: let go of the vert lock and carry the rider out over the lip
  // off the lip of a quarter or a spine face (not vert), still rising: RT carries Kip over too
  canTransfer() {
    const c = this.launchCol;
    return !this.transferring && this.mode === 'board' && this.vel.y > 1 && c && c.type === 'ramp' && c.profile === 'quarter' && this.launchNY < 0.85 && this.airT < 0.6;
  }
  // RT is also the push, so tapping along with it mustn't throw him out of the pipe. Over a spine or a hip any press will
  // do; onto a flat deck it has to be a press on its own, with RT left alone for a moment first
  meantTransfer() {
    if (!this.vertAir) return true; const p = this.pos, u = this.vertUp, gi = this.g.world.ground(p.x + u.x * 1.8, p.z + u.z * 1.8, p.y + 0.5, this._mt ||= { normal: new THREE.Vector3() }); if (gi.col?.type === 'ramp') return true;
    return this.input.sprintGap > 0.5;
  }
  transfer() {
    if (!this.vertAir) this.launchCol.upDir(this.vertUp);
    const up = this.vertUp;
    this.vertAir = false; this.transferring = true;
    // carry out over the lip just far enough to come down about 1.5 m past it (onto the deck, or into the
    // far face of a spine), whatever the speed up the ramp was
    this.vel.y += 0.8;
    const t = Math.max(0.35, 2 * this.vel.y / 27), along = this.vel.x * up.x + this.vel.z * up.z;
    const out = Math.max(1.2, 1.5 / t) - along;
    this.vel.x += up.x * out; this.vel.z += up.z * out;
    this.transferYaw = Math.atan2(up.x, up.z);
    this.spinAcc = 0;
    this.g.audio.trick?.(); this.kip.squash.kick(3);
  }
  // acid drop: in the air over a ramp that falls away the way Kip is going, drop into its face with speed
  tryAcid() {
    if (this.mode !== 'board') return false;
    const hs = this.speedH, dir = hs > 0.5 ? new THREE.Vector3(this.vel.x / hs, 0, this.vel.z / hs) : new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const out = { normal: new THREE.Vector3() };
    for (const d of [0.4, 1.2, 2.0, 2.8, 3.6]) {
      const x = this.pos.x + dir.x * d, z = this.pos.z + dir.z * d;
      const gi = this.g.world.ground(x, z, this.pos.y - 0.2, out);
      const n = out.normal, c = gi.col;
      if (!c || c.type !== 'ramp' || n.y > 0.9 || n.y < 0.05) continue;
      const drop = this.pos.y - gi.y; if (drop < 0.5 || drop > 8) continue;
      const hl = Math.hypot(n.x, n.z), dh = new THREE.Vector3(n.x / hl, 0, n.z / hl); // downhill, flat
      if (dh.x * dir.x + dh.z * dir.z < 0.3) continue;
      const s = Math.max(hs, 7) + Math.max(0, -this.vel.y) * 0.4;
      // along the face, downhill: (dh * n.y, -hl), already unit length
      this.vel.set(dh.x * n.y * s, -hl * s, dh.z * n.y * s);
      this._snapFrom = this.pos.clone(); this.pos.x = x; this.pos.z = z; this.visOff.copy(this._snapFrom).sub(this.pos); this._snapFrom = null;
      this.yaw = Math.atan2(dh.x, dh.z); this.flip = null; this.grabbing = null;
      this.combo.add('Acid Drop', 250, 0.5);
      this.g.audio.trick?.(); this.kip.squash.kick(4); this.g.rumble?.(0.3, 0.2, 90);
      return true;
    }
    return false;
  }

  updateAirTricks(dt) {
    const inp = this.input;
    // specials: run their course; nothing else starts meanwhile
    if (this.special) {
      this.special.t += dt / this.special.dur;
      this.combo.hold();
      if (this.special.t >= 1) this.special = null;
      return;
    }
    if (this.mode === 'board' && this.lit) {
      const both = inp.pressed('trick', 0.15) && inp.pressed('grab', 0.15);
      // pressed a hair apart: whichever started first (flip or grab) turns into the special
      const early = (this.flip && this.flip.t * this.flip.dur < 0.15) || (this.grabbing && this.grabT < 0.15) || (!this.flip && !this.grabbing);
      if (inp.take('special', 0.15) || (both && early)) {
        inp.consume('trick'); inp.consume('grab');
        if (this.flip) { this.flip = null; this.flipsThisAir = Math.max(0, this.flipsThisAir - 1); }
        this.grabbing = null;
        const S = SPECIALS[this.stickDir()];
        this.special = { t: 0, dur: 0.7, kind: S.kind, name: S.name };
        this.combo.add(S.name, 1500, 1.5);
        this.g.audio.transform?.('rubber'); this.g.audio.flip();
        this.g.fx.ring(this.pos, 0xffd23f, 2.2); this.g.fx.addShake(0.15);
        this.g.rumble?.(0.5, 0.5, 200);
        this.mox.setMood('wow', 1);
        this.g.hud?.toast(`${S.name}!`, 'good');
        return;
      }
    }
    // flip tricks
    if (this.flip) {
      this.flip.t += dt / this.flip.dur;
      if (this.flip.t >= 1) { this.flip = null; }
    }
    if (!this.flip && inp.take('trick', 0.12)) {
      const dir = this.stickDir8(); const F = FLIPS[dir];
      let name = F.name;
      if (this.flipsThisAir > 0) name = (this.flipsThisAir === 1 ? 'Double ' : 'Triple ') + name;
      this.flip = { t: 0, dur: F.dur || 0.42, F };
      this.flipsThisAir++;
      this.combo.add(name, F.pts * (1 + this.flipsThisAir * 0.3));
      this.g.audio.flip(); this.mox.setMood('wow', 0.5);
    }
    // grabs
    if (inp.held.grab && !this.flip) {
      if (!this.grabbing) {
        const dir = this.stickDir();
        this.grabbing = GRABS[dir]; this.grabT = 0; this.tweaked = false;
        this.combo.add(this.grabbing, 200);
        this.grabSide = dir === 'left' ? 1 : dir === 'right' ? -1 : 0;
        this.g.audio.trick();
      }
      this.grabT += dt;
      this.combo.flow(this.grabbing, 380, dt);
      // held long enough, it's tweaked: the body arches and the free arm goes out
      if (this.grabT > 0.5 && !this.tweaked) { this.tweaked = true; this.combo.add('Tweak', 250, 0.5); this.g.audio.trick(); this.kip.squash.kick(2); }
    } else if (this.grabbing) { this.grabbing = null; this.tweaked = false; }
  }

  // ---------------------------------------------------------------- manual
  // skater: a quick flick of the stick up then down starts a manual; down then up, a nose manual
  manualFlick(dt) {
    const y = this.input.move.y, f = this.flk || (this.flk = { dir: 0, t: 9 });
    f.t += dt;
    const dir = y < -0.7 ? -1 : y > 0.7 ? 1 : 0; // -1 up, 1 down
    // t counts from when the stick entered its first direction, so pushing (stick held forward) and then
    // pulling back to brake is not a flick; only a quick up-and-back is
    if (!dir) { if (f.t > 0.35) f.dir = 0; return null; } // back to neutral for a moment: the next push is a fresh start
    if (dir === f.dir) return null;
    const quick = f.dir && f.t < 0.35, first = f.dir;
    f.dir = dir; f.t = 0;
    if (!quick) return null;
    f.dir = 0;
    return first === 1 ? 'nose' : 'manual';
  }
  startManual(nose) {
    if (this.mode !== 'board') return;
    this.stroking = false; this.pushing = 0;
    this.state = 'manual'; this.balance = (Math.random() - 0.5) * 0.2; this.balVel = 0; this.manualT = 0;
    this.manualNose = nose ?? this.input.move.y < -0.5;
    this.combo.add(this.manualNose ? 'Nose Manual' : 'Manual', 100);
    this.g.audio.trick();
  }
  updateManual(dt) {
    const m = this.input.move; this.manualT += dt;
    const t = this.combo.counts[this.manualNose ? 'Nose Manual' : 'Manual'] || 1;
    this.balVel += (this.balance * 1.6 + (Math.random() - 0.5) * 1.2 * (0.6 + t * 0.25)) * dt;
    this.balVel -= m.y * 3.4 * dt; // vertical meter: stick up raises the needle
    this.balVel *= Math.exp(-0.8 * dt);
    this.balance += this.balVel * dt;
    this.combo.flow(this.manualNose ? 'Nose Manual' : 'Manual', 150, dt);
    if (Math.abs(this.balance) > 1) this.doBail('Slammed the manual');
    if (this.speedH < 1.2) this.endManual();
  }
  endManual() { if (this.state === 'manual') this.state = 'ground'; }

  // ---------------------------------------------------------------- post spins
  // Come down on top of a hydrant, bollard or bin with the grind button and Kip balances the board on it and
  // spins. Stick left/right keeps the needle in the middle; trick reverses the spin; jump pops off the way
  // Kip is facing.
  tryPerch() {
    const inp = this.input; if (!(inp.pressed('grind', 0.3) || inp.held.grind) || this.vel.y > 3) return false;
    let best = null, bd = 0.85;
    for (const p of this.g.world.posts || []) {
      if (p === this.lastPerch && (this.perchCD || 0) > 0) continue;
      const d = Math.hypot(this.pos.x - p.x, this.pos.z - p.z), dy = this.pos.y - p.y;
      if (d < bd && dy > -0.45 && dy < 2.2) { bd = d; best = p; }
    }
    if (!best) return false;
    inp.consume('grind');
    this._snapFrom = this.pos.clone();
    this.state = 'perch'; this.perch = best; this.lastPerch = best; this.perchT = 0;
    this.spinDir = (this.turnRate || 0) < 0 ? -1 : 1; this.balance = (Math.random() - 0.5) * 0.3; this.balVel = 0;
    this.flip = null; this.grabbing = null; this.vertAir = false;
    this.combo.add('Post Spin', 200); this.g.audio.noise(0.1, 1600, 0.25, 'bandpass', 0, 3); this.kip.squash.kick(-3); this.g.rumble?.(0.4, 0.2, 90);
    return true;
  }
  updatePerch(dt) {
    const inp = this.input, p = this.perch; this.perchT += dt;
    this.pos.set(p.x, p.y + 0.02, p.z); this.vel.set(0, 0, 0);
    if (this._snapFrom) { this.visOff.copy(this._snapFrom).sub(this.pos); if (this.visOff.length() > 2) this.visOff.setLength(2); this._snapFrom = null; }
    this.yaw = wrapAngle(this.yaw + this.spinDir * 7.5 * dt);
    const diff = 0.7 + Math.min(2.6, this.perchT * 0.45);
    this.balVel += (this.balance * 1.5 + (Math.random() - 0.5) * 1.7 * diff) * dt;
    this.balVel += inp.move.x * 4.4 * dt;
    this.balVel *= Math.exp(-0.6 * dt);
    this.balance += this.balVel * dt;
    if (inp.take('trick', 0.1)) { this.spinDir *= -1; this.combo.add('Switch Spin', 120); this.g.audio.trick(); this.kip.squash.kick(3); }
    this.combo.flow('Post Spin', 240, dt);
    if (Math.random() < 0.3) this.g.fx.sparks(this.pos.clone().add(new THREE.Vector3(0, 0.06, 0)), new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), 1);
    if (Math.abs(this.balance) > 1) { this.perchCD = 1; this.pos.x += Math.sin(this.yaw) * 0.6; this.pos.z += Math.cos(this.yaw) * 0.6; this.state = 'air'; this.doBail('Spun off the post'); return; }
    if (inp.take('jump', 0.14)) {
      this.state = 'air'; this.vel.set(Math.sin(this.yaw) * 5.5, 8.8, Math.cos(this.yaw) * 5.5); this.pos.y += 0.05;
      this.jumpHeld = true; this.airT = 0; this.peakY = this.pos.y; this.flipsThisAir = 0; this.spinAcc = 0; this.perchCD = 0.6;
      this.g.audio.ollie(); this.kip.squash.kick(5); this.combo.add('Ollie', 40, 0); this.popT = 0; this.input.consume('grind');
    }
  }

  // ---------------------------------------------------------------- skitching (js/traffic.js)
  startSkitch(van) {
    if (this.mode !== 'board' || this.state !== 'ground') return;
    this.state = 'skitch'; this.van = van; this.skitchT = 0; this.balance = (Math.random() - 0.5) * 0.2; this.balVel = 0;
    this._snapFrom = this.pos.clone(); this.input.consume('grab');
    this.combo.add('Skitch', 150); this.g.audio.clank?.(); this.kip.squash.kick(3); this.g.rumble?.(0.4, 0.2, 120);
  }
  updateSkitch(dt) {
    const inp = this.input, v = this.van; this.skitchT += dt;
    const diff = 0.6 + Math.min(2.2, this.skitchT * 0.22);
    this.balVel += (this.balance * 1.3 + (Math.random() - 0.5) * 1.5 * diff) * dt;
    this.balVel += inp.move.x * 4.0 * dt;
    this.balVel *= Math.exp(-0.6 * dt);
    this.balance += this.balVel * dt;
    v.hold(this.balance * 0.7, this.pos);
    if (this._snapFrom) { this.visOff.copy(this._snapFrom).sub(this.pos); if (this.visOff.length() > 2) this.visOff.setLength(2); this._snapFrom = null; }
    this.vel.copy(v.vel); this.yaw = v.yaw; this.normal.set(0, 1, 0);
    this.combo.flow('Skitch', 200, dt); this.combo.hold();
    if (Math.random() < v.speed / 30) this.g.fx.sparks(this.pos.clone().add(new THREE.Vector3(0, 0.05, 0)), v.fwd.clone().negate(), 1);
    if (Math.abs(this.balance) > 1) { this.state = 'ground'; this.van = null; this.doBail('Lost the bumper'); return; }
    // let go: grab again, jump, or the van stops to turn round
    const jump = inp.take('jump', 0.14), let_ = jump || inp.take('grab', 0.1) || v.turnT > 0 || this.skitchT > 12;
    if (let_) {
      const sp = Math.max(v.speed, 4) + 5;
      this.vel.set(v.fwd.x * sp, jump ? 8.8 : 0, v.fwd.z * sp); this.state = jump ? 'air' : 'ground'; this.van = null;
      if (jump) { this.jumpHeld = true; this.airT = 0; this.peakY = this.pos.y; this.flipsThisAir = 0; this.spinAcc = 0; this.popT = 0; this.g.audio.ollie(); }
      this.combo.add('Slingshot', 150); this.kip.squash.kick(4);
    }
  }

  // ---------------------------------------------------------------- wallplant
  wallplant(n) {
    const v = this.vel, into = v.x * n.x + v.z * n.z;
    if (into < 0) { v.x -= n.x * into * 1.7; v.z -= n.z * into * 1.7; }
    const out = v.x * n.x + v.z * n.z;
    if (out < 4) { v.x += n.x * (4 - out); v.z += n.z * (4 - out); }
    v.x *= 0.9; v.z *= 0.9; v.y = Math.max(v.y, 0) + 8.5;
    this.yaw = Math.atan2(v.x, v.z); this.wallCD = 0.3; this.plantWin = 0; this.jumpHeld = true;
    this.airT = 0; this.peakY = this.pos.y; this.flip = null; this.grabbing = null;
    this.pos.addScaledVector(n, 0.08);
    this.combo.add('Wallplant', 250); this.combo.clock = Math.max(this.combo.clock, 2);
    this.g.entities?.plantHit?.(this.lastWallCol); // a cracked wall gives way to a wallplant
    this.g.audio.ollie(); this.g.audio.land?.(0.5); this.kip.squash.kick(5); this.mox.squash.kick(-4);
    this.g.fx.dust(this.pos.clone().addScaledVector(n, -0.3), 6); this.g.rumble?.(0.35, 0.25, 90);
  }

  // ---------------------------------------------------------------- lip tricks
  // LT on a vert air near the coping: stall on the lip. Balance it with the stick, A drops back in.
  tryLip() {
    const col = this.lipSrc, top = col.y1;
    if (this.mode !== 'board' || this.airT > 1.8 || this.special) return false;
    if (this.pos.y < top - 1.0 || this.pos.y > top + 1.6) return false;
    const [lx] = col.toLocal(this.pos.x, this.pos.z);
    const cl = clamp(lx, -col.hx + 0.3, col.hx - 0.3);
    const [wx, wz] = col.dirToWorld(cl, col.hz);
    const cx = col.x + wx, cz = col.z + wz;
    if (Math.hypot(this.pos.x - cx, this.pos.z - cz) > 1.3) return false;
    const up = col.upDir(new THREE.Vector3());
    const L = LIPS[this.stickDir()];
    this.state = 'lip'; this.lip = L; this.lipT = 0; this.lipUp = up; this.lipCol = col;
    this.lipPos = new THREE.Vector3(cx + up.x * 0.12, top, cz + up.z * 0.12);
    this.pos.copy(this.lipPos); this.vel.set(0, 0, 0);
    this.lipYaw = Math.atan2(-up.x, -up.z) + L.yaw;
    this.flip = null; this.grabbing = null; this.vertAir = false; this.normal.set(0, 1, 0);
    this.balance = (Math.random() - 0.5) * 0.2; this.balVel = 0;
    this.combo.add(L.name, L.pts); this.combo.clock = Math.max(this.combo.clock, 2.4);
    this.g.audio.land?.(0.5); this.g.audio.trick();
    this.g.fx.sparks(this.lipPos, new THREE.Vector3(0, 1, 0), 6); this.g.rumble?.(0.3, 0.3, 120);
    this.kip.squash.kick(-3);
    return true;
  }
  updateLip(dt) {
    const inp = this.input, L = this.lip;
    this.lipT += dt;
    this.yaw = dampAngle(this.yaw, this.lipYaw, 14, dt);
    this.pos.copy(this.lipPos); this.vel.set(0, 0, 0);
    // balance: the longer the stall, the harder the needle wanders
    const diff = 0.7 + Math.min(2.6, this.lipT * 0.9);
    this.balVel += (this.balance * 1.5 + (Math.random() - 0.5) * 1.6 * diff) * dt;
    this.balVel += inp.move.x * 4.2 * dt;
    this.balVel *= Math.exp(-0.6 * dt);
    this.balance += this.balVel * dt;
    this.combo.flow(L.name, 200, dt);
    if (Math.abs(this.balance) > 1) { this.state = 'air'; this.pos.addScaledVector(this.lipUp, -0.5); this.doBail('Hung up on the coping'); return; }
    if (inp.take('jump', 0.15) || this.lipT > 3.5) this.dropIn();
  }
  dropIn() {
    const up = this.lipUp, col = this.lipCol;
    // back down the face, a little below the coping, already rolling
    const px = this.lipPos.x - up.x * 0.55, pz = this.lipPos.z - up.z * 0.55;
    const h = col.heightAt(px, pz) ?? (this.lipPos.y - 0.8);
    this.pos.set(px, h + 0.02, pz);
    this.vel.set(-up.x * 3, -4.5, -up.z * 3);
    this.yaw = Math.atan2(-up.x, -up.z);
    this.state = 'air'; this.airT = 0; this.peakY = this.pos.y; this.spinAcc = 0; this.flipsThisAir = 0; this.vertAir = false;
    this.combo.add(this.lip.kind === 'rock' ? 'Rock and Roll' : 'Drop In', 80, 0);
    this.combo.clock = Math.max(this.combo.clock, 3.4);
    this.lipPopT = 0; this.g.audio.ollie();
  }

  // ---------------------------------------------------------------- rubber
  updateRubber(dt) {
    const inp = this.input, w = this.wish(), wl = Math.min(1, w.length());
    if (this.state === 'ground') {
      // rolling on the ball
      const max = 9.5;
      this.vel.x = approach(this.vel.x, w.x * max, 20 * dt); this.vel.z = approach(this.vel.z, w.z * max, 20 * dt);
      this.applySlope(dt, 0.8);
      if (wl > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(w.x, w.z), 10, dt);
      if (inp.take('jump', 0.15) || this.coyote > 0 && inp.take('jump', 0.15)) {
        this.vel.y = 12; this.state = 'air'; this.jumpHeld = true; this.g.audio.bounce('rubber', 10); this.mox.squash.kick(-6);
      }
    } else {
      const hs = this.speedH, max = Math.max(9, hs);
      this.vel.x = approach(this.vel.x, w.x * max, 16 * dt * (wl > 0.1 ? 1 : 0.2));
      this.vel.z = approach(this.vel.z, w.z * max, 16 * dt * (wl > 0.1 ? 1 : 0.2));
      if (wl > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(w.x, w.z), 6, dt);
      if (inp.take('grind', 0.1) && this.vel.y > -18) { this.vel.y = -22; this.combo.add('Dive', 80, 0.5); this.g.audio.tone(900, 300, 0.2, 'sine', 0.1); }
      if (inp.take('trick', 0.1)) { this.spinT = 0.45; this.combo.add('Spin Bounce', 120); this.g.audio.flip(); }
    }
    if (this.spinT > 0) this.spinT -= dt;
  }

  // ---------------------------------------------------------------- heavy
  updateHeavy(dt) {
    const inp = this.input, w = this.wish(), wl = Math.min(1, w.length());
    if (this.state === 'ground') {
      const hs = this.speedH;
      // heavy: slow to start, hard to stop
      const max = Math.max(8.5, hs);
      const acc = wl > 0.1 ? 11 : 2.5;
      this.vel.x = approach(this.vel.x, w.x * max, acc * dt); this.vel.z = approach(this.vel.z, w.z * max, acc * dt);
      const fr = Math.exp(-0.25 * dt); this.vel.x *= fr; this.vel.z *= fr;
      this.applySlope(dt, 1.5);
      if (hs > 0.5) this.yaw = dampAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), 6, dt);
      if (inp.take('jump', 0.15)) { this.vel.y = 7.4; this.state = 'air'; this.jumpHeld = true; this.g.audio.land(2); }
      if (hs > 9) this.combo.flow('Juggernaut', 60, dt);
    } else {
      this.vel.x += w.x * 6 * dt; this.vel.z += w.z * 6 * dt;
      if (inp.take('grind', 0.12) && !this.pounding) {
        this.pounding = 1; this.vel.y = -34; this.vel.x *= 0.3; this.vel.z *= 0.3;
        this.g.audio.tone(200, 60, 0.3, 'sawtooth', 0.12);
      }
      if (inp.take('trick', 0.1)) { this.spinT = 0.45; }
    }
    if (this.spinT > 0) this.spinT -= dt;
  }

  // ---------------------------------------------------------------- shared physics
  applySlope(dt, k) {
    const n = this.normal;
    if (n.y > 0.995) return;
    const g = -26 * k;
    // gravity tangent to the surface
    const gx = -n.x * n.y * g, gy = g - n.y * n.y * g, gz = -n.z * n.y * g;
    this.vel.x += gx * dt; this.vel.z += gz * dt; this.vel.y += gy * dt;
  }

  gravity() {
    const m = this.mode;
    let g = m === 'heavy' ? 40 : m === 'rubber' ? 24 : m === 'board' ? (this.vertAir ? 22 : 27) /* off vert there's time to do something up there */ : m === 'crystal' ? 20 : 32;
    if (this.vel.y > 0 && this.jumpHeld && this.input.held.jump) g *= 0.62;
    else if (this.vel.y < 0 && ON_FOOT(m)) g *= 1.18;
    if (!this.input.held.jump) this.jumpHeld = false;
    return g;
  }

  integrate(dt) {
    const c = this.cfg;
    const wasGround = this.grounded;
    if (!wasGround) {
      this.vel.y -= this.gravity() * dt;
      if (this.vel.y < -40) this.vel.y = -40;
      this.airT += dt; this.coyote -= dt;
      this.peakY = Math.max(this.peakY, this.pos.y);
    } else {
      // stick to slopes: velocity lives in the ground plane
      const vn = this.vel.dot(this.normal);
      this.vel.addScaledVector(this.normal, -vn);
    }
    const prevY = this.pos.y;
    this.pos.addScaledVector(this.vel, dt);
    // walls
    const hitV = this.vel.clone();
    const gq = wasGround ? this.groundCol : this.vertAir ? this.launchCol : null;
    this.hit.onRamp = gq && gq.type === 'ramp' && gq.profile === 'quarter' ? gq : null;
    const hits = this.g.world.collide(this.pos, this.vel, c.r, c.h, c.step, this.hit);
    this.hit.onRamp = null;
    if (this.hit.ceiling && this.mode === 'sticky' && this.state === 'air' && this.goo > 0.15) {
      const cc = this.hit.ceilCol;
      if (cc && cc.type !== 'ramp' && !cc.tags.noCling) { this.startCeil(cc); return; }
    }
    if (hits) this.onWall(dt, hitV);
    if (this.state === 'cling') return;
    // ground
    const reach = wasGround ? c.step + 0.05 : Math.max(0.05, prevY - this.pos.y + 0.05);
    const gi = this.g.world.ground(this.pos.x, this.pos.z, this.pos.y + reach, this.ground);
    if (wasGround) {
      const drop = this.pos.y - gi.y;
      const snap = 0.3 + this.speedH * dt * 1.2;
      const away = this.vel.dot(gi.normal);
      const launch = this.vel.y > 1.0 && away > (ON_FOOT(this.mode) ? 3.5 : 1.5);
      if (drop <= snap && drop >= -c.step - 0.05 && !launch) {
        this.pos.y = gi.y;
        if (!gi.normal.equals(this.normal)) {
          // transition between surfaces: keep speed through concave bends (skating!)
          const sp = this.vel.length();
          this.normal.copy(gi.normal);
          const vn2 = this.vel.dot(this.normal);
          if (vn2 < 0) { this.vel.addScaledVector(this.normal, -vn2); if (this.mode !== 'foot') this.vel.setLength(sp); }
        }
        if (gi.col && gi.col.vel.lengthSq() > 0) this.pos.addScaledVector(gi.col.vel, dt);
        // the speed Kip rolled into a quarter with: a tall wall eats most of it on the way up, and the
        // launch off the top is topped up from this (see leaveGround)
        if (gi.col !== this.groundCol && gi.col?.type === 'ramp' && gi.col.profile === 'quarter' && this.normal.y > 0.9) this.rampEntry = this.vel.length();
        this.groundCol = gi.col;
        this.onGroundFrame(dt);
      } else {
        this.leaveGround();
      }
    } else if (this.vel.y <= 0.5 && this.pos.y <= gi.y + 0.02 && prevY >= gi.y - 0.6) {
      this.pos.y = gi.y;
      this.normal.copy(gi.normal);
      this.groundCol = gi.col;
      this.land(gi);
    }
  }

  leaveGround(popped = false) {
    if (this.state === 'manual') this.endManual();
    this.pslide = null;
    // steep enough to count as vert: true vert, or high on a tall quarter (fast riders leave those a bit early)
    const gq = this.groundCol, tall = gq && gq.type === 'ramp' && gq.profile === 'quarter' && gq.y1 - gq.y0 >= 2.4;
    const wasSteep = popped || this.normal.y < (tall ? 0.6 : 0.45);
    this.launchNY = this.normal.y;
    this.state = 'air'; this.coyote = 0.12; this.airT = 0; this.peakY = this.pos.y; this.airShifted = false;
    this.flipsThisAir = 0; this.spinAcc = 0; this.doubleJumped = false;
    this.vertAir = false;
    this.launchCol = this.groundCol; this.transferring = false;
    const gc = this.groundCol; this.lipSrc = gc && gc.type === 'ramp' && gc.profile === 'quarter' && this.mode === 'board' ? gc : null;
    if (wasSteep && Math.max(this.vel.y, (this.rampEntry || 0) * 0.72) > 2.5 && this.vel.y > 0.3 && this.groundCol && this.groundCol.type === 'ramp' && !this.groundCol.tags.openBack && this.mode !== 'foot') {
      // vert launch: send the rider straight up so they come back into the ramp (not off a spine: that's for rolling over)
      const up = this.groundCol.upDir(new THREE.Vector3());
      const along = this.vel.x * up.x + this.vel.z * up.z;
      this.vel.y += Math.max(0, along) * 0.8;
      this.vel.x -= up.x * (along + 0.6); this.vel.z -= up.z * (along + 0.6);
      { const s = -(this.vel.x * -up.z + this.vel.z * up.x) * 0.4; this.vel.x += -up.z * s; this.vel.z += up.x * s; } // coming in at an angle carries him along the pipe, not straight out of the end of it
      // a tall wall shouldn't leave a cruising skater with a dead hop over the coping: the launch is at
      // least 72% of the speed Kip entered the ramp with (cruise into the Big Half: about 1 m of air;
      // faster entries and pumping still go higher on the physics alone)
      const idle = !this.input.held.sprint && Math.hypot(this.input.move.x, this.input.move.y) < 0.3, minUp = (this.rampEntry || 0) * (idle && this.pipe?.n > 0 ? 0.5 : 0.72); // (nobody pushing: no help after the first)
      // popped before the lip: as if he'd ridden the rest of the wall first, so a pop is always the bigger air
      const left = popped ? Math.max(0, this.groundCol.y1 - this.pos.y) : 0, top = Math.min(VERT_TOP, Math.max(popped ? Math.sqrt(Math.max(0, this.vel.lengthSq() - 27 * left)) : this.vel.y, minUp));
      this.vel.y = Math.sqrt(top * top + 54 * left) + (this.popAir || 0); this.popAir = 0; this.pipe ||= { t: 0, d: 0, n: 0, up: up.clone() }; this.pipe.t = this.pipe.d = 0; this.pipe.up.copy(up); this.pipeTurn(up.x, up.z); this.pipe.n++; this.pipe.ahead = this.wallAhead(up);
      this.rampEntry = 0; this.vertLaunchSp = this.vel.length();
      this.vertAir = true; this.vertYaw = Math.atan2(-up.x, -up.z); this.vertUp.copy(up); this.vertStart(up);
      this.combo.add('Vert Air', 150);
    }
    this.popAir = 0; this.normal.set(0, 1, 0);
  }

  onGroundFrame(dt) {
    const hs = this.speedH;
    if (this.state === 'air') this.state = 'ground';
    this.coyote = 0.12; this.doubleJumped = false;
    if (ON_FOOT(this.mode) && hs > 1) {
      this.stepT -= dt * hs * 0.32;
      if (this.stepT <= 0) { this.stepT = 1; this.g.audio.footstep(); }
    }
    // landing on a pressure plate etc. is read by entities from groundCol
  }

  land(gi) {
    this.rampEntry = 0; // (landing straight onto a ramp face isn't rolling into it: that speed comes from the pump)
    const impact = -this.vel.y;
    const fall = this.peakY - this.pos.y;
    const air = this.airT;
    const mode = this.mode;
    // rubber: bounce instead of landing
    if (mode === 'rubber') {
      const buffered = this.input.pressed('jump', 0.2) || this.input.held.jump;
      if (impact > 3.2 || buffered) {
        let vy = impact * 0.8;
        if (buffered) { this.input.consume('jump'); vy = Math.max(vy * 1.18, 16.5); this.combo.add('Super Boing', 180); this.g.rumble?.(0.7, 0.4, 180); }
        else if (vy > 6) { this.combo.add('Boing', 70, 0.3); this.g.rumble?.(0.3, 0.15, 90); }
        vy = Math.min(vy, 23);
        this.vel.y = vy; this.state = 'air'; this.airT = 0; this.peakY = this.pos.y;
        this.mox.squash.kick(-Math.min(9, impact * 0.6)); this.kip.squash.kick(-3);
        this.g.audio.bounce('rubber', impact); this.g.fx.dust(this.pos, 5, 0xff8ab8);
        this.bounceCount++;
        this.g.entities?.impact(this.pos, 'bounce', 1.0, impact);
        if (this.normal.y < 0.95) { this.vel.addScaledVector(this.normal, impact * 0.3); }
        this.normal.set(0, 1, 0);
        return;
      }
    }
    this.bounceCount = 0;
    if (mode === 'crystal') {
      const glided = this.gliding; this.gliding = false;
      if (impact > 15.5) { this.shatter(); return; }
      if (glided && air > 1) this.combo.add('Featherfall', 150);
      if (impact > 6) { this.g.audio.tone(1800, 2400, 0.12, 'triangle', 0.08); this.mox.squash.kick(-3); }
    }
    this.state = 'ground'; this.coyote = 0.12; this.doubleJumped = false;
    this.kip.squash.kick(-(mode === 'board' ? Math.min(3, impact * 0.3) : Math.min(7, impact * 0.45))); // (on the board his knees take it: squashed much more than that, his legs are too short to reach the deck)
    this.g.audio.land(clamp(impact / 8, 0.3, 2));
    if (impact > 4) this.g.rumble?.(clamp(impact / 30, 0.05, 0.5), clamp((impact - 4) / 22, 0, 0.8), 90 + Math.min(140, impact * 6));
    if (impact > 9) this.g.fx.dust(this.pos, 8);
    // ground pound / heavy slam
    if (this.pounding !== 0 && ON_FOOT(mode)) {
      this.pounding = 0;
      this.g.entities?.impact(this.pos, 'pound', 2.4, impact);
      this.g.fx.ring(this.pos, 0xffffff, 3); this.g.fx.addShake(0.35); this.g.audio.smash();
      this.combo.add('Ground Pound', 120);
    }
    if (mode === 'heavy') {
      const hard = this.pounding || impact > 14;
      this.pounding = 0;
      if (hard) {
        this.g.entities?.impact(this.pos, 'meteor', 3.2, impact);
        this.g.fx.ring(this.pos, 0xd0702a, 4.5); this.g.fx.addShake(0.8); this.g.audio.bounce('heavy');
        this.g.fx.dust(this.pos, 14, 0x9a8a78);
        this.combo.add('Meteor', 250);
      } else if (impact > 6) { this.g.fx.addShake(0.2); this.g.audio.bounce('heavy'); }
    }
    // board landing quality
    if (mode === 'board') {
      if (this.special) { const done = this.special.t >= 0.75; this.special = null; if (!done) { this.doBail('Landed mid-special'); return; } }
      if (this.flip && this.flip.t < 0.78) { this.doBail('Didn\'t finish the flip'); return; }
      this.flip = null;
      if (this.grabbing) { this.doBail('Still grabbing!'); this.grabbing = null; return; }
      // landing with a ramp's slope (a drop-in off a deck, a vert air coming back in, a gap down onto a bank)
      // rides the transition: the fall turns into speed along the face instead of being thrown away. A drop
      // into the Big Half used to leave Kip 9 m/s, too slow to reach the far coping.
      const rc = gi?.col;
      if (rc && rc.type === 'ramp' && this.normal.y < 0.999) {
        const up = rc.upDir(_rampUp), n = this.normal, v = this.vel;
        const hsL = Math.hypot(v.x, v.z), down = -(v.x * up.x + v.z * up.z);
        if (v.y < 0 && (down > 0.3 * hsL || hsL < 1.5)) {
          const sp = v.length(), vn = v.dot(n);
          v.addScaledVector(n, -vn);
          // (back in from vert air: no more than it left the lip with. Air pulls harder than the ramps do, so
          // keeping the whole fall made every air higher than the last with no input at all.)
          const cap = this.vertAir && this.vertLaunchSp ? this.vertLaunchSp * (this.input.held.sprint || Math.hypot(this.input.move.x, this.input.move.y) > 0.3 ? 0.97 : 0.9) : Infinity; // (hands off, it dies away)
          const L = v.length(), fell = this.vertAir && rc.y1 != null ? Math.max(0, rc.y1 - this.pos.y) : 0, most = cap === Infinity ? cap : Math.sqrt(cap * cap + 44 * fell), want = Math.min(most, Math.max(L, sp * 0.92));
          if (L > 0.05) v.multiplyScalar(want / L); else v.set(-up.x * want, 0, -up.z * want);
        }
      }
      const hs = this.speedH;
      // landing grade, on the series' own lines (RESEARCH.md, "the feel"): within ~10° of the way Kip is
      // rolling is perfect, past 45° is sloppy (speed lost, no clean-landing bonus), past ~66° is a bail.
      // Landing backwards counts the same way, measured from straight backwards (fakie).
      let grade = 'ok';
      if (hs > 2.5) {
        let vyaw = Math.atan2(this.vel.x, this.vel.z);
        // back in off vert most of the speed is down the wall, which from above looks like none: count it, or drifting
        // along the pipe reads as landing sideways
        if (rc?.type === 'ramp' && rc.profile === 'quarter' && this.normal.y < 0.9) { const u = rc.upDir(_rampUp), s = this.vel.x * -u.z + this.vel.z * u.x, d = Math.hypot(this.vel.y, this.vel.x * u.x + this.vel.z * u.z); vyaw = Math.atan2(-u.z * s - u.x * d, u.x * s - u.z * d); }
        // (round a bowl's corner he comes down on the next wall along: unless he was spun, he lands looking where he's going)
        const diff = this.vertAir && rc?.type === 'ramp' && Math.abs(this.spinAcc) < 0.8 ? 0 : Math.abs(wrapAngle(vyaw - this.yaw));
        // (a short hop off a lip or a ramp corner while carving isn't a slam: under ~0.4 s up, it's only sloppy)
        const hop = this.airT < 0.4 && this.peakY - this.pos.y < 0.6;
        if (diff > 1.15 && diff < 2.0 && !hop) { this.doBail('Landed sideways'); return; }
        const off = diff >= 2.0 ? Math.PI - diff : diff;
        grade = off <= 0.175 ? 'perfect' : off > 0.785 || (diff > 1.15 && diff < 2.0) ? 'sloppy' : 'ok';
        if (diff >= 2.0) { this.yaw = vyaw; this.combo.add('Fakie', 50, 0); }
        else this.yaw = vyaw;
      }
      this.landGrade = grade;
      // a transfer is named by what it landed in: a ramp facing the other way is a spine, side-on a hip
      if (this.transferring) {
        this.transferring = false;
        const a = this.launchCol, b = gi?.col;
        if (b && b.type === 'ramp' && b !== a && a?.upDir) {
          const ua = a.upDir(new THREE.Vector3()), ub = b.upDir(new THREE.Vector3()), dot = ua.x * ub.x + ua.z * ub.z;
          if (dot < -0.5) this.combo.add('Spine Transfer', 400, 1);
          else if (Math.abs(dot) <= 0.5) this.combo.add('Hip Transfer', 400, 1);
          else this.combo.add('Transfer', 200, 0.5);
        } else this.combo.add('Transfer', 200, 0.5);
      }
      this.launchCol = null; this.launchNY = 1;
      // spins
      const spins = Math.floor((Math.abs(this.spinAcc) + 0.5) / Math.PI);
      if (spins >= 1 && !this.vertAir) this.combo.add(`${spins * 180} Spin`, 160 * spins);
      if (this.vertAir && spins >= 2) this.combo.add(`${(spins - 1) * 180} Vert Spin`, 200 * spins);
      if (air > 1.3) this.combo.add('Big Air', Math.round(air * 120));
      if (grade === 'sloppy') {
        // a sloppy landing scrubs speed and wobbles; the combo lives, but there is no clean-landing bonus
        this.vel.x *= 0.7; this.vel.z *= 0.7; this.kip.squash.kick(-6); this.g.fx.dust(this.pos, 6);
        if (this.combo.active) this.combo.add('Sloppy Landing', 0, 0);
        this.g.audio.land?.(1.4);
      } else if (this.combo.active && this.combo.list.length > 1) {
        this.combo.add(grade === 'perfect' && air > 0.45 ? 'Perfect Landing' : 'Clean Landing', grade === 'perfect' && air > 0.45 ? 100 : 50, 0);
      }
      this.g.skate?.landed();
      this.landT = 0; this.landK = clamp(impact / 9, 0.35, 1);
      if (this.vertAir) { this.revertWin = 0.45; this.pumpT = 0.7; if (this.combo.active) this.combo.clock = Math.max(this.combo.clock, 3.0); }
      // buffered manual catch
      if (this.input.pressed('manual', 0.3)) { this.input.consume('manual'); this.startManual(); }
      this.g.audio.ollie();
      this.mox.squash.kick(-3);
    }
    if (ON_FOOT(mode) && fall > 6) this.g.fx.dust(this.pos, 10);
    if (mode === 'sticky' && impact > 5) { this.g.audio.squelch(0.8); this.mox.squash.kick(-4); }
    this.vertAir = false; this.spinAcc = 0; this.flipsThisAir = 0;
    if (this.state === 'ground' && this.input.pressed('jump', 0.15) && mode !== 'rubber') {
      // buffered jump on landing
    }
  }

  onWall(dt, v) {
    const n = this.hit.normal, col = this.hit.col;
    const hs = Math.hypot(v.x, v.z);
    const into = -(v.x * n.x + v.z * n.z);
    this.lastWallCol = col;
    this.g.entities?.wallHit(col, this, into);
    if (this.mode === 'rubber' && into > 3) {
      // ricochet
      this.vel.x = v.x + n.x * into * 1.85; this.vel.z = v.z + n.z * into * 1.85;
      if (this.state === 'air') this.vel.y = Math.max(this.vel.y, 5);
      this.combo.add('Ricochet', 140); this.g.audio.bounce('rubber', into); this.mox.squash.kick(-5);
      this.yaw = Math.atan2(this.vel.x, this.vel.z);
      return;
    }
    if (this.mode === 'heavy' && into > 6) {
      this.g.fx.addShake(0.3); this.g.audio.bounce('heavy', into);
    }
    if (this.mode === 'crystal' && into > 9.5) { this.shatter(); return; }
    if (this.mode === 'sticky' && this.canCling(col, n)) {
      const w = this.wish(), push = -(w.x * n.x + w.z * n.z);
      if (this.state === 'air' ? (push > -0.2 && this.vel.y < 6) : push > 0.6) { this.startCling(col, n); return; }
    }
    if (this.state !== 'air') return;
    const inp = this.input;
    // wallplant (board): A as you hit a wall kicks off it; a short window covers pressing just after
    if (this.mode === 'board' && this.wallCD <= 0 && into > 1.5 && (!col?.tags.noWallride || col?.tags.crack) && col?.type !== 'ramp') { // a cracked wall takes a plant (that's how it breaks)
      if (inp.take('jump', 0.15)) { this.wallplant(n); return; }
      this.plantWin = 0.15; this.plantN = (this.plantN || new THREE.Vector3()).copy(n);
    }
    // wallride (board)
    if (this.mode === 'board' && this.wallCD <= 0 && hs > 4 && (inp.held.grind || inp.pressed('grind', 0.25)) && !col?.tags.noWallride) {
      inp.consume('grind');
      this.state = 'wallride'; this.wallN.copy(n); this.wallT = 0;
      const along = new THREE.Vector3(v.x, 0, v.z); along.addScaledVector(n, -along.dot(n));
      if (along.lengthSq() < 0.5) along.set(-n.z, 0, n.x);
      this.wallDir = along.normalize(); this.wallSpeed = Math.max(hs * 0.95, 7);
      this.vel.y = Math.max(this.vel.y, 3.5);
      this.combo.add('Wallride', 200); this.g.audio.noise(0.3, 1000, 0.2, 'bandpass'); this.g.rumble?.(0.4, 0.3, 160);
      this.flip = null; this.grabbing = null;
      return;
    }
    if (ON_FOOT(this.mode)) {
      // ledge grab
      const top = this.hit.top;
      if (this.vel.y < 2 && !this.carrying && top - this.pos.y > 0.9 && top - this.pos.y < 2.1 && col && col.type !== 'ramp') {
        const above = this.g.world.ground(this.pos.x - n.x * 0.5, this.pos.z - n.z * 0.5, top + 0.05, this.ground).y;
        if (Math.abs(above - top) < 0.05) {
          this.state = 'hang'; this.hangTop = top; this.wallN.copy(n); this.vel.set(0, 0, 0);
          this.pos.y = top - 1.5; this.yaw = Math.atan2(-n.x, -n.z);
          this.g.audio.tone(300, 400, 0.08, 'triangle', 0.1);
          return;
        }
      }
      // wall jump
      if (inp.take('jump', 0.12) && this.wallCD <= 0) {
        this.vel.set(n.x * 7.5, 10, n.z * 7.5); this.yaw = Math.atan2(n.x, n.z); this.wallCD = 0.2; this.doubleJumped = false;
        this.combo.add('Wall Jump', 150); this.g.audio.jump(); this.kip.squash.kick(5); this.g.fx.dust(this.pos.clone().add(new THREE.Vector3(0, 0.8, 0)), 5);
        return;
      }
      if (this.vel.y < -4 && into > 0.5) this.vel.y = Math.max(this.vel.y, -5); // wall slide
    }
  }

  // ---------------------------------------------------------------- grind
  checkGrind() {
    const inp = this.input;
    const want = inp.pressed('grind', 0.3) || inp.held.grind;
    if (!want) return;
    if (this.mode === 'sticky' && this.state === 'air' && this.trySwing()) return;
    if (this.state !== 'air' && !ON_FOOT(this.mode) && this.mode !== 'board') return;
    if (this.pounding || (this.mode !== 'board' && !this.unlocked.board)) return;
    const near = { point: new THREE.Vector3(), dist: 0, s: 0, seg: null, dy: 0, rail: null };
    const probe = this.pos.clone().add(new THREE.Vector3(0, 0.2, 0));
    // heading + stick steer: prefer the rail Kip is moving or steering towards
    const w = this.wish(), aim = new THREE.Vector3(this.vel.x + w.x * 4, 0, this.vel.z + w.z * 4);
    if (aim.lengthSq() > 0.01) aim.normalize(); else aim.set(0, 0, 0);
    const rail = this.g.world.nearestRail(probe, 1.0, near, (r) => !(r === this.lastRail && this.railCD > 0), aim);
    if (!rail) return;
    const dy = this.pos.y - near.point.y;
    // a full held ollie peaks ~1.9 m: catch rails passed over at the top of the arc
    const maxUp = this.state === 'air' && this.vel.y < 3 ? 2.3 : 1.6;
    if (dy < -0.6 || dy > maxUp) return;
    if (this.state === 'air' && this.vel.y > 4 && dy < 0) return; // still rising through it
    if (this.grounded && dy < -0.3) return;
    inp.consume('grind');
    if (this.mode !== 'board') { this.setMode('board'); this.combo.add('Snap-On', 120); }
    this.startGrind(rail, near);
  }

  startGrind(rail, near) {
    this._snapFrom = this.pos.clone();
    const seg = near.seg;
    const t = seg.dir;
    const along = this.vel.dot(t);
    this.rail = rail; this.railS = near.s;
    this.railDir = along >= 0 ? 1 : -1;
    if (Math.abs(along) < 1 && rail.loop === false) this.railDir = (Math.sin(this.yaw) * t.x + Math.cos(this.yaw) * t.z) >= 0 ? 1 : -1;
    this.railSpeed = Math.max(Math.abs(along), Math.min(this.speedH, 9), 6);
    // pick a grind by approach angle and stick
    const headingDiff = Math.abs(wrapAngle(Math.atan2(this.vel.x, this.vel.z) - Math.atan2(t.x * this.railDir, t.z * this.railDir)));
    const dir = this.stickDir8();
    this.grindType = headingDiff > 0.7 && headingDiff < 2.4 ? 1 : { fwd: 2, back: 4, left: 3, right: 5, fwdLeft: 6, fwdRight: 6, backLeft: 7, backRight: 7 }[dir] || 0;
    // the grind clock carries through a combo, the way the series does it: every grind adds to it, a new
    // rail takes a second off, the same rail again adds one and a third. Long grind chains get harder unless
    // the line keeps finding new rails.
    const sameRail = rail === this.heatRail;
    this.grindHeat = this.combo.active ? clamp((this.grindHeat || 0) + (sameRail ? 1.33 : -1), 0, 25) : 0;
    this.heatRail = rail;
    this.state = 'grind'; this.grindT = 0; this.balance = (Math.random() - 0.5) * 0.3; this.balVel = 0;
    this.flip = null; this.grabbing = null; this.vertAir = false;
    this.combo.add(GRINDS[this.grindType], 150);
    this.g.audio.noise(0.12, 3000, 0.3, 'bandpass', 0, 3);
    this.kip.squash.kick(-3);
    this.g.rumble?.(0.45, 0.25, 110);
    if (rail.ref?.onGrind) rail.ref.onGrind(this);
  }

  updateGrind(dt) {
    const inp = this.input, r = this.rail;
    if (!r || !r.enabled) { this.state = 'air'; return; }
    this.lastRail = r; this.railCD = 0.4;
    this.grindT += dt;
    const sg = r.segAt(this.railS);
    const t = sg.dir.clone().multiplyScalar(this.railDir);
    this.railSpeed += -26 * t.y * dt * 0.85;
    this.railSpeed = clamp(this.railSpeed - 0.6 * dt, 2.5, 24);
    if (this.railSpeed <= 2.6 && t.y > 0.05) { this.railDir *= -1; }
    this.railS += this.railDir * this.railSpeed * dt;
    // grind buzz: rough metal under the trucks, stronger the further off balance
    this._buzz = (this._buzz || 0) - dt;
    if (this._buzz <= 0) { this._buzz = 0.09; this.g.rumble?.(0.1 + Math.min(0.25, this.railSpeed * 0.012) + Math.abs(this.balance) * 0.25, 0.02, 110); }
    // balance
    this.grindHeat = Math.min(25, (this.grindHeat || 0) + dt);
    const diff = 0.5 + Math.min(2.5, this.grindHeat * 0.25) + (this.combo.counts[GRINDS[this.grindType]] || 1) * 0.15;
    this.balVel += (this.balance * 1.4 + (Math.random() - 0.5) * 1.6 * diff) * dt;
    this.balVel += this.input.move.x * 4.2 * dt; // push the stick away from the lean: needle follows the stick
    this.balVel *= Math.exp(-0.6 * dt);
    this.balance += this.balVel * dt;
    // grind type switch for variety
    if (inp.take('trick', 0.1)) {
      this.grindType = (this.grindType + 1 + Math.floor(Math.random() * 3)) % GRINDS.length;
      this.combo.add(GRINDS[this.grindType], 150); this.g.audio.trick(); this.kip.squash.kick(3);
    }
    this.combo.flow(GRINDS[this.grindType], 160, dt);
    const p = r.pointAt(this.railS, new THREE.Vector3());
    this.pos.set(p.x, p.y + 0.02, p.z);
    if (this._snapFrom) { this.visOff.copy(this._snapFrom).sub(this.pos); if (this.visOff.length() > 3) this.visOff.setLength(3); this._snapFrom = null; }
    this.vel.copy(t).multiplyScalar(this.railSpeed);
    this.yaw = Math.atan2(t.x, t.z);
    if (Math.random() < 0.6) this.g.fx.sparks(this.pos.clone().add(new THREE.Vector3(0, 0.08, 0)), t, 1);
    if (r.ref?.onGrindTick) r.ref.onGrindTick(this, dt);
    // exits
    const end = !r.loop && (this.railS < 0 || this.railS > r.length);
    if (Math.abs(this.balance) > 1) {
      this.doBail('Lost balance');
      return;
    }
    if (inp.take('jump', 0.14)) {
      const m = this.input.move;
      this.state = 'air'; this.vel.y = 8.8; this.jumpHeld = true; this.airT = 0; this.peakY = this.pos.y;
      // hop to the side if the stick says so
      const side = new THREE.Vector3(-t.z, 0, t.x);
      const camR = this.g.camRig.right();
      const s = Math.sign(side.dot(camR)) * m.x;
      this.vel.addScaledVector(side, s * 4);
      this.flipsThisAir = 0; this.spinAcc = 0;
      this.g.audio.ollie(); this.kip.squash.kick(5);
      this.combo.add('Ollie', 40, 0); this.popT = 0;
      this.wallCD = 0.1;
      this.input.consume('grind');
      this.grindExitT = 0.25;
      return;
    }
    if (end) {
      this.state = 'air'; this.vel.y = Math.max(this.vel.y, 2.5); this.airT = 0; this.peakY = this.pos.y; this.flipsThisAir = 0; this.spinAcc = 0;
      this.input.consume('grind');
    }
  }

  // ---------------------------------------------------------------- wallride
  updateWallride(dt) {
    const inp = this.input;
    this.wallT += dt;
    this.vel.x = this.wallDir.x * this.wallSpeed; this.vel.z = this.wallDir.z * this.wallSpeed;
    this.vel.y -= 9 * dt;
    this.yaw = Math.atan2(this.wallDir.x, this.wallDir.z);
    this.combo.flow('Wallride', 220, dt);
    this.pos.addScaledVector(this.vel, dt);
    // stay pressed against the wall
    this.pos.addScaledVector(this.wallN, -0.06);
    const c = this.cfg;
    const hits = this.g.world.collide(this.pos, new THREE.Vector3(), c.r, c.h, c.step, this.hit);
    const gi = this.g.world.ground(this.pos.x, this.pos.z, this.pos.y + 0.05, this.ground);
    if (Math.random() < 0.5) this.g.fx.sparks(this.pos.clone().add(new THREE.Vector3(0, 0.1, 0)), this.wallDir, 1);
    if (inp.take('jump', 0.14)) {
      this.state = 'air'; this.vel.set(this.wallDir.x * this.wallSpeed + this.wallN.x * 6, 9.5, this.wallDir.z * this.wallSpeed + this.wallN.z * 6);
      this.yaw = Math.atan2(this.vel.x, this.vel.z); this.wallCD = 0.35; this.jumpHeld = true;
      this.combo.add('Wallie', 250); this.g.audio.ollie(); this.airT = 0; this.peakY = this.pos.y; this.flipsThisAir = 0;
      return;
    }
    if (!hits || this.wallT > 1.25 || this.pos.y <= gi.y + 0.05) {
      this.state = 'air'; this.wallCD = 0.35; this.pos.addScaledVector(this.wallN, 0.1);
      if (this.pos.y <= gi.y + 0.05) { this.pos.y = gi.y; this.land(gi); }
    } else this.wallN.copy(this.hit.normal);
  }

  // ---------------------------------------------------------------- crystal
  updateCrystal(dt) {
    const inp = this.input, w = this.wish(), wl = Math.min(1, w.length());
    const ground = this.state === 'ground';
    // LT: stand still and turn slowly to aim the beam
    this.focusing = ground && inp.held.manual;
    if (this.focusing) {
      this.vel.x = approach(this.vel.x, 0, 30 * dt); this.vel.z = approach(this.vel.z, 0, 30 * dt);
      this.yaw -= inp.move.x * 1.15 * dt;
    } else {
      const max = 7.5, acc = ground ? (wl > 0.1 ? 34 : 30) : 13;
      this.vel.x = approach(this.vel.x, w.x * max, acc * dt); this.vel.z = approach(this.vel.z, w.z * max, acc * dt);
      if (wl > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(w.x, w.z), ground ? 11 : 6, dt);
    }
    if ((ground || this.coyote > 0) && inp.take('jump', 0.15)) {
      this.vel.y = 9.5; this.state = 'air'; this.coyote = 0; this.jumpHeld = true;
      this.g.audio.tone(1400, 2100, 0.1, 'triangle', 0.08); this.kip.squash.kick(5); this.mox.squash.kick(4);
      return;
    }
    // hold jump on the way down: the gem catches the air and glides
    const was = this.gliding;
    this.gliding = this.state === 'air' && inp.held.jump && (this.vel.y < -2.4 || (was && this.vel.y < 0));
    if (this.gliding && !was && !this.glidedThisAir) { this.glidedThisAir = true; this.combo.add('Prism Glide', 80, 0.5); }
    if (this.state !== 'air') this.glidedThisAir = false;
    if (this.gliding) {
      this.vel.y = Math.max(this.vel.y, -2.4);
      this.combo.flow('Prism Glide', 70, dt);
      if (Math.random() < 0.3) this.g.fx.sparks(this.mox.pos, new THREE.Vector3(0, -1, 0), 1);
    }
    if (ground) this.applySlope(dt, 0.4);
  }
  shatter() {
    const p = this.mox.pos.clone();
    this.g.fx.burst(p, [0xc4f1ff, 0xffffff, 0x7fd8ff], 36, 7); this.g.fx.addShake(0.4);
    this.g.audio.shatter?.();
    this.doBail('Crystal shattered! Land softer (hold {jump} to glide)');
    this.setMode('foot', true); this.mox.setForm('ball', true); this.mox.pos.copy(p); this.mox.vel.set(0, 5, 0);
    this.g.lux?.onShatter?.();
  }

  // ---------------------------------------------------------------- sticky
  // Walls: anything solid and taller than a step, except ramps (skate them) and the city edge.
  canCling(col, n) {
    if (!col || col.type === 'ramp' || col.tags.noCling || !col.enabled) return false;
    if (this.goo < 0.12 || this.wallCD > 0) return false;
    return this.hit.top - this.pos.y > 1.2 && Math.abs(n.y) < 0.5;
  }
  startCling(col, n) {
    this.state = 'cling'; this.clingCol = col; this.wallN.set(n.x, 0, n.z).normalize(); this.clingTop = this.hit.top;
    this.vel.set(0, 0, 0); this.yaw = Math.atan2(-n.x, -n.z); this.doubleJumped = false; this.pounding = 0;
    this.combo.add('Goo Grab', 90, 0.5);
    this.g.audio.squelch(1); this.mox.squash.kick(-6); this.kip.squash.kick(-3); this.mox.setMood('effort', 0.4);
    this.g.rumble?.(0.3, 0.2, 90);
    this.g.fx.dust(this.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 5, 0x9be22d);
  }
  // shared by the wall and ceiling crawls: clinging uses goo, crawling scores
  clingTick(dt, moving, name) {
    this.goo = Math.max(0, this.goo - dt / GOO_SECS);
    if (moving) this.combo.flow(name, 70, dt); else this.combo.hold();
    this.crawlT = (this.crawlT || 0) + (moving ? dt : 0);
    if (moving && this.crawlT > 0.32) { this.crawlT = 0; this.g.audio.squelch(1.3 + Math.random() * 0.3); }
  }
  // leaving a wall or ceiling: a short grace so it doesn't grab straight back
  unstick(cd = 0.35) { this.state = 'air'; this.clingCol = null; this.wallCD = cd; this.airT = 0; this.peakY = this.pos.y; this.coyote = 0; }

  updateCling(dt) {
    const inp = this.input, n = this.wallN, m = inp.move, c = this.cfg;
    const t = _swingD.set(-n.z, 0, n.x); // along the wall
    const side = Math.sign(t.dot(this.g.camRig.right()) || 1) * m.x;
    const up = -m.y;
    let vy = this.goo > 0 ? up * 4.4 : -3; // out of goo: slide down
    if (this.goo > 0 && Math.abs(up) < 0.2) vy = -0.25; // a slow sag when holding still
    this.vel.set(t.x * side * 4.6, vy, t.z * side * 4.6);
    const moving = Math.abs(up) > 0.2 || Math.abs(side) > 0.2;
    this.clingTick(dt, moving, 'Wall Crawl');
    // jump: leap off the wall, steering with the stick
    if (inp.take('jump', 0.14)) {
      this.unstick(0.25);
      this.vel.set(n.x * 7 + t.x * side * 4, 10.2, n.z * 7 + t.z * side * 4);
      this.yaw = Math.atan2(this.vel.x, this.vel.z); this.jumpHeld = true;
      this.combo.add('Goo Leap', 160); this.g.audio.jump(); this.kip.squash.kick(6); this.mox.squash.kick(5);
      return;
    }
    if (inp.take('grind', 0.14)) { this.unstick(0.45); this.pos.addScaledVector(n, 0.15); return; }
    const p = this.pos.addScaledVector(this.vel, dt);
    if (this.clingCol?.vel.lengthSq() > 0) p.addScaledVector(this.clingCol.vel, dt); // ride moving machinery
    p.addScaledVector(n, -0.06); // stay pressed in
    const hits = this.g.world.collide(p, new THREE.Vector3(), c.r, c.h, c.step, this.hit);
    if (hits && this.hit.col && this.canCling(this.hit.col, this.hit.normal) || hits && this.hit.col === this.clingCol) {
      this.clingCol = this.hit.col; this.wallN.set(this.hit.normal.x, 0, this.hit.normal.z).normalize(); this.clingTop = this.hit.top;
      this.yaw = Math.atan2(-this.wallN.x, -this.wallN.z);
    }
    // over the top: climb onto it
    const top = this.clingTop;
    if (up > 0.3 && top - p.y < 1.15) {
      const gi = this.g.world.ground(p.x - n.x * 0.7, p.z - n.z * 0.7, top + 0.1, this.ground);
      if (Math.abs(gi.y - top) < 0.1) {
        p.set(p.x - n.x * 0.7, top, p.z - n.z * 0.7);
        this.unstick(0.2); this.vel.set(-n.x * 2, 3.5, -n.z * 2);
        this.combo.add('Goo Climb', 120, 0.5); this.kip.squash.kick(5); this.g.audio.jump();
        return;
      }
    }
    if (!hits) { this.unstick(0.3); this.vel.addScaledVector(n, 1.5); return; } // off the edge
    // feet back on the ground
    const gi = this.g.world.ground(p.x, p.z, p.y + 0.05, this.ground);
    if (p.y <= gi.y && vy <= 0) { p.y = gi.y; this.state = 'ground'; this.clingCol = null; this.wallCD = 0.3; this.normal.copy(gi.normal); }
  }

  startCeil(col) {
    this.state = 'ceil'; this.clingCol = col; this.vel.set(0, 0, 0); this.pounding = 0; this.doubleJumped = false;
    this.pos.y = col.y0 - HAND_Y - 0.72; // Moxie squashed between hands and ceiling
    this.combo.add('Ceiling Grab', 140, 0.5);
    this.g.audio.squelch(0.9); this.mox.squash.kick(-6); this.kip.squash.kick(-4);
    this.g.rumble?.(0.3, 0.2, 90);
  }
  updateCeil(dt) {
    const inp = this.input, col = this.clingCol, c = this.cfg;
    if (!col || !col.enabled) { this.unstick(); return; }
    const w = this.wish(), wl = Math.min(1, w.length());
    this.vel.set(w.x * 3.8, 0, w.z * 3.8);
    if (wl > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(w.x, w.z), 10, dt);
    this.clingTick(dt, wl > 0.2, 'Ceiling Crawl');
    if (inp.take('jump', 0.14) || inp.take('grind', 0.14) || this.goo <= 0) { this.unstick(0.4); this.vel.y = -1; return; }
    const p = this.pos.addScaledVector(this.vel, dt);
    if (col.vel.lengthSq() > 0) p.addScaledVector(col.vel, dt);
    p.y = col.y0 - HAND_Y - 0.72;
    if (this.g.world.collide(p, this.vel, c.r, c.h, c.step, this.hit) && wl > 0.2 && this.canCling(this.hit.col, this.hit.normal)) {
      this.startCling(this.hit.col, this.hit.normal); return; // crawled into a wall: carry on up (or down) it
    }
    // crawled out from under it: drop (or grab the wall it ends on)
    if (col.heightAt(p.x, p.z) === null) { this.unstick(0.15); return; }
    const gi = this.g.world.ground(p.x, p.z, p.y + 0.05, this.ground);
    if (p.y <= gi.y) { p.y = gi.y; this.state = 'ground'; this.clingCol = null; }
  }

  // B in the air: fling a goo rope at the nearest rail or goo hook overhead
  trySwing() {
    if (this.swingCD > 0) return false;
    const hand = _swingA.copy(this.pos); hand.y += HAND_Y;
    let best = null, bestD = 8;
    for (const a of this.g.world.anchors) {
      const d = a.distanceTo(hand);
      if (a.y - hand.y > 0.8 && d < bestD) { bestD = d; best = a; }
    }
    this.anchorSrc = best; // goo hooks can move (the dock crane): the rope follows them
    if (!best) {
      const near = { point: new THREE.Vector3(), dist: 0, s: 0, seg: null, dy: 0, rail: null };
      const probe = hand.clone(); probe.y += 2.4;
      const r = this.g.world.nearestRail(probe, 3.4, near, (rl) => rl.enabled);
      if (r && near.point.y - hand.y > 1.0) { best = near.point; bestD = near.point.distanceTo(hand); }
    }
    if (!best) return false;
    this.anchor.copy(best); this.ropeL = clamp(bestD, 1.6, 8);
    this.state = 'swing'; this.swingT = 0; this.pounding = 0; this.doubleJumped = false;
    this.input.consume('grind');
    this.combo.add('Goo Swing', 180);
    this.g.audio.stretch(); this.g.audio.squelch(1.1); this.mox.setMood('effort', 0.6);
    this.g.rumble?.(0.25, 0.35, 120);
    return true;
  }
  updateSwing(dt) {
    const inp = this.input, c = this.cfg, a = this.anchor;
    if (this.anchorSrc) a.copy(this.anchorSrc);
    this.swingT += dt;
    this.vel.y -= 26 * dt;
    // pump with the stick, like kicking your legs on a swing
    const w = this.wish(); this.vel.x += w.x * 9 * dt; this.vel.z += w.z * 9 * dt;
    const hand = _swingA.copy(this.pos); hand.y += HAND_Y;
    hand.addScaledVector(this.vel, dt);
    const d = _swingD.subVectors(hand, a), len = d.length();
    if (len > this.ropeL) { // rope taut: stay on the circle, keep only tangential speed
      d.multiplyScalar(1 / len); hand.copy(a).addScaledVector(d, this.ropeL);
      const vr = this.vel.dot(d); if (vr > 0) this.vel.addScaledVector(d, -vr);
    }
    this.pos.set(hand.x, hand.y - HAND_Y, hand.z);
    const hs = this.speedH;
    if (hs > 1) this.yaw = dampAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), 8, dt);
    this.combo.flow('Goo Swing', 90 + hs * 12, dt);
    // let go: jump flings, B just drops
    if (inp.take('jump', 0.14) || inp.take('grind', 0.14)) {
      const fling = inp.pressT.jump >= inp.pressT.grind;
      this.unstick(0.2); this.swingCD = 0.25;
      if (fling) {
        this.vel.y = Math.max(this.vel.y + 4, 6); this.jumpHeld = true;
        const sp = Math.round(this.vel.length());
        this.combo.add('Goo Fling', 120 + sp * 15); this.g.audio.jump(); this.kip.squash.kick(6); this.flipAnim = 1;
      }
      this.g.audio.squelch(1.4);
      return;
    }
    // bumped into something or touched down: the goo lets go
    const hitV = this.vel.clone();
    const hits = this.g.world.collide(this.pos, this.vel, c.r, c.h, c.step, this.hit);
    if (hits) {
      this.unstick(0); this.swingCD = 0.3;
      this.onWall(dt, hitV);
      return;
    }
    const gi = this.g.world.ground(this.pos.x, this.pos.z, this.pos.y + 0.3, this.ground);
    if (this.pos.y <= gi.y) { this.pos.y = gi.y; this.unstick(0); this.swingCD = 0.3; this.normal.copy(gi.normal); this.land(gi); }
  }

  // ---------------------------------------------------------------- ledge hang
  // ---------------------------------------------------------------- drainpipes
  // pipes come from js/detail.js (dressWall): { x, z, y0, y1, top, nx, nz } with n pointing out of the wall
  tryPipe(ground, w) {
    const list = this.g.world.pipes; if (!list) return false;
    for (const pp of list) {
      const dx = this.pos.x - pp.x, dz = this.pos.z - pp.z, d = Math.hypot(dx, dz);
      if (d > 0.75 || this.pos.y < pp.y0 - 0.3 || this.pos.y > pp.top - 1.3) continue;
      const into = -(w.x * pp.nx + w.z * pp.nz); // the stick pushing at the wall
      if (ground ? into > 0.5 : into > 0.2 || this.vel.y > 0 && d < 0.6) { this.startPipe(pp); return true; }
    }
    return false;
  }
  startPipe(pp) {
    this.pipe = pp; this.state = 'pipe'; this.vel.set(0, 0, 0); this.doubleJumped = false; this.hopK = 0; this.pounding = 0;
    this.pos.x = pp.x + pp.nx * 0.42; this.pos.z = pp.z + pp.nz * 0.42; this.yaw = Math.atan2(-pp.nx, -pp.nz);
    this.g.audio.land?.(1); this.kip.squash.kick(3);
  }
  updatePipe(dt) {
    const inp = this.input, pp = this.pipe;
    const up = -this.input.move.y; // stick up climbs
    let vy = up > 0.2 ? up * PIPE_UP : up < -0.2 ? up * PIPE_DOWN : 0;
    this.pos.y += vy * dt; this.vel.set(0, vy, 0);
    this.pos.x = pp.x + pp.nx * 0.42; this.pos.z = pp.z + pp.nz * 0.42; this.yaw = Math.atan2(-pp.nx, -pp.nz);
    if (vy > 0) this.combo.hold();
    // the top: pull up over the gutter onto the roof
    if (this.pos.y >= pp.top - 1.25) {
      this.pos.set(pp.x - pp.nx * 0.95, pp.top + 0.05, pp.z - pp.nz * 0.95);
      this.vel.set(-pp.nx * 2, 3, -pp.nz * 2); this.state = 'air'; this.pipeCD = 0.5;
      this.kip.squash.kick(5); this.g.audio.jump(); this.combo.add('Pipe Climb', 80, 0.5);
      return;
    }
    // the bottom: step off onto the ground
    if (this.pos.y <= pp.y0 && vy <= 0) { this.pos.y = pp.y0; this.state = 'air'; this.pipeCD = 0.4; this.vel.set(pp.nx * 1.5, 0, pp.nz * 1.5); return; }
    // jump kicks off the wall; grind (or the grab button) lets go
    if (inp.take('jump', 0.14)) {
      this.vel.set(pp.nx * 6, 9, pp.nz * 6); this.yaw = Math.atan2(pp.nx, pp.nz); this.state = 'air'; this.pipeCD = 0.45; this.jumpHeld = true;
      this.kip.squash.kick(5); this.g.audio.jump(); return;
    }
    if (inp.take('grind', 0.12) || inp.take('grab', 0.12)) { this.state = 'air'; this.pipeCD = 0.6; this.vel.set(pp.nx * 1.2, 0, pp.nz * 1.2); }
  }

  updateHang(dt) {
    const inp = this.input;
    this.vel.set(0, 0, 0);
    if (inp.take('jump', 0.14)) {
      // climb up and over
      this.pos.y = this.hangTop; this.pos.addScaledVector(this.wallN, -0.7);
      this.vel.set(-this.wallN.x * 2, 4, -this.wallN.z * 2);
      this.state = 'air'; this.kip.squash.kick(5); this.g.audio.jump();
      this.combo.add('Ledge Climb', 80, 0.5);
      return;
    }
    if (inp.take('grind', 0.14) || this.input.move.y > 0.7) {
      this.state = 'air'; this.pos.addScaledVector(this.wallN, 0.3); this.wallCD = 0.4;
    }
    this.combo.hold();
  }

  // ---------------------------------------------------------------- bail
  doBail(reason) {
    this.state = 'bail'; this.bailT = 1.1; this.flip = null; this.grabbing = null; this.special = null;
    this.hype = (this.hype || 0) * 0.3; this.lit = false; this.transferring = false; this.launchCol = null; this.launchNY = 1;
    this.combo.fail();
    this.g.skate?.bailed();
    this.g.audio.bail(); this.g.fx.addShake(0.4); this.g.fx.dust(this.pos, 10);
    this.g.rumble?.(0.5, 0.8, 260);
    this.g.hud?.toast(reason || 'Bail!', 'bad');
    this.mox.setMood('dizzy', 1.2);
  }
  updateBail(dt) {
    this.bailT -= dt;
    this.vel.y -= 26 * dt;
    const f = Math.exp(-3 * dt); this.vel.x *= f; this.vel.z *= f;
    this.pos.addScaledVector(this.vel, dt);
    const c = this.cfg;
    this.g.world.collide(this.pos, this.vel, c.r, c.h, c.step, this.hit);
    const gi = this.g.world.ground(this.pos.x, this.pos.z, this.pos.y + 0.4, this.ground);
    if (this.pos.y <= gi.y) { this.pos.y = gi.y; this.vel.y = 0; this.normal.copy(gi.normal); }
    if (this.bailT <= 0) {
      this.state = this.pos.y <= gi.y + 0.05 ? 'ground' : 'air';
      this.invuln = 0.5;
    }
  }

  // ---------------------------------------------------------------- attacks (read by entities)
  attack() {
    const hs = this.speedH;
    if (this.state === 'bail') return null;
    if (this.spinT > 0) return { kind: 'spin', r: ON_FOOT(this.mode) ? 1.5 : 1.9, power: 1 };
    if (this.mode === 'heavy') return hs > 4 || this.vel.y < -8 ? { kind: 'heavy', r: 1.4, power: 3 } : null;
    if (this.state === 'slide') return { kind: 'slide', r: 1.1, power: 1 };
    if (this.mode === 'board' && hs > 9 && this.grounded) return { kind: 'board', r: 1.0, power: 1 };
    if (this.state === 'grind') return { kind: 'grind', r: 1.0, power: 1 };
    if (this.pounding) return { kind: 'pound', r: 1.2, power: 2 };
    return null;
  }

  // ---------------------------------------------------------------- visuals
  // the goo rope: a stretched strand from Moxie (stuck to the anchor) down to Kip's hands
  updateRope(on) {
    if (!this.rope) {
      if (!on) return;
      const geo = new THREE.CylinderGeometry(0.05, 0.08, 1, 8, 1, true); geo.translate(0, 0.5, 0);
      this.rope = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x9be22d, roughness: 0.1, emissive: 0x1a3a05 }));
      this.rope.frustumCulled = false; this.g.scene.add(this.rope);
    }
    this.rope.visible = on;
    if (!on) return;
    const hand = new THREE.Vector3(0, HAND_Y, 0).add(this.kip.root.position);
    const d = new THREE.Vector3().subVectors(this.mox.pos, hand), len = d.length();
    this.rope.position.copy(hand);
    this.rope.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / (len || 1)));
    const thin = clamp(this.ropeL / Math.max(len, 0.1), 0.6, 1.2);
    this.rope.scale.set(thin, len, thin);
  }

  // hover deck: the pool of light on the ground under the board (only while near the ground) and a faint
  // sparkle trail at speed
  hoverFx(dt, up, hs) {
    const mox = this.mox, near = ['ground', 'manual', 'grind', 'lip', 'wallride'].includes(this.state) && this.mode === 'board';
    const want = mox.hoverT * (near ? 1 : 0);
    const m = mox.pool.material; m.opacity = damp(m.opacity, want * (0.45 + 0.1 * Math.sin(this.kip.time * 9)), 12, dt);
    mox.pool.visible = m.opacity > 0.01;
    if (mox.pool.visible) {
      const base = this.state === 'grind' ? mox.pos : this.pos; // over a rail: the glow wraps the rail top
      mox.pool.position.copy(base).addScaledVector(up, this.state === 'grind' ? -0.08 : 0.015);
      mox.pool.quaternion.setFromUnitVectors(_zAxis, up);
    }
    this.sparkT = (this.sparkT || 0) - dt;
    if (mox.hoverT > 0.5 && near && hs > 5 && this.sparkT <= 0) { this.sparkT = 0.07; this.g.fx.burst(mox.pos.clone().addScaledVector(up, -0.06), 0x8ff8ff, 1, 0.7); }
  }

  // off the board (a morph, Moxie carried): the planted legs fade out of their last pose rather than snap
  // stood about on foot, every so often Kip glances at someone nearby (a story character or a local) or,
  // with nobody about, now and then at the camera; held a second or two, eased in and out
  glance(dt, ok) {
    const k = this.kip, G = this.gl || (this.gl = { t: 4 + Math.random() * 4, hold: 0, y: 0, x: 0 });
    if (!ok) { G.hold = 0; G.t = Math.max(G.t, 2); }
    else if (G.hold > 0) {
      G.hold -= dt;
      const tp = G.tgt === 'cam' ? this.g.camera.position : G.tgt;
      if (tp) {
        const dx = tp.x - this.pos.x, dz = tp.z - this.pos.z, d = Math.hypot(dx, dz);
        let rel = Math.atan2(dx, dz) - this.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
        G.y = clamp(rel, -1.4, 1.4); G.x = clamp(-Math.atan2((tp.y + (G.tgt === 'cam' ? 0 : 1.2)) - (this.pos.y + 1.1), Math.max(d, 0.5)), -0.5, 0.5);
        if (Math.abs(rel) > 2.2) G.hold = 0; // went round behind him: let it go
      }
    } else if ((G.t -= dt) < 0) {
      G.t = 6 + Math.random() * 8; G.tgt = null;
      let best = 7;
      for (const n of [...(this.g.entities?.npcs || []), ...(this.g.locals?.list || [])]) {
        if (!n?.p) continue; const d = Math.hypot(n.p.x - this.pos.x, n.p.z - this.pos.z);
        if (d < best && Math.abs(n.p.y - this.pos.y) < 2.5) { best = d; G.tgt = n.p; }
      }
      if (!G.tgt && Math.random() < 0.45) G.tgt = 'cam';
      if (G.tgt) G.hold = 1.2 + Math.random() * 1.4;
    }
    k.ctx.lookW = damp(k.ctx.lookW || 0, ok && G.hold > 0 ? 1 : 0, 5, dt); k.ctx.lookY = G.y; k.ctx.lookX = G.x;
  }
  plantFeetOff(dt) {
    if (this.mox.pool.visible) { const m = this.mox.pool.material; m.opacity = damp(m.opacity, 0, 12, dt); this.mox.pool.visible = m.opacity > 0.01; }
    if (this.plantW > 0.002) { this.plantHold = Math.max(this.plantHold || 0, this.plantW); this.plantW = 0; }
    this.plantHold = damp(this.plantHold || 0, 0, 12, dt); this.kip.ctx.planted = false;
    if (this.plantHold > 0.002) this.kip.plantFeet(_bm, this.plantHold, true);
  }

  animate(dt) {
    const k = this.kip, mox = this.mox;
    const mode = this.mode, st = this.state;
    const c = this.cfg;
    let ride = c.ride;
    if (mode === 'rubber') ride = mox.radius * 2 * (0.75 + 0.25 * Math.min(1.3, mox.squash.x));
    if (mode === 'crystal') ride = mox.radius * 2 * 0.96;
    this.rideHeight = damp(this.rideHeight, ride, 12, dt);
    this.visOff.multiplyScalar(Math.exp(-16 * dt));
    k.root.position.copy(this.pos).add(this.visOff); k.root.position.y += this.rideHeight;
    // orientation: tilt with the ground on boards
    const onVert = mode === 'board' && st === 'air' && this.vertAir && this.vert, vq = onVert ? this.vertQuat() : null, up = onVert ? this._vU : (mode === 'board' && st !== 'air') ? this.normal : UP;
    const qUp = new THREE.Quaternion().setFromUnitVectors(UP, up);
    const qYaw = new THREE.Quaternion().setFromAxisAngle(UP, this.yaw);
    let target = vq || qUp.multiply(qYaw);
    if (st === 'swing') { // hang along the rope
      const rope = new THREE.Vector3(this.anchor.x - this.pos.x, this.anchor.y - this.pos.y - HAND_Y, this.anchor.z - this.pos.z).normalize();
      target = new THREE.Quaternion().setFromUnitVectors(UP, rope).multiply(qYaw);
    }
    // (just back on a ramp at speed, the body snaps to the deck's slope faster, so the feet don't dip through it)
    k.root.quaternion.slerp(target, 1 - Math.exp(-((this.landT ?? 9) < 0.12 && this.mode === 'board' ? 45 : onVert ? 40 : 18) * dt));
    // on the board Kip stands on the deck: lifted by the shoe's sole height (the ankle sits 12 cm above the
    // sole), and offset along the same up as the board so the two stay together on ramps and walls
    // shares a 1.5 m/s budget with the ride height easing in or out, so stepping on or off the board never jumps
    const liftTo = mode === 'board' && st !== 'bail' ? SOLE : 0, lf = this.soleLift || 0;
    const room = Math.max(0.3 * dt, 1.5 * dt - Math.abs(this.rideHeight - (this._rideWas ?? this.rideHeight)));
    this.soleLift = lf + clamp(liftTo - lf, -room, room); this._rideWas = this.rideHeight;
    if (mode === 'board') k.root.position.copy(this.pos).add(this.visOff).addScaledVector(up, this.rideHeight + this.soleLift);
    if (st === 'hang') k.root.position.addScaledVector(this.wallN, 0.25);
    if (st === 'cling') k.root.position.addScaledVector(this.wallN, 0.16);
    // invulnerability flicker
    k.root.visible = !(this.invuln > 0 && !this.locked && st !== 'bail' && Math.floor(this.invuln * 14) % 2 === 0);
    const hs = this.speedH;
    k.ctx.speed = damp(k.ctx.speed, hs, 12, dt); k.ctx.vy = damp(k.ctx.vy || 0, this.vel.y, 16, dt); // vy eased too (a double jump kicks it 0 to 9 in a frame and the arms snapped); smoothed speed: a wall-stop must not snap the stride
    this.runPhase += dt * (hs * 1.45 + 0.01);
    k.ctx.phase = this.runPhase;
    this.popT = (this.popT ?? 9) + dt; this.landT = (this.landT ?? 9) + dt;
    // ollie: tail snaps down (nose up) in ~0.07 s, the front foot levels the board by ~0.3 s
    const pt = this.popT, pop = mode === 'board' && pt < 0.32 ? (pt < 0.07 ? pt / 0.07 : 1 - smooth((pt - 0.07) / 0.25)) : 0;
    // landing: knees soak up the impact, then spring back
    const lt = this.landT, absorb = mode === 'board' && lt < 0.35 ? Math.sin(Math.min(1, lt / 0.35) * Math.PI) * (this.landK || 0.5) : 0;
    k.ctx.pop = pop; k.ctx.absorb = absorb;
    k.ctx.crouch = damp(k.ctx.crouch, this.input.held.jump && this.grounded ? 1 : onVert ? 0.35 + 0.65 * Math.sin(Math.PI * clamp(this.vert.u, 0, 1)) : st === 'air' ? (pt < 0.5 ? 0.15 : 0.55) : 0.25 + clamp(hs / 20, 0, 0.3), 14, dt);
    k.ctx.lean = damp(k.ctx.lean || 0, mode === 'board' && st === 'ground' ? clamp(-this.turnRate * 0.12, -1, 1) : 0, 8, dt); if (this.vertAir) this.turnRate = 0;
    k.ctx.air = damp(k.ctx.air || 0, mode === 'board' && st === 'air' && !this.flip && !this.grabbing && pt > 0.25 ? 1 : 0, 8, dt); // the air posture, after the pop
    k.ctx.vert = damp(k.ctx.vert || 0, onVert && !this.flip && !this.grabbing && !this.special ? 1 : 0, 12, dt); if (onVert) { k.ctx.vertU = this.vert.u; k.ctx.vertD = this.vert.dir; }
    this.glance(dt, mode === 'foot' && st === 'ground' && hs < 0.6 && !this.g.talking && !this.locked);
    k.ctx.push = damp(k.ctx.push, mode === 'board' && st === 'ground' ? this.pushing || 0 : 0, st === 'ground' ? 9 : 20, dt); k.ctx.pushU = this.pushU || 0; k.ctx.pushLen = this.pushLen || 0.6; k.ctx.groundY = -this.rideHeight - (this.soleLift || 0); k.ctx.lift = this.soleLift || 0; // push fades fast on a pop: gone before any flip
    k.ctx.balance = this.balance; k.ctx.nose = this.manualNose; k.ctx.lipKind = this.lip?.kind; k.ctx.lipT = this.lipT || 0;
    k.ctx.throwT = 1 - clamp(this.throwT / 0.4, 0, 1);
    k.ctx.squash = clamp(1 - mox.squash.x, 0, 1);
    this.rollPhase += dt * hs * 2.2; k.ctx.rollPhase = this.rollPhase;
    let clip = 'idle';
    if (st === 'bail') clip = 'bail';
    else if (st === 'hang' || st === 'ceil' || st === 'swing') clip = 'hang';
    else if (st === 'cling' || st === 'pipe') clip = 'cling';
    else if (ON_FOOT(mode)) {
      if (this.carrying) clip = 'carry';
      else if (this.throwT > 0) clip = 'throw';
      else if (st === 'slide') clip = 'slide';
      else if (this.spinT > 0) clip = 'spin';
      else if (this.pounding) clip = 'pound';
      else if (st === 'air') clip = this.vel.y > 0 ? 'jump' : 'fall';
      else if (hs > 0.6) clip = 'run';
      else if (this.g.celebrateT > 0) clip = 'celebrate';
      else if (this.g.talking) clip = 'talk';
    } else if (mode === 'board') {
      clip = this.special ? 'special' : st === 'lip' ? 'lip' : st === 'grind' || st === 'perch' ? 'grind' : st === 'manual' ? 'manual' : st === 'wallride' ? 'wallride' : 'skate';
      if (clip === 'skate' && this.g.talking && st === 'ground' && this.normal.y > 0.97 && hs < 1.5) clip = 'boardTalk'; // stood on the board, chatting
      if (this.special) { k.ctx.spT = this.special.t; k.ctx.spKind = this.special.kind; }
    } else if (mode === 'rubber') clip = 'rubber';
    else if (mode === 'crystal') { clip = 'crystal'; k.ctx.glide = this.gliding ? 1 : 0; k.ctx.focus = this.focusing ? 1 : 0; }
    else clip = 'heavy';
    { const d = this.g.dlg, ln = d?.lines[d.i]; k.ctx.speak = ln && ln[0] === 'Kip' && (this.g.voice?.speaking || (performance.now() - (d.t0 || 0)) / 1000 < Math.max(0.8, (ln[1] || '').length * 0.045)) ? 1 : 0; }
    k.ctx.speakW = damp(k.ctx.speakW || 0, k.ctx.speak, 7, dt); // eased: the talking hand settles instead of snapping when the line ends
    // idle fidgets: stood still a few seconds (on foot or stopped on the board), Kip does something every
    // so often: looks around, stretches, checks on Moxie, scratches an ear, fixes his headband; a yawn if
    // left a long while. Each eases in and out (ctx.fidW), so none of them snaps (js/character.js FIDGETS)
    {
      const still = st === 'ground' && hs < 0.3 && !this.g.talking && !this.locked && !this.carrying && (mode === 'foot' || mode === 'board');
      this.idleT = still ? (this.idleT || 0) + dt : 0;
      const F = this.fid || (this.fid = { kind: null, u: 0, dur: 2.4, wait: 3.5, n: 0 });
      if (!still) { F.kind = null; F.wait = Math.max(F.wait, 3.5); }
      else if (F.kind) { F.u += dt / F.dur; if (F.u >= 1) { F.kind = null; F.wait = 3 + (F.n * 1.7) % 3; } }
      else if ((F.wait -= dt) <= 0) {
        const pool = mode === 'board' ? ['look', 'band', 'stretch', 'look'] : ['look', 'stretch', 'moxie', 'ear', 'look', 'band'];
        F.kind = this.idleT > 25 && F.n % 3 === 2 && mode === 'foot' ? 'yawn' : pool[F.n % pool.length]; F.n++; F.u = 0;
        F.dur = { look: 2.6, stretch: 2.4, moxie: 2.2, ear: 1.8, band: 1.6, yawn: 2.6 }[F.kind];
      }
      const u = F.kind ? F.u : 0, env = F.kind ? smooth(clamp(u / 0.25, 0, 1)) * smooth(clamp((1 - u) / 0.25, 0, 1)) : 0;
      if (F.kind) { k.ctx.fid = F.kind; k.ctx.fidU = u; } k.ctx.fidW = damp(k.ctx.fidW || 0, env, 12, dt); // (the last kind stays while an interrupted one fades out)
    }
    if (this.petClip && mode === 'foot') clip = this.petClip; // stroking a dog (js/pets.js)
    if (this.cineClip && ON_FOOT(mode) && st !== 'bail') clip = this.cineClip; // a cutscene pose (js/cine.js)
    if (this.hoopClip) clip = this.hoopClip; // hooping at the park court (js/hoops.js)
    k.play(clip, clip === 'bail' ? 0.09 : this._lastClip === 'bail' ? 0.22 : this.cineClip ? 0.25 : 0.12); this._lastClip = clip;
    k.ctx.side = st === 'wallride' ? 1 : 0;
    // standing or running on the ground on foot: the toes bend flat when the heel comes up (Kip.toeIK)
    k.ctx.footGround = damp(k.ctx.footGround || 0, mode === 'foot' && this.grounded ? 1 : 0, 14, dt);
    // body rotations: flips, spins, leans
    let flipX = 0, spinY = 0, rollZ = 0;
    if (ON_FOOT(mode) && this.flipAnim > 0) { this.flipAnim = Math.max(0, this.flipAnim - dt * 2.4); flipX = (1 - this.flipAnim) * Math.PI * 2; if (this.flipAnim === 0) flipX = 0; }
    if (this.spinT > 0) spinY = (1 - this.spinT / 0.45) * Math.PI * 4;
    if (mode === 'board' && st === 'ground') rollZ = this.pslide ? -0.32 * this.pslide.side : clamp(-this.turnRate * 0.06, -0.35, 0.35);
    const sp = this.special, spE = sp ? smooth(Math.min(1, sp.t)) : 0;
    if (sp && sp.kind === 'comet') flipX = -spE * Math.PI * 2;
    if (sp && sp.kind === 'varial') spinY = spE * Math.PI * 2;
    if (this.revertT !== undefined && this.revertT < 0.3) { this.revertT += dt; spinY = -(1 - smooth(Math.min(1, this.revertT / 0.3))) * Math.PI; }
    k.flipX = flipX; k.spinY = spinY; k.rollZ = damp(k.rollZ, rollZ, 10, dt);
    // turn rate for lean
    const yawPrev = this._yawPrev ?? this.yaw;
    this.turnRate = damp(this.turnRate || 0, wrapAngle(this.yaw - yawPrev) / Math.max(dt, 1e-3) * Math.min(1, hs / 6), 8, dt);
    this._yawPrev = this.yaw;
    k.tuck = damp(k.tuck, this.flip ? 1 : 0, 16, dt);
    k.grab = damp(k.grab, this.grabbing ? 1 : 0, 16, dt); k.grabSide = this.grabSide || 0; if (this.grabbing) k.grabKind = this.grabbing;
    k.tweak = damp(k.tweak || 0, this.grabbing && this.tweaked ? 1 : 0, 9, dt);
    k.update(dt, this.vel);
    // Moxie placement while ridden / carried
    if (mox.state !== 'ridden') this.plantFeetOff(dt);
    if (mox.state === 'ridden') {
      mox.heading = this.yaw;
      if (mode === 'board') {
        mox.pos.copy(this.pos).add(this.visOff).addScaledVector(up, 0.11);
        // trick rotations on the deck
        let roll = 0, yawT = 0, pitch = 0;
        if (this.flip) {
          const t = this.flip.t, F = this.flip.F;
          roll = F.roll * t * Math.PI * 2; yawT = F.yaw * t * Math.PI; pitch = (F.pitch || 0) * t * Math.PI;
        }
        if (sp && sp.kind === 'comet') roll = spE * Math.PI * 6;          // triple kickflip under the backflip
        if (sp && sp.kind === 'varial') yawT = -spE * Math.PI * 6;        // board spins the other way to Kip
        const q = (vq ? vq.clone() : new THREE.Quaternion().setFromUnitVectors(UP, up).multiply(new THREE.Quaternion().setFromAxisAngle(UP, this.yaw))).multiply(new THREE.Quaternion().setFromAxisAngle(UP, yawT + (this.revertT < 0.3 ? spinY : 0)));
        const tilt = this.state === 'lip' ? this.lip.tilt + (this.lip.kind === 'rock' ? Math.sin(this.lipT * 5) * 0.12 : 0) : this.state === 'manual' ? (this.manualNose ? 0.25 : -0.25) : st === 'air' && !this.flip ? -0.55 * pop : 0;
        // the tilt snaps in (the pop) but eases back to level, the pivot height with it, so ending a manual or
        // landing on a rail doesn't drop the deck out from under the feet in one frame
        const bt = this.boardTilt || 0;
        this.boardTilt = this.flip || Math.abs(tilt) >= Math.abs(bt) ? tilt : damp(bt, tilt, 30, dt);
        q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch + this.boardTilt, 0, roll)));
        // pivot on the tail (or nose) so the deck end stays on the ground instead of sinking through it
        // (in the air the board rises with Kip, so it only half-pivots: the planted front leg isn't folded flat)
        if (Math.abs(this.boardTilt) > 1e-4) mox.pos.addScaledVector(up, Math.abs(Math.sin(this.boardTilt)) * (st === 'air' ? 0.3 : 0.5));
        if (this.state === 'grind') { // eased, so switching grinds with the trick button swivels the board instead of snapping it
          const gp = GRIND_POSE[this.grindType] || GRIND_POSE[0], gq = this._gPose || (this._gPose = [0, 0, 0]);
          for (let i = 0; i < 3; i++) gq[i] = damp(gq[i], gp[i], 18, dt);
          q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(gq[2], gq[0], gq[1], 'YXZ')));
        } else if (this._gPose) this._gPose[0] = this._gPose[1] = this._gPose[2] = 0;
        if (this.state === 'wallride') q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 1.1));
        if (sp && sp.kind === 'orbit') {
          // Moxie leaves Kip's feet, circles him twice at waist height and comes back under him
          const a = spE * Math.PI * 4 + this.yaw, rr = Math.sin(Math.min(1, sp.t) * Math.PI) * 1.05;
          mox.pos.x += Math.sin(a) * rr; mox.pos.z += Math.cos(a) * rr; mox.pos.y += rr * 0.75;
          q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spE * Math.PI * 4));
        }
        if (sp && Math.random() < 0.7) this.g.fx.sparks(mox.pos, new THREE.Vector3(0, 1, 0), 1);
        mox.spin.quaternion.slerp(q, this.flip || sp ? 1 : 1 - Math.exp(-((this.landT ?? 9) < 0.12 ? 45 : onVert ? 40 : 30) * dt)); // (just landed: as fast as his body tips, or his back foot lifts off it)
        mox.trickRot.set(pitch, 0, roll);
        // the board comes up to meet the hands in flips, grabs and specials; eased, so feet planted on it follow smoothly
        this.boardRaise = damp(this.boardRaise || 0, this.flip || this.grabbing || (sp && sp.kind !== 'orbit') ? 0.1 + k.tuck * 0.15 : 0, 25, dt);
        mox.pos.y += this.boardRaise; k.ctx.boardRaise = this.boardRaise;
        // hover deck: a slow bob (the planted feet ride it)
        if (mox.hoverT > 0.01) mox.pos.addScaledVector(up, Math.sin(this.kip.time * 5.5) * 0.012 * mox.hoverT);
        // plant Kip's soles on the deck where the board really is this frame (tilted in a manual, on a
        // ramp, on a rail, nose up in an ollie, lifted in a grab); flips, specials and bails let go of the board
        const plant = !this.flip && !sp && ['ground', 'manual', 'grind', 'lip', 'wallride', 'air'].includes(st) ? 1 : 0;
        // two weights: planting in (solved on the board) and letting go (the last planted pose, fading); a flip or
        // bail hands the planted weight over to the letting-go one, so neither ever jumps
        if (!plant && this.plantW > 0.002) { this.plantHold = Math.max(this.plantHold || 0, this.plantW); this.plantW = 0; }
        // in: catching the board after a flip is an eased 0.1 s ramp (it used to start at a quarter weight in one
        // frame and snap the knees ~40 deg); every other plant keeps the quick exponential, which holds the soles
        // to a moving deck better (banks, quarters); out is the plantHold hand-over above
        if (this.flip) this.catchU = 0; else if (this.catchU < 1) this.catchU = Math.min(1, this.catchU + dt * 10);
        const cu = this.catchU ?? 1, ce = cu * cu * (3 - 2 * cu);
        this.plantW = Math.min(damp(this.plantW || 0, plant, 16, dt), plant ? Math.max(ce, cu >= 1 ? 1 : 0) : 0);
        this.plantHold = damp(this.plantHold || 0, 0, 12, dt);
        k.ctx.planted = this.plantW > 0.5; // next frame's pushIK stands aside (plantFeet pushes)
        _bm.compose(mox.pos, mox.spin.quaternion, mox.spin.scale);
        if (this.plantW > 0.002) k.plantFeet(_bm, this.plantW, false, this.plantHold < 0.002);
        if (this.plantHold > 0.002) k.plantFeet(_bm, this.plantHold, true);
        mox.setMood(st === 'grind' ? 'effort' : mox.mood, 0.1);
        mox.hype = this.lit ? 1 : 0;
        mox.wheelRate = this.grounded || st === 'grind' ? hs / 0.045 : (mox.wheelRate || 0) * Math.exp(-1.5 * dt);
        this.hoverFx(dt, up, hs);
      } else {
        this.plantFeetOff(dt);
        const r = mox.radius;
        mox.pos.copy(this.pos); mox.pos.y += r * (mode === 'rubber' ? Math.min(1.3, mox.squash.x) : 1);
        if (mode === 'crystal') mox.heading = this.yaw; // the gem bends light the way Kip faces
        if (hs > 0.05) {
          const axis = new THREE.Vector3(this.vel.z, 0, -this.vel.x).normalize();
          mox.rollQ.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, hs * dt / r));
        }
        mox.spin.quaternion.copy(mox.rollQ);
      }
      mox.vel.copy(this.vel);
    } else if (mox.state === 'stuck') {
      // Sticky: on Kip's back; squashed between his hands and the wall or ceiling; or stuck to the anchor
      if (st === 'swing') mox.pos.copy(this.anchor).add(new THREE.Vector3(0, -0.12, 0));
      else if (st === 'cling') mox.pos.copy(this.pos).addScaledVector(this.wallN, 0.02).add(new THREE.Vector3(0, HAND_Y - 0.1, 0));
      else if (st === 'ceil') mox.pos.copy(this.pos).add(new THREE.Vector3(0, HAND_Y + 0.36, 0));
      else {
        const hp = new THREE.Vector3(0, 1.0, -0.36).applyQuaternion(k.root.quaternion).add(k.root.position);
        mox.pos.lerp(hp, 1 - Math.exp(-25 * dt));
      }
      mox.heading = this.yaw; mox.vel.copy(this.vel);
      if (st === 'cling' || st === 'ceil') mox.setMood('effort', 0.1);
    } else if (mox.state === 'carried') {
      const hp = new THREE.Vector3(0, 1.75 + mox.radius, 0.1).applyQuaternion(k.root.quaternion).add(k.root.position);
      mox.pos.lerp(hp, 1 - Math.exp(-30 * dt)); mox.vel.set(0, 0, 0);
    }
    this.updateRope(st === 'swing');
    // loops
    const a = this.g.audio;
    const onBoardGround = mode === 'board' && (st === 'ground' || st === 'manual');
    const hover = this.mox.hoverT > 0.5;
    a.setLoop('roll', onBoardGround && !hover ? clamp(hs / 14, 0, 1) * 0.25 : 0, 400 + hs * 60);
    a.setLoop('hover', onBoardGround && hover ? 0.05 + clamp(hs / 14, 0, 1) * 0.07 : 0, 90 + hs * 9); // hover deck: a low hum that rises with speed
    a.setLoop('grind', st === 'grind' ? 0.18 + clamp(this.railSpeed / 20, 0, 0.2) : st === 'wallride' ? 0.12 : 0, 1800 + this.railSpeed * 80);
    a.setLoop('rollHeavy', mode === 'heavy' && st === 'ground' ? clamp(hs / 10, 0, 1) * 0.5 : 0);
    a.setLoop('wind', st === 'air' ? clamp((Math.abs(this.vel.y) + hs) / 40, 0, 0.2) : 0);
  }
}
