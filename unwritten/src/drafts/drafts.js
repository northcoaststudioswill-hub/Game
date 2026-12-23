// The Drafts: what the Makers sketched and never finished. They live past the last line, where nothing
// was ever written, and they hunger to be finished by erasing what is. This is their manager: where they
// sleep, the leash that the last line puts on them, the damage they do, and what happens when he is
// undone (he is rebuilt where he last stood on written ground, as the Bright Door always rebuilds him).
//
// They are not always hunting. The ALARM is shared: he steps onto blank ground near them, raises the arm
// near them, strikes or fires, and they all turn on him; left alone across the line for a while, they
// go back to their own lives (life.js), and to the Margin's other unfinished things (study.js).
//
// Scrawl (scrawl.js) is one drawn figure; this file is the rules around them. Everything here is plain
// numbers, so more kinds of Draft can be added beside the Scrawl later.

import * as THREE from 'three';
import { Scrawl, Gesture } from './scrawl.js';
import { Hatcher } from './hatcher.js';
import { NOTES } from './notes.js';
import { buildMargin } from './study.js';
import { leaveLife } from './life.js';
import { Crumbs } from './crumbs.js';
import { Sitter } from './sitter.js';
import { Portraits, portraitText } from './portrait.js';
import { Overdrawn } from './overdrawn.js';
import { Rules } from './rules.js';
import { cue } from './cues.js';
const SEEN_KEY = 'unwritten.drafts.seen';
const DONE_KEY = 'unwritten.drafts.finished';        // the ones he finished: index -> [x, z, yaw]

const V = THREE.Vector3;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Where the last line runs: the same wandering rule as the ground shader's (x → z). */
export const lineZ = (x) => -41.6 + Math.sin(x * 0.21) * 0.22;
const LEASH = 0.55;                     // how far past the line a Draft will come, at most
const REACH = 11;                       // how far onto written ground a thrown stroke lasts before it is rubbed out
const MAX_STROKES = 36, STROKE_SEGS = 14;
const MAX_KEPT = 6, KEPT_SEGS = 88, KEPT_N = 40;
const GRAV = 7.5, STROKE_SPEED = 15;
export { TELL_LEAD } from './draft.js';
/** A blow of his begun up to this long before the flicker still reads it. */
const PARRY_EARLY = 0.12;
/** After a stroke lands on him, no other Draft's stroke lands for this long (two of them cannot pin him). */
const GRACE = 0.5;
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// where they sleep: [x, z, kind]
const HABITS = ['measurer', 'face', 'tracer', 'copier', 'edge', 'groomer', 'ruler', 'copier', 'edge'];
const SLEEPERS = [[-1.5, -46.5], [6.5, -49.5], [-9.5, -52.5], [13, -45.5], [2.5, -56.5], [-3.5, -51.5, 'hatcher'], [10, -53, 'hatcher'], [-7.5, -49, 'gesture'], [13.5, -53.5, 'gesture']];

export class Drafts {
  /**
   * @param app  the game (controller, player, hud, sound, post, cam, rings, world, sunDir)
   */
  constructor(app) {
    this.app = app; this.world = app.world; this.sunDir = app.sunDir;
    this.group = new THREE.Group(); this.group.name = 'drafts';
    this.list = SLEEPERS.map(([x, z, kind], i) => (kind === 'hatcher' ? new Hatcher(this, x, z, i) : kind === 'gesture' ? new Gesture(this, x, z, i) : new Scrawl(this, x, z, i)));
    // each its own habit (life.js): who they are when they are not hunting
    this.list.forEach((s, i) => { s.habit = HABITS[i]; });
    for (const s of this.list) this.group.add(s.group);
    // the Sitter, on the model's stand: one large Draft, not one of the sleepers
    this.sitter = new Sitter(this, 90); this.group.add(this.sitter.group);
    // thrown hatch-strokes: one shared buffer of graphite segments
    this.strokes = [];
    const g = new THREE.BufferGeometry();
    this.spos = new Float32Array(MAX_STROKES * STROKE_SEGS * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.spos, 3).setUsage(THREE.DynamicDrawUsage));
    this.strokeLines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#1f1a19', transparent: true, opacity: 0.9, depthWrite: false }));
    this.strokeLines.frustumCulled = false; this.strokeLines.renderOrder = 6; this.strokeLines.name = 'draft-strokes';
    this.group.add(this.strokeLines);
    // kept lines: what a felled Draft leaves, the one line its maker got right (a terracotta spiral that mends him)
    this.kept = [];
    const kg = new THREE.BufferGeometry();
    this.kpos = new Float32Array(MAX_KEPT * KEPT_SEGS * 6);
    kg.setAttribute('position', new THREE.BufferAttribute(this.kpos, 3).setUsage(THREE.DynamicDrawUsage));
    this.keptLines = new THREE.LineSegments(kg, new THREE.LineBasicMaterial({ color: '#d0582e', transparent: true, opacity: 1, depthWrite: false }));
    this.keptLines.frustumCulled = false; this.keptLines.renderOrder = 6; this.keptLines.name = 'draft-kept';
    this.group.add(this.keptLines);
    this.kb = new V(); this.sinceHurt = 99; this.goneT = new Map();
    this.written = new V(); this.hasWritten = false;       // the last place he stood on written ground
    this.first = false; this.woken = false; this.felled = 0;
    try { this.seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch (e) { this.seen = new Set(); }
    try { this.done = JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; } catch (e) { this.done = {}; }
    for (const [i, [x, z, yaw]] of Object.entries(this.done)) {
      const s = this.list[+i]; if (!s) continue;
      s.pos.x = x; s.pos.z = z; s.yaw = s.restYaw = yaw; s.enter('finished'); s.t = 99; s.erase = 0; s.ink = 2.4; s.group.visible = true;
    }
    this.time = 0;
    this._p = new V();
    // their own lives: the alarm, who is mirroring him, one of the Ouren at the Mouth, the moths
    this.lineZ = lineZ; this.alarm = 0; this.mirrorer = null; this.visitor = null; this.watchN = 0;
    // holding a pose for them (Ochre's memory): whether they are drawing him, for how long, and the calm after
    this.sitting = false; this.sitN = 0; this.drawnT = 0; this.calmT = 0;
    this.portraits = new Portraits(app.world, app.scene);
    this.fauna = (this.world && this.world.fauna) || null;
    if (this.fauna) this.fauna.edge = lineZ;
    // the Margin's other unfinished things: the still life, the Unfired Row, the ruled ground
    this.margin = buildMargin(this, lineZ);
    for (const st of this.margin.studies) this.group.add(st.group);
    this.group.add(this.margin.ruled);
    this.marks = this.margin.marks();
    // what the corrections shed: eraser crumbs, alive (crumbs.js)
    this.crumbs = new Crumbs(this); this.group.add(this.crumbs.mesh);
    // lines ruled across the ground at him (rules.js); fights set down away from the Margin (spawn())
    this.rules = new Rules(this); this.group.add(this.rules.mesh);
    this.arenas = [];
  }

