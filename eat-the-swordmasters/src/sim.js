// The fight itself. No graphics, no DOM, fixed 60 Hz step, so it can be played by bots in node.
import { GLINT, ENEMIES, MASTERS, DIFFS, BLADES, HUNTER } from './data.js';
import { FOES, shade } from './below.js';
import { GOALS } from './goals.js';
import { school, redden } from './tides.js';
import * as F from './forge.js';
import { Exact as Math } from './exact.js';
import * as R from './roadsim.js'; // the coast: other shapes of ground, and what people do on them
import * as Wd from './wideforge.js'; // the longer climb: swords and growths, its small ones, its ground
import * as Wf from './widefoes.js';
import * as Wg from './wideground.js';
import './wideset.js';
import { isRival, shape as shapeRival } from './widerivals.js';
import * as Lv from './liverules.js'; // rain, wind, fog and a low sun: sim.livewx
import * as U from './uppersim.js'; // above the chair: more ground, and what people do on it
import * as Kid from './kidfight.js';
import { foeDef } from './kid.js';
import * as Hc from './hitclash.js'; // two heavy blows that meet
import * as Hd from './hardhand.js'; // and more to think about, for somebody who does not. this.hardH, 0 to 1
import * as Pc from './pacefolk.js'; // people who are only passing through
import { GIVE } from './firsthand.js'; // more time, for somebody who keeps falling. this.firstH is how much of it: 0 to 1
export const DT = 1 / 60,
  ARENA = { x: 11, z: 7.6 };
const TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  hyp = Math.hypot;
export const wrap = (a) => {
  while (a > Math.PI) a -= TAU;
  while (a < -Math.PI) a += TAU;
  return a;
};
// direction convention: angle a points at (sin a, cos a) in (x, z)
const ang = (dx, dz) => Math.atan2(dx, dz);
// no sword at all. An open arm hardly hurts; answering a blow, or slipping through one, is what opens people
export const BARE = {
  combo: [
    { pre: 0.05, act: 0.08, rec: 0.18, r: 2.1, a: 2.2, dmg: 3, post: 1.5, step: 0.7 },
    { pre: 0.05, act: 0.08, rec: 0.18, r: 2.1, a: 2.2, dmg: 3, post: 1.5, step: 0.7, flip: 1 },
  ],
};
const OPENS = 2.6;

