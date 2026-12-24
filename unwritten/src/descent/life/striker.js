// The Striker: the hard fight in the round below the ruin row (plan.js ARENA).
//
// What it is (canon): the Makers did not hear their jars by guessing. Each was struck, once, at dusk, and they
// listened to what came back: settled, still sounding, blank (the ledger stone's words). This is the thing they
// struck them with: a long haft stood on its end, a cord-bound grip, and a heavy head of fired clay across the
// top, its two struck faces worn pale. Woken, it does what it was for. It strikes, and bends to listen. He has
// no chamber; struck, he gives it nothing back, so it strikes again, harder.
//
// Why not a Draft: WORLD.md's leash. A Draft cannot hold a shape on written ground and will not cross the last
// line; the stair and the low country below it are written (laid stone, Ahn-Meru's domes), so nothing drawn
// and unfinished can be down here. The guardian has to be something the Makers made and left.
//
// How it fights (numbers in strikerConfig.js, the game's combat through foe.js):
//  - It gets about by hopping on its foot (a heavy knock each time) to a haft's length from him.
//  - The stroke from above: it leans back, the head flickers as the stroke is decided (the tell), and it falls
//    forward round its foot; the head comes down a haft's length off. Step aside, dodge through it, or strike
//    just as it falls, facing it, and the stroke is turned: the head goes past him and it goes over on its
//    side, open (blows land harder, a plunge harder still) until it levers itself up again.
//  - Too close for that, it leans low to one side and swings its head round its foot at shin height: jump it
//    or dodge it.
//  - After a stroke the head lies on the floor a moment (a little open). After one that hit him it stays bent
//    toward him, listening, and then comes again harder; worn below half, it strikes twice running.
//  - Beaten, it comes down at last on its own head, and the note is clear and long. It lies listening to it,
//    and does not get up again (kept between sessions). That opens the way home (onWon).
//  - It never leaves the round. If he does, it goes back to its place and mends a little while he is gone.
//    It is set back whole when he rests or comes apart (reset()).
//  - At dusk, if he is not fighting it, it goes round the ring of stones at the edge of the round and strikes
//    each once, and bends to it after. None of them gives it anything back.

import * as THREE from 'three';
import { ARENA } from '../plan.js';
import { STRIKER as K } from './strikerConfig.js';
import { strikerThud, strikerNote, strikerDraw } from './voices.js';
import { angleDiff, clamp, clamp01, makeRng, TAU } from '../../core/math.js';
import { PLUNGE } from '../../animation/motions.js';
import { ROW, mergeSed } from '../../world/strata.js';
import { prism, rect } from '../../world/sedgen.js';
import { Heft } from '../../drafts/heft.js';

const SAVE = 'unwritten.descent.striker';
const V = THREE.Vector3;
const LIE = Math.PI / 2 - Math.atan2(K.headR - 0.07, K.haft);   // lying along the floor: the head holds that end up a little
const BACK = -0.42;                                              // leaned back for the stroke

const store = {
  get() { try { return typeof localStorage !== 'undefined' && localStorage.getItem(SAVE); } catch (e) { return null; } },
  set(v) { try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE, v); } catch (e) { /* storage unavailable */ } },
};

export class Striker {
  /** world: the built world; group: where its meshes go; ground: life/ground.js; puffs: life/puffs.js; link: foe.js */
  constructor(world, group, ground, puffs, link) {
    this.world = world; this.ground = ground; this.puffs = puffs; this.link = link;
    this.L = K.haft;
    this.home = new V(ARENA.x + 1.2, ARENA.y, ARENA.z - 0.8);
    this.F = new V().copy(this.home); this.F.y = ground.at(this.F.x, this.F.z);
    this.H = new V(); this.u = new V(0, 1, 0); this._p = new V(); this._q = new V();
    this.yaw = Math.atan2(245 - ARENA.x, -7 - ARENA.z);      // facing the way in
    this.tilt = 0; this.roll = 0; this.lift = 0; this.sway = 0;
    this.state = 'still'; this.t = 0; this.hp = K.hp; this.awake = false; this.settled = false;
    this.anger = 0; this.told = false; this.flash = 0; this.cd = 0.8; this.hopT = -1; this.hopFrom = new V(); this.hopTo = new V();
    this.sweepDir = 1; this.hitThisStroke = false; this.nightPrev = 0; this.ring = null; this.downK = 1;
    this.onWon = null; this.onNote = null; this.onToast = null; this.woke = false;
    this.rng = makeRng(4417);
    this.heft = new Heft();
    this._buildBody(group);
    this._buildRing(world, group);
    // its foot and the lower haft stand in his way (moved with it; out of the way while it lies down)
    this.shape = world.collision ? world.collision.addCylinder({ x: this.F.x, z: this.F.z, r: 0.22, y0: this.F.y - 0.2, y1: this.F.y + 1.4, walkable: false, blocksCamera: false, tag: 'striker' }) : null;
    if (store.get() === 'settled') { this.settled = true; this.state = 'settled'; this.hp = 0; this.tilt = LIE; this.roll = 0.35; this.F.y += 0.07; this.root.visible = true; }
    this._pose();
  }

