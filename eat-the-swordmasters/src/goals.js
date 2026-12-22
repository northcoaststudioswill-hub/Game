// Rooms that ask for one thing. Each is a goal the fight is measured against: hold a place, keep somebody safe, win a touch, fight by
// the glint, catch a thief. The feast is a decision and has no fight. No DOM, so the bots play all of them.
import { DT, ARENA } from './sim.js';
import { Exact as Math } from './exact.js';
import { GOALS } from './widegoals.js';
export { GOALS };
const hyp = Math.hypot,
  TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const SPECIAL = {
  hold: { name: 'A very small fire', gives: 'You hold one more art charge', desc: 'It goes out if nobody stands by it.' },
  ward: {
    name: 'Something small is lost',
    gives: 'It will remember you',
    desc: 'It is not afraid of anything. That is the trouble.',
  },
  stake: { name: 'Somebody wants a game', gives: 'Twice what you put down', desc: 'First touch. They have brought two glasses.' },
  dark: {
    name: 'The lamp is out',
    gives: 'You learn to hear a blow coming',
    desc: 'You will see the glints. You will not see much else.',
  },
  chase: { name: 'A thief', gives: 'What it took, and the bag', desc: 'It already has your art charges. It is quite pleased.' },
  feast: { name: 'A table laid for four', gives: 'Depends who eats', desc: 'There is enough for one.' },
};
// what you can hear through a door that is shut
export const THROUGH = {
  hunt: 'You can hear feet.',
  elite: 'You can hear one thing, breathing.',
  whet: 'Something is being sharpened.',
  shell: 'Tapping, from the inside of something.',
  stranger: 'Somebody is humming to themselves.',
  pool: 'Dripping.',
  hold: 'Something crackles, not very well.',
  ward: 'Very small footsteps.',
  stake: 'A glass is put down. Then another.',
  dark: 'You cannot hear anything, and it is listening.',
  chase: 'Somebody is trying not to laugh.',
  feast: 'Plates.',
};
export const FEAST = {
  name: 'A table laid for four',
  text: [
    'There is one pie. There are three guests, being very polite about it.',
    'They all look at you. You appear to be the host.',
  ],
  opts: [
    {
      t: 'Give it to the smallest',
      d: 'It comes and helps you at the next master.',
      fx: 'pie_small',
      then: 'It eats all of it. It is now the shape of a pie. It says it will see you upstairs.',
    },
    {
      t: 'Give it to the oldest',
      d: 'It tells you how the next master starts: two parries will break them.',
      fx: 'pie_old',
      then: '“Left foot,” it says, when it has finished. “They always start with the left foot. Nobody listens to me.”',
    },
    {
      t: 'Eat it yourself',
      d: 'Heal fully. +25 maximum health. They watch.',
      fx: 'pie_me',
      then: 'It is a very good pie. Nobody says anything. They fold their napkins.',
    },
    {
      t: 'Leave it for the empty chair',
      d: 'Nobody will thank you.',
      fx: 'pie_nobody',
      clue: 'plate',
      then: 'You all sit there and look at it. When you next look up there are only crumbs, and the chair has been pushed in.',
    },
  ],
};
export const STAKE = {
  name: 'The Second',
  text: ['“First touch,” it says, and puts down two glasses. “I have never won one. What are we playing for?”'],
  opts: [
    { t: 'Something round', d: 'Win: +40 maximum health. Lose: 20 less.', fx: 'stake_hp', then: '' },
    { t: 'Something sharp', d: 'Win: your blade cuts 24% harder. Lose: 12% softer.', fx: 'stake_edge', then: '' },
    { t: 'The practice', d: 'Win or lose, you both have a drink. Heal 40.', fx: 'stake_no', then: '' },
  ],
  won: ['It looks at its glass for a while.', '“Second,” it says, not unhappily, and writes it down.'],
  lost: [
    'It looks at the place where it touched you. It looks at its sword.',
    '“First,” it says. It sits down. It says it a few more times.',
  ],
};
const DARKW = [
  [['skit'], ['skit', 'spear']],
  [
    ['skit', 'spear'],
    ['shell', 'skit'],
  ],
  [
    ['eel', 'skit'],
    ['spear', 'eel'],
  ],
  [
    ['shell', 'eel'],
    ['eel', 'spear', 'skit'],
  ],
];
// the fight behind a special door: what comes in, and what it is measured by
export function goalFor(run, rnd, W) {
  const f = Math.min(3, run.floor);
  switch (run.door) {
    case 'hold': {
      const pool = W.flat().filter((k) => k[0] !== '@' && !k.includes(':') && !k.includes('^') && k !== 'nurse');
      return {
        waves: [pool.slice(0, 2)],
        goal: { k: 'hold', open: 1, x: 0, z: 0, r: 2.7, v: 0, need: 13, pool: pool.length ? pool : ['skit'], n: 0, next: 1.5 },
      };
    }
    case 'ward':
      return {
        waves: W.map((w) => w.filter((k) => k[0] !== '@' && !['nurse', 'huff', 'bell'].includes(k)).slice(0, 3)).map((w) =>
          w.length ? w : ['skit'],
        ),
        goal: { k: 'ward', w: { x: 0.8, z: 1.2, a: 0, vx: 0, vz: 0, hp: 3, r: 0.35, t: 0, inv: 0, st: 'idle' } },
      };
    case 'stake':
      return { waves: [['second']], goal: { k: 'stake', stake: run.stake || 'stake_no' } };
    case 'dark':
      return { waves: DARKW[f].map((w) => w.slice()), goal: { k: 'dark' } };
    case 'chase':
      return { waves: [['snatch']], goal: { k: 'chase', T: 26, t: 0, loot: 0 } };
  }
  return null;
}
const leave = (sim, e) => {
  if (e.st === 'dead') return;
  Object.assign(e, { st: 'dead', atk: null, t: 0, left: 1, vx: 0, vz: 0, y: 0 });
};
Object.assign(GOALS, {
  hold: {
    step(sim, g) {
      const p = sim.p,
        on = hyp(p.x - g.x, p.z - g.z) < g.r + 0.2 && p.st !== 'dead';
      if (!g.open) return;
      g.in = on;
      g.v = clamp(g.v + (on ? DT : -DT * 0.3), 0, g.need);
      g.next -= DT;
      const L = sim.enemies.filter((e) => e.st !== 'dead');
      if (g.next <= 0 && L.length < 2 + (sim.floor > 1 ? 1 : 0)) {
        g.next = 1.6;
        const a = sim.rnd() * TAU,
          e = sim.spawn(g.pool[g.n++ % g.pool.length], Math.sin(a) * 8, Math.cos(a) * 5.4);
        e.cool += 0.3;
      }
      if (g.v >= g.need) {
        g.open = 0;
        g.done = 1;
        sim.emit('goal', { x: g.x, z: g.z });
        for (const e of L) leave(sim, e);
        sim.shots = sim.shots.filter((s) => s.own);
        sim.zones = [];
        sim.after = [];
        sim.rings = [];
      }
    },
  },
  ward: {
    step(sim, g) {
      const w = g.w,
        p = sim.p;
      w.t += DT;
      w.inv = Math.max(0, w.inv - DT);
      if (g.lost) return;
      // it goes to look at anything shiny. Otherwise it goes where you go
      let to = null,
        b = 6.5;
      for (const e of sim.enemies)
        if (e.atk && (e.st === 'pre' || e.st === 'glint')) {
          const d = hyp(e.x - w.x, e.z - w.z);
          if (d < b) ((b = d), (to = e));
        }
      const q = to || p,
        d = hyp(q.x - w.x, q.z - w.z) || 1,
        sp = w.inv > 0.6 ? 0 : to ? (d > 1.4 ? 1.25 : 0) : d > 2 ? Math.min(4.2, d) : 0;
      w.shiny = !!to;
      w.vx = ((q.x - w.x) / d) * sp;
      w.vz = ((q.z - w.z) / d) * sp;
      w.x += w.vx * DT;
      w.z += w.vz * DT;
      w.a = Math.atan2(q.x - w.x, q.z - w.z);
      const o = hyp(w.x / ARENA.x, w.z / ARENA.z);
      if (o > 0.94) ((w.x *= 0.94 / o), (w.z *= 0.94 / o));
      for (const e of sim.enemies) if (e.mk === undefined) e.mk = (g.n = (g.n || 0) + 1) % 2 ? w : null;
      for (const s of sim.shots)
        if (!s.own && !s.dead && hyp(s.x - w.x, s.z - w.z) < w.r + s.r) {
          s.dead = 1;
          this.hit(sim, g);
        }
    },
    hit(sim, g) {
      const w = g.w;
      if (w.inv > 0 || g.lost) return;
      w.hp--;
      w.inv = 1.4;
      sim.emit('ouch', { x: w.x, z: w.z, hp: w.hp });
      if (w.hp <= 0) {
        g.lost = 1;
        for (const e of sim.enemies) e.mk = null;
      }
    },
  },
  stake: {
    step(sim, g) {
      const e = sim.enemies.find((q) => q.k === 'second');
      if (!e || e.st === 'dead' || g.over) return;
      if (g.hit || e.st === 'broken') {
        g.over = 1;
        g.lost = g.hit ? 1 : 0;
        sim.emit('touch', { e, lost: g.lost });
        leave(sim, e);
        sim.p.inv = 1;
      }
    },
  },
  dark: { step() {} },
  // the table under the step: nine people, who would each like to show you one cut
  nine: {
    step(sim, g) {
      const L = sim.enemies.filter((e) => e.k === 'guest');
      if (!g.set) {
        g.set = 1;
        L.forEach((e, i) => {
          const a = ((i + 0.5) / L.length) * TAU + Math.PI;
          Object.assign(e, {
            x: Math.sin(a) * 6.3,
            z: Math.cos(a) * 5.0,
            a: a + Math.PI,
            i,
            cool: 1e9,
            spawnT: 0.6 + i * 0.12,
            seatA: a,
          });
        });
        g.wait = 2.4;
        g.at = 0;
        g.roll = 0;
      }
      if (sim.p.st === 'dead') return;
      const up = L.filter((e) => e.st !== 'kneel' && e.st !== 'dead' && e.st !== 'broken');
      if (!up.length || (g.wait -= DT) > 0) return;
      // one at a time, going round. Then in twos. The last three do not wait for each other
      const max = up.length > 6 ? 1 : up.length > 3 ? 2 : 3;
      if (!g.roll) {
        if (up.some((e) => e.atk)) return;
        g.roll = Math.min(max, up.length);
        if (g.n++) {
          g.wait = 0.35;
          return;
        }
      }
      while (!up.some((e) => e.i === g.at % 9)) g.at++;
      const e = up.find((q) => q.i === g.at % 9);
      g.at++;
      if (!e.atk) sim.begin(e, e.d.strings[0]);
      g.wait = --g.roll ? 0.5 : 0.2;
    },
  },
  chase: {
    start(sim, g) {
      const p = sim.p;
      g.loot = Math.max(1, Math.floor(p.meter));
      p.meter = Math.max(0, p.meter - g.loot);
    },
    step(sim, g) {
      const e = sim.enemies.find((q) => q.k === 'snatch');
      if (!e || e.st === 'dead') return;
      g.t += DT;
      if (g.t > g.T && e.st !== 'broken') {
        g.lost = 1;
        sim.emit('gotaway', { e });
        leave(sim, e);
      }
    },
    // round the edge, away from you, dropping things. Every so often it has to stop and laugh
    flee(sim, e, dist, to) {
      const p = sim.p,
        g = sim.goal || {};
      e.run = (e.run ?? 3.4) - DT;
      if (e.run < -1.0) e.run = 2.8 + sim.rnd() * 1.6;
      e.puff = e.run < 0;
      if (e.puff && dist > 2.6) {
        e.mv = 0;
        return;
      }
      const r = Math.atan2(e.x / ARENA.x, e.z / ARENA.z),
        q = Math.atan2(p.x / ARENA.x, p.z / ARENA.z);
      let w = Math.atan2(Math.sin(r - q), Math.cos(r - q));
      if (Math.abs(w) > 2.7) w = e.side;
      e.side = w >= 0 ? 1 : -1;
      const k = r + e.side * 0.5,
        tx = Math.sin(k) * ARENA.x * 0.86,
        tz = Math.cos(k) * ARENA.z * 0.86,
        a = Math.atan2(tx - e.x, tz - e.z),
        sp = e.d.speed * (e.slow > 0 ? 0.5 : 1) * (dist < 5 ? 1.05 : 0.85);
      e.x += Math.sin(a) * sp * DT;
      e.z += Math.cos(a) * sp * DT;
      e.a += clamp(Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)), -0.25, 0.25);
      e.mv = sp;
      g.drop = (g.drop ?? 1.4) - DT;
      if (g.drop <= 0 && dist < 7) {
        g.drop = 1.5;
        sim.zones.push({ x: e.x, z: e.z, r: 1.35, t: 0, T: 1.0, dmg: (9 + 2 * sim.floor) * sim.diff.dmg, e });
        sim.emit('drop', { x: e.x, z: e.z });
      }
    },
  },
});
// what you come away with. Returns [title, line, what next]; 'mut' means the usual choice of three as well
export function prize(sim, run, door) {
  const p = sim.p,
    g = sim.goal || {},
    K = (p.perk = p.perk || {});
  switch (door) {
    case 'hold':
      if (p.meterMax < 5) p.meterMax++;
      else p.whet++;
      p.meter = Math.min(sim.meterCap, p.meter + 1);
      return ['It has caught', 'You hold one more art charge', null];
    case 'ward':
      if (g.lost) return ['It has gone home', 'It would like it known that it was not scared', null];
      (run.help = run.help || []).push('chick');
      if (g.w && g.w.hp > 2) sim.heal(40);
      return ['It has found its way', 'It says it will see you upstairs', null];
    case 'stake': {
      const s = g.stake,
        big = (n) => ((p.max = Math.max(40, p.max + n)), (p.hp = Math.min(p.max, Math.max(1, p.hp + Math.max(0, n)))));
      if (s === 'stake_no')
        return (sim.heal(40), [g.lost ? 'First touch: theirs' : 'First touch: yours', 'You both have a drink', null]);
      if (s === 'stake_hp') big(g.lost ? -20 : 40);
      if (s === 'stake_edge') p.whet += g.lost ? -1 : 2;
      return [
        g.lost ? 'First touch: theirs' : 'First touch: yours',
        s === 'stake_hp'
          ? g.lost
            ? '20 less maximum health'
            : '+40 maximum health'
          : g.lost
            ? 'Your blade cuts 12% softer'
            : 'Your blade cuts 24% harder',
        null,
      ];
    }
    case 'dark':
      K.ear = (K.ear || 0) + 1;
      return ['You heard that', 'Your parry window is wider', 'mut'];
    case 'chase':
      if (g.lost) return ['It got away', 'It has your art charges and it is telling people', null];
      p.meter = Math.min(sim.meterCap, p.meter + (g.loot || 1) + 1);
      return ['The bag', 'Your art charges, and somebody else’s', 'mut'];
  }
  return null;
}
