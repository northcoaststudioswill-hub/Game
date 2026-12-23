// Where the Striker meets the game's combat. Everything the fight asks of the rest of the game goes through
// here, so the combat part's work carries over and the merge has one file to rewire.
//
//  - Being struck: the Striker is put among the game's strikeable things (main.js tests his blows, the heavy's
//    and the plunge's shockwave and the ray against `game.cairns`, and targeting.js picks Focus and soft
//    targets from the same list; a target with `alive` counts as a foe there). A thin stand-in object goes in
//    that list and passes every blow to the Striker.
//  - Reading a stroke: the Drafts' own test (drafts.parried) when the Drafts are there, so a change to the
//    parry window there changes it here too; the same test copied below when they are not (tests, sandbox).
//  - Hurting him: the same rules as the Drafts' hurtPlayer (a dodge is untouchable, a dodge right at the
//    stroke is a perfect one and opens a riposte, a stroke read is turned), with the Striker's own sounds and
//    words, and its own push.
//
// MERGE: the combat part is building a spawn API for tougher foes in parallel. When it lands, swap the body
// of attach() for that registration and route hurt()/parried() through it; striker.js and strikerConfig.js
// need not change. Nothing in src/drafts/ is edited for this.

import * as THREE from 'three';

const V = THREE.Vector3;

export class FoeLink {
  constructor(foe = null) {
    this.foe = foe; this.game = null; this.kb = new V(); this._p = new V(); this._up = new V(0, 1, 0);
    this._perfectCd = 0; this.parries = 0; this.perfects = 0; this._ensureT = 0;
    this.clock = 0; this.blowAt = -9; this.blowFresh = false; this._cs = ''; this._ct = 0;     // his latest blow: when it began, and whether out of no other (see parried)
    const L = this, f = { get cx() { return L.foe.cx; }, get cz() { return L.foe.cz; }, get y0() { return L.foe.y0; }, get top() { return L.foe.top; }, get alive() { return !!L.foe && L.foe.alive; }, struck: (...a) => (L.foe ? L.foe.struck(...a) : false) };
    // what main.js and targeting.js ask of a strikeable thing (the cairns' and the Drafts' contract)
    this.proxy = {
      name: 'descent-striker', group: new THREE.Group(), attention: { enabled: false },
      get x() { return f.cx; }, get z() { return f.cz; }, get y0() { return f.y0; }, get top() { return f.top; },
      get alive() { return f.alive; }, get state() { return f.alive ? 'standing' : 'down'; }, mode: null,
      strike: (p, dx, dz, power, ray = false) => f.struck(p, dx, dz, power, ray),
      update() {},      // main.js updates its cairns every frame; the Striker is updated by the Descent instead
    };
  }

  /** Put the Striker where the game's blows look. `game` is main.js's game object. */
  attach(game) { this.game = game; this._ensure(); }

  _ensure() {
    const g = this.game; if (!g) return;
    if (!Array.isArray(g.cairns)) g.cairns = [];
    if (!g.cairns.includes(this.proxy)) g.cairns.push(this.proxy);   // a world rebuild empties the list
  }

  get controller() { return this.game && this.game.controller; }

  /** Every frame: the push of a blow on him, and keeping the stand-in in the list. */
  update(dt, c) {
    this.proxy.mode = null; this.clock += dt;
    if (c) { if (c.state === 'attack' && (this._cs !== 'attack' || c.stateT < this._ct)) { this.blowAt = this.clock; this.blowFresh = this._cs !== 'attack'; } this._cs = c.state; this._ct = c.stateT; }
    this._perfectCd = Math.max(0, this._perfectCd - dt);
    if ((this._ensureT -= dt) <= 0) { this._ensureT = 0.5; this._ensure(); }
    if (c && this.kb.lengthSq() > 0.01) {
      const W = this.game && this.game.world && this.game.world.collision, p = this._p.copy(c.pos);
      p.x += this.kb.x * dt; p.z += this.kb.z * dt;
      if (W) W.resolve(p, 0.33, 1.72, 0.2);
      c.pos.x = p.x; c.pos.z = p.z;
      this.kb.multiplyScalar(Math.exp(-dt * 7));
    }
  }

  /** The blow that just landed finished it: main.js counts a target in mode 'inked' as felled (the slow breath). */
  felled() { this.proxy.mode = 'inked'; }

