// A fight, when you are Pell. The same room, the same people, the same glint: another pair of hands altogether. No DOM.
// Everything about them is sim.js. Everything about you is here. What lasts is p.pell (see blankPell), what only lasts for a fight is p.pl.
import { Sim, DT, wrap } from './sim.js';
import { MASTERS } from './data.js';
import { Exact as Math } from './exact.js';
import * as R from './roadsim.js';
import * as Wf from './widefoes.js';
import * as Wg from './wideground.js';
import * as U from './uppersim.js';
import * as F from './forge.js';
import { DRAWS, KIND, FIND, FOLD, MENDS, LAST, N } from './pelldata.js';
import { slimeDef } from './pellslime.js';
const hyp = Math.hypot,
  TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ang = (x, z) => Math.atan2(x, z),
  own = Object.hasOwn;

// has: found. fold: folded. mend: what people did for you. kept: swords you did not give back. last: what lasts between climbs.
// rack: the blade off the hook, which is there when give is set. lend: one that is there at the start of every room, for now
export const blankPell = () => ({ has: {}, fold: {}, mend: {}, kept: [], last: {}, rack: null, give: 0, lend: null, button: 0 });
const only = (o, T) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k, v]) => own(T, k) && v).map(([k]) => [k, 1])); // prettier-ignore
const list = (L, T) => [...new Set((Array.isArray(L) ? L : []).filter((k) => typeof k === 'string' && own(T, k)))];
export function mendPell(o) {
  o = o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  return {
    has: only(o.has, FIND),
    fold: only(o.fold, FOLD),
    mend: only(o.mend, MENDS),
    kept: list(o.kept, MASTERS).filter((k) => own(DRAWS, k)),
    last: only(o.last, LAST),
    rack: typeof o.rack === 'string' && own(DRAWS, o.rack) ? o.rack : null,
    give: o.give ? 1 : 0,
    lend: typeof o.lend === 'string' && own(DRAWS, o.lend) ? o.lend : null,
    button: o.button ? 1 : 0,
  };
}
// whose blade it is, from who swung it and how
export function kindOf(e, how, you) {
  if (how === 'shot' && !(e && e.master)) return 'light';
  if (!e) return how === 'ring' ? 'bell' : 'light';
  if (e.k === 'slimy') return 'y_' + ((you && you.blade) || 'drowned');
  if (own(DRAWS, e.k)) return e.k;
  if (own(KIND, e.k)) return KIND[e.k];
  const s = e.atk && e.atk.s;
  if (how === 'ring') return 'bell';
  if (!s || !s.shape) return 'light';
  return s.charge ? 'ribbon' : s.shape.t === 'line' ? 'stilt' : s.shape.t === 'disc' ? 'drop' : e.d.heavy ? 'heavy' : 'rush';
}

export class PellSim extends Sim {
  constructor(o = {}) {
    super(o);
    this.pellrun = 1;
    this.p.pell = blankPell();
    this.p.blade = 'drowned';
    this.pellyou = undefined; // the wet one's habits (pellslime.js)
    this.pellway = undefined; // 1: it has been through here before you. 2: nobody has, and they were expecting it
    this.plRest();
  }
  // what is only true for one fight
  plRest() {
    this.p.pl = {
      b: null, // what is in the scabbard: { k, n: cuts left, t: seconds left }
      under: null, // and under that
      out: null, // what is out of it: { k, mode, D }
      plant: 0,
      full: 0,
      sure: 0, // a slip: the next draw is still already
      cutT: 9, // since the last cut landed
      cutK: null,
      lash: 0,
      hopT: 0, // for the picture: where you are in a hop
      step: 0,
      keepT: {}, // when each kept sword is ready again
      glove: 1,
      outer: 1,
      chair: 1,
      start: 1,
      row: 0,
      nth: 0,
      five: 0,
      knock: 0,
      finger: 0,
      comeback: null,
      later: [],
      rings: [],
      beds: [],
      idle: 0,
      sing: 0,
      caught: 0,
      lasthow: null,
    };
  }
  has(k) {
    const q = this.p.pell;
    return !!q.has[k];
  }
  fold(k) {
    return !!this.p.pell.fold[k];
  }
  mended(k) {
    return !!this.p.pell.mend[k];
  }
  clearField() {
    super.clearField();
    this.plRest();
    const q = this.p.pell,
      k = q.give && q.rack ? q.rack : q.lend;
    q.give = 0;
    if (k) this.plPut(k, 2);
  }
  get parryWin() {
    const q = this.p.pell,
      still = this.mended('reed') && this.p.pl.idle > 0.18 ? 1.3 : 1;
    return N.win * this.assist * this.diff.parry * (this.has('felt') ? 1.34 : 1) * still * Math.max(0.62, 1 - N.room * q.kept.length); // prettier-ignore
  }
  get plStill() {
    return N.still * (this.has('sink') ? 0.5 : 1);
  }
  get plEdges() {
    return N.edges + (this.mended('house') ? 1 : 0);
  }
  get plHold() {
    return N.hold * (this.has('damp') ? 2 : 1) * (this.mended('clock') ? 1.5 : 1) * (this.p.pell.last.cupboard ? 1.25 : 1);
  }
  get plClean() {
    const k = (this.has('wide') ? 2 : 1) * (this.mended('clock') ? 1.35 : 1) * this.assist * Math.max(1, this.diff.parry);
    return [Math.max(0.04, N.clean[0] - 0.03 * (k - 1)), N.clean[0] + (N.clean[1] - N.clean[0]) * k];
  }
  get plSeamK() {
    return N.seam * (this.has('red') ? 1.5 : 1) * (this.mended('grower') ? 1.34 : 1) * (this.p.pell.last.needle0 ? 1.2 : 1);
  }
  dmgK() {
    const p = this.p,
      at = this.fold('heirloom') ? 0.75 : 0.4;
    return (1 + 0.12 * p.whet) * (this.has('cracks') && p.hp < p.max * at ? 1.45 : 1);
  }
  // ---------------------------------------------------------------- who is here
  spawn(k, x, z, master = false) {
    const e = super.spawn(k, x, z, master);
    if (e.k === 'slimy') {
      e.d = slimeDef(this.pellyou || {}, this.plLast);
      e.r = e.d.r;
    }
    if (master) return (this.plFit(e), e);
    // one great cut is worth three small ones, so there is more of everybody for it to go through
    e.hp = e.max = e.max * (1.3 + 0.12 * this.floor);
    e.postMax *= 1.25;
    if (this.pellway === 1) {
      // somebody has been through here already. They are a little chewed, and they would rather you kept your distance
      e.hp *= 0.85;
      e.dmgK *= 1.08;
    }
    return e;
  }
  // seventeen people who were made for very different floors, brought to this one
  plFit(e) {
    const f = this.floor,
      big = clamp((e.d.hp || 700) / 850, 0.86, 1.14),
      d = this.diff.hp;
    e.hp = e.max = (2250 + 850 * f) * big * d;
    e.postMax = clamp(e.d.post || 200, 180, 270) * (1.35 + 0.14 * f);
    e.dmgK = (1.12 + 0.18 * f) * this.diff.dmg;
  }
  guest(k) {
    const e = super.guest(k);
    if (k === 'slimy') {
      e.hp = e.max = (800 + 330 * this.floor) * this.diff.hp;
      e.postMax = 190 + 25 * this.floor;
      e.dmgK = (0.95 + 0.13 * this.floor) * this.diff.dmg;
    }
    return e;
  }
  startMaster(id, floor = 0, B = null) {
    this.plLast = id === 'slimy' ? 1 : 0;
    const e = super.startMaster(id, floor, B);
    if (id === 'slimy') {
      e.hp = e.max = 8200 * this.diff.hp;
      e.postMax = 480;
      e.dmgK = 1.62 * this.diff.dmg;
    }
    return e;
  }
  startWaves(...a) {
    this.plLast = 0;
    super.startWaves(...a);
    // they were looking for somebody wetter. The first thing you do is a surprise
    if (this.pellway === 2) this.p.pl.sure = 12;
  }

