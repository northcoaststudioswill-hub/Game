// Bots of different skill play the real rules. usage: node test/bot.mjs [runs]
import { Sim, DT } from '../src/sim.js';
import { FLOORS, SEATS } from '../src/data.js';
import * as Fg from '../src/forge.js';
import {
  ease,
  rooms,
  enterRoom,
  isPiece,
  isErrand,
  bond,
  terms,
  hunt,
  beaten,
  offers,
  claim,
  seat,
  stranger,
  resolve,
} from '../src/run.js';
import { learn, remember as recall } from '../src/firsthand.js';
import { word } from '../src/hardhand.js';
import { plan, whole } from '../src/widerun.js';
import { prizeOf } from '../src/wideset.js';
import { errand, dues } from '../src/wideerrands.js';
import { isRival, lines, remember, choose } from '../src/widerivals.js';
import { enter, enterMaster, newTide, landing } from '../src/tides.js';
import { SPECIAL, FEAST, STAKE, prize } from '../src/goals.js';
import { tally } from '../src/deeds.js';
import { dress, enterBelow, LEVELS, TEXT } from '../src/below.js';
import { later } from '../src/strangers.js';
import { MUTATIONS, DEEP } from '../src/data.js';
const rest = (st) => (st.wide && st.wide.n > 4 ? 0.14 : 0.2); // the same as in growth.js
import * as Kf from '../src/kidfight.js';
const N = +process.argv[2] || 60;
// react: seconds after the glint before acting; slop: timing error (s); miss: chance to not react at all; greed: attacks while threatened
// The three above are all somebody paying attention. These two are not, and they are who the game is hardest on:
//   panic: seconds of pressing anything at all after being hurt     stray: presses for no reason, a second
//   mix: chance of the wrong one of the two answers     dither: share of the time spent looking at the screen and not moving
//   blind: how long before noticing that somebody has fallen over, or that the ground is about to do something
export const SKILL = {
  first: { react: 0.42, slop: 0.17, miss: 0.6, greed: 0.8, aps: 2.2, panic: 1.1, stray: 0.5, mix: 0.4, dither: 0.3, blind: 1.4 },
  poor: {
    react: 0.34,
    slop: 0.13,
    miss: 0.5,
    greed: 0.65,
    aps: 2.6,
    panic: 0.7,
    stray: 0.25,
    mix: 0.22,
    dither: 0.18,
    blind: 0.8,
  },
  new: { react: 0.27, slop: 0.09, miss: 0.38, greed: 0.5, aps: 3 },
  ok: { react: 0.22, slop: 0.055, miss: 0.17, greed: 0.3, aps: 4 },
  good: { react: 0.18, slop: 0.03, miss: 0.05, greed: 0.15, aps: 5 },
};
export const bot = (sim, S, R) => (S.panic ? clumsy(sim, S, R, hands(sim, S, R)) : hands(sim, S, R));
// somebody who knows what to do about as well as anybody, and whose hands will not do it
function clumsy(sim, S, R, good) {
  let hp = sim.p.hp,
    scared = 0,
    still = 0,
    turn = 0,
    down = new Map();
  return () => {
    const p = sim.p,
      i = good(),
      t = sim.t;
    if (p.hp < hp - 0.5) scared = t + S.panic * (0.5 + R());
    hp = p.hp;
    if (scared > t) {
      // everything at once, and away from whatever that was
      const T = sim.target(),
        a = T ? Math.atan2(p.x - T.x, p.z - T.z) + (R() - 0.5) * 2 : R() * 6;
      if (R() < 0.08) turn = a;
      const k = R();
      return { mx: Math.sin(turn), mz: Math.cos(turn), aim: null, guardP: k < 0.05 ? 1 : 0, dash: k > 0.95 ? 1 : 0, atk: k > 0.4 && k < 0.5 ? 1 : 0, tech: k > 0.5 && k < 0.505 ? 1 : 0 }; // prettier-ignore
    }
    // which one was gold?
    if ((i.guardP || i.dash) && R() < S.mix) [i.guardP, i.dash] = [i.dash ? 1 : 0, i.guardP ? 1 : 0];
    if (R() < S.stray / 60) R() < 0.6 ? (i.guardP = 1) : (i.dash = 1);
    if (still > t) i.mx = i.mz = 0;
    else if (R() < S.dither / 60) still = t + 0.4 + R() * 1.2;
    // they fell over a while ago
    for (const e of sim.enemies)
      if (e.st === 'broken') {
        if (!down.has(e.id)) down.set(e.id, t);
        if (t - down.get(e.id) < S.blind * R() && i.atk) i.atk = 0;
      } else down.delete(e.id);
    if (i.mx || i.mz) {
      const a = Math.atan2(i.mx, i.mz) + Math.sin(t * 1.7) * 0.5,
        l = Math.hypot(i.mx, i.mz);
      i.mx = Math.sin(a) * l;
      i.mz = Math.cos(a) * l;
    }
    return i;
  };
}
function hands(sim, S, R) {
  const nurse = sim.nurseOf ? 1 : 0;
  let plan = null,
    seen = new Set(),
    next = 0,
    held = 0,
    block = 0,
    wait = 0;
  return () => {
    const p = sim.p,
      i = { mx: 0, mz: 0, aim: null };
    // someone who has gone up out of the light is still worth watching
    let T = sim.target() || sim.enemies.find((e) => e.off || (e.y < -1 && e.st !== 'dead'));
    // a set piece asks for something besides a fight
    const G = sim.goal;
    if (G && G.open && !plan) {
      const go = (x, z, near = 0.6, hit = 0) => {
        const d = Math.hypot(x - p.x, z - p.z) || 1;
        if (d > near) ((i.mx = (x - p.x) / d), (i.mz = (z - p.z) / d));
        if (hit && d < near + 0.4 && sim.t > next)
          ((i.atk = 1), (i.aim = Math.atan2(x - p.x, z - p.z)), (next = sim.t + 1 / S.aps));
        return i;
      };
      const close = T && T.atk && Math.hypot(T.x - p.x, T.z - p.z) < 4.5;
      if (G.k === 'wicks' && !close) {
        const L = G.L.filter((l) => l.on < 2.5).sort(
          (a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z),
        );
        if (L.length && R() > S.miss * 0.6) return go(L[0].x, L[0].z, 1.7, 1);
      }
      if (G.k === 'vespers' && !close) {
        const b = sim.wst.find((q) => q.k === 'bell' && q.n === G.on);
        if (b && !b.rest) return go(b.x, b.z + 0.3, 1.7, 1);
      }
      if (G.k === 'chains') {
        const c = G.ch
          .filter((q) => q.hp > 0)
          .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
        if (G.bite) {
          if (
            G.bite.T - G.bite.t < 0.55 + S.react * 0.4 &&
            Math.hypot(G.bite.x - p.x, G.bite.z - p.z) < 3 &&
            R() > S.miss * 0.1
          ) {
            const a = Math.atan2(p.x - G.bite.x, p.z - G.bite.z) || 1;
            return { ...i, mx: Math.sin(a), mz: Math.cos(a), dash: G.bite.T - G.bite.t < 0.2 && p.dash > 0 ? 1 : 0 };
          }
        } else if (c && !close) return go(c.x, c.z, 1.0);
      }
      if (G.k === 'flight' && !close && R() > 0.3) return { ...go(12, 0), ...(p.dash > 0 && R() < 0.05 ? { dash: 1 } : {}) };
    }
    if (!T) {
      // nobody there, and something may still be coming
      for (const q of sim.after)
        if (!q.seen && q.T - q.t < 0.42) {
          q.seen = 1;
          if (R() < S.miss * 0.8 || !sim.inShape(q.shape, p.x, p.z, p.r + 0.5)) continue;
          plan = {
            at: sim.gt + Math.max(0.02, q.T - q.t - 0.09 + (R() + R() - 1) * S.slop),
            red: q.red,
            e: { x: q.shape.x, z: q.shape.z },
          };
        }
      if (plan && sim.gt >= plan.at) ((plan = null), (i.guardP = 1), (i.guard = 1));
      return i;
    }
    const nn = sim.nurseOf(T);
    if (nn && R() > S.miss * 0.5 && sim.alive(nn)) T = nn;
    const key = (e) => e.id + ':' + e.atk.i + ':' + (e.atk.botKey || (e.atk.botKey = R()));
    for (const e of sim.enemies)
      if (e.st === 'glint' && e.atk) {
        const k = key(e);
        if (!seen.has(k)) {
          seen.add(k);
          const s = e.atk.s;
          if (R() < S.miss) continue;
          const near = s.fan || s.both ? false : e.atk.shape ? sim.inShape(e.atk.shape, p.x, p.z, p.r + 0.7) : false;
          if (!near) continue;
          const land = sim.gt + sim.glint - e.t;
          const lead = s.red ? 0.12 : 0.085;
          const at = Math.max(sim.gt + S.react - e.t, land - lead + (R() + R() + R() - 1.5) * S.slop * 1.6);
          plan = { at, red: s.red, e };
        }
      }
    for (const e of sim.enemies)
      if (e.atk && e.atk.s.feint && e.st === 'pre' && e.t > 0.25 && !e.atk.botFooled) {
        // beginners fall for the big wind-up
        e.atk.botFooled = 1;
        if (R() < S.miss) return { ...i, guardP: 1 };
      }
    if (!plan)
      for (const s of sim.shots)
        if (!s.own && !s.seen) {
          const d = Math.hypot(s.x - p.x, s.z - p.z);
          if (d < 3.4) {
            s.seen = 1;
            if (R() < S.miss) continue;
            const eta = (d - p.r - s.r) / s.v;
            plan = { at: sim.gt + Math.max(0.02, eta - 0.08 + (R() + R() - 1) * S.slop), e: s };
          }
        }
    if (!plan)
      for (const r of sim.rings)
        if (!r.seen) {
          const d = Math.hypot(r.x - p.x, r.z - p.z) - r.R;
          if (d < 1.8 && d > 0) {
            r.seen = 1;
            if (R() < S.miss) continue;
            plan = { at: sim.gt + Math.max(0, d / r.v - 0.09 + (R() + R() - 1) * S.slop), red: r.red, e: r, thru: 1 };
          }
        }
    if (!plan)
      for (const q of sim.after)
        if (!q.seen && q.T - q.t < (q.twin ? 0.42 - S.react * 0.6 : 0.42)) {
          q.seen = 1;
          if (R() < S.miss || !sim.inShape(q.shape, p.x, p.z, p.r + 0.5)) continue;
          plan = {
            at: sim.gt + Math.max(0.02, q.T - q.t - 0.09 + (R() + R() - 1) * S.slop),
            red: q.red,
            e: { x: q.shape.x, z: q.shape.z },
          };
        }
    let flee = null;
    for (const z of sim.zones)
      if (z.t > S.react * (z.T > 1 ? 2 : 1) + (S.blind || 0) * 0.4 && Math.hypot(z.x - p.x, z.z - p.z) < z.r + 0.8) flee = z;
    const dx = T.x - p.x,
      dz = T.z - p.z,
      d = Math.hypot(dx, dz);
    if (plan && sim.gt >= plan.at) {
      const q = plan;
      plan = null;
      if (q.red && !(p.mut.tongue && !q.thru)) {
        i.dash = 1;
        const a = Math.atan2(q.e.x - p.x, q.e.z - p.z) + (q.thru ? 0 : R() < 0.5 ? 1.7 : -1.7);
        i.mx = Math.sin(a);
        i.mz = Math.cos(a);
      } else {
        i.guardP = 1;
        i.guard = 1;
        next = sim.t + 0.2;
        if (p.mut.crust) block = sim.t + 0.3;
      }
      return i;
    }
    if (flee) {
      const a = Math.atan2(p.x - flee.x, p.z - flee.z) || 1;
      i.mx = Math.sin(a);
      i.mz = Math.cos(a);
      return i;
    }
    const L = sim.bare ? sim.kit.combo : Fg.combo(p),
      m = p.mut,
      // someone who fights standing still lets them come; everyone else goes and gets them
      still = m.root || m.slack || p.fus.reef || p.fus.breath,
      want =
        (L[0].near ? L[0].near + 0.75 : L[0].hook ? 2.6 : L[0].thrust ? 2.8 : 1.7) +
        T.r +
        (m.long ? 0.3 : 0) +
        (m.root ? 0.5 : 0);
    if (block > sim.t) {
      i.guard = 1;
      return i;
    }
    if (d < want) wait = 0;
    if (still && T.st !== 'broken' && d > want && d < 6 && T.d.keep < 3.5 && T.d.speed > 0.1 && (wait += DT) < 0.6) {
      if (p.meter >= 2 && R() < 0.03) i.tech = 1;
      return i;
    }
    if (d > want) {
      i.mx = dx / d;
      i.mz = dz / d;
    }
    // a room with a goal: stand by the fire, or by whoever cannot look after themselves
    const g = sim.goal,
      at = g && g.open ? g : null;
    if (at && Math.hypot(at.x - p.x, at.z - p.z) > at.r - 0.7 && R() > S.miss) {
      const q = Math.hypot(at.x - p.x, at.z - p.z);
      i.mx = (at.x - p.x) / q;
      i.mz = (at.z - p.z) / q;
    }
    // the student wants to be thrown, and whoever is playing has noticed
    const kid = sim.kid;
    if (kid && kid.st === 'now' && kid.how === 'throw' && kid.t > S.react * 2 && !plan && p.dash > 0 && R() > S.miss * 0.9) {
      const kx = kid.x - p.x,
        kz = kid.z - p.z,
        kd = Math.hypot(kx, kz);
      if (kd < 2.6 && R() < 0.12) return { ...i, dash: 1, mx: kx / kd, mz: kz / kd };
    }
    if (plan && R() > S.greed) return i;
    // styles that are about dashing do not wait to be attacked first
    if (
      (m.gaff || m.wake || p.fus.nowhere || p.fus.skins) &&
      !plan &&
      p.dash > 0 &&
      d < 4.5 &&
      p.st !== 'dash' &&
      R() < (p.fus.nowhere ? (p.goneT > 0 ? 0 : 0.1) : 0.035)
    ) {
      const a = Math.atan2(dx, dz) + (R() - 0.5) * 0.6;
      i.dash = 1;
      i.mx = Math.sin(a);
      i.mz = Math.cos(a);
      next = sim.t;
      return i;
    }
    const slow = p.form && p.blade === 'drowned' && sim.gt - p.cutEnd < 0.24;
    if (Fg.holds(p) && !plan && !held && d < want + 1 && R() < 0.02) {
      held = sim.t + 0.75 + R() * 0.4;
      i.atk = 1;
      i.atkH = 1;
      return i;
    }
    if (held) {
      if (sim.t > held || plan) held = 0;
      else i.atkH = 1;
      return i;
    }
    if (slow) return i;
    const seg = sim.outSeg(T);
    if (sim.t > next && (d < want + 1.3 || (seg && sim.nearSeg(seg, p.x, p.z) < 2.2))) {
      i.atk = 1;
      next = sim.t + 1 / S.aps;
    }
    const arty = m.sac || m.rote || m.law || p.fus.bone;
    if (
      p.meter >= (p.fus.bone && p.hp > 45 ? 0 : p.fus.reply ? 3 : arty || S.duets ? 1 : 2) &&
      sim.t > next - 0.1 &&
      d < 6 &&
      R() < (arty ? 0.09 : 0.05)
    )
      i.tech = 1;
    if (S.duets && p.techs.length > 1 && p.meter >= 1 && p.lastArt && sim.gt - p.lastArt.t < 2.5) {
      const o = p.techs.find((k) => (Fg.duetOf(k, p.lastArt.id) || {}).id === S.duets);
      if (o) {
        p.tech = o;
        i.tech = 1;
      }
    }
    return i;
  };
}
export const CNT = {};
// under the bottom step, all four rooms. home: who is alive on the shore; ate: who is not
export function below(skill, seed, home = [], ate = ['reed', 'cook'], diff = 'swim') {
  let s = seed * 7919 + 13;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296,
    sim = new Sim({ seed: seed * 101 + 7, diff }),
    run = { below: 1, level: 0, plateful: ate },
    log = [];
  dress(sim.p, home);
  for (; run.level < 4; run.level++) {
    let fell = 0;
    if (LEVELS[run.level] === 'her') {
      later(sim, run, TEXT.her.opts[(R() * 3) | 0].fx, R);
      continue;
    }
    while (true) {
      sim.p.hp = fell ? sim.p.max : sim.p.hp;
      enterBelow(sim, run);
      ease(sim, fell);
      const b = bot(sim, SKILL[skill], R),
        t0 = sim.t;
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 240) {
        for (const v of sim.ev) {
          if (v.k === 'glint') v.e.gAt = sim.gt;
          if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) CNT.LATE = (CNT.LATE || 0) + 1;
        }
        sim.ev.length = 0;
        sim.step(b());
      }
      log.push({
        f: 5,
        rm: LEVELS[run.level],
        win: sim.state !== 'dead' && sim.state !== 'fight',
        t: sim.t - t0,
        hp: sim.p.hp / sim.p.max,
        stuck: sim.state === 'fight',
      });
      if (sim.state !== 'dead') break;
      if (++fell > 25) return { log, tries: 26, done: false };
    }
    sim.heal(sim.p.max * 0.35);
  }
  return { log, tries: log.filter((l) => !l.win).length, done: !log.some((l) => l.stuck) };
}
// opt.way: 'eat' | 'spare' | alternate by seed. opt.blade: which sword.
export function run(skill, diff, seed, opt = {}) {
  let s = seed * 7919 + 13;
  const R = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const sim = new Sim({ seed: seed * 101 + 7, diff }),
    p = sim.p,
    log = [];
  let tries = 0,
    carry = opt.carry || 0, // what has been learned about them so far (firsthand.js), and by whom
    name = opt.hardW || 0; // and how much of a name they have (hardhand.js). opt.hunts: how many they have been on. opt.hardW null: none of that
  const hunts = opt.hunts || 0;
  const by = opt.by || {};
  p.blade = opt.blade || 'drowned';
  if (opt.kid) sim.kid = Kf.make(opt.kid);
  Fg.arm(p, { [p.blade]: { lv: opt.know || 0, form: opt.form || 0 } });
  // opt.start: mutations to begin with. opt.fork: { art: fork }. opt.plan: 'none' never fuses, a style chases that style, unset is anyone
  const grown = [];
  p.old = Object.fromEntries(Fg.FUSIONS.map((f) => [f.id, R()]));
  (opt.start || []).forEach((id) => grown.push(Fg.take(p, id)));
  Object.assign(p.fork, opt.fork);
  if (opt.techs) p.techs.push(...opt.techs);
  if (opt.techs) p.tech = opt.techs[0];
  const mast = opt.mast || {};
  // each bit of the seed is one decision, so a few dozen seeds see every way of treating every master
  const eats = (f) => (opt.way ? (opt.way === 'mix' ? (seed >> f) & 1 : opt.way === 'eat') : seed % 2);
  const fight = (f, rm, start, on) => {
    let fell = 0;
    const who = typeof rm === 'string' && FLOORS[f] && rm === M[f] ? rm : null;
    while (true) {
      const took = sim.stats.hurt;
      ease(sim, fell + (by[who] || 0), 1, carry, opt.hardW === null ? null : name, opt.tide || 0);
      st.hardH = sim.hardH;
      if (fell) sim.ev.length = 0; // the blow that ended the last try was timed by the last try's glint
      start();
      const b = bot(sim, opt.duets ? { ...SKILL[skill], duets: opt.duets } : SKILL[skill], R),
        t0 = sim.t;
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 300) {
        for (const v of sim.ev) {
          CNT[v.k] = (CNT[v.k] || 0) + 1;
          if (v.k === 'kid') CNT['kid_' + v.w] = (CNT['kid_' + v.w] || 0) + 1;
          if (v.k === 'glint') v.e.gAt = sim.gt;
          // rule one, checked on every attack of every run
          if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) CNT.LATE = (CNT.LATE || 0) + 1;
          if (v.k === 'left') on(v);
          tally(st.deeds, v, p);
          CNT['ev:' + (v.c || v.k)] = 1;
          if (v.k === 'feat' && opt.mast && Fg.study(mast, sim, v) > 0) {
            const len = p.len;
            Fg.arm(p, mast);
            p.len = len;
          }
          if (v.k === 'parry') st.streak = Math.max(st.streak || 0, p.streak);
          if (v.k === 'duet') st.duets = (st.duets || 0) + 1;
          if (v.k === 'cue') st.bonds['cue:' + v.c] = (st.bonds['cue:' + v.c] || 0) + 1;
        }
        sim.ev.length = 0;
        sim.step(b());
      }
      log.push({
        f,
        rm: typeof rm === 'function' ? rm() : rm,
        win: sim.state !== 'dead' && sim.state !== 'fight',
        t: sim.t - t0,
        hp: p.hp / p.max,
        stuck: sim.state === 'fight',
      });
      if (sim.state !== 'dead') {
        st.hardW = name = word(name, fell, (sim.stats.hurt - took) / p.max, !!who, hunts, carry, tries);
        st.carry = carry = learn(carry, fell, p.hp / p.max, !!who, (sim.stats.hurt - took) / p.max, sim.hardH);
        if (who) by[who] = recall(by[who], fell, 'won', p.hp / p.max);
        return true;
      }
      fell++;
      tries++;
      const G = sim.enemies.find((e) => e.guest);
      if (G) st.lost[G.k] = (st.lost[G.k] || 0) + 1;
      // opt.fed: how many times in one place before they go home for the day
      if (fell > 25 || (opt.fed && fell >= opt.fed)) {
        if (who) by[who] = recall(by[who], fell, 'left');
        st.carry = learn(carry, fell, 0, !!who);
        st.hardW = word(name, fell, 1, !!who, hunts, carry);
        return false;
      }
      p.hp = p.max;
      p.saved = 0;
    }
  };
  const grow = (deep) => {
    const k = Fg.ripe(p);
    if (k && !opt.unripe) Fg.feed(p, k, Fg.FORKS[k][(R() * 2) | 0].id);
    const q = Fg.draft(
      R,
      p,
      deep,
      3,
      (deep ? DEEP : MUTATIONS).filter((m) => !m.wide || st.wide),
    );
    if (!q.length) return;
    const W = opt.plan,
      score = (m) => {
        const c = Fg.completes(p, m.id);
        if (W === 'none') return c ? -5 : R();
        if (W === 'any') return R();
        if (W === 'chase') return (c ? 4 : 0) + (Fg.kin(m.id).some((f) => f.of.some((o) => p.mut[o])) ? 1 : 0) + R() * 0.5;
        return (c && c.style === W ? 9 : 0) + (m.style === W ? 3 : 0) + (Fg.kin(m.id).some((f) => f.style === W) ? 2 : 0) + (c ? 0.5 : 0) + R(); // prettier-ignore
      };
    const m = q.map((o) => [score(o), o]).sort((a, b) => b[0] - a[0])[0][1];
    grown.push(Fg.take(p, m.id));
    (st.picks = st.picks || []).push(m.id);
  };
  const M = opt.seats ? SEATS.map((s, i) => s.find((k) => opt.seats.includes(k)) || seat(R)[i]) : seat(R),
    st = {
      met: [],
      seats: M,
      eaten: [],
      spared: [],
      came: {},
      terms: {},
      hunt: hunt(R, opt.mem),
      deeds: {},
      after: opt.after || opt.tide ? 1 : 0,
      spec: [],
      rooms: {},
      door: 'hunt',
      firstW: opt.firstW ? 1 : 0, // the first hunt of all has rooms of its own
      bonds: {},
      lost: {},
      guests: {},
    };
  let mem = opt.mem;
  const people = opt.people || {};
  if (opt.tide) newTide(R, st, opt.tide, opt.life);
  sim.bare = !!opt.bare;
  // a climb as long as it gets, with everything in it. opt.wide: true, or what has turned up so far: (id) => bool
  if (opt.wide) {
    plan(st, R, opt.wide === true ? whole : opt.wide, opt.seen || {});
    st.wide.mem = opt.riv || {};
    st.wide.own = opt.own || ['drowned', p.blade, 'needle', 'penance'];
  }
  const left = (v) => {
    st.guests[v.e.k] = (st.guests[v.e.k] || 0) + 1;
    if (isRival(v.e.k)) st.riv = v.e.k;
    mem = beaten(st, v.e, v.how) || mem;
  };
  for (let f = 0; f < FLOORS.length; f++) {
    const F = { master: M[f] };
    st.pooled = 0;
    st.metNow = 0;
    st.floor = f;
    let door = 'hunt';
    st.room = 0;
    dues(sim, st, 'floor', R);
    {
      for (let r = 0; r < rooms(st); r++) {
        st.room = r;
        st.p = p;
        if (r || f > 3) {
          const o = offers(R, st);
          door = p.hp < p.max * 0.45 && !p.mut.famine && o.includes('pool') ? 'pool' : o[(R() * o.length) | 0];
          // somebody after something in particular goes where the cards are
          if (opt.plan && opt.plan !== 'none' && door !== 'pool')
            door = o.includes('hunt') && R() < 0.6 ? 'hunt' : o.includes('elite') ? 'elite' : door;
        }
        if (isErrand(door)) {
          const q = errand(sim, st, door.slice(2), R),
            o = q.opts[(R() * q.opts.length) | 0];
          o.go();
          Fg.fuse(p);
          st.err = [...(st.err || []), door];
          Fg.arm(p, { [p.blade]: { lv: opt.know || 0, form: 0 } });
          continue;
        }
        if (isPiece(door)) {
          const id = door.slice(2);
          st.door = door;
          if (!fight(f, id, () => enterRoom(sim, st, R), left)) return { log, tries, done: false, st };
          st.rooms[id + (sim.goal.lost ? ' lost' : sim.goal.clean ? ' clean' : ' won')] = 1;
          sim.heal(p.max * rest(st));
          const got = prizeOf(sim, st, id)[2];
          if (got) grow(got === 'deep');
          if (got === 'two') grow(false);
          continue;
        }
        if (door === 'stranger') {
          const q = stranger(R, st, people);
          st.met.push(q.id);
          st.metNow = 1;
          resolve(sim, st, q.opts[(R() * q.opts.length) | 0].fx, R);
          if (st.skip) ((st.skip = 0), r++);
          continue;
        }
        if (door === 'pool') {
          st.pooled = 1;
          claim(sim, door);
          continue;
        }
        st.door = door;
        if (SPECIAL[door]) {
          st.spec.push(door);
          if (door === 'feast') {
            resolve(sim, st, FEAST.opts[(R() * 4) | 0].fx, R);
            continue;
          }
          if (door === 'stake') st.stake = STAKE.opts[(R() * 3) | 0].fx;
          if (!fight(f, door, () => enter(sim, st, R), left)) return { log, tries, done: false, st };
          st.rooms[door + (sim.goal.lost ? ' lost' : ' won')] = 1;
          sim.heal(p.max * rest(st));
          const got = prize(sim, st, door);
          if (got[2]) grow(false);
          continue;
        }
        if (opt.tide) {
          if (!fight(f, 'room', () => enter(sim, st, R), left)) return { log, tries, done: false, st };
          sim.heal(p.max * rest(st));
          claim(sim, door, (st.shut || []).length && R() < 0.66);
          if (door === 'hunt') grow(false);
          if (door === 'elite') grow(true);
          continue;
        }
        const who = () => (st.lastW.flat().find((k) => k[0] === '@') || '').slice(1);
        if (
          !fight(
            f,
            () => who() || (door === 'elite' ? 'elite' : 'room'),
            () => enterRoom(sim, st, R, (r, W) => (st.lastW = W)),
            left,
          )
        )
          return { log, tries, done: false, st };
        if (st.riv) {
          // whoever it was has something to ask
          const k = st.riv,
            m = st.wide.mem[k] || {},
            q = lines(st, k, m);
          let kind = 0;
          if (q.ask) kind = choose(sim, st, q.ask.opts[(R() * q.ask.opts.length) | 0].fx, R)[1];
          st.wide.mem[k] = remember(m, { beaten: 1, kind, sword: p.blade });
          st.riv = null;
        }
        sim.heal(p.max * rest(st));
        claim(sim, door);
        Fg.fuse(p);
        if (door === 'hunt') grow(false);
        if (door === 'elite') grow(true);
      }
    }
    st.room = rooms(st);
    dues(sim, st, 'door', R);
    if (terms(st)) st.terms[F.master] = R() < 0.5 ? 'yes' : 'no';
    const B = bond(st);
    if (B) st.bonds[F.master + ':' + B.id] = (st.bonds[F.master + ':' + B.id] || 0) + 1;
    if (B && B.feed) sim.heal(999);
    const eat = eats(f),
      t1 = tries;
    if (!fight(f, F.master, () => (st.after || st.wide ? enterMaster(sim, st, B) : sim.startMaster(F.master, f, B)), left))
      return { log, tries, done: false, st };
    if (B) st.fell = { ...(st.fell || {}), [F.master + ':' + B.id]: tries - t1 };
    if (F.master !== 'first') {
      (eat ? st.eaten : st.spared).push(F.master);
      if (eat) {
        p.techs.push(F.master);
        p.tech = F.master;
      } else {
        p.lesson[F.master] = 1;
        if (F.master === 'abbot') p.max += 40;
      }
      if (!landing(st)) p.hp = p.max;
      p.saved = 0;
    }
  }
  return { log, tries, done: true, sim, st, mem, grown: grown.filter(Boolean), mast, time: log.reduce((a, l) => a + l.t, 0) };
}
export const table = (rs, title) => {
  const by = {};
  rs.forEach((r) =>
    r.log.forEach((l) => {
      const k = l.f + l.rm,
        b = by[k] || (by[k] = { n: 0, w: 0, t: 0, hp: 0, stuck: 0 });
      b.n++;
      b.w += l.win;
      b.t += l.t;
      b.hp += l.win ? l.hp : 0;
      b.stuck += l.stuck;
    }),
  );
  const n = rs.length,
    tot = rs.reduce((a, r) => a + r.log.reduce((x, l) => x + l.t, 0), 0) / n / 60;
  console.log(
    `${title}: finished ${rs.filter((r) => r.done).length}/${n}, deaths/run ${(rs.reduce((a, r) => a + r.tries, 0) / n).toFixed(2)}, fight ${tot.toFixed(1)} min`,
  );
  console.log(
    '  ' +
      Object.entries(by)
        .sort()
        .map(
          ([k, b]) =>
            `${k} ${((b.w / b.n) * 100).toFixed(0)}%/${(b.t / b.n).toFixed(0)}s/${((b.hp / Math.max(1, b.w)) * 100).toFixed(0)}hp${b.stuck ? ' STUCK ' + b.stuck : ''}`,
        )
        .join(' | '),
  );
  return by;
};
if (process.argv[1].endsWith('bot.mjs') && process.argv[3] === '--check') {
  // the short version for test/all.mjs: everyone finishes, nothing hangs, and being better helps
  let bad = 0;
  const D = {};
  for (const [sk, df] of [
    ['new', 'tide'],
    ['new', 'swim'],
    ['ok', 'swim'],
    ['good', 'swim'],
    ['good', 'abyss'],
  ]) {
    const rs = Array.from({ length: N * 2 }, (_, i) => run(sk, df, i + 1)),
      stuck = rs.some((r) => r.log.some((l) => l.stuck)),
      d = (D[sk + df] = rs.reduce((a, r) => a + r.tries, 0) / rs.length),
      ok = rs.every((r) => r.done) && !stuck;
    if (!ok) bad++;
    console.log(
      ok ? 'pass' : 'FAIL',
      `${sk} @ ${df} finishes ${rs.filter((r) => r.done).length}/${rs.length}, ${d.toFixed(1)} deaths a run${stuck ? ', STUCK' : ''}`,
    );
  }
  const ok = D.newswim > D.okswim && D.okswim >= D.goodswim - 0.2 && D.newtide < D.newswim && D.newswim > 0.7 && D.newswim < 3.5;
  if (!ok) bad++;
  console.log(ok ? 'pass' : 'FAIL', 'better play does better, a new player dies about 1 to 3 times');
  process.exit(bad ? 1 : 0);
}
// node test/bot.mjs [runs] --check           the short version for test/all.mjs
// node test/bot.mjs [runs] [blade]            every difficulty, or one blade
// node test/bot.mjs [runs] seats toad,cook,moth   the same, with those masters in their seats
// node test/bot.mjs [runs] bonds               every pair of seats, eaten and spared: is every grudge reached and fair?
// node test/bot.mjs [runs] pell                six hunts in a row, so the hunter can remember
else if (process.argv[1].endsWith('bot.mjs')) {
  const what = process.argv[3],
    many = (sk, df, o) => Array.from({ length: N }, (_, i) => run(sk, df, i + 1, o)),
    brief = process.env.BRIEF,
    all = [
      ['new', 'tide'],
      ['new', 'swim'],
      ['ok', 'swim'],
      ['good', 'swim'],
      ['ok', 'abyss'],
      ['good', 'abyss'],
    ];
  if (what === 'wide') {
    // a climb as long as it gets: node test/bot.mjs 24 wide [blade]
    for (const [sk, df] of all) {
      const rs = many(sk, df, { wide: true, blade: process.argv[4] }),
        n = {};
      table(rs, `wide ${sk} @ ${df}`);
      rs.forEach((r) => r.st && [...Object.keys(r.st.rooms), ...(r.st.err || [])].forEach((k) => (n[k] = (n[k] || 0) + 1)));
      if (!brief) console.log('  ' + JSON.stringify(n));
    }
  } else if (what === 'bonds') {
    const hit = {},
      fell = {};
    for (const a of SEATS[0])
      for (const b of SEATS[1])
        for (const c of SEATS[2])
          for (const d of SEATS[3])
            for (const r of many('new', 'swim', { seats: [a, b, c, d], way: 'mix' })) {
              for (const k in r.st.bonds) hit[k] = (hit[k] || 0) + r.st.bonds[k];
              for (const k in r.st.fell) fell[k] = (fell[k] || 0) + r.st.fell[k];
              for (const k in r.st.guests) hit['guest:' + k] = (hit['guest:' + k] || 0) + 1;
              if (!r.done) hit.UNFINISHED = (hit.UNFINISHED || 0) + 1;
            }
    for (const k of Object.keys(hit).sort())
      console.log(k.padEnd(18), String(hit[k]).padStart(5), k in fell ? `  ${(fell[k] / hit[k]).toFixed(2)} deaths each` : '');
  } else if (what === 'below') {
    // node test/bot.mjs 24 below: the four rooms under the step, by somebody who ate everyone and somebody who ate nobody
    const all8 = SEATS.slice(0, 4).flat();
    for (const [who, home, ate] of [
      ['ate everyone', [], all8],
      ['spared everyone', all8, []],
    ])
      for (const sk of ['new', 'ok', 'good'])
        table(
          Array.from({ length: N }, (_, i) => below(sk, i + 1, home, ate)),
          `${who}, ${sk}`,
        );
  } else if (what === 'tides') {
    // every tide in order: node test/bot.mjs 24 tides [from] [to]
    for (let t = +(process.argv[4] || 0); t <= +(process.argv[5] || 11); t++)
      for (const [sk, df] of [...(process.env.NEW ? [['new', 'swim']] : []), ['ok', 'swim'], ['good', 'swim']]) {
        const rs = many(sk, df, { tide: t, after: 1, bare: !!process.env.BARE }),
          n = {};
        if (brief) {
          const o = {};
          rs.forEach((r) => r.log.forEach((l) => l.win || (o[l.f + l.rm] = (o[l.f + l.rm] || 0) + 1)));
          console.log(
            `tide ${t} ${sk}: finished ${rs.filter((r) => r.done).length}/${N}, ${(rs.reduce((a, r) => a + r.tries, 0) / N).toFixed(2)} deaths, ${rs.filter((r) => !r.tries).length} clean`,
            JSON.stringify(o),
          );
          continue;
        }
        table(rs, `tide ${t} ${sk} @ ${df}`);
        rs.forEach((r) => Object.keys(r.st.rooms).forEach((k) => (n[k] = (n[k] || 0) + 1)));
        console.log('  ' + JSON.stringify(n));
      }
  } else if (what === 'pell') {
    for (const sk of ['new', 'ok', 'good']) {
      const by = {};
      for (let i = 0; i < N; i++) {
        let mem;
        for (let h = 0; h < 6; h++) {
          const r = run(sk, 'swim', i * 10 + h + 1, { mem });
          mem = r.mem;
          const b = by[h] || (by[h] = { met: 0, lost: 0, t: 0, how: {} });
          b.met += r.st.guests.pell || 0;
          b.lost += r.st.lost.pell || 0;
          r.log.forEach((l) => l.rm === 'pell' && (b.t += l.t));
          if (mem) b.how[mem.how] = (b.how[mem.how] || 0) + 1;
        }
      }
      console.log(
        sk +
          ': ' +
          Object.values(by)
            .map(
              (b, i) =>
                `hunt ${i + 1} met ${b.met}/${N} lost ${b.lost} ${(b.t / Math.max(1, b.met + b.lost)).toFixed(0)}s ${JSON.stringify(b.how)}`,
            )
            .join('\n     '),
      );
    }
  } else {
    const seats = what === 'seats' ? process.argv[4].split(',') : null,
      blade = seats ? null : what;
    for (const [sk, df] of blade ? [['ok', 'swim']] : all)
      table(many(sk, df, { blade, seats }), `${blade || seats || ''} ${sk} @ ${df}`);
  }
  if (process.env.CNT || CNT.LATE) console.log(CNT);
}
