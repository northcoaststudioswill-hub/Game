/**
 * The Low Water as part of the game (`G.low`): who lives there and since when, how the bridge comes down, where scenes
 * stand, which way to point across the canal; and it passes everything on to what there is to do there (works.js).
 *
 * The six are built with everybody else, but join G.citizens only when the campaign says the bridge is down. From then
 * on they are citizens like any other. `sync` makes the world agree with the campaign, whichever way it moved.
 */
import * as THREE from 'three';
import { Citizen } from '../citizens.js';
import { LOW_SCHEDULES, lowRoster } from './people.js';
import { Works } from './works.js';

const E = Math.PI / 2, W = -E, S = 0, N = Math.PI;
/** Where scenes happen: [u, z, yaw]. */
const SPOTS = { canal: [[45.1, 0.7, W], [44.7, 1.7, W]], windlass: [[45.15, -1.45, N]], footing: [[57.7, 0.3, E], [58.1, 1.6, E]], quay: [[77.4, -4.7, S], [78.5, -4.1, S]], chapel: [[94.2, -14.3, S], [95.5, -13.9, S]] };

export class Low {
  constructor(G) {
    this.G = G; this.Q = G.world.quarter; this.Q.G = G; this.people = []; this.joined = false; this.slots = new Map(); this.routes = new Map();
    for (const r of lowRoster()) {
      const c = new Citizen(G, r.dna, { home: r.home ? this.Q.homes[r.home] : null, schedule: 'worker', offset: 0, seed: r.seed });
      c.schedule = LOW_SCHEDULES[r.key]; c.scheduleName = c.arch = r.arch; c.low = r.key; c.state = 'inside'; c.body.setVisible(false); this.people.push(c);
    }
    this.works = new Works(G, this.Q);
    // directions know about the canal; indoors they are the rooms' business
    const lead = G.lead, gap = G.gap; G.lead = (p) => (this._across(p) ? this.lead(p) : lead(p)); G.gap = (a, b) => (a.x < 400 && b.x < 400 && (a.x < -52) !== (b.x < -52) ? Math.hypot(a.x + 47, a.z) + Math.hypot(b.x + 47, b.z) : gap(a, b));
  }
  person(key) { return this.people.find((c) => c.low === key); }
  get open() { return this.G.campaign.S.bridge === 'down'; }

  /* ------------------------------------------------------------ joining the city */

  /** Make the place agree with the campaign: after a load, a jump, a new game. */
  sync() {
    const open = this.open, Q = this.Q; if (this.falling) this.falling = null;
    if (open !== !Q.shut) Q.setBridge(open ? 1 : 0);
    if (open && !this.joined) this._join(); else if (!open && this.joined) this._leave();
    const P = this.G.player; if (!open && P.pos.x < -45.6 && P.pos.x > -400) P.body.pos.set(-43, 0, 0);
    Q.engine = this.G.campaign.S.engine || null; this.works.sync();
  }
  _lists() { const G = this.G; G.bodies = [G.player, ...G.citizens]; G.byDist = G.citizens.map((c) => ({ c, d: 0 })); }
  _join() { this.joined = true; this.G.citizens.push(...this.people); this._lists(); }
  _leave() {
    this.joined = false; const G = this.G; for (const c of this.people) { c._release(); c.state = 'inside'; c.path = null; c.busy = c.stopped = false; c.chatWith = null; c.trust = 0; c.bond = null; c.memory = []; c.told = 0; c.body.setVisible(false); }
    for (let i = G.citizens.length - 1; i >= 0; i--) if (G.citizens[i].low) G.citizens.splice(i, 1); this._lists();
  }
  /** Before a save's list of people is read. */
  preload(s) { if (s.campaign?.bridge === 'down') { if (!this.joined) this._join(); this.Q.setBridge(1); } }

