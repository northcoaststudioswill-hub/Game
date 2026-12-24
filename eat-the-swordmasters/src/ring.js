// The ring on the shore: any fight you like, for nothing. No DOM. A start is plain data, so it can be written down and sent:
//   { k: 'r', foes: ['reed'] or [['skit','skit'], ['reed']], f: how much they bring, seed, diff, p: your body, tw: twists }
// foes that are names stand there together; foes that are lists come in one after another. RingSim is the ordinary fight with a few
// things overheard: it changes no rule of sim.js, only who is in the room and what is allowed.
import { Sim, DT } from './sim.js';
import { MASTERS, ENEMIES, HUNTER, BLADES } from './data.js';
import { FOES } from './below.js';
import { WBLADES } from './widedata.js';
import { school, redden } from './tides.js';
import { arm, fuse, FUSIONS, blank, food } from './forge.js';
import { land, meet, HOMEGROUND } from './roadsim.js';
import { Exact as Math } from './exact.js';
export const FOE = { ...ENEMIES, ...FOES, ...MASTERS, pell: HUNTER };
const isM = (k) => Object.hasOwn(MASTERS, k) || k === 'pell',
  num = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : undefined);
// What may be different about a fight. [least, most], or a list of what it can be
const TW = {
  hp: [1, 999], // all the health you have
  drain: [0, 20], // and how fast it leaves
  nocut: [0, 1], noguard: [0, 1], nodash: [0, 1], noart: [0, 1], nomove: [0, 1],
  cuts: [1, 99], // how many cuts there are in your arm
  shut: [0, 1], // cuts do nothing until they have fallen over
  bare: [0, 1],
  hpK: [0.01, 9], postK: [0.05, 9], dmgK: [0, 9], // theirs
  glint: [0.55, 2], // how long the glint gives you
  turns: [0, 9], // how many of them may swing at once. 0: no manners at all
  feint: [0, 1], // how often the wind-up comes first and the blow second
  red: [0, 1], gold: [0, 1],
  crown: ['kindled', 'echoing', 'tidal'],
  haz: ['shells', 'threads', 'lamps', 'all'],
  flood: [0, 1], rise: [0, 1], dark: [0, 1], talk: [0, 1],
  crowd: [0, 1], // they know everybody else's cuts as well
  swords: [0, 1], // a different sword every time somebody falls over
  last: [1, 600], // win by still being there
  want: ['parry', 'slip', 'break', 'eat', 'streak'], n: [1, 99], // or by doing this so many times
  out: [1, 600], // and lose by taking longer than this
  drill: [0, 1], str: [-1, 20], ph: [1, 3], // practice: nobody is hurt
  still: [0, 1], mortal: [0, 1], // and they only stand there; or you can be, after all
  late: [0, 1], // everything they do has a longer breath in front of it
  deep: [0, 99], // which course this was, at the long table
}; // prettier-ignore
export function mendTwists(t) {
  const o = {};
  for (const [k, r] of Object.entries(TW)) {
    if (t[k] === undefined || t[k] === null) continue;
    if (typeof r[0] === 'string') r.includes(t[k]) && (o[k] = t[k]);
    else if (num(t[k], ...r) !== undefined) o[k] = num(t[k], ...r);
  }
  return o;
}
// How much they bring, for how much you have grown: a fair fight for any body
export const match = (p) => {
  const n = Object.keys(p.mut || {}).length + (p.whet || 0) + ((p.techs || ['cut']).length - 1) * 0.5 + Object.keys(p.lesson || {}).length * 0.7;
  return Math.round(Math.min(3.6, n * 0.32) * 100) / 100;
}; // prettier-ignore
// the body you were born with
export const plainBody = (o = {}) => ({ blade: 'drowned', tech: 'cut', techs: ['cut'], mut: {}, lesson: {}, fork: {}, ...o });
const BUILT = {
  stomach: (p) => ((p.max += 30), (p.hp += 30)),
  abbot: (p) => ((p.max += 40), (p.hp += 40)),
};
// somebody from the coast, by themselves, brings the coast with them
export const homeground = (s) =>
  s.foes.length === 1 && typeof s.foes[0] === 'string' && Object.hasOwn(HOMEGROUND, s.foes[0]) ? HOMEGROUND[s.foes[0]] : null;
