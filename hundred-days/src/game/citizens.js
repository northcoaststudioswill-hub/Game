/**
 * Citizens of the district: bodies with mesh LOD, and agents that live a daily schedule.
 *
 * Body: a Character + Animator + held props. Crowd bodies start as a single merged
 * low-detail mesh and swap to the full hero build when the camera comes close.
 *
 * Citizen: walks the navigation graph, opens doors, sits on benches and stools,
 * works at stations, gathers in conversation circles, and stops to talk to the player.
 */
import * as THREE from 'three';
import { Character } from '../character/character.js';
import { Animator } from '../animation/animator.js';
import { CLIPS } from '../animation/clips.js';
import '../animation/clips-life.js';
import { dressWith } from './life/cut.js';
import { HeldRig } from './life/held.js';
import { makeRng } from '../core/rng.js';
import { SCHEDULES, activityAt, parseActivity } from './schedule.js';

const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const tmp = new THREE.Vector3();

export { dressWith };
export class Body {
  constructor(scene, dna, env, { lod = false } = {}) {
    this.scene = scene;
    this.dna = dna;
    this.env = env;
    this.far = lod ? this._make({ lod: 1 }) : null;
    this.near = lod ? null : this._make({});
    this.cur = this.far || this.near;
    this.cur.char.group.visible = true;
    this.pos = new THREE.Vector3();
    this.yaw = 0;
    this.visible = true;
    this.lodTimer = 0;
  }
  _make(opts) {
    const char = new Character(this.dna, opts);
    const anim = new Animator(char, { env: this.env });
    const props = new HeldRig(char);
    char.group.visible = false;
    this.scene.add(char.group);
    return { char, anim, props };
  }
  /** Build the hero version ahead of time (behind the loading screen), so swaps never hitch. */
  prepareNear() { if (this.far && !this.near) this.near = this._make({}); }
  get char() { return this.cur.char; }
  get anim() { return this.cur.anim; }
  get isNear() { return this.cur === this.near; }
  get H() { return this.cur.char.M.H; }
  /** Swap between the merged far mesh and the hero build, carrying the animation state. */
  setNear(on) {
    if (!this.far || on === this.isNear) return false;
    let built = false;
    if (on && !this.near) { this.near = this._make({}); built = true; }
    const from = this.cur, to = on ? this.near : this.far;
    const b = from.anim.base;
    to.anim.play(b.name, { fade: 0, from: b.t });
    to.anim.overlay = null; if (from.anim.overlay?.target > 0) { to.anim.setOverlay(from.anim.overlay.name, 0); to.anim.overlay.t = from.anim.overlay.t; to.anim.overlay.w = 1; }
    to.anim.look = from.anim.look;
    to.anim.env = from.anim.env;
    from.char.group.visible = false;
    to.char.group.visible = this.visible;
    this.cur = to;
    this.sync();
    to.anim.update(0);
    return built;
  }
  setVisible(v) { this.visible = v; this.cur.char.group.visible = v; }
  play(name, opts) { this.anim.play(name, opts); }
  /** cover: what the arms do when nothing else is asked of them (an umbrella in the rain; life/manner.js). */
  /** grip: how they hold what they are carrying (strands/); it stays, whoever they talk to, unless `sure`. */
  overlay(name, fade = 0.4, sure = false) { if (this.grip && !sure) name = this.grip; if (!name && this.cover) name = this.cover; if (this.lying) name = name === 'talk' ? 'murmur' : null; if ((this.anim.overlay?.name || null) !== name || (name && this.anim.overlay.target === 0)) this.anim.setOverlay(name, fade); }
  sync() { if (this.env.floor) this.pos.y = this.env.floor(this.pos.x, this.pos.z); const g = this.cur.char.group; g.position.copy(this.pos); g.rotation.y = this.yaw; }
  update(dt) {
    this.sync();
    this.anim.update(dt);
    this.cur.props.sync(this.hands ? { ...this.anim.props, ...this.hands } : this.anim.props); // hands: something of a strand's own
  }
  headPos(out = new THREE.Vector3()) { return this.char.bone('head').getWorldPosition(out); }
  dispose() {
    for (const x of [this.far, this.near]) if (x) { x.props.clear(); x.char.dispose(); this.scene.remove(x.char.group); }
  }
}