export class Sim {
  constructor(o = {}) {
    this.seed = o.seed ?? 1;
    this.diff = DIFFS[o.diff] || DIFFS.swim;
    this.assist = 1; // parry window multiplier from the options
    this.ev = [];
    this.t = 0;
    this.gt = 0;
    this.stop = 0;
    this.enemies = [];
    this.shots = [];
    this.rings = [];
    this.zones = [];
    this.inks = [];
    this.waves = [];
    this.after = [];
    this.lamps = [];
    this.husks = [];
    this.dust = []; // the Understudy's dust: harmless until she lights it
    this.cues = []; // things the masters promised, waiting for their moment
    this.bond = null;
    this.hand = 0;
    this.haz = null;
    this.hazT = 0;
    this.bare = false; // fighting with nothing in your hands
    this.A = { ...ARENA, kind: 'oval', k: 1, holes: [], t: 0 }; // the ground: roadsim.js has the odd ones
    this.anchor = null;
    this.wst = [];
    this.wpud = [];
    this.T = {}; // what the tide has changed about this room: rulesFor() in tides.js
    this.goal = null; // what this room asks for besides a fight: goals.js
    this.risen = []; // things that are about to get up again
    this.kid = undefined; // the student, if it came: kidfight.js
    this.livewx = undefined; // the weather, if it matters: liverules.js
    this.kidIs = undefined; // and who it is, if it is the one being fought: a sum() from kid.js
    this.hitduel = null; // hitclash.js. sim.hitduels says whether there are any
    this.uid = 1;
    this.stats = { parry: 0, hurt: 0, eaten: 0, slips: 0, red: 0, gold: 0, early: 0 }; // the last three: what got you, for the words afterwards
    this.floor = 0;
    this.state = 'idle';
    this.endT = 0;
    this.p = {
      x: 0,
      z: 3,
      a: Math.PI,
      vx: 0,
      vz: 0,
      hp: 100,
      max: 100,
      st: 'free',
      t: 0,
      combo: 0,
      comboT: 0,
      dash: 1,
      dashCd: 0,
      inv: 0,
      meter: 1,
      meterMax: 3,
      blade: 'drowned',
      whet: 0,
      ate: 0,
      arts: 0,
      tech: 'cut',
      techs: ['cut'],
      mut: {},
      fus: {}, // see forge.js
      fork: {},
      fed: {},
      know: 0,
      form: 0,
      lesson: {},
      perk: {},
      guard: 0,
      guardT: 9,
      lastGuard: 9,
      streak: 0,
      slip: 0,
      third: 0,
      saved: 0,
      self: 0,
      selfT: 0,
      lamps: 0,
      lampT: 0,
      buf: null,
      bufT: 0,
      r: 0.45,
      eat: null,
      y: 0,
      still: 0,
      poised: 0,
      fav: 0,
      decoy: null,
    };
    F.blank(this);
    U.blank(this);
  }
  rnd() {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  emit(k, d) {
    this.ev.push({ k, ...d });
  }
  // A fight on the stair, from now on: circles burn a tenth longer, whatever follows them waits until you could be out of them, and nobody
  // begins with no wind-up at all. Trials, and fights written down before there was any of this, are as they were
  get fair() {
    return this.firstH !== undefined;
  }
  get glint() {
    return GLINT * this.diff.glint * (1 + GIVE.glint * (this.firstH || 0));
  }
  get parryWin() {
    const p = this.p;
    return (
      0.17 *
      this.assist *
      this.diff.parry *
      (p.mut.eye ? 1.35 : 1) *
      (p.lesson.reed ? 1.45 : 1) *
      (1 + 0.13 * ((p.perk || {}).ear || 0))
    );
  }
  get meterCap() {
    return this.p.meterMax + (this.p.lesson.lamp ? 1 : 0) + (this.p.mut.sac ? 1 : 0);
  }

  get kit() {
    return this.bare ? BARE : BLADES[this.p.blade];
  }
  clearField() {
    this.hitduel = null;
    this.enemies = [];
    this.shots = [];
    this.rings = [];
    this.zones = [];
    this.inks = [];
    this.after = [];
    this.lamps = [];
    this.husks = [];
    this.dust = [];
    this.cues = [];
    this.bond = null;
    this.hand = 0;
    this.haz = null;
    this.goal = null;
    this.risen = [];
    this.anchor = null;
    this.wst = []; // what stands about: wideground.js
    this.whid = null; // nobody is still hidden from a fight that is over
    this.whidT = 0;
    this.wpud = [];
    const p = this.p;
    Object.assign(p, {
      x: 0,
      z: 3,
      a: Math.PI,
      vx: 0,
      vz: 0,
      st: 'free',
      t: 0,
      hardL: 0,
      inv: 0.6,
      combo: 0,
      buf: null,
      self: 0,
      boil: 0,
      lamps: 0,
      eat: null,
      guard: 0,
      streak: 0,
      y: 0,
      still: 0,
      poised: 0,
      fav: 0,
      decoy: null,
    });
    F.blank(this);
    U.blank(this);
    if (p.lesson.lamp || p.mut.sac) p.meter = Math.max(p.meter, 1);
  }
  startWaves(waves, floor = 0, haz = null, goal = null) {
    Wg.before(this, goal);
    if (this.tape) this.tape.begin(this, 'w', [waves, floor, haz, goal]); // replay.js writes every fight down
    this.floor = floor;
    this.clearField();
    this.haz = haz;
    this.hazT = 4;
    this.waves = waves.map((w) => w.slice());
    this.state = 'fight';
    this.endT = this.paceT = 0;
    this.goal = goal;
    Wg.lay(this);
    if (goal && GOALS[goal.k].start) GOALS[goal.k].start(this, goal);
    F.fresh(this);
    if (this.kid) Kid.place(this);
    this.nextWave();
  }
  // B is what bond() in run.js worked out from who you ate and spared. See there for what each field means.
  startMaster(id, floor = 0, B = null) {
    Wg.plain(this);
    if (this.tape) this.tape.begin(this, 'm', [id, floor, B]);
    this.floor = floor;
    this.clearField();
    this.waves = [];
    this.state = 'fight';
    this.endT = 0;
    const e = this.spawn(id, 0, -3.4, true);
    e.spawnT = 0.2;
    if (this.firstH) e.hp = e.max = e.max * (1 - GIVE.tired * this.firstH);
    if (this.T.learned || this.T.crowd) {
      e.d = school(e.d, this.T);
      e.learned = this.T.learned;
      if (this.T.crowd) e.elite = 'echoing';
    }
    Hd.meet(this, e);
    if (B) this.pact(e, B);
    R.meet(this, e, B);
    F.fresh(this);
    if (this.kid) Kid.place(this);
    return e;
  }
  pact(e, B) {
    this.bond = B;
    if (B.hp) e.hp = e.max = e.max * B.hp;
    if (B.post) e.postMax *= B.post;
    if (B.plain) e.plain = true;
    if (B.gift) {
      e.gift = 1;
      e.cool = 3;
    }
    if (B.open)
      e.next =
        typeof B.open === 'object' ? B.open : e.d.strings.find((s) => (B.open === 'opener' ? s.opener : s === e.d.strings[0]));
    if (B.tell) e.tell = B.tell;
    (B.with || []).forEach((k, i) => {
      const a = this.spawn(k, (i ? -1 : 1) * 3.4, -3.8);
      a.vow = e.id;
      a.hp = a.max = a.max * 0.8;
      a.cool += 1 + i;
    });
  }
  // the second lesson is when other people's promises come due
  due(e) {
    const B = this.bond || {};
    if (this.T.other) this.cues.push({ t: 1.4, k: 'other', e, who: this.T.other });
    // whoever said they would see you upstairs
    if (e.phase === 2) (this.helpers || []).forEach((k, i) => this.cues.push({ t: 2.2 + i * 1.6, k: 'helper', who: k, e }));
    if (B.call === 'hands') this.cues.push({ t: 1.2, k: 'hands', e });
    if (B.call === 'hand') this.cues.push({ t: 1.2, k: 'hand', e });
    if (B.call === 'walkon') this.cues.push({ t: 1.6, k: 'walkon', e });
    (B.allies || []).forEach((k, i) => this.cues.push({ t: 0.5 + i * 0.26, k: 'ally', who: k, e }));
  }
  cue(c) {
    const e = c.e;
    if (!this.alive(e)) return;
    if (c.k === 'hands') {
      [-1, 1].forEach((s) => {
        const a = this.spawn('skit', clamp(e.x + s * 2.6, -9, 9), clamp(e.z - 1, -6, 6));
        a.vow = e.id;
        a.strung = 1;
      });
    }
    if (c.k === 'hand') this.hand = 1.0;
    if (c.k === 'walkon' && e.st !== 'broken') this.brk(e);
    if (c.k === 'ally') e.hp = Math.max(1, e.hp - e.max * 0.025);
    if (c.k === 'other') {
      // the one who also lives on this floor. They come and go on their own terms: see second() below
      const o = this.spawn(c.who, clamp(-this.p.x * 0.5, -6, 6), -5, true);
      Object.assign(o, { guest: true, second: e.id, spawnT: 0.5, cool: 1.6, dmgK: o.dmgK * 0.85 });
      o.hp = o.max = o.max * 0.32;
      o.postMax *= 0.45;
    }
    if (c.k === 'helper') {
      if (c.who === 'hand') {
        e.hp = Math.max(1, e.hp - e.max * 0.06);
        e.post += e.postMax * 0.7;
        e.postT = 2;
      }
      if (e.st !== 'broken' && (c.who !== 'hand' || e.post >= e.postMax)) this.brk(e);
    }
    this.emit('cue', { c: c.k, who: c.who, e });
  }
  nextWave() {
    const w = this.waves.shift();
    if (w[0][0] === '@') {
      const g = this.guest(w[0].slice(1));
      // the post comes along for the practice
      for (const k of w.slice(1))
        Object.assign(this.spawn(k, clamp(g.x + (g.x > 0 ? -3.4 : 3.4), -8, 8), g.z, false), { cool: 2.4, vow: g.id });
      return g;
    }
    w.forEach((k, i) => {
      const a = ((i + 0.5) / w.length) * Math.PI - Math.PI / 2 + (this.rnd() - 0.5) * 0.3;
      const s = this.spawn(k, Math.sin(a) * 7.4, -Math.cos(a) * 4.4 - 0.6);
      s.cool += i * 0.55 + ((this.p.perk || {}).sandals ? 1.1 : 0);
    });
  }
  // somebody with a name turns up in an ordinary room. They leave when beaten.
  guest(k) {
    const p = this.p,
      e = this.spawn(k, clamp(-p.x * 0.3, -4, 4), p.z < -0.5 ? 3.8 : -3.8, true);
    if (this.A.id) Object.assign(e, R.spot(this.A, e.x, e.z));
    e.spawnT = 0;
    e.guest = true;
    e.cool = 0.8;
    if (k === 'pell') {
      const H = this.hunter || { n: 1 };
      e.hunter = true;
      e.n = H.n;
      e.learned = H.how;
      e.hp = e.max = e.max * (1 + 0.07 * Math.min(5, H.n - 1));
      if (e.learned === 'cut') e.d = { ...e.d, keep: 4.8 };
      e.tal = { parry: 0, cut: 0, art: 0, dash: 0 };
    } else if (isRival(k)) {
      const m = (this.wriv || {})[k] || {};
      e.d = shapeRival(k, m);
      e.r = e.d.r;
      e.n = (m.n || 0) + 1;
      e.wriv = m;
      e.hp = e.max = e.max * (1 + 0.07 * Math.min(5, m.n || 0));
    } else {
      e.hp = e.max = e.max * 0.42;
      e.postMax *= 0.7;
      e.dmgK *= 0.8;
    }
    this.emit('guest', { e });
    return e;
  }
  spawn(k, x, z, master = false) {
    let el = null;
    let cr = null;
    if (k.includes(':')) [k, el] = k.split(':');
    if (k.includes('^')) [k, cr] = k.split('^'); // the crown alone, not the size
    const sh = k[0] === '%'; // what is left of somebody you ate
    if (sh) k = k.slice(1);
    let d = k === 'pell' ? HUNTER : sh ? shade(k) : FOES[k] || (master ? MASTERS[k] : ENEMIES[k]);
    if (k === 'kid' && this.kidIs) d = foeDef(this.kidIs);
    if (this.T.red && !master) d = redden(d);
    // how far foes keep pace with what you grow. Not at all if you left your sword behind; a little less on a rising tide
    const up = this.bare ? 0 : this.T.eased ? 0.88 : 1;
    const hpK =
      (master ? 1.2 + 0.05 * up + (0.09 + 0.41 * up) * this.floor : 1 + (0.27 + 0.27 * up) * this.floor) *
      (el ? 5.5 : 1) *
      this.diff.hp;
    const e = {
      id: this.uid++,
      k,
      d,
      master,
      x,
      z,
      a: 0,
      vx: 0,
      vz: 0,
      hp: d.hp * hpK,
      max: d.hp * hpK,
      post: 0,
      elite: el || cr,
      postMax: d.post * (el ? 3.2 : 1) * (master ? 1 : 1 + 0.12 * this.floor),
      postT: 0,
      st: 'idle',
      t: 0,
      r: d.r,
      cool: 0.5 + this.rnd() * 0.5,
      spawnT: 0.7,
      phase: 1,
      atk: null,
      side: this.rnd() < 0.5 ? -1 : 1,
      last: -1,
      flash: 0,
      y: 0,
      dmgK: (1.2 + 0.08 * up + (master ? 0.09 + 0.18 * up : 0.15 + 0.15 * up) * this.floor + (el ? 0.2 : 0)) * this.diff.dmg,
      shade: sh,
      ex: x + 2,
      ez: z,
      ea: 0,
      slow: 0,
    };
    this.enemies.push(e);
    R.born(this, e);
    Wf.born(this, e);
    this.emit('spawn', { e });
    return e;
  }

  target(range = 99, aim = null) {
    let b = null,
      bs = 1e9;
    const p = this.p;
    for (const e of this.enemies) {
      if (e.st === 'dead' || e.st === 'kneel' || e.spawnT > 0.35) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = hyp(dx, dz) - e.r;
      if (d > range) continue;
      const off = aim == null ? 0 : Math.abs(wrap(ang(dx, dz) - aim));
      if (aim != null && off > 1.25) continue;
      const s = d + off * 2.2 - (e.st === 'broken' ? 1.5 : 0) + (e.kup ? 5 : 0) + (e.asleep ? 7 : 0);
      if (s < bs) {
        bs = s;
        b = e;
      }
    }
    return b;
  }

  // input: {mx,mz (move -1..1), aim (angle|null), atk, dash, tech (pressed edges), guard (held), guardP (edge)}
  step(inp) {
    const p = this.p;
    if (this.tape) inp = this.tape.step(this, inp);
    this.t += DT;
    // a defensive press outranks a cut or an art pressed with it or waiting, and waits long enough to outlast being hurt or a dash
    const def = p.buf === 'guard' || p.buf === 'dash';
    if (inp.atk && !def) {
      p.buf = 'atk';
      p.bufT = 0.26;
    }
    if (inp.tech && !def) {
      p.buf = 'tech';
      p.bufT = 0.2;
    }
    if (inp.guardP) {
      if (this.lateParry()) p.buf = null;
      else {
        p.buf = 'guard';
        p.bufT = 0.27;
      }
    }
    if (inp.dash) {
      p.buf = 'dash';
      p.bufT = 0.27;
      p.dashTo = inp.dashTo ?? null;
    }
    if (this.stop > 0) {
      this.stop -= DT;
      return;
    }
    if (this.hitduel) return Hc.hold(this, inp, DT);
    this.gt += DT;
    this.stepPlayer(inp);
    if (this.hitduel) return; // this very moment, and not one step later
    if (!U.held(this)) {
      for (const e of this.enemies) this.stepEnemy(e);
      if (this.kid) Kid.step(this);
      this.stepField();
      R.ground(this);
      Wg.step(this);
      Lv.step(this);
      if (this.waves.length && this.state === 'fight') Pc.step(this); // somebody who does not wait until they are all down
    }
    U.ground(this);
    if (this.goal && this.state === 'fight') GOALS[this.goal.k].step(this, this.goal);
    this.collide();
    this.enemies = this.enemies.filter((e) => !(e.st === 'dead' && e.t > 0.9));
    if (this.risen.length) this.rise();
    if (
      this.state === 'fight' &&
      !this.enemies.some((e) => e.st !== 'dead' && !(e.st === 'kneel' && !e.master) && !Wf.quiet(e)) &&
      !this.risen.length &&
      !(this.goal && this.goal.open) &&
      p.st !== 'dead'
    ) {
      if (this.waves.length) {
        this.endT += DT;
        if (this.endT > 0.7) {
          this.endT = 0;
          this.nextWave();
        }
      } else {
        this.endT += DT;
        if (this.endT > 1.0) {
          Wf.goHome(this);
          this.state = 'clear';
          if (p.lesson.abbot) this.heal(15);
          F.finished(this);
          this.emit('clear', {});
        }
      }
    }
  }
  heal(n) {
    if (Wd.kept(this)) return;
    const p = this.p,
      a = Math.max(0, Math.min(n, (p.mut.famine ? Math.ceil(p.max * 0.5) : p.max) - p.hp));
    p.hp += a;
    if (a > 0) this.emit('heal', { n: Math.round(a) });
  }
  gain(n) {
    if (this.p.mut.sac) n *= 1.4;
    const p = this.p,
      b = Math.floor(p.meter);
    p.meter = Math.min(this.meterCap, p.meter + n);
    if (Math.floor(p.meter) > b) this.emit('charge', {});
  }

  stepPlayer(inp) {
    const p = this.p;
    p.t += DT;
    p.inv = Math.max(0, p.inv - DT);
    p.bufT -= DT;
    if (p.bufT <= 0) p.buf = null;
    p.guardT += DT;
    p.lastGuard += DT;
    p.comboT -= DT;
    const dashMax = p.mut.twodash ? 2 : 1;
    if (p.dash < dashMax) {
      p.dashCd -= DT;
      if (p.dashCd <= 0) {
        p.dash++;
        p.dashCd = p.mut.slick ? 0.32 : 0.55;
      }
    }
    if (p.decoy) {
      const q = p.decoy;
      q.t += DT;
      if (q.t > 4) {
        p.decoy = null;
        F.curtain(this, q);
        this.emit('curtain', { x: q.x, z: q.z });
        for (const e of this.enemies)
          if (this.alive(e) && hyp(e.x - q.x, e.z - q.z) < 3 + e.r) this.hurt(e, 45, 40, ang(e.x - q.x, e.z - q.z), 'tech');
      }
    }
    if (p.st === 'dead') return;
    const ml = hyp(inp.mx, inp.mz),
      mx = ml > 1 ? inp.mx / ml : inp.mx,
      mz = ml > 1 ? inp.mz / ml : inp.mz,
      moving = ml > 0.15;
    F.tick(this, inp, moving);
    let dir = moving ? ang(mx, mz) : null,
      sp = 0;
    const canAct = p.st === 'free' || p.st === 'guard' || (p.st === 'atk' && p.t > p.c.pre + p.c.act);
    // parry and dash cancel everything except being hurt, so the game never ignores a defensive press
    if (p.buf === 'guard' && (canAct || p.st === 'atk' || p.st === 'cast' || p.st === 'wind')) {
      p.buf = null;
      p.st = 'guard';
      p.t = 0;
      p.win = p.lastGuard < 0.32 ? this.parryWin * 0.6 : this.parryWin;
      p.guardT = 0;
      p.lastGuard = 0;
      const e = this.threat();
      if (e) p.a = ang(e.x - p.x, e.z - p.z);
      R.seen(this, 'guard');
      this.emit('guard', {});
    } else if (p.buf === 'dash' && p.dash > 0 && (canAct || p.st === 'atk' || p.st === 'cast' || p.st === 'wind')) {
      p.buf = null;
      F.dash(this);
      dir = p.dashTo ?? dir;
      p.dash--;
      if (p.dashCd <= 0) p.dashCd = p.mut.slick ? 0.32 : 0.55;
      p.st = 'dash';
      p.t = 0;
      p.da = dir ?? p.a + Math.PI;
      p.a = dir ?? p.a;
      p.inv = Math.max(p.inv, 0.27);
      p.slipped = false;
      if (p.mut.husk) this.husks.push({ x: p.x, z: p.z, a: p.a, t: 0 });
      R.seen(this, 'dash');
      this.emit('dash', { x: p.x, z: p.z, a: p.da });
    } else if (p.buf === 'tech' && canAct) {
      p.buf = null;
      if (F.trapdoor(this) || Wd.vow(this));
      else if ((p.meter >= 1 || F.blood(this)) && !(this.bond && this.bond.plain)) this.tech(inp, dir);
      else this.emit('empty', {});
    } else if (
      p.buf === 'atk' &&
      (p.st === 'free' || (p.st === 'guard' && p.t > p.win) || (p.st === 'atk' && p.t > p.c.pre + p.c.act + p.c.rec * 0.35))
    ) {
      p.buf = null;
      const aim = inp.aim ?? dir ?? p.a,
        br = this.enemies.find(
          (e) =>
            F.food(this, e) && hyp(e.x - p.x, e.z - p.z) < 3.4 + e.r && Math.abs(wrap(ang(e.x - p.x, e.z - p.z) - aim)) < 1.7,
        );
      if (br) {
        p.st = 'eat';
        p.t = 0;
        p.eat = br;
        br.bit = true;
        p.inv = 1.0;
        p.a = ang(br.x - p.x, br.z - p.z);
        this.emit('eat', { e: br });
      } else {
        const L = this.bare ? this.kit.combo : F.combo(p),
          mv = this.bare ? null : F.move(this);
        p.combo = p.st === 'atk' || p.comboT > 0 ? (p.combo + 1) % L.length : 0;
        if (p.recall) {
          p.recall = 0;
          p.combo = L.length - 1;
        }
        if (mv) p.combo = 0;
        p.c = mv || L[p.combo];
        const tg = this.target(p.c.thrust ? 4.6 : 3.6, aim);
        p.a = tg ? ang(tg.x - p.x, tg.z - p.z) : aim;
        const gap = tg ? hyp(tg.x - p.x, tg.z - p.z) - tg.r - (p.c.thrust ? 2.1 : 1.25) : 9;
        p.step = clamp(gap, -0.1, tg ? p.c.step + 1.1 : p.c.step);
        p.st = 'atk';
        p.t = 0;
        p.hits = new Set();
        F.swing(this, tg);
        R.seen(this, p.c.heavy ? 'heavy' : 'swing');
        this.emit('swing', { n: p.combo, a: p.a, c: p.c });
      }
    }
    if (p.lesson.toad && !p.poised) {
      p.still = (p.st === 'free' || p.st === 'guard') && !moving ? p.still + DT : 0;
      if (p.still > 0.6) {
        p.poised = 1;
        this.emit('poised', {});
      }
    }
    // still holding cut when a cut is over: some swords have learned to wait
    if (p.st === 'free' && p.buf == null && p.heldT > 0.24 && !inp.guard && F.holds(p)) {
      p.st = 'wind';
      p.t = 0;
      this.emit('draw', {});
    }
    // still holding the button after a parry, a dash or a cut: keep blocking. Only a fresh press can parry.
    if (p.st === 'free' && inp.guard && p.buf == null) {
      p.st = 'guard';
      p.win = this.parryWin;
      p.t = p.win + DT;
    }
    if (p.st === 'free') {
      sp = p.run > 0 ? 7.8 : 6.3;
      if (moving) p.a += clamp(wrap(dir - p.a), -0.3, 0.3);
    } else if (p.st === 'guard') {
      sp = 2.4;
      if (!inp.guard && p.t > p.win + 0.04) p.st = 'free';
    } else if (p.st === 'atk') {
      const c = p.c,
        T = c.pre + c.act;
      if (p.t < T) {
        const v = p.step / T;
        p.x += Math.sin(p.a) * v * DT;
        p.z += Math.cos(p.a) * v * DT;
      }
      if (p.t >= c.pre && p.t < T) {
        if (!p.did.edge) {
          p.did.edge = 1;
          F.edge(this, c);
        }
        const n = c.multi ? Math.floor(((p.t - c.pre) / c.act) * c.multi) : 0;
        if (n > (p.did.pass || 0)) {
          p.did.pass = n;
          p.hits = new Set();
        }
        this.cut(p, c);
      } else if (p.t >= T && !p.did.over) {
        p.did.over = 1;
        p.cutEnd = this.gt;
      }
      if (p.t > T + c.rec * 0.5) sp = 4;
      if (p.t > T + c.rec) {
        p.st = 'free';
        p.comboT = p.form ? 0.5 : 0.32;
      }
    } else if (p.st === 'wind') {
      sp = 2;
      F.wind(this, inp, dir);
    } else if (p.st === 'dash') {
      F.dashing(this);
      const v = (this.T.flood ? 25 : 21) * (1 - (p.t / 0.24) * 0.6);
      p.x += Math.sin(p.da) * v * DT;
      p.z += Math.cos(p.da) * v * DT;
      if (p.mut.wake && Math.floor(p.t * 30) % 2 === 0) this.inks.push({ x: p.x, z: p.z, t: 3.2, r: 0.9, age: 0 });
      if (p.t > 0.2) {
        p.st = 'free';
        F.dashed(this);
        p.vx = Math.sin(p.da) * (this.T.flood ? 12 : 5);
        p.vz = Math.cos(p.da) * (this.T.flood ? 12 : 5);
      }
    } else if (p.st === 'hurt') {
      p.x += p.vx * DT;
      p.z += p.vz * DT;
      p.vx *= 0.88;
      p.vz *= 0.88;
      if (p.t > 0.26) p.st = 'free';
    } else if (p.st === 'eat') {
      const e = p.eat,
        dx = e.x - p.x,
        dz = e.z - p.z,
        d = hyp(dx, dz),
        want = e.r + 0.85;
      if (d > want) {
        const m = Math.min(d - want, 16 * DT);
        p.x += (dx / d) * m;
        p.z += (dz / d) * m;
      }
      if (p.t > 0.42 && !e.ate) {
        e.ate = true;
        if (this.alive(e)) this.bite(e);
      }
      if (p.t > 0.62) {
        p.st = 'free';
        p.eat = null;
        p.inv = 0.35;
      }
    } else if (p.st === 'reed') {
      const v = 34;
      p.x += Math.sin(p.a) * v * DT;
      p.z += Math.cos(p.a) * v * DT;
      p.inv = 0.25;
      for (const e of this.enemies)
        if (!p.hits.has(e) && this.alive(e) && hyp(e.x - p.x, e.z - p.z) < e.r + 1.25) {
          p.hits.add(e);
          this.hurt(e, 44, 34, p.a, 'tech');
        }
      if (p.t > 0.23 && !F.thrust(this)) p.st = 'free';
    } else if (p.st === 'leap') {
      const L = p.lp,
        u = clamp(p.t / (L.T || 0.42), 0, 1);
      p.x = L.x0 + (L.x1 - L.x0) * u;
      p.z = L.z0 + (L.z1 - L.z0) * u;
      p.y = Math.sin(u * Math.PI) * 4.4;
      p.inv = 0.3;
      if (u >= 1) {
        p.y = 0;
        p.st = 'cast';
        p.t = 0.05;
        F.slam(this, (L.T || 0.42) === 0.42);
      }
    } else if (p.st === 'cast') {
      if (p.t > 0.26) p.st = 'free';
    }
    if (p.st === 'free' || p.st === 'guard' || p.st === 'atk' || p.st === 'wind') {
      if (this.T.flood) sp *= 0.93;
      const k = p.st === 'atk' && sp === 0 ? 0.6 : U.slick(this) ? 0.055 : this.T.flood ? 0.12 : 0.26;
      p.vx += (mx * sp - p.vx) * k;
      p.vz += (mz * sp - p.vz) * k;
      if (p.st !== 'atk' || sp) {
        p.x += p.vx * DT;
        p.z += p.vz * DT;
      }
    }
    if (p.boil > 0) {
      p.boil -= DT;
      p.boilT -= DT;
      if (p.boilT <= 0) {
        p.boilT = 0.35;
        for (const e of this.enemies)
          if (hyp(e.x - p.x, e.z - p.z) < 3 + e.r) this.hurt(e, 8, 6, ang(e.x - p.x, e.z - p.z), 'self');
        F.boiling(this, true);
      }
      if (p.boil <= 0) F.boiling(this, false);
    }
    if (p.self > 0) {
      p.self -= DT;
      p.selfT -= DT;
      const t = this.target(7);
      if (p.selfT <= 0 && t) {
        p.selfT = F.selfGap(p);
        const a = ang(t.x - p.x, t.z - p.z);
        this.emit('selfcut', { x: t.x + Math.sin(a) * (t.r + 1.1), z: t.z + Math.cos(a) * (t.r + 1.1), a: a + Math.PI });
        this.hurt(t, 12, 9, a + Math.PI, 'self');
      }
    }
    if (p.lamps > 0) {
      p.lampT -= DT;
      if (p.lampT <= 0) {
        const t = this.target();
        if (t) {
          p.lamps--;
          p.lampT = 0.16;
          const a = this.t * 4 + (p.lamps * TAU) / 5;
          F.toss(this, {
            x: p.x + Math.sin(a) * 1.3,
            z: p.z + Math.cos(a) * 1.3,
            a: ang(t.x - p.x, t.z - p.z) + (this.rnd() - 0.5),
            dmg: 15,
            post: 12,
            home: t,
            r: 0.3,
            flame: 1,
          });
          this.emit('lampfire', {});
        }
      }
    }
  }
  alive(e) {
    return e.y > -1 && !e.off && e.st !== 'dead' && e.st !== 'kneel' && e.spawnT < 0.35;
  }
  // who they think they are fighting
  mark(e) {
    return this.p.decoy || (e && e.mk) || F.mark(this) || this.p;
  }
  // a tongue or a line left lying out after a miss can be cut anywhere along it
  outSeg(e) {
    return e.st === 'rec' && e.atk && e.atk.s.open && !e.atk.hit ? e.atk.shape : null;
  }
  nearSeg(s, x, z) {
    const f = clamp((x - s.x) * Math.sin(s.a0) + (z - s.z) * Math.cos(s.a0), 0, s.len);
    return hyp(x - s.x - Math.sin(s.a0) * f, z - s.z - Math.cos(s.a0) * f);
  }
  threat() {
    let b = null,
      bt = 9;
    for (const e of this.enemies)
      if (e.atk && (e.st === 'pre' || e.st === 'glint' || e.st === 'act')) {
        const d = hyp(e.x - this.p.x, e.z - this.p.z);
        const s = (e.st === 'glint' ? 0 : 3) + d * 0.2;
        if (s < bt) {
          bt = s;
          b = e;
        }
      }
    return b || this.target(6);
  }
  dmgK() {
    const p = this.p;
    return (
      (1 + 0.12 * p.whet) *
      (p.mut.hunger ? 1 + Math.min(0.45, p.ate * 0.015) : 1) *
      (p.mut.hot && p.hp < p.max * 0.4 ? 1.45 : 1) *
      (p.mut.streak ? 1 + 0.08 * Math.min(5, p.streak) : 1) *
      (p.frenzy > 0 ? 1.25 : 1)
    );
  }
  cut(p, c) {
    if (Wd.hang(this, c)) return;
    for (const l of this.lamps)
      if (
        !l.dead &&
        hyp(l.x - p.x, l.z - p.z) < c.r + 0.6 &&
        Math.abs(wrap(ang(l.x - p.x, l.z - p.z) - p.a)) < Math.max(0.7, c.a / 2)
      ) {
        l.dead = 1;
        const t = this.target(20, p.a) || this.target();
        this.shots.push({ x: l.x, z: l.z, a: p.a, v: 19, dmg: 38, post: 34, own: 1, home: t, t: 0, r: 0.6 });
        this.stop = Math.max(this.stop, 0.05);
        this.emit('lampfire', { x: l.x, z: l.z });
      }
    const reach = F.reach(p, c);
    R.cutThings(this, c, reach);
    Wg.cut(this, c, reach);
    Wd.keepUp(this, c, reach);
    U.cutThings(this, c, reach);
    for (const e of this.enemies) {
      if (p.hits.has(e) || !this.alive(e) || Wf.above(e) || Wd.miss(this, e, c)) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = hyp(dx, dz),
        seg = this.outSeg(e);
      if (seg && this.nearSeg(seg, p.x, p.z) < Math.min(reach, 2.6))
        this.emit('tongue', { e, x: p.x + Math.sin(p.a), z: p.z + Math.cos(p.a) });
      else if (d - e.r > reach || (d > e.r + 0.4 && Math.abs(wrap(ang(dx, dz) - p.a)) > c.a / 2 + e.r / d)) continue;
      if (Hc.catches(this, e, c)) return;
      p.hits.add(e);
      let k = this.dmgK() * F.bite(this, e, c);
      if (p.lastCut && p.mut.barbs) k *= 1.6;
      if (p.slip > 0) {
        k *= 2;
        p.slip = 0;
      }
      if (p.poised) {
        k *= 2;
        p.poised = p.still = 0;
      }
      if (e.gift) {
        k *= 8;
        e.gift = 0;
        e.post += e.postMax * 0.5;
        this.emit('gift', { e });
      }
      this.hurt(e, c.dmg * k, c.dmg * (c.post ?? 0.62), p.a, c.heavy ? 'heavy' : 'cut');
      this.gain(0.045 * (c.gain || 1));
      F.struck(this, e, c);
      U.struck(this, e, c);
      if (p.lastCut && p.mut.under && !e.d.heavy && !e.master) {
        e.vx = -Math.sin(p.a) * 6;
        e.vz = -Math.cos(p.a) * 6;
      }
    }
    for (const s of this.shots)
      if (!s.own && hyp(s.x - p.x, s.z - p.z) < reach && Math.abs(wrap(ang(s.x - p.x, s.z - p.z) - p.a)) < c.a / 2) {
        s.dead = 1;
        this.emit('pop', { x: s.x, z: s.z });
      }
  }
  hurt(e, dmg, post, a, how) {
    if (!this.alive(e) || this.p.st === 'dead' || U.saved(this, e, dmg, post, a, how)) return;
    if (e.st === 'broken') dmg *= 1.5;
    if (e.st === 'bow' || this.outSeg(e)) dmg *= 1.3;
    if (e.hunter || e.learned) {
      const g = how === 'cut' || how === 'heavy' ? 'cut' : 'art';
      if (g === 'art' && e.learned === 'art') {
        dmg *= 0.5;
        post *= 0.5;
        this.emit('ward', { e, a });
      }
      if (e.tal) e.tal[g] += dmg;
    }
    F.deal(this, e, dmg, how);
    if (!this.alive(e)) return;
    if (this.p.lesson.puppet && e.hp >= e.max && how !== 'ink') dmg *= 1.7;
    if (this.nurseOf(e)) {
      dmg *= 0.3;
      post *= 0.3;
      this.emit('ward', { e, a });
    }
    const g = R.guarded(this, e, a, how) || U.guarded(this, e, a, how) || Wf.guarded(this, e, a, how);
    if (g) {
      dmg *= g[0];
      post *= g[1];
      this.emit('ward', { e, a });
    }
    if (e.master && this.mark() === this.p && (how === 'cut' || how === 'heavy')) {
      if (e.st === 'idle' || e.st === 'pre' || e.st === 'glint') {
        e.ward = (e.ward || 0) + 1;
        // somebody who has not understood this yet gets away with one more of them, and has a breath before the answer
        if (e.ward > 1 + (this.firstH > 0.3 ? 1 : 0)) {
          dmg *= 0.3;
          post *= 0.3;
          e.cool = GIVE.greed * (this.firstH || 0);
          e.greed = 1;
          this.stop = Math.max(this.stop, 0.05);
          this.emit('ward', { e, a });
        }
      }
    }
    e.hp -= dmg;
    if (this.kid) Kid.saw(this, e, dmg, post);
    e.flash = 0.12;
    e.postT = 1.3;
    if (e.st !== 'broken') e.post += post * (this.p.mut.brittle ? 1.3 : 1);
    const heavy = how === 'heavy' || how === 'tech';
    this.stop = Math.max(this.stop, how === 'self' || how === 'shot' || how === 'ink' ? 0 : heavy ? 0.12 : 0.06);
    this.emit('hit', { e, dmg: Math.round(dmg), a, how, x: e.x, z: e.z });
    if (e.hp <= 0) return this.fell(e, a);
    if (e.post >= e.postMax && e.st !== 'broken') return this.brk(e);
    if (e.master && !e.guest && e.phase < 3) {
      const n =
        e.k === 'first' || e.d.three
          ? e.hp < e.max * 0.34
            ? 3
            : e.hp < e.max * (0.67 + Hd.sooner(this) * 0.5)
              ? 2
              : 1
          : Hd.third(this, e)
            ? 3
            : e.hp < e.max * (0.55 + Hd.sooner(this))
              ? 2
              : 1;
      if (n > e.phase) {
        e.phase = n;
        e.y = 0;
        e.atk = null;
        e.st = 'roar';
        e.t = 0;
        e.y = 0;
        e.off = false;
        this.emit('phase', { e });
        R.phase(this, e);
        if (e.k === 'first' || n === 2) this.due(e);
        return;
      }
    }
    if (!e.master && !g && how !== 'ink' && how !== 'self') {
      e.poise = (e.poise || 0) + 1;
      const pf = Hd.flinch(this);
      const armored =
        ((e.st === 'glint' || e.st === 'act') && !(this.p.mut.thin && (how === 'cut' || how === 'heavy') && !e.elite)) ||
        ((e.d.heavy || e.elite) && how !== 'tech') ||
        (e.poise >= pf && how !== 'tech');
      if (e.poise === pf) e.cool = 0;
      if (!armored) {
        e.st = 'stag';
        e.t = 0;
        e.stagT = heavy ? 0.42 : 0.26;
        e.atk = null;
        e.y = 0;
      }
      const kb = (heavy ? 7 : 3.4) * (e.d.heavy ? 0.3 : 1) * (this.bare ? 0.4 : 1);
      e.vx = Math.sin(a) * kb;
      e.vz = Math.cos(a) * kb;
    }
  }
  nurseOf(e) {
    if (e.d.nurse) return null;
    return this.enemies.find((n) => n.d.nurse && n.link === e.id && n.st !== 'dead' && n.st !== 'broken') || null;
  }
  brk(e) {
    e.y = 0;
    e.off = false;
    e.gift = 0;
    e.st = 'broken';
    e.t = 0;
    e.y = 0;
    e.bit = e.ate = false;
    e.atk = null;
    e.post = e.postMax;
    this.stop = 0.13;
    this.emit('break', { e });
    F.broke(this, e);
  }
  bite(e) {
    const p = this.p;
    this.wbite = 1;
    this.heal(e.master ? 10 : 6 + (p.mut.beak ? 0 : 0));
    if (p.mut.beak) this.heal(10);
    this.wbite = 0;
    if (!e.hunter) {
      this.stats.eaten++;
      p.ate++;
    }
    F.ate(this, e);
    if (p.mut.knives)
      for (let i = 0; i < 5; i++)
        F.toss(this, {
          many: 1,
          knife: 1,
          x: e.x,
          z: e.z,
          a: (i / 5) * TAU,
          v: 13,
          dmg: 16,
          post: 12,
          home:
            this.enemies.filter((o) => o !== e && this.alive(o))[i % Math.max(1, this.enemies.length - 1)] ||
            (e.master ? e : null),
        });
    this.gain(0.4);
    this.emit('bite', { e });
    R.bitten(this, e);
    this.stop = 0.1;
    if (!e.master) return this.fell(e, p.a);
    e.hp -= e.max * (this.bare ? (e.d.three ? 0.16 : 0.24) : 0.14);
    e.post = 0;
    e.st = 'idle';
    e.t = 0;
    e.cool = 0.9;
    e.vx = Math.sin(p.a) * 9;
    e.vz = Math.cos(p.a) * 9;
    if (e.hp <= 0) this.fell(e, p.a);
  }
  fell(e, a) {
    e.hp = 0;
    e.atk = null;
    e.t = 0;
    e.y = 0;
    e.off = false;
    this.stop = e.master ? 0.3 : 0.07;
    if (e.second) {
      // the other master of the floor, satisfied. The one who stayed feels it
      Object.assign(e, { st: 'dead', left: 1, vx: 0, vz: 0 });
      const m = this.enemies.find((o) => o.id === e.second);
      this.emit('bowedout', { e });
      if (m && this.alive(m) && m.st !== 'broken') {
        m.post += m.postMax * 0.4;
        m.postT = 2;
        if (m.post >= m.postMax) this.brk(m);
      }
    } else if (e.guest) {
      for (const o of this.enemies)
        if (o.vow === e.id && o.st !== 'dead') Object.assign(o, { st: 'dead', atk: null, t: 0, left: 1, vx: 0, vz: 0 });
      // beaten, not eaten
      e.st = 'dead';
      e.left = 1;
      const w = ang(e.x - this.p.x, e.z - this.p.z);
      e.vx = Math.sin(w) * 9;
      e.vz = Math.cos(w) * 9;
      this.shots = this.shots.filter((s) => s.own);
      this.rings = [];
      this.zones = this.zones.filter((z) => z.haz);
      this.after = this.after.filter((z) => z.haz);
      this.gain(1);
      this.emit('left', { e, how: e.hunter ? this.how(e) : null });
    } else if (e.master) {
      e.st = 'kneel';
      for (const o of this.enemies)
        if (o !== e && o.st !== 'dead') {
          o.st = 'dead';
          o.atk = null;
          o.t = 0;
          o.left = 1;
          o.vx = o.vz = 0;
        }
      this.dust = [];
      this.cues = [];
      this.hand = 0;
      this.p.decoy = null;
      this.shots = [];
      this.rings = [];
      this.zones = [];
      this.after = [];
      F.finished(this, e);
      F.blank(this);
      this.state = 'choice';
      this.emit('kneel', { e });
    } else {
      e.st = 'dead';
      e.vx = Math.sin(a) * 5;
      e.vz = Math.cos(a) * 5;
      F.killed(this);
      Wd.killed3(this, e);
      Wf.fell(this, e);
      if (this.p.lesson.cook) this.heal(3);
      this.gain(0.12);
      this.emit('kill', { e, a });
      if (this.T.rise && !e.got && !e.ate && !e.vow && !e.d.pop && this.state === 'fight')
        this.risen.push({ k: e.k + (e.elite ? ':' + e.elite : ''), x: e.x, z: e.z, t: 0, max: e.max });
      if (e.vow) {
        // they came to stand beside someone, and that someone felt it
        const m = this.enemies.find((o) => o.id === e.vow);
        if (m && this.alive(m) && m.st !== 'broken') {
          this.emit('vow', { e: m, from: e });
          m.post += m.postMax * (e.strung ? 0.1 : 0.2);
          m.postT = 2;
          if (m.post >= m.postMax) this.brk(m);
        }
      }
      if (e.d.pop && !e.popped) this.pop(e);
      U.killed(this, e);
    }
  }
  // on some tides whatever you did not eat gets up again, once, a little the worse for it
  rise() {
    for (const r of this.risen)
      if ((r.t += DT) > 2) {
        r.dead = 1;
        const e = this.spawn(r.k, r.x, r.z);
        e.got = 1;
        e.spawnT = 0.35;
        e.hp = e.max * 0.4;
        e.cool = 0.7;
        this.emit('gotup', { e });
      }
    this.risen = this.risen.filter((r) => !r.dead);
  }
  // answered: a guest of the table has shown you what they had to show
  sat(e) {
    Object.assign(e, { st: 'kneel', atk: null, t: 0, y: 0 });
    this.emit('sat', { e });
  }
  // a Huff goes off when it is cut down, and it is not on anybody's side
  pop(e) {
    e.popped = 1;
    this.emit('burst', { e, r: e.d.pop });
    for (const o of this.enemies)
      if (o !== e && this.alive(o) && hyp(o.x - e.x, o.z - e.z) < e.d.pop + o.r)
        this.hurt(o, 34, 30, ang(o.x - e.x, o.z - e.z), 'tech');
  }
  // what the hunter will remember about you
  how(e) {
    const T = e.tal,
      s = { parry: T.parry * 38, dash: T.dash * 34, cut: T.cut * 0.36, art: T.art * 0.8 };
    return Object.keys(s).reduce((a, b) => (s[b] > s[a] ? b : a));
  }
  // parries and slips in a row, for anyone who is watching
  cheer() {
    const p = this.p,
      M = this.enemies.find((e) => e.d.vain && this.alive(e));
    for (const e of this.enemies) if (e.tal && e.atk) e.tal[p.st === 'dash' ? 'dash' : 'parry']++;
    if (!M && !p.lesson.moth) return;
    p.fav++;
    if (p.fav >= (M ? 4 : 5)) {
      p.fav = 0;
      this.emit('flowers', {});
      this.heal(12);
    }
  }

  tech(inp, dir) {
    const p = this.p;
    p.arts++;
    if (!(p.mut.law && p.arts % 3 === 0) && !Wd.pays(this)) {
      if (p.meter >= 1) p.meter -= 1;
      else p.hp = Math.max(1, p.hp - 6);
    }
    const aim = inp.aim ?? dir ?? p.a,
      tg = this.target(14, aim) || this.target(6);
    p.a = tg ? ang(tg.x - p.x, tg.z - p.z) : aim;
    p.t = 0;
    p.st = 'cast';
    R.seen(this, 'tech');
    this.emit('tech', { id: p.tech, a: p.a, fork: p.fork[p.tech] });
    F.cast(this, p.tech, tg);
  }

  // ---- being hit
  inShape(s, x, z, r) {
    const dx = x - s.x,
      dz = z - s.z,
      d = hyp(dx, dz);
    if (s.t === 'disc') return d < s.r + r * 0.5;
    if (s.t === 'arc') return d < s.r + r * 0.5 && (d < 0.7 || Math.abs(wrap(ang(dx, dz) - s.a0)) < s.a / 2 + 0.1);
    const f = dx * Math.sin(s.a0) + dz * Math.cos(s.a0),
      l = dx * Math.cos(s.a0) - dz * Math.sin(s.a0);
    return f > -0.4 && f < s.len + r * 0.4 && Math.abs(l) < s.w / 2 + r * 0.5;
  }
  // returns 'miss' | 'parry' | 'guard' | 'hurt'
  strike(dmg, red, from, sx, sz) {
    const p = this.p;
    if (p.st === 'dead' || this.state === 'choice') return 'miss';
    if (p.st === 'dash' || p.inv > 0) {
      if (p.st === 'dash' && !p.slipped) {
        p.slipped = true;
        this.stats.slips++;
        Hd.answered(this, from, 'dash');
        this.gain(0.2);
        this.cheer();
        if (p.mut.slip) p.slip = 2;
        if (p.mut.waltz && !red) this.wwaltz = { a: ang(sx - p.x, sz - p.z), d: dmg, from };
        if (this.bare && from && this.alive(from) && from.st !== 'broken') {
          if (from.d.sit) this.sat(from);
          else {
            from.post += (12 + dmg * 0.4) * OPENS * 0.75;
            from.postT = 1.6;
            if (from.post >= from.postMax) this.brk(from);
          }
        }
        this.emit('slip', { x: p.x, z: p.z, d: dmg * (this.mercy ?? 1) });
      }
      return 'miss';
    }
    const a = ang(sx - p.x, sz - p.z);
    this.foe = from;
    if (!red && Wd.replies(this, a)) return (this.parried(a, dmg * (this.mercy ?? 1)), 'parry');
    if (!(p.st === 'guard' && p.t <= p.win && (!red || p.mut.tongue)) && (F.swallow(this, from, a) || U.coat(this, a)))
      return 'miss';
    if (p.st === 'guard' && (!red || (p.mut.tongue && p.t <= p.win))) {
      p.a = a;
      if (p.t <= p.win) {
        this.parried(a, dmg * (this.mercy ?? 1));
        if (red) F.redParried(this, from);
        return 'parry';
      }
      const d = dmg * (p.mut.crust ? 0.08 : 0.3);
      this.stats.early++;
      this.damage(d, a, true);
      F.blocked(this, from, a);
      return 'guard';
    }
    const hp = p.hp,
      streak = p.streak;
    this.stats[red ? 'red' : 'gold']++;
    Hd.answered(this, from, null);
    this.damage(dmg, a, false);
    p.late = red && !p.mut.tongue ? null : { t: this.t, d: hp - p.hp, a, from, dmg, streak };
    return 'hurt';
  }
  // A parry pressed up to 50 ms after the hit still counts: about what a screen and a thumb add between seeing and pressing.
  lateParry() {
    const p = this.p,
      L = p.late;
    p.late = null;
    if (!L || p.st !== 'hurt' || this.t - L.t > 0.05 * this.assist * this.diff.parry + 1e-6 || p.lastGuard < 0.32) return false;
    p.hp = Math.min(p.max, p.hp + L.d);
    this.stats.hurt -= L.d;
    p.streak = L.streak;
    p.inv = 0.1;
    this.foe = L.from;
    this.parried(L.a);
    if (L.from && this.enemies.includes(L.from)) this.deflected(L.from, L);
    return true;
  }
  // d: what it would have done to you, for whoever draws it
  parried(a, d = 0) {
    const p = this.p;
    this.stats.parry++;
    Hd.answered(this, this.foe, 'parry');
    p.streak++;
    p.third++;
    p.lastGuard = 9;
    this.cheer();
    if (p.mut.memory) {
      p.dash = Math.max(p.dash, p.mut.twodash ? 2 : 1);
      p.recall = 1;
    }
    this.stop = 0.12;
    this.gain(0.3);
    p.vx = -Math.sin(a) * 2.6;
    p.vz = -Math.cos(a) * 2.6;
    p.st = 'free';
    p.inv = Math.max(p.inv, 0.1);
    Lv.parried(this);
    this.emit('parry', { a, d, x: p.x + Math.sin(a) * 0.9, z: p.z + Math.cos(a) * 0.9 });
    if (p.mut.reverb && !p.fus.note) {
      this.emit('reverb', { x: p.x, z: p.z });
      for (const e of this.enemies)
        if (hyp(e.x - p.x, e.z - p.z) < 3 + e.r) this.hurt(e, 13, 6, ang(e.x - p.x, e.z - p.z), 'self');
    }
    if (p.lesson.thread && p.third % 3 === 0) {
      const t = this.target(5);
      if (t) {
        this.emit('selfcut', { x: p.x, z: p.z, a });
        this.hurt(t, 24, 16, a, 'heavy');
      }
    }
    F.parried(this, a, this.foe);
  }
  damage(d, a, blocked) {
    const p = this.p;
    if (this.state === 'clear') return; // it is over, and whatever was still in the air is not going to change that
    d = Math.max(1, Math.round(d * (this.mercy ?? 1) * (1 + 0.12 * (p.curse || 0)) * (p.mut.thin ? 1.25 : 1)));
    p.hp -= d;
    this.stats.hurt += d;
    if (!blocked) {
      p.streak = p.fav = 0;
      p.inv = 0.75;
      if (!F.steady(p) && !(p.mut.root && p.rooted)) {
        p.st = 'hurt';
        p.t = 0;
        p.vx = -Math.sin(a) * 9;
        p.vz = -Math.cos(a) * 9;
      }
      this.stop = 0.09;
    } else {
      p.vx = -Math.sin(a) * 4;
      p.vz = -Math.cos(a) * 4;
      this.stop = 0.03;
    }
    if (!blocked && this.goal) this.goal.hit = 1;
    this.emit(blocked ? 'block' : 'hurt', { d, a });
    if (this.kid && !blocked && p.hp > 0) Kid.guarded(this, this.foe);
    if (p.lesson.kid && !blocked) p.slip = 2; // what the student teaches
    if (!blocked && p.hp > 0) F.wounded(this, d, a);
    if (p.hp <= 0) {
      if (p.frenzy > 0) p.hp = 1;
      else if (this.firstH >= GIVE.last && !p.hardL) {
        // only just. Nobody says why
        p.hardL = 1;
        p.hp = 1;
        p.inv = 1.3;
      } else if (p.mut.hearts && !p.saved) {
        p.saved = 1;
        p.hp = 25;
        p.inv = 1.4;
        F.lastHeart(this);
        this.emit('hearts', {});
      } else if ((p.perk || {}).wbox) {
        // Mr Plank had it ready
        p.perk.wbox = 0;
        p.hp = 40;
        p.inv = 1.8;
        this.shots = this.shots.filter((s) => s.own);
        this.emit('wbox', { x: p.x, z: p.z });
      } else if ((p.perk || {}).wave) {
        p.perk.wave = 0;
        p.hp = 30;
        p.inv = 1.6;
        this.shots = this.shots.filter((s) => s.own);
        for (const e of this.enemies)
          if (this.alive(e) && e.st !== 'broken' && !e.master)
            Object.assign(e, {
              st: 'stag',
              stagT: 1.4,
              t: 0,
              atk: null,
              y: 0,
              vx: Math.sin(ang(e.x - p.x, e.z - p.z)) * 10,
              vz: Math.cos(ang(e.x - p.x, e.z - p.z)) * 10,
            });
        this.emit('wavelet', { x: p.x, z: p.z });
      } else {
        p.hp = 0;
        p.st = 'dead';
        p.t = 0;
        this.state = 'dead';
        this.emit('dead', {});
      }
    }
  }

  stepEnemy(e) {
    const you = this.p,
      p = this.mark(e),
      d = e.d;
    e.t += DT;
    e.flash = Math.max(0, e.flash - DT);
    e.slow = Math.max(0, e.slow - DT);
    if (e.spawnT > 0) {
      e.spawnT -= DT;
      return;
    }
    R.tick(this, e);
    Wf.tick(this, e);
    U.tick(this, e);
    if (e.st === 'dead') {
      e.x += e.vx * DT;
      e.z += e.vz * DT;
      e.vx *= 0.9;
      e.vz *= 0.9;
      return;
    }
    if (e.st === 'kneel') return;
    e.postT -= DT;
    if (e.postT <= 0 && e.st !== 'broken') e.post = Math.max(0, e.post - e.postMax * 0.11 * DT);
    const dx = p.x - e.x,
      dz = p.z - e.z,
      dist = hyp(dx, dz) || 0.01,
      to = ang(dx, dz),
      hasEcho = (d.echo && !e.guest) || (d.echoP && e.phase >= d.echoP);
    e.hasEcho = hasEcho;
    if (hasEcho && !(e.atk && (e.atk.s.echo || e.atk.s.both) && e.st !== 'pre')) {
      const tx = p.x + dx * 0.9,
        tz = p.z + dz * 0.9,
        k = 1 - Math.exp(-2.6 * DT);
      e.ex += (clamp(tx, -this.A.x + 1, this.A.x - 1) - e.ex) * k;
      e.ez += (clamp(tz, -this.A.z + 1, this.A.z - 1) - e.ez) * k;
      e.ea = ang(p.x - e.ex, p.z - e.ez);
    }
    e.x += e.vx * DT;
    e.z += e.vz * DT;
    e.vx *= 0.87;
    e.vz *= 0.87;
    if (d.nurse && e.t % 0.5 < DT) {
      let b = null,
        bd = 99;
      for (const o of this.enemies)
        if (o !== e && !o.d.nurse && o.st !== 'dead') {
          const q = hyp(o.x - p.x, o.z - p.z);
          if (q < bd) {
            bd = q;
            b = o;
          }
        }
      e.link = b ? b.id : 0;
    }
    if (e.st === 'broken') {
      if (e.t > (e.master ? 3.4 : 2.8) + (you.mut.brittle ? 1.2 : 0) + GIVE.down * (this.firstH || 0) && !e.bit) {
        if (Wd.round3(this, e)) return;
        e.st = 'idle';
        e.post = e.postMax * 0.35;
        e.cool = Hd.wait(this, e, 0.4);
      }
      return;
    }
    if (e.st === 'stag') {
      if (e.t > e.stagT) {
        e.st = 'idle';
        e.t = 0;
        e.cool = Math.max(e.cool, 0.25);
      }
      return;
    }
    if (e.st === 'bow') {
      // she cannot help it
      if (e.t > 1.9) {
        e.st = 'idle';
        e.t = 0;
        e.cool = 0.3;
      }
      return;
    }
    if (e.st === 'roar') {
      if (e.t > 1.0) {
        e.st = 'idle';
        e.t = 0;
        e.cool = 0.1;
      }
      return;
    }
    if (e.st === 'idle') {
      e.a += clamp(wrap(to - e.a), -(d.turn || 0.14), d.turn || 0.14);
      e.cool -= DT;
      if (d.flee) return GOALS.chase.flee(this, e, dist, to);
      if (U.idle(this, e, dist)) return;
      const sp = d.speed * (e.slow > 0 ? 0.45 : 1);
      let f = 0;
      if (dist > d.keep + 0.5) f = 1;
      else if (dist < d.keep - 0.7) f = -0.65;
      const s = this.enemies.length > 1 || e.master ? e.side * (f ? 0.35 : 0.6) : 0;
      if (this.rnd() < 0.005) e.side *= -1;
      if (!R.idle(this, e, to, dist) && !Wf.idle(this, e)) {
        const w = this.A.hole && f > 0 ? R.way(this.A, e.x, e.z, p.x, p.z) : to,
          vx = Math.sin(w) * f + Math.cos(w) * s,
          vz = Math.cos(w) * f - Math.sin(w) * s;
        e.x += vx * sp * DT;
        e.z += vz * sp * DT;
        e.mv = hyp(vx, vz) * sp;
      }
      if (d.vain && !this.watched(e)) {
        // she will not begin until you are looking. She will not wait forever either
        e.unseen = (e.unseen || 0) + DT;
        e.cool = Math.max(e.cool, 0.12);
        if (e.unseen > 1.8) {
          e.unseen = 0;
          this.begin(
            e,
            d.strings.find((s) => s.enter),
          );
        }
        return;
      }
      e.unseen = 0;
      if (e.cool <= 0 && you.st !== 'dead') {
        const busy = this.enemies.filter((o) => o !== e && o.atk).length;
        if (
          busy < (this.T.turns ? 3 : this.floor > 0 || this.enemies.length > 2 ? 2 : 1) + Hd.turns(this) ||
          (e.master && !e.second)
        ) {
          if (e.next && dist < e.next.range + you.r) {
            const s = e.next;
            e.next = null;
            return this.begin(e, s);
          }
          const all = d.strings.map((s, i) => [s, i]).filter(([s]) => dist < s.range + you.r && this.may(e, s)),
            g = e.greed ? all.filter(([s]) => s.greed) : [],
            c = g.length ? g : all.filter(([s]) => !s.greed);
          e.greed = 0;
          if (c.length) {
            let tot = 0;
            const w = c.map(([s, i]) => {
              const v = (s.w || 1) * (i === e.last ? 0.35 : 1);
              tot += v;
              return v;
            });
            let r = this.rnd() * tot,
              j = 0;
            while (j < c.length - 1 && (r -= w[j]) > 0) j++;
            e.last = c[j][1];
            this.begin(e, c[j][0]);
          }
        } else e.cool = 0.12;
      }
      return;
    }
    const A = e.atk;
    if (!A) {
      e.st = 'idle';
      return;
    }
    const s = A.s;
    const fx = s.echo ? e.ex : e.x,
      fz = s.echo ? e.ez : e.z;
    if (e.st === 'pre') {
      const w = ang(p.x - fx, p.z - fz);
      const run = R.pre(this, e, s, dist, to);
      if (run) return;
      if (s.echo) e.ea = w;
      else if (!s.hind) e.a += clamp(wrap(to - e.a), -0.2, 0.2);
      if (s.up) {
        // up past the lights, and the lights look for you
        {
          const u = clamp(e.t / 0.45, 0, 1);
          e.y = 9 * u * u;
        }
        e.off = e.t > 0.3;
        e.lx = p.x;
        e.lz = p.z;
      }
      if (s.lift) e.y = 1.3 * clamp(e.t / 0.4, 0, 1);
      if (s.suck && you.st !== 'dash' && dist > 1.4) {
        you.x -= Math.sin(ang(you.x - e.x, you.z - e.z)) * s.suck * DT;
        you.z -= Math.cos(ang(you.x - e.x, you.z - e.z)) * s.suck * DT;
      }
      const pre =
        (A.i || !this.fair || !s.shape ? s.pre : Math.max(0.18, s.pre)) *
        (e.master && e.phase > 1 && !d.even ? 0.92 : 1) *
        (A.i ? 1 : 1 + GIVE.pre * (this.firstH || 0));
      if (s.feint && e.t >= pre) {
        // all of the wind-up and none of the glint. The ground never lies about it
        e.st = 'rec';
        e.t = 0;
        this.emit('feint', { e });
        return;
      }
      if (run === false || e.t >= pre) {
        e.st = 'glint';
        e.t = 0;
        this.lock(e, fx, fz, w);
      }
    } else if (e.st === 'glint') {
      const G = this.glint,
        m = A.move;
      if (m) {
        const u = clamp((e.t - m.t0 * G) / (G * (1 - m.t0)), 0, 1),
          k = m.leap ? u : u * u;
        const nx = m.x0 + (m.x1 - m.x0) * k,
          nz = m.z0 + (m.z1 - m.z0) * k;
        if (s.echo) {
          e.ex = nx;
          e.ez = nz;
        } else {
          e.x = nx;
          e.z = nz;
        }
        e.y = m.leap
          ? s.dig
            ? -Math.min(1, u * 4) * Math.min(1, (1 - u) * 9) * 2.4
            : s.up
              ? 9 * (1 - u * u)
              : Math.sin(u * Math.PI) * (s.leap > 1 ? s.leap : 3.4)
          : 0;
      }
      if (s.lift) e.y = 1.3;
      if (e.t >= G) {
        e.st = 'act';
        e.t = 0;
        e.y = 0;
        e.off = false;
        A.res = A.safe = !!A.hitoff; // undone on the way: hitclash.js
        A.hitoff = 0;
        e.poise = 0;
        if (A.i === A.str.steps.length - 1) e.ward = 0;
        this.fire(e);
      }
    } else if (e.st === 'act') {
      const AC = s.charge ? 0.2 : 0.07;
      if (s.charge) {
        const u = clamp(e.t / AC, 0, 1),
          m = A.ch;
        const nx = m.x0 + (m.x1 - m.x0) * u,
          nz = m.z0 + (m.z1 - m.z0) * u;
        if (s.echo) {
          e.ex = nx;
          e.ez = nz;
        } else {
          e.x = nx;
          e.z = nz;
        }
      }
      if (A.shape && !A.res && this.inShape(A.shape, you.x, you.z, you.r)) {
        const r = this.strike(s.dmg * e.dmgK, s.red, e, A.shape.x, A.shape.z);
        if (r !== 'miss' || you.st === 'dash') A.res = true;
        if (r === 'hurt') (this.landed(e, s), Wf.landed(this, e, s));
        if (r === 'parry') this.deflected(e, s);
        if (r === 'parry') A.safe = true;
        if (e.st !== 'act') return;
      }
      // somebody small may be standing where it lands. A parry stops it for both of you
      if (
        e.t >= AC &&
        this.goal &&
        this.goal.w &&
        !this.goal.w.off &&
        A.shape &&
        !A.safe &&
        this.inShape(A.shape, this.goal.w.x, this.goal.w.z, 0.35)
      )
        (GOALS[this.goal.k].hit ? GOALS[this.goal.k] : GOALS.ward).hit(this, this.goal, s.dmg * e.dmgK, e);
      if (e.t >= AC && this.kid) Kid.landed(this, e, s);
      if (e.t >= AC) {
        e.st = 'rec';
        e.t = 0;
        if (s.burst) {
          e.popped = 1;
          this.fell(e, e.a);
        }
      }
    } else if (e.st === 'rec') {
      const L = A.str.steps;
      let n = A.i + 1;
      while (n < L.length && L[n].need && !A.hit) n++;
      const rec = A.hit && s.recHit != null ? s.recHit : s.zones && n < L.length && this.fair ? Math.max(0.5, s.rec) : s.rec;
      if (e.t >= rec + (A.par && n >= L.length ? 0.35 : 0)) {
        if (n < L.length) {
          A.i = n;
          A.s = L[n];
          A.shape = A.move = null;
          A.hit = false;
          this.pre(e);
        } else if (d.vain && (e.house || 0) >= 3) {
          e.house = 0;
          e.atk = null;
          e.st = 'bow';
          e.t = 0;
          this.emit('bow', { e });
        } else {
          e.atk = null;
          e.st = 'idle';
          e.t = 0;
          e.cool =
            Hd.wait(this, e, (d.cd[0] + this.rnd() * (d.cd[1] - d.cd[0])) * (e.elite && !e.master ? 0.4 : 1)) + this.breath(e);
        }
      }
    }
  }
  // time to get up and look about, for somebody who needs it
  breath(e) {
    const h = this.firstH || 0,
      b = e.firstB || 0;
    e.firstB = 0;
    return h * (GIVE.calm + b * GIVE.breath);
  }
  // may this string be used now?
  may(e, s) {
    if (
      !s.steps.length || // whoever is standing still for a lesson, with somebody going straight through them
      s.opener ||
      (s.p || 1) > (this.T.crowd ? Math.max(2, e.phase) : e.phase) ||
      (s.n || 0) > (e.n || 0) ||
      (s.c && s.c !== e.learned)
    )
      return false;
    if (e.guest && s.steps.some((q) => q.echo || q.both)) return false;
    if (e.plain && s.steps.some((q) => q.zones || q.dust || q.light)) return false;
    return R.may(this, e, s) && U.may(this, e, s);
  }
  begin(e, str) {
    // the small ones have been to the theatre: sometimes the wind-up comes first and the blow comes second
    if (this.T.feint && !e.master && !str.steps[0].burst && str.steps[0].shape && !str.steps[0].dig && this.rnd() < 0.38)
      str = {
        ...str,
        steps: [
          { feint: 1, pre: 0.42, show: str.steps[0].shape, rec: 0.06 },
          { ...str.steps[0], pre: 0.16 },
          ...str.steps.slice(1),
        ],
      };
    str = Hd.string(this, e, str);
    e.atk = { str, i: 0, s: str.steps[0] };
    e.ward = Math.min(e.ward || 0, 1);
    if (this.kid) Kid.notice(this, e, str);
    this.pre(e);
  }
  watched(e) {
    const p = this.p;
    return !!p.decoy || p.gone > 0 || Math.abs(wrap(ang(e.x - p.x, e.z - p.z) - p.a)) < 1.95;
  }
  landed(e, s) {
    const p = this.p,
      d = hyp(p.x - e.x, p.z - e.z);
    if (e.atk) e.atk.hit = true;
    e.firstB = 1;
    if (e.d.vain) e.house = (e.house || 0) + 1;
    R.landed(this, e, s);
    if (s.pull && p.st === 'hurt') {
      // reeled in: the hurt slide carries you to its feet
      const w = ang(e.x - p.x, e.z - p.z),
        v = Math.max(0, d - e.r - 1.1) / 0.118;
      p.vx = Math.sin(w) * v;
      p.vz = Math.cos(w) * v;
      this.emit('reel', { e });
    }
  }
  deflected(e, s) {
    if (!this.alive(e) || e.st === 'broken' || e.st === 'roar') return;
    if (this.kid) Kid.saved(this, e);
    if (e.atk) e.atk.par = true;
    e.postT = 1.6;
    R.parried(this, e, s);
    U.parried(this, e);
    Wf.parried(this, e, s);
    if (e.st === 'broken') return;
    if (e.d.sit) return this.sat(e);
    if (e.tell) {
      e.tell--;
      this.emit('told', { e });
      return this.brk(e);
    }
    e.post +=
      (15 + s.dmg * 0.55) *
      (this.p.mut.brittle ? 1.3 : 1) *
      (s.big || 1) *
      ((this.bond && this.bond.parry) || 1) *
      (this.bare ? OPENS : 1);
    if (e.post >= e.postMax) return this.brk(e);
    if (!e.master) {
      if (!e.d.heavy && !e.elite) {
        e.st = 'stag';
        e.t = 0;
        e.stagT = 0.6;
        e.y = 0;
        e.atk = null;
        e.vx = -Math.sin(e.a) * 5;
        e.vz = -Math.cos(e.a) * 5;
      }
    }
  }
  pre(e) {
    const s = e.atk.s;
    e.st = 'pre';
    e.t = 0;
    if (s.tele) {
      const p = this.mark(e),
        a = this.rnd() * TAU;
      this.emit('tele', { x: e.x, z: e.z });
      e.x = clamp(p.x + Math.sin(a) * 3.2, -this.A.x + 1, this.A.x - 1);
      e.z = clamp(p.z + Math.cos(a) * 3.2, -this.A.z + 1, this.A.z - 1);
      e.a = ang(p.x - e.x, p.z - e.z);
      this.emit('tele', { x: e.x, z: e.z });
    }
    this.emit('wind', { e });
  }
  lock(e, x, z, w) {
    const p = this.mark(e),
      A = e.atk,
      s = A.s;
    if (!s.echo) e.a = w;
    const dist = hyp(p.x - x, p.z - z);
    let ax = x,
      az = z;
    A.move = null;
    if (s.leap) {
      ax = clamp(p.x + p.vx * 0.12, -this.A.x + 1, this.A.x - 1);
      az = clamp(p.z + p.vz * 0.12, -this.A.z + 1, this.A.z - 1);
      A.move = { x0: s.up ? ax : x, z0: s.up ? az : z, x1: ax, z1: az, t0: 0, leap: 1 };
    } else if (s.lunge) {
      const l = clamp(dist - (s.shape.t === 'line' ? 2.2 : 1.3), 0, s.lunge);
      ax = x + Math.sin(w) * l;
      az = z + Math.cos(w) * l;
      A.move = { x0: x, z0: z, x1: ax, z1: az, t0: 0.45 };
    } else if (s.under) {
      // up through the floor, where you are standing
      ax = p.x;
      az = p.z;
    }
    A.shape = s.shape ? { ...s.shape, x: ax, z: az, a0: w } : null;
    R.lock(this, e, A, s, w);
    Wf.lock(this, e, A, s, w);
    if (s.fan)
      for (let i = 0; i < s.fan.n; i++) {
        const o = (i - (s.fan.n - 1) / 2) * s.fan.gap;
        // an odd fan has one down the middle, and that one is the sword itself
        if (Math.abs(o) > 0.01) this.also(e, { ...s.shape, x: ax, z: az, a0: w + o });
        else A.mid = 1;
      }
    if (s.fan && !A.mid) A.shape = null;
    A.mid = 0;
    if (s.both) {
      e.ea = ang(p.x - e.ex, p.z - e.ez);
      this.also(e, { ...s.shape, x: e.ex, z: e.ez, a0: e.ea });
    }
    if (s.light) {
      this.dust.forEach((q, i) =>
        this.zones.push({ x: q.x, z: q.z, r: q.r, t: 0, T: this.glint + 0.16 + i * 0.05, dmg: s.dmg * e.dmgK, e }),
      );
      this.dust = [];
    }
    if (s.charge) {
      const L = s.shape.len;
      A.ch = {
        x0: x,
        z0: z,
        x1: clamp(x + Math.sin(w) * L, -this.A.x + 0.6, this.A.x - 0.6),
        z1: clamp(z + Math.cos(w) * L, -this.A.z + 0.6, this.A.z - 0.6),
      };
      R.lock(this, e, { ch: A.ch }, { charge: 1 }, w);
    }
    if (s.zones) {
      const G = this.glint;
      for (let i = 0; i < s.zones.n; i++) {
        const a = this.rnd() * TAU,
          r = i === 0 ? 0 : 1.6 + this.rnd() * 4.5;
        this.zones.push({
          x: clamp(p.x + Math.sin(a) * r, -this.A.x, this.A.x),
          z: clamp(p.z + Math.cos(a) * r, -this.A.z, this.A.z),
          r: s.zones.r,
          t: 0,
          T: G + (this.fair ? 0.46 : 0.36) + i * 0.09 + GIVE.zone * (this.firstH || 0),
          dmg: s.dmg * e.dmgK,
          e,
        });
      }
    }
    U.lock(this, e, A, s, w);
    this.emit('glint', { e, red: !!s.red, echo: !!s.echo });
  }
  fire(e) {
    const s = e.atk.s,
      a = e.a;
    if (e.elite) {
      const p = this.p,
        G = this.glint;
      if (e.elite === 'echoing' && e.atk.shape)
        this.after.push({ shape: { ...e.atk.shape }, t: 0, T: G + 0.12, dmg: s.dmg * e.dmgK * 0.8, red: !!s.red, e });
      if (e.elite === 'kindled') this.zones.push({ x: p.x, z: p.z, r: 1.5, t: 0, T: G + 0.3, dmg: s.dmg * e.dmgK * 0.8, e });
      if (e.elite === 'tidal' && e.atk.i === e.atk.str.steps.length - 1)
        this.rings.push({ x: e.x, z: e.z, R: 0.4, v: 5.4, max: 7, dmg: s.dmg * e.dmgK * 0.7, red: false, e, res: false });
    }
    this.emit('strike', { e, s, shape: e.atk.shape });
    if (R.fire(this, e, s, e.atk)) return;
    Wf.fire(this, e, s);
    U.fire(this, e, s, e.atk);
    // knee deep: anything heavy makes a wave, and a wave can be turned aside like anything else
    if (
      this.T.flood &&
      this.rings.length < 2 &&
      e.atk.shape &&
      (e.atk.shape.t === 'disc' || s.charge || e.d.heavy) &&
      (!e.master || e.atk.i === e.atk.str.steps.length - 1)
    )
      this.rings.push({
        x: e.atk.shape.x,
        z: e.atk.shape.z,
        R: 0.6,
        v: 4.6,
        max: 6.5,
        dmg: s.dmg * e.dmgK * 0.55,
        red: false,
        e,
        res: false,
        wet: 1,
      });
    if (s.dust)
      for (let i = 0; i < s.dust.n; i++) {
        const q = this.mark(e),
          c = i % 2 ? e : q,
          b = this.rnd() * TAU,
          r = i ? 1.2 + this.rnd() * 3 : 0;
        this.dust.push({
          x: clamp(c.x + Math.sin(b) * r, -9.5, 9.5),
          z: clamp(c.z + Math.cos(b) * r, -6.4, 6.4),
          r: s.dust.r,
          t: 0,
        });
      }
    if (s.proj) {
      const n = s.proj.n,
        p = this.mark(e),
        b = ang(p.x - e.x, p.z - e.z);
      for (let i = 0; i < n; i++) {
        const o = n > 1 ? (i / (n - 1) - 0.5) * s.proj.spread : 0;
        this.shots.push({
          x: e.x + Math.sin(b + o) * 0.8,
          z: e.z + Math.cos(b + o) * 0.8,
          a: b + o,
          v: s.proj.speed * (1 - GIVE.shot * (this.firstH || 0)),
          dmg: s.dmg * e.dmgK,
          own: 0,
          e,
          t: 0,
          r: s.proj.r || 0.32,
          back: s.proj.back || 0,
        });
      }
    }
    if (s.ring)
      this.rings.push({
        x: e.x,
        z: e.z,
        R: 0.4,
        v: s.ring.v * (1 - GIVE.shot * (this.firstH || 0)),
        max: s.ring.max,
        dmg: s.dmg * e.dmgK,
        red: !!s.red,
        e,
        res: false,
      });
  }
  // a second blade that lands with the first. Its own mark, the same moment
  also(e, shape) {
    const s = e.atk.s;
    this.after.push({ shape, t: 0, T: this.glint, dmg: s.dmg * e.dmgK, red: !!s.red, e, twin: 1 });
  }

  stepField() {
    const p = this.p;
    F.field(this);
    Wf.floor(this);
    if (this.haz && this.haz.length && this.state === 'fight' && !this.enemies.some((e) => e.guest)) this.hazard();
    for (const c of this.cues)
      if ((c.t -= DT) <= 0) {
        if (c.e.off) {
          c.t = 0.4; // nobody makes an entrance while she is making hers
          continue;
        }
        c.dead = 1;
        this.cue(c);
      }
    this.cues = this.cues.filter((c) => !c.dead);
    if (this.hand > 0 && this.state === 'fight') {
      this.hand -= DT;
      if (this.hand <= 0) {
        // the Hand is looking for a small sword. It comes down on whoever is there
        this.hand = 5;
        this.zones.push({ x: p.x, z: p.z, r: 2.3, t: 0, T: 1.25, dmg: 15 * this.diff.dmg * 1.2, all: 1, hand: 1 });
        this.emit('hand', { x: p.x, z: p.z });
      }
    }
    for (const q of this.dust) q.t += DT;
    if (this.dust.length > 9) this.dust.splice(0, this.dust.length - 9);
    for (const h of this.husks) {
      h.t += DT;
      if (h.t > (p.fus.skins ? 3.5 : 0.4)) {
        h.dead = 1;
        this.emit('husk', { x: h.x, z: h.z });
        for (const e of this.enemies)
          if (this.alive(e) && hyp(e.x - h.x, e.z - h.z) < 2.3 + e.r) this.hurt(e, 20, 14, ang(e.x - h.x, e.z - h.z), 'self');
      }
    }
    this.husks = this.husks.filter((h) => !h.dead);
    if (this.husks.length > 3) this.husks[0].t = 9;
    for (const q of this.after) {
      q.t += DT;
      if (q.t >= q.T) {
        q.dead = 1;
        this.emit('again', { shape: q.shape, red: q.red });
        if (this.inShape(q.shape, p.x, p.z, p.r)) {
          const o = this.strike(q.dmg, q.red, q.e, q.shape.x, q.shape.z);
          if (o === 'parry' && q.e) this.deflected(q.e, { dmg: q.dmg });
          q.got = o;
        }
        if (q.wgust && this.goal) GOALS[this.goal.k].gust(this, this.goal, q);
        if (q.all)
          for (const e of this.enemies)
            if (this.alive(e) && this.inShape(q.shape, e.x, e.z, e.r)) this.hurt(e, q.dmg * 1.6, 26, q.shape.a0, 'tech');
      }
    }
    this.after = this.after.filter((q) => !q.dead);
    for (const s of this.shots) {
      s.t += DT;
      if (s.rally && R.letter(this, s)) {
        s.x += Math.sin(s.a) * s.v * DT;
        s.z += Math.cos(s.a) * s.v * DT;
        continue;
      }
      if (s.turn && s.t > s.turn) {
        // it comes home the way it went
        s.turn = 0;
        s.a = ang(p.x - s.x, p.z - s.z);
        s.hits = new Set();
        this.emit('turn', { x: s.x, z: s.z });
      }
      if (s.home && !(s.no > this.gt) && this.alive(s.home)) {
        const w = ang(s.home.x - s.x, s.home.z - s.z);
        s.a += clamp(wrap(w - s.a), -0.16, 0.16);
      }
      if (s.back && s.t > s.back && !s.own && s.e) {
        // a plate comes home the way it went
        s.a = ang(s.e.x - s.x, s.e.z - s.z);
        if (!s.turned) {
          s.turned = 1;
          s.seen = 0;
          this.emit('turn', { x: s.x, z: s.z });
        }
        if (!this.alive(s.e) || hyp(s.e.x - s.x, s.e.z - s.z) < s.e.r + 0.3) s.dead = 1;
      }
      s.x += Math.sin(s.a) * s.v * DT;
      s.z += Math.cos(s.a) * s.v * DT;
      if (hyp(s.x / (this.A.x + 2), s.z / (this.A.z + 2)) > 1.15 || s.t > 5) s.dead = 1;
      if (s.own) {
        for (const e of this.enemies)
          if (!s.dead && !(s.no > this.gt) && this.alive(e) && hyp(e.x - s.x, e.z - s.z) < e.r + s.r) {
            if (s.hits) {
              if (!s.hits.has(e)) {
                s.hits.add(e);
                this.hurt(e, s.dmg, s.post, s.a, 'tech');
              }
            } else {
              const d = [s.dmg, s.post, s.a];
              if (!F.land(this, s, e)) s.dead = 1;
              this.hurt(e, ...d, 'shot');
            }
          }
        if (s.wave)
          for (const o of this.shots)
            if (!o.own && hyp(o.x - s.x, o.z - s.z) < 1.4) {
              o.dead = 1;
              this.emit('pop', { x: o.x, z: o.z });
            }
      } else if (!s.dead && hyp(p.x - s.x, p.z - s.z) < p.r + s.r) {
        const r = this.strike(s.dmg, false, s.e, s.x - Math.sin(s.a), s.z - Math.cos(s.a));
        if (r === 'parry' && s.rally) R.answer(this, s);
        else if (r === 'parry') {
          const n = p.mut.splinter ? (p.fus.broad ? 5 : 3) : 1,
            w = s.e && this.alive(s.e) ? ang(s.e.x - s.x, s.e.z - s.z) : s.a + Math.PI;
          s.dead = 1;
          for (let i = 0; i < n; i++)
            F.toss(this, { many: 1, x: s.x, z: s.z, a: w + (i - (n - 1) / 2) * 0.3, v: 17, dmg: 15, post: 20, home: s.e });
        } else if (r !== 'miss') s.dead = 1;
      }
    }
    this.shots = this.shots.filter((s) => !s.dead);
    for (const r of this.rings) {
      r.R += r.v * DT;
      const d = hyp(p.x - r.x, p.z - r.z);
      if (!r.res && Math.abs(d - r.R) < 0.34 + p.r * 0.4) {
        const o = this.strike(r.dmg, r.red, r.e, r.x, r.z);
        if (o !== 'miss' || p.st === 'dash') r.res = true;
        if (o === 'parry' && this.alive(r.e)) {
          r.e.post += 16;
          if (r.e.post >= r.e.postMax && r.e.st !== 'broken') this.brk(r.e);
        }
      }
    }
    this.rings = this.rings.filter((r) => r.R < r.max);
    for (const z of this.zones) {
      z.t += DT;
      if (z.t >= z.T) {
        z.dead = 1;
        this.emit('boom', { x: z.x, z: z.z, r: z.r });
        if (z.slop) this.wpud.push({ x: z.x, z: z.z, r: z.r * 0.92, t: 0, T: 5, dmg: z.dmg * 0.55 });
        if (hyp(p.x - z.x, p.z - z.z) < z.r + p.r * 0.4) this.strike(z.dmg, true, z.e, z.x, z.z);
        if (z.all)
          for (const e of this.enemies)
            if (this.alive(e) && hyp(e.x - z.x, e.z - z.z) < z.r + e.r * 0.6)
              this.hurt(e, z.hand ? 58 : z.dmg * 1.8, z.hand ? 80 : 30, ang(e.x - z.x, e.z - z.z), 'tech');
      }
    }
    this.zones = this.zones.filter((z) => !z.dead);
    for (const k of this.inks) {
      k.t -= DT;
      k.age += DT;
      for (const e of this.enemies)
        if (this.alive(e) && hyp(e.x - k.x, e.z - k.z) < k.r + e.r) {
          e.slow = 0.3;
          if ((e.inkT || 0) < this.t) {
            e.inkT = this.t + 0.4;
            this.hurt(e, 4, 2, 0, 'ink');
          }
        }
    }
    this.inks = this.inks.filter((k) => k.t > 0);
  }
  // arenas that fight back. They hurt your enemies more than you, so they are worth using.
  hazard() {
    const p = this.p;
    this.hazT -= DT;
    for (const l of this.lamps) {
      l.t += DT;
      l.x += Math.sin(l.a) * 0.55 * DT;
      l.z += Math.cos(l.a) * 0.55 * DT;
      if (hyp(l.x / this.A.x, l.z / this.A.z) > 0.8) l.a = ang(-l.x, -l.z);
    }
    this.lamps = this.lamps.filter((l) => !l.dead);
    if (this.hazT > 0) return;
    const D = (11 + 2 * this.floor) * this.diff.dmg,
      haz = Array.isArray(this.haz) ? this.haz[(this.hazN = (this.hazN || 0) + 1) % this.haz.length] : this.haz;
    if (haz === 'shells') {
      this.hazT = 6 + this.rnd() * 2.5;
      for (let i = 0; i < 3; i++) {
        const a = this.rnd() * TAU,
          r = i ? 2.4 + this.rnd() * 4.5 : 0.4;
        this.zones.push({
          x: clamp(p.x + Math.sin(a) * r, -this.A.x * 0.8, this.A.x * 0.8),
          z: clamp(p.z + Math.cos(a) * r, -this.A.z * 0.8, this.A.z * 0.8),
          r: 1.6,
          t: 0,
          T: 1.15 + i * 0.12,
          dmg: D,
          all: 1,
          haz: 1,
        });
      }
    } else if (haz === 'threads') {
      this.hazT = 6.5 + this.rnd() * 2.5;
      const a = this.rnd() * Math.PI,
        ox = p.x - Math.sin(a) * 13,
        oz = p.z - Math.cos(a) * 13;
      this.after.push({
        shape: { t: 'line', len: 26, w: 1.2, x: ox, z: oz, a0: a },
        t: 0,
        T: 1.15,
        dmg: D,
        red: true,
        all: 1,
        haz: 1,
      });
      this.emit('taut', {});
    } else if (haz === 'lamps') {
      this.hazT = 5;
      if (this.lamps.length < 3) {
        const a = this.rnd() * TAU;
        this.lamps.push({ x: Math.sin(a) * 7.5, z: Math.cos(a) * 5, a: this.rnd() * TAU, t: 0 });
      }
    }
  }
  collide() {
    const L = [this.p, ...this.enemies.filter((e) => e.st !== 'dead' && !(e.st === 'kneel' && e.d.sit))];
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i],
          b = L[j];
        if (a === this.p && (a.st === 'dash' || a.st === 'reed' || a.st === 'leap' || (a.st === 'atk' && a.c.thru))) continue;
        if (a.off || b.off || a.kup || b.kup) continue;
        if (b.y > 0.6 || a.y > 0.6) continue;
        const dx = b.x - a.x,
          dz = b.z - a.z,
          d = hyp(dx, dz) || 0.01,
          m = a.r + b.r + 0.1 - d;
        if (m > 0) {
          const wa = b.d && !b.d.speed ? 1 : b.d && (b.d.heavy || b.master) ? 0.9 : 0.5;
          a.x -= (dx / d) * m * wa;
          a.z -= (dz / d) * m * wa;
          b.x += (dx / d) * m * (1 - wa);
          b.z += (dz / d) * m * (1 - wa);
        }
      }
    Wg.solid(this, L);
    U.collide(this, L);
    if (this.A.id) return R.shore(this, L);
    for (const o of L) {
      const q = hyp(o.x / this.A.x, o.z / this.A.z);
      if (q > 1) {
        o.x /= q;
        o.z /= q;
      }
    }
  }
}