export class RingSim extends Sim {
  constructor(s) {
    super({ seed: s.seed, diff: s.diff });
    this.R = s.tw || {};
    this.from = s;
    this.ring = 1;
    if (s.assist) this.assist = s.assist;
    this.won = null;
    this.S = { t: 0, hurt: 0, hits: 0, blocks: 0, parry: 0, slip: 0, dash: 0, guard: 0, art: 0, cut: 0, broke: 0, both: 0, eat: 0, kill: 0, streak: 0, row: 0, still: 0, moved: 0 }; // prettier-ignore
  }
  start() {
    const s = this.from,
      R = this.R,
      p = this.p,
      b = s.p || {};
    p.max = p.hp = 100;
    for (const k of ['blade', 'tech', 'whet', 'curse', 'meterMax', 'ate']) if (b[k] !== undefined) p[k] = b[k];
    p.techs = (b.techs || ['cut']).slice();
    for (const k of ['mut', 'fus', 'lesson', 'fork', 'perk']) p[k] = { ...(b[k] || {}) };
    for (const k in BUILT) if (p.mut[k] || p.lesson[k]) BUILT[k](p);
    if (b.max) p.max = p.hp = b.max; // the long table keeps its own count
    if (b.hp) p.hp = Math.min(p.max, b.hp);
    if (!b.fus) fuse(p);
    arm(p, { [p.blade]: { lv: b.know || 0, form: b.form || 0 } });
    if (R.hp) p.max = p.hp = R.hp;
    p.meter = b.meter ?? 1;
    this.bare = !!R.bare;
    this.T = {
      flood: !!R.flood,
      rise: !!R.rise,
      turns: true, // manners are looked after below
      feint: false,
      crowd: R.crowd ? ['reed', 'cook', 'puppet', 'lamp'] : undefined,
    };
    const W = s.foes;
    this.floor = s.f || 0;
    if (Array.isArray(W[0])) {
      this.list = W.map((w) => w.slice());
      super.startWaves([['skit']], this.floor, this.hazard0(), R.dark ? { k: 'dark' } : null);
      // the ordinary way in is only borrowed for its tidying up
      this.enemies = [];
      this.ev = [];
      this.waves = this.list;
      this.nextWave();
    } else {
      this.clearField();
      if (homeground(s)) this.A = land(homeground(s));
      this.haz = this.hazard0();
      this.hazT = 4;
      this.waves = [];
      this.state = 'fight';
      this.goal = R.dark ? { k: 'dark' } : null;
      blank(this);
      if (p.mut.brood || p.mut.queen || p.fus.fourth) this.freshen();
      this.stand(W);
      p.z = 4.2;
      if (this.A.id) meet(this, this.enemies[0]);
    }
    this.goalLeft = R.n || 0;
    this.shift = 0;
    this.sayT = 2.2;
  }
  freshen() {
    // what startWaves would have woken (forge.js fresh), without the wave
    const w = this.nextWave;
    this.nextWave = () => {};
    const { haz, goal } = this;
    super.startWaves([['skit']], this.floor, haz, goal);
    this.nextWave = w;
    this.waves = [];
  }
  hazard0() {
    const h = this.R.haz;
    return h === 'all' ? ['shells', 'threads', 'lamps'] : h || null;
  }
  // people standing in a row, the first of them in the middle
  stand(L) {
    const w = Math.min(4, 9 / Math.max(1, L.length - 1));
    L.forEach((k, i) => {
      const e = this.spawn(k, (i - (L.length - 1) / 2) * w, -3.4 - (i % 2) * 0.8, isM(k.split(/[:^]/)[0]));
      e.spawnT = 0.2;
      e.cool = 0.8 + i * 0.9;
    });
  }
  nextWave() {
    const w = this.waves[0];
    if (w && w.some((k) => isM(k))) {
      this.waves.shift();
      this.stand(w);
      return null;
    }
    return super.nextWave();
  }
  get glint() {
    return super.glint * (this.R && this.R.glint ? this.R.glint : 1);
  }
  spawn(k, x, z, master) {
    const R = this.R,
      e = super.spawn(k, x, z, master);
    if (R.red) e.d = redden(e.d);
    if (R.gold) e.d = { ...e.d, strings: e.d.strings.filter((s) => s.steps.every((q) => !q.zones && !q.light)).map((s) => ({ ...s, steps: s.steps.map((q) => (q.red ? { ...q, red: 0 } : q)) })) }; // prettier-ignore
    if (R.late) e.d = { ...e.d, strings: e.d.strings.map((s) => ({ ...s, steps: s.steps.map((q, i) => ({ ...q, pre: q.pre + (i ? 0.12 : 0.3) })) })) };
    if (R.crowd && master && !e.learned) {
      e.d = school(e.d, { crowd: this.T.crowd.filter((q) => q !== k) });
      e.elite = e.elite || null;
    }
    if (R.crown && !e.elite) e.elite = R.crown;
    if (R.hpK) e.hp = e.max = e.max * R.hpK;
    if (R.postK) e.postMax *= R.postK;
    if (R.dmgK !== undefined) e.dmgK *= R.dmgK;
    if (R.ph) e.phase = R.ph;
    if (k === 'pell') e.hp = e.max = e.max * 1.5;
    return e;
  } // prettier-ignore
  step(inp) {
    const R = this.R,
      p = this.p,
      S = this.S;
    if (this.won === null && this.state === 'fight') {
      if (R.nocut || (R.cuts && S.cut >= R.cuts))
        // teeth are not a cut
        if (!this.enemies.some((e) => food(this, e) && Math.hypot(e.x - p.x, e.z - p.z) < 3.4 + e.r)) inp.atk = inp.atkH = false;
      if (R.noguard) inp.guard = inp.guardP = false;
      if (R.nodash) inp.dash = false;
      if (R.noart) inp.tech = false;
      if (R.nomove) inp.mx = inp.mz = 0;
    }
    super.step(inp);
    if (this.stop > 0 || this.won !== null) return;
    if (this.state === 'fight') {
      S.t = this.gt;
      if (inp.mx || inp.mz) S.moved++;
      if (R.drain && this.gt > 1 && !this.enemies.every((e) => e.st === 'dead')) {
        p.hp -= R.drain * DT;
        if (p.hp <= 0) ((p.hp = 0), (p.st = 'dead'), (p.t = 0), (this.state = 'dead'), this.emit('dead', {}));
      }
      if (R.talk) this.chatter();
      if (R.drill) this.drill();
      if (R.last && this.gt >= R.last) this.finish(true);
      if (R.out && this.gt >= R.out) this.finish(false, 'late');
      if (R.want === 'break' ? S.broke >= R.n : R.want === 'streak' ? S.row >= R.n : R.want && S[R.want] >= R.n) this.finish(true);
    }
    if (this.state === 'dead') this.settle(false);
    else if (this.state === 'choice' || this.state === 'clear') this.settle(!R.want || S[R.want === 'break' ? 'broke' : R.want] >= R.n, 'short');
  } // prettier-ignore
  settle(won, why) {
    if (this.won !== null) return;
    this.won = won ? 1 : 0;
    this.why = won ? null : why || 'dead';
    this.emit('bout', { won: this.won, why: this.why });
  }
  // over before anybody has fallen: they put their swords down
  finish(won, why) {
    this.state = 'clear';
    this.shots = [];
    this.rings = [];
    this.zones = [];
    this.after = [];
    this.mine = [];
    this.waves = [];
    for (const e of this.enemies) if (e.st !== 'dead') Object.assign(e, { st: e.master ? 'kneel' : 'dead', atk: null, t: 0, y: 0, off: false, left: 1, vx: 0, vz: 0 }); // prettier-ignore
    this.settle(won, why);
  }
  // ---- manners, and the lack of them
  stepEnemy(e) {
    const n = this.R.turns ?? (this.enemies.filter((o) => o.master && o.st !== 'dead').length > 1 ? 1 : 9);
    if (n && e.st === 'idle' && e.cool <= DT && this.enemies.filter((o) => o !== e && o.atk && o.st !== 'dead').length >= n)
      e.cool = 0.1 + (e.id % 3) * 0.06;
    super.stepEnemy(e);
  }
  begin(e, str) {
    const f = this.R.feint,
      q = str.steps[0];
    if (f && q.shape && !q.feint && !q.burst && !q.dig && !q.up && !q.lift && this.rnd() < f)
      str = {
        ...str,
        steps: str.steps.flatMap((s, i) =>
          s.shape && !s.feint && (!i || this.rnd() < f * 0.5)
            ? [
                { feint: 1, pre: 0.32 + 0.16 * this.rnd(), show: s.shape, rec: 0.05, flip: s.flip },
                { ...s, pre: 0.14 },
              ]
            : [s],
        ),
      };
    super.begin(e, str);
  }
  // several masters: the last one standing is the one who kneels
  fell(e, a) {
    const others = this.enemies.filter((o) => o !== e && o.master && o.st !== 'dead' && o.st !== 'kneel');
    if (this.R.drill) return ((e.hp = e.max), undefined);
    if (e.master && (others.length || this.waves.length)) {
      e.guest = e.k === 'pell' ? e.guest : true;
      if (e.k === 'pell') e.hunter = false;
      e.guest = true;
      super.fell(e, a);
      return;
    }
    if (e.master && e.k === 'pell') e.hunter = false;
    super.fell(e, a);
  }
  hurt(e, dmg, post, a, how) {
    if (this.R.shut && e.st !== 'broken' && how !== 'shot') {
      dmg *= 0.02;
      post *= 0.02;
    }
    super.hurt(e, dmg, post, a, how);
  }
  damage(d, a, blocked) {
    const safe = this.R.drill && !this.R.mortal;
    if (safe) d = Math.min(d, 1);
    super.damage(d, a, blocked);
    if (safe) this.p.hp = this.p.max;
  }
  brk(e) {
    super.brk(e);
    if (this.R.swords) {
      const K = Object.keys(BLADES).filter((k) => k !== this.p.blade && k !== 'stub' && !WBLADES[k]), // the ones from after there were codes stay out, or old codes would part
        p = this.p;
      p.blade = K[Math.floor(this.rnd() * K.length)];
      arm(p, {});
      p.combo = 0;
      if (p.st === 'atk') p.st = 'free';
      this.emit('sword', { blade: p.blade });
    }
  }
  chatter() {
    if ((this.sayT -= DT) > 0) return;
    const L = this.enemies.filter((e) => e.master && this.alive(e) && e.st !== 'broken');
    this.sayT = 1.7 + this.rnd();
    if (!L.length) return;
    this.shift++;
    this.emit('say', { e: L[this.shift % L.length], n: Math.floor(this.rnd() * 1000) });
  }
  // ---- practice: the same thing again, as often as you like, and nobody is any the worse for it
  drill() {
    const { str, ph, still } = this.R;
    this.p.meter = Math.max(this.p.meter, 1);
    // somebody small has been eaten. There is another
    if (this.endT > 0.5) {
      this.endT = 0; // and it is never over, however fast asleep they are
      if (!this.enemies.some((e) => e.st !== 'dead')) this.stand(this.from.foes);
    }
    for (const e of this.enemies) {
      if (still) e.cool = 1;
      if (!this.alive(e) && e.st !== 'broken') continue;
      if (e.hp < e.max * 0.7) e.hp = e.max;
      e.phase = ph || 1;
      if (!still && str >= 0 && e.d.strings[str]) {
        e.next = null;
        if (e.st === 'idle' && e.cool <= 0.1) {
          const s = e.d.strings[str],
            d = Math.hypot(this.p.x - e.x, this.p.z - e.z);
          e.cool = 0.1;
          e.unseen = 0;
          if (d < s.range + 1 && (e.wait = (e.wait || 0) + DT) > 0.35) {
            e.wait = 0;
            this.begin(e, s);
          }
        }
      }
    }
  }
  emit(k, d) {
    super.emit(k, d);
    const S = this.S;
    if (!S) return;
    if (k === 'hurt') ((S.hurt += d.d), S.hits++, (S.row = 0));
    else if (k === 'block') ((S.hurt += d.d), S.blocks++);
    else if (k === 'parry') (S.parry++, S.row++, (S.streak = Math.max(S.streak, S.row)));
    else if (k === 'slip') S.slip++;
    else if (k === 'dash') S.dash++;
    else if (k === 'guard') S.guard++;
    else if (k === 'tech') S.art++;
    else if (k === 'swing' && !d.thrown) S.cut++;
    else if (k === 'break') (S.broke++, (S.both = Math.max(S.both, this.enemies.filter((e) => e.st === 'broken').length)));
    else if (k === 'bite') S.eat++;
    else if (k === 'kill') S.kill++;
    else if (k === 'left' && !d.e.hunter) S.kill++;
  }
}
// ---------------------------------------------------------------- learning when
// Watches one phrase of theirs and what you did about it. After each blow it says how early or late you were, in thousandths.
//   beats: [{ at: when it lands, red, open: when the window opened, shut: when it closed, press, how: 'yes' | 'early' | 'late' | 'none' | 'drop' (let go of too soon) | 'away', by }]
export class Coach {
  constructor(sim) {
    this.sim = sim;
    this.L = []; // the phrase on show
    this.press = [];
    this.n = { yes: 0, all: 0, run: 0, best: 0 };
    this.from = 0;
  }
  on(v) {
    const s = this.sim,
      t = s.gt;
    if (v.k === 'wind' && v.e.atk && !v.e.atk.i) {
      if (this.L.some((b) => !b.how)) return;
      this.L = [];
      this.press = [];
      this.from = t;
      this.who = v.e;
    }
    if (v.k === 'guard' || v.k === 'dash') this.press.push({ t, k: v.k });
    if (v.k === 'glint' && !v.gone) {
      const A = v.e.atk;
      if (!A || (A.s.zones && !A.s.shape) || A.s.proj || A.s.ring || A.s.light) return;
      const at = t + s.glint;
      this.L.push({ at, red: v.red, seen: t, open: at - (v.red ? 0.24 : s.parryWin), shut: at + (v.red ? 0 : 0.05 * s.assist * s.diff.parry), e: v.e });
      if (this.L.length > 8) this.L.shift();
    }
    if (v.k === 'parry' || v.k === 'slip') {
      const b = this.near(t);
      if (b && !b.how) this.mark(b, 'yes');
    }
    if (v.k === 'hurt' || v.k === 'block') {
      const b = this.near(t);
      if (b && !b.how) b.took = t;
    }
  } // prettier-ignore
  near(t) {
    let b = null;
    for (const q of this.L) if (Math.abs(q.at - t) < 0.3 && (!b || Math.abs(q.at - t) < Math.abs(b.at - t))) b = q;
    return b;
  }
  last(b) {
    // the press that was meant for this one: right kind, nearest
    let q = null;
    for (const p of this.press) if (p.k === (b.red ? 'dash' : 'guard') && p.t > b.at - 0.5 && p.t < b.at + 0.3 && (!q || Math.abs(p.t - b.at) < Math.abs(q.t - b.at))) q = p; // prettier-ignore
    return q;
  }
  mark(b, how) {
    const q = this.last(b);
    b.press = q ? q.t : null;
    b.how = how;
    b.by = q ? Math.round((q.t - b.at) * 1000) : 0;
    this.n.all++;
    if (how === 'yes') (this.n.yes++, this.n.run++);
    else this.n.run = 0;
    this.n.best = Math.max(this.n.best, this.n.run);
    this.news = b;
  }
  tick() {
    const t = this.sim.gt;
    for (const b of this.L)
      if (!b.how && t > b.at + 0.3) {
        const q = this.last(b);
        // red that never came near you is not a mistake, and neither is gold
        if (!b.took && !q) this.mark(b, 'away');
        else this.mark(b, !q ? 'none' : q.t < b.open ? 'early' : q.t > b.shut ? 'late' : b.took ? 'drop' : 'yes');
        if (b.how === 'drop') return 'In time, but you moved on too soon';
        if (b.how === 'away') this.n.all--;
      }
  }
  say(b = this.news) {
    if (!b) return '';
    const n = Math.abs(b.by),
      A = b.red ? 'dash' : 'parry';
    if (b.how === 'yes') return b.red ? 'Through it' : n < 45 ? 'As it landed' : `Good, ${n} ms before it landed`;
    if (b.how === 'early') return `${Math.max(1, Math.round((b.open - b.press) * 1000))} ms too early`;
    if (b.how === 'late') return `${Math.max(1, Math.round((b.press - b.shut) * 1000))} ms too late`;
    if (b.how === 'away') return 'It did not reach you';
    return `No ${A}`;
  }
}
// what a string looks like, for a list to choose from: one mark for each blow
export const phrase = (s) =>
  s.steps.map((q) =>
    q.feint ? 'feint' : q.zones || q.light ? 'zone' : q.proj ? 'shot' : q.ring ? 'wave' : q.red ? 'red' : 'gold',
  );
export const fusesOf = (mut) => FUSIONS.filter((f) => f.of.every((m) => mut[m])).length;
