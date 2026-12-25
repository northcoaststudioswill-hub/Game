// Noticing. Watches somebody fight and says which one thing they have not understood, once, at the moment it would help. No DOM.
//   const w = new Watch(seen)      seen: { id: how many times it has been shown } (led.first.seen)
//   w.event(v, sim)                every event of the fight
//   w.step(sim, inp)               every step. Gives back null, or { id, now } to show at once. now: hold the moment until they do it
// Whoever does a thing right a few times is never told about it. Whoever was told and still does not is told once more, and that is all.
import { Exact as Math } from './exact.js';
const hyp = Math.hypot;
// need: how many times it has to go wrong before anything is said. able: how many times right means they know
export const NOTES = {
  gold: { need: 3, able: 4, now: 1 }, // hit by gold, and never parries
  red: { need: 2, able: 3, now: 1 }, // hit by red, or tries to parry it
  eat: { need: 1, able: 2, now: 1 }, // somebody is on the floor and nobody is biting
  early: { need: 3, able: 6 }, // the sword is up too soon
  greed: { need: 5, able: 99 }, // cuts at a master who is ready for it
  far: { need: 7, able: 99 }, // cuts at nothing
  same: { need: 2, able: 99 }, // one answer to everything, and a master who has seen it (hardhand.js)
  art: { need: 1, able: 2 }, // full of eggs, and never spends one
  lost: { need: 1, able: 99 }, // standing still in a fight
};
const MOST = 2; // times any one thing is ever said
export class Watch {
  constructor(seen = {}) {
    this.seen = seen;
    this.n = {}; // wrong, since the last time it was right
    this.ok = {}; // right
    this.want = null; // waiting for the moment to come round
    this.quiet = 4; // seconds before anything is said at all
    this.still = 0;
    this.full = 0;
    this.down = 0;
    this.was = {};
  }
  wrong(id, by = 1) {
    if (this.known(id)) return;
    this.n[id] = (this.n[id] || 0) + by;
  }
  right(id) {
    this.n[id] = 0;
    this.ok[id] = (this.ok[id] || 0) + 1;
    if (this.want === id) this.want = null;
  }
  known(id) {
    return (this.ok[id] || 0) >= NOTES[id].able || (this.seen[id] || 0) >= MOST;
  }
  event(v, sim) {
    const s = sim.stats,
      w = this.was;
    if (v.k === 'hurt') {
      if (s.red > (w.red || 0)) this.wrong('red');
      if (s.gold > (w.gold || 0)) this.wrong('gold');
      Object.assign(w, { red: s.red, gold: s.gold });
      this.swung = 0;
    } else if (v.k === 'parry') {
      this.right('gold');
      this.right('early');
    } else if (v.k === 'slip') this.right('red');
    else if (v.k === 'block') this.wrong('early');
    else if (v.k === 'guard') {
      // up went the sword, at something red
      if (sim.enemies.some((e) => this.aimed(sim, e) && e.atk.s.red)) this.wrong('red', 0.5);
    } else if (v.k === 'ward' && v.e && v.e.master && !v.e.hunter) this.wrong('greed');
    else if (v.k === 'swing') {
      const near = Math.min(99, ...sim.enemies.filter((e) => sim.alive(e)).map((e) => hyp(e.x - sim.p.x, e.z - sim.p.z) - e.r));
      if (near > 3.4 && near < 90) this.wrong('far');
    } else if (v.k === 'hit') this.n.far = 0;
    else if (v.k === 'bite') this.right('eat');
    else if (v.k === 'tech') this.right('art');
    else if (v.k === 'hardseen') this.wrong('same');
  }
  // is this one about to land on you?
  aimed(sim, e) {
    const p = sim.p;
    return e.st === 'glint' && e.atk && e.atk.shape && sim.inShape(e.atk.shape, p.x, p.z, p.r);
  }
  ripe() {
    for (const id of ['red', 'gold', 'early', 'greed', 'far', 'same'])
      if ((this.n[id] || 0) >= NOTES[id].need && !this.known(id)) return id;
    return null;
  }
  say(id) {
    this.seen[id] = (this.seen[id] || 0) + 1;
    this.n[id] = 0;
    this.want = null;
    this.quiet = 9;
    return { id, now: !!NOTES[id].now };
  }
  step(sim, inp, dt = 1 / 60) {
    const p = sim.p;
    this.quiet = Math.max(0, this.quiet - dt);
    const live = sim.enemies.filter((e) => sim.alive(e));
    if (!live.length || p.st === 'dead' || sim.state !== 'fight') return ((this.still = 0), null);
    const idle = !inp.mx && !inp.mz && !inp.guard && p.st === 'free';
    this.still = idle ? this.still + dt : 0;
    this.full = p.meter >= Math.min(2, sim.meterCap) ? this.full + dt : 0;
    const lying = live.find((e) => e.st === 'broken' && !e.bit && !e.kup);
    this.down = lying ? this.down + dt : 0;
    if (this.quiet) return null;
    // somebody is lying there. That will not wait
    if (lying && this.down > 1.1 && !this.known('eat') && hyp(lying.x - p.x, lying.z - p.z) < 3.3 + lying.r && p.st === 'free')
      return this.say('eat');
    if (!this.want) this.want = this.ripe();
    const w = this.want;
    if (w === 'gold' || w === 'red') {
      const left = (e) => sim.glint - e.t;
      const e = live.find((q) => this.aimed(sim, q) && !!q.atk.s.red === (w === 'red') && left(q) < (w === 'red' ? 0.17 : 0.13) && left(q) > 0.05);
      const free = p.st === 'free' || p.st === 'guard' || p.st === 'atk';
      if (e && free && !(w === 'red' && p.dash < 1) && !(p.st === 'guard' && p.t < p.win) && p.inv <= 0) return { ...this.say(w), e };
      return null;
    }
    // the rest is only words, and waits for nobody to be swinging
    if (live.some((e) => e.st === 'glint')) return null;
    if (w) return this.say(w);
    if (this.full > 25 && !this.known('art')) return ((this.full = 0), this.say('art'));
    if (this.still > 7 && !this.known('lost')) return ((this.still = 0), this.say('lost'));
    return null;
  } // prettier-ignore
}
// what a fall was mostly about, for the words afterwards. Null when it was a bit of everything
export function blame(sim, w) {
  const s = sim.stats,
    g = w ? w.greedy || 0 : 0,
    L = [
      ['gold', s.gold],
      ['red', s.red],
      ['early', s.early * 1.5],
      ['greed', g],
    ].sort((a, b) => b[1] - a[1]);
  return L[0][1] > 0 ? L[0][0] : null;
}
