// A fight, written down. The rules are exact (exact.js), take a seed and move in sixtieths, so a fight is how it began and what you
// pressed. No DOM. Tape writes one, Reel plays one, pack and unpack turn one into a line of text that can be sent to somebody.
//
// What is written: s, how it began (plain data, see begin); i, a list of changes [step, ...]; n, how many steps; c, a small sum of the
// whole fight every CHECK steps; r, how it ended. If the rules have changed since, the sums stop agreeing, and Reel says from when.
import { Sim } from './sim.js';
import { FOES } from './below.js';
import { MASTERS, ENEMIES, DIFFS, BLADES, TECHS, LESSONS, MUTATIONS, DEEP } from './data.js';
import { Hunt } from './growth.js';
import { FUSIONS, FORKS } from './forge.js';
import { RingSim, FOE, mendTwists } from './ring.js';
import { land, LAND } from './roadsim.js';
import { GOALS } from './goals.js';
import { isRival, mendRivals } from './widerivals.js';
import { mendWx } from './liverules.js';
import { PellSim, mendPell } from './pellsim.js'; // the other one: their body is p.pell
import { mendHabits } from './pellslime.js';
import { TOP as HARDEST } from './hardhand.js';
export const FORMAT = 1; // of the text. Raise it if the bytes change
export const CHECK = 240,
  LONGEST = 60 * 60 * 15;
const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o))),
  r3 = (v) => Math.round(v * 1000) / 1000,
  TURN = Math.PI * 2;
// what you bring to a fight. Everything else about you starts the same every time
const KEEP = [
  'hp', 'max', 'meter', 'meterMax', 'tech', 'techs', 'mut', 'lesson', 'saved', 'blade', 'whet', 'ate', 'arts', 'curse',
  'fus', 'fork', 'perk', 'know', 'form', 'len', 'third', 'bag', 'wcop', 'wend', 'pell',
]; // prettier-ignore
const REST = {
  dash: 1, dashCd: 0, guardT: 9, lastGuard: 9, comboT: 0, buf: null, bufT: 0, slip: 0, late: null, slipped: false, lampT: 0,
  selfT: 0, boil: 0, boilT: 0, dashTo: null, recall: 0, win: 0, da: 0, step: 0, vx: 0, vz: 0,
}; // prettier-ignore
// the parts of a hunt that change what happens in a fight (growth.js)
const RUN = ['way', 'rush', 'student', 'fell', 'diff', 'floor', 'hunt'];
const SIDE = [
  'assist',
  'mercy',
  'firstH',
  'hardH',
  'bare',
  'T',
  'helpers',
  'hunter',
  'kid',
  'kidIs',
  'wriv',
  'hitduels',
  'livewx',
  'pellyou',
  'pellway',
];
// a promise can hold one of a master's own strings; write down which, not what
const packBond = (B) => {
    if (!B) return null;
    const o = clone(B);
    if (B.open && typeof B.open === 'object')
      for (const k in MASTERS) {
        const i = MASTERS[k].strings.indexOf(B.open);
        if (i >= 0) o.open = [k, i];
      }
    return o;
  },
  openBond = (B) => {
    const o = clone(B);
    if (o && Array.isArray(o.open)) o.open = (MASTERS[o.open[0]] || { strings: [] }).strings[o.open[1]] || 'first';
    return o;
  };

// ---------------------------------------------------------------- what the whole fight comes to, in one number
export function sum(sim) {
  let h = 0x811c9dc5;
  const add = (v) => {
    const n = Math.round((v || 0) * 4096) | 0;
    for (let i = 0; i < 32; i += 8) h = Math.imul(h ^ ((n >>> i) & 255), 0x01000193);
  };
  const p = sim.p;
  [p.x, p.z, p.a, p.hp, p.meter, sim.gt, sim.stop, sim.enemies.length, sim.shots.length].forEach(add);
  add((sim.seed | 0) / 4096);
  for (const e of sim.enemies) [e.x, e.z, e.a, e.hp, e.post, e.t].forEach(add);
  return h >>> 0;
}

