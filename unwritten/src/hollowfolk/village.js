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
import { ORU, BRANN, HANN, DARRA, UMU } from './roster.js';
import { HOLLOW, CAMP, SEAT_H, vessel, MEND } from './hollow.js';
import { Stories, STORY_SPOTS } from './stories.js';
import { CylinderShape } from '../physics/colliders.js';
import { LORE_DEFAULTS, NAMES } from './lore.js';
import { NoteCords } from './cords.js';
import { SITE } from '../world/layout.js';
import { initReactions, react, beginRx, jumpUp, bark, BARKS } from './reactions.js';
const BARKS_HAS = (p, k) => !!(BARKS[p.id] && BARKS[p.id][k]);

export const DAY = 480;                              // seconds in one turn of the Hollow's rhythm
const STORE = 'unwritten.hollowfolk.v1';
const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The way between the basin and the terrace (the Clay Shelf): their own track, down the slope east of the plaza. */
const WAY = SITE.track;
const upper = (x, z) => z > 23.2;

/** Points activities face toward. */
const FACE = {
  bench: [HOLLOW.bench.x, HOLLOW.bench.z], garden: [HOLLOW.garden.x, HOLLOW.garden.z], spire: [HOLLOW.spire.x, HOLLOW.spire.z],
  gather: [HOLLOW.gather.x, HOLLOW.gather.z], valley: HOLLOW.signs[0], pile: HOLLOW.spots.pile, shelter: [HOLLOW.shelter.x, HOLLOW.shelter.z],
  // the Clay Shelf
  pit: [CAMP.pit.x, CAMP.pit.z], kiln: [CAMP.kiln.x, CAMP.kiln.z], hearth: [CAMP.hearth.x, CAMP.hearth.z], chimes: [CAMP.chimes.x, CAMP.chimes.z + 0.3],
  rack: [CAMP.rack.x, CAMP.rack.z], brightDoor: CAMP.brightDoor, basin: [2, 6], beyond: [-1.5, -62], mend: [MEND.x, MEND.z],
};
Object.assign(HOLLOW.spots, STORY_SPOTS);
/** The way out to the Mouth (the arch at the last line) from the Hollow: down the steps, across the basin, up the dais road. */
HOLLOW.spots.mouth = [-1.4, -37.0];
const HOLLOW_GATE = [-7.7, 6.3];
const MOUTH_WAY = [[-10.4, 3.4], [-6.5, -2.0], [-2.0, -6.5], [1.2, -13.0], [1.0, -22.0], [-0.6, -30.0], [-1.4, -37.0]];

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
  // the Clay Shelf
  dig: { gesture: 'dig', emotion: 'concentration', face: 'pit' },
  claycarry: { between: ['pit', 'rackFront'], emotion: 'concentration', carry: 'carry', linger: [2, 3.5] },
  fire: { gesture: 'tend', emotion: 'concentration', face: 'kiln' },
  hearth: { sit: true, emotion: 'neutral', face: 'hearth', talk: true },
  doorwatch: { emotion: 'curiosity', face: 'brightDoor' },
  play: { wander: ['tree', 'heap', 'chimes', 'rackFront', 'shelfEdge', 'brightWatch', 'pit'], emotion: 'happiness', linger: [1, 3.5], speed: 1.8, hops: true },
  gaze: { emotion: 'neutral', face: 'basin' },
  chime: { gesture: 'chime', emotion: 'affection', face: 'chimes' },
  drum: { sit: true, gesture: 'drum', emotion: 'happiness', face: 'hearth' },
  tendrack: { gesture: 'tend', emotion: 'concentration', face: 'rack' },
  // out at the Mouth, listening to the quiet past the last line (what is there, they cannot see)
  listen: { emotion: 'concentration', face: 'beyond', speed: 2.4, listen: true },
  // their days (stories.js): going to see someone, taking them something, practising, mending, keeping company
  visit: { visit: true, emotion: 'happiness', speed: 2.2 },
  bring: { visit: true, carry: 'carry', emotion: 'concentration', speed: 1.8 },
  practise: { gesture: 'sing', emotion: 'concentration', face: 'basin' },
  mendstone: { gesture: 'work', emotion: 'concentration', face: 'mend' },
  attend: { emotion: 'affection', speed: 2.0 },
  singout: { gesture: 'sing', emotion: 'affection', face: 'beyond', speed: 2.4, voice: 'song' },
};

/**
 * Who they are. Everything here is the starting record; what changes (relationships, memories,
 * emotional state, where they were) is saved over it.
 */