  /**
   * Sets a Draft down somewhere other than the Margin, for a fight another part of the world places (the
   * Descent's arena). It sleeps as a ruled ring at (x, z) until he comes onto its ground, then draws itself up
   * and fights there; it will not leave that ground (a ring of radius `r` round the fight's centre).
   *
   *   opts.x, opts.z     where it sleeps (required)
   *   opts.y             a height hint for the first ground lookup (default: the ground under x, z from 40 m up)
   *   opts.kind          'scrawl' | 'gesture' | 'hatcher' | 'overdrawn' (default 'scrawl')
   *   opts.make          (drafts, x, z, id) => Draft: a kind of the caller's own, instead of opts.kind (corrected.js)
   *   opts.arena         { x, z, r } the ground it keeps to and wakes on (default: a ring of 9 m round x, z).
   *                      Drafts given the same arena object (===) share one alarm.
   *   opts.wake          how far past the ring's edge he may stand before it wakes (default 0.5)
   *   opts.rebuild       { x, y, z }: if he comes apart while this fight is on, he is rebuilt here (e.g. the rest area)
   *   opts.respawn       seconds after it comes apart before it is drawn again (only once he is off its ground);
   *                      false (default) for never
   *   opts.onFelled(d)   called once when it comes apart
   * Returns the Draft. drafts.despawn(d) takes it away again.
   */
  spawn(opts) {
    const kind = opts.kind || 'scrawl', i = this.list.length;
    const s = opts.make ? opts.make(this, opts.x, opts.z, 40 + i) : kind === 'hatcher' ? new Hatcher(this, opts.x, opts.z, 40 + i) : kind === 'gesture' ? new Gesture(this, opts.x, opts.z, 40 + i)
      : kind === 'overdrawn' ? new Overdrawn(this, opts.x, opts.z, 40 + i) : new Scrawl(this, opts.x, opts.z, 40 + i);
    let a = opts.arena && this.arenas.find((o) => o.src === opts.arena);
    if (!a) {
      const A0 = opts.arena || { x: opts.x, z: opts.z, r: 9 };
      a = { src: opts.arena || null, x: A0.x, z: A0.z, r: A0.r ?? 9, wake: opts.wake ?? 0.5, rebuild: opts.rebuild || null, alarm: 0, y: opts.y };
      this.arenas.push(a);
    } else if (opts.rebuild) a.rebuild = opts.rebuild;
    s.arena = a; s.spawnOpts = opts; s.habit = 'arena';
    s.pos.y = opts.y != null ? opts.y + 0.5 : 40; s.syncGround(); s.home.y = s.pos.y; s.vis.copy(s.pos);
    this.list.push(s); this._all = null; this.group.add(s.group);
    return s;
  }
  despawn(s) {
    const i = this.list.indexOf(s); if (i < 0 || !s.arena) return;
    this.list.splice(i, 1); this._all = null; this.group.remove(s.group); s.dispose();
    if (!this.list.some((o) => o.arena === s.arena)) this.arenas.splice(this.arenas.indexOf(s.arena), 1);
  }

  /** The fights set down by spawn(): he steps onto one's ground and all of its Drafts wake; off it a while, they settle. */
  updateArenas(dt) {
    const c = this.app.controller.pos;
    for (const a of this.arenas) {
      const d = Math.hypot(c.x - a.x, c.z - a.z), on = d < a.r + a.wake && (a.y == null || Math.abs(c.y - a.y) < 4);
      if (on && this.time > (this.calmUntil || 0)) a.alarm = 1;
      else if (a.alarm > 0) a.alarm = Math.max(0, a.alarm - dt / (d > a.r + 12 ? 2 : 8));
    }
  }