/* ------------------------------------------------------------------------ */

export class Citizen {
  constructor(game, dna, { home, schedule, offset, seed }) {
    this.game = game;
    this.world = game.world;
    this.dna = dna;
    this.base = { energy: dna.condition.energy };
    this.env = { ground: (x, z) => this.world.ground(x, z), floor: (x, z) => this.world.floor(x, z), seatY: 0.46, surfaceY: 0, targets: {} };
    this.body = new Body(game.scene, dna, this.env, { lod: true });
    this.home = home; // building with a door, or null (sleeps out)
    this.schedule = SCHEDULES[schedule] || SCHEDULES.worker;
    this.scheduleName = schedule;
    this.offset = offset;
    this.rng = makeRng(seed);
    this.state = 'idle';
    this.actKey = null;
    this.act = null;
    this.path = null;
    this.claim = null; // station or gathering slot
    this.gather = null;
    this.timer = 0;
    this.chatWith = null;
    this.trust = 0;
    this.talkedDay = 0;
    this.speed = 1.2;
    this.radius = 0.27;
    this.recharged = false;
    this.doing = null; // what they are at between the story's scenes (life/)
    this.pace = 1;
  }

  get pos() { return this.body.pos; }
  get name() { return this.dna.name; }
  get awake() { return this.state !== 'inside'; }

  /** Start of day or after loading: put the citizen where their schedule says, without walking there. */
  placeForHour(hour) {
    if (this.caught) return; // in the Stillness: still/people.js has put them where they are
    this._release();
    this.env.surfaceY = 0;
    const act = parseActivity(this.wantAt(hour));
    this.actKey = act.key; this.act = act;
    if (act.kind === 'home' && this.home) return this._goInside(true);
    const target = this._chooseTarget(act);
    if (target?.trip) { this.body.setVisible(true); return this.game.life.start(this, target.trip, true); }
    this.chosen = target?.chosen || null;
    if (!target) { this._wanderNow(); return; }
    this.body.setVisible(true);
    if (target.station) {
      const s = target.station;
      this.body.pos.copy(s.kind === 'seat' ? s.pos : s.pos); this.body.yaw = s.yaw;
      this._arriveStation(s, act, true);
    } else if (target.slot) {
      this.claim = target.slot; target.slot.occupant = this; this.gather = target.gather;
      this.body.pos.copy(target.slot.pos); this.body.yaw = target.slot.yaw;
      this._arriveSlot(true);
    } else {
      this.body.pos.copy(target.point); this.body.yaw = this.rng.next() * TAU;
      this.state = 'idle'; this.timer = this.rng.range(1, 6); this.body.play('idle', { fade: 0, from: this.rng.next() * 4 });
    }
  }

  /** Scheduled activity, unless a district event (the winding) overrides it. */
  wantAt(hour) { return this.game.events?.override(this, hour) || activityAt(this.schedule, hour, this.offset); }

  /* ---------------- running down and being helped ---------------- */

  /** already: they were down before (a loaded game), so nobody watches them fall. */
  runDown(already = false) {
    this._release(); this.env.surfaceY = 0;
    this.path = null;
    this.state = 'rundown';
    this.body.overlay(null);
    this.body.play('windDown', already ? { fade: 0, from: 5.6 } : { fade: 0.35 });
    if (!already) this.game.life?.fell(this);
  }
  revive() {
    if (this.state !== 'rundown') return;
    this.state = 'getup';
    this.body.play('rise', { fade: 0.15 });
  }

