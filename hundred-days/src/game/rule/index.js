/**
 * Whose city it is (`G.rule`, docs/CITY.md). Worked out from the save every time; it keeps nothing of its own but `met`.
 *
 *   who     'watch' | 'share' | 'mend' | 'all' | null        post    the Watch's, with nobody's side for her
 *   stage   0 before the vote, 1 from that evening, 2 from day 40, 3 from day 70
 *   mood(c)       'warm' | 'plain' | 'cold' | 'shut'         (folk/)
 *   place(id)     { pos, yaw, seatY?, up } or null: a spot by name, where it will be even when it isn't up (`up`)
 *   near(id, r)   is she within r metres of it?              spot(id)  the same as a standing place for people, dots for colons: 'spot:rule~seat.3'
 *   ropes         in the Watch's city, one for each kept street: { id, pos, out, half, box, gate(k), shut, push }
 *   nailed        names of the houses whose doors have been nailed (the Watch's, stage 3)
 *   on('change' | 'rope', fn)        met   what has been met in the street (folk/ writes in it)
 *
 *   layout.js   where everything stands        build/*.js  what it looks like        folk/   who does what there
 */
import * as THREE from 'three';
import { KEPT, PLACES, ROPE, STREET, inStreet } from './layout.js';
import { Folk } from './folk/index.js';

const WHO = { list: 'watch', shares: 'share', need: 'mend' };

export class Rule {
  constructor(G) {
    this.G = G; this.met = {}; this.ears = []; this.nailed = new Set(); this.slots = new Map(); this.ropes = []; this.key = '';
    this.gates = KEPT.map((id) => { const o = STREET[id]; return { id, pos: inStreet(id, ROPE.d), out: new THREE.Vector3(Math.cos(o), 0, Math.sin(o)), half: ROPE.half, box: PLACES[`sentry:${id}`].pos.clone(), shut: false, push: 0, k: 0, gate(k) { this.k = k; } }; });
    this.folk = new Folk(this);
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
  up(p) { const w = this.who; return !!w && this.stage >= 2 && (p.of === w || (w === 'all' && p.of !== 'watch')); }
  near(id, r = 3) { const p = PLACES[id]; return !!p && p.pos.distanceTo(this.G.player.pos) < r; }
  /** For campaign.spot: somewhere for a person to be. */
  spot(id) {
    id = id.split(':')[0].replaceAll('.', ':'); /* (anything after a colon is what they do there) */ let s = this.slots.get(id); if (s) return s; const p = PLACES[id]; if (!p) return null;
    s = { id: `rule~${id}`, group: 'rule', pos: p.pos.clone(), yaw: p.yaw, occupant: null }; if (p.kind) Object.assign(s, { kind: p.kind, seatY: p.seatY, approach: p.approach?.clone() || p.pos.clone().add(new THREE.Vector3(Math.sin(p.yaw) * 0.36, 0, Math.cos(p.yaw) * 0.36)) });
    this.slots.set(id, s); return s;
  }

  /* ------------------------------------------------------------ every day, every frame */

  /** Whose it is has changed, or how far it has gone. */
  _sync() {
    const k = `${this.who}|${this.stage}|${this.post}`; if (k === this.key) return; const was = this.key.split('|')[0]; this.key = k;
    this.ropes = this.who === 'watch' && this.stage >= 2 ? this.gates : []; for (const g of this.gates) { g.shut = false; g.push = 0; g.gate(0); }
    this.folk.change(); this.tell('change', this.who, this.stage, was);
  }
  newDay() { this._sync(); this.folk.newDay(); }
  cancel() { this.folk.cancel(); }
  update(dt, ctx) { if (ctx.frame % 10 === 0) this._sync(); if (dt > 0) this.folk.update(dt, ctx); }
  interactables(offer, score) { this.folk.interactables(offer, score); }
  override(c, hour) { return this.folk.override(c, hour); }

  save() { return { met: this.met }; }
  load(s) { this.met = JSON.parse(JSON.stringify(s?.met || {})); this.key = ''; }
  reset() { this.cancel(); this.met = {}; this.key = ''; this._sync(); }
}
