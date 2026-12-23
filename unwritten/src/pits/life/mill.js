// The pug-mill: the hard fight on the pit floor (plan.js ARENA, FLOOR, POOL).
//
// What it is (canon): the clay dug out of the faces was no use as it came. It was slaked in water, and then pugged:
// put through the mill, a squat barrel of fired clay with a shaft down its middle and blades on the shaft, turned
// by a crank on top. The blades cut the clay and knead it and drive it down and out of the die on the barrel's
// face as a column, close and even, fit to throw. This is the Makers' mill, woken on the floor of their pit, still
// working the wet clay there: it churns itself about the floor on what it pushes out under it, pushes out its
// columns and leaves them lying, and comes round to them later and takes them in again. The columns it made for
// the stair are stacked at the stair's foot, waiting to be carried up (work.js). It takes him for clay.
//
// Why not a Draft: WORLD.md's leash. The pit is written ground, worked by the Makers' own hands to its last face;
// nothing drawn and unfinished can hold a shape here. Whatever works its floor is something the Makers made.
//
// How it fights (numbers in millConfig.js, the game's combat through foe.js). It is read by its crank (one arm on
// top of its shaft, turning) and by what the wet floor does round it, never by a raised arm: it has none.
//  - The column: the crank slows, and stops dead with its arm pointing at him, and the die glints wet (a dry click):
//    the column is coming, straight out of the die at him, shin to hip high, further than it looks. Strike its head
//    as it comes, facing it, and it is cut clean through; the stub jams in the die and the mill chokes, open. Or
//    step off its line. A column lying on the floor in its way stops it (cover). Cut or not, what came out lies on
//    the floor after.
//  - The slap: it rocks back on its foot, the crank racing, and drops: a ring runs out over the wet floor from it.
//    Jump the ring as it reaches you (it cannot be turned). In the water the ring runs further, and twice.
//  - The slip: the crank jerks back and it coughs a gout of slip up out of its hopper at where he is. Caught in it,
//    his feet are clogged a while (slow); a dodge shakes it off. The slip lies on the floor after, and clogs whoever
//    steps in it, until the mill rolls over it and takes it in.
//  - The draw: close in, it squats, and the floor's clay runs in toward its foot in rings (in the water, the shine
//    hides them; listen for the suck). Not in the air or dodging when it draws, he is taken by the legs: held.
//  - Held: drawn in to its foot, sunk in the clay to the shins. Every time the crank's arm comes round to him the
//    clay gives a moment (a gulp); a strike or a dodge made then pulls him free and it lurches, clogged, open.
//    Struggling at the wrong moment jams the blades: the next give is a while coming. Not freed, it turns once
//    with him against it and throws him off, hard, and stands a moment (open).
//  - The rush: far off, the crank races and the knocking runs together, and it comes straight at where he was, a
//    long way, fast. Step aside. It cannot turn in a rush; after it, it is spent (open). A column lying in its way
//    it takes in, and stops.
//  - It takes in what it rolls over: a column lying on the floor (it stops to swallow it: an opening), slip.
//  - The water: in the pool it goes quicker, its slap runs further and twice, its draw reaches further, and the
//    column's tell is quicker and dimmer, under the water's shine. Out of the water it dries, and goes slower, and
//    at last will go back to the water to drink (an opening). Fight it on the dry side.
//  - The die is its weak place: a blow on its face, on the die, counts more; on the thick barrel, less.
//  - Worn low, it works faster, and a column comes twice running.
//  - It never leaves the floor. If he goes back up the ramp it goes back to its work and mends a little. It is set
//    back whole when he rests or comes apart (reset()).
//  - At dusk, if he is not on the floor, it goes into the pool and sits there through the night, the crank turning
//    slowly, soaking; at first light it comes out to work.
//  - Beaten, the knocking slows. It goes to the stack at the stair's foot and takes it in, piece by piece, then
//    turns and pushes out one last column, long and perfect, lays it on the floor by the stair, and runs down: the
//    crank stops, and it stands (kept between sessions). The stair's foot is open (onWon).

import * as THREE from 'three';
import { P, FLOOR, POOL } from '../plan.js';
import { MILL as K } from './millConfig.js';
import { STACK } from './work.js';
import { inPool } from './ground.js';
import { millGeo, crankGeo, paint, mergeGeos } from './shapes.js';
import { millKnock, millChurn, millStop, millExtrude, millSuck, millWhirr, millSlap, millCough, slipSplat, millGulp, millSwallow, millRush, millRunDown } from './voices.js';
import { angleDiff, clamp, clamp01, makeRng, TAU } from '../../core/math.js';
import { PLUNGE } from '../../animation/motions.js';
import { Heft } from '../../drafts/heft.js';

const SAVE = 'unwritten.pits.mill';
const V = THREE.Vector3;
const OPEN = { choke: K.choke.open, freed: K.freed.open, thrown: K.thrown.open, spent: K.spent.open, swallow: K.swallow.open, drink: K.drink.open, drawRec: 1.15 };
const DIE_Y = 0.52;
const AIR = { air: 1, climb: 1, held: 1, wave: 1 };