// ---------------------------------------------------------------- writing one down
// Give it to a sim as sim.tape and it starts again at every startMaster and startWaves. It also tidies what comes in from the thumb, so
// that what is written is exactly what is played: sixteen steps of stick, a direction to within a degree and only when it is read.
export class Tape {
  constructor(run = null) {
    this.run = run;
    this.on = false;
  }
  // how it began, for a fight on the stair. A fight in the ring already is its own description: see fromSetup
  begin(sim, k, args) {
    const p = sim.p;
    Object.assign(p, REST, { dash: p.mut.twodash ? 2 : 1 });
    sim.t = sim.gt = sim.stop = 0;
    sim.hazN = 0;
    sim.seed |= 0;
    if (k === 'm') args = [args[0], args[1], packBond(args[2])];
    const s = { k, a: clone(args), seed: sim.seed, uid: sim.uid, diff: Object.keys(DIFFS).find((d) => DIFFS[d] === sim.diff) || 'swim', p: {} };
    for (const f of KEEP) if (p[f] !== undefined) s.p[f] = clone(p[f]);
    for (const f of SIDE) if (sim[f] !== undefined) s[f] = clone(sim[f]);
    if (sim.A.id) s.land = sim.A.id; // the coast stands on other ground (roadsim.js)
    const R = this.run && this.run();
    if (R) {
      s.run = {};
      for (const f of RUN) if (R[f]) s.run[f] = clone(R[f]);
    }
    this.start(s);
  } // prettier-ignore
  start(s) {
    Object.assign(this, { on: true, s, i: [], n: 0, c: [], r: null, was: { mx: 0, mz: 0, g: 0, h: 0, aim: -1 }, w: null });
  }
  step(sim, inp) {
    if (!this.on || this.off) return inp;
    const p = sim.p,
      w = this.was,
      e = [this.n];
    if (!this.n) {
      // whoever set the scene has moved people about since. Where they stand now is where it starts
      const at = [r3(p.x), r3(p.z), r3(p.a), ...(sim.enemies[0] ? [r3(sim.enemies[0].a), r3(sim.enemies[0].cool), r3(sim.enemies[0].spawnT)] : [])];
      place(sim, at);
      this.s.at = at;
      this.w = watched(sim);
    }
    const now = watched(sim);
    for (const k in now) if (now[k] !== this.w[k]) e.push('o', k, now[k]);
    this.w = now; // after all of them: two things can change at once
    // the stick, with a little stickiness so a trembling thumb is not a novel
    const st = (v, o) => (Math.abs(v * 16 - o) > 0.8 || !v || Math.abs(v) === 1 ? Math.round(Math.max(-1, Math.min(1, v || 0)) * 16) : o),
      mx = st(inp.mx, w.mx),
      mz = st(inp.mz, w.mz);
    if (mx !== w.mx || mz !== w.mz) e.push('m', (w.mx = mx), (w.mz = mz));
    const g = inp.guard ? 1 : 0,
      h = inp.atkH ? 1 : 0;
    if (g !== w.g || h !== w.h) e.push('b', (w.g = g) | ((w.h = h) << 1));
    const hit = (inp.atk ? 1 : 0) | (inp.dash ? 2 : 0) | (inp.tech ? 4 : 0) | (inp.guardP ? 8 : 0);
    if (hit) e.push('p', hit);
    // where you point only matters while a cut or an art is waiting to go
    const read = hit & 5 || p.buf === 'atk' || p.buf === 'tech' || p.st === 'wind' || p.heldT > 0.2,
      aim = !read || inp.aim == null ? -1 : turnTo(inp.aim);
    if (aim !== w.aim) e.push('a', (w.aim = aim));
    const to = inp.dash && inp.dashTo != null ? turnTo(inp.dashTo) : -1;
    if (to >= 0) e.push('t', to);
    if (e.length > 1) this.i.push(e);
    if (this.n && this.n % CHECK === 0) this.c.push(sum(sim) & 0xffff);
    this.n++;
    if (this.n >= LONGEST) this.on = false;
    return clean(w, hit, to);
  } // prettier-ignore
  // the fight is over: stop writing. won: did it go your way
  end(sim, won) {
    if (!this.on) return null;
    this.on = false;
    this.r = { won: won ? 1 : 0, sum: sum(sim), hurt: Math.round(sim.stats.hurt), hp: Math.max(0, Math.ceil(sim.p.hp)), t: Math.round(sim.t * 60) };
    return this.data();
  } // prettier-ignore
  data() {
    return { v: FORMAT, s: this.s, i: this.i, n: this.n, c: this.c, r: this.r };
  }
}
const turnTo = (a) => ((Math.round((a / TURN) * 512) % 512) + 512) % 512,
  unturn = (n) => (n > 256 ? n - 512 : n) * (TURN / 512),
  watched = (sim) => ({ tech: sim.p.tech, know: sim.p.know || 0, form: sim.p.form || 0, assist: sim.assist, blade: sim.p.blade }),
  clean = (w, hit, to) => ({
    mx: w.mx / 16,
    mz: w.mz / 16,
    guard: !!w.g,
    atkH: !!w.h,
    aim: w.aim < 0 ? null : unturn(w.aim),
    atk: !!(hit & 1),
    dash: !!(hit & 2),
    tech: !!(hit & 4),
    guardP: !!(hit & 8),
    dashTo: to < 0 ? null : unturn(to),
  });