  /** Run to a point (races). speedK scales the nominal run speed. */
  runTo(dest, speedK, then) {
    this._release();
    this.path = this.world.path(this.pos.clone(), dest.clone());
    this.then = then;
    this.state = 'walk';
    this.body.play('run', { fade: 0.2 });
    this.speed = (this.body.anim.strideLength('run') / this.body.anim.clipDur(CLIPS.run)) * speedK;
  }
  /** Stand still facing a point, playing an upper-body overlay (quarrels). */
  standFacing(p, overlay) {
    this._release();
    this.path = null;
    this.state = 'hold';
    this.body.yaw = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
    this.body.play('idle', { fade: 0.3 });
    if (overlay) this.body.overlay(overlay, 0.4);
  }
  /** Hand the citizen back to their schedule. */
  release() { this.busy = false; this.body.overlay(null, 0.4); if (this.state === 'hold' || this.state === 'idle') { this.state = 'idle'; this.timer = 0; } this.actKey = null; }

  _release() {
    this.game.life?.drop(this);
    if (this.claim) { this.claim.occupant = null; this.claim = null; }
    this.gather = null;
    this.body.overlay(null);
  }

  /* ---------------- planning ---------------- */

  _chooseTarget(act) {
    const t = this._pickTarget(act), S = this.game.still, p = t && (t.station?.pos || t.slot?.pos || t.point); // nobody walks into the Stillness
    return p && S && act.kind !== 'ritual' && !(act.kind === 'spot' && this.game.day >= 100) && S.near(p) < 1.2 ? null : t; // (but they stand together on the last night)
  }
  _pickTarget(act) {
    const W = this.world, indoors = this.game.rooms?.target(this, act);
    if (indoors !== undefined) return indoors;
    const still = this.game.still;
    const freeStation = (group) => {
      const list = [...W.stations, ...(this.game.life?.places || [])].filter((s) => s.group === group && !s.occupant && !(still && still.near(s.pos) < 1.2));
      if (!list.length) return null;
      // prefer near, with some randomness so benches spread out
      list.sort((a, b) => a.pos.distanceTo(this.pos) * (0.6 + this.rng.next()) - b.pos.distanceTo(this.pos) * (0.6 + this.rng.next()));
      return list[0];
    };
    if (act.kind === 'recharge') { const s = freeStation('stool'); return s && { station: s }; }
    if (act.kind === 'seat') { const s = (act.group === 'draughts' && this.game.life?.wet ? null : freeStation(act.group)) || (act.group === 'draughts' ? freeStation('bench') : null); return s && { station: s }; }
    if (act.kind === 'stand') { const s = freeStation(act.group); return s && { station: s }; }
    if (act.kind === 'social') {
      const spots = W.gatherings.filter((g) => (act.group ? g.id === act.group : !['tavern', 'market'].includes(g.id) && !g.zone) && g.slots.some((s) => !s.occupant));
      if (!spots.length) return null;
      // join circles that already have people first
      spots.sort((a, b) => b.slots.filter((s) => s.occupant).length - a.slots.filter((s) => s.occupant).length + (this.rng.next() - 0.5) * 1.5 + this._draw(b) - this._draw(a));
      const g = spots[0], slot = g.slots.find((s) => !s.occupant);
      return { slot, gather: g };
    }
    if (act.kind === 'ritual') {
      const free = W.ritualSlots.filter((s) => !s.occupant).sort((a, b) => a.pos.distanceTo(this.pos) - b.pos.distanceTo(this.pos));
      return free.length ? { slot: free[0], gather: null } : null;
    }
    if (act.kind === 'spot') { const s = this.game.campaign.spot(act.clip ? `${act.group}:${act.clip}` : act.group); return s.occupant && s.occupant !== this ? { point: (s.approach || s.pos).clone() } : s.kind ? { station: s } : { slot: s, gather: null }; }
    const out = (act.kind === 'patrol' || act.kind === 'wander') && this.game.life?.outing(this, act); if (out) return out;
    return { point: this.game.rule?.folk.street.point(this) || W.randomPoint(this.rng, this) }; // (some keep to the walls, in some cities)
  }

  /** How much a circle of people draws this one: friends in it, or somebody they don't speak to. */
  _draw(g) { const m = this.game.life?.manner; if (!m) return 0; let k = 0; for (const s of g.slots) if (s.occupant?.dna) k += m.feud(this, s.occupant) ? -6 : m.tied(this, s.occupant) ? 1.2 : 0; return k; }