  /** The windlass has been turned: the bridge comes down while she stands there. */
  lowerBridge() {
    const G = this.G, P = G.player; P.state = 'chat'; P.body.yaw = W; P.body.play('work', { fade: 0.3 }); this.falling = { t: 0, tick: 0 };
    G.cam.yaw = W + Math.PI - 0.35; G.cam.cur = null; G.rumble(0.7, 0.5, 500); G.sound.at?.('creak', -47, 0);
  }
  _fall(dt) {
    const G = this.G, f = this.falling; f.t += dt; const k = Math.min(1, f.t / 7); this.Q._leaf(k * 0.998); this.Q.down = k * 0.998;
    if ((f.tick -= dt) < 0) { f.tick = 0.34; G.sound.click(); G.rumble(0.25 + 0.3 * k, 0.2, 160); }
    if (k < 1) return;
    this.falling = null; this.Q.setBridge(1); if (!this.joined) { this._join(); for (const c of this.people) c.placeForHour(G.hour); this.works.newDay(G.day); }
    G.rumble(1, 0.7, 700); G.sound.bell(1); G.toast('The two halves meet in the middle, with a sound like a very large door. Nobody on either side says anything.');
    G.player.body.play('idle', { fade: 0.4 }); if (G.player.state === 'chat' && !G.dialog) G.player.state = 'free'; G.save();
  }

  /* ------------------------------------------------------------ where people are */

  /** Standing places for scenes, as campaign.spot. */
  spot(id) {
    const [name, n = 0] = id.split(':'), l = SPOTS[name]; if (!l) return null; if (this.slots.has(id)) return this.slots.get(id);
    const [u, z, yaw] = l[+n % l.length], s = { pos: new THREE.Vector3(-u, this.G.world.floor(-u, z), z), yaw, occupant: null }; this.slots.set(id, s); return s;
  }
  /** What the calendar makes of them: they set out early for anything on the plaza, and at the end they stay there. */
  override(c, hour) {
    const G = this.G, S = G.campaign.S, d = G.day;
    if (S.moved && d >= 90 && hour >= 9 && hour < 20) return (hour * 0.5 + c.dna.seed) % 2 < 1 ? 'social' : 'seat:bench';
    return null;
  }

  /* ------------------------------------------------------------ pointing the way */

  _across(p) { const a = this.G.player.pos; return p && !this.Q.shut && a.x < 400 && p.x < 400 && (a.x < -50 || p.x < -50); }
  /** The next corner on the way to a point, a moment out of date. */
  lead(p) {
    const a = this.G.player.pos, key = `${Math.round(p.x)},${Math.round(p.z)}`, now = performance.now(); let r = this.routes.get(key);
    if (Math.hypot(p.x - a.x, p.z - a.z) < 5 && Math.abs(this.G.world.floor(p.x, p.z) - a.y) < 0.6) return p;
    if ((!r || now - r.t > 900) && this._asked !== this.G.frame) { this._asked = this.G.frame; const to = new THREE.Vector3(p.x, 0, p.z); this.G.world.resolve(to, 0.3); r = { t: now, path: this.G.world.path(a.clone(), to) }; this.routes.set(key, r); if (this.routes.size > 24) this.routes.delete(this.routes.keys().next().value); }
    if (!r) return p; while (r.path.length > 1 && Math.hypot(r.path[0].x - a.x, r.path[0].z - a.z) < 2.2) r.path.shift();
    return r.path.length > 1 ? r.path[0] : p;
  }

  /* ------------------------------------------------------------ the rest of the game */

  update(dt, ctx) {
    if (this.falling) this._fall(dt);
    const S = this.G.campaign.S; // somebody with a ladle, until somebody looks up
    this.Q.signal = !this.open && ctx.day >= 14 && !S.missed?.signal ? (Math.sin(this.Q.time * 5) > 0 && Math.sin(this.Q.time * 0.9) > -0.3 ? 2.6 : 0) : undefined;
    if (this.Q.engine !== (S.engine || null)) this.Q.engine = S.engine || null;
    if (this.open) this.works.update(dt, ctx);
  }
  interactables(offer, score) { if (this.open && this.G.player.pos.x < -40) this.works.interactables(offer, score); }
  options(c, ui) { return this.open ? this.works.options(c, ui) : []; }
  journal() { return this.open ? this.works.journal() : []; }
  carried() { return this.open ? this.works.carried() : ''; }
  newDay(day) { this.works.newDay(day); }
  cancel() { this.works.cancel(); }
  save() { return this.works.S; }
  load(s) { this.works.load(s); this.sync(); }
  reset() { this.works.load(null); this.sync(); }
}
