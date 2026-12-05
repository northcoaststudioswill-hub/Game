// The Listening Hollow's people: who they are (persistent records), what they do through the day
// (schedules of activities at places in the Hollow), how they get there (steering with collision),
// and how they take the stranger who walks in (perception, wariness, familiarity, memory).
//
// Each individual is sculpted a few milliseconds per frame (buildHollowfolkSliced) and appears at
// wherever their day has them. The day is the Hollow's own rhythm (DAY seconds of wall-clock time,
// so it carries on while the game is closed). Records are kept in localStorage: what they have seen
// the stranger do, and what they make of it, outlasts the session.

import * as THREE from 'three';
import { buildHollowfolkSliced } from './build.js';
import { HollowAnimator } from './animator.js';
import { ORU, BRANN } from './roster.js';
import { HOLLOW, SEAT_H } from './hollow.js';
import { CylinderShape } from '../physics/colliders.js';
import { LORE_DEFAULTS, NAMES } from './lore.js';
import { NoteCords } from './cords.js';
import { initReactions, react } from './reactions.js';

export const DAY = 480;                              // seconds in one turn of the Hollow's rhythm
const STORE = 'unwritten.hollowfolk.v1';
const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Points activities face toward. */
const FACE = {
  bench: [HOLLOW.bench.x, HOLLOW.bench.z], garden: [HOLLOW.garden.x, HOLLOW.garden.z], spire: [HOLLOW.spire.x, HOLLOW.spire.z],
  gather: [HOLLOW.gather.x, HOLLOW.gather.z], valley: HOLLOW.signs[0], pile: HOLLOW.spots.pile, shelter: [HOLLOW.shelter.x, HOLLOW.shelter.z],
};

/**
 * Activities. gesture/emotion while doing it; face: what to turn toward; sit: settle onto a seat;
 * between: walk back and forth between two spots; wander: drift among spots, lingering at each.
 */
const ACTS = {
  work: { gesture: 'work', emotion: 'concentration', face: 'bench' },
  haul: { between: ['pile', 'benchFront'], emotion: 'concentration', carry: true, linger: [2.5, 4] },
  tend: { gesture: 'tend', emotion: 'affection', face: 'garden' },
  sing: { gesture: 'sing', emotion: 'affection', face: 'spire', voice: 'song' },
  gather: { sit: true, emotion: 'neutral', face: 'gather', talk: true },
  explore: { wander: ['lookout', 'gardenFar', 'sign0', 'sign2', 'ring'], emotion: 'curiosity', linger: [4, 9] },
  watch: { emotion: 'concentration', face: 'valley' },
  rest: { emotion: 'exhaustion', intensity: 0.5, face: 'gather' },
};

/**
 * Who they are. Everything here is the starting record; what changes (relationships, memories,
 * emotional state, where they were) is saved over it.
 */
const PEOPLE = [
  { def: ORU, occupation: 'memory singer: keeps what the Hollow remembers by singing it into the spire',
    personality: { traits: ['patient', 'deliberate', 'perceptive', 'grave'], curiosity: 0.6, caution: 0.4, warmth: 0.6 },
    schedule: [[0.00, 'sing', 'spireBase'], [0.16, 'tend', 'garden'], [0.30, 'gather', 1], [0.44, 'explore'], [0.60, 'rest', 'door'], [0.76, 'sing', 'spireBase'], [0.90, 'gather', 4]],
    relationships: { brann: { bond: 'old friend', trust: 0.9, warmth: 0.6 } } },
  { def: BRANN, occupation: 'chamber sculptor: shapes and mends the resonant bodies of things, and of the Hollowfolk',
    personality: { traits: ['protective', 'blunt', 'steady', 'suspicious of strangers'], curiosity: 0.3, caution: 0.9, warmth: 0.45 },
    schedule: [[0.00, 'work', 'benchFront'], [0.22, 'haul'], [0.30, 'gather', 3], [0.44, 'work', 'benchFront'], [0.68, 'watch', 'lookout'], [0.80, 'rest', 'shelter'], [0.90, 'gather', 2]],
    relationships: { oru: { bond: 'old friend', trust: 0.9, warmth: 0.55 } } },
];

