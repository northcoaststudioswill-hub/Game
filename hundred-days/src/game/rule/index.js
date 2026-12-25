/**
 * Whose city it is (`G.rule`, docs/CITY.md). Worked out from the save every time; it keeps nothing of its own but `met`.
 *
 *   who     'watch' | 'share' | 'mend' | 'all' | null        post    the Watch's, with nobody's side for her
 *   stage   0 before the vote, 1 from that evening, 2 from day 40, 3 from day 70
 *   mood(c)       'warm' | 'plain' | 'cold' | 'shut'         (folk/)
 *   place(id)     { pos, yaw, seatY?, up } or null: a spot by name, where it will be even when it isn't up (`up`)
 *   near(id, r)   is she within r metres of it?              spot(id)  the same as a standing place for people, dots for colons: 'spot:rule~seat.3'
 *   ropes         in the Watch's city, one for each kept street: { id, pos, out, half, box, gate(k), shut, push }
 *   nailed        ids of the row houses whose doors have been nailed (the Watch's, stage 3)
 *   ring()        the noon bell      whistle(id, long)   the Watch's      at the place named
 *   on('change' | 'rope', fn)        met   what has been met in the street (folk/ writes in it)
 *
 *   layout.js   where everything stands        build/*.js  what it looks like        folk/   who does what there
 */
import * as THREE from 'three';
import { KEPT, PLACES, ROPE, STREET, inStreet } from './layout.js';
import { Folk } from './folk/index.js';
import { Works } from './build/make.js';
import { parts } from './build/index.js';
import { NAILED } from './build/watch.js';
import { ropeOf } from './build/gate.js';
import { Noise } from './build/noise.js';
import { Sparks } from './build/sparks.js';
import { FirstLook } from './look.js';
import { Ways } from './ways.js';

const WHO = { list: 'watch', shares: 'share', need: 'mend' };

export class Rule {
  constructor(G) {
    this.G = G; this.met = {}; this.ears = []; this.nailed = new Set(); this.slots = new Map(); this.ropes = []; this.key = '';
    this.gates = KEPT.map((id) => { const o = STREET[id]; return { id, pos: inStreet(id, ROPE.d), out: new THREE.Vector3(Math.cos(o), 0, Math.sin(o)), half: ROPE.half, box: PLACES[`sentry:${id}`].pos.clone(), shut: false, push: 0, k: 0, gate(k) { this.k = k; } }; });
    this.works = new Works(this); for (const g of this.gates) ropeOf(this, g);
    this.ways = new Ways(this); this.look = new FirstLook(this); this.noise = new Noise(this); this.sparks = new Sparks(this); this.folk = new Folk(this);
  }

  /* ------------------------------------------------------------ whose, and how far */

  get S() { return this.G.campaign.S; }
  get who() { const S = this.S; return this.stage ? (S.out ? 'all' : WHO[S.policy] || null) : null; }
  get post() { const S = this.S; return this.who === 'watch' && !S.side; }
  get stage() {
    const S = this.S, G = this.G, at = S.at.vote ?? 30; if (!S.policy || G.day < 30 || (G.day <= at && G.hour < 17 && G.day < 31)) return 0;
    return G.day >= 70 ? 3 : G.day >= 40 ? 2 : 1;
  }
  mood(c) { return this.folk.mood(c); }

  on(what, fn) { this.ears.push([what, fn]); }
  tell(what, ...a) { for (const [w, fn] of this.ears) if (w === what) fn(...a); }

  /* ------------------------------------------------------------ places */

  place(id) { const p = PLACES[id]; return p ? { ...p, up: this.up(p) } : null; }
  up(p) { const w = this.who; return !!w && this.stage >= 2 && (p.of === w || (w === 'all' && p.of !== 'watch')) && (!p.far || this.ropes.some((g) => p.id.endsWith(g.id))); }
  near(id, r = 3) { const p = PLACES[id]; return !!p && p.pos.distanceTo(this.G.player.pos) < r; }
  /** For campaign.spot: somewhere for a person to be. */
  spot(id) {
    const all = id.replaceAll('.', ':'); id = PLACES[all] ? all : id.split(':')[0].replaceAll('.', ':'); /* (by its own name; or anything after a colon is what they do there) */ let s = this.slots.get(id); if (s) return s; const p = PLACES[id]; if (!p) return null;
    s = { id: `rule~${id}`, group: 'rule', pos: p.pos.clone(), yaw: p.yaw, occupant: null }; if (p.kind) Object.assign(s, { kind: p.kind, seatY: p.seatY, approach: p.approach?.clone() || p.pos.clone().add(new THREE.Vector3(Math.sin(p.yaw) * 0.36, 0, Math.cos(p.yaw) * 0.36)) });
    this.slots.set(id, s); return s;
  }