  // ------------------------------------------------------------------ body
  _buildBody(group) {
    const L = this.L, R = K.headR, HL = K.headLen;
    const root = this.root = new THREE.Group(); root.name = 'descent-striker'; root.rotation.order = 'YXZ';
    const wood = new THREE.MeshStandardMaterial({ color: '#6e4b2e', roughness: 0.86 });
    const cord = new THREE.MeshStandardMaterial({ color: '#a48d66', roughness: 0.95 });
    const clay = this.clay = new THREE.MeshStandardMaterial({ color: '#ad6241', roughness: 0.72, emissive: '#ffd9a0', emissiveIntensity: 0 });
    const face = new THREE.MeshStandardMaterial({ color: '#d8b38b', roughness: 0.55 });
    const glaze = new THREE.MeshStandardMaterial({ color: '#8fbcb0', roughness: 0.28, metalness: 0.05 });
    const shoeM = new THREE.MeshStandardMaterial({ color: '#8b7b66', roughness: 0.95 });
    const dark = new THREE.MeshStandardMaterial({ color: '#2c1d15', roughness: 1 });
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; root.add(m); return m; };
    add(new THREE.BoxGeometry(0.34, 0.15, 0.3), shoeM, 0, 0.075, 0);                       // the stone shoe it stands on
    add(new THREE.CylinderGeometry(0.052, 0.068, L - 0.1, 9), wood, 0, L / 2 + 0.05, 0);     // the haft
    const ring = new THREE.TorusGeometry(0.072, 0.016, 5, 12);
    for (const y of [0.42, 0.47, 0.52, 0.57, 0.62, L - 0.42, L - 0.37]) add(ring, cord, 0, y, 0, Math.PI / 2);   // the bound grips
    add(new THREE.CylinderGeometry(R, R * 1.03, HL, 16), clay, 0, L, 0, 0, 0, Math.PI / 2);   // the head, across
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 0.014, 16), face, s * HL / 2, L, 0, 0, 0, Math.PI / 2);   // its struck faces, worn pale
    add(new THREE.CylinderGeometry(R * 1.035, R * 1.06, 0.16, 16), glaze, 0, L, 0, 0, 0, Math.PI / 2);   // a band of glaze where the haft goes through
    add(new THREE.BoxGeometry(0.16, 0.05, 0.16), dark, 0, L + R * 0.98, 0);                  // the wedge that holds the haft in it, on top
    // cracks that open in the head as it is broken (three sets)
    const crackG = new THREE.BoxGeometry(0.006, 0.008, 1);
    this.cracks = [0, 1, 2].map((k) => {
      const g = new THREE.Group(); g.visible = false; root.add(g);
      const rr = makeRng(91 + k * 7);
      for (let i = 0; i < 4; i++) {
        const a = (rr() - 0.5) * 2.2, x = (rr() - 0.5) * HL * 0.8, len = 0.12 + rr() * 0.22;
        const m = new THREE.Mesh(crackG, dark); m.scale.z = len;
        m.position.set(x, L + Math.cos(a) * R * 1.01, Math.sin(a) * R * 1.01); m.rotation.set(-a, (rr() - 0.5) * 1.2, 0);
        g.add(m);
      }
      return g;
    });
    group.add(root);
  }

  /** The ring of stones at the edge of the round: short squared stones, the gaps left where the ways come in. */
  _buildRing(world, group) {
    const C = world.collision, gaps = [Math.atan2(245 - ARENA.x, -7 - ARENA.z), Math.atan2(229 - ARENA.x, -17 - ARENA.z)];
    this.stones = []; const geos = [], rr = makeRng(5021), R = ARENA.r - 0.75;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + 0.11;
      if (gaps.some((g) => Math.abs(angleDiff(a, g)) < 0.42)) continue;
      const x = ARENA.x + Math.sin(a) * R, z = ARENA.z + Math.cos(a) * R, y = this.ground.at(x, z), h = 0.52 + rr() * 0.16;
      this.stones.push({ x, z, y, top: y + h, a });
      if (world.strata) geos.push(prism(world.strata, { outline: rect(x, z, 0.2, 0.17, a + (rr() - 0.5) * 0.3), y0: y - 0.25, y1: y + h, rowH: 0.06, row: ROW.STONE, amp: 0.02, erosion: 0.02, seed: 880 + i, dense: false }));
      if (C) C.addCylinder({ x, z, r: 0.27, y0: y - 0.3, y1: y + h, walkable: true, climbable: false, blocksCamera: false, tag: 'striker-ring' });
    }
    if (geos.length) {
      const m = new THREE.Mesh(mergeSed(geos), world.mats ? world.mats.stone : new THREE.MeshStandardMaterial({ color: '#9a8670' }));
      m.name = 'descent-striker-ring'; m.castShadow = true; m.receiveShadow = true; group.add(m);
    }
  }

  // ------------------------------------------------------------------ what the game asks of it
  get alive() { return !this.settled && this.state !== 'settle'; }
  get open() { return this.state === 'over' ? K.over.open : (this.state === 'down' || this.state === 'listen') ? K.open.down : 1; }

  /** A blow (or a ray) from him. Returns true when it connected (foe.js passes this to main.js). */
  struck(p, dx, dz, power, ray = false) {
    if (!this.alive) return false;
    if (!ray && this._distToBody(p) > K.reachR) return false;
    const c = this.link.controller;
    let k = this.open;
    if (this.state === 'over' && c && c.state === 'attack' && c.attackIndex === PLUNGE) k *= K.plungeK;
    this.hp -= (ray ? 1.6 * power / 2.2 : power) * k;
    this.flash = 1; this.heft.blow(this.yaw, dx, dz, power);
    this._chips(p, dx, dz, power);
    const S = this.link.game && this.link.game.sound;
    if (S) strikerNote(S, p, this._nearHead(p) ? 104 + this.rng() * 10 : 70, 0);
    this._cracks();
    if (!this.awake) this.wake();
    if (this.hp <= 0.05) { this.hp = 0; this.link.felled(); this.enter('settle'); return true; }
    // met during its tell by a blow that lands first: read, and turned, the same as a parry
    if (!ray && (this.state === 'wind' || this.state === 'refall') && this.told && this.link.blowAt >= this.toldAt - 0.05 && this.link.blowFresh) { this.link.parryFeel(this.H); this.turned(); return true; }
    // a heavy blow before the tell knocks it out of the stroke
    if (!ray && this.state === 'wind' && !this.told && power >= 3) { this.enter('lever'); this.cd = 0.6; }
    return true;
  }

  /** How far a fist at p is from it: across the ground to the haft (foot to head) or the head, for a fist at any
   *  height from the floor to a little above its top (a blow goes down to it as readily as across). */
  _distToBody(p) {
    if (p.y < this.y0 - 0.3 || p.y > this.top + 1.4) return Infinity;
    const F = this.F, H = this.H, ex = H.x - F.x, ez = H.z - F.z, L2 = ex * ex + ez * ez;
    const t = L2 > 1e-6 ? clamp(((p.x - F.x) * ex + (p.z - F.z) * ez) / L2, 0, 1) : 0;
    const d1 = Math.hypot(p.x - F.x - ex * t, p.z - F.z - ez * t);
    const d2 = Math.hypot(p.x - H.x, p.z - H.z) - K.headR - 0.1;
    // standing up, only the lower haft is in reach of a fist (the head is over his head)
    if (this.tilt < 0.6 && Math.abs(this.roll) < 0.6 && p.y > F.y + 2.0) return Infinity;
    return Math.min(d1, d2);
  }
  _nearHead(p) { return Math.hypot(p.x - this.H.x, p.y - this.H.y, p.z - this.H.z) < K.headR + 0.45; }

  _cracks() { const f = this.hp / K.hp; this.cracks[0].visible = f < 0.72; this.cracks[1].visible = f < K.hurtHalf; this.cracks[2].visible = f < 0.2; }
  _chips(p, dx, dz, power) { if (this.puffs) this.puffs.spawn(p.x, p.y, p.z, 4 + Math.min(6, power * 2) | 0, 0.9, dx * 0.6, dz * 0.6, 0.9); }

  wake() {
    if (this.awake || !this.alive) return;
    this.awake = true; this.ring = null; this.cd = 0.9;
    if (this.state === 'still' || this.state === 'home' || this.state === 'tap' || this.state === 'round') { this.tapped = false; this.hopT = -1; this.lift = 0; this.enter(Math.abs(this.tilt) > 0.05 ? 'lever' : 'hunt'); }
    const S = this.link.game && this.link.game.sound; if (S) strikerDraw(S, this.F);
    if (!this.woke) { this.woke = true; if (this.onToast) this.onToast('wake'); }
  }

  /** Set back whole at its place (he rested, or came apart). Not once it has settled. */
  reset() {
    if (this.settled) return;
    this.hp = K.hp; this.awake = false; this.anger = 0; this.ring = null; this.hopT = -1; this.lift = 0;
    this.F.copy(this.home); this.F.y = this.ground.at(this.F.x, this.F.z);
    this.yaw = Math.atan2(245 - ARENA.x, -7 - ARENA.z); this.tilt = 0; this.roll = 0;
    this._cracks(); this.enter('still'); this._pose();
  }

  enter(s) { this.state = s; this.t = 0; if (s !== 'fall') this.told = false; }

  turned() {
    this.enter('over'); this.hitThisStroke = true; this.roll = this.roll || 0.3 * (this.rng() < 0.5 ? -1 : 1);
    this._note('striker-turned', 14);
    const S = this.link.game && this.link.game.sound; if (S) { strikerNote(S, this.H, 92, 0); strikerThud(S, this.F, 1.2); }
    if (this.puffs) this.puffs.spawn(this.H.x, this.H.y, this.H.z, 10, 0.8, 0, 0, 1.2);
  }

  _note(id, r = 16) { if (this.onNote) this.onNote(id, this.F.x, this.F.z, r); }

  // ------------------------------------------------------------------ per frame
  /** ctx: the Descent's update context; returns nothing. Cheap when far or settled. */
  update(dt, ctx) {
    const P = ctx.pos, c = ctx.c;
    this.flash = Math.max(0, this.flash - dt * 4);
    this.cd = Math.max(0, this.cd - dt);
    const dIn = Math.hypot(P.x - ARENA.x, P.z - ARENA.z), inRound = dIn < ARENA.r - 0.4 && Math.abs(P.y - ARENA.y) < 3;
    const dusk = this.nightPrev < 0.5 && ctx.night >= 0.5; this.nightPrev = ctx.night;
    if (this.settled) { if (dIn < 30) this._settledTick(dt); return; }
    if (this.state === 'settle') { this._settle(dt); this._pose(); return; }
    if (!this.awake && inRound && dIn < ARENA.r - 1.2) this.wake();
    if (this.awake && (dIn > ARENA.r + K.leaveR || Math.abs(P.y - ARENA.y) > 5)) { this.awake = false; if (this.state === 'hunt') this.enter('home'); }
    if (!this.awake && !inRound && this.hp < K.hp) this.hp = Math.min(K.hp, this.hp + dt * K.mendPerS), this._cracks();
    if (dusk && !this.awake) { this.ring = this.stones.map((_, i) => i); this.enter('round'); }
    if (dIn > 60 && !this.awake && this.state === 'still') return;      // far off and standing: nothing to do
    this.t += dt;
    switch (this.state) {
      case 'still': this._still(dt); break;
      case 'home': this._goHome(dt); break;
      case 'round': this._round(dt, P); break;
      case 'tap': this._tap(dt, P); break;
      case 'hunt': this._hunt(dt, P, c); break;
      case 'wind': this._wind(dt, P); break;
      case 'refall': this._refall(dt, P); break;
      case 'fall': this._fall(dt, P, c); break;
      case 'down': case 'listen': this._down(dt, P); break;
      case 'lever': this._lever(dt); break;
      case 'sweepWind': this._sweepWind(dt, P); break;
      case 'spin': this._spin(dt, P, c); break;
      case 'over': this._over(dt); break;
      case 'stamp': this._stamp(dt, P, c); break;
      case 'rise': this._rise(dt); break;
    }
    this._pose(); this._weigh(dt);
  }

  _faceTo(x, z, rate, dt) { const a = Math.atan2(x - this.F.x, z - this.F.z); this.yaw += clamp(angleDiff(this.yaw, a), -rate * dt, rate * dt); }

  _still(dt) { this.sway += dt; this.tilt = 0.015 * Math.sin(this.sway * 0.7); this.roll = 0.01 * Math.sin(this.sway * 0.53 + 1); }

  /** One hop toward (x, z), no further than `len`: the foot leaves the floor and comes down with a knock. */
  _hop(dt, x, z, len) {
    const F = this.F;
    if (this.hopT < 0) {
      const dx = x - F.x, dz = z - F.z, d = Math.hypot(dx, dz); if (d < 0.05) return true;
      const s = Math.min(len, d) / d;
      this.hopFrom.copy(F); this.hopTo.set(F.x + dx * s, F.y, F.z + dz * s);
      // never out of the round, never into a stone
      const ax = this.hopTo.x - ARENA.x, az = this.hopTo.z - ARENA.z, ar = Math.hypot(ax, az), lim = ARENA.r - 1.0;
      if (ar > lim) { this.hopTo.x = ARENA.x + ax / ar * lim; this.hopTo.z = ARENA.z + az / ar * lim; }
      const W = this.world.collision;
      if (W) {
        // out of the stones (not against its own foot, and not held to his bounds: those are for him)
        const sh = this.shape, sx = sh ? sh.x : 0, bounds = W.bounds; if (sh) sh.x = 1e6; W.bounds = null;
        const q = this._q.set(this.hopTo.x, F.y + 0.3, this.hopTo.z); W.resolve(q, 0.3, 2.4, 0.1); this.hopTo.x = q.x; this.hopTo.z = q.z;
        if (sh) sh.x = sx; W.bounds = bounds;
      }
      this.hopTo.y = this.ground.at(this.hopTo.x, this.hopTo.z);
      this.hopT = 0;
    }
    const D = K.hop.dur; this.hopT += dt;
    const u = clamp01(this.hopT / D);
    this.F.lerpVectors(this.hopFrom, this.hopTo, u);
    this.lift = Math.sin(u * Math.PI) * K.hop.lift; this.tilt = 0.1 * Math.sin(u * Math.PI);
    if (u >= 1) {
      this.hopT = -1; this.lift = 0; this.tilt = 0;
      const S = this.link.game && this.link.game.sound; if (S) strikerThud(S, this.F, 0.8);
      if (this.puffs) this.puffs.spawn(this.F.x, this.F.y + 0.05, this.F.z, 5, 0.45, 0, 0, 0.9);
      return true;
    }
    return false;
  }

  _goHome(dt) {
    this._faceTo(this.home.x, this.home.z, 3, dt);
    if (this.hopT >= 0 || this.t > K.hop.every) {
      if (this._hop(dt, this.home.x, this.home.z, K.hop.len)) { this.t = 0; if (Math.hypot(this.F.x - this.home.x, this.F.z - this.home.z) < 0.1) this.enter('still'); }
    }
  }

  // the dusk round: to each stone in turn, strike it once, bend to it
  _round(dt, P) {
    if (!this.ring || !this.ring.length) { this.ring = null; this.enter('home'); return; }
    const s = this.stones[this.ring[0]], reach = this._reachTo(s.top + K.headR);
    const ax = ARENA.x + Math.sin(s.a) * (ARENA.r - 0.75 - reach), az = ARENA.z + Math.cos(s.a) * (ARENA.r - 0.75 - reach);
    this._faceTo(s.x, s.z, 3, dt);
    if (this.hopT >= 0 || this.t > K.hop.every * 1.2) {
      if (this._hop(dt, ax, az, K.hop.len)) { this.t = 0; if (Math.hypot(this.F.x - ax, this.F.z - az) < 0.08) { this.tapS = s; this.enter('tap'); } }
    }
  }
  _tap(dt, P) {
    const s = this.tapS; this._faceTo(s.x, s.z, 4, dt);
    const th = Math.acos(clamp((s.top + K.headR - this.F.y) / this.L, -1, 1));
    if (this.t < 0.6) this.tilt = BACK * 0.5 * Math.sin(this.t / 0.6 * Math.PI * 0.5);
    else if (this.t < 0.9) { const u = (this.t - 0.6) / 0.3; this.tilt = BACK * 0.5 + (th - BACK * 0.5) * u * u; }
    else if (!this.tapped) {
      this.tapped = true; this.tilt = th;
      const S = this.link.game && this.link.game.sound; if (S) strikerNote(S, this.H, 120 + this.ring.length * 9, 0.05);
      if (this.puffs) this.puffs.spawn(this.H.x, this.H.y - K.headR, this.H.z, 3, 0.3);
      this._note('striker-dusk', 22);
    } else if (this.t < 2.0) this.tilt = th;                              // bent to it, listening; nothing comes back
    else if (this.t < 2.8) this.tilt = th * (1 - (this.t - 2.0) / 0.8);
    else { this.tilt = 0; this.tapped = false; this.ring.shift(); this.enter('round'); }
  }

  /** Lean at which the head's axis is at height y, and how far off that puts it. */
  _reachTo(y) { const ct = clamp((y - this.F.y) / this.L, -1, 1); return this.L * Math.sqrt(1 - ct * ct); }

  _hunt(dt, P, c) {
    const F = this.F, dx = P.x - F.x, dz = P.z - F.z, d = Math.hypot(dx, dz);
    if (this.hopT < 0) { this._faceTo(P.x, P.z, 3.2, dt); this.tilt *= Math.exp(-dt * 8); }
    const on = this._stoneAt(P.x, P.z, 0.5), up = on && P.y > on.top - 0.2 ? on : null;               // (up on a stone of the ring: the head comes down on that)
    const reach = this._reachTo((up ? up.top : this.ground.at(P.x, P.z)) + K.headR), hurt = this.hp < K.hp * K.hurtHalf;
    const fromC = Math.hypot(F.x - ARENA.x, F.z - ARENA.z);
    this.hugT = d < 1.7 ? (this.hugT || 0) + dt : 0;
    if (this.hopT < 0 && this.cd <= 0) {
      // close in under the stroke: the sweep, if there is room for it
      if (d < 1.7 && (this.hugT > K.stamp.hug || (this.lastClose === 'sweep' && this.rng() < 0.6))) { this.lastClose = 'stamp'; this.hugT = 0; this.enter('stamp'); return; }
      if (d < 1.7 && fromC < ARENA.r - 0.75 - this.L - 0.45) { this.lastClose = 'sweep'; this.sweepDir = angleDiff(this.yaw, Math.atan2(dx, dz)) > 0 ? 1 : -1; this.enter('sweepWind'); return; }
      // a haft's length off, facing him, and the head would come down clear of the stones: the stroke
      if (Math.abs(d - reach) < 0.5 && Math.abs(angleDiff(this.yaw, Math.atan2(dx, dz))) < 0.35 && this._clearAt(F.x + dx / d * reach, F.z + dz / d * reach, up)) {
        this.enter('wind'); this._note('striker-first', 18);
        const S = this.link.game && this.link.game.sound; if (S) strikerDraw(S, this.F);
        return;
      }
    }
    // otherwise hop to a haft's length from him (or away, if he is under it and there is no room to sweep)
    const every = hurt ? K.hop.everyHurt : K.hop.every;
    if (this.hopT >= 0 || this.t > every) {
      let tx = ARENA.x, tz = ARENA.z;
      if (d < 1.7) { tx = F.x + (ARENA.x - F.x) * 0.3 - dx / (d || 1) * 0.6; tz = F.z + (ARENA.z - F.z) * 0.3 - dz / (d || 1) * 0.6; }   // back off toward the middle
      else { tx = F.x + dx / d * (d - reach); tz = F.z + dz / d * (d - reach); }
      if (this._hop(dt, tx, tz, K.hop.len)) this.t = 0;
    }
  }

  /** The stone of the ring at (x, z), within r of its middle. */
  _stoneAt(x, z, r) { for (const s of this.stones) if (Math.hypot(x - s.x, z - s.z) < r) return s; return null; }
  /** The head can come down at (x, z): inside the round and clear of the stones (but for the one he is up on). */
  _clearAt(x, z, up = null) {
    if (Math.hypot(x - ARENA.x, z - ARENA.z) > ARENA.r - 0.45) return false;
    for (const s of this.stones) if (s !== up && Math.hypot(x - s.x, z - s.z) < K.headLen / 2 + 0.3) return false;
    return true;
  }

  _wind(dt, P) {
    const hurt = this.hp < K.hp * K.hurtHalf, W = hurt ? K.overhead.windHurt : K.overhead.wind, u = clamp01(this.t / W);
    if (u < K.overhead.tellAt) this._faceTo(P.x, P.z, 2.6, dt);
    else if (!this.told) { this.told = true; this.toldAt = this.link.clock; this.flash = 1; const S = this.link.game && this.link.game.sound; if (S && S.tick) S.tick(this.H, 3); }
    this.tilt = BACK * Math.sin(u * Math.PI * 0.5);
    if (u >= 1) this._startFall(BACK);
  }
  _startFall(from) {
    this.fallFrom = from; this.hitThisStroke = false;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    let th = Math.acos(clamp(K.headR / this.L, 0, 1));
    for (let i = 0; i < 2; i++) { const r = this.L * Math.sin(th), x = this.F.x + fx * r, z = this.F.z + fz * r, s = this._stoneAt(x, z, 0.45), g = s ? s.top : this.ground.at(x, z); th = Math.acos(clamp((g + K.headR - this.F.y) / this.L, -1, 1)); }
    this.fallTo = th; const told = this.told; this.enter('fall'); this.told = told;
  }
  _fall(dt, P, c) {
    const D = this.refalling ? 0.24 : K.overhead.fall, u = clamp01(this.t / D);
    this.tilt = this.fallFrom + (this.fallTo - this.fallFrom) * u * u;
    if (u < 1) return;
    this.refalling = false;
    this._pose();
    const H = this.H, S = this.link.game && this.link.game.sound;
    if (S) strikerNote(S, H, 98, 0);
    if (this.puffs) this.puffs.spawn(H.x, H.y - K.headR * 0.8, H.z, 9, 0.9, 0, 0, 1.2);
    const G = this.link.game; if (G && G.cam && Math.hypot(P.x - H.x, P.z - H.z) < 9) G.cam.shake = Math.max(G.cam.shake, 0.06);
    if (G && G.rings) G.rings.spawn(this._p.set(H.x, H.y - K.headR + 0.03, H.z), this._q.set(0, 1, 0), K.overhead.shockR);
    const dh = Math.hypot(P.x - H.x, P.z - H.z), grounded = c ? c.state !== 'air' && P.y - this.ground.at(P.x, P.z) < 0.35 : true;
    let res = null;
    if (dh < K.overhead.hitR && P.y < H.y + 1.4) res = this.link.hurt(H, K.overhead.dmg * (1 + this.anger), K.overhead.push, this._mid(), this.toldAt);
    else if (dh < K.overhead.shockR && grounded) res = this.link.hurt(H, K.overhead.shockDmg, 3, null);
    if (res === 'parried') { this.turned(); return; }
    if (res === 'hit' && dh < K.overhead.hitR) { this.anger = Math.min(K.listen.angerMax, this.anger + K.listen.angerStep); this.enter('listen'); this._note('striker-listen', 14); return; }
    this.enter('down');
  }
  _refall(dt, P) {
    // worn below half: it levers half up and comes down again at once, turned toward him
    const u = clamp01(this.t / 0.42);
    this.tilt = this.fallTo + (0.55 - this.fallTo) * Math.sin(u * Math.PI * 0.5);
    this._faceTo(P.x, P.z, 3.4, dt);
    if (u > 0.55 && !this.told) { this.told = true; this.toldAt = this.link.clock; this.flash = 1; const S = this.link.game && this.link.game.sound; if (S && S.tick) S.tick(this.H, 3); }
    if (u >= 1) { this.refalling = true; this._startFall(this.tilt); }
  }
  _down(dt, P) {
    const listen = this.state === 'listen', D = listen ? K.listen.dur : K.overhead.lie;
    if (listen) { this.tilt = this.fallTo - 0.04 * Math.abs(Math.sin(this.t * 3)); }   // bent to him, the head lifting a hair off the floor
    if (this.t >= D) {
      const hurt = this.hp < K.hp * K.hurtHalf;
      if (hurt && !this.didRefall && Math.hypot(P.x - this.F.x, P.z - this.F.z) < this.L + 1.2) { this.didRefall = true; this.enter('refall'); return; }
      this.didRefall = false; this.enter('lever'); this.cd = listen ? 0.1 : 0.45 + this.rng() * 0.5;
    }
  }
  _lever(dt) {
    if (this.t === dt) { this.levFrom = this.tilt; this.levRoll = this.roll; }
    const u = clamp01(this.t / K.overhead.lever), e = 1 - (1 - u) * (1 - u);
    this.tilt = this.levFrom * (1 - e); this.roll = this.levRoll * (1 - e);
    if (u >= 1) { this.tilt = 0; this.roll = 0; this.enter(this.awake ? 'hunt' : 'home'); }
  }
  _sweepWind(dt, P) {
    const u = clamp01(this.t / K.sweep.wind), rmax = Math.acos(clamp(K.sweep.height / this.L, 0, 1));
    this.roll = this.sweepDir * rmax * Math.sin(u * Math.PI * 0.5);
    if (u > K.sweep.tellAt && !this.told) { this.told = true; this.toldAt = this.link.clock; this.flash = 1; const S = this.link.game && this.link.game.sound; if (S) strikerDraw(S, this.F); }
    if (u >= 1) { this.hitThisStroke = false; this.prevB = this._headBearing(); this.enter('spin'); this.told = true; }
  }
  /** The middle of the haft: what he has to be facing to read a stroke. */
  _mid() { return this._p.set(this.cx, this.F.y + this.u.y * this.L * 0.45, this.cz); }
  _headBearing() { return Math.atan2(this.H.x - this.F.x, this.H.z - this.F.z); }
  _spin(dt, P, c) {
    const rate = K.sweep.turns * TAU / K.sweep.spin;
    this.yaw -= this.sweepDir * rate * dt;
    this._pose();
    const b = this._headBearing(), pb = Math.atan2(P.x - this.F.x, P.z - this.F.z), d = Math.hypot(P.x - this.F.x, P.z - this.F.z);
    const swept = angleDiff(this.prevB, b), toHim = angleDiff(this.prevB, pb);
    const over = (Math.sign(toHim) === Math.sign(swept) && Math.abs(toHim) <= Math.abs(swept) + 0.02) || Math.abs(angleDiff(b, pb)) < 0.22;
    if (!this.hitThisStroke && d > K.sweep.r0 && d < K.sweep.r1 && over) {
      const above = P.y - this.ground.at(P.x, P.z);
      if (above < K.sweep.height - 0.1 || (c && c.state !== 'air' && above < 0.3)) {
        this.hitThisStroke = true;
        const res = this.link.hurt(this.H, K.sweep.dmg * (1 + this.anger), K.sweep.push, this._mid(), this.toldAt);
        if (res === 'parried') { this.turned(); return; }
        if (res === 'hit') { const S = this.link.game && this.link.game.sound; if (S) strikerNote(S, this.H, 86, 0); }
      }
    }
    this.prevB = b;
    if (this.t >= K.sweep.spin) { this.enter('lever'); this.cd = 0.5; }
  }
  /** Under it too long: up on its foot, and down, and the floor jumps round it. */
  _stamp(dt, P, c) {
    const T = K.stamp, S = this.link.game && this.link.game.sound;
    if (this.t < T.wind) {
      const u = this.t / T.wind; this.lift = T.lift * Math.sin(u * Math.PI * 0.5); this.tilt = -0.05 * u;
      if (u > T.tellAt && !this.told) { this.told = true; this.toldAt = this.link.clock; this.flash = 1; if (S && S.tick) S.tick(this.F, 3); }
    } else if (this.t < T.wind + T.drop) { const u = (this.t - T.wind) / T.drop; this.lift = T.lift * (1 - u * u); }
    else if (!this.stamped) {
      this.stamped = true; this.lift = 0; this.tilt = 0;
      if (S) { strikerThud(S, this.F, 1.6); strikerNote(S, this.F, 62, 0); }
      if (this.puffs) this.puffs.spawn(this.F.x, this.F.y + 0.05, this.F.z, 14, 1.2, 0, 0, 1.1);
      const G = this.link.game; if (G && G.rings) { G.rings.spawn(this._p.set(this.F.x, this.F.y + 0.04, this.F.z), this._q.set(0, 1, 0), T.r); G.rings.spawn(this._p, this._q, T.r * 0.55); }
      if (G && G.cam && Math.hypot(P.x - this.F.x, P.z - this.F.z) < 10) G.cam.shake = Math.max(G.cam.shake, 0.1);
      const d = Math.hypot(P.x - this.F.x, P.z - this.F.z), above = P.y - this.ground.at(P.x, P.z);
      if (d < T.r && above < 0.3 && (!c || c.state !== 'air')) this.link.hurt(this.F, T.dmg * (1 + this.anger * 0.5), T.push, null);
    } else if (this.t > T.wind + T.drop + T.rec) { this.stamped = false; this.enter('hunt'); this.cd = 0.3; }
  }
  _over(dt) {
    // over on its side along the floor: the foot comes up off it
    const u = clamp01(this.t / 0.35);
    this.tilt = this.tilt + (LIE - this.tilt) * Math.min(1, dt * 12); this.lift = 0.07 * u;
    if (this.t >= K.over.dur) this.enter('rise');
  }
  _rise(dt) {
    if (this.t === dt) { this.levFrom = this.tilt; this.levRoll = this.roll; }
    const u = clamp01(this.t / K.over.lever), e = u * u * (3 - 2 * u);
    this.tilt = this.levFrom * (1 - e); this.roll = this.levRoll * (1 - e); this.lift = 0.07 * (1 - e);
    if (u >= 1) { this.tilt = 0; this.roll = 0; this.lift = 0; this.enter('hunt'); this.cd = 0.5; const S = this.link.game && this.link.game.sound; if (S) strikerThud(S, this.F, 1); }
  }

  /** Beaten: it rights itself, stands a moment, and comes down on its own head. */
  _settle(dt) {
    this.t += dt;
    if (this.t === dt) { this.levFrom = this.tilt; this.levRoll = this.roll; this.setYaw = this.yaw; this.awake = false; }
    if (this.t < 0.7) { const e = clamp01(this.t / 0.7); this.tilt = this.levFrom * (1 - e); this.roll = this.levRoll * (1 - e); this.lift = Math.max(0, this.lift - dt); }
    else if (this.t < 1.6) { this.tilt = 0.03 * Math.sin((this.t - 0.7) * 9); this.roll = 0.04 * Math.sin((this.t - 0.7) * 7); }
    else if (this.t < 2.05) { const u = (this.t - 1.6) / 0.45; this.tilt = LIE * u * u; this.roll = 0.35 * u; }
    else if (!this.settled) {
      this.tilt = LIE; this.roll = 0.35; this.lift = 0.07; this.settled = true; store.set('settled');
      this._pose();
      const S = this.link.game && this.link.game.sound; if (S) strikerNote(S, this.H, 110, 1);
      if (this.puffs) this.puffs.spawn(this.H.x, this.H.y, this.H.z, 14, 0.7, 0, 0, 1.6);
      this._note('striker-settled', 30);
      if (this.onWon) this.onWon();
    }
  }
  _settledTick(dt) { this.sway += dt; if (this.flash > 0) this._pose(); }

  /** Its weight, on top of the pose: it rocks on its foot when it is struck or lands, and its head bounces when it comes down (drawn only). */
  _weigh(dt) {
    const H = this.heft, r = this.root, s = this.state, was = H.state, hop = this.hopT >= 0;
    if (H.changed(s)) {
      if ((s === 'down' || s === 'listen') && was === 'fall') { H.add(0, 0, -1.9); H.add(1, 0, 0.5 * (this.yaw % 1 > 0.5 ? 1 : -1)); }   // the head jumps off the floor and drops back
      else if (s === 'over') { H.add(0, -0.04, -1.1); H.add(2, 0.05, 1.6); H.landed = false; }
      else if (s === 'hunt' && (was === 'lever' || was === 'rise')) { H.add(0, 0, -1.0); H.add(1, 0, 0.35); }                       // hauled upright, and past it
      else if (s === 'lever' && was === 'spin') H.add(1, 0, this.sweepDir * 0.8);
    }
    if (H.hop && !hop) H.add(0, 0, 0.6);
    H.hop = hop;
    if (s === 'over' && !H.landed && this.t > 0.26) { H.landed = true; H.add(0, 0, -1.7); H.add(2, 0, -0.9); }                       // its side meets the floor
    if (s === 'stamp' && this.stamped && !H.stamped) { H.add(0, 0, 0.7); H.add(1, 0, 0.6); }
    H.stamped = s === 'stamp' && this.stamped;
    H.step(dt);
    let p = H.pitch, z = H.roll;
    if (s === 'wind') p += 0.13 * Math.sin(Math.PI * clamp01(this.t / 0.24));                                                       // it dips at him before it goes back
    if (this.u.y < 0.35) { p = -Math.abs(p); z *= 0.3; }                                                                            // on the floor it can only come up off it
    else if (this.u.y > 0.9) r.position.y += 0.15 * Math.min(0.3, Math.abs(p) + Math.abs(z));                                       // up on the edge of its shoe
    r.rotation.x += p; r.rotation.z += z; r.rotation.y += H.twist * 0.6;
  }

  // ------------------------------------------------------------------ pose
  _pose() {
    const r = this.root, F = this.F;
    r.position.set(F.x, F.y + this.lift, F.z); r.rotation.set(this.tilt, this.yaw, this.roll);
    // the haft's direction (YXZ: yaw, then lean forward, then lean to the side) and the head on top of it
    const ct = Math.cos(this.tilt), st = Math.sin(this.tilt), cr = Math.cos(this.roll), sr = Math.sin(this.roll), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const ux = -sr * cy + cr * st * sy, uy = cr * ct, uz = sr * sy + cr * st * cy;
    this.u.set(ux, uy, uz);
    this.H.set(F.x + ux * this.L, F.y + this.lift + uy * this.L, F.z + uz * this.L);
    // laid low, the head rests on the floor and the foot comes up off it rather than the head going into it
    if (uy < 0.35) {
      const g = this.ground.at(this.H.x, this.H.z) + K.headR, lack = g - this.H.y;
      if (lack > 0) { this.lift += lack; this.H.y += lack; r.position.y += lack; }
    }
    // where blows and Focus aim: the foot while it stands or swings, out along the haft as it leans over
    const lean = clamp01((this.tilt - 0.3) / 0.5) * 0.45;
    this.cx = F.x + ux * this.L * lean; this.cz = F.z + uz * this.L * lean;
    this.y0 = Math.min(F.y, this.H.y - K.headR) - 0.1; this.top = Math.max(F.y + 0.3, this.H.y + K.headR);
    this.clay.emissiveIntensity = this.flash * 0.35;
    const sh = this.shape;
    if (sh) {
      const up = this.tilt < 0.6 && !this.settled && this.state !== 'over' && this.state !== 'settle';
      const x = up ? F.x : 1e6, z = up ? F.z : 1e6;
      if (sh.x !== x || sh.z !== z) { sh.x = x; sh.z = z; sh.y0 = F.y - 0.2; sh.y1 = sh.yMax = F.y + 1.4; }
    }
  }
}

export { LIE as STRIKER_LIE };
