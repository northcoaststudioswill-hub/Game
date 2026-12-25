/**
 * The Stillness (`G.still`): how near it is, what it has taken and what it will take next, what it does to whoever
 * walks into it, and who it catches. docs/OVERHAUL.md has the rules; field.js the shape, glsl.js the look.
 *
 *   edge(reserve)   how far in it has come, in metres from the Heartwell
 *   at(pos)         0..1, how still a point is.   near(pos): metres left before it gets there (negative inside)
 *   taken(id)       a place in places.js, or a house: 'house:Copperleaf'
 *   next()          { id, name, days, pos }: what goes next, and in how many days as things stand
 *   on('taken' | 'freed' | 'caught' | 'out', fn(id, place))
 *
 * It follows the reserve, so anything that winds the Heartwell drives it back, before the player's eyes: the drawn edge
 * takes a few seconds to catch up with the true one, outwards as well as in.
 */
import * as THREE from 'three';
import { Field, edge, reserveAt } from './field.js';
import { MAP, UNIFORMS } from './glsl.js';
import { PLACES, HOUSE } from './places.js';
import { Show } from './show.js';
import { People } from './people.js';
import { Walkers } from './walkers.js';
import { StillPath } from '../move/still-path.js';
import { shared } from '../city/surfaces.js';

/** On a last evening spent going from door to door it stops short of the doors round the plaza, and waits. */
export const DOORSTEPS = 12.8;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
Object.assign(shared, UNIFORMS); // the city's own shaders ask whether a flag may move
/** How high the bare sky stands, as the sine of an angle, for a reserve. */
const SKY = [[1, 0.215], [0.9, 0.23], [0.7, 0.29], [0.45, 0.4], [0.3, 0.5], [0.12, 0.68], [0.03, 0.86], [0, 0.985]]; // high enough from the first day for its torn edge to stand over the roofs, seen from the plaza
const line = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x >= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return b[1] + (a[1] - b[1]) * ((x - b[0]) / (a[0] - b[0])); } return pts[pts.length - 1][1]; };

export class Still {
  constructor(G) {
    this.G = G; const W = G.world, door = (n, as) => { const d = W.buildings.find((b) => b.name === n)?.door; return d && { x: d.outside.x, z: d.outside.z, as }; };
    this.field = new Field([door('Rookery Row', 11), door('The Slack Spring', 11), door('The Mender', 11), door('Hall of Records', 11), { x: W.noticeBoard.pos.x, z: W.noticeBoard.pos.z, as: 11 }].filter(Boolean));
    this.field.data.forEach((v, i) => { MAP.image.data[i] = THREE.DataUtils.toHalfFloat(v); }); MAP.needsUpdate = true;
    this.places = [...PLACES, ...W.buildings.filter((b) => b.type !== 'scenery').map(HOUSE)].map((p) => ({ ...p, pos: new THREE.Vector3(p.at[0], 0, p.at[1]), m: this.field.metres(...p.at) }));
    this.places.sort((a, b) => b.m - a.m); this.by = Object.fromEntries(this.places.map((p) => [p.id, p]));
    this.listeners = {}; this.took = new Set(); this.e = 400; this.true = 400; this.me = 0; this.inT = 0; this.hush = 0; this.quiet = true;
    this.show = new Show(this); this.people = new People(this); this.walkers = new Walkers(this);
    this.path = new StillPath(this); // what was falling (move/still-path.js)
  }
  edge(R) { return edge(R); }
  metres(p) { return p.x > 500 ? 0 : this.field.metres(p.x, p.z); }
  /** Metres left before it reaches a point. */
  near(p) { return p.x > 500 ? 99 : this.e - this.field.metres(p.x, p.z) + (this.G.high?.surge?.lag ? Math.max(0, p.y || 0) * this.G.high.surge.lag : 0); }
  at(p) { return p.x > 500 ? 0 : clamp01(0.5 - (this.true - this.field.metres(p.x, p.z)) / 1.6); }
  taken(id) { return this.took.has(id); }
  /** Days until it gets to a place, if nobody winds anything. */
  days(p) { return Math.max(0, (this.R - reserveAt(p.m)) * 100); }
  daysTo(pos) { return Math.max(0, (this.R - reserveAt(this.metres(pos))) * 100); }
  next() { const p = this.places.find((q) => !this.took.has(q.id)); return p ? { id: p.id, name: p.name, days: Math.ceil(this.days(p)), pos: p.pos } : null; }
  /** Everything expected within so many days. */
  coming(n) { return this.places.filter((p) => !this.took.has(p.id) && this.days(p) <= n).map((p) => ({ id: p.id, name: p.name, days: Math.ceil(this.days(p)), pos: p.pos, place: p })); }
  on(what, fn) { (this.listeners[what] ||= []).push(fn); }
  _tell(what, ...a) { for (const f of this.listeners[what] || []) f(...a); }

