// Player controller: responsive arcade movement with anticipation, coyote time, swimming, gliding,
// carrying, vehicle seats, interaction prompts and per-player camera.
import { WORLD } from '../world/layout.js';
import * as THREE from 'three';
import { createCharacter, holdProp } from '../gen/character.js';
import { createProp } from '../gen/props.js';
import { Animator } from '../anim/animator.js';
import { CameraRig } from './camera.js';
import { clamp, damp, dampAngle, wrapAngle, lerp } from '../core/util.js';
import { EQUIPMENT } from '../data/items.js';

const GRAV = 22, JUMP_V = 6.4;
// how each task prop sits in the hand (Euler x, y, z in the grip socket); unlisted props use the default grip
const TASK_GRIP = { broom: [0.6, 0, 0], wateringCan: [0.8, 0, 0], palette: [0.4, 0, 0] };
const TASK_POSES = new Set(['sweep', 'pour', 'scrub', 'toss', 'paint', 'kite', 'tug', 'shape', 'pat', 'hammer']);
export class Player {
  constructor(game, slot, def, record, source) {
    this.game = game; this.slot = slot; this.def = def; this.rec = record; this.source = source;
    this.ch = createCharacter(Object.assign({}, def, record.look)); this.anim = new Animator(this.ch); this.lookKey = JSON.stringify(record.look || {});
    game.scene.add(this.ch.root);
    this.rig = new CameraRig();
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.yaw = record.yaw || 0;
    this.loc = 'world'; this.grounded = true; this.coyote = 0; this.windup = -1; this.airT = 0; this.maxFallY = 0;
    this.mode = 'foot'; // foot | swim | glide | vehicle | ko
    this.vehicle = null; this.carry = null; this.prompt = null; this.menuOpen = false; this.dialog = null;
    this.input = { mx: 0, my: 0, lx: 0, ly: 0, held: {}, pressed: {} };
    this.koT = 0; this.invuln = 0; this.checkpoint = null; this.speed = 0; this.toolCooldown = 0;
    this.equipProps = {};
  }
  /** Rebuild the character from def + rec.look (wardrobe). Keeps pose/position; drops cached held props. */
  restyle() {
    const old = this.ch, sc = this.game.scene;
    holdProp(old, null); sc.remove(old.root);
    this.ch = createCharacter(Object.assign({}, this.def, this.rec.look)); this.anim = new Animator(this.ch);
    this.ch.root.position.copy(old.root.position); this.ch.root.quaternion.copy(old.root.quaternion);
    if (old.root.parent && old.root.parent !== sc) old.root.parent.add(this.ch.root); else sc.add(this.ch.root);
    this.heldType = undefined; this.equipProps = {}; this.lookKey = JSON.stringify(this.rec.look || {});
  }
  get name() { return this.def.name.split(' ')[0]; }
  focusPoint() { return (this._focus || (this._focus = new THREE.Vector3())).set(this.pos.x, this.pos.y + (this.mode === 'vehicle' ? 1.6 : 1.45), this.pos.z); }
  equipped() { const list = this.rec.equipment.filter((e) => !EQUIPMENT[e].passive); return list[this.rec.equip % Math.max(1, list.length)] || null; }
  hasItem(id, n = 1) { return (this.rec.inv[id] || 0) >= n; }
  give(id, n = 1) { this.rec.inv[id] = (this.rec.inv[id] || 0) + n; if (this.rec.inv[id] <= 0) delete this.rec.inv[id]; }
  teleport(x, y, z, loc = 'world', yaw) {
    this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.loc = loc; if (yaw !== undefined) this.yaw = yaw;
    this.rig.first = true; this.rig.yaw = this.yaw + Math.PI; this.anim.snap = true; this.mode = 'foot';
  }
  /** Hold a task prop (broom, watering can, brush…) for a few seconds; refresh it every frame for as long as the task runs. */
  holdFor(type, secs = 1, left = null, walk = false) { this.taskProp = type; this.taskPropT = secs; this.taskPropL = left; this.taskWalk = walk; }
  showHeld() {
    // the off hand: a palette while painting, and so on
    const wantL = this.taskPropT > 0 && !this.carry ? this.taskPropL || null : null;
    if (this.heldL !== wantL) {
      if (this.heldLObj && this.heldLObj.parent) this.heldLObj.parent.remove(this.heldLObj);
      this.heldL = wantL; this.heldLObj = null;
      if (wantL) { const o = this.equipProps['L:' + wantL] || (this.equipProps['L:' + wantL] = createProp(wantL, {})); const r = TASK_GRIP[wantL] || [Math.PI / 2, 0, 0]; o.position.set(0, 0, 0); o.rotation.set(r[0], r[1], r[2]); this.ch.J.gripL.add(o); this.heldLObj = o; }
    }
    const want = this.carry ? (this.carry.prop || 'cargoBox') : this.taskProp ? this.taskProp : this.sportProp ? this.sportProp : this.mode === 'glide' ? 'glider' : this.fishing ? 'rod' : (this.anim.action === 'tool' || this.anim.action === 'pulse' || this.anim.action === 'lens' || this.anim.action === 'attack') ? (this.equipped() || 'wrench') : null;
    if (this.heldType === want) return;
    this.heldType = want;
    if (!want) { holdProp(this.ch, null); return; }
    const prop = this.equipProps[want] || (this.equipProps[want] = createProp(want, {}));
    if (this.carry) { holdProp(this.ch, null); this.ch.J.chest.add(prop); prop.position.set(0, 0.15, this.ch.dims.chestR + 0.32); prop.rotation.set(0, 0, 0); this.ch.held = prop; }
    else if (want === 'glider') { holdProp(this.ch, null); this.ch.J.chest.add(prop); prop.position.set(0, this.ch.dims.torsoL * 0.58 + 0.95, 0); prop.rotation.set(0, 0, 0); this.ch.held = prop; }
    else { holdProp(this.ch, prop, 'R'); if (want === 'rod') prop.rotation.x = 2.3; if (want === 'spool') prop.position.x = 0.13; const r = TASK_GRIP[want]; if (r) prop.rotation.set(r[0], r[1], r[2]); } // rod angled forward-up
  }

