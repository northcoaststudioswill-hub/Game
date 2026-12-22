// The set pieces: one in the middle of every floor of a long climb, each with a rule of its own. Same shape as GOALS in goals.js, and put
// in the same table, so the sim measures them as it measures the small fire and the lost chick. Every one of them ends by itself sooner
// or later, whether or not anybody has understood it. No DOM, so the bots play all of them.
import { GOALS } from './widegoals.js';
import { MASTERS } from './data.js';
import { Exact as Math } from './exact.js';
import { twin } from './wideforge.js';
import { put, ring } from './wideground.js';
const DT = 1 / 60,
  TAU = Math.PI * 2,
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ang = (dx, dz) => Math.atan2(dx, dz),
  live = (S) => S.enemies.filter((e) => e.st !== 'dead' && !e.asleep);
// f: which floor. gives: said on the door, if there ever is one. how: the two lines as you walk in
export const PIECES = {
  ferry: { f: 0, name: 'The ferry', gives: 'She will look in at the next master', how: ['The ferry', 'It goes when it goes. Keep them off it'], through: 'Somebody is whistling, and there is water.' },
  wind: { f: 0, name: 'The wind gets up', gives: 'You hold one more art charge', how: ['The wind gets up', 'Nobody to fight. Answer the gusts'], through: 'Something is leaning on the door.' },
  soup: { f: 1, name: 'Soup of the day', gives: 'A bowl of it', how: ['It needs five of them', 'Knock them into the pot'], through: 'Something is coming to the boil.' },
  vespers: { f: 1, name: 'Vespers', gives: 'Something deep to grow', how: ['Vespers', 'Cut the bell that is lit'], through: 'Four bells, each waiting for the others.' },
  mirror: { f: 2, name: 'The other side of the cloth', gives: 'It comes with you', how: ['There are two of you', 'It does what you do. What hits it hits you a little'], through: 'You can hear yourself, listening.' },
  pairs: { f: 2, name: 'Two by two', gives: 'Two things to grow', how: ['Two by two', 'They only stay down together, or eaten'], through: 'One set of footsteps, twice.' },
  chains: { f: 3, name: 'Something is stuck', gives: 'It will not forget', how: ['It bites where you were', 'There are three chains. Your sword will not do it'], through: 'Something very large is trying not to pull.' },
  wicks: { f: 3, name: 'Four wicks', gives: 'Something deep to grow', how: ['Keep three alight', 'Cut a lamp to light it'], through: 'It is dark in there, and somebody is counting.' },
  seats: { f: 4, name: 'The waiting room', gives: 'You will know when you get there', how: ['The waiting room', 'Everyone you have met is in here'], through: 'People you know, not talking.' },
  flight: { f: 4, name: 'The last flight', gives: 'A breath, at the top', how: ['The last flight', 'The steps go down. You go up'], through: 'Steps, going the other way.' },
}; // prettier-ignore
export const piecesOf = (f) => Object.keys(PIECES).filter((k) => PIECES[k].f === f);
const CROWD = {
  ferry: ['skit', 'skit', 'clam', 'skit', 'spear', 'skit'],
  soup: ['skit', 'spear', 'skit', 'clam', 'skit', 'spear'],
  vespers: ['skit', 'clam', 'skit', 'spear'],
  chains: ['skit', 'clam', 'eel', 'spear'],
  wicks: ['skit', 'eel', 'clam', 'spear'],
  flight: ['spear', 'skit', 'eel', 'shell', 'skit', 'spear'],
};
// who comes in to begin with, and what it is measured by. known: how much of the new company has been met (widerun.js)
export function piece(run, id) {
  const g = { k: id, open: 1, t: 0 };
  if (id === 'ferry') return { waves: [['skit', 'skit']], goal: { ...g, T: 32, next: 2.5, n: 0, pool: CROWD.ferry } };
  if (id === 'wind') return { waves: [['skit']], goal: { ...g, i: 0, n: 14, ok: 0, next: 1.6 } };
  if (id === 'soup') return { waves: [['skit', 'skit', 'spear']], goal: { ...g, need: 5, got: 0, n: 0, next: 2, T: 60, boil: 7, pool: CROWD.soup } };
  if (id === 'vespers') return { waves: [['skit', 'skit']], goal: { ...g, T: 70, need: 9, i: 0, on: 1, miss: 0, next: 3, n: 0, pool: CROWD.vespers } };
  if (id === 'mirror') return { waves: [['skit', 'spear'], ['eel', 'skit', 'skit'], ['shell', 'eel']], goal: { ...g, open: 0, w: { x: 0, z: -3, a: 0, vx: 0, vz: 0, r: 0.45, inv: 0 } } };
  if (id === 'pairs') return { waves: [['skit', 'skit'], ['eel', 'eel'], ['spear', 'spear', 'skit', 'skit']], goal: { ...g, open: 0 } };
  if (id === 'chains') return { waves: [['skit']], goal: { ...g, T: 75, next: 1.8, more: 6, n: 0, pool: CROWD.chains, ch: [[-5, -2.6], [5.2, -2.2], [0.2, 3.9]].map(([x, z]) => ({ x, z, hp: 2 })) } };
  if (id === 'wicks') return { waves: [['skit', 'skit']], goal: { ...g, T: 80, v: 0, need: 15, next: 3, n: 0, pool: CROWD.wicks, L: [[-5.6, -2.2], [5.6, -2.2], [-3.4, 3.6], [3.4, 3.6]].map(([x, z], i) => ({ x, z, on: i < 2 ? 7 : 0 })) } };
  if (id === 'flight') return { waves: [['skit']], goal: { ...g, T: 45, next: 1, n: 0, pool: CROWD.flight } };
  // whoever you ate is sitting there. Whoever you did not has stood up
  const ate = (run.eaten || []).filter((k) => Object.hasOwn(MASTERS, k)).slice(-3);
  return {
    waves: ate.length ? ate.map((k) => ['%' + k]) : [['skit', 'skit', 'skit'], ['spear', 'skit', 'spear']],
    goal: { ...g, open: 0, pals: (run.spared || []).filter((k) => Object.hasOwn(MASTERS, k)).slice(0, 4), next: 4, j: 0 },
  };
} // prettier-ignore
// sets the room up. The page and the bots both come in this way
export function enterPiece(sim, run, rnd, T = {}) {
  void rnd;
  const q = piece(run, run.door.slice(2));
  sim.T = { ...T, red: false, feint: false };
  put(sim, null);
  sim.hunter = run.hunt;
  sim.startWaves(q.waves, Math.min(run.floor, 4), null, q.goal);
  return { goal: q.goal, T: sim.T };
}
const leave = (S) => {
  for (const e of S.enemies) if (e.st !== 'dead') Object.assign(e, { st: 'dead', atk: null, t: 0, left: 1, vx: 0, vz: 0, y: 0 });
  S.shots = S.shots.filter((s) => s.own);
  S.zones = [];
  S.after = [];
  S.rings = [];
  S.waves = [];
};
const finish = (S, g, x = S.p.x, z = S.p.z) => {
  if (S.p.st === 'dead') return;
  g.open = 0;
  g.done = 1;
  S.emit('goal', { x, z });
  S.emit('wpiece', { id: g.k, clean: !!g.clean });
  leave(S);
};
// somebody else comes in, if there is room for them
function more(S, g, max, every, put0) {
  g.next -= DT;
  if (g.next > 0 || live(S).length >= max) return;
  g.next = every;
  const k = g.pool[g.n++ % g.pool.length],
    [x, z] = put0(g.n);
  const e = S.spawn(k, x, z);
  e.cool += 0.35;
  return e;
}
Object.assign(GOALS, {
  ferry: {
    start(S) {
      S.p.x = 0;
      S.p.z = 1.2;
    },
    step(S, g) {
      if (!g.open) return;
      g.t += DT;
      const p = S.p;
      if (g.t < g.T - 3) more(S, g, 3 + (S.floor > 0 ? 1 : 0), 2.3, (n) => [(n % 2 ? 1 : -1) * 4.7, ((n * 1.7) % 4) - 2]);
      // it goes down on the side with more on it
      let w = p.x * 0.6;
      for (const e of S.enemies) if (e.st !== 'dead') w += e.x * (e.d.heavy ? 1 : 0.45);
      g.lean = (g.lean || 0) + (clamp(w * 0.12, -1, 1) - (g.lean || 0)) * 0.03;
      const v = g.lean * 1.15 * DT;
      if (p.st !== 'dash' && !p.rooted) p.x += v * (p.st === 'guard' ? 0.4 : 1);
      for (const e of S.enemies) if (e.st === 'idle' || e.st === 'stag') e.x += v * 1.3;
      if (g.t >= g.T) {
        g.clean = !live(S).length;
        finish(S, g);
      }
    },
  },
  wind: {
    step(S, g) {
      const p = S.p;
      if (!g.set) {
        // there was only ever the wind
        g.set = 1;
        S.enemies = [];
      }
      if (!g.open) return;
      g.t += DT;
      g.next -= DT;
      if (g.next > 0) return;
      if (g.i >= g.n) {
        if (g.res >= g.n || g.t > g.last + 2.5) {
          g.clean = g.ok >= g.n;
          finish(S, g);
        } else g.next = 0.1;
        return;
      }
      // one. one. two together. three, and a rest
      const beat = [1.5, 1.35, 0.52, 1.5, 0.52, 1.35, 0.48, 0.48, 1.6, 0.5, 1.2, 0.46, 0.46, 9][g.i],
        a = (g.a = (g.a ?? S.rnd() * TAU) + (beat < 0.6 ? 0.55 : 1.4 + S.rnd())),
        T = Math.max(0.62, S.glint * 2.1);
      S.after.push({ shape: { t: 'line', len: 27, w: 1.7, x: p.x - Math.sin(a) * 13.5, z: p.z - Math.cos(a) * 13.5, a0: a }, t: 0, T, dmg: (9 + 2.5 * S.floor) * S.diff.dmg, red: false, e: null, wgust: 1, i: g.i }); // prettier-ignore
      S.emit('wgust', { a, T, x: p.x, z: p.z });
      g.i++;
      g.last = g.t;
      g.next = beat;
    },
    gust(S, g, q) {
      g.res = (g.res || 0) + 1;
      if (q.got === 'parry') {
        g.ok++;
        S.emit('wanswer', { n: g.ok });
      } else if (q.got === 'miss' && S.p.st !== 'dash') {
        // it went past you. The wind is not cross about it
      }
    },
  },
  soup: {
    step(S, g) {
      if (!g.open) return;
      g.t += DT;
      more(S, g, 4, 1.7, () => {
        const a = S.rnd() * TAU;
        return [Math.sin(a) * 8.6, Math.cos(a) * 5.8];
      });
      // it is a very good pot. Anybody unsteady on the edge of it goes in
      for (const e of S.enemies) {
        const d = hyp(e.x / 2.3, e.z / 1.65);
        if ((e.st === 'stag' || e.st === 'broken') && d < 1.85 && !e.d.heavy && S.alive(e)) {
          const l = hyp(e.x, e.z) || 1;
          e.vx -= (e.x / l) * 1.5;
          e.vz -= (e.z / l) * 1.5;
        }
      }
      if ((g.boil -= DT) <= 0) {
        g.boil = 8;
        S.rings.push({
          x: 0,
          z: 0,
          R: 1.8,
          v: 4.6,
          max: 7.4,
          dmg: 10 * S.diff.dmg,
          red: false,
          e: { x: 0, z: 0, st: 'pot', y: -9, post: 0, postMax: 9 },
          res: false,
        });
        S.emit('wboil', {});
      }
      if (g.got >= g.need || g.t > g.T) {
        g.clean = g.got >= g.need && g.t < 45;
        g.lost = g.got < g.need ? 1 : 0;
        finish(S, g, 0, 0);
      }
    },
  },
  vespers: {
    step(S, g) {
      if (!g.open) return;
      g.t += DT;
      more(S, g, 2 + (S.floor > 1 ? 1 : 0), 3.2, (n) => [(n % 2 ? 1 : -1) * 7, 4]);
      if (g.rung != null) {
        const n = g.rung;
        g.rung = null;
        if (n === g.on) {
          g.i++;
          S.emit('wright', { n, i: g.i });
          if (g.i >= g.need) {
            g.clean = !g.miss;
            return finish(S, g);
          }
          let k = (S.rnd() * 3) | 0;
          if (k >= n) k++;
          g.on = k;
        } else {
          // out of turn, and everybody heard
          const b = S.wst.find((q) => q.k === 'bell' && q.n === n);
          g.miss++;
          S.rings.push({
            x: b.x,
            z: b.z,
            R: 0.5,
            v: 5.4,
            max: 8,
            dmg: 11 * S.diff.dmg,
            red: false,
            e: { x: b.x, z: b.z, st: 'pot', y: -9, post: 0, postMax: 9 },
            res: false,
          });
          S.emit('wsour', { x: b.x, z: b.z });
        }
      }
      if (g.t > g.T) {
        g.lost = 1;
        finish(S, g);
      }
    },
  },
  mirror: {
    start(S, g) {
      Object.assign(g.w, { x: -S.p.x, z: -S.p.z });
    },
    step(S, g) {
      const p = S.p,
        w = g.w,
        dead = p.st === 'dead';
      w.inv = Math.max(0, w.inv - DT);
      w.vx = -p.vx;
      w.vz = -p.vz;
      w.x = -p.x;
      w.z = -p.z;
      w.a = p.a + Math.PI;
      if (dead) return;
      for (const e of S.enemies) if (e.mk === undefined) e.mk = (g.m = (g.m || 0) + 1) % 2 ? null : w;
      if (p.st === 'atk' && p.c && !p.c.late) twin(S, g, w);
      for (const s of S.shots)
        if (!s.own && !s.dead && hyp(s.x - w.x, s.z - w.z) < 0.45 + s.r) {
          s.dead = 1;
          this.hit(S, g, s.dmg, s.e);
        }
    },
    // what you were doing, it was doing
    hit(S, g, dmg, e) {
      const p = S.p,
        w = g.w;
      if (w.inv > 0 || p.st === 'dash' || p.st === 'dead') return;
      if (p.st === 'guard' && p.t <= p.win) {
        w.inv = 0.2;
        S.emit('wtwinparry', { x: w.x, z: w.z });
        S.foe = e;
        S.parried(p.a, 0);
        if (e && S.alive(e)) S.deflected(e, { dmg: 10 });
        return;
      }
      w.inv = 1;
      S.emit('wtwin', { x: w.x, z: w.z });
      S.damage(dmg * (p.st === 'guard' ? 0.15 : 0.45), p.a, p.st === 'guard');
    },
  },
  pairs: {
    step(S, g) {
      // two by two, in the order they came in
      const L = S.enemies.filter((e) => e.pair === undefined);
      for (let i = 0; i < L.length; i++) {
        const e = L[i];
        if (e.wback2) continue;
        g.n = (g.n || 0) + 1;
        e.pair = (g.n + 1) >> 1;
      }
      for (const e of S.enemies) {
        if (e.st !== 'dead' || e.wdown || e.left || e.t > 0.5) continue;
        e.wdown = 1;
        const o = S.enemies.find((q) => q !== e && q.pair === e.pair && q.st !== 'dead'),
          d = (g.dn = g.dn || []).findIndex((q) => q.p === e.pair);
        if (e.ate) {
          if (d >= 0) g.dn.splice(d, 1);
          continue;
        }
        if (o) g.dn.push({ k: e.k, x: e.x, z: e.z, p: e.pair, t: 0 });
        else if (d >= 0) {
          S.emit('wtogether', { x: e.x, z: e.z, x1: g.dn[d].x, z1: g.dn[d].z });
          g.dn.splice(d, 1);
        }
      }
      for (const q of (g.dn || []).slice()) {
        q.t += DT;
        if (q.t < 4.5) continue;
        g.dn.splice(g.dn.indexOf(q), 1);
        if (!S.enemies.some((e) => e.pair === q.p && e.st !== 'dead')) continue;
        const e = S.spawn(q.k, clamp(q.x, -9, 9), clamp(q.z, -6, 6));
        Object.assign(e, { pair: q.p, got: 1, spawnT: 0.35, cool: 0.9 });
        e.hp = e.max * 0.6;
        S.emit('gotup', { e });
      }
      void g;
    },
  },
  chains: {
    step(S, g) {
      if (!g.open) return;
      g.t += DT;
      const p = S.p;
      if ((g.more -= DT) <= 0 && live(S).length < 2) {
        g.more = 6;
        const a = S.rnd() * TAU,
          e = S.spawn(g.pool[g.n++ % g.pool.length], Math.sin(a) * 8, Math.cos(a) * 5.4);
        e.cool += 0.5;
      }
      if (g.bite) {
        const b = g.bite;
        b.t += DT;
        if (b.t >= b.T) {
          g.bite = null;
          S.emit('wbite', { x: b.x, z: b.z });
          for (const c of g.ch)
            if (c.hp > 0 && hyp(c.x - b.x, c.z - b.z) < 2.75) {
              c.hp--;
              S.emit('wchain', { x: c.x, z: c.z, hp: c.hp });
            }
          if (g.ch.every((c) => c.hp <= 0)) {
            g.clean = g.t < 40;
            finish(S, g);
          }
        }
      } else if ((g.next -= DT) <= 0) {
        // it goes for where you are now. You need not still be there
        g.next = 1.15;
        g.bite = { x: clamp(p.x, -9.4, 9.4), z: clamp(p.z, -6.2, 6.2), t: 0, T: Math.max(1.0, S.glint * 3.2) };
        S.zones.push({
          x: g.bite.x,
          z: g.bite.z,
          r: 2.5,
          t: 0,
          T: g.bite.T,
          dmg: (13 + 2 * S.floor) * S.diff.dmg,
          all: 1,
          big: 1,
        });
        S.emit('wrise', { x: g.bite.x, z: g.bite.z, T: g.bite.T });
      }
      if (g.t > g.T) {
        g.lost = 1;
        finish(S, g);
      }
    },
  },
  wicks: {
    step(S, g) {
      if (!g.open) return;
      const p = S.p;
      g.t += DT;
      more(S, g, 2, 3.4, () => {
        const a = S.rnd() * TAU;
        return [Math.sin(a) * 8, Math.cos(a) * 5.4];
      });
      for (const l of g.L) {
        const was = l.on;
        l.on = Math.max(0, l.on - DT);
        if (was > 0 && l.on <= 0) S.emit('wout', { x: l.x, z: l.z });
        if (
          p.st === 'atk' &&
          p.t >= p.c.pre &&
          p.t < p.c.pre + p.c.act + 0.05 &&
          l.on < 8.4 &&
          hyp(l.x - p.x, l.z - p.z) < Math.max(2.2, Math.min(3.4, p.c.r)) + 0.5
        ) {
          if (l.on <= 0) S.emit('wlit', { x: l.x, z: l.z });
          l.on = 9;
        }
      }
      const n = g.L.filter((l) => l.on > 0).length;
      g.lit = n;
      g.v = clamp(g.v + (n > 2 ? DT : n ? 0 : -DT * 0.5), 0, g.need);
      if (!n) {
        // it is only curious
        g.dark = (g.dark || 0) + DT;
        if (g.dark > 1.6) {
          g.dark = 0;
          S.strike(7 * S.diff.dmg, true, null, p.x, p.z - 1);
          S.emit('wnibble', { x: p.x, z: p.z });
        }
      } else g.dark = 0;
      if (g.v >= g.need || g.t > g.T) {
        g.clean = g.t < 38;
        g.lost = g.v < g.need ? 1 : 0;
        finish(S, g);
      }
    },
  },
  flight: {
    start(S) {
      Object.assign(S.p, { x: -8.6, z: 0, a: Math.PI / 2 });
    },
    step(S, g) {
      if (!g.open) return;
      const p = S.p;
      if (!g.set) {
        g.set = 1;
        S.enemies.forEach((e) => Object.assign(e, { x: -2, z: 0 }));
      }
      g.t += DT;
      more(S, g, 4, 1.9, (n) => [Math.min(9.8, p.x + 7), ((n * 1.9) % 4) - 2]);
      // down, all the time, at a walk
      const v = 2.7 * DT;
      if (p.st !== 'dash' && !p.rooted) p.x -= v * (p.st === 'guard' ? 0.35 : p.st === 'atk' ? 0.5 : 1);
      for (const e of S.enemies) if (e.st === 'idle' || e.st === 'stag' || e.st === 'broken') e.x -= v * (e.d.heavy ? 0.8 : 1);
      for (const e of S.enemies) if (e.st !== 'dead' && e.x < -10.1) Object.assign(e, { st: 'dead', left: 1, t: 0, atk: null }); // prettier-ignore
      g.v = clamp((p.x + 8.6) / 17.8, 0, 1);
      if (p.x > 9.2 || g.t > g.T) {
        g.clean = g.t < 20;
        finish(S, g);
      }
    },
  },
  seats: {
    step(S, g) {
      // the ones who are still about lend a hand
      if (!g.pals || !g.pals.length || S.state !== 'fight') return;
      g.next -= DT;
      if (g.next > 0) return;
      const e = S.enemies.find((q) => S.alive(q) && q.st !== 'broken');
      if (!e) return;
      g.next = 7;
      const k = g.pals[g.j++ % g.pals.length];
      S.emit('wlend', { who: k, e, x: e.x, z: e.z });
      e.post += e.postMax * (e.shade ? 0.55 : 1);
      e.postT = 2;
      if (e.post >= e.postMax) S.brk(e);
    },
  },
});
void ang;
void ring;
// what you come away with. The same answer as prize() in goals.js: [title, line, what next]
export function prizeOf(sim, run, id) {
  const p = sim.p,
    g = sim.goal || {},
    K = (p.perk = p.perk || {}),
    big = (n) => ((p.max += n), (p.hp = Math.min(p.max, p.hp + n)));
  switch (id) {
    case 'ferry':
      (run.help = run.help || []).push('ferry');
      return [g.clean ? 'Nobody aboard but you' : 'The far side', 'She says she will look in on you upstairs', null];
    case 'wind':
      if (p.meterMax < 6) p.meterMax++;
      p.meter = Math.min(sim.meterCap, p.meter + 1);
      return [g.ok >= g.n ? 'You answered all of it' : `You answered ${g.ok} of ${g.n}`, 'You hold one more art charge', null];
    case 'soup':
      sim.heal(999);
      big(Math.min(30, 5 * (g.got || 0)));
      return [g.lost ? 'Thin soup' : 'Soup', `Healed. +${Math.min(30, 5 * (g.got || 0))} maximum health`, null];
    case 'vespers':
      return g.lost
        ? ['It got late', 'Nobody minds', 'mut']
        : [g.miss ? 'Near enough' : 'Every one, in its turn', 'Something deep', 'deep'];
    case 'mirror':
      K.wtwin = 1;
      return ['It comes through the cloth', 'Every fight begins with two of you', null];
    case 'pairs':
      return ['Side by side', 'Grow two things', 'two'];
    case 'chains':
      if (g.lost) return ['It has stopped pulling', 'It says it is used to it', 'mut'];
      (run.help = run.help || []).push('big');
      return ['It is loose', 'It says it will find you', null];
    case 'wicks':
      return g.lost
        ? ['They have gone out', 'You can still see where they were', 'mut']
        : ['All of them', 'Something deep', 'deep'];
    case 'flight':
      sim.heal(p.max * 0.5);
      return ['The top step', 'You get your breath back', null];
    case 'seats':
      sim.heal(p.max * 0.5);
      p.meter = sim.meterCap;
      return [(run.eaten || []).length > (run.spared || []).length ? 'The chairs are empty' : 'They have kept you a chair', 'Half mended, and every charge you can hold', null]; // prettier-ignore
  }
  return null;
}
