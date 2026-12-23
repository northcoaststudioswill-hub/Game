// Two of you. No DOM. The rules know one player each, so there are two of them: a Sim for either side, and in each the other person
// stands where an enemy would. A cut that lands on that enemy is a blow landing on the other person, through the same strike() that
// every master uses, so a parry, a block, a slip and a wound are exactly what they are on the stair. Swords only: no arts, no growths.
import { Sim, DT } from './sim.js';
import { arm } from './forge.js';
import { Exact as Math } from './exact.js';
export const HARM = 1.55, // how much harder a cut lands on somebody your own size
  WIND = 0.15, // a longer breath before each cut, so that there is something to parry
  LATE = 0.6,
  STANCE = 100,
  FLOORED = 1.7,
  BITE = 34;
const BODY = { name: 'The other one', hp: 1, post: STANCE, speed: 0, r: 0.45, keep: 0, cd: [9, 9], strings: [] };
class Side extends Sim {
  constructor(o) {
    super({ seed: o.seed });
    this.n = o.n;
    this.ring = 1;
    const p = this.p;
    p.blade = o.blade || 'drowned';
    arm(p, { [p.blade]: { lv: 0, form: 0 } });
    this.clearField();
    this.state = 'fight';
    this.post = 0; // how close you are to falling over
    this.postT = 0;
    this.down = 0; // and how long you will be there
    this.e = { id: 900 + o.n, k: 'rival', d: BODY, master: true, guest: false, x: 0, z: 0, a: 0, vx: 0, vz: 0, hp: 100, max: 100, post: 0, postMax: STANCE, postT: 0, st: 'idle', t: 0, r: 0.45, cool: 9, spawnT: 0, phase: 1, atk: null, flash: 0, y: 0, dmgK: 1, ex: 0, ez: 0, ea: 0, slow: 0, elite: null }; // prettier-ignore
    this.enemies = [this.e];
    p.inv = 0;
  }
  // the other person, as this side sees them
  look() {
    const o = this.other,
      q = o.p,
      e = this.e;
    Object.assign(e, {
      x: q.x,
      z: q.z,
      a: q.a,
      hp: q.hp,
      max: q.max,
      post: o.post,
      q,
      st: q.st === 'dead' ? 'kneel' : o.down > 0 ? 'broken' : 'idle',
    });
    if (o.down <= 0) e.bit = e.ate = false;
  }
  stepEnemy(e) {
    e.t += DT;
    e.flash = Math.max(0, e.flash - DT);
  }
  collide() {
    super.collide();
    // you push each other; whoever is standing still gives way as well
    const e = this.e,
      q = this.other.p;
    if (q.st !== 'dash' && q.st !== 'dead' && this.p.st !== 'dead') ((q.x = e.x), (q.z = e.z));
  }
  step(i) {
    this.look();
    if (this.down > 0) {
      this.down -= DT;
      i = { mx: 0, mz: 0, aim: null };
      Object.assign(this.p, { st: 'hurt', t: 0, vx: 0, vz: 0, buf: null, inv: 0 });
      if (this.down <= 0) ((this.p.st = 'free'), (this.post = 0), (this.p.inv = 0.5));
    }
    i.tech = false;
    if ((this.postT -= DT) < 0 && this.down <= 0) this.post = Math.max(0, this.post - STANCE * 0.13 * DT);
    super.step(i);
  }
  emit(k, d) {
    // the wind-up, a little longer than on the stair, where you never had to be read
    if (k === 'swing' && this.p.c) d.c = this.p.c = { ...this.p.c, pre: this.p.c.pre + WIND };
    super.emit(k, d);
  }
  lean(n) {
    if (this.down > 0 || this.p.st === 'dead') return;
    this.post += n;
    this.postT = 1.2;
    if (this.post < STANCE) return;
    this.post = STANCE;
    this.down = FLOORED;
    const o = this.other;
    o.stop = this.stop = 0.13;
    o.look();
    o.emit('break', { e: o.e });
  }
  // your cut has reached them
  hurt(e, dmg, post, a, how) {
    const o = this.other;
    if (!o || o.p.st === 'dead' || this.p.st === 'dead') return;
    if (o.down > 0) dmg *= 1.2;
    if (this.wnow) ((dmg *= LATE), (post *= LATE)); // Afterwards: nobody can see the arm it comes from
    const hp = o.p.hp,
      r = o.strike(dmg * HARM, false, o.e, this.p.x, this.p.z),
      heavy = how === 'heavy';
    if (r === 'miss') return;
    if (r === 'parry') {
      // turned aside: you are the one off balance now
      Object.assign(this.p, { st: 'hurt', t: -0.16, vx: -Math.sin(a) * 5, vz: -Math.cos(a) * 5, buf: null });
      this.stop = o.stop;
      return this.lean(heavy ? 46 : 34);
    }
    o.lean(r === 'guard' ? post * 1.5 + 6 : post * 0.9);
    this.stop = o.stop = Math.max(o.stop, heavy ? 0.12 : 0.06);
    e.flash = 0.12;
    if (r === 'hurt') this.emit('hit', { e, dmg: Math.round(hp - o.p.hp), a, how, x: e.x, z: e.z });
  }
  // there is no foe to lean on after a parry; the leaning is done above
  deflected() {}
  brk() {}
  bite(e) {
    const o = this.other;
    if (this.gt - (this.fed ?? -9) < 0.5) return; // one mouthful
    this.fed = this.gt;
    this.heal(12);
    this.emit('bite', { e });
    o.down = 0;
    o.post = 0;
    o.p.inv = 0;
    o.damage(BITE, this.p.a, false);
    this.stop = o.stop = 0.12;
  }
}
export class Pair {
  constructor(o = {}) {
    this.S = [0, 1].map((n) => new Side({ n, seed: (o.seed || 7) + n * 31, blade: (o.blades || [])[n] }));
    this.S[0].other = this.S[1];
    this.S[1].other = this.S[0];
    this.wins = [0, 0];
    this.n = 0;
    this.round();
  }
  round() {
    this.n++;
    this.t = 0;
    this.over = 0;
    this.S.forEach((s, i) => {
      const { blade } = s.p;
      s.clearField();
      s.enemies = [s.e];
      s.state = 'fight';
      Object.assign(s.p, { hp: 100, max: 100, x: i ? 3.4 : -3.4, z: 0.6, a: i ? -1.571 : 1.571, inv: 0, blade, dash: 1, dashCd: 0, meter: 0, meterMax: 0, late: null });
      Object.assign(s, { post: 0, down: 0, postT: 0, stop: 0 });
      Object.assign(s.e, { bit: false, ate: false, st: 'idle', t: 0 });
    });
    this.S.forEach((s) => s.look());
  } // prettier-ignore
  // both at once. Whoever goes first in the arithmetic takes turns, so that it is nobody's advantage
  before(i) {
    if (this.k++ % 2) this.S[1].step(i[1]);
    else this.due = i[1];
  }
  after() {
    if (this.due) this.S[1].step(this.due);
    this.due = null;
    this.t += DT;
    if (!this.over) {
      const d = this.S.map((s) => s.p.st === 'dead');
      if (d[0] || d[1]) {
        this.over = 1;
        this.who = d[0] && d[1] ? -1 : d[0] ? 1 : 0;
        if (this.who >= 0) this.wins[this.who]++;
      }
    }
  }
  k = 0;
  step(a, b) {
    this.before([a, b]);
    this.S[0].step(a);
    this.after();
  }
}