  update(dt) {
    const g = this.game, s = this.input, world = g.world;
    const controlRig = g.views.controlRig(this);
    this.toolCooldown -= dt; this.invuln -= dt;
    this.uiGrace = (this.uiGrace || 0) - dt;
    const frozen = this.menuOpen || !!this.dialog || !!this.photo || this.uiBox || g.cutscene || this.uiGrace > 0;
    const mx = frozen ? 0 : s.mx, my = frozen ? 0 : s.my;
    const pressed = frozen ? {} : s.pressed, held = frozen ? {} : s.held;

    if (this.mode === 'vehicle') return this.updateSeated(dt, s, frozen);
    if (this.mode === 'ko') {
      this.koT -= dt; this.vel.set(0, 0, 0);
      this.anim.update(dt, { state: 'ko' });
      this.ch.face.expression = 'sleepy';
      if (this.koT <= 0) { const hp = this.helped; this.helped = null; this.mode = 'foot'; this.rec.health = this.rec.maxHealth; this.ch.face.expression = 'neutral'; if (hp) { this.anim.play('stretch', 1.2); g.toast(this, `🤝 ${!hp.def ? hp.name : hp.def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0]} helps you back to your feet.`); } else { if (this.checkpoint) this.teleport(...this.checkpoint); g.toast(this, 'Back on your feet.'); } }
      this.place(); return;
    }
    // ---- desired horizontal velocity, camera relative
    // when the camera you steer by changes (two views merging into one shared view as you meet up, or parting again),
    // the way you're holding the stick keeps meaning the same direction until you let go, so nobody veers off mid-stride
    let f = controlRig.forward();
    if (this._rig !== controlRig) { if (this._rig && this._fw && Math.hypot(mx, my) > 0.2) this._hold = this._fw; this._rig = controlRig; }
    if (this._hold) { if (Math.hypot(mx, my) < 0.2) this._hold = null; else f = this._hold; }
    this._fw = this._hold || { x: f.x, z: f.z };
    const rx = -f.z, rz = f.x;
    let wx = rx * mx + f.x * my, wz = rz * mx + f.z * my;
    const mag = Math.min(1, Math.hypot(wx, wz));
    const indoor = this.loc !== 'world';
    let top = mag < 0.55 ? lerp(0, 2.0, mag / 0.55) : lerp(2.0, 4.7, (mag - 0.55) / 0.45);
    let run = held.run;
    if (this.game.state.settings.runMode === 'toggle') { if (pressed.run) this.runLatch = !this.runLatch; if (mag < 0.2) this.runLatch = false; run = this.runLatch; }
    else if (this.game.state.settings.runMode === 'auto') run = !held.run;
    if (run && mag > 0.3 && !this.carry) top = 7.2 * (g.skills && g.skills.has(this, 'swift') ? 1.08 : 1);
    if (this.game.kitchen && this.game.kitchen.has(this, 'sealegs')) top *= 1.2;
    if (this.game.together) top *= this.game.together.pace(this);
    if (this.game.moving) top *= this.game.moving.pace(this);
    if (this.carry) top = Math.min(top, 3.4);
    if (indoor) top = Math.min(top, 4.0);
    if (this.mode === 'swim') top = Math.min(top, 2.6) * (run ? 1.3 : 1);
    if (this.mode === 'glide') top = g.state.flags.windsong ? 10.5 : 8.5;
    const dir = mag > 0.01 ? [wx / mag, wz / mag] : [0, 0];
    const accel = this.grounded || this.mode === 'swim' ? 16 : this.mode === 'glide' ? 3 : 5;
    let tx = dir[0] * top * (mag > 0.01 ? 1 : 0), tz = dir[1] * top * (mag > 0.01 ? 1 : 0);
    if (this.mode === 'glide' && mag < 0.01) { tx = Math.sin(this.yaw) * 7; tz = Math.cos(this.yaw) * 7; }
    if (this.windup > 0) { tx *= 0.3; tz *= 0.3; }
    if (this.game.moving) { const t = this.game.moving.tug(this, tx, tz); if (t) { tx += t[0]; tz += t[1]; } } // carrying a sofa with your partner: they pull you along
    this.vel.x = damp(this.vel.x, tx, accel, dt); this.vel.z = damp(this.vel.z, tz, accel, dt);
    const hs = Math.hypot(this.vel.x, this.vel.z);
    const prevYaw = this.yaw;
    if (hs > 0.3 && this.mode !== 'glide') this.yaw = dampAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), this.grounded ? 12 : 5, dt);
    else if (this.mode === 'glide' && mag > 0.01) this.yaw = dampAngle(this.yaw, Math.atan2(tx, tz), 2.5, dt);
    const turn = wrapAngle(this.yaw - prevYaw) / Math.max(dt, 1e-4);

    // ---- climbing: steep terrain switches to a slow, deliberate climb (jump to leap off)
    if (this.loc === 'world' && !this.carry && (this.mode === 'foot' || this.mode === 'climb')) {
      const n = world.terrain.normal(this.pos.x, this.pos.z, this._n || (this._n = new THREE.Vector3()));
      if (this.mode === 'foot' && this.grounded && n.y < 0.6 && mag > 0.3 && (dir[0] * -n.x + dir[1] * -n.z) > 0.15 && this.pos.y > 0.5) { this.mode = 'climb'; g.audio.sfx('land', this.pos); }
      if (this.mode === 'climb') return this.updateClimb(dt, n, dir, mag, pressed);
    }
    this.coyote -= dt;
    if (this.grounded) this.coyote = 0.12;
    if (pressed.jump && this.mode === 'foot' && this.coyote > 0 && !this.carry && this.windup < 0) { this.windup = 0.07; }
    if (this.windup > 0) { this.windup -= dt; if (this.windup <= 0) { this.vel.y = JUMP_V; this.grounded = false; this.coyote = 0; this.windup = -1; g.audio.sfx('jump', this.pos); } }
    const hasGlider = this.rec.equipment.includes('glider');
    if (this.mode === 'foot' && !this.grounded && hasGlider && pressed.jump && this.vel.y < 1.5 && this.airT > 0.2) { this.mode = 'glide'; g.audio.sfx('whoosh', this.pos); }
    if (this.mode === 'glide') { if (!held.jump || this.grounded) this.mode = 'foot'; else this.vel.y = Math.max(this.vel.y - GRAV * 0.15 * dt, (g.state.flags.windsong ? -1.15 : -1.7) * (g.skills && g.skills.has(this, 'floaty') ? 0.75 : 1)); }
    if (!this.grounded && g.chapter2) g.chapter2.lift(this, dt);
    if (this.mode !== 'swim' && this.mode !== 'glide') this.vel.y -= GRAV * dt;
    // ---- integrate & collide
    const p = this.pos;
    p.x += this.vel.x * dt; p.z += this.vel.z * dt; p.y += this.vel.y * dt;
    if (this.loc === 'world') { p.x = clamp(p.x, -246, 246); p.z = clamp(p.z, -246, 246); }
    world.col.resolve(p, 0.36, p.y, 1.7, this.loc);
    if (g.colliderHook) g.colliderHook(this);
    // two of you never stand inside each other: walk into your partner and you each give way a little (a hug, a bench
    // or a game of tennis puts you close on purpose and is left alone)
    const q = g.partnerOf(this);
    if (q && q.loc === this.loc && this.mode === 'foot' && q.mode === 'foot' && !this.emote && !q.emote && !this.court && !q.court && this.anim.action !== 'hug' && q.anim.action !== 'hug') {
      const dx = p.x - q.pos.x, dz = p.z - q.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.6 && Math.abs(p.y - q.pos.y) < 1.2) {
        if (d < 0.01) p.x += this.slot ? 0.3 : -0.3; else { const k = (0.6 - d) * 0.5 / d; p.x += dx * k; p.z += dz * k; }
        world.col.resolve(p, 0.36, p.y, 1.7, this.loc);
      }
    }
    const ground = g.groundAt(p.x, p.z, p.y, this.loc);
    const waterDepth = this.loc === 'world' ? WORLD.seaLevel - world.height(p.x, p.z) : 0;
    const wasGrounded = this.grounded;
    if (this.loc === 'world' && waterDepth > 1.15 && p.y < WORLD.seaLevel - 0.85) {
      if (this.mode !== 'swim') { this.mode = 'swim'; g.audio.sfx('splash', p); if (this.carry) this.dropCarry(); }
      p.y = damp(p.y, WORLD.seaLevel - 0.95, 6, dt); this.vel.y = 0; this.grounded = false;
    } else {
      if (this.mode === 'swim') this.mode = 'foot';
      if (p.y <= ground + 0.001 && this.vel.y <= 0.01) {
        if (!wasGrounded) { const impact = clamp((this.maxFallY - ground) / 3, 0, 1); this.anim.land(impact * 0.9 + 0.2); if (impact > 0.15) { g.audio.sfx('land', p); if (impact > 0.45) g.input.rumble(this.source, 0.25 + impact * 0.4, 90 + impact * 80); } if (this.mode === 'glide') this.mode = 'foot'; }
        p.y = ground; this.vel.y = 0; this.grounded = true; this.airT = 0; this.maxFallY = p.y;
      } else if (this.grounded && p.y - ground < 0.45 && this.vel.y <= 0) { p.y = ground; this.vel.y = 0; } // stick to slopes/steps
      else { this.grounded = false; this.airT += dt; this.maxFallY = Math.max(this.maxFallY, p.y); }
    }
    if (p.y < g.killY(this.loc)) { g.toast(this, 'Whoops – back to safety.'); if (this.checkpoint) this.teleport(...this.checkpoint); else g.respawn(this); }
    this.speed = hs;
    this.idleT = hs < 0.2 && this.grounded ? (this.idleT || 0) + dt : 0;
    if (this.taskPropT > 0 && hs > 0.8 && !this.taskWalk) { this.taskPropT = 0.001; if (TASK_POSES.has(this.anim.action)) this.anim.stopAction(); } // walking off puts the tool away
    if (this.taskPropT > 0) { this.taskPropT -= dt; if (this.taskPropT <= 0) { this.taskProp = null; this.taskPropL = null; } }

    // ---- interaction & tools
    if (this.build && g.builder) { this.prompt = null; if (!frozen) g.builder.control(this, pressed); }
    else this.updateActions(pressed, frozen, p);
    if (this.exprT !== undefined) { this.exprT -= dt; if (this.exprT <= 0) { this.ch.face.expression = 'neutral'; this.exprT = undefined; } }
    if (this.carry && !this.anim.action) this.anim.play('carry', Infinity);
    this.showHeld();
    this.finishFoot(dt, hs, turn, frozen);
  }
  updateActions(pressed, frozen, p) {
    const g = this.game;
    // the nearest prompt is looked up every third frame (staggered per player), and always on a press: on phones the
    // full scan of every interactable each frame for each player added up
    this._pf = ((this._pf === undefined ? this.slot : this._pf) + 1) % 3;
    if (frozen) this.prompt = null; else if (pressed.act || this._pf === 0) this.prompt = g.interactions.nearest(this);
    if (pressed.act) {
      if (this.carry && (!this.prompt || !this.prompt.it.acceptsCarry)) this.dropCarry();
      else if (this.prompt) { if (!this.prompt.it.noAnim) this.anim.play('interact', 0.5); this.prompt.it.act(this); g.audio.sfx('click', p); }
    }
    if (pressed.tool && this.toolCooldown <= 0 && !this.carry) g.tools.use(this);
    if (pressed.lb) this.cycleEquip(-1);
    if (pressed.rb) this.cycleEquip(1);
    if (pressed.left) this.anim.play('wave', 1.6), this.ch.face.expression = 'happy', this.exprT = 1.6;
    if (pressed.right) this.anim.play('celebrate', 1.8), this.ch.face.expression = 'laugh', this.exprT = 1.8, g.audio.sfx('cheer', p);
    if (pressed.up) g.wildlife && g.wildlife.whistle(this);
    if (pressed.down && g.emotes) g.emotes.open(this);
  }
  finishFoot(dt, hs, turn, frozen) {
    const g = this.game, world = g.world, p = this.pos;

    // ---- animation context (foot IK samples)
    const ctx = { speed: this.mode === 'swim' ? hs : hs, grounded: this.grounded || this.mode === 'swim', vy: this.vel.y, turn, crouch: this.windup > 0 ? 1 : 0, carry: !!this.carry || !!(this.dTray && this.dTray.length) };
    ctx.state = this.mode === 'swim' ? 'swim' : this.mode === 'glide' ? 'glide' : 'loco';
    if (this.emote === 'balloon') { ctx.state = 'loco'; ctx.grounded = true; ctx.speed = 0; ctx.vy = 0; }
    if (this.emote === 'sit' || this.emote === 'slide') { ctx.state = 'groundsit'; ctx.seatY = 0.14; ctx.speed = 0; ctx.straight = this.emote === 'slide'; }
    if (this.emote === 'kneel') { ctx.state = 'groundsit'; ctx.seatY = 0.14; ctx.speed = 0; }
    if (this.emote === 'bench' || this.emote === 'swing' || this.emote === 'spin' || this.emote === 'stool') { ctx.state = this.emote === 'swing' ? 'swing' : 'bench'; ctx.seatY = this.emote === 'stool' ? 0.46 : this.benchAt && this.benchAt.b.seatY || 0.46; ctx.speed = 0; if (this.emote === 'spin') ctx.knee = 0.62; if (this.benchAt && this.benchAt.b.recline) { ctx.recline = this.benchAt.b.recline; ctx.knee = 0.85; } }
    if (this.grounded && this.loc === 'world' && hs < 3) {
      const c = Math.cos(this.yaw), sn = Math.sin(this.yaw), w = this.ch.dims.hipW / 2;
      ctx.groundL = clamp(g.groundAt(p.x + c * w, p.z - sn * w, p.y + 0.05, this.loc) - p.y, -0.3, 0.3);
      ctx.groundR = clamp(g.groundAt(p.x - c * w, p.z + sn * w, p.y + 0.05, this.loc) - p.y, -0.3, 0.3);
    }
    if (this.prompt && !frozen) { const q = typeof this.prompt.it.pos === 'function' ? this.prompt.it.pos() : this.prompt.it.pos; if (q) { const a = wrapAngle(Math.atan2(q.x - p.x, q.z - p.z) - this.yaw); if (Math.abs(a) < 1.3) ctx.lookAt = [a, 0]; } }
    // left standing for a while, each character falls into their own little habits
    if (ctx.state === 'loco' && this.grounded && hs < 0.2 && !this.carry && !this.dialog && !this.emote && !this.anim.action) {
      this.stillT = (this.stillT || 0) + dt;
      if (this.stillT > 8) { const q = this.def.quirks || ['stretch', 'scan', 'hips']; this.anim.play(q[Math.floor(Math.random() * q.length)], 2.2 + Math.random()); this.stillT = -4 - Math.random() * 6; }
    } else if (hs >= 0.2) this.stillT = 0;
    this.anim.update(dt, ctx);
    this.place();
    this.updateCamera(dt);
  }
  updateClimb(dt, n, dir, mag, pressed) {
    const g = this.game, p = this.pos, world = g.world;
    const L = Math.hypot(n.x, n.z) || 1, ux = -n.x / L, uz = -n.z / L;
    if (pressed.jump) { this.mode = 'foot'; this.vel.set(n.x * 5, 5.5, n.z * 5); this.grounded = false; this.yaw = Math.atan2(n.x, n.z); this.place(); this.updateCamera(dt); return; }
    const sp = 1.8 * mag * (g.skills && g.skills.has(this, 'surefoot') ? 1.4 : 1);
    p.x += dir[0] * sp * dt; p.z += dir[1] * sp * dt;
    world.col.resolve(p, 0.36, p.y, 1.7, 'world');
    p.y = world.height(p.x, p.z);
    this.yaw = dampAngle(this.yaw, Math.atan2(ux, uz), 10, dt);
    const n2 = world.terrain.normal(p.x, p.z, this._n);
    if (n2.y > 0.7 || p.y < 0.3) this.mode = 'foot';
    this.vel.set(0, 0, 0); this.speed = sp; this.grounded = true; this.prompt = null;
    this.anim.update(dt, { state: 'climb', speed: sp, grounded: true });
    this.place(); this.updateCamera(dt);
  }
  updateSeated(dt, s, frozen) {
    const v = this.vehicle.veh, seat = v.seats[this.vehicle.seat];
    const driver = this.vehicle.seat === 0 || seat.pose === 'drive' || (v.type === 'scooter' && this.vehicle.seat === 0);
    if (!frozen && s.pressed.act && this.racing && !(this.quitT > this.game.time)) { this.quitT = this.game.time + 2.5; this.game.toast(this, 'Press [act] again to drop out of the race.'); }
    else if (!frozen && s.pressed.act) { if (this.vehicle.veh.isMount) this.game.wildlife.dismount(this); else this.game.vehicles.exit(this); return; }
    if (!frozen && s.pressed.tool && !driver) this.game.tools.use(this);
    const RL = this.game.roadLife;
    if (!frozen && RL && !v.isMount) {
      if (s.pressed.tool && driver) RL.horn(this, v);
      if (s.pressed.left) RL.wave(this, v);
      if (s.pressed.up) RL.tune(this, v);
    }
    this.speed = Math.abs(v.speed);
    this.anim.update(dt, { state: seat.pose === 'drive' ? 'drive' : seat.pose === 'ride' ? 'ride' : 'passenger', steer: driver ? v.steer : 0, speed: this.speed, seatY: seat.seatY + (v.type === 'scooter' ? 0.07 : -0.03), knee: v.spec && v.spec.knee, grip: v.isMount ? null : driver && this.vehicle.seat === 0 ? v.spec.hands : v.spec.hold || null });
    // follow seat
    seat.node.updateWorldMatrix(true, false);
    const m = seat.node.matrixWorld;
    this.ch.root.position.setFromMatrixPosition(m);
    this.ch.root.quaternion.setFromRotationMatrix(m);
    this.pos.copy(this.ch.root.position); this.yaw = v.yaw;
    this.prompt = null; this.showHeld();
    this.updateCamera(dt);
  }
  place() {
    const r = this.ch.root; r.position.copy(this.pos); r.rotation.set(0, this.yaw, 0);
    if (this.mode === 'swim') r.position.y = this.pos.y - 0.25;
  }
  /** Camera limits for the current location (interiors and caves have ceilings). */
  camLimits() {
    const it = this.game.interiors && this.game.interiors.get(this.loc);
    if (it) return { dist: 6.4, ceiling: it.ceiling + 2.2, minPitch: 0.5, room: true };
    if (this.loc === 'dungeon') return { dist: 6.5, ceiling: 6.6, minPitch: 0.3 };
    if (this.loc === 'grotto') return { dist: 6, ceiling: 5, minPitch: 0.3 };
    return {};
  }
  updateCamera(dt) {
    const g = this.game;
    const shared = this.viewShared;
    const veh = this.mode === 'vehicle';
    const lim = this.camLimits();
    const ph = this.photo, focus = this.focusPoint(); if (ph) focus.add(ph.off);
    this.rig.update(dt, shared ? null : this.input, focus, g.world, this.loc,
      { behindYaw: this.yaw, still: !ph && !veh && this.speed < 0.2, moving: !ph && this.speed > 1.5 && (veh || this.speed > 5), vehicle: veh, dist: veh ? 9 : lim.dist, ceiling: lim.ceiling, minPitch: lim.minPitch, room: lim.room, invertY: g.state.settings.invertY, sens: g.state.settings.camSens ?? 1, steady: !!g.state.settings.reduceMotion });
  }
  cycleEquip(d) {
    const list = this.rec.equipment.filter((e) => !EQUIPMENT[e].passive);
    if (!list.length) return;
    this.rec.equip = (this.rec.equip + d + list.length) % list.length;
    this.game.toast(this, EQUIPMENT[this.equipped()].name, 'equip');
    this.game.audio.sfx('tick', this.pos);
  }
  pickUpCarry(item) { this.carry = item; this.anim.play('carry', Infinity); }
  dropCarry() {
    if (!this.carry) return;
    const c = this.carry; this.carry = null; this.anim.stopAction('carry');
    if (c.drop) c.drop(this); else this.game.contracts && this.game.contracts.dropCargo(this, c);
  }
  hurt(n = 1, from) {
    if (this.invuln > 0 || this.mode === 'ko' || this.mode === 'vehicle') return;
    if (this.game.kitchen && this.game.kitchen.has(this, 'steady')) { this.invuln = 0.8; this.game.audio.sfx('bonk', this.pos); return; }
    this.rec.health -= n; this.invuln = 1.2; this.game.audio.sfx('hurt', this.pos); this.game.input.rumble(this.source, 0.7, 200);
    this.ch.face.expression = 'surprised'; this.exprT = 0.6;
    if (from) { const dx = this.pos.x - from.x, dz = this.pos.z - from.z, d = Math.hypot(dx, dz) || 1; this.vel.x += dx / d * 6; this.vel.z += dz / d * 6; this.vel.y = 4; this.grounded = false; }
    if (this.rec.health <= 0) { this.mode = 'ko'; this.koT = 4; this.game.toast(this, 'Knocked out! Your partner can help you up – or rest a moment.'); if (this.carry) this.dropCarry(); }
  }
}