function freshRecord(P) {
  const d = P.def;
  return {
    id: d.id, name: d.name,
    anatomy: { torso: d.torso, head: d.head, arm: d.arm, hand: d.hand, leg: d.leg, legLen: d.legLen },
    material: d.palette, resonance: d.voice, personality: { ...P.personality, temperament: d.temperament },
    occupation: P.occupation, schedule: P.schedule,
    relationships: { ...JSON.parse(JSON.stringify(P.relationships)), stranger: { bond: 'none', trust: 0, warmth: 0, familiarity: 0, met: false } },
    memories: [], emotion: { name: 'neutral', intensity: 1 }, last: null,
  };
}

/** What the stranger has learned of them (their language) and where things stand between them. */
function loadLore() {
  let s = null; try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* none */ }
  const L = Object.assign(JSON.parse(JSON.stringify(LORE_DEFAULTS)), s && s._lore);
  for (const k of ['names', 'told', 'sherds']) if (!L[k] || typeof L[k] !== 'object') L[k] = {};
  for (const k of ['customs', 'words', 'deeds']) if (!Array.isArray(L[k])) L[k] = [];
  return L;
}

function loadRecords() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* no storage, or a damaged save */ }
  return PEOPLE.map((P) => {
    const r = freshRecord(P), s = saved && saved[P.def.id];
    if (s) { for (const k of ['relationships', 'memories', 'emotion', 'last']) if (s[k]) r[k] = s[k]; }
    // keep only relationships with people who are here (an old save may name someone who is not)
    const here = new Set([...PEOPLE.map((q) => q.def.id), 'stranger']);
    for (const k of Object.keys(r.relationships)) if (!here.has(k)) delete r.relationships[k];
    if (!r.relationships.stranger) r.relationships.stranger = { bond: 'none', trust: 0, warmth: 0, familiarity: 0, met: false };
    return r;
  });
}

/** One of them: record + body + what they are doing. */
class Person {
  constructor(P, rec, village) {
    this.P = P; this.rec = rec; this.v = village; this.id = rec.id;
    this.build = null; this.rig = null; this.anim = null;
    this.pos = new V(); this.yaw = 0; this.vel = new V();
    this.task = null; this.entry = null;
    this.target = new V(); this.faceYaw = null; this.moving = false; this.stuck = 0; this.lingerT = 0; this.legT = 0;
    this.attn = 0; this.wary = 0; this.direct = null;          // direct: { at, face, emotion, intensity, gesture, gestureOpts, look, sit, speed }
    this.collider = new CylinderShape({ x: 0, z: 0, r: 0.2, y0: -1e9, y1: -1e9, walkable: false, blocksCamera: false, tag: 'hollowfolk' });
    initReactions(this);
  }

  get ready() { return !!this.anim; }
  get rel() { return this.rec.relationships.stranger; }

  remember(what, extra = {}) {
    const m = { what, at: Date.now(), ...extra };
    this.rec.memories.push(m);
    if (this.rec.memories.length > 40) this.rec.memories.splice(0, this.rec.memories.length - 40);
    this.v.dirty = true;
    return m;
  }
  knows(what) { return this.rec.memories.some((m) => m.what === what); }

  /** The schedule entry for a phase of the day. */
  entryAt(phase) {
    const S = this.rec.schedule; let e = S[S.length - 1];
    for (const s of S) if (phase >= s[0]) e = s;
    return e;
  }

  spotPos(name, out) {
    if (name === undefined) return null;
    if (typeof name === 'number') { const s = this.v.hollow.seats[name % this.v.hollow.seats.length]; return out.set(s[0], 0, s[1]); }
    if (name.startsWith('sign')) { const s = HOLLOW.signs[+name.slice(4)]; return out.set(s[0] + 1.0, 0, s[1] - 0.6); }
    const s = HOLLOW.spots[name]; return s ? out.set(s[0], 0, s[1]) : null;
  }