  /** Begin a new activity from wherever the citizen is now. */
  begin(act) {
    this.actKey = act.key; this.act = act;
    this._release();
    this.recharged ||= false;
    if (this.state === 'seated' || this.state === 'sitdown') { this.state = 'standup'; this.body.play('standUp', { fade: 0.25 }); return; }
    if (this.state === 'inside') { this._exitHome(); return; }
    if (this.state === 'bed') { this.env.surfaceY = 0; const b = this.bed; if (b) this.body.pos.copy(b.approach); this.body.play('idle', { fade: 0.5 }); }
    this._goTo(act);
  }

  _goTo(act) {
    if (act.kind === 'home') {
      if (!this.home) return this._wanderNow();
      this.game.life?.manner.homeward(this);
      return this._walk(this.home.door.stand, () => this._enterHome());
    }
    const t = this._chooseTarget(act);
    if (!t) return this._wanderNow();
    if (t.trip) return this.game.life.start(this, t.trip);
    this.chosen = t.chosen || null;
    if (t.station) { this.claim = t.station; t.station.occupant = this; return this._walk(t.station.approach, () => this._turnTo(t.station.yaw, () => this._arriveStation(t.station, act))); }
    if (t.slot) { this.claim = t.slot; t.slot.occupant = this; this.gather = t.gather; return this._walk(t.slot.pos, () => this._turnTo(t.slot.yaw, () => this._arriveSlot())); }
    this._walk(t.point, () => { this.state = 'idle'; this.timer = act.kind === 'patrol' ? this.rng.range(2, 5) : this.rng.range(3, 9); this.body.play('idle'); });
  }

  _wanderNow() {
    this._walk(this.world.randomPoint(this.rng, this), () => { this.state = 'idle'; this.timer = this.rng.range(3, 9); this.body.play('idle'); });
  }

  /** run: jog there instead, at this share of a run. */
  _walk(dest, then, run = 0) {
    this.path = this.world.path(this.pos.clone(), dest.clone());
    this.then = then;
    this.state = 'walk';
    const gait = run ? 'run' : 'walk';
    if (this.body.anim.base?.name !== gait) this.body.play(gait, { fade: 0.3, from: this.rng.next() });
    this.speed = (this.body.anim.strideLength(gait) / this.body.anim.clipDur(CLIPS[gait])) * (run || 1);
  }

  _turnTo(yaw, then) { this.state = 'turn'; this.turnYaw = yaw; this.then = then; if (this.body.anim.base?.name !== 'idle') this.body.play('idle', { fade: 0.3 }); }

  _arriveStation(s, act, instant = false) {
    this.claim = s; s.occupant = this;
    if (s.kind === 'bed') { // lying down, resting (rooms/mender.js)
      this.bed = s; this.env.surfaceY = s.seatY; this.body.pos.copy(s.pos); this.body.yaw = s.yaw;
      this.state = 'bed'; this.body.play('sleep', { fade: instant ? 0 : 0.6, from: this.rng.next() * 4 }); return;
    }
    if (s.kind === 'seat') {
      this.gather = act.kind === 'social' || act.kind === 'spot' ? s.gather || null : null;
      this.env.seatY = s.seatY;
      this.body.pos.copy(s.pos); this.body.yaw = s.yaw;
      const seatedClip = act.kind === 'recharge' ? 'recharge' : 'sit';
      this.seatedClip = seatedClip;
      if (instant) { this.state = 'seated'; this.body.play(seatedClip, { fade: 0, from: this.rng.next() * 4 }); if (act.clip === 'read') this.body.overlay('read', 0); this.game.life?.settle(this, s, act, true); return; }
      this.state = 'sitdown'; this.body.play('sitDown', { fade: 0.25 });
      return;
    }
    this.body.pos.copy(s.pos); this.body.yaw = s.yaw;
    this.state = 'station';
    this.body.play(act.clip && CLIPS[act.clip] && !CLIPS[act.clip].upper ? act.clip : 'idle', { fade: instant ? 0 : 0.35, from: this.rng.next() * 2 });
    if (act.clip && CLIPS[act.clip]?.upper) this.body.overlay(act.clip, instant ? 0 : 0.5);
    this.game.life?.settle(this, s, act, instant);
  }