function place(sim, at) {
  const p = sim.p,
    e = sim.enemies[0];
  [p.x, p.z, p.a] = at;
  if (e && at.length > 3) [e.a, e.cool, e.spawnT] = at.slice(3);
}

// ---------------------------------------------------------------- the same start again
// gives back { sim, hunt }: standing where it all began, for a tape or for a person
export function open(s) {
  const run = { deeds: {}, met: [], eaten: [], spared: [], ...clone(s.run || {}) };
  let sim;
  if (s.k === 'r') sim = new RingSim(s);
  else {
    sim = new (s.p.pell ? PellSim : Sim)({ seed: s.seed, diff: s.diff });
    Object.assign(sim.p, clone(s.p));
    for (const f of SIDE) if (s[f] !== undefined) sim[f] = clone(s[f]);
    sim.uid = s.uid || 1;
    if (s.land) sim.A = land(s.land);
  }
  const hunt = s.p && s.p.pell ? { on() {}, tick() {} } : new Hunt(run, sim);
  if (s.k === 'r') sim.start();
  else if (s.k === 'm') sim.startMaster(s.a[0], s.a[1], openBond(s.a[2]));
  else sim.startWaves(clone(s.a[0]), s.a[1], clone(s.a[2]), clone(s.a[3]));
  if (s.at) place(sim, s.at);
  return { sim, hunt };
}
// one step of a fight that nobody is drawing, with everything main.js would have done around it. Returns what happened
export function advance(o, inp) {
  o.sim.step(inp);
  o.hunt.tick();
  const E = o.sim.ev;
  o.sim.ev = [];
  for (const v of E) o.hunt.on(v);
  return E;
}
export class Reel {
  constructor(d) {
    this.d = d;
    this.rewind();
  }
  rewind() {
    Object.assign(this, open(this.d.s), { at: 0, k: 0, lost: this.lost ?? -1, w: { mx: 0, mz: 0, g: 0, h: 0, aim: -1 } });
  }
  get over() {
    return this.at >= this.d.n;
  }
  // what was pressed at this step, and moves on. After the end it is nobody pressing anything
  next() {
    const w = this.w,
      d = this.d,
      e = d.i[this.k];
    let hit = 0,
      to = -1;
    if (this.at && this.at % CHECK === 0 && this.at < d.n && this.lost < 0) {
      const c = d.c[this.at / CHECK - 1];
      if (c !== undefined && c !== (sum(this.sim) & 0xffff)) this.lost = this.at;
    }
    if (e && e[0] === this.at) {
      this.k++;
      for (let i = 1; i < e.length;) {
        const k = e[i++];
        if (k === 'm') ((w.mx = e[i++]), (w.mz = e[i++]));
        else if (k === 'b') ((w.g = e[i] & 1), (w.h = e[i++] >> 1));
        else if (k === 'p') hit = e[i++];
        else if (k === 'a') w.aim = e[i++];
        else if (k === 't') to = e[i++];
        else {
          const f = e[i++];
          f === 'assist' ? (this.sim.assist = e[i++]) : (this.sim.p[f] = e[i++]);
        }
      }
    }
    this.at++;
    return this.at > d.n ? clean({ mx: 0, mz: 0, g: 0, h: 0, aim: -1 }, 0, -1) : clean(w, hit, to);
  }
  step() {
    return advance(this, this.next());
  }
  // to a moment. Back means from the beginning again, which takes a few thousandths of a second
  seek(n, each) {
    n = Math.max(0, Math.min(this.d.n, n | 0));
    if (n < this.at) this.rewind();
    while (this.at < n) {
      const E = this.step();
      each && each(E, this.at);
    }
    return this;
  }
}
// Does it still happen the way it did? { ok, at }: at is the step where the two stories part. Runs the whole fight
export function check(d) {
  let R = null;
  try {
    R = new Reel(d);
    while (!R.over && R.lost < 0) R.step();
  } catch (e) {
    return { ok: false, at: R ? R.at : 0, broke: 1 };
  }
  if (R.lost < 0 && d.r && sum(R.sim) !== d.r.sum) R.lost = d.n;
  return { ok: R.lost < 0, at: R.lost < 0 ? d.n : R.lost };
}
// which of two results is the better fight: won, then less hurt, then quicker
export const better = (a, b) => !b || (a.won !== b.won ? a.won > b.won : a.hurt !== b.hurt ? a.hurt < b.hurt : a.t < b.t);