  /** Begin (or re-begin) a schedule entry. */
  start(entry) {
    this.entry = entry;
    const act = ACTS[entry[1]];
    this.task = { act, name: entry[1], t: 0, leg: 0 };
    this.anim && this.anim.stopGesture();
    if (act.between) this.goTo(act.between[0]);
    else if (act.wander) this.goTo(act.wander[Math.floor(Math.random() * act.wander.length)]);
    else this.goTo(entry[2] ?? null);
    if (typeof entry[2] === 'number') { const s = this.v.hollow.seats[entry[2] % this.v.hollow.seats.length]; this.faceYaw = s[2]; }
    else if (act.face) { const f = FACE[act.face]; this.faceYaw = Math.atan2(f[0] - this.target.x, f[1] - this.target.z); }
    else this.faceYaw = null;
  }

  goTo(spot) {
    if (spot === null) { this.target.copy(this.pos); this.moving = false; return; }
    this.spotPos(spot, this.target);
    this.moving = true; this.stuck = 0;
  }

  /** Place directly (on appearing). */
  place(x, z, yaw) {
    this.pos.set(x, this.v.ground(x, z, 50), z); this.yaw = yaw;
    if (this.rig) { this.rig.group.position.copy(this.pos); this.rig.group.rotation.y = yaw; }
    if (this.cords) this.cords.fresh = true;
  }

  update(dt, player, others) {
    const A = this.anim, act = this.task.act, T = this.task;
    T.t += dt;
    // ---- perception of the stranger
    const pd = player ? Math.hypot(player.pos.x - this.pos.x, player.pos.z - this.pos.z) : 1e9;
    const toP = player ? Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z) : 0;
    const facing = Math.cos(wrapA(toP - this.yaw));
    const loud = player && (player.speed > 3 || player.state === 'attack' || player.fireCd > 0.5);
    const sees = player && pd < 11 && (facing > -0.2 || pd < 3.2 || (loud && pd < 8));
    this.attn = damp(this.attn, sees ? 1 : 0, sees ? 3 : 0.6, dt);
    const R = this.rel, pers = this.rec.personality;
    if (sees && !this.knows('first-sight')) {
      this.remember('first-sight', { where: [Math.round(player.pos.x * 10) / 10, Math.round(player.pos.z * 10) / 10] });
      this.v.emit('first-sight', this);
    }
    const threat = player && pd < 9 && (player.armed || player.state === 'attack' || player.fireCd > 0.5);
    if (threat && sees) {
      if (!this.threatMemo || Date.now() - this.threatMemo > 20000) {
        this.threatMemo = Date.now();
        this.remember(player.state === 'attack' || player.fireCd > 0.5 ? 'stranger-struck' : 'stranger-raised-light');
        R.trust = clamp(R.trust - (player.fireCd > 0.5 ? 0.15 : 0.05), -1, 1);
      }
    }
    // calm time near them builds familiarity; trust follows more slowly, and only if nothing frightens
    if (sees && pd < 7 && !threat) {
      R.familiarity = clamp(R.familiarity + dt * 0.006 * (0.5 + pers.curiosity), 0, 1);
      R.trust = clamp(R.trust + dt * 0.0015 * (1.2 - pers.caution), -1, 1);
      this.v.dirty = true;
    }
    // wariness: how much the stranger matters right now (0 calm .. 1 alarmed)
    const near = player ? clamp(1 - (pd - 1.2) / (2 + 5 * pers.caution), 0, 1) : 0;
    const want = threat ? 1 : this.attn * near * (pers.caution * (1 - R.familiarity * 0.8) + 0.15) - R.trust * 0.3;
    this.wary = damp(this.wary, clamp(want, 0, 1), 2.5, dt);