  _arriveSlot(instant = false) {
    this.state = 'social';
    this.body.play('idle', { fade: instant ? 0 : 0.3, from: this.rng.next() * 4 });
  }

  /** The house has gone (still/people.js) while they had a hand on the door. */
  _noDoor() { this.env.targets = {}; this.body.setVisible(true); this.body.play('idle', { fade: 0.3 }); this.state = 'idle'; this.timer = 1; this.actKey = null; }
  _enterHome() {
    const d = this.home?.door; if (!d) return this._noDoor();
    this._turnTo(d.yaw, () => {
      this.body.pos.copy(d.stand);
      this.env.targets = { handle: d.handle };
      this.state = 'door-in'; this.timer = 0;
      this.body.play('openDoor', { fade: 0.25 });
    });
  }

  _goInside(instant) {
    this._release();
    this.state = 'inside';
    this.body.setVisible(false);
    if (this.home) this.body.pos.copy(this.home.door.inside);
    if (instant) this.recharged = false;
  }

  _exitHome() {
    const d = this.home?.door;
    this.body.setVisible(true);
    if (!d) { this._goTo(this.act); return; }
    this.body.pos.copy(d.inside); this.body.yaw = d.yaw + Math.PI;
    d.want = 1; d.hold = 2.6;
    this.state = 'door-out'; this.timer = 0.6;
    this.body.play('idle', { fade: 0 });
  }

  /* ---------------- talking to the player ---------------- */

  startChat(player) {
    if (this.halted) this.game.rule.folk.street.halt(this, false);
    this.chatWith = player;
    this.chatPrev = this.state;
    if (['walk', 'idle', 'turn', 'social', 'station', 'rest', 'escort'].includes(this.state) && this.claim?.kind !== 'seat') {
      if (this.state === 'walk') this._chatGait = this.body.anim.base?.name;
      if (this.body.anim.base?.name !== 'idle') this.body.play('idle', { fade: 0.3 });
      this.state = 'chat';
    }
  }
  endChat() {
    this.chatWith = null;
    this.body.overlay(null);
    if (this.state === 'chat') {
      if (this.doing && !this.busy && this.game.life.resume(this)) return;
      if (this.chatPrev === 'station' || this.chatPrev === 'social') { this.state = this.chatPrev; if (this.chatPrev === 'station') this._arriveStation(this.claim, this.act); else this._arriveSlot(); }
      // sent somewhere by a story, a race or a quarrel: carry on walking there
      else if (this.busy && this.chatPrev === 'walk' && this.path?.length) { this.state = 'walk'; this.body.play(this._chatGait || 'walk', { fade: 0.3 }); }
      else { this.state = 'hold'; this.actKey = null; } // re-plan (someone busy waits where they stand)
    }
  }

  /* ---------------- per frame ---------------- */