  /** Something he has seen them do, for the journal (once each). */
  note(id) {
    if (this.seen.has(id) || !NOTES[id]) return;
    this.seen.add(id); this.app.journalNew = true;
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...this.seen])); } catch (e) { /* storage unavailable */ }
  }

  /** What the ray and the melee test: only Drafts that are standing. */
  get targets() { const t = this.list.filter((s) => s.alive); if (this.sitter.alive) t.push(this.sitter); return t; }
  /** Every Draft that walks: the sleepers and the Sitter. */
  get all() { return this._all || (this._all = [...this.list, this.sitter]); }

  // ---- the leash: the last line (or, for one set down somewhere by spawn(), the ring of its own ground)
  leashNear(pos, s) { if (s && s.arena) return 0; return smooth(lineZ(pos.x) - 3.2, lineZ(pos.x) - LEASH, pos.z); }
  leashApply(pos, s) {
    if (s && s.arena) { const a = s.arena, dx = pos.x - a.x, dz = pos.z - a.z, d = Math.hypot(dx, dz); if (d > a.r) { pos.x = a.x + dx / d * a.r; pos.z = a.z + dz / d * a.r; } return; }
    const m = lineZ(pos.x) - LEASH; if (pos.z > m) pos.z = m;
  }
  leashClamp(pp, s) {
    if (s && s.arena) { const a = s.arena, dx = pp.x - a.x, dz = pp.z - a.z, d = Math.hypot(dx, dz), k = d > a.r ? a.r / d : 1; return { x: a.x + dx * k, z: a.z + dz * k }; }
    const m = lineZ(pp.x) - LEASH; return { x: pp.x, z: Math.min(pp.z, m) };
  }
  /** True when he is out of reach of the nearest ground a Draft may stand on. */
  leashBlocked(pos, pp, s) {
    if (s && s.arena) { const a = s.arena; return Math.hypot(pp.x - a.x, pp.z - a.z) > a.r + 1.7; }
    const m = lineZ(pos.x) - LEASH;
    return pp.z > m && Math.hypot(pp.x - pos.x, pp.z - Math.min(pos.z, m)) > 2.0 && pp.z - m > 1.7;
  }
  /** At most two of them go for him at once; the rest circle. */
  attackSlot(s) { return !this.full(s) && this.time - (this.slotT ?? -9) > 0.4; }      // and never two in step
  full(s) { let n = 0; for (const o of this.list) if (o !== s && o.committed) n++; return n >= 2; }
  /** Another of them is near him and after him too (so this one may wait its turn). */
  company(s) { for (const o of this.list) if (o !== s && !o.ranged && o.alive && o.mode !== 'life' && o.dist < 5.5) return true; return false; }
  throwSlot(s) { let n = 0; for (const o of this.list) if (o !== s && o.mode === 'throw') n++; return n < 2; }
  /** Whether a stroke thrown now could still reach him before the written ground rubs it out. */
  inRange(pp, s) { return (s && s.arena) ? true : pp.z < lineZ(pp.x) + REACH - 1.5; }

  /** Three strokes leave the hand, aimed a little ahead of where he is going, fanned. */
  throwStrokes(s, player) {
    const drawn = s.J.wrR.getWorldPosition(new V()), hand = s.release ? s.release(new V()) : drawn, off = drawn.clone().sub(hand), c = this.app.controller;
    const aim = new V(player.pos.x, player.pos.y + 1.0, player.pos.z);
    const dist = hand.distanceTo(aim), T = Math.max(0.25, dist / STROKE_SPEED);
    aim.x += c.vel.x * T * 0.6; aim.z += c.vel.z * T * 0.6;
    for (let i = 0; i < 3; i++) {
      if (this.strokes.length >= MAX_STROKES) this.strokes.shift();
      const spread = (i - 1) * 0.55, tx = aim.x - hand.x, tz = aim.z - hand.z, l = Math.hypot(tx, tz) || 1;
      const px = -tz / l * spread, pz = tx / l * spread;
      const v = new V((tx + px) / T, (aim.y - hand.y) / T + 0.5 * GRAV * T + (i === 1 ? 0 : 0.4), (tz + pz) / T);
      this.strokes.push({ p: hand.clone(), v, t: -i * 0.06, life: 0, stuck: false, fade: 1, seed: (s.seed * 97 + this.time * 1000 + i * 31) | 0, free: !!s.arena, from: s, off });      // off: from its flight to the hand it is drawn leaving
    }
    this.app.sound.scratch(hand, 3);
    if (s.dist < 18) this.note('throw');
  }

  /** Flies the strokes: gravity, the world's walls and ground, him, and the written ground's eraser. */
  updateStrokes(dt) {
    const A = this.app, c = A.controller, W = A.world.collision;
    for (const k of this.strokes) {
      k.t += dt; if (k.t < 0) continue;
      if (k.stuck) { k.life += dt; k.fade = Math.max(0, 1 - k.life / 2.2); continue; }
      const ax = k.p.x, ay = k.p.y, az = k.p.z;
      k.v.y -= GRAV * dt;
      k.p.addScaledVector(k.v, dt);
      // the written ground rubs it out
      const over = k.free ? 0 : k.p.z - lineZ(k.p.x);
      if (over > REACH - 2) k.fade = Math.max(0, Math.min(k.fade, (REACH - over) / 2));
      if (k.fade <= 0) { k.stuck = true; k.life = 99; continue; }
      // him: a capsule from his shins to his head
      const hy = Math.min(Math.max(k.p.y, c.pos.y + 0.25), c.pos.y + 1.6);
      if (Math.hypot(k.p.x - c.pos.x, k.p.y - hy, k.p.z - c.pos.z) < 0.42) {
        if (!c.invulnerable && !(this.graceT > 0)) { this.hurtPlayer({ pos: new V(ax, ay, az), }, 7, 3.5); k.stuck = true; k.life = 1.6; k.p.set(c.pos.x, k.p.y, c.pos.z); continue; }
      }
      // walls and the ground
      const f = W.cameraCast(ax, ay, az, k.p.x, k.p.y, k.p.z, 0.02);
      if (f < 1) { k.p.set(ax + (k.p.x - ax) * f, ay + (k.p.y - ay) * f, az + (k.p.z - az) * f); k.stuck = true; A.sound.clack(k.p, 1.5); continue; }
      const g = W.groundHeight(k.p.x, k.p.z, k.p.y + 0.5);
      if (k.p.y < g + 0.02) { k.p.y = g + 0.02; k.stuck = true; A.sound.clack(k.p, 1.2); }
    }
    this.strokes = this.strokes.filter((k) => k.fade > 0 && k.life < 2.2);
    // draw: each stroke a quick, slightly bowed line along its flight, written twice, with a hatch tick or two
    const P = this.spos; let n = 0;
    const step = Math.floor(this.time * 10);
    const seg = (ax, ay, az, bx, by, bz) => { if (n >= MAX_STROKES * STROKE_SEGS) return; const o = n * 6; P[o] = ax; P[o + 1] = ay; P[o + 2] = az; P[o + 3] = bx; P[o + 4] = by; P[o + 5] = bz; n++; };
    for (const k of this.strokes) {
      if (k.t < 0) continue;
      const vl = k.v.length() || 1, keep = k.stuck && k.dx !== undefined;
      const dx = keep ? k.dx : k.v.x / vl, dy = keep ? k.dy : k.v.y / vl, dz = keep ? k.dz : k.v.z / vl;
      if (!keep) { k.dx = dx; k.dy = dy; k.dz = dz; }
      const u = Math.max(0, 1 - k.t / 0.16), e = k.off && !k.stuck ? u * u : 0, X = k.p.x + (e && k.off.x * e), Y = k.p.y + (e && k.off.y * e), Z = k.p.z + (e && k.off.z * e);
      // a patch of hatching come loose: three parallel strokes, tumbling about its line of flight
      const L = 0.75 * k.fade, j = (i) => (hash(k.seed + step * 13 + i) - 0.5) * 0.02;
      let s1x = -dz, s1y = 0, s1z = dx; const sl = Math.hypot(s1x, s1z) || 1; s1x /= sl; s1z /= sl;
      const s2x = dy * s1z - dz * s1y, s2y = dz * s1x - dx * s1z, s2z = dx * s1y - dy * s1x;
      const spin = k.stuck ? k.spin || 0 : (k.spin = k.t * 13 + (k.seed % 7)), cs = Math.cos(spin), sn = Math.sin(spin);
      const ox = s1x * cs + s2x * sn, oy = s1y * cs + s2y * sn, oz = s1z * cs + s2z * sn;
      for (let w = 0; w < 3; w++) {
        const o = (w - 1) * 0.05, l = L * (0.8 + 0.3 * hash(k.seed + w));
        const ax = X - dx * l + ox * o, ay = Y - dy * l + oy * o, az = Z - dz * l + oz * o;
        const bx = X + ox * o * 0.7, by = Y + oy * o * 0.7, bz = Z + oz * o * 0.7;
        const mx = (ax + bx) / 2 + j(w * 3), my = (ay + by) / 2 + j(w * 3 + 1), mz = (az + bz) / 2 + j(w * 3 + 2);
        seg(ax, ay, az, mx, my, mz); seg(mx, my, mz, bx, by, bz);
        seg(ax + 0.008, ay + 0.008, az, bx + 0.008, by + 0.008, bz);
      }
    }
    this.strokeLines.geometry.setDrawRange(0, n * 2);
    this.strokeLines.geometry.attributes.position.needsUpdate = true;
  }

  /** They draw themselves up whenever he comes near the Margin (to hunt, or to live). */
  canWake(s, d) { if (s.arena) return s.arena.alarm > 0 && this.time > (this.calmUntil || 0); return d < 24 && this.time > (this.calmUntil || 0); }
  /** Whether a Draft should be after him (the shared alarm, and him near enough to matter). */
  hunting(s, d) { if (s.arena) return s.arena.alarm > 0.3 && d < 30; return this.alarm > 0.3 && d < 26 && (s === this.sitter || !this.duel); }
  /** While the Sitter is up and he is at its stand, the others hang back and watch: it is its fight. */
  get duel() {
    const S = this.sitter, c = this.app.controller.pos;
    return S.alive && S.mode !== 'pose' && S.mode !== 'return' && Math.hypot(c.x - S.home.x, c.z - S.home.z) < 15;
  }

  // ---- their own lives (life.js asks these)
  /** One Scrawl at a time copies him, when he stands across the line from them with empty hands. */
  canMirror(s, player, d) {
    const p = player.pos, m = this.mirrorer;
    return this.alarm < 0.3 && !player.armed && d < 14 && p.z > lineZ(p.x) + 0.3 && p.z < lineZ(p.x) + 9
      && (!m || m === s || !m.alive || m.mode !== 'life' || !m.act || m.act.k !== 'mirror');
  }
  /** A kept line lying unclaimed that this one is nearer than he is. */
  keptFor(s) {
    const c = this.app.controller.pos;
    let best = null, bd = 16;
    for (const k of this.kept) {
      if (k.got >= 0 || k.t < 2.5 || (k.claim && k.claim !== s && k.claim.alive && k.claim.mode === 'life')) continue;
      const d = Math.hypot(k.x - s.pos.x, k.z - s.pos.z);
      if (d < bd && Math.hypot(k.x - c.x, k.z - c.z) > d + 1) { bd = d; best = k; }
    }
    return best;
  }
  /** A moth near the line, near here (they never cross it). */
  mothNear(x, z, r) { return this.fauna && this.fauna.near ? this.fauna.near(x, z, r, (m) => m.p.z - lineZ(m.p.x) < 4) : null; }
  /** Something on the still life or the row that no one else is tracing. */
  freeMark(s, cone = false) {
    const taken = new Set(this.list.filter((o) => o !== s && o.act && o.act.k === 'trace').map((o) => o.act.mark));
    const free = this.marks.filter((m) => !taken.has(m) && Math.hypot(m.pos.x - s.pos.x, m.pos.z - s.pos.z) < (cone ? 40 : 24) && m.study.base[m.part] + m.study.prog[m.part] < 0.7);
    // the tracer: always the cone, if it can
    if (cone) { const c = free.find((m) => m.study === this.margin.studies[0] && m.part === 3); if (c) return c; }
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  /** Another Hatcher at leisure nearby, whose back wants redrawing. */
  groomPartner(s) {
    let best = null, bq = 99;
    for (const o of this.list) {
      if (o === s || o.kind !== 'hatcher' || !o.alive || o.mode !== 'life' || (o.act && (o.act.k === 'groom' || o.act.k === 'groomed' || o.act.k === 'take' || o.act.k === 'watch'))) continue;
      if (Math.hypot(o.pos.x - s.pos.x, o.pos.z - s.pos.z) > 20) continue;
      const q = o.quills + Math.random() * 2; if (q < bq) { bq = q; best = o; }
    }
    return best;
  }
  /** A Draft takes a kept line: a little more of it is finished, and it is harder to undo. */
  takeKept(s, k) {
    if (k.got >= 0) return;
    k.got = 0; k.taker = s; k.claim = null;
    s.boost = Math.min(0.6, s.boost + 0.3); s.maxHp += 1; s.hp = s.maxHp; s.flash = 1;
    if (s.dist < 30) { this.app.sound.settle(s.pos, 2); this.note('took'); }
    if (!this.tookSeen && s.dist < 30) {
      this.tookSeen = true;
      this.app.hud.toast('It took the line', '<i>The kept line went into it instead of you. More of it is finished now: it holds its shape longer.</i>', 7);
    }
  }
  /** How many Drafts are standing within r of (x, z): what the Ouren hear as scratching. */
  near(x, z, r) { let n = 0; for (const s of this.list) if (s.alive && Math.hypot(s.pos.x - x, s.pos.z - z) < r) n++; return n; }
  separate(s) {
    for (const o of this.all) {
      if (o === s || !(o.alive || o.mode === 'draw' || o.mode === 'finished')) continue;
      const dx = s.pos.x - o.pos.x, dz = s.pos.z - o.pos.z, d = Math.hypot(dx, dz);
      const R = 1.25 + (o.bodyR || 0) + (s.bodyR || 0);
      if (d < R && d > 1e-4) { const k = (R - d) * (o.bodyR ? 1 : 0.5); s.pos.x += dx / d * k; s.pos.z += dz / d * k; }
    }
    // and they do not stand inside him
    const c = this.app.controller.pos, dx = s.pos.x - c.x, dz = s.pos.z - c.z, d = Math.hypot(dx, dz);
    const pr = 0.75 + (s.bodyR || 0);
    if (d < pr && d > 1e-4) { s.pos.x = c.x + dx / d * pr; s.pos.z = c.z + dz / d * pr; }
  }

  // ---- events from the Scrawls
  onWake(s) {
    this.app.sound.scratch(s.pos, 1);
    this.note(s.ranged ? 'hatcher' : s.kind === 'gesture' ? 'gesture' : s.kind === 'overdrawn' ? 'overdrawn' : 'woke');
    if (s.kind === 'overdrawn' && !this.seen.has('overdrawn-told')) {
      this.seen.add('overdrawn-told');
      this.app.hud.toast('Drawn over and over', '<i>Every line of it is there four or five times, and the paper has gone grey with them. None of them was ever chosen.</i><br><small>Light blows tear it without moving it. A heavy, a plunge, a turned stroke or every fourth blow puts it down on one knee.</small>', 9);
    }
    if (s.kind === 'gesture' && !this.gestureSeen && this.woken) {
      this.gestureSeen = true;
      this.app.hud.toast('A quick one', '<i>Hardly drawn at all: one long curve from the crown to the trailing foot, and a hand. It does not stop to measure you.</i><br><small>Watch for the flick before it strikes: strike back just as it comes, and you turn it aside.</small>', 8);
    }
    if (s.ranged && !this.hatcherSeen && this.woken) {
      this.hatcherSeen = true;
      this.app.hud.toast('A smaller one', '<i>Hunched, half-legged, with one arm drawn over and over. It does not come close. It throws.</i><br><small>Its strokes cross the last line for a while. Dodge through them, or close in: one ray, or two blows.</small>', 8);
    }
    if (!this.woken) {
      this.woken = true;
      this.app.hud.toast('Unfinished', '<i>Lines in the bare ground draw themselves up into something with an eye. It has not been written. It is hungry to be.</i><br><small>Strike it, or fire the ray (two shots). It will not cross the last line.</small>', 9);
    }
  }
  onWindup(s) { if (!s.ranged) { this.slotT = this.time; this.app.sound.scratch(s.pos, 2); } }
  onReach(s) { cue(this.app.sound, 'reach', s.pos, s.heavy ? 1.3 : 1); this.note('longarm'); }
  onLunge(s) { this.app.sound.whoosh(s.pos, s.bodyR ? 1.3 : 0.8); }

  // ---- the Sitter (sitter.js)
  onSitterWake(s) {
    const A = this.app; this.alarm = 1;
    if (s._woke) return; s._woke = true;
    A.sound.scratch(s.pos, 1); A.cam.shake = Math.max(A.cam.shake, 0.03); A.input.rumble(0.4, 0.2, 200);
    this.note('sitter');
    if (!this.seen.has('sitter-told')) { this.seen.add('sitter-told'); A.hud.toast('The Sitter', '<i>A figure drawn from life, twice the size of life, on a model\'s stand. It has been holding still a very long time.</i><br><small>Watch its knee: when it comes up, jump or dodge.</small>', 8); }
  }
  /** The foot comes down: the ground breaks round it. In the air, or dodging, he is clear. */
  onStamp(s, d) {
    const A = this.app, c = A.controller, up = this._up || (this._up = new V(0, 1, 0));
    const foot = this._p.set(s.pos.x + Math.sin(s.yaw) * 0.6, s.pos.y + 0.05, s.pos.z + Math.cos(s.yaw) * 0.6);
    A.rings.spawn(foot, up, 3.6); A.rings.spawn(foot, up, 2.0);
    if (A.burst) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; A.burst.spawn(foot, Math.sin(a), Math.cos(a), 0.8, false); }
    A.cam.shake = Math.max(A.cam.shake, 0.12); A.cam.kick(0, -0.06, 0, 1.5); A.input.rumble(0.8, 0.3, 240);
    A.sound.land(foot, 22, 'stone'); A.sound.scratch(foot, 1);
    if (A.post) A.post.pulse('erase', 0.3);
    const gh = A.world.collision.groundHeight(c.pos.x, c.pos.z, c.pos.y + 0.3);
    const grounded = c.state !== 'air' && !(c.state === 'attack' && c.attackIndex === 4 && !c.plungeLanded) && c.pos.y - gh < 0.35;
    if (d < 3.9 && grounded) this.hurtPlayer(s, 16, 9);
    else if (d < 3.9 && !c.invulnerable) this.note('sitter-jump');
  }
  onSitterRedraw(s) {
    const A = this.app; A.sound.scratch(s.pos, 2);
    if (!this.seen.has('sitter-redraw-told')) { this.seen.add('sitter-redraw-told'); A.hud.toast('Drawn again', '<i>It is rubbing itself out to draw itself again, and mending as it goes.</i><br><small>Strike it before it finishes, or hold it in a line.</small>', 6); }
  }
  onSitterBroken(s) { const A = this.app; A.sound.clack(s.pos, 1); A.hitStop = Math.max(A.hitStop || 0, 0.1); this.note('sitter-redraw'); }
  sitterFelled(s) {
    const A = this.app, first = !A.player.progress.flags.sitterFelled;
    A.player.setFlag('sitterFelled', 1); this.note('sitter-felled');
    A.slowMo = Math.max(A.slowMo || 0, 0.8); A.cam.shake = Math.max(A.cam.shake, 0.08);
    if (A.post) A.post.pulse('memory', 0.9);
    if (first) A.hud.toast('Undone', '<i>The pose goes at last. Where it stood, the light of someone stands: whoever drew it, still looking up at the stand.</i>', 8);
    // it leaves more than one kept line: it was the most worked drawing in the Margin
    for (let i = 0; i < 2; i++) this.kept.push({ x: s.pos.x + (i ? 1.2 : -1.2), y: s.pos.y, z: s.pos.z + 0.6, t: 0, seed: s.seed * 37 + i, got: -1 });
  }
  /** The moment the stroke is decided: it flickers (the parry window opens with it). */
  onTell(s) {
    s.tellT = this.time;
    s._step = -1;        // drawn again at once, not at its next boil (up to 1/12 s late): the tell must be on time
    if (s.unparry) { s.ink = Math.max(s.ink, 0.6); if (s.dist < 16) cue(this.app.sound, 'pressed', s.pos, s.heavy ? 1.3 : 1); return; }
    s.flash = Math.max(s.flash, 0.9);
    if (s.dist < 16) { this.app.sound.tick(s.pos, s.heavy ? 0 : 3); cue(this.app.sound, 'decided', s.pos, s.heavy ? 1.3 : 1); }
    if (!this.seen.has('tells-told') && !s.ranged && s.dist < 8 && this.woken) {
      this.seen.add('tells-told');
      this.app.hud.toast('Decided', '<i>Before it strikes, the line it means to draw shows, grey, then turns the colour of fired clay: the stroke is decided.</i><br><small>Strike on that flicker to turn it. A line pressed in black, with a low scrape, cannot be turned: jump it or dodge.</small>', 8);
    }
  }
  onPluck(s) { this.app.sound.scratch(s.pos, 2); }
  /** A foot (or a knuckle) coming down: one soft stroke of pencil, near him only. */
  onStep(s) { if (s.dist < 14) this.app.sound.scratch(s.pos, 4); }
  /** A correction: the eraser, then the line drawn again. */
  onCorrect(s) {
    if (s.dist < 18) { this.app.sound.scratch(s.pos, 5); this.note(s.mode === 'redraw' ? 'redraw' : 'correct'); }
    // where it rubbed: crumbs fall
    if (s.arena) return;          // crumbs keep to the Margin (crumbs.js lives there)
    const j = s.corr && s.J[s.corr.ch[s.corr.ch.length - 1]], p = j ? j.getWorldPosition(this._p) : this._p.set(s.pos.x, s.pos.y + s.height * 0.7, s.pos.z);
    this.crumbs.spawn(p.x, p.y, p.z, Math.random() < 0.4 ? 2 : 1, 0.75);
    if (this.app.lives) this.app.lives.note('crumb-born', s.pos.x, s.pos.z, 14);
  }
  onMeasure(s) { if (s.dist < 16) this.note('measure'); }
  onGroom(s) {
    if (s.dist < 18) this.app.sound.scratch(s.pos, 5);
    if (!s.arena && Math.random() < 0.5) { const h = s.handPos(); this.crumbs.spawn(h.x, h.y, h.z, 1, 0.7); }
  }
  onHit(s, point, isRay) {
    const A = this.app;
    this.kbEnemy = s; if (s.arena) s.arena.alarm = 1; else this.alarm = 1;
    A.sound.ink(point, isRay);
    if (!isRay && !s.ranged) this.note('struck');
    if (A.post) A.post.pulse('erase', isRay ? 0.35 : 0.2);
  }
  /** A blow that tore it without moving it: it was committed to its stroke, or too worked to be pushed about. */
  onGuard(s, point, isRay) {
    const A = this.app;
    A.hitStop = Math.max(A.hitStop || 0, 0.03); s.flash = Math.max(s.flash, 0.5);
    A.sound.clack(point, 0.5);
    if (!this.seen.has('guard-told') && !isRay && s.dist < 6) {
      this.seen.add('guard-told');
      A.hud.toast('It did not stop', '<i>The blow tore it, and it went on drawing itself back for the stroke.</i><br><small>Once one rears up it will not be struck out of it. Wait for the flicker, or step away.</small>', 7);
    }
  }
  /** Its guard broken (a parry, a heavy, a plunge, a riposte): down on one knee a moment, open. */
  onBreak(s, fx, fz) {
    const A = this.app;
    cue(A.sound, 'break', s.pos, s.poise ? 1.3 : 1);
    A.hitStop = Math.max(A.hitStop || 0, s.poise ? 0.12 : 0.09);
    A.cam.kick(fx * 0.06, -0.03, fz * 0.06, 1.2); A.cam.shake = Math.max(A.cam.shake, 0.05);
    A.input.rumble(0.6, 0.8, 160);
    s.flash = 1; s.ink = Math.max(s.ink, 0.4);
    if (A.rings) A.rings.spawn(this._p.set(s.pos.x, s.pos.y + 0.05, s.pos.z), this._up || (this._up = new V(0, 1, 0)), 1.4);
    this.note('broken');
  }

  onShatter(s) {
    const A = this.app;
    A.sound.unmake(s.pos);
    A.cam.shake = Math.max(A.cam.shake, 0.045);
    this.felled++; this.note('felled');
    if (A.post) A.post.pulse('erase', 0.5);
    if (this.felled === 1) {
      A.hud.toast('Come apart', '<i>It goes to hatch-dust and the ground takes it. Whatever drew it is long gone; the drawing is still not done.</i>', 7);
      if (A.encounters && A.encounters.heardDraft) A.encounters.heardDraft();
    }
    if (s === this.sitter) this.sitterFelled(s);
    else this.goneT.set(s, 0);
    if (!s.arena) this.crumbs.spawn(s.pos.x, s.pos.y + 0.8, s.pos.z, 5, 0.85);
    if (s.spawnOpts && s.spawnOpts.onFelled) { try { s.spawnOpts.onFelled(s); } catch (e) { console.error(e); } }
    for (let i = 1; i < (s.keptN || 1); i++) { if (this.kept.length >= MAX_KEPT) this.kept.shift(); this.kept.push({ x: s.pos.x + (i % 2 ? 1.1 : -1.1), y: s.pos.y, z: s.pos.z + 0.5, t: 0, seed: s.seed * 37 + i, got: -1 }); }
    if (this.kept.length >= MAX_KEPT) this.kept.shift();
    this.kept.push({ x: s.pos.x, y: s.pos.y, z: s.pos.z, t: 0, seed: s.seed * 31 + this.felled, got: -1 });
  }

  /** Kept lines: they hang where the Draft came apart; walking into one mends him. */
  updateKept(dt) {
    const A = this.app, c = A.controller, P = this.kpos; let n = 0;
    const step = Math.floor(this.time * 10);
    for (const k of this.kept) {
      k.t += dt;
      if (k.got < 0 && k.t > 1.2 && !k.taker && Math.hypot(c.pos.x - k.x, c.pos.z - k.z) < 1.1 && Math.abs(c.pos.y - k.y) < 2) {
        k.got = 0;
        A.player.heal(20); A.sound.settle(c.pos, 3); this.note('kept');
        A.character.surge(0, 0.9, 1.6);
        if (A.post) A.post.pulse('stone', 0.5);
        if (!this.keptSeen) { this.keptSeen = true; A.hud.toast('A kept line', '<i>One line in it was right. It goes into you and stays.</i><br><small>Kept lines mend you.</small>', 6); }
      }
      if (k.got >= 0) k.got += dt;
      // a spiral drawn in one stroke, rising off the ground; it winds into him when taken
      const grow = Math.min(1, k.t / 1.2), go = k.got < 0 ? 0 : Math.min(1, k.got / 0.5);
      const to = k.taker ? k.taker.pos : c.pos, toY = k.taker ? to.y + k.taker.height * 0.6 : to.y + 1.1;
      const cx = k.x + (to.x - k.x) * go, cz = k.z + (to.z - k.z) * go, cy = k.y + 0.55 + 0.08 * Math.sin(k.t * 2.2) + (toY - k.y - 0.55) * go;
      const segs = Math.floor(KEPT_N * grow * (1 - go) * (1 - Math.min(1, k.thin || 0))), j = (i) => (hash(k.seed + step * 7 + i) - 0.5) * 0.02;
      let px = 0, py = 0, pz = 0;
      for (let i = 0; i <= segs; i++) {
        const u = i / KEPT_N, a = u * 14 + k.t * 1.3, r = 0.05 + 0.22 * u;
        const x = cx + Math.cos(a) * r + j(i), y = cy - 0.3 + u * 0.6 + j(i + 50), z = cz + Math.sin(a) * r + j(i + 90);
        if (i) for (let w = 0; w < 2; w++) { const o = n * 6, d = w * 0.012; P[o] = px; P[o + 1] = py + d; P[o + 2] = pz; P[o + 3] = x; P[o + 4] = y + d; P[o + 5] = z; n++; }
        px = x; py = y; pz = z;
      }
    }
    this.kept = this.kept.filter((k) => (k.got < 0 ? k.t < 40 && (k.thin || 0) < 1 : k.got < 0.5));
    this.keptLines.geometry.setDrawRange(0, n * 2);
    this.keptLines.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * A parry: he reads the stroke. A blow of his own begun as theirs lands (or just before), facing it,
   * turns it aside: no harm to him, and it reels, open, for a long moment.
   */
  parried(s) {
    const c = this.app.controller;
    if (c.state !== 'attack' || s.unparry) return false;
    if (!s.enter) { if (c.stateTime > 0.4) return false; }      // a thrown stroke: struck as it lands, batted away
    // a Draft's own stroke: begun at the flicker (a hair before it counts), and still in its first half second
    else if (s.tellT == null || c.stateTime > 0.55 || this.time - c.stateTime < s.tellT - PARRY_EARLY) return false;
    const dx = s.pos.x - c.pos.x, dz = s.pos.z - c.pos.z, d = Math.hypot(dx, dz) || 1;
    return (Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) / d > 0.35;
  }

  /** The stroke read and turned (hurtPlayer), or met during its tell by a blow that lands first (Draft.strike). */
  parry(s) {
    const A = this.app, c = A.controller;
    const dx = s.pos.x - c.pos.x, dz = s.pos.z - c.pos.z, d = Math.hypot(dx, dz) || 1;
    s.staggerFor = s.poise ? 1.7 : 1.25; s.broken = true; s.reel = 'turned'; s.enter('stagger'); s.tellT = null; s.fellOn = false; s.hitYaw = Math.atan2(-dx, -dz); s._step = -1; if (s.motion) s.motion.kick(dx, dz, 0.5, -0.2, 0.9); s.vel.set(dx / d * 5, 0, dz / d * 5); s.ink = Math.max(s.ink, 0.5); s.flash = 1;
    A.sound.clack(s.pos, 1); A.sound.ink(s.pos, false);
    A.hitStop = Math.max(A.hitStop || 0, 0.11); A.cam.shake = Math.max(A.cam.shake, 0.04); A.input.rumble(0.5, 0.9, 140);
    if (A.burst) A.burst.spawn(this._p.set(s.pos.x, s.pos.y + 1.1, s.pos.z), dx / d, dz / d, 1.2, true);
    A.slowMo = Math.max(A.slowMo || 0, 0.3);
    if (A.rings) A.rings.spawn(this._p.set(s.pos.x, s.pos.y + 0.05, s.pos.z), this._up || (this._up = new V(0, 1, 0)), 1.1);
    if (A.post) A.post.pulse('memory', 0.4);
    this.parries = (this.parries || 0) + 1; this.note('parry'); if (A.keeps) A.keeps.ring();
    if (this.parries === 1) A.hud.toast('Read', '<i>You saw the stroke before it was drawn, and turned it.</i><br><small>Strike back just as one strikes, facing it, and it reels open.</small>', 6);
  }

  /** A stroke reaches him. opts.unparry: it cannot be turned (only jumped or dodged). */
  hurtPlayer(s, amount, push = 6, opts = null) {
    const A = this.app, c = A.controller;
    const unp = !!(opts && opts.unparry) || !!s.unparry;
    if (c.invulnerable) {
      A.sound.whoosh(c.pos, 0.5);
      // a perfect dodge: out of the way just as it came, a breath of slow time and an opening
      if (c.state === 'dodge' && c.stateT < 0.42 && !(this._perfectCd > 0)) {
        this._perfectCd = 0.8; c.riposteT = 1.1;
        A.slowMo = Math.max(A.slowMo || 0, 0.55); A.input.rumble(0.15, 0.6, 90);
        A.character.flash = Math.max(A.character.flash, 0.5);
        if (A.post) A.post.pulse('memory', 0.3);
        if (s.enter && s.alive) { s.flash = 1; s.ink = Math.max(s.ink, 0.3); }
        this.perfects = (this.perfects || 0) + 1;
        if (this.perfects === 1) A.hud.toast('Untouched', '<i>It drew where you had been.</i><br><small>Dodge just as a blow comes, then strike at once: the riposte lands twice as hard.</small>', 6);
      }
      return;
    }
    if (!unp && !s.enter && this.parried(s)) {                        // a thrown hatch-stroke, struck as it lands: batted away
      A.sound.clack(s.pos, 0.6); A.hitStop = Math.max(A.hitStop || 0, 0.06); A.input.rumble(0.2, 0.7, 70);
      return;
    }
    if (!unp && this.parried(s)) { this.parry(s); return; }
    if (this.graceT > 0) return;                      // just struck: a breath before the next can land
    A.player.damage(amount, 'scrawl');
    this.graceT = GRACE; this.lastHurt = amount;
    // a hard stroke knocks him off his line: a short stagger (no blow, no jump, slowed), never long enough to pin him
    const hard = amount >= 14;
    if (c.hurt) c.hurt(hard);
    this.sinceHurt = 0; this.sinceBlow = 0; c.posing = false;   // a blow breaks any pose
    const dx = c.pos.x - s.pos.x, dz = c.pos.z - s.pos.z, d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * push, 0, dz / d * push);
    A.sound.smudge(c.pos);
    A.cam.shake = Math.max(A.cam.shake, hard ? 0.1 : 0.07); A.hitStop = Math.max(A.hitStop || 0, hard ? 0.09 : 0.06); A.input.rumble(1, 0.4, hard ? 260 : 200);
    A.cam.kick(dx / d * (hard ? 0.14 : 0.09), hard ? 0.04 : 0.02, dz / d * (hard ? 0.14 : 0.09), hard ? 1.5 : 0);
    A.character.flash = Math.max(A.character.flash, 0.7);
    if (A.post) A.post.pulse('erase', 0.75);
  }

  /** He wrote through one he had already bound, after the song: it is finished, for good. */
  finish(s) {
    const A = this.app, i = this.list.indexOf(s), c = A.controller;
    leaveLife(s); s.restYaw = Math.atan2(-(s.pos.x - 1), 60 - s.pos.z);   // out toward the written land
    s.faceYaw = Math.atan2(c.pos.x - s.pos.x, c.pos.z - s.pos.z);
    s.enter('finished'); s.vel.set(0, 0, 0); s.flash = 1; s.hp = s.maxHp;
    if (this.mirrorer === s) this.mirrorer = null;
    if (!s.arena) {
      this.done[i] = [+s.pos.x.toFixed(2), +s.pos.z.toFixed(2), +s.restYaw.toFixed(3)];
      try { localStorage.setItem(DONE_KEY, JSON.stringify(this.done)); } catch (e) { /* storage unavailable */ }
    }
    this.finishedN = Object.keys(this.done).length;
    A.sound.ink(s.pos, true);
    if (A.post) A.post.pulse('memory', 0.8);
    this.note('finished');
    const n = this.finishedN, all = this.list.length;
    if (n === 1) A.hud.toast('Finished', '<i>Your line went through it a second time, and it took the ink all the way up. It is done. It will not correct itself again.</i>', 8);
    else if (n === all) A.hud.toast('All of them', '<i>Every one of them stands finished, looking out over the written land.</i>', 8);
    else A.hud.toast('Finished', `<i>${n} of ${all} finished.</i>`, 4);
    if (A.player) A.player.setFlag('finishedDraft', n);
  }

  /** Undone: he is rebuilt where he last stood on written ground, and the Drafts lose interest. */
  collapse() {
    const A = this.app, c = A.controller;
    // never stood on written ground (dropped straight in): the nearest written ground south of him
    let p = this.hasWritten ? this.written : this._p.set(c.pos.x, A.world.collision.groundHeight(c.pos.x, lineZ(c.pos.x) + 3, 40), lineZ(c.pos.x) + 3);
    // undone in a fight somewhere else (spawn()): rebuilt at the place that fight names, if it names one
    let rested = false;
    for (const a of this.arenas) if (a.alarm > 0 && a.rebuild) { p = this._p.set(a.rebuild.x, a.rebuild.y, a.rebuild.z); rested = true; break; }
    for (const a of this.arenas) a.alarm = 0;
    this.rules.clear();
    A.phase.reset(A.character, c);
    c.teleport(p.x, p.y + 0.15, p.z, c.yaw); A.cam.snapTo(c, A.cam.yaw);
    A.player.heal(A.player.health.max); this.note('rebuilt');
    this.sinceHurt = 0; this.kb.set(0, 0, 0); this.calmUntil = this.time + 8;   // a breath before they notice him again
    this.alarm = 0; this.mirrorer = null;
    for (const s of this.list) if (s.alive || s.mode === 'draw') { leaveLife(s); s.enter('unsketch'); }
    if (this.sitter.alive) this.sitter.reset();
    this.strokes.length = 0;
    if (A.post) A.post.pulse('memory', 1);
    A.hud.toast('Rebuilt', rested ? '<i>You come apart, and the Bright Door’s lines draw you again where you last rested. What you fought has gone back to sleep.</i>'
      : '<i>You come apart, and the Bright Door’s lines draw you again where you last stood on written ground.</i>', 6);
  }

  update(dt, time) {
    this._perfectCd = Math.max(0, (this._perfectCd || 0) - dt);
    this.graceT = Math.max(0, (this.graceT || 0) - dt);
    const A = this.app, c = A.controller;
    this.time = time;
    this.updateArenas(dt);
    this.rules.update(dt);
    // where he last stood on written ground
    if (c.grounded && c.state === 'ground' && c.pos.z > lineZ(c.pos.x) + 0.6) { this.written.copy(c.pos); this.hasWritten = true; }
    // a blow: he is pushed back
    if (this.kb.lengthSq() > 0.01) {
      const p = this._p.copy(c.pos); p.x += this.kb.x * dt; p.z += this.kb.z * dt;
      A.world.collision.resolve(p, 0.33, 1.72, 0.2); c.pos.x = p.x; c.pos.z = p.z;
      this.kb.multiplyScalar(Math.exp(-dt * 7));
    }
    // he mends slowly when left alone (faster on written ground); the Ouren and kept lines mend him properly
    this.sinceHurt += dt; this.sinceBlow = (this.sinceBlow ?? 99) + dt;
    const P = A.player.health, written = c.pos.z > lineZ(c.pos.x) + 0.6;
    if (this.sinceHurt > 6 && P.current < P.max && P.current > 0) A.player.heal(Math.min(P.max - P.current, dt * (written ? 1.6 : 0.5)));
    this.updateStrokes(dt);
    this.updateSitting(dt);
    this.updateAlarm(dt);
    this.portraits.update(dt);
    this.updateNeighbours();
    // held at the line, with him just across it
    if (!this.seen.has('leash') && c.pos.z > lineZ(c.pos.x) + 0.4) for (const s of this.list) if (s.alive && s.near > 0.85 && s.dist < 4.5) this.note('leash');
    this.updateKept(dt);
    for (const s of this.list) {
      if (s.mode === 'finished') { s.update(dt, c, time, A.camera); continue; }
      if (s.arena && (s.mode === 'sketch' || s.mode === 'gone') && Math.abs(c.pos.x - s.home.x) + Math.abs(c.pos.z - s.home.z) > 70) continue;   // asleep and far: nothing to draw
      if (s.mode === 'gone') {
        const t = (this.goneT.get(s) || 0) + dt; this.goneT.set(s, t);
        const back = s.arena ? s.spawnOpts.respawn : 75;
        if (back != null && back !== false && t > back && Math.hypot(c.pos.x - s.home.x, c.pos.z - s.home.z) > (s.arena ? s.arena.r + 6 : 28)) { s.revive(); this.goneT.delete(s); }
      }
      s.update(dt, c, time, A.camera);
    }
    { const S = this.sitter;
      if (S.mode === 'pose' && A.player.progress.flags.sitterFelled) { S.enter('gone'); S.group.visible = false; }   // undone once, for good
      if (S.mode !== 'gone' && Math.hypot(c.pos.x - S.pos.x, c.pos.z - S.pos.z) < 70) S.update(dt, c, time, A.camera); }
    for (const st of this.margin.studies) if (Math.hypot(c.pos.x - st.pos.x, c.pos.z - st.pos.z) < 70) st.update(dt, c, time, A.camera);
    if (Math.hypot(c.pos.x - 1, c.pos.z + 50) < 80) this.crumbs.update(dt, time);
    if (this.list.some((s) => s.alive && s.act && s.act.k === 'hush')) { const R = this.margin.studies[1]; for (let i = 0; i < R.prog.length; i++) R.traced(i, dt * 0.5); }
  }

  /** He holds a pose: after a moment the hunt goes out of them and they come to draw him (life.js 'sit').
   *  When he moves, they leave their drawing where he stood and stay calm a while, finishing it in their heads. */
  updateSitting(dt) {
    const A = this.app, c = A.controller;
    this.calmT = Math.max(0, this.calmT - dt);
    const blank = c.pos.z < lineZ(c.pos.x) + 2;
    const now = c.posing && c.poseT > 0.9 && blank && this.sinceBlow > 1.5;   // a blow, not a crumb's nibble
    if (now && !this.sitting) {
      this.sitting = true; this.sitN = 0; this.drawnT = 0;
      // the hunt goes out of them: whatever they were winding up to, they let it go (a stroke already falling still falls)
      for (const d of this.list) if (d.alive && ['stalk', 'measure', 'windup', 'recover', 'redraw'].includes(d.mode)) { d.enter('life'); d.act = null; d.flash = 0.4; }
      this.alarm = Math.min(this.alarm, 0.25);
      if (this.sitter.alive && this.sitter.mode !== 'pose' && this.sitter.mode !== 'return' && !this.seen.has('sitter-pose-told')) {
        this.seen.add('sitter-pose-told');
        A.hud.toast('Not this one', '<i>The Sitter has held a pose longer than you ever will. It is not fooled.</i>', 5);
      }
    } else if (!now && this.sitting) {
      this.sitting = false;
      const n = this.list.filter((s) => s.alive && s.mode === 'life' && s.act && s.act.k === 'sit' && (s.sat || 0) > 1).length;
      if (this.drawnT > 2.5) {
        // the calm: longer the longer they drew him
        this.calmT = Math.min(24, 5 + this.drawnT * 0.7);
        const amount = Math.min(1, this.drawnT / 22);
        const P = this.portraits.leave(c.pos, c.yaw, amount);
        P.n = this.portraits.count;
        P.item = A.interactions.add({ id: 'portrait-' + P.n, position: P.pos.clone().setY(P.pos.y + 0.6), radius: 1.6, facing: false, letPose: true, prompt: 'Look at their drawing',
          onInteract: () => { A.hud.toast('Their drawing of you', `<i>${portraitText(P.amount, P.n)}</i>`, 9); A.player.setFlag('sawPortrait', 1); } });
        A.sound.scratch(c.pos, 1);
        if (P.n === 1) A.hud.toast('They drew you', '<i>When you moved, they had a drawing of you, and they left it on the ground where you stood. For a while they let you be.</i>', 7);
        this.note('portrait');
        // the ones who drew longest learn something of how a person stands, and correct themselves by it
        for (const s of this.list) {
          if ((s.sat || 0) > 5 && s.kind === 'scrawl' && !s.corr) { s.corr = { ch: ['shL', 'elL', 'wrL'], t: 0, done: false }; s.flash = 0.5; }
          s.sat = 0;
        }
        A.player.setFlag('drawn', 1);
      }
      this.sitN = 0;
      if (n === 0) this.drawnT = 0;
    }
  }

  /** What alarms them: him on blank ground near them, the arm raised near them, a blow or a shot. */
  updateAlarm(dt) {
    const c = this.app.controller;
    let nearest = 1e9;
    for (const s of this.list) if (!s.arena && (s.alive || s.mode === 'draw')) nearest = Math.min(nearest, Math.hypot(s.pos.x - c.pos.x, s.pos.z - c.pos.z));
    const blank = c.pos.z < lineZ(c.pos.x) - 0.2;
    let raise = 0;
    if (blank && nearest < 16 && !this.sitting && this.calmT <= 0) raise = 1;   // not while he sits for them, nor while they finish
    for (const e of c.events) if ((e.type === 'fire' || e.type === 'attack') && nearest < 22) raise = 1;
    if (c.armed && nearest < 12) raise = Math.max(raise, 0.5);
    if (raise > this.alarm) this.alarm = raise;
    else if (!raise || raise < this.alarm) this.alarm = Math.max(raise, this.alarm - dt * (this.sitting ? 0.7 : 1 / 16));
  }

  /** Who else is about: one of the Ouren come to the Mouth, and the moths kept off the Drafts. */
  updateNeighbours() {
    const V = this.app.village;
    this.visitor = null;
    if (V && V.people) for (const p of V.people) {
      if (!p.ready || p.inside || !p.rig || !p.rig.group.visible) continue;
      if (p.pos.z < lineZ(p.pos.x) + 9 && p.pos.z > lineZ(p.pos.x) - 1) { this.visitor = p; break; }
    }
    this.watchN = 0;
    for (const s of this.list) if (s.alive && s.mode === 'life' && s.act && s.act.k === 'watch') this.watchN++;
    const F = this.fauna;
    if (F && F.scarers) for (const s of this.list) if (s.alive) F.scarers.push({ x: s.pos.x, z: s.pos.z, r: s.kind === 'scrawl' ? 2.4 : 1.8 });
  }

  dispose() {
    for (const s of this.list) s.dispose();
    this.sitter.dispose();
    for (const s of this.margin.studies) s.dispose();
    this.margin.ruled.geometry.dispose(); this.margin.ruled.material.dispose();
    this.crumbs.dispose(); this.rules.dispose();
    if (this.fauna) this.fauna.edge = null;
  }
}