    // ---- what to do with the stranger
    let emotion = act.emotion, intensity = act.intensity ?? 1, hold = false, keep = 0, approach = 0;
    if (this.attn > 0.35 && player) {
      if (threat) { emotion = 'fear'; keep = 5.5; hold = true; }
      else if (pers.caution > 0.6) {                  // the guarded one: stop, square up, keep a distance
        emotion = R.familiarity > 0.6 ? 'neutral' : 'suspicion'; intensity = 0.6 + 0.4 * this.wary; hold = pd < 6; keep = 3.2 * (1 - R.familiarity * 0.6);
      } else if (pers.curiosity > 0.8) {              // the curious one: drift closer, then hold just out of reach
        emotion = pd < 1.3 && R.familiarity < 0.3 ? 'fear' : R.familiarity > 0.5 ? 'happiness' : 'curiosity';
        hold = pd < 7; approach = R.familiarity > 0.15 || T.t > 3 ? 2.2 : 0; keep = 1.5;
      } else {                                        // the elder: watches, and keeps doing what they were doing
        emotion = pd < 4 ? 'concentration' : act.emotion; keep = 1.6;
      }
    }
    // directed (an encounter is staging this moment): where to stand, what to feel and do
    const D = this.direct;
    // the living layer: what he just did, and what they make of it (reactions.js)
    const RX = !D && player && !threat ? react(this, dt, player, pd, toP, sees) : null;
    if (!RX && (D || threat)) { this.rx = null; this.walkWith = 0; for (const n in this.ex) this.ex[n] = 0; }
    if (RX && RX.emotion) { emotion = RX.emotion; intensity = RX.intensity ?? 1; }
    if (RX && RX.kind !== 'idle') { hold = true; approach = 0; if (RX.kind !== 'space') keep = 0; }
    if (D) { emotion = D.emotion || 'neutral'; intensity = D.intensity ?? 1; hold = !D.at; keep = 0; approach = 0; }
    if (A.emotion !== emotion || A.intensity !== intensity) A.setEmotion(emotion, intensity);
    if (this.rec.emotion.name !== emotion) { this.rec.emotion = { name: emotion, intensity }; this.v.dirty = true; }