  update(dt, ctx) {
    if (this.caught || (this.halted && !this.stopped)) return; // (in the Stillness; or stopped where they sit, for a minute: rule/folk/street.js)
    this.body.lying = this.state === 'bed';
    // schedule
    if (this.stopped) { if (this.state !== 'inside') { this._release(); this.state = 'inside'; this.body.setVisible(false); } return; }
    const want = this.wantAt(ctx.hour);
    if (want !== this.actKey && !this.chatWith && !this.busy && !(this.doing?.R && (ctx.fast < 10 || this.doing.strand) && !this.game.events.override(this, ctx.hour)) && // (a small event is let finish; the story isn't kept waiting)
      this.state !== 'rundown' && this.state !== 'getup') {
      // hurrying time: citizens can't walk 30x faster, so they simply are where they should be
      if (ctx.fast >= 10) this.placeForHour(ctx.hour);
      else if (!['door-in', 'door-out', 'enter', 'exit', 'standup', 'sitdown'].includes(this.state) && !(this.state === 'station' && this.doing?.phase === 'stop' && this.doing.a.lamps)) this.begin(parseActivity(want));
    }
    if (this.state === 'inside') return;
    const B = this.body;
    switch (this.state) {
      case 'walk': this._stepWalk(dt, ctx); break;
      case 'turn': {
        const d = wrap(this.turnYaw - B.yaw);
        B.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 4.5);
        if (Math.abs(d) < 0.05) this.then?.();
        break;
      }
      case 'idle':
        this.timer -= dt;
        if (this.timer <= 0) { if (this.act?.kind === 'patrol' || this.act?.kind === 'wander' || !this.claim) this._goTo(this.act || { kind: 'wander' }); }
        break;
      case 'sitdown':
        if (B.anim.base.t >= B.anim.clipDur(B.anim.base.clip) - 0.02) {
          this.state = 'seated'; B.play(this.seatedClip, { fade: 0.35 });
          if (this.act?.clip === 'read') B.overlay('read', 0.6);
          if (this.claim) this.game.life?.settle(this, this.claim, this.act || {});
        }
        break;
      case 'standup':
        if (B.anim.base.t >= B.anim.clipDur(B.anim.base.clip) - 0.02) {
          const fwd = new THREE.Vector3(Math.sin(B.yaw), 0, Math.cos(B.yaw));
          B.pos.addScaledVector(fwd, 0.34);
          B.play('idle', { fade: 0.15 });
          this.state = 'idle';
          this._goTo(this.act);
        }
        break;
      case 'door-in': {
        const t = B.anim.base.t, d = this.home?.door; if (!d) { this._noDoor(); break; }
        if (t > 1.0) { d.want = 1; d.hold = 3; }
        if (t >= 2.3) { this.env.targets = {}; this.state = 'enter'; this.path = [d.inside.clone()]; this.then = () => this._goInside(); B.play('walk', { fade: 0.3 }); }
        break;
      }
      case 'enter': this._stepWalk(dt, ctx, true); break;
      case 'door-out':
        if (!this.home) { this._noDoor(); break; }
        this.timer -= dt;
        if (this.timer <= 0) { this.state = 'exit'; this.path = [this.home.door.outside.clone()]; this.then = () => this._goTo(this.act); B.play('walk', { fade: 0.3 }); this.speed = B.anim.strideLength('walk') / B.anim.clipDur(CLIPS.walk); }
        break;
      case 'exit': this._stepWalk(dt, ctx, true); break;
      case 'seated': if (this.gather && !this.chatWith) this._stepSocial(dt, ctx); break;
      case 'social': if (this.gather) this._stepSocial(dt, ctx); break;
      case 'rest': this.timer -= dt; if (this.timer <= 0) this.game.life.manner.rested(this); break;
      case 'escort': this.game.life.manner.escort(this, dt, ctx); break;
      case 'getup':
        if (B.anim.base.t >= B.anim.clipDur(B.anim.base.clip) - 0.02) { B.play('idle', { fade: 0.3 }); this.state = 'idle'; this.timer = 0; this.actKey = null; }
        break;
      case 'chat': {
        const p = this.chatWith.pos;
        const yaw = Math.atan2(p.x - B.pos.x, p.z - B.pos.z);
        const d = wrap(yaw - B.yaw);
        B.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 3);
        break;
      }
    }
    // friends wave when they catch sight of the courier (once an hour at most)
    if (this.trust >= 4 && !this.chatWith && (this.state === 'walk' || this.state === 'idle') && !B.anim.overlay) {
      const dp = ctx.player.pos.distanceTo(B.pos);
      if (dp < 7 && dp > 2 && (this._waved ?? -9) < ctx.absHour - 1) {
        const to = ctx.player.pos.clone().sub(B.pos).normalize();
        if (to.x * Math.sin(B.yaw) + to.z * Math.cos(B.yaw) > 0.3) { this._waved = ctx.absHour; B.overlay('wave', 0.3); this._waveT = 2.3; }
      }
    }
    if (this._waveT > 0) { this._waveT -= dt; if (this._waveT <= 0) B.overlay(null, 0.4); }
    this.game.life.manner.look(this, dt, ctx);
  }

  _stepWalk(dt, ctx, noAvoid = false) {
    const B = this.body;
    if (!this.path || !this.path.length) { this.state = 'idle'; const t = this.then; this.then = null; t?.(); return; }
    const p = this.path[0];
    tmp.subVectors(p, B.pos); tmp.y = 0;
    const dist = tmp.length();
    const last = this.path.length === 1;
    for (const q of [p, this.path[1]]) if (q?.door && Math.hypot(q.x - B.pos.x, q.z - B.pos.z) < 2.7) { q.door.want = 1; q.door.hold = Math.max(q.door.hold, 0.9); }
    if (dist < (last ? 0.08 : 0.45)) {
      this.path.shift();
      if (p.portal) { B.pos.copy(p.portal); B.yaw = p.yaw; p.open.want = 1; p.open.hold = 1.4; } // through the door
      if (!this.path.length) { if (last) B.pos.x = p.x, B.pos.z = p.z; const t = this.then; this.then = null; this.state = 'idle'; t?.(); }
      return;
    }
    const yaw = Math.atan2(tmp.x, tmp.z);
    const d = wrap(yaw - B.yaw);
    B.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 5);
    // slow down while turning sharply, and on the final approach
    let k = Math.max(0.15, Math.cos(Math.min(Math.abs(d), Math.PI / 2))) * (last ? Math.min(1, 0.3 + dist / 0.8) : 1);
    // someone the courier is just about to speak to has noticed, and lets her catch up
    if (!this.busy && this.game.prompt?.who === this) { this.heed = Math.min(1, (this.heed || 0) + dt * 4); } else if (this.heed) this.heed = Math.max(0, this.heed - dt * 1.5);
    if (this.heed) k *= 1 - 0.8 * this.heed;
    if (!this.busy) k *= this.pace; // people move a little slower as the reserve falls
    B.anim.base.speed = Math.max(0.5, k);
    const step = Math.min(dist, this.speed * k * dt);
    B.pos.addScaledVector(tmp.normalize(), step);
    if (!noAvoid) this._avoid(dt, ctx);
  }

  /** Keep a personal distance from the player and other citizens (sidestep rather than overlap). */
  _avoid(dt, ctx) {
    const B = this.body;
    for (const o of ctx.bodies) {
      if (o === this || !o.awake) continue;
      const dx = B.pos.x - o.pos.x, dz = B.pos.z - o.pos.z, d = Math.hypot(dx, dz);
      const R = 0.62;
      if (d < R && d > 1e-4) {
        const push = (R - d) * (o.state === 'walk' ? 0.5 : 1);
        // sidestep to the right of travel rather than straight back
        const sx = Math.cos(B.yaw), sz = -Math.sin(B.yaw);
        const side = sx * dx + sz * dz >= 0 ? 1 : -1;
        B.pos.x += (dx / d) * push * 0.6 + sx * side * push * 0.4;
        B.pos.z += (dz / d) * push * 0.6 + sz * side * push * 0.4;
      }
    }
  }

  _stepSocial(dt, ctx) {
    const g = this.gather;
    if (!g) return;
    if (g.hushed) { if (!this.fid) this.body.overlay(null, 0.4); return; } // somebody has walked up whom they don't talk in front of
    // a conversation circle passes the word around
    if (g._tick !== ctx.frame) {
      g._tick = ctx.frame;
      g.t = (g.t || 0) - dt;
      const members = g.slots.map((s) => s.occupant).filter((o) => o && (o.state === 'social' || o.state === 'seated') && !o.chatWith);
      if (g.t <= 0 || !members.includes(g.speaker)) { g.speaker = members.length > 1 ? members[Math.floor(Math.random() * members.length)] : null; g.t = 3 + Math.random() * 4; g.t0 = ctx.frame; }
    }
    const alone = g.slots.filter((s) => s.occupant).length < 2;
    if (this.fid) return; // a cap straightened, a watch looked at: that first
    const life = this.game.life.manner;
    if (g.speaker === this) { if (this._talks !== g.t0) { this._talks = g.t0; this._gest = life.gesture(null, this); } } 
    this.body.overlay(alone ? null : g.speaker === this ? this._gest || 'talk' : this.pos.x > 500 ? 'listen' : life.listens(this), 0.6);
  }
}