// ---------------------------------------------------------------- as text
// A small arithmetic coder. Every yes or no is guessed from what usually came next, and only the surprise is written.
class Bits {
  constructor(bytes) {
    this.lo = 0;
    this.hi = 0xffffffff;
    this.P = new Map();
    this.out = [];
    if (bytes) {
      this.in = bytes;
      this.at = 0;
      this.v = 0;
      for (let i = 0; i < 4; i++) this.v = ((this.v << 8) | this.byte()) >>> 0;
    }
  }
  byte() {
    return this.at < this.in.length ? this.in[this.at++] : (this.at++, 0);
  }
  // keys: one or more numbers naming what is known. Returns the bit
  bit(keys, b) {
    const P = this.P;
    let s = 0,
      t = 0;
    const L = keys.map((k, i) => {
      let q = P.get(k);
      if (!q) P.set(k, (q = [2048, 0]));
      const m = q[1] ? (i + 1) * (1 + Math.min(q[1], 6)) : 1;
      s += q[0] * m;
      t += m;
      return q;
    });
    const p = Math.max(24, Math.min(4072, Math.floor(s / t))),
      mid = (this.lo + Math.floor((this.hi - this.lo) / 4096) * p) >>> 0;
    if (this.in) b = this.v <= mid ? 1 : 0;
    if (!this.dry) {
      if (b) this.hi = mid;
      else this.lo = (mid + 1) >>> 0;
      while (((this.lo ^ this.hi) & 0xff000000) === 0) {
        if (this.in) this.v = ((this.v << 8) | this.byte()) >>> 0;
        else this.out.push(this.hi >>> 24);
        this.lo = (this.lo << 8) >>> 0;
        this.hi = ((this.hi << 8) | 255) >>> 0;
      }
    }
    for (const q of L) {
      const r = Math.min(5, 1 + (q[1] >> 1));
      q[0] += b ? (4095 - q[0]) >> r : -(q[0] >> r);
      q[1]++;
    }
    return b;
  }
  num(ctx, n, v) {
    let m = 1;
    for (let i = n - 1; i >= 0; i--) m = (m << 1) | this.bit([1000 + ctx * 4096 + m], (v >> i) & 1);
    return m - (1 << n);
  }
  // any whole number from nought up: how long it is, then what it is
  int(ctx, v = 0) {
    const L = this.in ? 0 : 32 - Math.clz32(v),
      l = this.num(1000 + ctx * 40, 5, L);
    if (l < 2) return l;
    return (1 << (l - 1)) | this.num(1000 + ctx * 40 + l, Math.min(l - 1, 11), this.in ? 0 : v & ((1 << Math.min(l - 1, 11)) - 1)) | (l > 12 ? this.num(1000 + ctx * 40 + 39, l - 12, this.in ? 0 : (v >> 11) & ((1 << (l - 12)) - 1)) << 11 : 0);
  } // prettier-ignore
  text(s) {
    let a = 0,
      b = 0,
      c = 0,
      out = '';
    for (let i = 0; ; i++) {
      const v = s == null ? 0 : i < s.length ? s.charCodeAt(i) & 127 : 0;
      let m = 1;
      for (let j = 6; j >= 0; j--) {
        const k = [
          m,
          (1 + a) * 128 + m,
          (1 + a * 128 + b) * 16384 + m,
          (((1 + a * 16384 + b * 128 + c) * 131) % 1e8) * 1024 + 3e11 + m,
        ];
        m = (m << 1) | this.bit(k.map((q) => -1 - q), (v >> j) & 1); // prettier-ignore
      }
      m -= 128;
      if (!m || out.length > 9000) return out;
      out += String.fromCharCode(m);
      c = b;
      b = a;
      a = m;
    }
  }
  flush() {
    this.out.push(this.hi >>> 24); // the rest is read as noughts, which is between the two
    return this.out;
  }
}
// what beginnings usually look like, read before starting so that nobody has to be told. Part of FORMAT: do not touch
const PRIMER =
  '{"k":"m","a":["reed",0,null],"seed":-123456789,"uid":12,"diff":"swim","p":{"hp":100,"max":100,"meter":1,"meterMax":3,"tech":"cut","techs":["cut","reed","abbot","thread","lamp"],"mut":{"eye":1,"long":1,"reverb":1},"lesson":{"toad":1,"cook":1,"puppet":1,"moth":1},"saved":0,"blade":"drowned","whet":1,"ate":14,"arts":5,"fus":{},"fork":{},"perk":{},"know":0,"form":0,"len":1,"third":3},"assist":1,"mercy":1,"bare":false,"T":{},"helpers":[],"hunter":{"f":1,"n":1,"how":null},"run":{"way":"plain","diff":"swim","floor":1,"hunt":{"f":1,"n":1,"how":null}},"at":[0,4.4,3.142,0,0.8,0]}{"k":"r","foes":["toad","moth"],"f":2,"seed":1234567,"diff":"swim","p":{"blade":"needle","tech":"reed","techs":["cut"],"mut":{"root":1},"lesson":{},"fork":{}},"tw":{"turns":1},"at":[0,3,3.142,0,0.8,0.2]}';
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
  SLOT = ['m', 'b', 'p', 'a', 't', 'o'],
  OPS = ['tech', 'know', 'form', 'assist', 'blade'];