    // ---- the activity itself
    let goal = this.target, arriveR = 0.18, speedK = 1;
    if (act.between && !this.moving && !D) {
      this.lingerT -= dt;
      if (this.lingerT <= 0) { T.leg = 1 - T.leg; this.goTo(act.between[T.leg]); }
    }
    if (act.wander && !this.moving && !D) {
      this.lingerT -= dt;
      if (this.lingerT <= 0) this.goTo(act.wander[Math.floor(Math.random() * act.wander.length)]);
    }
    // the stranger overrides: back away from a threat or the guarded distance, or come closer to look
    const away = keep > 0 && pd < keep, toward = approach > 0 && pd > approach + 0.4 && pd < 9;
    if (away) {
      _t.set(this.pos.x - (player.pos.x - this.pos.x) / pd * 1.2, 0, this.pos.z - (player.pos.z - this.pos.z) / pd * 1.2);
      goal = _t; arriveR = 0.05; speedK = threat ? 1.8 : 1.1;
    } else if (toward) {
      _t.set(player.pos.x - (player.pos.x - this.pos.x) / pd * approach, 0, player.pos.z - (player.pos.z - this.pos.z) / pd * approach);
      goal = _t; arriveR = 0.3; speedK = 0.8;
    } else if (hold) goal = null;
    if (D) { goal = D.at || null; arriveR = 0.3; speedK = D.speed || 1; }
    else if (this.walkWith > 0 && player) {
      // walking beside him: a little behind and to his right, keeping his pace as far as small legs can
      const sx = Math.cos(player.yaw), sz = -Math.sin(player.yaw), fx = Math.sin(player.yaw), fz = Math.cos(player.yaw);
      _t.set(player.pos.x - sx * 1.15 - fx * 0.35, 0, player.pos.z - sz * 1.15 - fz * 0.35);
      goal = _t; arriveR = 0.35; speedK = clamp(0.9 + Math.hypot(_t.x - this.pos.x, _t.z - this.pos.z) * 1.4, 1, 3.6); hold = false;
    }
    // ---- steering
    const pace = 0.42 * (0.7 + 0.45 * this.anim.T.pace) * speedK;
    let vx = 0, vz = 0;
    if (goal && (this.moving || away || toward || D || this.walkWith > 0)) {
      const dx = goal.x - this.pos.x, dz = goal.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d < arriveR) {
        if (goal === this.target && !D) {
          this.moving = false;
          this.lingerT = act.linger ? act.linger[0] + Math.random() * (act.linger[1] - act.linger[0]) : 0;
        }
      } else {
        const sp = pace * clamp(d / 0.5, 0.35, 1);
        vx = dx / d * sp; vz = dz / d * sp;
      }
    }
    // keep apart from each other and from the stranger
    for (const o of others) {
      if (o === this || !o.ready) continue;
      const dx = this.pos.x - o.pos.x, dz = this.pos.z - o.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.6 && d > 1e-3) { vx += dx / d * (0.6 - d) * 1.5; vz += dz / d * (0.6 - d) * 1.5; }
    }
    if (player && pd < 0.75 && pd > 1e-3) { vx -= (player.pos.x - this.pos.x) / pd * (0.75 - pd) * 2; vz -= (player.pos.z - this.pos.z) / pd * (0.75 - pd) * 2; }
    this.vel.x = damp(this.vel.x, vx, 6, dt); this.vel.z = damp(this.vel.z, vz, 6, dt);
    if (this.hopT > 0) { this.hopT -= dt; const k = this.hopT / 0.28; this.vel.x = this.hop.x * k + this.vel.x * (1 - k); this.vel.z = this.hop.z * k + this.vel.z * (1 - k); }
    const sp = Math.hypot(this.vel.x, this.vel.z);
    const ox = this.pos.x, oz = this.pos.z;
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    const W = this.v.world.collision;
    this.collider.y1 = this.collider.yMax = -1e9;     // not against ourselves
    _p.copy(this.pos); _p.y = this.pos.y;
    if (W.resolve(_p, 0.2, 0.7, 0.12)) {
      // slide along what we hit; if that gets us nowhere for a while, sidestep round it
      // follow the wall round, on whichever side turns toward the goal (and keep to that side a while)
      const moved = Math.hypot(_p.x - ox, _p.z - oz);
      this.stuck = moved < sp * dt * 0.5 ? this.stuck + dt : Math.max(0, this.stuck - dt * 0.5);
      if (this.stuck > 0.15 && (vx || vz)) {
        const tx = -W.hitZ, tz = W.hitX;
        if (!(this.slideT > 0)) { this.slide = tx * vx + tz * vz >= 0 ? 1 : -1; }
        this.slideT = 1.2;
        _p.x += tx * this.slide * pace * dt; _p.z += tz * this.slide * pace * dt;
      }
      if (this.stuck > 8 && this.moving) { this.moving = false; this.lingerT = 1; this.stuck = 0; }   // give up on that spot
    }
    this.slideT = (this.slideT || 0) - dt;
    this.pos.x = _p.x; this.pos.z = _p.z;
    this.pos.y = this.v.ground(this.pos.x, this.pos.z, this.pos.y + 0.4);
    // ---- facing: where they walk, else the activity, else the stranger when attentive
    let wantYaw = this.yaw;
    if (sp > 0.06) wantYaw = Math.atan2(this.vel.x, this.vel.z);
    if (D && sp <= 0.06) { if (D.face === 'player' || D.face === undefined) { if (player) wantYaw = toP; } else if (typeof D.face === 'number') wantYaw = D.face; }
    else if ((away && !threat && sp > 0.06) || this.hopT > 0) wantYaw = toP;   // backing off, facing the stranger
    else if (this.walkWith > 0 && player && sp <= 0.3) wantYaw = player.yaw;    // beside him: facing the way he faces
    else if (sp <= 0.06) {
      if (this.attn > 0.35 && hold && player) wantYaw = toP;
      else if (this.faceYaw !== null && !this.moving) wantYaw = this.faceYaw;
    }
    const dy = wrapA(wantYaw - this.yaw);
    const turn = clamp(dy * 5, -3, 3);
    this.yaw = wrapA(this.yaw + turn * dt);
    A.speed = sp * (away && !threat && sp > 0.06 ? 0.7 : 1); A.turn = turn;
    // ---- gestures and posture for the activity, when settled at it and not taken up by the stranger
    // once they know him, they go on with what they were doing while he is about, and only glance up
    const easy = R.familiarity > 0.3 && !threat && pd > 1.6;
    const settled = !this.moving && sp < 0.06 && !(this.attn > 0.35 && (hold || keep > 0) && pd < 6 && !act.sit && !easy) && !(RX && RX.kind !== 'idle');
    if (D) {
      A.sit = D.sit && sp < 0.06 ? 1 : 0;
      if (D.gesture !== D._g) { D._g = D.gesture; if (D.gesture) A.gesture(D.gesture, D.gestureOpts || {}); else A.stopGesture(); }
    } else if (RX && RX.kind !== 'idle') {
      A.sit = act.sit && !this.moving && sp < 0.06 ? 1 : 0;
      const g = RX.gesture;
      if (g && this.rx && !this.rx._g) { this.rx._g = true; A.gesture(g, g === 'point' ? { target: this._pt } : {}); }
      else if (!g && A.gest && !A.gest.end) A.stopGesture();
    } else {
      A.sit = act.sit && !this.moving && sp < 0.06 ? 1 : 0;
      const g = act.gesture && settled && Math.abs(dy) < 0.4 ? act.gesture : act.carry && this.moving ? 'offer' : null;
      if (g && (!A.gest || A.gest.name !== g || A.gest.end)) A.gesture(g);
      else if (!g && A.gest && !A.gest.end) A.stopGesture();
    }
    // ---- looking: the stranger when attentive, else company when gathered, else idle
    if (D && D.look !== undefined) A.lookAt(D.look);
    else if (RX && RX.look) A.lookAt(RX.look);
    else if (this.walkWith > 0 && player) {
      // beside him: mostly where they are going, now and then up at him
      this.glanceT = (this.glanceT ?? 2) - dt; if (this.glanceT < -1.6) this.glanceT = 2 + Math.random() * 4;
      A.lookAt(this.glanceT < 0 ? _l.set(player.pos.x, player.pos.y + 1.5, player.pos.z) : null);
    } else if (!D && easy && settled && act.gesture && player) {
      // at work while he is about: glance up now and then, then back to the work
      this.glanceT = (this.glanceT ?? 2) - dt; if (this.glanceT < -1.3) this.glanceT = 3 + Math.random() * 5;
      A.lookAt(this.glanceT < 0 ? _l.set(player.pos.x, player.pos.y + 1.2, player.pos.z) : null);
    }
    else if ((this.attn > 0.35 || D) && player) A.lookAt(_l.set(player.pos.x, player.pos.y + 1.2, player.pos.z));
    else if (act.talk && !this.moving) { const s = this.v.speaker; A.lookAt(s && s !== this && s.ready ? _l.set(s.pos.x, s.pos.y + 0.6, s.pos.z) : null); }
    else A.lookAt(null);
    this.rig.group.position.copy(this.pos);
    this.rig.group.rotation.y = this.yaw;
    for (const n in this.ex) A.extra[n] = damp(A.extra[n], this.ex[n], 9, dt);
    A.update(dt, this.v.groundFn);
    if (this.cords) this.cords.update(dt);
    this.collider.x = this.pos.x; this.collider.z = this.pos.z; this.collider.y0 = this.pos.y; this.collider.y1 = this.pos.y + 0.75; this.collider.yMax = this.collider.y1;
    this.rec.last = { x: Math.round(this.pos.x * 100) / 100, z: Math.round(this.pos.z * 100) / 100, yaw: Math.round(this.yaw * 100) / 100, at: Date.now() };
  }
}
const _t = new V(), _p = new V(), _l = new V();