const PEOPLE = [
  { def: ORU, home: 'door', occupation: 'memory singer: keeps what the Hollow remembers by singing it into the spire',
    personality: { traits: ['patient', 'deliberate', 'perceptive', 'grave'], curiosity: 0.6, caution: 0.4, warmth: 0.6 },
    schedule: [[0.00, 'sing', 'spireBase'], [0.16, 'tend', 'garden'], [0.30, 'gather', 1], [0.36, 'explore'], [0.42, 'listen', 'mouth'], [0.64, 'rest', 'door'], [0.76, 'sing', 'spireBase'], [0.90, 'gather', 4]],
    relationships: { brann: { bond: 'old friend', trust: 0.9, warmth: 0.6 } } },
  { def: BRANN, home: 'door', occupation: 'chamber sculptor: shapes and mends the resonant bodies of things, and of the Hollowfolk',
    personality: { traits: ['protective', 'blunt', 'steady', 'suspicious of strangers'], curiosity: 0.3, caution: 0.9, warmth: 0.45 },
    schedule: [[0.00, 'work', 'benchFront'], [0.22, 'haul'], [0.30, 'gather', 3], [0.44, 'work', 'benchFront'], [0.68, 'watch', 'lookout'], [0.80, 'rest', 'shelter'], [0.90, 'gather', 2]],
    relationships: { oru: { bond: 'old friend', trust: 0.9, warmth: 0.55 }, hann: { bond: 'clay-giver', trust: 0.8, warmth: 0.5 } } },
  // the Clay Shelf, by the Bright Door
  { def: HANN, home: 'doorA', occupation: 'clay-digger: digs the clay every chamber in the valley is fired from, and fires the Shelf\'s pots',
    personality: { traits: ['warm', 'teasing', 'unhurried', 'patient'], curiosity: 0.5, caution: 0.5, warmth: 0.8 },
    schedule: [[0.00, 'dig', 'pit'], [0.16, 'claycarry'], [0.30, 'hearth', 'campSeat0'], [0.42, 'fire', 'kilnFront'], [0.56, 'dig', 'pit'], [0.72, 'claycarry'], [0.84, 'rest', 'doorA'], [0.92, 'hearth', 'campSeat0']],
    relationships: { darra: { bond: 'kiln-parent', trust: 0.9, warmth: 0.95 }, umu: { bond: 'hearth-kin', trust: 0.85, warmth: 0.7 }, oru: { bond: 'old friend', trust: 0.8, warmth: 0.6 }, brann: { bond: 'clay-taker', trust: 0.75, warmth: 0.5 } } },
  { def: DARRA, home: 'doorB', hides: true, occupation: 'watcher of the Bright Door, runner of messages down to the Hollow, and always underfoot',
    personality: { traits: ['bold', 'restless', 'a mimic', 'loud'], curiosity: 1.0, caution: 0.15, warmth: 0.9 },
    schedule: [[0.00, 'doorwatch', 'brightWatch'], [0.12, 'play'], [0.30, 'hearth', 'campSeat1'], [0.42, 'claycarry'], [0.54, 'play'], [0.68, 'gaze', 'shelfEdge'], [0.80, 'play'], [0.92, 'hearth', 'campSeat1']],
    relationships: { hann: { bond: 'kiln-parent', trust: 0.85, warmth: 0.9 }, umu: { bond: 'hearth-kin', trust: 0.8, warmth: 0.85 }, oru: { bond: 'teacher', trust: 0.9, warmth: 0.8 } } },
  { def: UMU, home: 'doorB', hides: 'shy', occupation: 'chime-keeper: cuts cracked chambers into tubes and hangs them where the wind can play them',
    personality: { traits: ['shy', 'attentive', 'gentle', 'quiet'], curiosity: 0.55, caution: 0.85, warmth: 0.6 },
    schedule: [[0.00, 'chime', 'chimes'], [0.18, 'drum', 'doorB'], [0.30, 'hearth', 'campSeat2'], [0.44, 'chime', 'chimes'], [0.60, 'tendrack', 'rackFront'], [0.76, 'drum', 'doorB'], [0.92, 'hearth', 'campSeat2']],
    relationships: { hann: { bond: 'hearth-kin', trust: 0.9, warmth: 0.75 }, darra: { bond: 'hearth-kin', trust: 0.7, warmth: 0.8 }, brann: { bond: 'chamber-cutter', trust: 0.6, warmth: 0.4 } } },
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
    this.inside = false; this.hide = null; this.errand = null; this.route = null;
    this._hopG = (x, z, y) => this.v.groundFn(x, z, y) + this.hopY;
  }

  get ready() { return !!this.anim; }
  get rel() { return this.rec.relationships.stranger; }

  remember(what, extra = {}) {
    const m = { what, at: Date.now(), ...extra };
    this.rec.memories.push(m);
    // forty at most, but never the only one of its kind: what has been said once, or happened once, stays known
    if (this.rec.memories.length > 40) { const M = this.rec.memories, i = M.findIndex((o, k) => M.some((q, j) => j > k && q.what === o.what)); if (i >= 0) M.splice(i, 1); }
    this.v.dirty = true;
    return m;
  }
  knows(what) { return this.rec.memories.some((m) => m.what === what); }

  /** The schedule entry for a phase of the day. */
  entryAt(phase) {
    // a story they are in the middle of, or a day not like the others (stories.js)
    const st = this.v.stories && this.v.stories.entry(this, phase);
    if (st) return st;
    const S = this.rec.schedule; let e = S[S.length - 1];
    for (const s of S) if (phase >= s[0]) e = s;
    // somewhere they will not go again today (the Mouth, when something listened back)
    if (this.avoid && this.avoid.day === this.v.day && e[1] === this.avoid.act) e = S[(S.indexOf(e) + 1) % S.length];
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
    const act = entry[3] ? { ...ACTS[entry[1]], ...entry[3] } : ACTS[entry[1]];
    this.task = { act, name: entry[1], t: 0, leg: act.carry === 'carry' && act.visit ? 1 : 0 };
    this.anim && this.anim.stopGesture();
    this.visitee = act.visit ? this.v.person(entry[2]) : null;
    if (act.visit) this._visit();
    else if (act.between) this.goTo(act.between[0]);
    else if (act.wander) this.goTo(act.wander[Math.floor(Math.random() * act.wander.length)]);
    else this.goTo(entry[2] ?? null);
    if (act.visit) this.faceYaw = null;
    else if (typeof entry[2] === 'number') { const s = this.v.hollow.seats[entry[2] % this.v.hollow.seats.length]; this.faceYaw = s[2]; }
    else if (act.face) { const f = FACE[act.face]; this.faceYaw = Math.atan2(f[0] - this.target.x, f[1] - this.target.z); }
    else this.faceYaw = null;
  }

  /** To whoever we are visiting: a step or so short of them, on our side. */
  _visit(fresh = true) {
    const o = this.visitee; this.visitT = 1.5;
    if (!o) { this.target.copy(this.pos); this.moving = false; return; }
    const k = this.task.act.keep || 1.05, W = this.v.world.collision;
    // beside them on a side that is clear (not in a wall, the kiln, the pit's lip), the nearest such to us;
    // a side we got stuck trying is avoided next time
    const a0 = Math.atan2(this.pos.x - o.pos.x, this.pos.z - o.pos.z);
    let best = null, bs = Infinity;
    for (let i = 0; i < 12; i++) {
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 6), x = o.pos.x + Math.sin(a) * k, z = o.pos.z + Math.cos(a) * k;
      const gy = this.v.ground(x, z, o.pos.y + 1);
      const blocked = Math.abs(gy - o.pos.y) > 0.5 || W.shapes.some((c) => c !== this.collider && c !== o.collider && c.tag !== 'hollowfolk' && c.y1 > gy + 0.15 && c.y0 < gy + 0.6 && c.sd(x, z) < 0.3);
      const failed = this.visitFail && Math.abs(wrapA(a - this.visitFail)) < 0.6;
      const sc = Math.hypot(x - this.pos.x, z - this.pos.z) + (blocked ? 100 : 0) + (failed ? 50 : 0);
      if (sc < bs) { bs = sc; best = [x, z, a]; }
    }
    this.target.set(best[0], 0, best[1]); this._visitA = best[2];
    const going = !fresh && this.moving && this.route && this.route.length;
    this.moving = true; this.stuck = 0; this._lastVisit = o.pos.clone();
    if (!going) this._route();                // on the way already: only where we are going changes
  }

  goTo(spot) {
    if (spot === null) { this.target.copy(this.pos); this.moving = false; return; }
    this.spotPos(spot, this.target);
    this.moving = true; this.stuck = 0;
    this._route();
  }
  /** Between the basin and the Shelf: by way of their track. */
  _route() {
    this.route = null;
    // out to the Mouth and back, by the dais road
    const far = (z) => z < -12;
    if (far(this.target.z) !== far(this.pos.z) && (this.target.z < -30 || this.pos.z < -30)) {
      const out = far(this.target.z), shelf = upper(out ? this.pos.x : this.target.x, out ? this.pos.z : this.target.z);
      let W = (out ? MOUTH_WAY : [...MOUTH_WAY].reverse()).map(([x, z]) => new V(x, 0, z));
      if (shelf) {
        const T = WAY.map(([x, z]) => new V(x, 0, z));
        W = out ? [...T.reverse(), ...W] : [...W, ...T];
      }
      let i0 = 0, bd = Infinity;
      W.forEach((w, i) => { if (i > (shelf && !out ? MOUTH_WAY.length - 1 : W.length)) return; const d = Math.hypot(w.x - this.pos.x, w.z - this.pos.z); if (d < bd) { bd = d; i0 = i; } });
      this.route = W.slice(i0);
      return;
    }
    if (upper(this.pos.x, this.pos.z) !== upper(this.target.x, this.target.z)) {
      // from (or to) the Hollow itself, round the south of the big pillar at the foot of the track
      const hollow = (x) => x < -6.6, up = upper(this.pos.x, this.pos.z);
      const way = [...(hollow(up ? this.target.x : this.pos.x) ? [HOLLOW_GATE] : []), ...WAY];
      const W = (up ? way.reverse() : way).map(([x, z]) => new V(x, 0, z));
      let i0 = 0, bd = Infinity;
      W.forEach((w, i) => { const d = Math.hypot(w.x - this.pos.x, w.z - this.pos.z); if (d < bd) { bd = d; i0 = i; } });
      this.route = W.slice(i0);
    }
  }
  homeDoor(out) { const d = HOLLOW.spots[this.P.home || 'door']; return out.set(d[0], 0, d[1]); }

  /** Gone indoors (hiding): wait until he is well away and quiet, then come out to peek. */
  _indoors(dt, player) {
    this.collider.y1 = this.collider.yMax = -1e9;
    const pd = player ? Math.hypot(player.pos.x - this.pos.x, player.pos.z - this.pos.z) : 1e9;
    if (pd > 5.5 && !(player && player.sinceShot < 0.6)) this.hide.t -= dt;
    if (this.hide.t > 0) return;
    this.inside = false; this.hide = null; this.hideCd = 14;
    const d = this.homeDoor(_t), H = CAMP.hearth;
    this.place(d.x, d.z, Math.atan2(H.x - d.x, H.z - d.z));
    this.start(this.entry);
    beginRx(this, 'peek', 3.2, { emotion: 'curiosity', gesture: 'peek', bark: player && pd < 14 ? 'peek' : null });
  }

  /** Place directly (on appearing). */
  place(x, z, yaw) {
    this.pos.set(x, this.v.ground(x, z, 50), z); this.yaw = yaw;
    if (this.rig) { this.rig.group.position.copy(this.pos); this.rig.group.rotation.y = yaw; }
    if (this.cords) this.cords.fresh = true;
    this.route = null;
    if (this.moving) this._route();
  }

  /**
   * The moths (fauna.js). Darra, at play, chases them (they scatter, Darra hops after them, laughs);
   * anyone keeping still at quiet work may have one come and settle on their head, until they move.
   */
  withFauna(dt, player, pd, busy) {
    const F = this.v.fauna; if (!F || !F.near) return;
    this.mothCd = (this.mothCd ?? 8 + Math.random() * 10) - dt;
    const name = this.task.name;
    if (this.chase) {
      const c = this.chase; c.t -= dt;
      if (c.sherd) {
        // after a sherdling: when it goes under its shell, down on her knees to look in at it
        const d = Math.hypot(c.m.p.x - this.pos.x, c.m.p.z - this.pos.z);
        c.peer = c.m.hide > 0.5 && d < 1.9;
        if (c.peer && !c.said) {
          c.said = true; c.t = Math.max(c.t, 3.5);
          beginRx(this, 'peek', 3.2, { emotion: 'curiosity', lookAt: new V(c.m.p.x, c.m.p.y + 0.05, c.m.p.z), ex: { crouch: 0.42, hp: 0.3, lean: 0.2 } });
          if (player && pd < 12) bark(this, 'sherd', true);
          this.v.emit('note', 'sherd-hide', c.m.p.x, c.m.p.z);
        }
      } else {
        F.scarers.push({ x: this.pos.x, z: this.pos.z, r: 1.4 });
        if ((c.hop -= dt) < 0) { c.hop = 0.55 + Math.random() * 0.4; jumpUp(this, 2.1); }
      }
      if (c.t <= 0 || busy || name !== 'play') {
        this.chase = null; this.mothCd = 14 + Math.random() * 16; this.start(this.entry);
        if (!busy && c.sherd) this.remember('chased-sherdlings');
        else if (!busy) { beginRx(this, 'laugh', 1.8, { emotion: 'happiness', ex: { hp: -0.2 }, bark: Math.random() < 0.6 ? 'moth' : null }); this.remember('chased-moths'); }
      }
      return;
    }
    if (this.perched) {
      const m = this.perched;
      if (!m.perch) this.perched = null;                                          // it flew
      else if (this.moving || this.vel.lengthSq() > 0.01) { F.scare(m, this.pos.x, this.pos.z); this.perched = null; }
      else if (m.rest && !this.mothSaid) { this.mothSaid = true; this.remember('moth-landed'); if (player && pd < 9) bark(this, 'moth'); }
    } else this.mothSaid = false;
    if (busy || this.mothCd > 0) return;
    if (this.id === 'darra' && name === 'play' && !(player && pd < 4)) {
      const K = this.v.critters, sh = K && Math.random() < 0.5 && K.near(this.pos.x, this.pos.z, 10, (q) => q.state !== 'swap');
      if (sh) { this.chase = { m: sh, sherd: true, t: 4 + Math.random() * 2 }; this.mothCd = 99; return; }
      const m = F.near(this.pos.x, this.pos.z, 9, (q) => !q.perch);
      if (m) { this.chase = { m, t: 3.5 + Math.random() * 2, hop: 0.3 }; this.mothCd = 99; this.v.emit('note', 'moth-darra', this.pos.x, this.pos.z); return; }
    }
    // a moth comes to settle on someone keeping still at quiet work
    if (['chime', 'tendrack', 'drum', 'sing', 'tend', 'rest', 'gaze', 'listen'].includes(name) && !this.moving && this.vel.lengthSq() < 0.002 && !this.perched) {
      const m = F.near(this.pos.x, this.pos.z, 7, (q) => !q.perch && q.flee === 0);
      const head = this.rig.bones.head, h = this.rig.def.head.h, at = new V();
      if (m && F.perch(m, () => head.getWorldPosition(at).setY(at.y + h * 0.62), 12 + Math.random() * 10)) {
        this.perched = m; this.mothCd = 50 + Math.random() * 60;
      } else this.mothCd = 6;
    }
  }

  update(dt, player, others) {
    const A = this.anim, act = this.task.act, T = this.task;
    T.t += dt; this.hideCd = (this.hideCd || 0) - dt;
    if (this.inside) { this._indoors(dt, player); return; }
    // ---- perception of the stranger
    const pd = player ? Math.hypot(player.pos.x - this.pos.x, player.pos.z - this.pos.z) : 1e9;
    const toP = player ? Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z) : 0;
    const facing = Math.cos(wrapA(toP - this.yaw));
    const loud = player && (player.speed > 3 || player.state === 'attack' || player.sinceShot < 0.4);
    const sees = player && pd < 11 && (facing > -0.2 || pd < 3.2 || (loud && pd < 8));
    this.attn = damp(this.attn, sees ? 1 : 0, sees ? 3 : 0.6, dt);
    const R = this.rel, pers = this.rec.personality;
    if (sees && !this.knows('first-sight')) {
      this.remember('first-sight', { where: [Math.round(player.pos.x * 10) / 10, Math.round(player.pos.z * 10) / 10] });
      this.v.emit('first-sight', this);
    }
    // fighting something they cannot see (the Drafts): not a threat to them, but baffling
    const swinging = player && (player.state === 'attack' || player.sinceShot < 0.4);
    const unseen = swinging && pd < 16 && this.v.unseen && this.v.unseen.near(player.pos.x, player.pos.z, 9) > 0;
    this.unseenFight = unseen && sees;
    const threat = player && pd < 9 && !unseen && (player.armed || player.state === 'attack' || player.sinceShot < 0.4);
    if (threat && sees) {
      if (!this.threatMemo || Date.now() - this.threatMemo > 20000) {
        this.threatMemo = Date.now();
        this.remember(player.state === 'attack' || player.sinceShot < 0.4 ? 'stranger-struck' : 'stranger-raised-light');
        R.trust = clamp(R.trust - (player.sinceShot < 0.4 ? 0.15 : 0.05), -1, 1);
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
    // the shy and the small run indoors from the light-arm (and Umu from a stranger, close)
    const fright = player && pd < 12 && !unseen && player.events.some((e) => e.type === 'fire' || e.type === 'attack');
    const shy = this.P.hides === 'shy' && !R.met && sees && pd < 4.5 && this.v.lore.stage !== 'meeting';
    if (this.P.hides && !this.hide && !this.direct && this.hideCd <= 0 && (fright || shy)) {
      this.hide = { t: fright ? 10 + Math.random() * 6 : 7 + Math.random() * 4 };
      if (fright) this.remember('hid-from-stranger');
      this.errand = null; this.chaseT = 0;
      if (this.sitWith) { this.sitWith = null; this.v.sitter = null; }
      this.route = null;
    }
    // Darra, seeing him first, runs down to the Hollow to tell Oru
    if (this.id === 'darra' && sees && pd < 12 && !R.met && this.v.lore.stage !== 'named' && !this.hide && !this.knows('ran-to-tell')) {
      this.remember('ran-to-tell');
      bark(this, 'herald', true);
      this.errand = { stay: 40 };
      this.goTo('ring');
    }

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
    // in the middle of something of their own (stories.js): too taken up with it to stop for him, unless he is right there;
    // and then for a look, and on, round him (they stopped for as long as he stood close to watch, and the story with them)
    this.nearT = pd < 1.6 ? (this.nearT || 0) + dt : Math.max(0, (this.nearT || 0) - dt);
    if (act.story && !threat && (pd > 1.6 || this.nearT > 1.5)) { hold = false; approach = 0; keep = Math.min(keep, this.nearT > 1.5 ? 0.6 : 1.6); }
    // (he is standing where they were going: beside him will do)
    if (act.story && this.moving && !(this.route && this.route.length) && pd < 1.3 && Math.hypot(this.target.x - this.pos.x, this.target.z - this.pos.z) < 1.2) { this.byT = (this.byT || 0) + dt; if (this.byT > (act.visit ? 3 : 7)) { this.moving = false; this.lingerT = act.linger ? act.linger[0] : 0; this.byT = 0; } } else this.byT = 0;
    if (RX && RX.kind !== 'idle') { hold = true; approach = 0; if (RX.kind !== 'space') keep = 0; }
    if (D) { emotion = D.emotion || 'neutral'; intensity = D.intensity ?? 1; hold = !D.at; keep = 0; approach = 0; }
    else if (this.hide) { emotion = 'fear'; intensity = 1; }
    else if (this.errand && this.moving) { emotion = 'happiness'; }
    if (A.emotion !== emotion || A.intensity !== intensity) A.setEmotion(emotion, intensity);
    if (this.rec.emotion.name !== emotion) { this.rec.emotion = { name: emotion, intensity }; this.v.dirty = true; }

    this.withFauna(dt, player, pd, !!(D || this.hide || this.errand || this.sitWith || threat));
    // ---- visiting someone: keep near them as they go about, and face them once there
    if (act.visit && this.visitee && !D && !this.hide && !this.errand) {
      const o = this.visitee; this.visitT -= dt;
      const d = Math.hypot(o.pos.x - this.pos.x, o.pos.z - this.pos.z), k = act.keep || 1.05;
      if (this.visitT < 0 && !o.inside && ((!this.moving && d > k + 0.9) || (this.moving && this._lastVisit && o.pos.distanceTo(this._lastVisit) > 1.5))) this._visit(false);
      if (this.moving && !(this.route && this.route.length) && Math.hypot(this.target.x - this.pos.x, this.target.z - this.pos.z) < 0.32) { this.moving = false; this.lingerT = 0; }
      if (!this.moving) this.faceYaw = Math.atan2(o.pos.x - this.pos.x, o.pos.z - this.pos.z);
    }
    // ---- the activity itself
    let goal = this.target, arriveR = 0.18, speedK = act.speed || 1;
    if (this.route && this.moving) {
      const w = this.route[0];
      if (Math.hypot(w.x - this.pos.x, w.z - this.pos.z) < 0.7) this.route.shift();
      if (this.route.length) goal = this.route[0]; else this.route = null;
    }
    const onWay = goal;
    if (this.errand) speedK = 2.8;
    const busy = this.errand || this.hide || this.sitWith;
    if (this.errand && !this.moving && !D && this.v.lore.stage !== 'meeting') {
      this.errand.stay -= dt;
      if (this.errand.stay <= 0) { this.errand = null; this.start(this.entry); }
    }
    if (act.between && !this.moving && !D && !busy) {
      this.lingerT -= dt;
      if (this.lingerT <= 0) { T.leg = 1 - T.leg; this.goTo(act.between[T.leg]); }
    }
    if (act.wander && !this.moving && !D && !busy) {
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
    else if (this.hide) { goal = this.homeDoor(_t); arriveR = 0.05; speedK = 2.4; }
    else if (this.errand && this.moving) { goal = onWay; arriveR = 0.4; }
    else if (this.sitWith && player) {
      // beside him, a body's width off, on the ground
      const sx = Math.cos(player.yaw), sz = -Math.sin(player.yaw), k = this.sitWith.side * 0.95;
      _t.set(player.pos.x + sx * k, 0, player.pos.z + sz * k);
      const d = Math.hypot(_t.x - this.pos.x, _t.z - this.pos.z);
      goal = d > 0.22 ? _t : null; arriveR = 0.18; speedK = 1.3;
    } else if (this.chaseT > 0 && player && pd > 1.6) {
      // after the light: just short of it
      _t.set(player.pos.x - (player.pos.x - this.pos.x) / pd * 1.4, 0, player.pos.z - (player.pos.z - this.pos.z) / pd * 1.4);
      goal = _t; arriveR = 0.3; speedK = 2.6;
    }
    else if (this.chase && !busy) {
      // after a moth (Darra, at play): where it is, as near as small legs can get
      const m = this.chase.m.p; _t.set(m.x, 0, m.z);
      goal = this.chase.peer ? null : _t; arriveR = this.chase.sherd ? 0.7 : 0.25; speedK = this.chase.sherd ? 2.0 : 2.4;
    }
    else if (this.walkWith > 0 && player) {
      // walking beside him: a little behind and to his right, keeping his pace as far as small legs can
      const sx = Math.cos(player.yaw), sz = -Math.sin(player.yaw), fx = Math.sin(player.yaw), fz = Math.cos(player.yaw);
      _t.set(player.pos.x - sx * 1.15 - fx * 0.35, 0, player.pos.z - sz * 1.15 - fz * 0.35);
      goal = _t; arriveR = 0.35; speedK = clamp(0.9 + Math.hypot(_t.x - this.pos.x, _t.z - this.pos.z) * 1.4, 1, 3.6); hold = false;
    }
    // ---- steering
    const pace = 0.42 * (0.7 + 0.45 * this.anim.T.pace) * speedK;
    let vx = 0, vz = 0;
    if (goal && (this.moving || away || toward || D || this.walkWith > 0 || this.hide || this.sitWith || this.chaseT > 0 || this.chase)) {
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
    if (player && act.story && this.moving && pd < 1 && pd > 1e-3) { const qx = (player.pos.x - this.pos.x) / pd, qz = (player.pos.z - this.pos.z) / pd, sd = qz * vx - qx * vz >= 0 ? 1 : -1; if (qx * vx + qz * vz > 0) { vx += qz * sd * pace; vz -= qx * sd * pace; } }      // round him, on the side they are already going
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
      if (this.stuck > 8 && this.moving) { this.moving = false; this.lingerT = 1; this.stuck = 0; if (this.visitee) this.visitFail = this._visitA; }   // give up on that spot
    }
    this.slideT = (this.slideT || 0) - dt;
    this.pos.x = _p.x; this.pos.z = _p.z;
    this.pos.y = this.v.ground(this.pos.x, this.pos.z, this.pos.y + 0.4);
    if (this.hide) {
      const d = this.homeDoor(_h);
      if (Math.hypot(d.x - this.pos.x, d.z - this.pos.z) < 0.45) { this.inside = true; this.rig.group.visible = false; if (this.cords) this.cords.group.visible = false; if (this.pot) this.pot.visible = false; return; }
    }
    // little jumps (glee, or copying him)
    if (this.jumpQ >= 0) { this.jumpQ -= dt; if (this.jumpQ < 0) jumpUp(this, 2.5); }
    if (this.hopV !== 0 || this.hopY > 0) {
      this.hopV -= 9.8 * dt; this.hopY += this.hopV * dt;
      if (this.hopY <= 0) { this.hopY = 0; this.hopV = 0; }
    }
    // ---- facing: where they walk, else the activity, else the stranger when attentive
    let wantYaw = this.yaw;
    if (sp > 0.06) wantYaw = Math.atan2(this.vel.x, this.vel.z);
    if (D && sp <= 0.06) { if (D.face === 'player' || D.face === undefined) { if (player) wantYaw = toP; } else if (typeof D.face === 'number') wantYaw = D.face; }
    else if ((away && !threat && sp > 0.06) || this.hopT > 0) wantYaw = toP;   // backing off, facing the stranger
    else if ((this.walkWith > 0 || this.sitWith) && player && sp <= 0.3) wantYaw = player.yaw;    // beside him: facing the way he faces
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
      if (g && this.rx && !this.rx._g) { this.rx._g = true; A.gesture(g, g === 'point' ? { target: this.rx.target || this._pt } : {}); }
      else if (!g && A.gest && !A.gest.end) A.stopGesture();
    } else {
      A.sit = act.sit && !this.moving && sp < 0.06 ? 1 : 0;
      const g = act.gesture && settled && Math.abs(dy) < 0.4 ? act.gesture : act.carry && this.moving && (act.carry === true || T.leg === 1) ? (typeof act.carry === 'string' ? act.carry : 'offer') : null;
      if (g && (!A.gest || A.gest.name !== g || A.gest.end)) A.gesture(g);
      else if (!g && A.gest && !A.gest.end) A.stopGesture();
    }
    if (this.sitWith && !D && sp < 0.06 && !goal) {
      A.sit = 1;
      if (!this.sitWith.said && A.sitW > 0.6) { this.sitWith.said = true; bark(this, 'sit', true); }
    }
    // ---- looking: the stranger when attentive, else company when gathered, else idle
    if (D && D.look !== undefined) A.lookAt(D.look);
    else if (RX && RX.look) A.lookAt(RX.look);
    else if ((this.walkWith > 0 || this.sitWith) && player) {
      // beside him: mostly where they are going, now and then up at him
      this.glanceT = (this.glanceT ?? 2) - dt; if (this.glanceT < -1.6) this.glanceT = 2 + Math.random() * 4;
      A.lookAt(this.glanceT < 0 ? _l.set(player.pos.x, player.pos.y + 1.5, player.pos.z) : null);
    } else if (!D && easy && settled && act.gesture && player) {
      // at work while he is about: glance up now and then, then back to the work
      this.glanceT = (this.glanceT ?? 2) - dt; if (this.glanceT < -1.3) this.glanceT = 3 + Math.random() * 5;
      A.lookAt(this.glanceT < 0 ? _l.set(player.pos.x, player.pos.y + 1.2, player.pos.z) : null);
    }
    else if ((this.attn > 0.35 || D) && player) A.lookAt(_l.set(player.pos.x, player.pos.y + 1.2, player.pos.z));
    else if (act.visit && this.visitee && !this.moving) { const o = this.visitee; A.lookAt(_l.set(o.pos.x, o.pos.y + 0.6, o.pos.z)); }
    else if (this.company && !this.moving && this.company.ready) { const o = this.company; A.lookAt(_l.set(o.pos.x, o.pos.y + 0.6, o.pos.z)); }
    else if (act.talk && !this.moving) { const s = this.v.speaker; A.lookAt(s && s !== this && s.ready && s.pos.distanceTo(this.pos) < 5 ? _l.set(s.pos.x, s.pos.y + 0.6, s.pos.z) : null); }
    else A.lookAt(null);
    this.rig.group.position.copy(this.pos); this.rig.group.position.y += this.hopY;
    this.rig.group.rotation.y = this.yaw;
    for (const n in this.ex) A.extra[n] = damp(A.extra[n], this.ex[n], 9, dt);
    if (act.crouch && !(RX && RX.kind !== 'idle')) A.extra.crouch = damp(A.extra.crouch, this.moving ? 0 : act.crouch, 3, dt);
    A.update(dt, this.hopY > 0 ? this._hopG : this.v.groundFn);
    if (this.cords) this.cords.update(dt);
    // a lump of clay carried on the head, held up with both hands
    if (this.pot) {
      const on = A.gest && A.gest.name === 'carry' && !A.gest.end && A.gestW > 0.5;
      this.pot.visible = on;
      if (on) { this.rig.bones.head.getWorldPosition(_h); this.pot.position.set(_h.x, _h.y + this.rig.def.head.h * 0.62, _h.z); this.pot.rotation.y = this.yaw; }
    }
    // the drum: every beat of a hand on the chest, a soft knock (campLife.js voices it)
    if (A.gest && A.gest.name === 'drum' && !A.gest.end && player && pd < 20) {
      const b = Math.floor(A.gest.t * 9 / Math.PI);
      if (b !== this._beat) { this._beat = b; this.v.taps.push({ p: this, kind: 'drum', k: b }); }
    }
    if (A.gest && A.gest.name === 'chime' && !A.gest.end) { this.v.chimeHand = this; } else if (this.v.chimeHand === this) this.v.chimeHand = null;
    if (A.gest && A.gest.name === 'dig' && !A.gest.end && player && pd < 20) {
      const b = Math.floor(A.gest.t * 3.2 / (2 * Math.PI) + 0.25);
      if (b !== this._beat) { this._beat = b; this.v.taps.push({ p: this, kind: 'dig', k: b }); }
    }
    this.collider.x = this.pos.x; this.collider.z = this.pos.z; this.collider.y0 = this.pos.y; this.collider.y1 = this.pos.y + 0.75; this.collider.yMax = this.collider.y1;
    this.rec.last = { x: Math.round(this.pos.x * 100) / 100, z: Math.round(this.pos.z * 100) / 100, yaw: Math.round(this.yaw * 100) / 100, at: Date.now() };
  }
}
const _t = new V(), _p = new V(), _l = new V(), _h = new V();