const primed = (B) => {
  const was = B.in;
  B.in = null;
  B.dry = 1;
  B.text(PRIMER);
  B.dry = 0;
  B.in = was;
  return B;
};
const fold = (L) => L.reduce((h, b) => Math.imul(h ^ b, 0x01000193), 0x811c9dc5) >>> 0;
export function pack(d) {
  const B = primed(new Bits());
  B.text(JSON.stringify(d.s));
  B.int(1, d.n);
  B.int(2, d.i.length);
  let last = 0,
    pm = 0,
    lx = 16,
    lz = 16,
    la = 0;
  for (const e of d.i) {
    B.int(3, e[0] - last);
    last = e[0];
    const at = (k) => e.indexOf(k, 1);
    let mask = 0;
    SLOT.forEach((k, i) => at(k) > 0 && (mask |= 1 << i));
    B.num(100 + pm, 6, mask);
    pm = mask;
    if (mask & 1) {
      const i = at('m');
      B.num(200 + lx, 6, e[i + 1] + 16);
      B.num(240 + lz, 6, e[i + 2] + 16);
      lx = e[i + 1] + 16;
      lz = e[i + 2] + 16;
    }
    if (mask & 2) B.num(280, 2, e[at('b') + 1]);
    if (mask & 4) B.num(281, 4, e[at('p') + 1]);
    if (mask & 8) {
      const a = e[at('a') + 1];
      B.bit([-7], a < 0 ? 1 : 0);
      if (a >= 0) {
        B.num(282, 9, (a - la + 1024) % 512);
        la = a;
      }
    }
    if (mask & 16) B.num(283, 9, e[at('t') + 1]);
    if (mask & 32) {
      const L = [];
      for (let i = 1; i < e.length; i++) if (e[i] === 'o' && OPS.includes(e[i + 1])) L.push([OPS.indexOf(e[i + 1]), e[i + 2]]);
      B.num(284, 3, L.length);
      for (const [k, v] of L) {
        B.num(285, 3, k);
        B.text(JSON.stringify(v));
      }
    }
  }
  d.c.forEach((c) => B.num(300, 8, (c >> 8) & 255) + B.num(300, 8, c & 255));
  const R = d.r || { won: 0, sum: 0, hurt: 0, hp: 0, t: 0 };
  B.num(301, 1, R.won);
  for (let i = 0; i < 4; i++) B.num(302, 8, (R.sum >>> (i * 8)) & 255);
  [R.hurt, R.hp, R.t].forEach((v, i) => B.int(4 + i, Math.max(0, v)));
  const L = B.flush(),
    h = fold(L);
  L.push(h & 255, (h >> 8) & 255, (h >> 16) & 255);
  let s = '';
  for (let i = 0; i < L.length; i += 3) {
    const v = (L[i] << 16) | ((L[i + 1] || 0) << 8) | (L[i + 2] || 0);
    s += ABC[v >> 18] + ABC[(v >> 12) & 63] + (i + 1 < L.length ? ABC[(v >> 6) & 63] : '') + (i + 2 < L.length ? ABC[v & 63] : '');
  }
  return `eat${FORMAT}.${s}`;
} // prettier-ignore
// What went wrong, in words for whoever pasted it
export const SORRY = {
  empty: 'There is nothing there yet.',
  other: 'That does not look like a fight. They begin with “eat1.”',
  newer: 'That fight was written down by a newer game than this one. Reload, and try it again.',
  torn: 'Some of that is missing. Copy all of it, right to the end.',
  odd: 'Somebody in that fight is nobody we know. It may be from a different game.',
};
// text back into a fight, or { sorry }
export function unpack(text) {
  const no = (k) => ({ sorry: SORRY[k], why: k });
  text = String(text || '').slice(0, 60000).replace(/[\s​"'“”`<>]/g, ''); // prettier-ignore
  if (!text) return no('empty');
  const m = /eat(\d{1,3})\.([A-Za-z0-9_-]*)/.exec(text);
  if (!m) return no('other');
  if (+m[1] > FORMAT) return no('newer');
  if (+m[1] < 1) return no('other');
  const L = [];
  for (let i = 0; i < m[2].length; i += 4) {
    const q = [0, 1, 2, 3].map((j) => ABC.indexOf(m[2][i + j] || 'A')),
      v = (q[0] << 18) | (q[1] << 12) | (q[2] << 6) | q[3],
      n = Math.min(3, m[2].length - i - 1);
    for (let j = 0; j < n; j++) L.push((v >> (16 - j * 8)) & 255);
  }
  if (L.length < 12) return no('torn');
  const h = L.splice(-3);
  if ((fold(L) & 0xffffff) !== (h[0] | (h[1] << 8) | (h[2] << 16))) return no('torn');
  try {
    return read(L) || no('odd');
  } catch (e) {
    return no('odd');
  }
}
function read(L) {
  const B = primed(new Bits(L)),
    s = mendStart(JSON.parse(B.text(null)));
  if (!s) return null;
  const n = B.int(1),
    N = B.int(2),
    I = [];
  if (n > LONGEST || N > n) return null;
  let last = 0,
    pm = 0,
    lx = 16,
    lz = 16,
    la = 0;
  for (let j = 0; j < N; j++) {
    const e = [(last += B.int(3))],
      mask = B.num(100 + pm, 6, 0),
      F = {};
    pm = mask;
    if (mask & 1) {
      const x = B.num(200 + lx, 6, 0),
        z = B.num(240 + lz, 6, 0);
      if (x > 32 || z > 32) return null;
      F.m = [(lx = x) - 16, (lz = z) - 16];
    }
    if (mask & 2) F.b = [B.num(280, 2, 0)];
    if (mask & 4) F.p = [B.num(281, 4, 0)];
    if (mask & 8) F.a = [B.bit([-7], 0) ? -1 : (la = (la + B.num(282, 9, 0)) % 512)];
    if (mask & 16) F.t = [B.num(283, 9, 0)];
    if (mask & 32) {
      const q = B.num(284, 3, 0);
      for (let i = 0; i < q; i++) {
        const k = OPS[B.num(285, 3, 0)],
          v = JSON.parse(B.text(null));
        if (k === 'tech' ? !Object.hasOwn(TECHS, v) : k === 'blade' ? !Object.hasOwn(BLADES, v) : !Number.isFinite(v))
          return null;
        e.push('o', k, v);
      }
    }
    for (const k of SLOT) if (F[k]) e.push(k, ...F[k]);
    if (last >= n) return null;
    I.push(e);
  }
  const c = Array.from({ length: Math.max(0, Math.floor((n - 1) / CHECK)) }, () => (B.num(300, 8, 0) << 8) | B.num(300, 8, 0)),
    r = { won: B.num(301, 1, 0), sum: 0, hurt: 0, hp: 0, t: 0 };
  for (let i = 0; i < 4; i++) r.sum = (r.sum | (B.num(302, 8, 0) << (i * 8))) >>> 0;
  r.hurt = B.int(4);
  r.hp = B.int(5);
  r.t = B.int(6);
  return { v: FORMAT, s, i: I, n, c, r };
}

// ---------------------------------------------------------------- strangers' handwriting
// A code can come from anyone. Only names we know and numbers that make sense get through. Returns null if it cannot be a fight
const has = (T, k) => typeof k === 'string' && Object.hasOwn(T, k),
  MUT = Object.fromEntries([...MUTATIONS, ...DEEP].map((m) => [m.id, 1])),
  FUS = Object.fromEntries(FUSIONS.map((f) => [f.id, 1])),
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  num = (v, d, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d),
  only = (o, T) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => Object.hasOwn(T, k) && v).map(([k]) => [k, 1])); // prettier-ignore