export class Village {
  /**
   * world: the game world (collision, scene parent via world.group or scene); hollow: ListeningHollow.
   * o.detail: mesh detail; o.scene: where to add the people.
   */
  constructor(world, hollow, o = {}) {
    this.world = world; this.hollow = hollow; this.scene = o.scene; this.detail = o.detail ?? 1;
    this.records = loadRecords(); this.lore = loadLore();
    this.people = PEOPLE.map((P, i) => new Person(P, this.records[i], this));
    this.queue = [...this.people];
    this.clockOffset = 0; this.dirty = false; this.saveT = 0;
    this.listeners = {};
    this.speaker = null; this.speakT = 0;
    this.barks = []; this.strikes = []; this.barkT = 0;   // things said and chambers struck, for encounter.js to voice
    this.groundFn = (x, z, y) => world.collision.groundHeight(x, z, y + 0.5);
    for (const p of this.people) world.collision.add(p.collider);
    this._onHide = () => { if (document.visibilityState === 'hidden') this.save(); };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._onHide);
  }

  ground(x, z, y) { return this.world.collision.groundHeight(x, z, y + 0.5); }
  on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  emit(ev, ...a) { for (const fn of this.listeners[ev] || []) fn(...a); }
  get phase() { return (((Date.now() / 1000 + this.clockOffset) % DAY) + DAY) % DAY / DAY; }
  get ready() { return this.people.every((p) => p.ready); }
  person(id) { return this.people.find((p) => p.id === id); }

  /** Build people for up to `ms` this frame (one at a time). */
  build(ms) {
    const p = this.queue[0]; if (!p) return true;
    if (!p.build) p.build = buildHollowfolkSliced(p.P.def, this.detail);
    const rig = p.build.step(ms);
    if (rig) {
      this.queue.shift();
      p.rig = rig; p.anim = new HollowAnimator(rig, this.people.indexOf(p) + 1);
      p.anim.seatH = SEAT_H;
      this.scene.add(rig.group);
      // their spire name, worn: a bead for each note (Brann wears only the first few, and keeps the rest at the bench)
      const N = NAMES[p.id];
      p.cords = p.id === 'brann' ? new NoteCords(rig, 8, { cords: 2, bead: 0.0118, gap: 0.025 }) : new NoteCords(rig, N ? N.spire : 12);
      this.scene.add(p.cords.group);
      const e = p.entryAt(this.phase);
      p.start(e);
      // appear where the day has them (or where they were, if that was recent)
      const L = p.rec.last;
      if (L && Date.now() - L.at < 60000) p.place(L.x, L.z, L.yaw);
      else { p.place(p.target.x, p.target.z, p.faceYaw ?? 0); p.moving = false; }
      if (!p.moving) p.lingerT = 0;
      for (let i = 0; i < 30; i++) { p.anim.update(1 / 30, this.groundFn); p.cords.update(1 / 30); }
    }
    return !this.queue.length;
  }

  update(dt, player) {
    const phase = this.phase;
    this.barkT -= dt;
    // the gathering: whoever is seated takes turns to speak
    this.speakT -= dt;
    const seated = this.people.filter((p) => p.ready && p.task && p.task.act.talk && !p.moving);
    if (this.speakT <= 0) {
      this.speaker = seated.length > 1 ? seated[Math.floor(Math.random() * seated.length)] : null;
      this.speakT = 2.5 + Math.random() * 4;
      if (this.speaker && this.speaker.attn < 0.35) { const s = 0.8 + Math.random() * 2.2; this.speaker.anim.speak(s); this.emit('speak', this.speaker, s); }
    }
    for (const p of this.people) {
      if (!p.ready) continue;
      // far from the stranger: they live on, but not worth animating
      const pdist = player ? Math.hypot(player.pos.x - p.pos.x, player.pos.z - p.pos.z) : 1e9;
      const far = pdist > 70;
      if (pdist > 28) p.awayT += dt;
      p.rig.group.visible = !far;
      const e = p.entryAt(phase);
      if (e !== p.entry) p.start(e);
      if (far) continue;
      p.update(dt, player, this.people);
    }
    this.saveT += dt;
    if (this.dirty && this.saveT > 10) this.save();
  }

  save() {
    this.saveT = 0; this.dirty = false;
    const out = {};
    for (const r of this.records) out[r.id] = { relationships: r.relationships, memories: r.memories, emotion: r.emotion, last: r.last };
    out._lore = this.lore;
    try { localStorage.setItem(STORE, JSON.stringify(out)); } catch (e) { /* storage unavailable */ }
  }

  dispose() { this.save(); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this._onHide); }

  /** Forget everything they remember of the stranger (for testing, or a new game). */
  forget() { try { localStorage.removeItem(STORE); } catch (e) { /* none */ } const fresh = loadRecords(); this.records.forEach((r, i) => Object.assign(r, fresh[i])); this.lore = loadLore(); }
}