  /** The reserve has changed, or a day has gone by. quiet: nobody was looking (a loaded game, a jump). */
  sync(quiet = false) {
    const R = (this.R = this.G.reserveNow()), e = (this.true = Math.max(edge(R), this.G.campaign.doorsteps ? DOORSTEPS : 0)), out = [];
    for (const p of this.places) {
      const is = p.m > e; if (is === this.took.has(p.id)) continue;
      if (is) this.took.add(p.id); else this.took.delete(p.id); out.push([is ? 'taken' : 'freed', p]);
    }
    if (quiet) this.e = e;
    for (const [w, p] of out) if (!quiet) this._tell(w, p.id, p);
    if (out.length || quiet) this.people.sync(quiet);
    return out;
  }
  /** What the morning page says of it: what went in the days between, and what goes next. */
  news(from, day) {
    const S = this.G.campaign.S, said = (S.stillSaid ||= {}), out = [];
    if (day <= 1) return out;
    const went = this.places.filter((p) => this.took.has(p.id) && !said[p.id] && p.took); for (const p of went) said[p.id] = day;
    for (const p of went.slice(day >= 30 ? -1 : -2)) out.push(p.took);
    const back = Object.keys(said).filter((id) => this.by[id] && !this.took.has(id)); for (const id of back) delete said[id]; if (back.length) out.push(`${this.by[back[0]].name[0].toUpperCase()}${this.by[back[0]].name.slice(1)} is back${back.length > 1 ? ', and more besides' : ''}. People came out of it in the middle of what they were saying.`);
    const n = this.next(); if (n && day >= 6 && day < 100) out.push(`<i>Next, as Ulric reckons it: ${/^(Watch|Hall)/.test(n.name) ? 'the ' : ''}${n.name}, ${n.days <= 1 ? 'tomorrow' : `in ${n.days} days`}.</i>`);
    out.push(...(this.G.high?.surge?.news(day) || []), ...this.people.news(), ...this.walkers.news(day));
    return out;
  }
  /** For the notice board. */
  notice() { const c = this.coming(14).slice(0, 4), G = this.G; return c.length && G.day > 1 ? `THE STILLNESS, by the Assessor’s reckoning. ${c.map((p) => `${p.name[0].toUpperCase()}${p.name.slice(1)}: ${p.days <= 1 ? 'tomorrow' : `${p.days} days`}.`).join(' ')} <i>It goes back when the Heartwell is wound.</i>` : null; }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx, camera) {
    const G = this.G, P = G.player, U = UNIFORMS, title = G.ui.menu.title;
    if (Math.abs(ctx.reserve - (this.R ?? -1)) > 0.0004) this.sync();
    // the drawn edge follows: a push outwards is seen as a wave, in about six seconds
    const sg = G.high?.surge?.edge(this.e); if (sg != null) { this.e = sg; this.pushing = true; }
    const d = sg != null ? 0 : this.true - this.e; this.e += Math.abs(d) < 0.02 ? d : Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.35, Math.abs(d) * (d > 0 ? 0.5 : 0.8)));
    if (d > 1.5 && !this.pushing && dt > 0) { this.pushing = true; if (!G.room) G.toast('Far off, the grey lets go of something. Colour goes back up the streets like a blind being raised.'); G.sound.at?.('awning', P.pos.x, P.pos.z, {}); } else if (Math.abs(d) < 0.3) this.pushing = false;
    const s = U.uStill.value; const tw = title ? G.ui.menu.scene.wind : 0; s.x = title ? Math.min(this.e, edge(tw)) : this.e; s.z = title ? Math.min(G.ui.menu.scene.shot.sky, line(SKY, tw)) : line(SKY, this.R); this.shown = title ? tw : this.R; s.w = 1 + (this.G.high?.surge?.lag || 0) / 0.11; if (sg != null && !title) s.z = Math.max(s.z, line(SKY, reserveAt(this.e))); // (behind the main menu it is as the last life left it)
    this._inside(dt, ctx); G.action.tower?.paint(dt);
    this.hush = G.room ? 0 : clamp01(1 - (this.near(P.pos) + 0.6) / 11);
    this.show.update(dt, camera, ctx);
    this.people.update(dt, ctx); this.walkers.update(dt, ctx); this.path.update(dt);
  }

  /** She can go in. Something of the plaza goes with her, and it doesn't last. */
  get limit() { return (7 + 11 * Math.min(1, this.G.player.energy * 1.2)) * (this.G.loop?.knows('pallet') ? 1.6 : 1); } // (tower/: a clock's worth of time in her pocket)
  _inside(dt, ctx) {
    const G = this.G, P = G.player, me = UNIFORMS.uStillMe.value, high = !G.room && P.pos.y > 20 && this.near(P.pos) < -0.4 /* out on the Regulator: over it, not in it */, in_ = !G.room && !high && this.near(P.pos) < -0.4, live = G.started && !G.dialog && !G.fadeTo && !G.ended && dt > 0;
    if (in_ && live) {
      if (!this.inT && P.state === 'free') { this.entered = (this.entered || 0) + 1; G.toast(this.entered === 1 ? 'Nothing here is moving but you. What little you carry with you won’t last: <b>be quick</b>.' : 'It closes behind you like a book.'); G.rumble(0.3, 0.1, 500); }
      this.inT += dt; P.energy = Math.max(0.02, P.energy - dt * 0.012);
      const k = this.inT / this.limit; if ((this._tick = (this._tick || 0) - dt) <= 0) { this._tick = 1.1 - 0.8 * Math.min(1, k); G.rumble(0.08 + 0.5 * k * k, 0.12, 60); G.sound.fx?.('latch', { gain: 0.16 + 0.2 * k, rate: 1.1 - 0.35 * k }); }
      if (k > 0.55 && !this._warned) { this._warned = true; G.toast('Your spring is slowing. Get back to the colour.', { urgent: true }); }
      if (k >= 1 && P.state === 'free') this._caughtIn();
    } else if (!in_ && live) { this.inT = Math.max(0, this.inT - dt * 1.6); if (!this.inT) this._warned = false; }
    const want = high ? 3.5 : in_ || this.inT > 0.01 ? 0.4 + 3.1 * (1 - Math.min(1, this.inT / this.limit)) : 0; this.me += (want - this.me) * Math.min(1, dt * 5);
    me.x = P.pos.x; me.y = P.pos.z; me.z = this.me < 0.05 ? 0 : this.me;
  }
  /** How the Stillness slows her: read by whoever moves her. */
  get pace() { return this.inT ? 1 - 0.55 * Math.min(1, this.inT / this.limit) ** 2 : 1; }
  _caughtIn() {
    const G = this.G, P = G.player, deep = -this.near(P.pos), last = G.day >= 100; if (G.high?.run?.caught) { P.state = 'collapsed'; P.body.play('idle', { fade: 0.6 }); G.rumble(0.6, 0.2, 900); G.high.run.caught(); return; }
    P.state = 'collapsed'; P.body.play('idle', { fade: 0.6 }); G.rumble(0.6, 0.2, 900); this.stuck = true;
    G.later(1500, () => {
      if (last && deep < 5) { G.toast('Somebody has hold of your coat. It’s most of the plaza, in a line, holding on to each other’s.'); G.later(900, () => { G.hour = Math.min(Math.max(G.hour, 18.7), G.hour + 1); this.back(); }); return; }
      if (deep < 9 && !last) { // somebody could reach her
        G.toast('Somebody has hold of your coat.'); G.later(900, () => { this.stuck = false; this.inT = 0; G.campaign.S.pulled = (G.campaign.S.pulled || 0) + 1; G.sleep(true); }); return;
      }
      G.panel('The Stillness', 'Further in than anybody’s arm', '<p>You stop with one foot off the ground. It doesn’t hurt. It’s only that the next thing doesn’t happen.</p><p>From here you can see the plaza, very small, and somebody running towards you, and they’re not going to get here.</p>', [
        ['Try that again', () => { G.closeDialog(); this.back(); }],
        ['Let it stand', () => { G.closeDialog(); this.stuck = false; this.inT = 0; G.loop.ended('still', 'You walked into the Stillness, further than anybody could reach.'); }],
      ]);
    });
  }
  /** Out again, at the edge, with little to spare. */
  back() {
    const G = this.G, P = G.player, a = P.pos.clone(), dir = P.pos.x < -40 ? new THREE.Vector3(1, 0, 0) : a.clone().setY(0).normalize().multiplyScalar(-1); let n = 0;
    while (this.near(a) < 2 && n++ < 90) a.addScaledVector(dir, 0.5); G.world.resolve(a, 0.4);
    P.body.pos.x = a.x; P.body.pos.z = a.z; P.body.yaw = Math.atan2(dir.x, dir.z); G.cam.yaw = P.body.yaw + Math.PI; G.cam.cur = null; P.energy = Math.max(P.energy, 0.2); P.state = 'free'; P.body.play('idle', { fade: 0.3 }); this.inT = 0; this.stuck = false; this._warned = false;
  }

  /* ------------------------------------------------------------ the rest of the game */

  interactables(offer, score) { this.people.interactables(offer, score); this.walkers.interactables(offer, score); const it = this.path.prompt(this.G.player.pos); if (it) offer(1.2, it); }
  options(c, ui) { return this.people.options(c, ui); }
  journal() { return this.people.journal(); }
  newDay() { this.sync(); }
  reset() { this.took.clear(); this.R = undefined; this.inT = 0; this.me = 0; this._warned = false; this.stuck = false; this.people.reset(); this.path.reset(); this.sync(true); }
  save() { return this.people.save(); }
  load(s) { this.people.load(s); }
}