  // ---------------------------------------------------------------- the blade in you
  plPut(k, n = 1) {
    const q = this.p.pl;
    q.b = { k, n: Math.min(this.plEdges, n), t: this.plHold };
    this.emit('plblade', { b: k, n: q.b.n });
  }
  plTake(k, n = 1) {
    const q = this.p.pl,
      b = q.b;
    if (!b) return void this.plPut(k, n);
    if (b.k === k) {
      b.n = Math.min(this.plEdges, b.n + n);
      b.t = this.plHold;
    } else if (this.has('bottom')) {
      q.under = b;
      return void this.plPut(k, n);
    } else {
      // one in, one out. Whichever is in there gets another cut out of it
      b.n = Math.min(this.plEdges, b.n + n);
      b.t = this.plHold;
    }
    this.emit('plblade', { b: b.k, n: b.n, more: 1 });
  }
  plLose(why, all) {
    const q = this.p.pl,
      b = q.b;
    if (!b) return;
    b.n -= all ? 9 : 1;
    if (b.n > 0) return;
    q.b = null;
    if (q.under) {
      q.b = q.under;
      q.under = null;
      q.b.t = this.plHold;
      this.emit('plblade', { b: q.b.k, n: q.b.n });
    } else this.emit('plgone', { b: b.k, why });
  }
  // a kept sword that is ready to be drawn, if there is one
  plKept() {
    const q = this.p.pl;
    return this.p.pell.kept.find((k) => !(q.keepT[k] > this.gt)) || null;
  }

