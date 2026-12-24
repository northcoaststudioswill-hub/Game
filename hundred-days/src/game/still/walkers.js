/**
 * Some of what is in there gets up. From the time the first street has gone, now and then the morning page says that
 * somebody is standing at the end of a street, just inside the grey. All day they only stand. She can go up to them; or
 * she can leave it, and keep away from that street after dark, when they come out a little way. Either way it's the key
 * (G.fight, kind 'grey'), never to the death, and she can always walk off.
 */
import * as THREE from 'three';

const STREETS = [['north', 'the north street', 0, -1], ['east', 'the east street', 1, 0], ['south', 'the south street', 0, 1]];
const EVERY = 9; // days between one and the next
const V = (x, z) => new THREE.Vector3(x, 0, z);

export class Walkers {
  constructor(still) { this.still = still; this.G = still.G; this.mesh = null; this.at = null; }
  get S() { return (this.still.people.S.walk ||= { last: 0, day: 0, st: 0, done: true }); }
  /** Is there one today? Decided once a day, the same however often the day is loaded. */
  _today(day) {
    const S = this.S, G = this.G; if (S.day === day) return !S.done;
    if (!G.fight?.armed || day >= 100 || day === 50 || day - S.last < EVERY && S.last) return false;
    const open = STREETS.map((s, i) => [i, this.still.taken(s[0])]).filter(([, t]) => t).map(([i]) => i); if (!open.length) return false;
    Object.assign(S, { last: day, day, st: open[(day * 7) % open.length], done: false, said: false }); return true;
  }
  news(day) { if (!this._today(day)) return []; const s = STREETS[this.S.st]; return [`<b>There’s somebody standing at the end of ${s[1]}, just inside the grey.</b> They weren’t there yesterday. Whoever it is, they’ll come out after dark; there’s no call to go that way unless you mean to.`]; }
  /** Where they are just now: a step inside the edge by day, a few steps outside it at night. */
  _place(out) { const [, , sx, sz] = STREETS[this.S.st]; let d = 19; while (d < 46 && this.still.field.metres(sx * d, sz * d) < this.still.true) d += 0.4; d = Math.min(44, out ? Math.max(18.5, d - 5) : d + 1); return V(sx * d + sz * 0.7, sz * d - sx * 0.7); }

  _fight() {
    const G = this.G, S = this.S, st = this.still, p = this.at.clone(), d = p.clone().normalize().multiplyScalar(-1); if (S.done) return; S.done = true; this.hide();
    while (st.near(p) < 3.5) p.addScaledVector(d, 0.5); // out on the stones, where there is colour
    const name = STREETS[S.st][1];
    G.fight.start({ foes: [{ kind: 'grey', n: 1, level: st.R < 0.12 ? 3 : st.R < 0.3 ? 2 : 1 }], place: p, can: { flee: true }, words: 'It came out of the grey. It can’t hurt you worse than tired.' }).then((r) => {
      if (r === 'won' || r === 'stilled' || r === 'spared') { G.toast(`It sits down on the kerb of ${name}, and it’s only somebody’s coat, with grey dust in the pockets.`); for (const k of ['vesna', 'rosamund']) { const c = G.campaign.c(k); if (c) G.bond(c, 1.5, 'grey', true); } const e = st.people.S.caught.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 26); if (e) { st.people.free(e.k, 'wound'); G.toast(`And a little way off, ${G.campaign.first(e.k)} finishes a sentence.`); } }
      else if (r === 'lost') { G.hour = Math.min(23.5, G.hour + 2); G.toast('When you come round it has gone back in. Somebody has put a coat over you.'); }
      G.save();
    });
  }
  hide() { if (this.mesh) this.mesh.visible = false; this.at = null; const M = this.G.player?.move; if (M && M.prey === this.prey) M.prey = null; }
  interactables(offer, score) { if (this.at) offer(score(this.at, 4.2) + 0.2, { label: 'Go up to whoever’s standing there', act: () => this._fight() }); }

  update(dt, ctx) {
    const G = this.G, S = this.S; if (G.ui.menu.title || S.day !== ctx.day || S.done || G.fight.busy) { if (this.mesh?.visible) this.hide(); return; }
    if ((this._t = (this._t || 0) - dt) > 0) return; this._t = 0.3;
    const out = ctx.hour >= 19.5 || ctx.hour < 5; this.mesh ||= this.still.show.walker(); const at = (this.at = this._place(out)); this.mesh.visible = !G.room; this.mesh.position.copy(at); this.mesh.rotation.y = Math.atan2(-at.x, -at.z); if (G.fight.armed && !G.room) G.player.move.prey = this.prey = { pos: at, struck: () => this._fight() }; // from the roofs, with the blade first
    if (out && !S.said && !G.dialog && !G.fadeTo) { S.said = true; G.toast(`Whoever was standing in the grey, up ${STREETS[S.st][1]}, isn’t in it any more.`); }
    const P = G.player; if (out && dt > 0 && P.state === 'free' && !G.dialog && !G.fadeTo && !G.action.busy && !G.room && !G.errands.race && !G.action.lamprun.run && !G.high?.run && !G.campaign.away && P.pos.y < 0.5 && at.distanceTo(P.pos) < 4.2) this._fight();
  }
}