  /**
   * Did he read the stroke coming at `at`? The Drafts' test (a blow of his begun as it lands or just before,
   * facing it), and one more for the Striker: the blow was begun after the stroke was decided (`toldAt`, on
   * this.clock), and not run on out of another blow, so striking without pause is not reading it.
   */
  parried(at, toldAt = -Infinity) {
    if (toldAt > -Infinity && (this.blowAt < toldAt - 0.05 || !this.blowFresh)) return false;
    const D = this.game && this.game.drafts;
    if (D && typeof D.parried === 'function') return D.parried({ pos: at });
    const c = this.controller; if (!c) return false;
    if (c.state !== 'attack' || c.stateT > 0.55) return false;
    const dx = at.x - c.pos.x, dz = at.z - c.pos.z, d = Math.hypot(dx, dz) || 1;
    return (Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) / d > 0.35;
  }

  /**
   * A stroke reaches him from `at` (the push is away from there). Returns 'dodged', 'perfect', 'parried' or
   * 'hit'. `parryAt`: the body he has to be facing to read it (null: this one cannot be turned). The caller
   * turns a parried stroke (the Striker goes over); the feel of it is here.
   */
  hurt(at, amount, push = 6, parryAt = null, toldAt = -Infinity) {
    const A = this.game, c = this.controller; if (!A || !c) return 'dodged';
    if (c.invulnerable) {
      if (A.sound && A.sound.whoosh) A.sound.whoosh(c.pos, 0.5);
      if (c.state === 'dodge' && c.stateT < 0.42 && !(this._perfectCd > 0)) {
        this._perfectCd = 0.8; c.riposteT = 1.1;
        A.slowMo = Math.max(A.slowMo || 0, 0.55); if (A.input) A.input.rumble(0.15, 0.6, 90);
        if (A.character) A.character.flash = Math.max(A.character.flash, 0.5);
        if (A.post) A.post.pulse('memory', 0.3);
        this.perfects++;
        if (this.perfects === 1 && A.hud) A.hud.toast('Untouched', '<i>It came down where you had been.</i><br><small>Dodge just as a blow comes, then strike at once: the riposte lands twice as hard.</small>', 6);
        return 'perfect';
      }
      return 'dodged';
    }
    if (parryAt && this.parried(parryAt, toldAt)) { this.parryFeel(at); return 'parried'; }
    if (A.player) A.player.damage(amount, 'striker');
    if (A.drafts) { A.drafts.sinceHurt = 0; A.drafts.sinceBlow = 0; }   // his slow mending waits, as after a Draft's blow
    c.posing = false;
    const dx = c.pos.x - at.x, dz = c.pos.z - at.z, d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * push, 0, dz / d * push);
    if (A.sound && A.sound.land) A.sound.land(c.pos, 14, 'stone');
    if (A.cam) { A.cam.shake = Math.max(A.cam.shake, 0.09); if (A.cam.kick) A.cam.kick(dx / d * 0.1, 0.03, dz / d * 0.1, 0); }
    A.hitStop = Math.max(A.hitStop || 0, 0.07); if (A.input) A.input.rumble(1, 0.5, 220);
    if (A.character) A.character.flash = Math.max(A.character.flash, 0.7);
    if (A.post) A.post.pulse('stone', 0.6);
    return 'hit';
  }

  /** A stroke read and turned. */
  parryFeel(at) {
    const A = this.game; this.parries++;
    if (A.sound && A.sound.clack) A.sound.clack(at, 1);
    A.hitStop = Math.max(A.hitStop || 0, 0.12); if (A.cam) A.cam.shake = Math.max(A.cam.shake, 0.05);
    if (A.input) A.input.rumble(0.6, 0.9, 160);
    A.slowMo = Math.max(A.slowMo || 0, 0.35);
    if (A.rings) A.rings.spawn(this._p.set(at.x, at.y, at.z), this._up, 1.3);
    if (A.post) A.post.pulse('memory', 0.4);
    if (this.parries === 1 && A.hud) A.hud.toast('Turned', '<i>You met it as it came down, and the head went past you into the floor.</i><br><small>Strike just as it falls, facing it, and it goes over: then it is open.</small>', 7);
    if (A && A.keeps) A.keeps.ring();
  }

  /** Out of the game's lists (a rebuild of the Descent). */
  dispose() {
    const g = this.game; if (g && Array.isArray(g.cairns)) { const i = g.cairns.indexOf(this.proxy); if (i >= 0) g.cairns.splice(i, 1); }
  }
}