  // ---------------------------------------------------------------- every step
  stepPlayer(inp) {
    const p = this.p,
      q = p.pl;
    p.t += DT;
    p.inv = Math.max(0, p.inv - DT);
    p.bufT -= DT;
    if (p.bufT <= 0) p.buf = null;
    p.guardT += DT;
    p.lastGuard += DT;
    q.cutT += DT;
    q.sure = Math.max(0, q.sure - DT);
    q.knock = Math.max(0, q.knock - DT);
    q.finger = Math.max(0, q.finger - DT);
    const hops = this.has('rubber') ? 2 : 1,
      cd = N.hopCd * (this.mended('joiner') ? 0.58 : 1) * (p.pell.last.heel ? 0.85 : 1);
    if (p.dash < hops && p.st !== 'dash') {
      p.dashCd -= DT;
      if (p.dashCd <= 0) ((p.dash = hops), (p.dashCd = cd));
    }
    if (p.dash > hops) p.dash = hops;
    if (q.b && p.st !== 'atk' && this.state === 'fight') {
      q.b.t -= DT;
      if (q.b.t <= 0) this.plLose('home', 1);
      else if (this.fold('kettle')) this.plSing();
    }
    if (q.comeback && this.gt >= q.comeback.t) {
      const c = q.comeback;
      q.comeback = null;
      if (!q.b) this.plPut(c.k, 1);
    }
    this.plField();
    if (p.st === 'dead') return;
    const ml = hyp(inp.mx, inp.mz),
      mx = ml > 1 ? inp.mx / ml : inp.mx,
      mz = ml > 1 ? inp.mz / ml : inp.mz,
      moving = ml > 0.15,
      dir = moving ? ang(mx, mz) : null;
    p.heldT = inp.atkH ? (p.heldT || 0) + DT : 0;
    q.idle = !moving && (p.st === 'free' || p.st === 'guard' || p.st === 'wind') ? q.idle + DT : 0;
    const over = p.st === 'atk' && p.t > p.c.pre + p.c.act,
      canAct = p.st === 'free' || p.st === 'guard' || over || (p.st === 'cast' && p.t > 0.1),
      drop = canAct || p.st === 'atk' || p.st === 'cast' || p.st === 'wind';
    if (p.buf === 'guard' && drop) {
      // open wide
      p.buf = null;
      p.st = 'guard';
      p.t = 0;
      p.win = p.lastGuard < 0.32 ? this.parryWin * 0.6 : this.parryWin;
      p.guardT = p.lastGuard = 0;
      q.out = null;
      const e = this.threat();
      if (e) p.a = ang(e.x - p.x, e.z - p.z);
      R.seen(this, 'guard');
      this.emit('guard', {});
    } else if (p.buf === 'dash' && p.dash > 0 && drop) {
      p.buf = null;
      const to = p.dashTo ?? dir;
      p.dash--;
      p.dashCd = cd;
      p.st = 'dash';
      p.t = 0;
      p.da = to ?? p.a + Math.PI;
      if (to != null) p.a = to;
      p.inv = Math.max(p.inv, N.hop * 0.92);
      p.slipped = false;
      q.out = null;
      q.stomp = 0;
      R.seen(this, 'dash');
      this.emit('dash', { x: p.x, z: p.z, a: p.da });
    } else if (p.buf === 'tech' && canAct) {
      p.buf = null;
      this.plClick(inp, dir);
    } else if (p.buf === 'atk' && q.b && p.st === 'dash' && p.t > 0.06) {
      p.buf = null;
      this.plDraw('h', q.b.k, inp.aim ?? dir ?? p.da, 1);
    } else if (
      p.buf === 'atk' &&
      (p.st === 'free' ||
        p.st === 'cast' ||
        (p.st === 'guard' && p.t > p.win) ||
        (over && p.t > p.c.pre + p.c.act + p.c.rec * 0.4))
    ) {
      // prettier-ignore
      p.buf = null;
      const aim = inp.aim ?? dir ?? p.a,
        br = this.enemies.find(
          (e) => e.st === 'broken' && !e.bit && this.alive(e) && hyp(e.x - p.x, e.z - p.z) < 3.6 + e.r && Math.abs(wrap(ang(e.x - p.x, e.z - p.z) - aim)) < 1.9,
        ); // prettier-ignore
      if (br) {
        Object.assign(p, { st: 'eat', t: 0, eat: br, inv: 1, a: ang(br.x - p.x, br.z - p.z) });
        br.bit = true;
        this.emit('eat', { e: br });
      } else {
        // down goes the foot. What comes of it depends on how long it is down for
        p.st = 'wind';
        p.t = 0;
        q.plant = 0;
        q.full = q.sure > 0 || (this.mended('horse') && q.start && q.b) ? 1 : 0;
        q.landed = q.landT > this.gt - 0.14 ? 1 : 0;
        if (q.full) this.emit('plfull', { sure: 1 });
      }
    }
    if (p.st === 'free' && inp.guard && p.buf == null) {
      p.st = 'guard';
      p.win = this.parryWin;
      p.t = p.win + DT;
    }
    let sp = 0;
    if (p.st === 'free') {
      sp = 6.1;
      if (moving) p.a += clamp(wrap(dir - p.a), -0.34, 0.34);
    } else if (p.st === 'guard') {
      sp = 1.8;
      if (!inp.guard && p.t > p.win + 0.04) p.st = 'free';
    } else if (p.st === 'wind') this.plWind(inp, dir);
    else if (p.st === 'atk') sp = this.plCut();
    else if (p.st === 'dash') this.plHop();
    else if (p.st === 'hurt') {
      p.x += p.vx * DT;
      p.z += p.vz * DT;
      p.vx *= 0.88;
      p.vz *= 0.88;
      if (p.t > 0.26) p.st = 'free';
    } else if (p.st === 'eat') this.plUndo();
    else if (p.st === 'cast' && p.t > 0.24) p.st = 'free';
    if (p.st === 'free' || p.st === 'guard' || p.st === 'atk' || p.st === 'wind' || p.st === 'cast') {
      // it does not walk. It goes in hops: most of the way in the air, and a moment on the ground
      const hopping = p.st === 'free' && moving;
      if (hopping || q.hopT > 0) {
        q.hopT += DT / 0.27;
        if (q.hopT >= 1) {
          q.hopT = hopping ? q.hopT - 1 : 0;
          q.step++;
          this.emit('plstep', { x: p.x, z: p.z });
        }
      }
      const beat = hopping ? (q.hopT < 0.76 ? 1.17 : 0.46) : 1,
        k = U.slick(this) ? 0.055 : 0.3;
      p.vx += (mx * sp * beat - p.vx) * k;
      p.vz += (mz * sp * beat - p.vz) * k;
      if (p.st !== 'atk' || sp) {
        p.x += p.vx * DT;
        p.z += p.vz * DT;
      }
    }
  }
  plWind(inp, dir) {
    const p = this.p,
      q = p.pl,
      kept = !q.b && this.plKept();
    q.plant += DT;
    // the stick does not move you now. It says where
    const aim = inp.aim ?? dir;
    if (aim != null) p.a += clamp(wrap(aim - p.a), -0.2, 0.2);
    else {
      const t = this.target(7);
      if (t) p.a += clamp(wrap(ang(t.x - p.x, t.z - p.z) - p.a), -0.12, 0.12);
    }
    if (!q.full && q.plant >= this.plStill) {
      q.full = 1;
      this.emit('plfull', { kept });
    }
    if (inp.atkH && q.plant < 6) return;
    if (q.b) return this.plDraw(q.landed && !q.full ? 'h' : q.full ? 's' : 'q', q.b.k, p.a, 1);
    if (kept && q.full) {
      q.keepT[kept] = this.gt + N.keepCd;
      return this.plDraw('s', kept, p.a, 0);
    }
    q.full || q.plant > 0.24 ? this.plShove() : this.plLash();
  }
  // out it comes. mode: q, s or h. mine: 1 out of the scabbard, 0 one of the kept ones
  plDraw(mode, k, aim, mine) {
    const p = this.p,
      q = p.pl,
      D0 = DRAWS[k][mode],
      s = D0.sh,
      reach = (this.has('tassel') ? 1.2 : 1) * (mode === 's' ? 1 : 1),
      n = mine ? q.b.n : 1,
      still = mode === 's',
      waited = Math.max(0, q.plant - this.plStill);
    let K = 1;
    if (still) K *= 1 + 0.42 * (n - 1);
    if (still && this.has('breath')) K *= 1 + Math.min(0.7, waited * 0.55);
    if (still && D0.wait) K *= 1 + Math.min(D0.wait, waited * 0.5);
    if (this.mended('toad') && q.plant > 0.95) K *= 1.5;
    if (mode === 'q' && this.has('quick')) K *= 1.45;
    if (mode === 'h' && this.has('air')) K *= 1.45;
    if (mode === 'h' && q.sure > 0) K *= 1.4;
    if (q.start && this.mended('horse')) K *= 1.6;
    q.start = 0;
    q.sure = 0;
    const sh = s.t === 'arc' ? { t: 'arc', r: s.r * reach, a: s.a } : s.t === 'line' ? { t: 'line', len: s.len * reach, w: s.w } : { t: 'disc', r: s.r * reach, at: s.at || 0 }; // prettier-ignore
    const far = s.t === 'line' ? sh.len : s.t === 'arc' ? sh.r : sh.r + sh.at,
      tg = this.target(far + 1.6, aim);
    p.a = tg ? ang(tg.x - p.x, tg.z - p.z) : aim;
    const gap = tg ? hyp(tg.x - p.x, tg.z - p.z) - tg.r : 9;
    p.combo = 0;
    p.did = {};
    p.hits = new Set();
    p.step = D0.go ? D0.go : clamp(gap - far * 0.7, 0, 1.7);
    p.c = { pre: mode === 'h' ? 0.05 : 0.06, act: D0.go ? 0.16 : D0.n ? 0.08 + 0.06 * D0.n : 0.1, rec: (still ? 0.36 : 0.24) * (mode === 'q' && this.has('quick') ? 0.6 : 1), r: far, a: s.a || (s.t === 'disc' ? TAU : 0.6), dmg: D0.d, heavy: still ? 1 : 0, thrust: s.t === 'line' ? 1 : 0, thru: D0.go ? 1 : 0 }; // prettier-ignore
    if (mode === 'h' && p.st === 'dash') p.inv = Math.max(p.inv, 0.12);
    p.st = 'atk';
    p.t = 0;
    q.hopT = 0;
    q.out = { k, mode, D: D0, sh, K, n: still ? n : 1, tg: tg ? tg.id : 0 };
    q.cutK = k;
    if (mine) {
      if (still) {
        if (this.has('both') && !q.comeback) q.comeback = { k, t: this.gt + 2.2 };
        q.b.n = 1;
      }
      this.plLose('drawn');
    }
    if (mode === 'h' && this.has('air')) p.dash = Math.max(p.dash, 1);
    q.landed = 0;
    R.seen(this, still ? 'heavy' : 'swing');
    this.emit('pldraw', { b: k, mode, sh: this.plShape(sh), n: q.out.n, a: p.a, kept: !mine, go: D0.go || 0 });
  }
  plShape(sh, back) {
    const p = this.p,
      a = back ? p.a + Math.PI : p.a;
    return sh.t === 'disc'
      ? { t: 'disc', r: sh.r, x: p.x + Math.sin(a) * sh.at, z: p.z + Math.cos(a) * sh.at, a0: a }
      : { ...sh, x: p.x, z: p.z, a0: a };
  }
  // while it is out. Gives back how fast you may move
  plCut() {
    const p = this.p,
      q = p.pl,
      c = p.c,
      T = c.pre + c.act,
      o = q.out;
    if (!o) {
      if (p.t < T) {
        const v = p.step / T;
        p.x += Math.sin(p.a) * v * DT;
        p.z += Math.cos(p.a) * v * DT;
      }
      if (p.t >= c.pre && p.t < T) this.plStrap(c);
      if (p.t > T + c.rec) p.st = 'free';
      return p.t > T + c.rec * 0.4 ? 4 : 0;
    }
    const D0 = o.D;
    if (p.t < T) {
      const v = p.step / T;
      p.x += Math.sin(p.a) * v * DT;
      p.z += Math.cos(p.a) * v * DT;
      if (D0.go) p.inv = Math.max(p.inv, 0.08);
    }
    if (p.t >= c.pre && p.t < T) {
      if (!p.did.edge) {
        p.did.edge = 1;
        // from here, wherever here is by now
        o.at = D0.go ? { ...this.plShape(o.sh), x: p.x, z: p.z } : this.plShape(o.sh);
        this.plOpen(o);
      }
      const n = D0.n ? Math.floor(((p.t - c.pre) / c.act) * D0.n) : 0;
      if (n > (p.did.pass || 0)) {
        p.did.pass = n;
        p.hits = new Set();
        if (D0.grow) o.at = { ...o.at, r: o.sh.r * (1 + D0.grow * n) };
        this.emit('plpass', { b: o.k, sh: { ...o.at }, i: n });
      }
      const k = p.did.pass && D0.grow ? 1 + 0.3 * p.did.pass : 1;
      this.plHit(o.at, D0.d * o.K * k, D0.p * o.K * k, p.hits, D0, o.mode);
      if (D0.back) this.plHit({ ...o.at, a0: o.at.a0 + Math.PI }, D0.d * o.K * 0.8, D0.p * o.K * 0.8, p.hits, D0, o.mode);
    } else if (p.t >= T && !p.did.over) {
      p.did.over = 1;
      p.cutEnd = this.gt;
      q.cutT = 0;
    }
    if (p.t > T + c.rec) {
      p.st = 'free';
      q.out = null;
    }
    return p.t > T + c.rec * 0.5 ? 4 : 0;
  }
  // everything about a draw that happens once, as it leaves
  plOpen(o) {
    const p = this.p,
      q = p.pl,
      D0 = o.D,
      reach = p.c.r,
      c = { r: reach, a: p.c.a, heavy: p.c.heavy, dmg: D0.d };
    R.cutThings(this, c, reach);
    Wg.cut(this, c, reach);
    U.cutThings(this, c, reach);
    for (const l of this.lamps)
      if (!l.dead && this.inShape(o.at, l.x, l.z, 0.9)) {
        l.dead = 1;
        this.shots.push({ x: l.x, z: l.z, a: p.a, v: 19, dmg: 34, post: 30, own: 1, home: this.target(20, p.a) || this.target(), t: 0, r: 0.6 }); // prettier-ignore
        this.emit('lampfire', { x: l.x, z: l.z });
      }
    for (const s of this.shots)
      if (!s.own && this.inShape(o.at, s.x, s.z, 0.8)) {
        s.dead = 1;
        this.emit('pop', { x: s.x, z: s.z });
      }
    if (D0.late) q.later.push({ t: 0, T: D0.late, sh: { ...o.at, ...(D0.go ? { x: p.x - Math.sin(p.a) * D0.go * 0.4, z: p.z - Math.cos(p.a) * D0.go * 0.4 } : {}) }, d: D0.d * o.K * (D0.lk || 0.6), p: D0.p * o.K * (D0.lk || 0.6), b: o.k }); // prettier-ignore
    if (D0.ring)
      q.rings.push({
        x: o.at.x,
        z: o.at.z,
        R: 0.4,
        max: D0.ring.max,
        d: D0.ring.d * o.K,
        p: D0.ring.p * o.K,
        hits: new Set(),
        b: o.k,
      });
    if (D0.bed)
      q.beds.push({ x: o.at.x, z: o.at.z, r: D0.bed.r, t: 0, T: D0.bed.t, d: D0.bed.d * o.K, slow: D0.bed.slow, n: 0, b: o.k });
    if (D0.shots) {
      const n = D0.shots.n;
      for (let i = 0; i < n; i++) {
        const L = this.enemies.filter((e) => this.alive(e)).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z)),
          home = L.length ? L[i % L.length] : null,
          off = n > 1 ? (i / (n - 1) - 0.5) * 1.7 : 0;
        this.shots.push({ x: p.x + Math.sin(p.a + off) * 0.9, z: p.z + Math.cos(p.a + off) * 0.9, a: p.a + off, v: D0.shots.big ? 21 : 15, dmg: D0.shots.d * o.K, post: D0.shots.p * o.K, own: 1, home, t: 0, r: D0.shots.big ? 0.6 : 0.34, plb: o.k }); // prettier-ignore
      }
    }
    if (D0.heal) this.heal(D0.heal);
    if (this.fold('tailor')) for (const e of this.enemies) if (this.alive(e) && hyp(e.x - p.x, e.z - p.z) < reach + 1 + e.r) this.plSeam(e, 12); // prettier-ignore
  }
  // everybody in a shape, once
  plHit(sh, dmg, post, hits, D0, mode) {
    const p = this.p,
      q = p.pl;
    for (const e of this.enemies.slice()) {
      if (hits.has(e) || !this.alive(e) || Wf.above(e)) continue;
      const seg = this.outSeg(e);
      if (!this.inShape(sh, e.x, e.z, e.r * 1.9) && !(seg && this.nearSeg(seg, p.x, p.z) < 2.6)) continue;
      hits.add(e);
      let k = this.dmgK(),
        ps = 1;
      const first = e.st === 'glint' && mode && mode !== 'q' && !e.off,
        a = sh.t === 'disc' ? (sh.r > 0 && hyp(e.x - sh.x, e.z - sh.z) > 0.3 ? ang(e.x - sh.x, e.z - sh.z) : p.a) : sh.a0;
      if (this.mended('puppet') && e.hp >= e.max) k *= 1.6;
      if (e.gift) {
        k *= 2;
        e.gift = 0;
        this.emit('gift', { e });
      }
      if (first) {
        // before it lands. There is nothing better that anybody can do
        k *= this.has('word') ? 1.9 : 1.35;
        ps = this.has('word') ? 2.2 : 1.35;
      }
      const was = e.hp,
        d = dmg * k;
      if (first) this.plFirst(e, a);
      this.hurt(e, d, post * ps, a, 'tech');
      if (D0) this.plEffect(e, D0, a, sh);
      if (this.alive(e)) this.plSeam(e, Math.min(d, was) * this.plSeamK * ((D0 && D0.seam) || 1));
      U.struck(this, e, { heavy: 1, dmg });
      if (e.st === 'dead' && mode === 'h' && this.fold('jack') && !q.jack) {
        q.jack = 1;
        if (q.b) q.b.n = Math.min(this.plEdges, q.b.n + 1);
        else q.comeback = { k: q.cutK, t: this.gt + 0.15 };
      }
    }
    if (p.st !== 'atk') q.jack = 0;
  }
  plFirst(e, a) {
    this.stats.first = (this.stats.first || 0) + 1;
    this.emit('plfirst', { e, a });
    if (this.fold('answer')) this.plTake(kindOf(e, 'cut', this.pellyou), 1);
    if (e.st === 'broken') return;
    e.atk = null;
    e.y = 0;
    if (e.master) Object.assign(e, { st: 'stag', t: 0, stagT: 0.55, cool: 0.5 });
  }
  plEffect(e, D0, a, sh) {
    const p = this.p;
    if (!this.alive(e) || e.st === 'broken' || e.d.speed === 0) return;
    const w = e.master || e.d.heavy ? 0.45 : 1;
    if (D0.push) {
      const o = ang(e.x - p.x, e.z - p.z);
      e.vx = Math.sin(D0.go ? a + 1.1 * (wrap(o - a) >= 0 ? 1 : -1) : o) * D0.push * 1.9 * w;
      e.vz = Math.cos(D0.go ? a + 1.1 * (wrap(o - a) >= 0 ? 1 : -1) : o) * D0.push * 1.9 * w;
    }
    if (D0.pull) {
      const d = Math.max(0, hyp(p.x - e.x, p.z - e.z) - e.r - 1.3),
        v = Math.min(D0.pull * 1.7, d * 7.6) * w,
        o = ang(p.x - e.x, p.z - e.z);
      e.vx = Math.sin(o) * v;
      e.vz = Math.cos(o) * v;
    }
    if (D0.stun && !e.master) Object.assign(e, { st: 'stag', t: 0, stagT: 0.45 + D0.stun, atk: null, y: 0 });
    if (D0.stun && e.master) ((e.post += e.postMax * 0.05), (e.postT = 2));
    if (D0.slow) e.slow = Math.max(e.slow, D0.slow);
    void sh;
  }
  // a cut does not all happen at once. Some of it stays open until it is done up
  plSeam(e, n) {
    e.plS = Math.min(e.max * 0.5, (e.plS || 0) + n);
    e.plT = this.gt + N.seamT;
  }
  plSeams() {
    return this.enemies.filter((e) => e.plS > 0 && e.plT > this.gt && this.alive(e));
  }
  // ---------------------------------------------------------------- the click, and what it is when there is nothing to do up
  plClick(inp, dir) {
    const p = this.p,
      q = p.pl,
      L = this.plSeams(),
      [c0, c1] = this.plClean;
    if (L.length) {
      const clean = q.cutT >= c0 && q.cutT <= c1 ? 1 : 0;
      p.st = 'cast';
      p.t = 0;
      q.out = null;
      this.stop = 0;
      this.stats.click = (this.stats.click || 0) + 1;
      if (clean) this.stats.clean = (this.stats.clean || 0) + 1;
      this.emit('plclick', { n: L.length, clean, L: L.map((e) => e.id) });
      if (this.has('darn')) this.heal(3 * L.length);
      if (clean && this.fold('evening')) this.heal(4);
      if (clean && this.has('zip') && q.cutK) this.plTake(q.cutK, 1);
      let mx = 0,
        mz = 0;
      for (const e of L) ((mx += e.x), (mz += e.z));
      mx /= L.length;
      mz /= L.length;
      for (const e of L) {
        const d = e.plS * (clean ? 1.6 : 1);
        e.plS = 0;
        this.hurt(e, d, d * 0.55 + (clean ? 8 : 3), ang(e.x - p.x, e.z - p.z), clean ? 'tech' : 'self');
        if (!this.alive(e) || e.st === 'broken') continue;
        if (this.has('gather') && e.d.speed) {
          const w = L.length > 1 ? ang(mx - e.x, mz - e.z) : ang(p.x - e.x, p.z - e.z);
          e.vx = Math.sin(w) * 9;
          e.vz = Math.cos(w) * 9;
          if (!e.master) Object.assign(e, { st: 'stag', t: 0, stagT: 0.8, atk: null, y: 0 });
        }
        if (this.has('running')) {
          const o = this.enemies.filter((z) => z !== e && !L.includes(z) && this.alive(z) && hyp(z.x - e.x, z.z - e.z) < 4.2)[0];
          if (o) (this.plSeam(o, d * 0.7), this.emit('plstitch', { a: e, b: o }));
        }
      }
      return;
    }
    if (q.b) {
      // out it goes, all of it, the quick way
      const b = q.b,
        aim = inp.aim ?? dir ?? p.a,
        tg = this.target(16, aim) || this.target(9),
        k = this.dmgK();
      p.a = tg ? ang(tg.x - p.x, tg.z - p.z) : aim;
      p.st = 'cast';
      p.t = 0;
      this.shots.push({ x: p.x + Math.sin(p.a) * 0.9, z: p.z + Math.cos(p.a) * 0.9, a: p.a, v: 22, dmg: (12 + 11 * b.n) * k, post: (10 + 9 * b.n) * k, own: 1, home: tg, t: 0, r: 0.5, plb: b.k, plspit: 1 }); // prettier-ignore
      this.emit('plspit', { b: b.k, n: b.n, a: p.a });
      this.plLose('spat', 1);
      if (this.mended('pen')) q.comeback = { k: b.k, t: this.gt + 0.9 };
      return;
    }
    if (q.knock > 0) return void this.emit('empty', {});
    // three, on the inside
    q.knock = N.knock;
    p.st = 'cast';
    p.t = 0;
    this.emit('plknock', {});
    let i = 0;
    for (const e of this.enemies)
      if (this.alive(e) && hyp(e.x - p.x, e.z - p.z) < 9) {
        e.plAsk = 1;
        if (e.asleep) Wf.wake(this, e, 'plknock');
        if (e.st === 'idle') e.cool = Math.min(e.cool, 0.12 + 0.3 * i++);
      }
  }
  // ---------------------------------------------------------------- with nothing in you
  plLash() {
    const p = this.p,
      q = p.pl,
      r = 3.0 * (this.has('long') ? 1.5 : 1),
      tg = this.target(r + 1.2, p.a);
    if (tg) p.a = ang(tg.x - p.x, tg.z - p.z);
    q.lash++;
    q.out = null;
    p.c = { pre: 0.07, act: 0.08, rec: 0.17, r, a: this.fold('reins') ? 2.4 : 0.8, dmg: 5, lash: 1, flip: q.lash % 2 };
    Object.assign(p, { st: 'atk', t: 0, hits: new Set(), did: {}, step: tg ? clamp(hyp(tg.x - p.x, tg.z - p.z) - tg.r - r * 0.72, 0, 1.2) : 0.3 }); // prettier-ignore
    R.seen(this, 'swing');
    this.emit('pllash', { a: p.a, r, wide: this.fold('reins'), flip: q.lash % 2 });
  }
  plShove() {
    const p = this.p,
      q = p.pl,
      far = this.has('stud') ? 3.6 : 2.4,
      tg = this.target(far + 1.6, p.a);
    if (tg) p.a = ang(tg.x - p.x, tg.z - p.z);
    q.out = null;
    p.c = { pre: 0.07, act: 0.13, rec: 0.24, r: 1.9, a: 2.2, dmg: 9, shove: 1, heavy: 1 };
    Object.assign(p, { st: 'atk', t: 0, hits: new Set(), did: {}, step: far });
    this.emit('plshove', { a: p.a, r: far });
  }
  plStrap(c) {
    const p = this.p,
      q = p.pl,
      belt = this.fold('belt') ? 1.7 : 1;
    if (!p.did.edge) {
      p.did.edge = 1;
      R.cutThings(this, c, c.r);
      Wg.cut(this, c, c.r);
      U.cutThings(this, c, c.r);
    }
    if (c.shove && this.has('stud'))
      for (const s of this.shots)
        if (!s.own && hyp(s.x - p.x, s.z - p.z) < 2.6) ((s.dead = 1), this.emit('pop', { x: s.x, z: s.z }));
    for (const e of this.enemies.slice()) {
      if (p.hits.has(e) || !this.alive(e) || Wf.above(e)) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = hyp(dx, dz);
      if (d - e.r > c.r || (d > e.r + 0.4 && Math.abs(wrap(ang(dx, dz) - p.a)) > c.a / 2 + e.r / d)) continue;
      p.hits.add(e);
      const brass = this.has('brass');
      if (c.lash) {
        const stop = brass && q.lash % 3 === 0;
        this.hurt(e, 5 * (brass ? 2.3 : 1) * belt * this.dmgK(), 7 * (brass ? 1.9 : 1) * belt, p.a, stop ? 'tech' : 'cut');
        if (this.has('long')) this.heal(1);
        if (!this.alive(e) || e.st === 'broken') continue;
        // it is only to get their attention
        if (e.st === 'idle' || e.st === 'stag') e.cool = Math.min(e.cool, 0.35);
        if (this.has('manners')) ((e.plAsk = 1), (e.cool = Math.min(e.cool, 0.05)));
        if (this.has('fingers') && q.finger <= 0 && !q.b) {
          q.finger = 7;
          this.plTake(kindOf(e, 'cut', this.pellyou), 1);
          this.emit('plpinch', { e });
        }
      } else {
        const st = this.has('stud');
        this.hurt(e, 11 * belt * this.dmgK(), 20 * belt * (st ? 1.4 : 1), p.a, 'tech');
        if (!this.alive(e) || e.st === 'broken') continue;
        const w = e.master || e.d.heavy ? 0.4 : 1;
        if (e.d.speed) ((e.vx = Math.sin(p.a) * 13 * w), (e.vz = Math.cos(p.a) * 13 * w));
        if (st && !e.master) Object.assign(e, { st: 'stag', t: 0, stagT: 0.9, atk: null, y: 0 });
      }
    }
  }
  // ---------------------------------------------------------------- one foot
  plHop() {
    const p = this.p,
      q = p.pl,
      T = N.hop,
      v = 15.2 * (1.12 - 0.3 * (p.t / T));
    p.x += Math.sin(p.da) * v * DT;
    p.z += Math.cos(p.da) * v * DT;
    q.hopT = 0;
    if (p.t <= T) return;
    p.st = 'free';
    p.vx = Math.sin(p.da) * 3.5;
    p.vz = Math.cos(p.da) * 3.5;
    q.landT = this.gt;
    q.step++;
    let on = null;
    for (const e of this.enemies) if (this.alive(e) && !on && hyp(e.x - p.x, e.z - p.z) < e.r + 0.95) on = e;
    if (on) {
      // on somebody. It is a good place to hop off from
      const t = this.fold('trampoline');
      this.stats.stomp = (this.stats.stomp || 0) + 1;
      this.hurt(on, (t ? 24 : 7) * this.dmgK(), t ? 26 : 15, p.da, 'tech');
      p.dash = Math.min(this.has('rubber') ? 2 : 1, p.dash + (t ? 2 : 1));
      this.emit('plstomp', { e: on, x: p.x, z: p.z });
    }
    if (this.has('mat')) {
      this.emit('plmat', { x: p.x, z: p.z });
      for (const e of this.enemies.slice()) if (this.alive(e) && e !== on && hyp(e.x - p.x, e.z - p.z) < 2.6 + e.r) this.hurt(e, 11 * this.dmgK(), 11, ang(e.x - p.x, e.z - p.z), 'tech'); // prettier-ignore
    }
    this.emit('plland', { x: p.x, z: p.z });
  }
  // somebody has lost their balance, so you have the thing out of their hand and do them up
  plUndo() {
    const p = this.p,
      e = p.eat,
      dx = e.x - p.x,
      dz = e.z - p.z,
      d = hyp(dx, dz),
      want = e.r + 0.85;
    if (d > want) {
      const m = Math.min(d - want, 16 * DT);
      p.x += (dx / d) * m;
      p.z += (dz / d) * m;
    }
    if (p.t > 0.38 && !e.ate) {
      e.ate = true;
      if (this.alive(e)) this.bite(e);
    }
    if (p.t > 0.58) Object.assign(p, { st: 'free', eat: null, inv: 0.35 });
  }
  bite(e) {
    const p = this.p;
    this.heal(e.master ? 9 : 6);
    this.stats.undone = (this.stats.undone || 0) + 1;
    this.plTake(kindOf(e, 'cut', this.pellyou), 9);
    this.emit('bite', { e });
    this.stop = 0.1;
    if (!e.master) return this.fell(e, p.a);
    e.hp -= e.max * (e.guest ? 0.2 : 0.12);
    Object.assign(e, { post: 0, st: 'idle', t: 0, cool: 0.9, vx: Math.sin(p.a) * 9, vz: Math.cos(p.a) * 9 });
    if (e.hp <= 0) this.fell(e, p.a);
  }
  // nobody is eaten. They put it down, and go home
  fell(e, a) {
    super.fell(e, a);
    e.plS = 0;
    if (e.st === 'dead' && !e.master) e.left = 1;
  }
  hurt(e, dmg, post, a, how) {
    const h = e.d.h;
    if (h && this.alive(e) && e.st !== 'broken' && how === 'tech' && this.p.pl.out) {
      // it has a sword as well, and it knows what to do with it
      if (e.plUp > this.gt) {
        dmg *= 0.3;
        post *= 0.35;
        e.cool = 0;
        e.plUp = 0;
        this.stop = Math.max(this.stop, 0.06);
        this.emit('ward', { e, a });
        this.emit('plturned', { e });
      }
    }
    super.hurt(e, dmg, post, a, how);
  }
  stepEnemy(e) {
    const h = e.d.h;
    if (h) e.plShow = 0;
    if (h && e.st === 'idle' && !(e.spawnT > 0)) {
      // how somebody fights when they are not cutting: what the save says about whoever it belongs to
      const q = this.p.pl;
      if (e.plNext === undefined) e.plNext = this.gt + 2;
      e.plShow = e.plUp > this.gt ? 1 : 0; // its sword is up. Anything drawn at it now is turned aside
      if (this.gt > e.plNext && h.parry > 0.12) {
        e.plUp = this.gt + 0.5 + h.parry * 0.9;
        e.plNext = e.plUp + 1.1 + this.rnd() * 1.4;
        this.emit('plraise', { e });
      }
      if (h.dash > 0.12 && this.p.st === 'wind' && q.full && !e.plAway && this.rnd() < h.dash * 0.05) {
        const s = this.rnd() < 0.5 ? -1 : 1,
          w = ang(this.p.x - e.x, this.p.z - e.z) + s * 1.7;
        e.vx = Math.sin(w) * 15;
        e.vz = Math.cos(w) * 15;
        e.plAway = 1;
        this.emit('plaside', { e });
      }
      if (this.p.st !== 'wind') e.plAway = 0;
    }
    super.stepEnemy(e);
  }
  // asked nicely, they answer in gold
  begin(e, str) {
    if (e.plAsk) {
      e.plAsk = 0;
      const gold = (s) => s.steps[0].shape && !s.steps[0].red && !s.steps[0].feint && !s.steps[0].need,
        d = hyp(this.p.x - e.x, this.p.z - e.z);
      if (!gold(str)) {
        const L = e.d.strings.filter((s) => gold(s) && d < s.range + 1 && this.may(e, s));
        if (L.length) str = L[Math.floor(this.rnd() * L.length)];
      }
    }
    super.begin(e, str);
  }

  // ---------------------------------------------------------------- being hit
  strike(dmg, red, from, sx, sz) {
    const p = this.p,
      q = p.pl;
    if (p.st === 'dead' || this.state === 'choice') return 'miss';
    if (p.st === 'dash' || p.inv > 0) {
      if (p.st === 'dash' && !p.slipped) {
        // over it. For a moment there is nothing under you, which is as still as it gets
        p.slipped = true;
        this.stats.slips++;
        this.cheer();
        this.plFive();
        q.sure = 1.3;
        this.emit('slip', { x: p.x, z: p.z, d: dmg });
        if (this.has('umbrella') && from && this.alive(from))
          this.hurt(from, dmg * 1.6, dmg * 1.4, ang(from.x - p.x, from.z - p.z), 'tech');
      }
      return 'miss';
    }
    const a = ang(sx - p.x, sz - p.z),
      shot = this.shots.find((s) => !s.own && !s.dead && s.x - Math.sin(s.a) === sx && s.z - Math.cos(s.a) === sz),
      ring = !shot && this.rings.some((r) => r.x === sx && r.z === sz && r.e === from && !r.res);
    this.foe = from;
    q.lasthow = shot ? 'shot' : ring ? 'ring' : 'cut';
    if (p.st === 'guard' && p.t <= p.win && (!red || (this.has('glove') && q.glove))) {
      if (red) q.glove = 0;
      p.a = a;
      this.parried(a, dmg);
      return shot && !shot.rally ? 'guard' : 'parry';
    }
    if (p.st === 'guard' && !red) {
      p.a = a;
      const v = this.has('varnish');
      this.stats.early++;
      this.damage(dmg * (v ? 0.08 : 0.35), a, true);
      if (v && from && this.alive(from) && from.st !== 'broken') {
        from.post += 11;
        from.postT = 1.6;
        if (from.post >= from.postMax) this.brk(from);
      }
      return 'guard';
    }
    if (p.st === 'wind' && q.full && this.fold('anchor')) dmg *= 0.5;
    if (this.mended('onion') && q.outer) {
      q.outer = 0;
      p.inv = 0.6;
      this.emit('plcoat', { a });
      return 'guard';
    }
    const hp = p.hp,
      streak = p.streak,
      b = q.b && { ...q.b };
    this.stats[red ? 'red' : 'gold']++;
    this.damage(dmg, a, false);
    p.late = red ? null : { t: this.t, d: hp - p.hp, a, from, dmg, streak };
    q.lateB = b;
    return 'hurt';
  }
  // caught. Everything starts here
  parried(a, d = 0) {
    const p = this.p,
      q = p.pl,
      from = this.foe,
      k = kindOf(from, q.lasthow, this.pellyou);
    if (q.lateB && p.st === 'hurt') q.b = q.lateB; // pressed a moment late: it never left
    q.lateB = null;
    this.stats.parry++;
    p.streak++;
    p.lastGuard = 9;
    q.nth++;
    q.row++;
    q.caught++;
    this.cheer();
    this.plFive();
    this.stop = 0.12;
    p.vx = -Math.sin(a) * 3.4;
    p.vz = -Math.cos(a) * 3.4;
    p.st = 'free';
    p.inv = Math.max(p.inv, 0.1);
    this.emit('parry', { a, d, x: p.x + Math.sin(a) * 0.9, z: p.z + Math.cos(a) * 0.9, b: k });
    this.plTake(k, 1);
    if (this.has('wax')) this.heal(3);
    if (this.fold('drawer') && q.row >= 3) ((q.row = 0), this.heal(14));
    if (this.has('spout')) {
      this.emit('plnote', { x: p.x, z: p.z });
      for (const e of this.enemies.slice()) if (this.alive(e) && hyp(e.x - p.x, e.z - p.z) < 3.4 + e.r) this.hurt(e, 11, 11, ang(e.x - p.x, e.z - p.z), 'self'); // prettier-ignore
    }
    if (this.mended('lamp')) {
      const t = this.target(12);
      if (t)
        this.shots.push({
          x: p.x,
          z: p.z,
          a: p.a,
          v: 13,
          dmg: 13,
          post: 10,
          own: 1,
          home: t,
          t: 0,
          r: 0.3,
          flame: 0,
          plb: 'lamp',
        });
    }
    if (this.mended('thread') && q.nth % 3 === 0 && from && this.alive(from)) {
      this.emit('selfcut', {
        x: from.x + Math.sin(a) * (from.r + 1.1),
        z: from.z + Math.cos(a) * (from.r + 1.1),
        a: a + Math.PI,
      });
      this.hurt(from, 26, 18, a + Math.PI, 'self');
    }
    if (this.has('magnet') && from && this.alive(from) && from.d.speed) {
      const all = this.fold('compass')
        ? this.enemies.filter((e) => this.alive(e) && e.d.speed && hyp(e.x - p.x, e.z - p.z) < 9)
        : [from];
      for (const e of all) {
        const w = ang(p.x - e.x, p.z - e.z),
          g = Math.max(0, hyp(p.x - e.x, p.z - e.z) - e.r - 1.4) * 7.4 * (e.master ? 0.6 : 1);
        e.vx = Math.sin(w) * Math.min(14, g);
        e.vz = Math.cos(w) * Math.min(14, g);
      }
      from.plDaze = 1;
    }
  }
  deflected(e, s) {
    super.deflected(e, s);
    if (e.plDaze && this.alive(e) && e.st !== 'broken' && !e.master)
      Object.assign(e, { st: 'stag', t: 0, stagT: 1.0, atk: null, y: 0 });
    e.plDaze = 0;
  }
  plFive() {
    if (!this.mended('moth') || ++this.p.pl.five % 5) return;
    this.emit('flowers', {});
    this.heal(12);
  }
  // a blade in a hollow place hums, and it is hard to stand up near it
  plSing() {
    const p = this.p,
      q = p.pl;
    if ((q.sing += DT) < 0.5) return;
    q.sing = 0;
    for (const e of this.enemies)
      if (this.alive(e) && e.st !== 'broken' && hyp(e.x - p.x, e.z - p.z) < 3.6 + e.r) {
        e.post += e.postMax * (e.master ? 0.02 : 0.05);
        e.postT = Math.max(e.postT, 0.8);
        if (e.post >= e.postMax) this.brk(e);
      }
    this.emit('plhum', {});
  }
  damage(d, a, blocked) {
    const p = this.p,
      q = p.pl,
      m = this.mercy ?? 1;
    d *= (this.mended('clay') ? 0.86 : 1) * m * (1 + 0.12 * (p.curse || 0));
    d = Math.max(1, Math.round(d));
    p.hp -= d;
    this.stats.hurt += d;
    if (blocked) {
      p.vx = -Math.sin(a) * 4;
      p.vz = -Math.cos(a) * 4;
      this.stop = 0.03;
    } else {
      p.streak = p.fav = q.row = q.five = 0;
      p.inv = 0.75;
      q.out = null;
      if (!(p.st === 'wind' && q.full && this.fold('anchor'))) {
        p.st = 'hurt';
        p.t = 0;
        p.vx = -Math.sin(a) * 9;
        p.vz = -Math.cos(a) * 9;
      }
      this.stop = 0.09;
      if (q.b && p.hp > 0) this.plLose('knocked');
    }
    this.emit(blocked ? 'block' : 'hurt', { d, a });
    if (p.hp > 0) return;
    if (this.mended('first') && q.chair) {
      q.chair = 0;
      p.hp = Math.ceil(p.max * 0.15);
      p.inv = 1.4;
      this.emit('plchair', {});
    } else if (p.pell.button) {
      p.pell.button = 0;
      p.hp = Math.ceil(p.max * 0.3);
      p.inv = 1.6;
      this.shots = this.shots.filter((s) => s.own);
      this.emit('plbutton', { x: p.x, z: p.z });
    } else {
      p.hp = 0;
      p.st = 'dead';
      p.t = 0;
      this.state = 'dead';
      this.emit('dead', {});
    }
  }
  heal(n) {
    const p = this.p,
      a = Math.max(0, Math.min(n, p.max - p.hp));
    p.hp += a;
    if (a > 0) this.emit('heal', { n: Math.round(a) });
  }
  gain() {}

  // ---------------------------------------------------------------- what is still going on after a draw is over
  plField() {
    const p = this.p,
      q = p.pl;
    for (const s of q.later)
      if ((s.t += DT) >= s.T) {
        s.dead = 1;
        this.emit('pllate', { b: s.b, sh: s.sh });
        this.plHit(s.sh, s.d, s.p, new Set(), null, null);
      }
    q.later = q.later.filter((s) => !s.dead);
    for (const r of q.rings) {
      r.R += 13 * DT;
      for (const e of this.enemies.slice())
        if (!r.hits.has(e) && this.alive(e) && Math.abs(hyp(e.x - r.x, e.z - r.z) - r.R) < 0.5 + e.r) {
          r.hits.add(e);
          this.hurt(e, r.d * this.dmgK(), r.p, ang(e.x - r.x, e.z - r.z), 'tech');
          if (this.alive(e)) this.plSeam(e, r.d * this.plSeamK * 0.6);
        }
    }
    q.rings = q.rings.filter((r) => r.R < r.max);
    for (const b of q.beds) {
      b.t += DT;
      if (b.t / 0.5 >= b.n + 1) {
        b.n++;
        for (const e of this.enemies.slice())
          if (this.alive(e) && hyp(e.x - b.x, e.z - b.z) < b.r + e.r) {
            this.hurt(e, b.d, b.d * 0.7, 0, 'ink');
            if (b.slow) e.slow = Math.max(e.slow, 0.8);
          }
      }
    }
    q.beds = q.beds.filter((b) => b.t < b.T);
    void p;
  }
  step(inp) {
    super.step(inp);
    if (this.state === 'clear' && !this.plDone) {
      this.plDone = 1;
      if (this.mended('cook')) this.heal(10);
    } else if (this.state === 'fight') this.plDone = 0;
  }
}
// what somebody weighs out as, for the save and for the start of a fight
export const pellBody = (p) => ({
  hp: Math.ceil(p.hp),
  max: p.max,
  whet: p.whet || 0,
  curse: p.curse || 0,
  pell: mendPell(p.pell),
});
void F;