export class Village {
  /**
   * world: the game world (collision, scene parent via world.group or scene); hollow: ListeningHollow.
   * o.detail: mesh detail; o.scene: where to add the people.
   */
  constructor(world, hollow, o = {}) {
    this.world = world; this.hollow = hollow; this.scene = o.scene; this.detail = o.detail ?? 1;
    this.records = loadRecords(); this.lore = loadLore();
    this.people = PEOPLE.map((P, i) => new Person(P, this.records[i], this));
    // the Shelf's people first: they are nearest where he wakes
    this.queue = [...this.people.slice(2), ...this.people.slice(0, 2)];
    this.clockOffset = 0; this.dirty = false; this.saveT = 0;
    this.listeners = {};
    this.stories = new Stories(this); this.visitTalkT = 2;
    this.speaker = null; this.speakT = 0;
    this.barks = []; this.strikes = []; this.barkT = 0;   // things said and chambers struck, for encounter.js to voice
    this.chirps = []; this.taps = [];                    // little sounds between them (encounter.js) and of their work (campLife.js)
    this.stillT = 0; this.sitter = null; this.chimeHand = null; this.pairT = 1; this.pairCd = {};
    this.groundFn = (x, z, y) => world.collision.groundHeight(x, z, y + 0.5);
    for (const p of this.people) world.collision.add(p.collider);
    this._onHide = () => { if (document.visibilityState === 'hidden') this.save(); };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._onHide);
  }

  ground(x, z, y) { return this.world.collision.groundHeight(x, z, y + 0.5); }
  on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  emit(ev, ...a) { for (const fn of this.listeners[ev] || []) fn(...a); }
  /** Which turn of the Hollow's rhythm this is (to remember things for a day). */
  get day() { return Math.floor((Date.now() / 1000 + this.clockOffset) / DAY); }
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
      {                       // a jar to carry (clay up to the rack; and, on their days, things to each other)
        p.pot = vessel('jar', new THREE.Color(p.P.def.palette.second || '#b87a52').lerp(new THREE.Color('#8a5a3a'), 0.4), 77 + this.people.indexOf(p));
        p.pot.scale.setScalar(1.25); p.pot.visible = false; this.scene.add(p.pot);
      }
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
    this.stillT = player && player.state === 'ground' && player.speed < 0.15 && !player.armed ? this.stillT + dt : 0;
    if (this.sitter && !this.sitter.sitWith) this.sitter = null;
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
      p.rig.group.visible = !far && !p.inside;
      const e = p.entryAt(phase);
      if (e !== p.entry && !p.errand && !p.hide && !p.sitWith) p.start(e);
      if (far) continue;
      p.update(dt, player, this.people);
    }
    this.pairs(dt, player);
    this.visits(dt, player);
    if (this.stories) this.stories.update(dt, player);
    this.saveT += dt;
    if (this.dirty && this.saveT > 10) this.save();
  }

  /** Passing each other, they greet: a nod, a wave, a chirp (each pair at most twice a minute). */
  pairs(dt, player) {
    this.pairT -= dt; if (this.pairT > 0) return; this.pairT = 0.8;
    this.age = (this.age || 0) + 0.8; if (this.age < 6) return;
    const now = Date.now(), P = this.people.filter((p) => p.ready && !p.inside && !p.direct && p.rig.group.visible);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], key = a.id + b.id;
      if ((this.pairCd[key] || 0) > now || a.pos.distanceTo(b.pos) > 2.4) continue;
      if (!(a.moving || b.moving) || (a.task.act.talk && b.task.act.talk)) continue;   // gathered already: they talk anyway
      this.pairCd[key] = now + 30000 + Math.random() * 30000;
      const warm = (a.rec.relationships[b.id] || {}).warmth ?? 0.4;
      for (const [p, o] of [[a, b], [b, a]]) {
        const g = warm > 0.75 && !p.moving ? 'wave' : 'nod';
        beginRx(p, 'nod', 1.6, { emotion: warm > 0.7 ? 'happiness' : 'neutral', gesture: g, lookAt: new V(o.pos.x, o.pos.y + 0.6, o.pos.z) });
      }
      this.chirps.push({ p: Math.random() < 0.5 ? a : b, mood: warm > 0.7 ? 'happy' : 'calm' });
    }
  }

  /** Who is visiting whom: the one visited looks up at them, and they talk (a murmur each, turn about). */
  visits(dt) {
    for (const p of this.people) p.company = null;
    const pairs = [];
    for (const p of this.people) {
      const o = p.visitee;
      if (!p.ready || !o || !o.ready || p.inside || o.inside || p.moving || !p.task || !p.task.act.visit) continue;
      if (Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) > (p.task.act.keep || 1.05) + 0.9) continue;
      if (!o.company) o.company = p;
      pairs.push([p, o]);
    }
    this.visitTalkT -= dt;
    if (this.visitTalkT <= 0 && pairs.length) {
      this.visitTalkT = 2.2 + Math.random() * 3;
      const [a, b] = pairs[Math.floor(Math.random() * pairs.length)], s = Math.random() < 0.55 ? a : b;
      if (s.anim && !(s.rx && s.rx.kind !== 'idle' && s.rx.t < s.rx.dur)) { s.anim.speak(0.8 + Math.random() * 1.6); this.chirps.push({ p: s, mood: (s.rec.relationships[(s === a ? b : a).id] || {}).warmth > 0.7 ? 'happy' : 'calm' }); }
    }
  }

  /** He wrote a line (gameplay/writing.js): those who see it turn to it, and some of them say so. mid: the line's middle. */
  sawLine(mid, blank) {
    let said = false;
    for (const p of this.people) {
      if (!p.ready || p.inside || p.direct || p.pos.distanceTo(mid) > 20) continue;
      const k = blank ? 'lineFar' : 'line';
      if (!p.saw) p.saw = {};
      const first = !p.saw[k];
      p.saw[k] = (p.saw[k] || 0) + 1;
      if (!beginRx(p, 'wonder', 3.4, { emotion: 'curiosity', ex: { hr: 0.3, hp: -0.12, lean: 0.05 }, lookAt: p._lk.copy(mid) })) continue;
      if (!said && p.rel.met && BARKS_HAS(p, k)) { bark(p, k, first); said = true; }
      if (first) p.remember && p.remember(blank ? 'saw-him-write-on-the-blank' : 'saw-him-write');
    }
  }

  /** Something wonderful happened near them (a phrase answered, a stone raised): they cheer. */
  cheer(pos, r = 26) {
    for (const p of this.people) {
      if (!p.ready || p.inside || p.direct || !p.rel.met || p.pos.distanceTo(pos) > r) continue;
      const big = p.rec.personality.caution < 0.6;
      if (beginRx(p, 'cheer', 2.8, { emotion: 'happiness', gesture: big ? 'clap' : 'nod', bark: Math.random() < 0.5 ? 'cheer' : null, ex: { hp: -0.18 } }) && big) {
        p.jumpQ = 0.1 + Math.random() * 0.3;
      }
    }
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