// plain data all the way down, and not too much of it
const plain = (v, d = 0) => {
  if (v === null || typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? num(v, 0, -1e10, 1e10) : 0;
  if (typeof v === 'string') return /^[\w@%:^ .-]{0,40}$/.test(v) ? v : '';
  if (d > 5) return null;
  if (Array.isArray(v)) return v.slice(0, 40).map((q) => plain(q, d + 1));
  if (typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .slice(0, 60)
        .filter(([k]) => /^[a-zA-Z]\w{0,20}$/.test(k) && !['constructor', 'prototype', 'toString', 'valueOf'].includes(k))
        .map(([k, q]) => [k, plain(q, d + 1)]),
    );
  return null;
};
export function mendBody(p) {
  p = obj(p);
  const q = plain(p),
    techs = [...new Set(['cut', ...(Array.isArray(p.techs) ? p.techs : [])])].filter((k) => has(TECHS, k));
  const out = {
    ...Object.fromEntries(KEEP.filter((k) => q[k] !== undefined).map((k) => [k, q[k]])),
    blade: has(BLADES, p.blade) ? p.blade : 'drowned',
    techs,
    tech: techs.includes(p.tech) ? p.tech : techs[techs.length - 1],
    mut: only(p.mut, MUT),
    ...(p.fus ? { fus: only(p.fus, FUS) } : {}),
    lesson: only(p.lesson, LESSONS),
    fork: Object.fromEntries(Object.entries(obj(p.fork)).filter(([k, v]) => has(FORKS, k) && FORKS[k].some((f) => f.id === v))),
    perk: Object.fromEntries(Object.entries(obj(q.perk)).filter(([, v]) => Number.isFinite(v))),
    ...(p.pell ? { pell: mendPell(p.pell) } : {}),
  };
  for (const [k, d, a, b] of [
    ['max', 100, 1, 2000],
    ['hp', 100, 1, 2000],
    ['meter', 1, 0, 12],
    ['meterMax', 3, 0, 12],
    ['whet', 0, -5, 60],
    ['ate', 0, 0, 9999],
    ['arts', 0, 0, 9999],
    ['curse', 0, -5, 60],
    ['know', 0, 0, 3],
    ['form', 0, 0, 1],
    ['len', 1, 0, 5],
    ['third', 0, 0, 9999],
    ['saved', 0, 0, 1],
    ['bag', 0, 0, 5],
    ['wcop', 0, 0, 9999],
    ['wend', 0, 0, 99],
  ])
    // prettier-ignore
    if (out[k] !== undefined) out[k] = num(out[k], d, a, b);
  return out;
}
// who may stand where. Ordinary rooms spell a visitor '@reed', and only ever first; '%reed' is what is left of somebody
const CROWN = /[:^](kindled|echoing|tidal)$/,
  small = (k) => typeof k === 'string' && (has(FOES, k.replace(CROWN, '')) || has(ENEMIES, k.replace(CROWN, '')) || (k[0] === '%' && has(MASTERS, k.slice(1)))),
  foe = (k) => typeof k === 'string' && has(FOE, k.replace(CROWN, '')),
  wave = (w) => Array.isArray(w) && w.length > 0 && w.length < 13 && w.every((k, i) => small(k) || (!i && typeof k === 'string' && k[0] === '@' && (k === '@pell' || k === '@slimy' || isRival(k.slice(1)) || has(MASTERS, k.slice(1))))); // prettier-ignore
export function mendStart(s) {
  s = obj(s);
  if (!has(DIFFS, s.diff)) return null;
  const o = { k: s.k, seed: num(s.seed, 1, -4294967296, 4294967296) | 0, diff: s.diff, p: mendBody(s.p) };
  if (Array.isArray(s.at)) o.at = s.at.slice(0, 6).map((v) => num(v, 0, -20, 20));
  if (s.k === 'r') {
    if (!Array.isArray(s.foes) || !s.foes.length || s.foes.length > 12) return null;
    o.foes = s.foes.map((f) => (Array.isArray(f) ? f.slice(0, 8) : f));
    if (o.foes.flat().some((k) => !foe(k))) return null;
    o.f = num(s.f, 1, 0, 40);
    o.tw = mendTwists(plain(obj(s.tw)));
    if (s.assist !== undefined) o.assist = num(s.assist, 1, 0.5, 3);
    for (const k of ['id', 'row']) if (/^[\w-]{1,24}$/.test(s[k] || '')) o[k] = s[k];
    return o;
  }
  if (!Array.isArray(s.a)) return null;
  const a = s.a;
  if (s.k === 'm') {
    if (!has(MASTERS, a[0]) && !['nobody', 'rest', 'slimy'].includes(a[0])) return null;
    const B = a[2] ? plain(a[2]) : null;
    if (B) {
      if (Array.isArray(B.open) && !(has(MASTERS, B.open[0]) && MASTERS[B.open[0]].strings[B.open[1]])) return null;
      if (B.kept && !(Array.isArray(B.kept) && B.kept.every((m) => [...MUTATIONS, ...DEEP].some((q) => q.id === m)))) return null;
      for (const k of ['with', 'allies']) if (B[k] && !(Array.isArray(B[k]) && B[k].every((q) => (k === 'with' ? small(q) : foe(q))))) return null;
    }
    o.a = [a[0], num(a[1], 0, 0, 40), B];
  } else if (s.k === 'w') {
    if (!Array.isArray(a[0]) || !a[0].length || a[0].length > 12) return null;
    if (!a[0].every(wave)) return null;
    const g = a[3] ? plain(a[3]) : null;
    if (g && !has(GOALS, g.k)) return null;
    if (g && g.pool && !(Array.isArray(g.pool) && g.pool.length && g.pool.every(small))) return null;
    o.a = [a[0].map((w) => w.slice()), num(a[1], 0, 0, 40), typeof a[2] === 'string' || Array.isArray(a[2]) ? plain(a[2]) : null, g];
  } else return null;
  for (const f of SIDE) if (s[f] !== undefined) o[f] = f === 'bare' ? !!s[f] : f === 'hitduels' ? (s[f] ? 1 : 0) : f === 'assist' ? num(s[f], 1, 0.5, 3) : f === 'mercy' ? num(s[f], 1, 0.2, 1) : f === 'firstH' ? num(s[f], 0, 0, 1) : f === 'hardH' ? num(s[f], 0, 0, HARDEST) : plain(s[f]); // prettier-ignore
  if (o.wriv) o.wriv = mendRivals(o.wriv);
  if (o.livewx) o.livewx = mendWx(o.livewx);
  if (o.pellyou) o.pellyou = mendHabits(s.pellyou);
  if (o.pellway) o.pellway = s.pellway === 2 ? 2 : 1;
  o.T = obj(o.T);
  if (o.T.other && !has(MASTERS, o.T.other)) return null;
  if (o.T.crowd && !(Array.isArray(o.T.crowd) && o.T.crowd.every((k) => has(MASTERS, k)))) return null;
  if (s.land !== undefined) {
    if (!has(LAND, s.land)) return null;
    o.land = s.land;
  }
  if (o.helpers && !Array.isArray(o.helpers)) o.helpers = [];
  o.uid = num(s.uid, 1, 1, 1e9) | 0;
  if (s.run) o.run = plain(obj(s.run));
  return o;
} // prettier-ignore