  /* ------------------------------------------------------------ every day, every frame */

  /** Whose it is has changed, or how far it has gone. now: overnight, or put there by a save: all of it at once. */
  _sync(now) {
    const S = this.S, G = this.G, last = this.who === 'all' && G.day >= 97 && G.day <= 100, k = [this.who, this.stage, this.post, last, S.order === 'hard'].join('|') + (this.who === 'watch' && this.stage >= 2 ? this.gates.map((g) => +(G.still.near(g.pos) > 1.5)).join('') : ''), was = this.key.split('|')[0];
    if (k === this.key) { if (now && !this.works.settled) this.works.set([...this.works.want.values()], true); return; } this.key = k;
    const list = this.who ? parts({ G, W: G.world, rule: this }, { who: this.who, stage: this.stage, post: this.post, last, order: S.order }) : []; this.works.set(list, now); if (now) G.campaign.slots.clear(); // (where people stand for scenes is worked out round what is there)
    this.nailed.clear(); if (this.who === 'watch' && this.stage >= 3 && !this.post) for (const n of NAILED) this.nailed.add(n);
    for (const g of this.gates) { g.shut = false; g.push = 0; g.gate(0); } this._up(); this._lamps();
    this.folk.change(); this.tell('change', this.who, this.stage, was);
  }
  /** Something has gone up or come down (build/make.js). */
  _up() { this.ropes = this.gates.filter((g) => this.works.up.has(`gate:${g.id}`)); for (const g of this.gates) g.rope.visible = this.ropes.includes(g); }
  /** Which lamps are lit: in the Watch's city those of the streets that are kept, and not hers; the Menders have had every other one for its parts. */
  _lamps() {
    const W = this.G.world, w = this.stage >= 2 ? this.who : null; W.lamps.forEach((l, i) => { const off = l.fed ? false : w === 'watch' ? l.x > 20 || (this.stage >= 3 && l.x > 12) : w === 'mend' ? i % 2 === 0 : false; if (off === !!l.off) return; l.off = off; W.bulbs.setMatrixAt(i, M.makeScale(off ? 1e-3 : 1, off ? 1e-3 : 1, off ? 1e-3 : 1).setPosition(l.x, l.h + 0.3, l.z)); W.bulbs.instanceMatrix.needsUpdate = true; });
  }
  ring(times) { this.noise.ring(times); }
  whistle(id, long) { this.noise.whistle(id, long); }
  /** Its own voice, at the first sight of it. */
  sing() { const w = this.who; if (w === 'watch') this.whistle('line:3', true); else if (w === 'mend') { this.noise.n.a = 0.2; this.noise.n.b = 2.4; } else this.ring(3); }
  newDay() { this._sync(true); this.folk.newDay(); }
  cancel() { this.folk.cancel(); }
  update(dt, ctx) {
    if (ctx.frame % 10 === 0) this._sync(false); this.works.update(dt); if (dt <= 0) return;
    this._gates(dt); this.ways.update(dt); this.look.update(dt); this.noise.update(dt); this.sparks.update(dt); this.folk.update(dt, ctx);
  }
  /** A gate that is shut stops her, and only her: she can lean on it (`push`, in seconds), or go over it. */
  _gates(dt) {
    const P = this.G.player, p = P.pos; for (const g of this.ropes) {
      const x = p.x - g.pos.x, z = p.z - g.pos.z, d = x * g.out.x + z * g.out.z, l = -x * g.out.z + z * g.out.x, was = g.side; g.side = Math.abs(l) < 2.9 && Math.abs(d) < 2 ? d : undefined;
      if (g.k !== g.shown) { g.shown = g.k; g.rope.quaternion.setFromAxisAngle(UP, g.yaw + g.k * 1.9); g.rope.updateMatrix(); }
      if (was === undefined || g.side === undefined) { g.push = 0; continue; }
      if (g.shut && !P.move.owns && P.state === 'free' && was < 0 && d > -0.34 && Math.abs(l) < g.half + 0.2) { const k = -0.34 - d; P.body.pos.x += g.out.x * k; P.body.pos.z += g.out.z * k; g.side = -0.34; g.push = P.moving ? g.push + dt : Math.max(0, g.push - dt * 2); }
      else { if (d < -0.8) g.push = 0; if (was < 0 && d >= 0) this.tell('rope', g.id, P.move.owns ? 'over' : 'through'); }
    }
  }
  interactables(offer, score) { this.ways.interactables(offer, score); this.folk.interactables(offer, score); }
  override(c, hour) { return this.folk.override(c, hour); }

  save() { return { met: this.met }; }
  load(s) { this.met = JSON.parse(JSON.stringify(s?.met || {})); this.key = ''; }
  reset() { this.cancel(); this.met = {}; this.key = ''; this._sync(true); }
}
const UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4();