const store = {
  get() { try { const v = typeof localStorage !== 'undefined' && localStorage.getItem(SAVE); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(v) { try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
};

/** Where it stands to work the stack at the stair's foot (its face to the stack). */
const STACK_STAND = { x: STACK.x - STACK.ux * 1.75, z: STACK.z - STACK.uz * 1.75 };

export class Mill {
  /** world: the built world; group: its meshes' parent; ground: life/ground.js; puffs; link: foe.js; work: work.js */
  constructor(world, group, ground, puffs, link, work) {
    this.world = world; this.ground = ground; this.puffs = puffs; this.link = link; this.work = work;
    const h = { x: P.x - 3.2, z: P.z + 3.5 };
    this.home = new V(h.x, ground.at(h.x, h.z), h.z); this.homeYaw = Math.atan2(P.x - h.x, P.z - h.z);
    this.F = new V().copy(this.home); this.yaw = this.homeYaw;
    this.state = 'work'; this.t = 0; this.hp = K.hp; this.awake = false; this.settled = false; this.woke = false;
    this.told = false; this.toldAt = -9; this.pressed = false; this.flash = 0; this.glint = 0; this.cd = 0.8;
    this.rng = makeRng(5521); this.nightPrev = 0; this.tilt = 0; this.squat = 0; this.bob = 0; this.shudder = 0;
    this.crankA = 0; this.crankV = K.crank.rate; this.knockA = 0; this.wet = 1; this.water = false;
    this.job = null; this.grip = null; this.col = null; this.rush = null; this.slapRings = []; this.lob = null;
    this.hugT = 0; this.rushCd = 3; this.plan = 'range'; this.planT = 2; this.swallowCd = 0; this.lastStroke = ''; this.again = false; this.force = null; this.churnT = 0;
    this.onWon = null; this.onNote = null; this.onToast = null;
    this.stats = { columns: 0, cut: 0, columnHits: 0, blocked: 0, slaps: 0, slapHits: 0, lobs: 0, clogged: 0, draws: 0, grabs: 0, freed: 0, kneaded: 0, rushes: 0, rushHits: 0, swallowed: 0, drinks: 0, hits: 0, dieHits: 0 };
    this._p = new V(); this._q = new V(); this._u = new V(0, 1, 0);
    this._build(group);
    this.shape = world.collision ? world.collision.addCylinder({ x: this.F.x, z: this.F.z, r: 0.66, y0: this.F.y - 0.2, y1: this.F.y + K.height, walkable: false, climbable: false, blocksCamera: false, tag: 'pits-mill' }) : null;
    const saved = store.get();
    if (saved && saved.settled) this._restoreSettled(saved);
    this._pose();
  }

  // ------------------------------------------------------------------ body
  _build(group) {
    this.heft = new Heft(0.9);
    const root = this.root = new THREE.Group(); root.name = 'pits-mill';
    const mat = this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: '#ffe2bc', emissiveIntensity: 0 });
    const body = this.body = new THREE.Group(); root.add(body);
    const m = new THREE.Mesh(millGeo(K.R, K.height), mat); m.name = 'pits-mill-body'; m.castShadow = true; m.receiveShadow = true; body.add(m);
    const crank = this.crank = new THREE.Mesh(crankGeo(), mat); crank.name = 'pits-mill-crank'; crank.castShadow = true; crank.position.y = K.height - 0.24; body.add(crank);
    // the die's glint: the tell of the column
    this.glintMat = new THREE.MeshBasicMaterial({ color: '#fff4e0', transparent: true, opacity: 0, depthWrite: false });
    const gl = this.glintMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), this.glintMat); gl.name = 'pits-mill-glint'; gl.visible = false; gl.position.set(0, DIE_Y, K.R * 0.95 + 0.155); body.add(gl);
    // cracks in the barrel as it is worn (three sets)
    const cr = makeRng(303), sets = [[], [], []];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) {
      const a = cr() * TAU, y = 0.25 + cr() * 0.9, len = 0.14 + cr() * 0.28, g = new THREE.BoxGeometry(0.012, len, 0.012);
      g.rotateZ((cr() - 0.5) * 1.1); g.translate(0, y, K.R * 0.99); g.rotateY(a); sets[k].push(paint(g, '#1d130e', 0, k));
    }
    this.cracks = sets.map((gs, k) => { const c = new THREE.Mesh(mergeGeos(gs), mat); c.name = 'pits-mill-cracks-' + k; c.visible = false; body.add(c); return c; });
    group.add(root);
  }

  // ------------------------------------------------------------------ what the game asks of it
  get alive() { return !this.settled && this.state !== 'settle'; }
  get open() { return OPEN[this.state] || (this.state === 'column' && this.col && this.col.t > this.col.dur && !this.col.hit ? K.column.whiffOpen : 1); }
  get low() { return this.hp < K.hp * K.hurtLow; }
  get k() { return this.low ? K.fast : 1; }
  get cx() { return this.F.x; }
  get cz() { return this.F.z; }
  get y0() { return this.F.y - 0.1; }
  get top() { return this.F.y + K.height + 0.3; }
  /** A stroke is decided and coming (for the tests' scripted players, and anything that wants to read it). */
  get threat() { return this.told && (this.state === 'colWind' || this.state === 'column' || this.state === 'slapWind' || this.state === 'drawWind' || this.state === 'rushWind' || this.state === 'rush' || this.state === 'lobWind'); }
  /** While it holds him: the clay gives now (a strike or a dodge pulls him free). */
  get gripOpen() { return !!(this.grip && this.grip.open > 0 && !(this.grip.lock > 0)); }
  /** The rings of a slap running out over the floor now (for the scripted players): [{ r, x, z }]. */
  get rings() { return this.slapRings; }

  /** A blow (or a ray) from him. True when it connected (foe.js passes this to main.js). */
  struck(p, dx, dz, power, ray = false) {
    if (!this.alive) return false;
    if (!ray) {
      if (p.y < this.F.y - 0.25 || p.y > this.F.y + K.height + 0.35) return false;
      if (Math.hypot(p.x - this.F.x, p.z - this.F.z) > K.R + 0.2) return false;
    }
    const c = this.link.controller;
    // where it lands: on the die (from in front of it), or on the barrel
    const from = c ? Math.atan2(c.pos.x - this.F.x, c.pos.z - this.F.z) : Math.atan2(p.x - this.F.x, p.z - this.F.z);
    const onDie = Math.abs(angleDiff(this.yaw, from)) < K.dieHalf;
    let k = this.open * (onDie ? K.dieK : K.barrelK);
    // wet from the pool it is slick, and blows glance off it; gone dry it is brittle
    if (this.water) k *= K.water.slick; else if (this.wet < K.dry.brittle) k *= K.dry.brittleK;
    if (this.open > 1 && c && c.state === 'attack' && c.attackIndex === PLUNGE) k *= K.plungeK;
    this.hp -= (ray ? 1.6 * power / 2.2 : power) * k;
    this.flash = 1; this.stats.hits++; this.heft.blow(this.yaw, dx, dz, power * (onDie ? 1.2 : 0.8), clamp(((p.x - this.F.x) * Math.cos(this.yaw) - (p.z - this.F.z) * Math.sin(this.yaw)) * 1.4, -1, 1)); if (onDie) this.stats.dieHits++;
    if (this.puffs) this.puffs.spawn(p.x, p.y, p.z, 4 + Math.min(6, power * 2) | 0, 0.8, dx * 0.6, dz * 0.6, 0.9);
    const S = this._sound(); if (S) millKnock(S, p, onDie ? 1.2 : 0.8);
    this._cracks();
    if (!this.awake) this.wake();
    if (this.hp <= 0.05) { this.hp = 0; this.link.felled(); this._startSettle(); return true; }
    // met at the die while the column is decided, by a blow begun after the tell: cut before it is out
    if (!ray && onDie && this.state === 'colWind' && this.told && this.link.blowAt >= this.toldAt - 0.05 && this.link.blowFresh) { this.link.parryFeel(this._dieAt()); this._cut(0); return true; }
    // a heavy blow before any tell knocks it out of what it is winding
    if (!ray && power >= 3 && !this.told && (this.state === 'colWind' || this.state === 'slapWind' || this.state === 'lobWind' || this.state === 'drawWind' || this.state === 'rushWind')) { this.enter('choke'); this.chokeDur = 0.8; return true; }
    // struck at its drinking: it leaves off and turns on him
    if (this.state === 'drink' || this.state === 'drinkGo') { this.enter('hunt'); this.cd = 0.3; }
    return true;
  }

  _cracks() { const f = this.hp / K.hp; this.cracks[0].visible = f < 0.72; this.cracks[1].visible = f < K.hurtLow; this.cracks[2].visible = f < 0.18; }

  wake() {
    if (this.awake || !this.alive) return;
    this.awake = true; this.cd = 0.7; this.job = null; this.rushCd = 3;
    if (this.col) this._breakOff();
    this.enter('notice');
    const S = this._sound(); if (S) millStop(S, this.F);
    if (!this.woke) { this.woke = true; if (this.onToast) this.onToast('wake'); }
  }

  /** Set back whole where it works (he rested, or came apart). Not once it has settled. */
  reset() {
    if (this.settled) return;
    if (this.state === 'settle') { this._finishSettle(); return; }   // beaten already: it is not set back, it finishes
    if (this.grip) this._letGo();
    this.hp = K.hp; this.awake = false; this.job = null; this.col = null; this.rush = null; this.lob = null; this.slapRings.length = 0;
    this.told = false; this.flash = 0; this.glint = 0; this.cd = 0.8; this.wet = 1; this.tilt = 0; this.squat = 0; this.shudder = 0;
    this.F.copy(this.home); this.F.y = this.ground.at(this.F.x, this.F.z); this.yaw = this.homeYaw;
    this.work.out = null;
    this._cracks(); this.enter(this.nightPrev >= 0.5 ? 'soak' : 'work'); this._pose();
  }

  enter(s) { this.state = s; this.t = 0; this.told = false; this.pressed = false; }
  _note(id, r = 18) { if (this.onNote) this.onNote(id, this.F.x, this.F.z, r); }
  _sound() { return this.link.game && this.link.game.sound; }

  // ------------------------------------------------------------------ per frame
  update(dt, ctx) {
    const Pp = ctx.pos, c = ctx.c;
    this.flash = Math.max(0, this.flash - dt * 4); this.glint = Math.max(0, this.glint - dt * 2.5);
    this.cd = Math.max(0, this.cd - dt); this.rushCd = Math.max(0, this.rushCd - dt); this.swallowCd = Math.max(0, this.swallowCd - dt);
    const dP = Math.hypot(Pp.x - P.x, Pp.z - P.z), onFloor = dP < FLOOR.r + 0.35 && Math.abs(Pp.y - FLOOR.y) < 1.6;
    const dusk = this.nightPrev < 0.5 && ctx.night >= 0.5, dawn = this.nightPrev >= 0.4 && ctx.night < 0.4; this.nightPrev = ctx.night;
    this._updateLob(dt, Pp, c);
    this._updateRings(dt, Pp, c);
    if (this.settled) { if (this.flash > 0) this._pose(); return; }
    if (this.state === 'settle') { this.t += dt; this._settle(dt); this._turnCrank(dt); this._pose(); return; }
    if (!this.awake && onFloor && (c ? c.state !== 'air' || Pp.y < FLOOR.y + 0.6 : true)) this.wake();
    if (this.awake && !this.grip && (dP > FLOOR.r + K.leaveR || Pp.y > FLOOR.y + 3.2)) { this.awake = false; if (this.col) this._breakOff(); this.rush = null; this.job = null; this.enter(ctx.night >= 0.5 ? 'soak' : 'work'); }
    if (!this.awake && !onFloor && this.hp < K.hp) { this.hp = Math.min(K.hp, this.hp + dt * K.mendPerS); this._cracks(); }
    if (!this.awake && dusk && this.state === 'work') { if (this.col) this._breakOff(); this.job = null; this.enter('soak'); }
    if (!this.awake && dawn && this.state === 'soak') this.enter('work');
    const far = Math.hypot(Pp.x - this.F.x, Pp.z - this.F.z) > 75;
    if (far && !this.awake && !this.col) { this.water = inPool(this.F.x, this.F.z); return; }   // far off and idle: nothing to see
    this.t += dt; this.planT -= dt;
    this.water = inPool(this.F.x, this.F.z, 0.4);
    if (this.water) this.wet = Math.min(1, this.wet + dt * 0.6); else if (this.awake) this.wet = Math.max(0, this.wet - dt * K.dry.per);
    switch (this.state) {
      case 'work': this._work(dt); break;
      case 'soak': this._soak(dt); break;
      case 'notice': this._notice(dt, Pp); break;
      case 'hunt': this._hunt(dt, Pp, c); break;
      case 'colWind': this._colWind(dt, Pp); break;
      case 'column': this._column(dt, Pp, c); break;
      case 'slapWind': this._slapWind(dt, Pp); break;
      case 'lobWind': this._lobWind(dt, Pp, c); break;
      case 'drawWind': this._drawWind(dt, Pp, c); break;
      case 'hold': this._hold(dt, c); break;
      case 'knead': this._knead(dt, c); break;
      case 'rushWind': this._rushWind(dt, Pp); break;
      case 'rush': this._rush(dt, Pp, c); break;
      case 'swallowGo': this._swallowGo(dt); break;
      case 'swallow': this._recover(dt, K.swallow.dur, 'swallow'); break;
      case 'drinkGo': this._drinkGo(dt); break;
      case 'drink': this._recover(dt, K.drink.dur, 'drink'); break;
      case 'choke': this._recover(dt, this.chokeDur || K.choke.dur, 'choke'); break;
      case 'freed': this._recover(dt, K.freed.dur, 'freed'); break;
      case 'thrown': this._recover(dt, K.thrown.dur, 'thrown'); break;
      case 'spent': this._recover(dt, K.spent.dur, 'spent'); break;
      case 'drawRec': this._recover(dt, K.draw.rec, 'drawRec'); break;
      case 'recover': this._recover(dt, this.recDur || 0.6, 'recover'); break;
    }
    if (this.state !== 'hold' && this.state !== 'knead') this._turnCrank(dt);
    // what it rolls over it takes in: slip on the floor
    if (this.work.patches.length) this.work.eatPatches(this.F.x, this.F.z, K.R * 0.8);
    this._pose(); this._weigh(dt);
  }

  /** The crank turns at crankV; the blades inside knock once a turn. */
  _turnCrank(dt) {
    const S = this._sound();
    this.crankA += this.crankV * dt; this.knockA += Math.abs(this.crankV) * dt;
    if (this.knockA >= TAU) { this.knockA -= TAU; if (S) millKnock(S, this.F, 0.7, this.water); }
  }
  _crankTo(v, dt, rate = 6) { this.crankV += (v - this.crankV) * Math.min(1, dt * rate); }

  // ------------------------------------------------------------------ moving
  _faceTo(x, z, dt, rate = K.walk.turn) { const a = Math.atan2(x - this.F.x, z - this.F.z); this.yaw += clamp(angleDiff(this.yaw, a), -rate * dt / this.k, rate * dt / this.k); return Math.abs(angleDiff(this.yaw, a)); }

  /** Keep a point on the floor: inside its edge, out of the stack while it stands. */
  _keep(p, pad = K.R + 0.15) {
    let dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz) || 1;
    const lim = FLOOR.r - pad; if (d > lim) { p.x = P.x + dx / d * lim; p.z = P.z + dz / d * lim; }
    if (!this.work.stackDown) {
      // out of the stack (a box across the stair's foot): pushed back off its face, toward the pit
      const S = STACK, lu = (p.x - S.x) * S.ux + (p.z - S.z) * S.uz, lt = (p.x - S.x) * S.tx + (p.z - S.z) * S.tz, hu = S.hz + pad;
      if (Math.abs(lt) < S.hx + pad && Math.abs(lu) < hu) { const k = (lu < 0 ? -hu : hu) - lu; p.x += S.ux * k; p.z += S.uz * k; }
    }
    return p;
  }

  /** Churn toward (x, z), stopping `stop` short; true once there. */
  _go(dt, x, z, stop = 0.2, speed = K.walk.speed, face = true) {
    const dx = x - this.F.x, dz = z - this.F.z, d = Math.hypot(dx, dz);
    if (d <= stop + 0.02) { this.bob *= Math.exp(-dt * 8); return true; }
    const v = speed / this.k * (this.water ? K.water.speed : 1) * (this.awake && this.wet < K.dry.low ? 0.8 : 1);
    const s = Math.min(v * dt, d - stop);
    this.F.x += dx / d * s; this.F.z += dz / d * s; this._keep(this.F); this.F.y = this.ground.at(this.F.x, this.F.z);
    if (face) this._faceTo(x, z, dt);
    this.bob = Math.sin(this.crankA * 2) * 0.015;
    this.churnT -= dt; if (this.churnT <= 0) { this.churnT = 0.55; const S = this._sound(); if (S) millChurn(S, this.F, 0.7); if (this.puffs && (this.water || this.rng() < 0.5)) this.puffs.spawn(this.F.x - dx / d * 0.7, this.F.y + 0.05, this.F.z - dz / d * 0.7, this.water ? 4 : 2, this.water ? 0.6 : 0.3, 0, 0, 0.6); }
    return false;
  }

  _dieAt() { const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); return this._p.set(this.F.x + fx * (K.R + 0.15), this.F.y + DIE_Y, this.F.z + fz * (K.R + 0.15)); }

  // ------------------------------------------------------------------ its work, before he comes
  _work(dt) {
    this._crankTo(K.crank.rate * 0.6, dt, 2); this.tilt *= Math.exp(-dt * 4); this.squat *= Math.exp(-dt * 4);
    if (this.col) { this._pushOut(dt, 1.4, 2.2, null); return; }
    if (!this.job) {
      const L = this.work.lyingNear(this.F.x, this.F.z, 30);
      if (L && this.work.lying.filter((c) => !c.last).length >= 2) this.job = { kind: 'take', c: L, t: 0 };
      else if (this.rng() < 0.45) { const a = this.rng() * TAU, r = 2 + this.rng() * 6; this.job = { kind: 'push', x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r, t: 0 }; }
      else { const a = this.rng() * TAU, r = this.rng() * (FLOOR.r - 2); this.job = { kind: 'roam', x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r, t: 0 }; }
    }
    const J = this.job; J.t += dt;
    if (J.kind === 'roam') { if (this._go(dt, J.x, J.z, 0.3, K.walk.speed * 0.5) || J.t > 14) this.job = null; }
    else if (J.kind === 'push') {
      if (this._go(dt, J.x, J.z, 0.3, K.walk.speed * 0.5) || J.t > 14) {
        // face the open floor, and push a column out onto it
        const a = Math.atan2(P.x - this.F.x, P.z - this.F.z) + (this.rng() - 0.5) * 1.6;
        this._startPush(a, 1.6 + this.rng() * 1.2, 2.0); this.job = null; this._note('mill-work', 45);
      }
    } else if (J.kind === 'take') {
      const m = this.work.mid(J.c);
      if (J.c.state !== 'lying') this.job = null;
      else if (this._go(dt, m.x, m.z, 0.25, K.walk.speed * 0.5) || J.t > 16) { this._swallow(J.c, false); this.job = null; this._note('mill-work', 45); }
    }
  }
  /** At dusk: into the pool, and sits there all night, the crank turning slowly. */
  _soak(dt) {
    const tx = POOL.x + 1.2, tz = POOL.z - 0.5;
    if (this._go(dt, tx, tz, 0.3, K.walk.speed * 0.5)) { this._crankTo(0.7, dt, 1); this.squat += (0.12 - this.squat) * Math.min(1, dt * 1.5); if (this.t > 3) this._note('mill-soak', 50); }
    else this._crankTo(K.crank.rate * 0.5, dt, 2);
  }

  // ------------------------------------------------------------------ the fight
  _notice(dt, Pp) {
    this._crankTo(0, dt, 8); this.tilt *= Math.exp(-dt * 4); this.squat *= Math.exp(-dt * 4);
    const off = this._faceTo(Pp.x, Pp.z, dt, K.walk.turn * 1.5);
    if (this.t > 0.9 && off < 0.35) { this.enter('hunt'); this._note('mill-first', 24); }
  }

  _hunt(dt, Pp, c) {
    const F = this.F, dx = Pp.x - F.x, dz = Pp.z - F.z, d = Math.hypot(dx, dz);
    this._crankTo(K.crank.rate / this.k * (this.water ? 1.3 : 1), dt, 4); this.tilt *= Math.exp(-dt * 6); this.squat *= Math.exp(-dt * 6);
    const off = Math.abs(angleDiff(this.yaw, Math.atan2(dx, dz)));
    const above = Pp.y - this.ground.at(Pp.x, Pp.z), grounded = c ? !AIR[c.state] && above < 0.4 : above < 0.4;
    this.hugT = d < 1.7 ? this.hugT + dt : 0;
    // gone dry out of the water: back to drink, if he is not close
    if (!this.water && this.wet < K.dry.low && d > 3.2) { this.enter('drinkGo'); return; }
    // a column lying near it, and him not close: it goes and takes it in
    if (this.swallowCd <= 0 && d > 3.8) {
      const L = this.work.lyingNear(F.x, F.z, 4.5);
      if (L) { const m = this.work.mid(L); if (Math.hypot(Pp.x - m.x, Pp.z - m.z) > 3) { this.job = { c: L }; this.enter('swallowGo'); this.swallowCd = 5; return; } }
    }
    // what it means to do next: keep off at a column's length, or close in to draw him or slap the floor
    if (this.planT <= 0) { this.plan = this.rng() < (this.low ? 0.45 : 0.55) ? 'range' : 'close'; this.planT = 3.5 + this.rng() * 3.5; }
    // he is off the floor's edge (at the ramp's foot): it cannot come to him there, so it keeps off and pushes at him
    if (Math.hypot(Pp.x - P.x, Pp.z - P.z) > FLOOR.r + 0.4) this.plan = 'range';
    if (this.cd <= 0) {
      const f = this.force; this.force = null;
      if (f === 'column' || f === 'slap' || f === 'lob' || f === 'draw' || f === 'rush') { this._start(f); return; }
      // right against it: it draws him in, or slaps the floor
      if (d < K.draw.near && grounded && (this.plan === 'close' || this.hugT > 0.5 * this.k)) { this._start(this.lastStroke === 'draw' || this.rng() < 0.35 ? 'slap' : 'draw'); return; }
      if (d < K.slap.near && this.hugT > 1.1 * this.k) { this._start('slap'); return; }
      // in the water the floor carries a slap a long way
      if (this.water && d < K.water.slap - 1.5 && this.lastStroke !== 'slap' && this.rng() < dt * 1.2) { this._start('slap'); return; }
      // a long way off: it rushes him
      if (d > K.rush.far && this.rushCd <= 0 && off < 0.5) { this._start('rush'); return; }
      if (off < 0.35 && this.plan === 'range') {
        if (d > K.lob.min && d < K.lob.max && this.wet >= K.dry.low && this.lastStroke !== 'lob' && this.rng() < 0.3) { this._start('lob'); return; }
        if (d > K.column.min && d < K.column.near) {
          // one of its own columns lying between them: it would stop the clay; go and take it in, or close in
          const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), blk = this.work.firstLyingOnSeg(F.x + fx * K.R, F.z + fz * K.R, Pp.x, Pp.z, K.column.r);
          if (!blk) { this._start('column'); return; }
          if (blk.at < 2.2 && this.swallowCd <= 0) { this.job = { c: blk.c }; this.enter('swallowGo'); this.swallowCd = 3; return; }
          this.plan = 'close'; this.planT = 3;
        }
      }
    }
    // closes to a column's length (or right in), facing him
    const want = this.plan === 'close' ? 1.5 : 3.0;
    if (d > want + 0.3) this._go(dt, Pp.x, Pp.z, want);
    else if (d < 1.4 && this.cd > 0.25) { this._go(dt, F.x - dx / (d || 1), F.z - dz / (d || 1), 0.05, K.walk.speed * 0.6, false); this._faceTo(Pp.x, Pp.z, dt); }
    else { this.bob *= Math.exp(-dt * 8); this._faceTo(Pp.x, Pp.z, dt); }
  }

  _start(kind) {
    this.lastStroke = kind; const S = this._sound();
    if (kind === 'column') { this.stats.columns++; this.enter('colWind'); }
    else if (kind === 'slap') { this.stats.slaps++; this.enter('slapWind'); if (S) millWhirr(S, this.F); }
    else if (kind === 'lob') { this.stats.lobs++; this.enter('lobWind'); }
    else if (kind === 'draw') { this.stats.draws++; this.enter('drawWind'); }
    else if (kind === 'rush') { this.stats.rushes++; this.rushCd = K.rush.every; this.enter('rushWind'); if (S) millWhirr(S, this.F, true); }
  }

  // the column
  _colWind(dt, Pp) {
    const W = K.column.wind * this.k * (this.again ? 0.65 : 1), tell = this.water ? K.column.tellWater : K.column.tell;
    if (this.t < W - tell) { this._faceTo(Pp.x, Pp.z, dt, K.walk.turn * 1.3); this._crankTo(0.6, dt, 6); }
    else if (!this.told) {
      // the crank stops dead with its arm pointing at him, and the die glints: decided
      this.told = true; this.toldAt = this.link.clock; this.flash = 0.5; this.glint = 1; this.crankV = 0;
      this.crankA = Math.atan2(Pp.x - this.F.x, Pp.z - this.F.z) - this.yaw;
      const S = this._sound(); if (S) millStop(S, this.F, this.water);
    }
    this.squat += (0.06 - this.squat) * Math.min(1, dt * 8); this.tilt += (0.05 - this.tilt) * Math.min(1, dt * 8);
    if (this.told) this.glint = Math.max(this.glint, this.water ? 0.3 : 1);
    if (this.t >= W) { const told = this.told, at = this.toldAt; this._startPush(this.yaw, K.column.reach, K.column.fly * this.k, true); this.enter('column'); this.told = told; this.toldAt = at; }
  }
  /** Start a column out of the die along `a`, `reach` long over `dur` seconds (`atHim`: in the fight). */
  _startPush(a, reach, dur, atHim = false) {
    const fx = Math.sin(a), fz = Math.cos(a), x0 = this.F.x + fx * (K.R + 0.1), z0 = this.F.z + fz * (K.R + 0.1);
    const blk = this.work.firstLyingOnSeg(x0, z0, x0 + fx * reach, z0 + fz * reach, K.column.r);
    // a column out to the floor's edge stops against the face there
    let lim = reach; for (let s = 0.3; s <= reach; s += 0.25) { const x = x0 + fx * s, z = z0 + fz * s; if (Math.hypot(x - P.x, z - P.z) > FLOOR.r + 3 || this.ground.at(x, z) > this.F.y + 0.45) { lim = Math.max(0.3, s - 0.15); break; } }
    this.col = { a, fx, fz, x0, z0, reach: Math.min(lim, blk ? blk.at : lim), blocked: !!(blk && blk.at < lim), dur, t: 0, len: 0, hit: false, atHim };
    this.work.out = { x: x0, y: this.F.y + DIE_Y - 0.17, z: z0, yaw: a, len: 0 };
    const S = this._sound(); if (S) millExtrude(S, this.F, !atHim);
  }
  /** The column coming out: grows to its reach over its time, stands out a moment, and breaks off. */
  _pushOut(dt, hold, k, hit) {
    const C = this.col; C.t += dt;
    const u = clamp01(C.t / C.dur), e = 1 - (1 - u) * (1 - u);
    C.len = C.reach * e;
    const O = this.work.out; if (O) { O.len = C.len; O.x = C.x0; O.z = C.z0; O.y = this.F.y + DIE_Y - 0.17; }
    if (hit) hit(C);
    if (this.col !== C) return true;
    if (C.blocked && u >= 1 && !C.thud) { C.thud = true; this.stats.blocked++; this._note('mill-cover', 16); const S = this._sound(); if (S) slipSplat(S, this._p.set(C.x0 + C.fx * C.len, this.F.y + 0.4, C.z0 + C.fz * C.len)); }
    if (C.t >= C.dur + hold) { this._breakOff(); return true; }
    return false;
  }
  /** What came out breaks off at the die and lies on the floor. */
  _breakOff() {
    const C = this.col; if (!C) return; this.col = null; this.work.out = null;
    this.work.addLying(C.x0, C.z0, C.a, C.len);
  }
  _column(dt, Pp, c) {
    const C0 = this.col; if (!C0) { this.enter('recover'); return; }
    const done = this._pushOut(dt, C0.hit ? 0.3 : K.column.hold, 1, (C) => {
      if (C.hit) return;
      const ax = Pp.x - C.x0, az = Pp.z - C.z0, ahead = ax * C.fx + az * C.fz, lat = Math.abs(ax * C.fz - az * C.fx);
      const above = Pp.y - this.ground.at(Pp.x, Pp.z);
      if (ahead > -0.3 && ahead <= C.len + 0.2 && ahead < C.reach + 0.3 && lat < K.column.r + 0.33 && above < K.column.h) {
        C.hit = true;
        const at = this._q.set(C.x0 + C.fx * Math.max(0, ahead - 0.3), this.F.y + DIE_Y, C.z0 + C.fz * Math.max(0, ahead - 0.3));
        const res = this.link.hurt(at, K.column.dmg, K.column.push, at.clone(), this.toldAt);
        if (res === 'parried') { this._cut(Math.max(0.4, ahead - 0.3)); return; }
        if (res === 'hit') { this.stats.columnHits++; const S = this._sound(); if (S) slipSplat(S, at); }
      }
    });
    if (this.state !== 'column') return;
    if (done) {
      // worn low: a second one straight after, aimed afresh
      if (this.low && !this.again) { this.again = true; this.enter('colWind'); this.stats.columns++; return; }
      this.again = false; this.recDur = K.column.rec * this.k; this.enter('recover'); this.cd = 0.35 + this.rng() * 0.4;
    }
  }
  /** Its column met at its head by a blow on the tell: cut clean through, the stub jammed in the die; it chokes. */
  _cut(at) {
    this.stats.cut++; this.again = false;
    if (this.col) { this.col.len = Math.min(this.col.len || at, at || this.col.len); this._breakOff(); }
    this.chokeDur = K.choke.dur; this.enter('choke'); this.shudder = 1; this.crankV = 0;
    this._note('mill-cut', 16);
    const S = this._sound(); if (S) slipSplat(S, this._dieAt());
  }

  /** Choked, freed of him, having thrown him, spent after a rush, swallowing, drinking: open, then back at him. */
  _recover(dt, dur, kind) {
    if (kind === 'choke') { this.shudder = Math.max(0, 1 - this.t / dur); this._crankTo(0, dt, 10); this.tilt += (-0.06 - this.tilt) * Math.min(1, dt * 6); }
    else if (kind === 'freed') { this.shudder = Math.max(0, 0.6 - this.t / dur); this._crankTo(-1.2, dt, 6); }
    else if (kind === 'spent') { this._crankTo(0.4, dt, 4); this.squat += (0.1 - this.squat) * Math.min(1, dt * 5); }
    else if (kind === 'drink') { this._crankTo(1.0, dt, 3); this.tilt += (0.18 - this.tilt) * Math.min(1, dt * 3); this.wet = Math.min(1, this.wet + dt * 0.5); }
    else if (kind === 'swallow') { this._crankTo(K.crank.rate * 1.5, dt, 6); this.squat += (0.14 - this.squat) * Math.min(1, dt * 6); }
    else { this._crankTo(1.2, dt, 4); this.tilt *= Math.exp(-dt * 5); this.squat *= Math.exp(-dt * 5); }
    this.bob *= Math.exp(-dt * 8);
    if (this.t >= dur) {
      this.shudder = 0;
      if (kind === 'drink') this.wet = 1;
      this.enter(this.awake ? 'hunt' : 'work'); if (kind !== 'recover') this.cd = Math.max(this.cd, 0.3);
    }
  }

  // the slap
  _slapWind(dt, Pp) {
    const W = K.slap.wind * this.k;
    this._crankTo(K.crank.rate * 3, dt, 8);
    this.tilt += (-0.3 - this.tilt) * Math.min(1, dt * 7);
    if (this.t > W - K.slap.tell && !this.told) { this.told = true; this.pressed = true; this.toldAt = this.link.clock; this.flash = 0.4; }
    if (this.t >= W) {
      this.tilt = 0.06;
      const water = this.water, R = water ? K.water.slap : K.slap.r, y = water ? POOL.y : this.F.y;
      this.slapRings.push({ x: this.F.x, z: this.F.z, y, r: K.R, max: R, prev: K.R, t: 0, hit: false, shown: false });
      if (water) this.slapRings.push({ x: this.F.x, z: this.F.z, y, r: K.R, max: R * 0.8, prev: K.R, t: -K.slap.again, hit: false, shown: false });
      const S = this._sound(); if (S) millSlap(S, this.F, water);
      if (this.puffs) this.puffs.spawn(this.F.x, this.F.y + 0.1, this.F.z, water ? 18 : 10, water ? 1.6 : 0.9, 0, 0, 1);
      const G = this.link.game; if (G && G.cam && Math.hypot(Pp.x - this.F.x, Pp.z - this.F.z) < 10) G.cam.shake = Math.max(G.cam.shake, 0.08);
      if (water) this._note('mill-water', 16);
      this.recDur = K.slap.rec * this.k; this.enter('recover'); this.cd = 0.4;
    }
  }
  /** The slap's rings running out: each reaches him once, and he is struck unless he is off the floor then. */
  _updateRings(dt, Pp, c) {
    if (!this.slapRings.length) return;
    for (let i = this.slapRings.length - 1; i >= 0; i--) {
      const Rg = this.slapRings[i]; if (!Rg) continue; Rg.t += dt; if (Rg.t < 0) continue;   // (a ring can set him apart, and the fight back)
      if (!Rg.shown) { Rg.shown = true; this.work.ring(Rg.x, Rg.z, Rg.y, K.R, Rg.max, (Rg.max - K.R) / K.slap.speed, 1); }
      Rg.prev = Rg.r; Rg.r = Math.min(Rg.max, K.R + Rg.t * K.slap.speed);
      const d = Math.hypot(Pp.x - Rg.x, Pp.z - Rg.z);
      if (!Rg.hit && d > Rg.prev - 0.25 && d <= Rg.r + 0.25 && this.awake) {
        Rg.hit = true;
        const above = Pp.y - this.ground.at(Pp.x, Pp.z);
        if (above < K.slap.h && !(c && AIR[c.state])) { const res = this.link.hurt(this._p.set(Rg.x, Rg.y + 0.2, Rg.z), K.slap.dmg, K.slap.push, null); if (res === 'hit') this.stats.slapHits++; }
        else if (c && c.state === 'air') this._note('mill-jumped', 14);
      }
      if (Rg.r >= Rg.max && this.slapRings[i] === Rg) this.slapRings.splice(i, 1);
    }
  }

  // the slip
  _lobWind(dt, Pp, c) {
    const W = K.lob.wind * this.k;
    this._faceTo(Pp.x, Pp.z, dt);
    if (this.t < W - K.lob.tell) this._crankTo(K.crank.rate, dt, 4);
    else if (!this.told) { this.told = true; this.pressed = true; this.toldAt = this.link.clock; this.crankV = -5; const S = this._sound(); if (S) millCough(S, this.F); }
    this.tilt += (-0.12 - this.tilt) * Math.min(1, dt * 8);
    if (this.t >= W) {
      // at where he is (worn low: where he is going)
      let tx = Pp.x, tz = Pp.z;
      if (c && c.vel) { const k = K.lob.fly * (this.low ? 1 : K.lob.lead); tx += c.vel.x * k; tz += c.vel.z * k; }
      const q = this._keep(this._q.set(tx, 0, tz), 0.3); tx = q.x; tz = q.z;
      const ty = this.water && inPool(tx, tz) ? POOL.y : this.ground.at(tx, tz);
      this.lob = { x: tx, z: tz };
      this.work.throwBlob(this.F.x, this.F.y + K.height + 0.1, this.F.z, tx, ty, tz, K.lob.fly, 2.4);
      this.wet = Math.max(0, this.wet - 0.06);
      this.recDur = 0.5 * this.k; this.enter('recover'); this.cd = 0.5;
    }
  }
  _updateLob(dt, Pp, c) {
    const landed = this.work.update(dt);
    if (!landed || !this.lob) return;
    this.lob = null;
    const S = this._sound(); if (S) slipSplat(S, landed);
    if (this.puffs) this.puffs.spawn(landed.x, landed.y + 0.05, landed.z, 10, 0.9, 0, 0, 0.8);
    this.work.addPatch(landed.x, landed.z, K.lob.patchR, K.lob.patchLife);
    const d = Math.hypot(Pp.x - landed.x, Pp.z - landed.z), above = Pp.y - this.ground.at(Pp.x, Pp.z);
    if (this.awake && c && d < K.lob.r && above < 0.7 && !c.invulnerable && c.state !== 'held') {
      this.link.clog(K.lob.slowS, K.lob.slowK); this.stats.clogged++; this._note('mill-clogged', 14); if (this.stats.clogged === 1 && this.onToast) this.onToast('clogged');
    }
  }
  /** Slip on the floor clogs him while he stands in it (called every frame from life.js). */
  footing(c) {
    if (!c || !c.pos || !this.work.patches.length || AIR[c.state] || c.state === 'dodge') return;
    if (this.work.inPatch(c.pos.x, c.pos.z)) this.link.clog(K.lob.patchS, K.lob.patchK);
  }

  // the draw
  _drawWind(dt, Pp, c) {
    const W = K.draw.wind * this.k, r = this.water ? K.draw.rWater : K.draw.r;
    this._crankTo(1.0, dt, 6); this._faceTo(Pp.x, Pp.z, dt);
    this.squat += (0.16 - this.squat) * Math.min(1, dt * 8);
    // the floor's clay running in to its foot: rings closing in (under the water's shine, none to see)
    if (!this.water && (this.ringT = (this.ringT || 0) - dt) <= 0) { this.ringT = 0.2; this.work.ring(this.F.x, this.F.z, this.F.y, r + 0.6, K.R, 0.45, 0.8); }
    if (this.t > W - K.draw.tell && !this.told) { this.told = true; this.pressed = true; this.toldAt = this.link.clock; const S = this._sound(); if (S) millSuck(S, this.F, this.water); }
    if (this.t >= W) {
      const d = Math.hypot(Pp.x - this.F.x, Pp.z - this.F.z), above = Pp.y - this.ground.at(Pp.x, Pp.z);
      if (c && d < r && above < 0.4 && !AIR[c.state] && !c.invulnerable && this.awake) { this._catch(c); return; }
      if (c && d < r && c.invulnerable) this.link.hurt(this._p.set(this.F.x, this.F.y + 0.3, this.F.z), 0, 0, null);
      this.enter('drawRec'); this.cd = 0.4;
    }
  }
  _catch(c) {
    this.stats.grabs++;
    this.link.kb.set(0, 0, 0); this.link.clear();
    c.hold();
    const a = Math.atan2(c.pos.x - this.F.x, c.pos.z - this.F.z);
    this.grip = { t: 0, a, d: Math.hypot(c.pos.x - this.F.x, c.pos.z - this.F.z), lock: 0, open: 0, next: K.held.pass * (0.75 + this.rng() * 0.45), presses: 0, passes: 0, sink: 0 };
    this.enter('hold'); this.squat = 0.1;
    const S = this._sound(); if (S) millGulp(S, c.pos);
    this._note('mill-drawn', 14);
    if (this.stats.grabs === 1 && this.onToast) this.onToast('held');
  }
  /** Where he is held: at bearing a from it, d out, sunk in the clay to the shins. */
  _holdAt(G) {
    const p = this._p.set(this.F.x + Math.sin(G.a) * G.d, 0, this.F.z + Math.cos(G.a) * G.d);
    this._keep(p, 0.4); p.y = this.ground.at(p.x, p.z) - K.held.sink * G.sink + (G.open > 0 ? 0.08 : 0);
    return p;
  }
  _hold(dt, c) {
    const G = this.grip; if (!G || !c) { this.enter('hunt'); return; }
    if (c.state !== 'held') { this._letGo(); this.enter('freed'); return; }   // something else let him go (he came apart)
    G.t += dt; G.lock = Math.max(0, G.lock - dt); G.open = Math.max(0, G.open - dt);
    G.sink = Math.min(1, G.sink + dt * 3);
    G.d = Math.max(K.held.against, G.d - K.held.pull * dt);
    this._faceTo(this.F.x + Math.sin(G.a), this.F.z + Math.cos(G.a), dt, 4);
    // the crank's arm comes round to him once a pass: the clay gives (jammed, the arm stops where it is)
    const pass = K.held.pass * this.k, toHim = G.a - this.yaw;
    if (G.lock > 0) { this.crankV = 0; }
    else {
      if (G.t >= G.next) { G.next = G.t + pass; G.open = K.held.window; G.passes++; this.flash = Math.max(this.flash, 0.4); const S = this._sound(); if (S) millGulp(S, c.pos); if (this.puffs) this.puffs.spawn(c.pos.x, c.pos.y + 0.3, c.pos.z, 3, 0.4, 0, 0, 0.6); }
      this.crankA = toHim - TAU * (G.next - G.t) / pass; this.crankV = TAU / pass;
    }
    for (const e of c.events) if (e.type === 'struggle') {
      G.presses++;
      if (G.open > 0 && !(G.lock > 0)) { this._breakFree(c); return; }
      // at the wrong moment (or while they are jammed still): the blades jam, and the next give is a while coming
      // (and it draws him in the faster for it: he is kneaded the sooner)
      G.lock = K.held.miss; G.next = Math.max(G.next, G.t + K.held.miss + 0.15); G.open = 0; G.t += K.held.cost;
      const S = this._sound(); if (S) millKnock(S, this.F, 0.5);
    }
    this.squat += (0.08 - this.squat) * Math.min(1, dt * 5);
    if (G.t >= K.held.most * (this.low ? 0.85 : 1)) { this.enter('knead'); G.k0 = G.a; return; }
    G.d = Math.max(K.held.against, Math.min(G.d, K.held.against + (K.held.most - G.t) * K.held.pull));
    const p = this._holdAt(G); c.pos.set(p.x, p.y, p.z); c.vel.set(0, 0, 0); c.yaw = G.a + Math.PI;
  }
  /** Not freed: it turns once with him against it, and throws him off. */
  _knead(dt, c) {
    const G = this.grip; if (!G || !c || c.state !== 'held') { this._letGo(); this.enter('hunt'); return; }
    const u = clamp01(this.t / (K.held.knead * this.k));
    G.a = G.k0 + TAU * u * u * (3 - 2 * u); this.yaw = G.a; this.crankV = TAU * 2; this.crankA += this.crankV * dt;
    G.d = K.held.against; G.open = 0;
    const p = this._holdAt(G); c.pos.set(p.x, p.y + 0.1 * Math.sin(u * Math.PI), p.z); c.vel.set(0, 0, 0); c.yaw = G.a + Math.PI;
    if (u >= 1) {
      const fx = Math.sin(G.a), fz = Math.cos(G.a);
      this.grip = null; c.pos.y = this.ground.at(c.pos.x, c.pos.z) + 0.05;
      c.release(fx * K.held.throwV, 3.2, fz * K.held.throwV);
      this.link.hurt(this._p.set(this.F.x, this.F.y + 0.5, this.F.z), K.held.dmg, 1.5, null);
      this.stats.kneaded++;
      const S = this._sound(); if (S) slipSplat(S, c.pos);
      if (this.puffs) this.puffs.spawn(c.pos.x, c.pos.y + 0.2, c.pos.z, 10, 0.8, fx, fz, 1);
      this.enter('thrown'); this._note('mill-kneaded', 16);
    }
  }
  _breakFree(c) {
    this.stats.freed++;
    const G = this.grip, fx = Math.sin(G.a), fz = Math.cos(G.a);
    this._letGo(fx * 3.4, 3.4, fz * 3.4);
    this.enter('freed'); this.cd = 0.5; this._note('mill-free', 16);
    const S = this._sound(); if (S) millGulp(S, c.pos);
    if (this.puffs) this.puffs.spawn(c.pos.x, c.pos.y + 0.1, c.pos.z, 8, 0.7, 0, 0, 0.8);
  }
  _letGo(vx = 0, vy = 0, vz = 0) {
    const c = this.link.controller; this.grip = null;
    if (c && c.state === 'held') { c.pos.y = Math.max(c.pos.y, this.ground.at(c.pos.x, c.pos.z) + 0.02); c.release(vx, vy, vz); }
  }

  // the rush
  _rushWind(dt, Pp) {
    const W = K.rush.wind * this.k;
    this._crankTo(K.crank.rate * 4, dt, 6); this._faceTo(Pp.x, Pp.z, dt, K.walk.turn * 1.5);
    this.tilt += (0.12 - this.tilt) * Math.min(1, dt * 6); this.shudder = 0.3;
    if (this.puffs && this.rng() < dt * 12) this.puffs.spawn(this.F.x, this.F.y + 0.05, this.F.z, 2, 0.6, 0, 0, 0.6);
    if (this.t > W - 0.3 && !this.told) { this.told = true; this.pressed = true; this.toldAt = this.link.clock; const S = this._sound(); if (S) millRush(S, this.F); }
    if (this.t >= W) {
      // at where he will be as it gets there (a little short of it: a step aside still clears it)
      const c = this.link.controller, d0 = Math.hypot(Pp.x - this.F.x, Pp.z - this.F.z), lead = c && c.vel ? 0.55 * d0 / K.rush.speed : 0;
      const dx = Pp.x + (c && c.vel ? c.vel.x * lead : 0) - this.F.x, dz = Pp.z + (c && c.vel ? c.vel.z * lead : 0) - this.F.z, d = Math.hypot(dx, dz) || 1;
      this.rush = { fx: dx / d, fz: dz / d, go: 0, hit: false }; this.shudder = 0;
      this.yaw = Math.atan2(dx, dz); this.enter('rush'); this.told = true; this.pressed = true;
    }
  }
  _rush(dt, Pp, c) {
    const R = this.rush; if (!R) { this.enter('hunt'); return; }
    const v = K.rush.speed * (this.water ? K.water.speed * 0.95 : 1) * (this.low ? 1.1 : 1), s = v * dt;
    const ox = this.F.x, oz = this.F.z;
    this.F.x += R.fx * s; this.F.z += R.fz * s; this._keep(this.F); this.F.y = this.ground.at(this.F.x, this.F.z);
    const moved = Math.hypot(this.F.x - ox, this.F.z - oz); R.go += moved;
    this._crankTo(K.crank.rate * 4, dt, 6); this.bob = Math.sin(this.t * 30) * 0.025;
    if (this.puffs && this.rng() < dt * 16) this.puffs.spawn(this.F.x - R.fx * 0.7, this.F.y + 0.05, this.F.z - R.fz * 0.7, this.water ? 4 : 2, this.water ? 1.1 : 0.5, -R.fx, -R.fz, 0.7);
    // him, in its way
    const d = Math.hypot(Pp.x - this.F.x, Pp.z - this.F.z), above = Pp.y - this.ground.at(Pp.x, Pp.z);
    if (!R.hit && d < K.R + 0.45 && above < 0.9) { R.hit = true; const res = this.link.hurt(this._p.set(this.F.x, this.F.y + 0.6, this.F.z), K.rush.dmg, K.rush.push, null); if (res === 'hit') this.stats.rushHits++; }
    // a column lying in its way: it takes it in, and stops there
    const L = this.work.lyingNear(this.F.x, this.F.z, K.R * 0.7);
    if (L) { this.rush = null; this._swallow(L, true); return; }
    if (R.go >= K.rush.most || moved < s * 0.3) { this.rush = null; this.enter('spent'); }
  }

  // taking in what lies on the floor
  _swallowGo(dt) {
    const L = this.job && this.job.c; if (!L || L.state !== 'lying') { this.job = null; this.enter('hunt'); return; }
    // over the nearest part of it it can reach, and takes it in
    const n = this.work.nearestOn(L, this.F.x, this.F.z), q = this._keep(this._q.set(n.x, 0, n.z));
    if (this._go(dt, q.x, q.z, 0.25) || this.work._segD(L, this.F.x, this.F.z) < K.R * 0.9 || this.t > 4) this._swallow(L, true);
  }
  _swallow(L, fight) {
    this.work.take(L, this.F.x, this.F.z); this.stats.swallowed++; this.job = null;
    this.wet = Math.min(1, this.wet + 0.15);
    const S = this._sound(); if (S) millSwallow(S, this.F);
    this._note('mill-swallow', 18);
    this.enter('swallow');
  }

  // drinking
  _drinkGo(dt) {
    // the nearest place well in the water on the floor
    const dx = this.F.x - POOL.x, dz = this.F.z - POOL.z, d = Math.hypot(dx, dz) || 1, rr = Math.min(d, POOL.r - 2.2);
    const tx = POOL.x + dx / d * rr, tz = POOL.z + dz / d * rr;
    if (this._go(dt, tx, tz, 0.25) || this.water || this.t > 8) { this.stats.drinks++; this.enter('drink'); this._note('mill-drink', 20); }
  }

  // ------------------------------------------------------------------ beaten
  _startSettle() {
    if (this.grip) this._letGo();
    if (this.col) this._breakOff();
    this.rush = null; this.awake = false; this.job = null; this.slapRings.length = 0;
    this.last = { phase: 'stand', t: 0, all: 0 };
    this.enter('settle');
  }
  _settle(dt) {
    const L = this.last; L.t += dt; L.all += dt;
    this.tilt *= Math.exp(-dt * 3); this.shudder = 0;
    switch (L.phase) {
      case 'stand': this._crankTo(0.8, dt, 2); this.squat *= Math.exp(-dt * 3); if (L.t > 1.2) { L.phase = 'go'; L.t = 0; } break;
      case 'go': {   // to the stack at the stair's foot, slowly
        this._crankTo(1.2, dt, 2);
        const there = this._go(dt, STACK_STAND.x, STACK_STAND.z, 0.25, 1.8);
        if ((there && this._faceTo(STACK.x, STACK.z, dt, 1.2) < 0.1) || L.t > 16) { L.phase = 'take'; L.t = 0; L.next = 0; }
        break;
      }
      case 'take': {   // the stack, piece by piece, top first
        this._crankTo(K.crank.rate * 1.4, dt, 4); this.squat += (0.1 - this.squat) * Math.min(1, dt * 4);
        if (L.t >= L.next) {
          const g = this.work.nextLog();
          if (!g) { this.work.stackGone(); L.phase = 'turn'; L.t = 0; break; }
          this.work.takeLog(g, this.F.x, this.F.z); L.next = L.t + 0.32;
          if (((L.t / 0.32) | 0) % 3 === 0) { const S = this._sound(); if (S) millSwallow(S, this.F); }
        }
        if (L.all > 30) { this.work.stackGone(); L.phase = 'turn'; L.t = 0; }
        break;
      }
      case 'turn': {   // to face along the floor's edge, beside the stair
        this.squat *= Math.exp(-dt * 3); this._crankTo(1.0, dt, 2);
        const a = this._lastYaw();
        this.yaw += clamp(angleDiff(this.yaw, a), -1.0 * dt, 1.0 * dt);
        if (Math.abs(angleDiff(this.yaw, a)) < 0.03 || L.t > 5) { this.yaw = a; L.phase = 'push'; L.t = 0; this._startPush(this.yaw, 3.6, 2.2, false); }
        break;
      }
      case 'push': {   // one last column, long and even, laid on the floor by the stair
        this._crankTo(K.crank.rate, dt, 3);
        if (this.col) { const C = this.col; C.t += dt; const u = clamp01(C.t / C.dur); C.len = C.reach * u; const O = this.work.out; if (O) O.len = C.len; }
        if (L.t > 2.6) {
          const C = this.col; this.col = null; this.work.out = null;
          if (C) this.lastCol = this.work.addLying(C.x0, C.z0, C.a, C.len, true);
          L.phase = 'down'; L.t = 0; const S = this._sound(); if (S) millRunDown(S, this.F);
        }
        break;
      }
      case 'down': this.crankV *= Math.exp(-dt * 1.1); if (L.t > 3.6) { this.crankV = 0; this._done(); } break;
    }
  }
  /** Its running down cut short (he rested, or came apart, as it went): all of it done at once. */
  _finishSettle() {
    if (this.col) this._breakOff();
    this.work.stackGone();
    if (!this.lastCol) { const a = this._lastYaw(); this.lastCol = this.work.addLying(this.F.x + Math.sin(a) * (K.R + 0.1), this.F.z + Math.cos(a) * (K.R + 0.1), a, 3.6, true); this.yaw = a; }
    this._done();
  }
  /** The last column goes along the floor's edge, away from the stair (clockwise of it), beside the way home. */
  _lastYaw() { const dx = this.F.x - P.x, dz = this.F.z - P.z; return Math.atan2(-dz, dx); }
  _done() {
    this.settled = true; this.state = 'settled'; this.crankV = 0; this.squat = 0; this.tilt = 0; this.bob = 0;
    const L = this.lastCol;
    store.set({ settled: true, x: +this.F.x.toFixed(3), z: +this.F.z.toFixed(3), yaw: +this.yaw.toFixed(4), crank: +(this.crankA % TAU).toFixed(4), last: L ? [L.x, L.z, L.yaw, L.len].map((v) => +v.toFixed(3)) : null });
    this._pose();
    this._note('mill-settled', 40);
    if (this.onWon) this.onWon();
  }
  _restoreSettled(v) {
    this.settled = true; this.state = 'settled'; this.hp = 0; this.awake = false; this.crankV = 0;
    if (Number.isFinite(v.x) && Number.isFinite(v.z)) { this.F.set(v.x, 0, v.z); this.F.y = this.ground.at(v.x, v.z); }
    if (Number.isFinite(v.yaw)) this.yaw = v.yaw;
    if (Number.isFinite(v.crank)) this.crankA = v.crank;
    this.lastSaved = Array.isArray(v.last) ? v.last : null;
    this._cracks();
  }
  /** Settled in an earlier session: its work as it was left (the stack gone, the last column lying). */
  restoreWork() {
    this.work.reset(true);
    const s = this.lastSaved;
    if (s && s.every(Number.isFinite)) this.lastCol = this.work.addLying(s[0], s[1], s[2], s[3], true);
    else this.lastCol = this.work.addLying(this.F.x + Math.sin(this.yaw) * (K.R + 0.1), this.F.z + Math.cos(this.yaw) * (K.R + 0.1), this.yaw, 3.6, true);
  }

  /** Its weight, on top of the pose (drawn only): wet clay in a barrel. It rocks on its rim when it is struck, kicks
   *  back as a column leaves it, drops on to the slap as the slap lands, and choking it heaves, each heave smaller. */
  _weigh(dt) {
    const H = this.heft, s = this.state, B = this.body;
    if (H.changed(s)) {
      if (s === 'column') { H.add(0, -0.03, -1.3); H.add(3, 0.03, 0.7); }
      else if (s === 'recover' && H.was === 'slapWind') { H.add(0, 0, 0.5); H.add(3, 0.08, 1.4); }
      else if (s === 'recover' && H.was === 'lobWind') { H.add(0, 0, 1.0); H.add(3, -0.05, -1.2); }
      else if (s === 'choke') { H.add(0, -0.08, -1.6); H.add(2, 0, 1.4); H.add(3, 0.05, 1); }
      else if (s === 'spent') { H.add(0, 0.05, 1.9); H.add(3, 0.05, 0.9); }
      else if (s === 'freed') { H.add(0, 0, -1.4); H.add(1, 0, 0.9); }
    }
    H.step(dt);
    let p = H.pitch, z = H.roll, q = H.squash;
    if (s === 'slapWind') { const v = clamp01((this.t - (K.slap.wind * this.k - 0.1)) / 0.1); p += (0.06 - this.tilt) * v * v; }      // it comes down in the last tenth of the wind-up, so that it is down when the ring starts
    else if (s === 'colWind') { const v = clamp01(this.t / (K.column.wind * this.k)); q += 0.05 * v * v; p -= 0.09 * v * v; }      // it gathers behind the die
    else if (s === 'choke') { const a = this.t * 7.2, h = Math.max(0, Math.sin(a)); q += 0.1 * h * h * this.shudder; p += 0.09 * Math.sin(a - 0.8) * this.shudder; z += 0.06 * Math.sin(a * 0.5) * this.shudder; }
    else if (s === 'rush') p += 0.1;
    B.rotation.x += p; B.rotation.z = z; B.rotation.y = H.twist * 0.5;
    B.scale.set(B.scale.x + q * 0.5, B.scale.y - q, B.scale.z + q * 0.5);
    B.position.y = (Math.abs(Math.sin(B.rotation.x)) + Math.abs(z)) * K.R * 0.45;                                                   // up on its rim, not into the floor
  }

  // ------------------------------------------------------------------ pose
  _pose() {
    const r = this.root, F = this.F, sh = this.shudder ? Math.sin(this.t * 47) * 0.014 * this.shudder : 0;
    r.position.set(F.x + sh, F.y + this.bob, F.z); r.rotation.set(0, this.yaw, 0);
    this.body.rotation.set(this.tilt, 0, 0); this.body.position.y = 0; this.body.scale.set(1 + this.squat * 0.12, 1 - this.squat, 1 + this.squat * 0.12);
    this.crank.rotation.y = this.crankA;
    this.glintMat.opacity = Math.min(1, this.glint); this.glintMesh.visible = this.glint > 0.01;
    this.mat.emissiveIntensity = this.flash * 0.25;
    const s = this.shape;
    if (s && (s.x !== F.x || s.z !== F.z)) { s.x = F.x; s.z = F.z; s.y0 = F.y - 0.2; s.y1 = s.yMax = F.y + K.height; }
  }

  /** For the tests. */
  probe() { return { state: this.state, hp: this.hp, awake: this.awake, settled: this.settled, x: this.F.x, y: this.F.y, z: this.F.z, yaw: this.yaw, told: this.told, pressed: this.pressed, water: this.water, wet: this.wet, grip: !!this.grip, gripOpen: this.gripOpen, stats: { ...this.stats } }; }
}
