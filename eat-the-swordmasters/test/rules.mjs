// Every mutation, art, lesson, sword, stranger answer, enemy, trait, master and floor hazard is used in the rules at least once.
// Also the shape of a parry, pressed early, late and in every state. No page needed.
import { Sim, DT } from '../src/sim.js';
import * as D from '../src/data.js';
import { ROOMS, DOORS, TRAITS, HAZ, waves, offers, claim, seat, resolve } from '../src/run.js';
import * as Fg from '../src/forge.js';
import { bot, SKILL } from './bot.mjs';
import { SPECIAL, FEAST, STAKE, prize } from '../src/goals.js';
import { TIDES, MAXTIDE, newTide, enter, enterMaster, HEARDYOU, TIDESAY } from '../src/tides.js';
import { NEWFIVE, LATER, ALL, meeting, remember } from '../src/strangers.js';
import { FOES, CLUES, shade } from '../src/below.js';
let bad = 0;
const ok = (n, v, m = '') => (v || bad++, console.log(v ? 'pass' : 'FAIL', n, m));
const rng = (s) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const sane = (o, seen = new Set(), path = '') => {
  if (typeof o === 'number') return Number.isNaN(o) || Math.abs(o) === Infinity ? path : null;
  if (!o || typeof o !== 'object' || seen.has(o)) return null;
  seen.add(o);
  for (const k in o) {
    if (k === 'd' || k === 'str') continue;
    const r = sane(o[k], seen, path + '.' + k);
    if (r) return r;
  }
  return null;
};
const PROOF = {};
// plays a fight with everything mashed by a bot that also spends arts
function play(sim, sec, seed, tweak) {
  const R = rng(seed),
    b = bot(sim, SKILL.ok, R);
  for (let i = 0; i < sec * 60 && sim.state === 'fight'; i++) {
    const inp = { guard: false, ...b() };
    if (R() < 0.02) inp.tech = 1;
    if (R() < 0.03) inp.dash = 1;
    if (sim.p.hp < 70 && !tweak?.low) sim.p.hp = Math.min(sim.p.max, 95);
    if (i % 90 === 0) sim.p.meter = i % 180 ? sim.meterCap : 0.7;
    tweak && tweak(sim, i);
    sim.step(inp);
    for (const v of sim.ev) PROOF[v.k] = (PROOF[v.k] || 0) + 1;
    sim.ev.length = 0;
    if (i % 30 === 0) {
      const w = sane({ p: sim.p, e: sim.enemies, s: sim.shots, z: sim.zones, r: sim.rings, a: sim.after });
      if (w) return w;
      if (sim.p.hp > sim.p.max || sim.p.meter > sim.meterCap || sim.p.meter < 0)
        return `hp ${sim.p.hp}/${sim.p.max} meter ${sim.p.meter}`;
    }
  }
  return null;
}
const group = (name, list, f) => {
  const w = [];
  let n = 0;
  for (const k of list) {
    n++;
    try {
      const r = f(k);
      if (r) w.push(k + ': ' + r);
    } catch (e) {
      w.push(k + ': ' + e.message);
    }
  }
  ok(`${name} (${n})`, !w.length, w.slice(0, 3).join(' | '));
};
const room = (set, sec = 25, f = 2, tweak) => {
  const s = new Sim({ seed: 11 });
  set(s.p, s);
  s.startWaves(
    [
      ['skit', 'jelly', 'shell'],
      ['eel', 'bell', 'spear'],
    ],
    f,
    HAZ[f],
  );
  return play(s, sec, 5, tweak);
};
const muts = [...D.MUTATIONS, ...D.DEEP].map((m) => m.id);
group('mutations', muts, (m) => room((p) => (p.mut[m] = 1)));
// everything in forge.js: alone, on masters, and all of it at once
const duel2 = (set, k = 'reed', sec = 25, tweak) => {
  const s = new Sim({ seed: 5 });
  set(s.p, s);
  s.startMaster(k, 2);
  return play(s, sec, 7, tweak);
};
const uses = (S, i) => {
  // hold cut, stand still, dash twice and be hurt now and then, so nothing here goes untried
  if (i % 200 === 60) S.p.hp = Math.min(S.p.hp, Math.max(30, S.p.max * 0.3));
  if (i % 240 === 120) S.p.stood = 1.2;
  if (i % 170 === 90) S.p.dash = 2;
};
group(
  'fusions, in a room and on a master',
  Fg.FUSIONS.map((f) => f.id),
  (id) => {
    const set = (p) => {
      Fg.FUSE[id].of.forEach((m) => Fg.take(p, m));
      if (!p.fus[id]) throw new Error('did not grow');
    };
    return room(set, 40, 2, uses) || duel2(set, 'toad', 30, uses);
  },
);
group('every fusion at once, every sword at every step', Object.keys(D.BLADES), (b) => {
  for (const [know, form] of [
    [1, 0],
    [2, 0],
    [3, 1],
  ]) {
    const set = (p) => {
      muts.forEach((m) => (p.mut[m] = 1));
      Fg.FUSIONS.forEach((f) => (p.fus[f.id] = 1));
      p.techs = Object.keys(D.TECHS);
      p.tech = p.techs[know];
      for (const k in Fg.FORKS) p.fork[k] = Fg.FORKS[k][form].id;
      p.blade = b;
      Fg.arm(p, { [b]: { lv: know, form } });
    };
    const r = room(set, 40, 3, uses) || duel2(set, 'first', 30, uses);
    if (r) return r;
  }
});
group(
  'forks, in a room and on a master',
  Object.keys(Fg.FORKS).flatMap((k) => Fg.FORKS[k].map((f) => k + ' ' + f.id)),
  (q) => {
    const [k, f] = q.split(' '),
      set = (p) => ((p.tech = k), p.techs.push(k), (p.fork[k] = f));
    return room(set, 30) || duel2(set, 'moth');
  },
);
group(
  'arts played together',
  Fg.DUETS.map((d) => d.id),
  (id) => {
    const D2 = Fg.DUETS.find((d) => d.id === id);
    let n = 0;
    const tw = (S, i) => {
      S.p.meter = S.meterCap;
      S.p.tech = D2.of[(i / 40) & 1];
      if (S.p.lastArt) n++;
    };
    return room((p) => (p.techs = [...D2.of]), 30, 2, tw) || (n ? null : 'never played');
  },
);
group('swords, every step, on every master', Object.keys(Fg.MAST), (b) => {
  for (const m of Object.keys(D.MASTERS)) {
    const r = duel2((p) => ((p.blade = b), Fg.arm(p, { [b]: { lv: 3, form: m.length % 2 } })), m, 20, uses);
    if (r) return m + ' ' + r;
  }
});
{
  const bad = [
    ...Fg.FUSIONS.flatMap((f) => [...f.of.filter((m) => !muts.includes(m)), ...(Fg.STYLES[f.style] ? [] : [f.id])]),
    ...muts.filter((m) => !Fg.kin(m).length || !Fg.STYLES[Fg.mutation(m).style]),
    ...Object.keys(D.TECHS).filter((k) => (Fg.FORKS[k] || []).length !== 2),
    ...Object.keys(D.BLADES).filter((k) => !Fg.MAST[k] || Fg.MAST[k].moves.length !== 2 || Fg.MAST[k].deeds.length !== 3),
  ];
  ok('nothing you can grow is a dead end', !bad.length, bad.join());
  const p = { mut: {}, fus: {}, max: 100, hp: 100 },
    a = Fg.take(p, 'brood'),
    c = Fg.completes(p, 'beak'),
    f = Fg.take(p, 'beak');
  ok('a card says what it grows into, and it does', !a && c && c === f && p.fus.fed, f && f.id);
  ok('what has fused is spoken for', !Fg.completes(p, 'stomach') && !Fg.take(p, 'doting') && !p.fus.litter);
  const old = Fg.mend({ mut: { root: 1, long: 1, ghost: 1 }, fork: { cut: 'nope', reed: 'bed' }, fus: { x: 1 }, fed: null });
  ok('an old save grows what it was owed', old.fus.grove && !old.fus.x && !old.fork.cut && old.fork.reed === 'bed');
  const R = rng(9);
  let w = '';
  for (let i = 0; i < 400; i++) {
    const p = { mut: {}, fus: {}, max: 1, hp: 1 };
    for (let j = 0; j < i % 26; j++) Fg.take(p, Fg.draft(R, p, false)[0].id);
    const h = Fg.draft(R, p, i % 2 > 0);
    if (new Set(h).size !== h.length || h.some((m) => !m || p.mut[m.id]) || (h.length < 3 && i % 26 < 23))
      w = `${i}: ${h.length}`;
  }
  ok('the cards are three different things you do not have', !w, w);
}
group('all mutations at once, every sword', Object.keys(D.BLADES), (b) =>
  room((p) => (muts.forEach((m) => (p.mut[m] = 1)), (p.blade = b)), 40),
);
group('swords', Object.keys(D.BLADES), (b) => room((p) => (p.blade = b)));
group('arts, on a crowd', Object.keys(D.TECHS), (t) => room((p) => ((p.tech = t), p.techs.push(t))));
group('arts, on each master', Object.keys(D.TECHS), (t) => {
  for (const m of Object.keys(D.MASTERS)) {
    const s = new Sim({ seed: 3 });
    s.p.tech = t;
    s.startMaster(m, 2);
    const r = play(s, 12, 9);
    if (r) return m + ' ' + r;
  }
});
group('lessons', Object.keys(D.LESSONS), (l) => room((p) => (p.lesson[l] = 1)));
group(
  'enemies, plain and with every trait',
  Object.keys(D.ENEMIES).flatMap((k) => [k, ...Object.keys(TRAITS).map((t) => k + ':' + t)]),
  (k) => {
    const s = new Sim({ seed: 8 });
    s.startWaves([[k, 'skit']], 3, null);
    return play(s, 14, 4);
  },
);
group(
  'masters, both phases, every difficulty',
  Object.keys(D.MASTERS).flatMap((k) => Object.keys(D.DIFFS).map((d) => k + ' ' + d)),
  (q) => {
    const [k, diff] = q.split(' '),
      s = new Sim({ seed: 21, diff }),
      P = new Set();
    s.startMaster(k, 3);
    const r = play(s, 200, 6, (z) => P.add(z.enemies[0]?.phase));
    return r || (s.state !== 'choice' && 'never knelt') || (P.size < 2 && 'one phase only');
  },
);
group(
  'stranger answers',
  D.STRANGERS.flatMap((q) => q.opts.map((o, i) => q.id + '/' + i)),
  (k) => {
    const [id, i] = k.split('/'),
      o = D.STRANGERS.find((q) => q.id === id).opts[+i];
    for (const v of [0.01, 0.99]) {
      const s = new Sim({}),
        run = { met: [] },
        was = JSON.stringify([s.p, run]);
      s.p.hp = 40;
      const r = resolve(s, run, o.fx, () => v);
      if (r === undefined) return 'returned nothing';
      if (o.fx !== 'none' && JSON.stringify([s.p, run]) === was.replace('"hp":100', '"hp":40')) return `${o.fx} did nothing`;
      if (s.p.hp < 1 || s.p.hp > s.p.max || sane(s.p)) return `${o.fx} hp ${s.p.hp}/${s.p.max}`;
    }
  },
);
group('doors', Object.keys(DOORS), (d) => {
  const s = new Sim({});
  for (let f = 0; f < 4; f++)
    for (let r = 0; r < ROOMS; r++)
      if (!waves(rng(f * 9 + r), f, r, d).every((w) => w.length && w.every((k) => D.ENEMIES[k.split(':')[0]])))
        return 'an empty or unknown wave';
  claim(s, d);
});
{
  const R = rng(4),
    w = [];
  for (let i = 0; i < 400; i++) {
    const o = offers(R, {
      met: D.STRANGERS.slice(0, i % (D.STRANGERS.length + 1)).map((q) => q.id),
      pooled: i % 2,
      metNow: i % 3 === 0,
    });
    if (new Set(o).size !== 3 || o.some((k) => !DOORS[k])) w.push(o.join());
    if (seat(R, { abbot: 1 }).some((k) => !D.MASTERS[k])) w.push('seat');
  }
  ok('three different doors, every time', !w.length, w[0] || '');
}
const want = [
  'parry',
  'hurt',
  'block',
  'dash',
  'slip',
  'break',
  'eat',
  'bite',
  'kill',
  'spawn',
  'phase',
  'tech',
  'selfcut',
  'reverb',
  'pop',
  'boom',
  'tele',
  'again',
  'taut',
  'lampfire',
  'husk',
  'charge',
  'empty',
  'heal',
  'clear',
  'kneel',
  'ward',
  // forge.js
  ...'hatch pile snap coral loose root answer foregone wordup nowhere found eddy crack blot skin chorus mine spite eldest jar knell slam duet move flood draw drawn length called home curtain gather breath'.split(
    ' ',
  ),
];
ok(
  'every kind of event happened',
  want.filter((k) => k !== 'empty').every((k) => PROOF[k]),
  want.filter((k) => k !== 'empty' && !PROOF[k]).join(),
);

// ---- the parry itself
const duel = (pre) => {
  const s = new Sim({ seed: 2 });
  s.clearField();
  s.state = 'tut';
  s.p.inv = 0;
  s.p.z = 3;
  const e = s.spawn('skit', 0, 1);
  e.spawnT = 0;
  e.cool = 0;
  e.d = { ...D.ENEMIES.skit, strings: [{ range: 9, steps: [{ ...D.ENEMIES.skit.strings[0].steps[0], lunge: 3 }] }] };
  pre && pre(s, e);
  return [s, e];
};
// presses parry `off` steps from the moment the blow lands; `also` can press other things on the way
const land = (off, also, pre) => {
  const [s] = duel(pre);
  let hit = 1e9,
    first = null;
  for (let n = 0; n < 200 && n < hit + 25; n++) {
    const e = s.enemies[0];
    if (hit > 1e8 && e.st === 'glint') hit = n + Math.round(s.glint / DT) + 1;
    const i = { mx: 0, mz: 0, aim: null, guard: false };
    if (n === hit + off) i.guardP = true;
    also && also(i, n - hit, s);
    s.step(i);
    for (const v of s.ev) if (v.k === 'parry' || ((v.k === 'hurt' || v.k === 'block') && !first)) first = v.k;
    s.ev = [];
  }
  return first;
};
const W = [];
for (let o = -16; o <= 8; o++) if (land(o) === 'parry') W.push(Math.round(o * DT * 1000));
ok(
  'parry window',
  W[0] <= -150 && W[W.length - 1] >= 33 && W[W.length - 1] <= 60,
  `${W[0]} to +${W[W.length - 1]} ms around the blow`,
);
ok('parry beats a cut pressed after it', land(-6, (i, n) => n === -5 && (i.atk = true)) === 'parry');
ok('parry beats a cut in the same step', land(-6, (i, n) => n === -6 && (i.atk = true)) === 'parry');
const from = (what, lead) => land(-6, (i, n) => n === -6 - lead && Object.assign(i, what));
ok('parry out of a cut', from({ atk: true }, 4) === 'parry');
ok('parry out of a heavy cut', land(-6, (i, n, s) => n === -10 && ((s.p.recall = 1), (i.atk = true))) === 'parry');
ok('parry out of an art', from({ tech: true }, 4) === 'parry');
{
  // pressed in the middle of a dash or of being hurt, it comes out when that ends rather than vanishing
  for (const st of ['dash', 'hurt']) {
    let miss = 0;
    for (let k = 1; k < (st === 'dash' ? 12 : 15); k++) {
      const [s] = duel((q, e) => (e.cool = 99));
      if (st === 'dash') s.step({ mx: 1, mz: 0, dash: true });
      else s.damage(5, 0, false);
      while (s.stop > 0) s.step({ mx: 0, mz: 0 });
      let g = 0;
      for (let n = 0; n < 40; n++) {
        s.step({ mx: 0, mz: 0, guardP: n === k });
        g += s.ev.filter((v) => v.k === 'guard' || v.k === 'parry').length;
        s.ev = [];
      }
      if (g !== 1) miss++;
    }
    ok(`parry pressed while ${st === 'dash' ? 'dashing' : 'hurt'} is kept`, !miss, miss ? miss + ' lost' : '');
  }
}
ok(
  'holding parry after a parry keeps blocking',
  (() => {
    const [s, e] = duel();
    let n = 0;
    while (e.st !== 'glint') s.step({ mx: 0, mz: 0 });
    while (!s.ev.some((v) => v.k === 'parry') && n++ < 60)
      s.step({ mx: 0, mz: 0, guardP: n === Math.round(s.glint / DT) - 4, guard: n > Math.round(s.glint / DT) - 5 });
    for (let i = 0; i < 30; i++) s.step({ mx: 0, mz: 0, guard: true });
    return s.p.st === 'guard' && s.p.t > s.p.win;
  })(),
);
ok(
  'red still cannot be parried, early or late',
  [-6, -2, 0, 2].every((o) => land(o, null, (s, e) => (e.d.strings[0].steps[0].red = 1)) !== 'parry'),
);
{
  // what a tongue, a crust, coral and a bell do to one blow
  const one = (set, o, red) => {
    const seen = {};
    let hp;
    const r = land(
      o,
      (i, n, s) => {
        if (s.crusty) i.guard = n > -14;
        s.ev.forEach((v) => (seen[v.k] = 1));
        hp = s.p.hp;
      },
      (s, e) => {
        set(s.p, s);
        if (red) e.d.strings[0].steps[0].red = 1;
        const emit = s.emit.bind(s);
        s.emit = (k, d) => ((seen[k] = 1), emit(k, d));
      },
    );
    return { r, seen, hp };
  };
  const both = one((p) => (Fg.take(p, 'eye'), Fg.take(p, 'tongue')), -6, true);
  ok('a red letter: parry red and they fall', both.r === 'parry' && both.seen.redletter && both.seen.break);
  {
    const s = new Sim({ seed: 2 });
    s.startWaves([['skit', 'skit', 'spear']], 0);
    Fg.take(s.p, 'streak');
    Fg.take(s.p, 'answer');
    s.enemies.forEach((e, i) => Object.assign(e, { spawnT: 0, cool: 99, x: [-7, 0, 7][i], z: -4 }));
    s.parried(0);
    s.parried(0);
    for (let i = 0; i < 60; i++) s.step({ mx: 0, mz: 0, atk: i === 20 });
    ok('the last word reaches everyone', s.enemies.every((e) => e.hp < e.max), s.enemies.map((e) => Math.round(e.hp)).join()); // prettier-ignore
  }
  const c = one((p, s) => (Fg.take(p, 'crust'), (s.crusty = 1)), -14);
  ok('a crust: blocking costs next to nothing, and bites', c.r === 'block' && c.seen.crust && c.hp >= 98, c.hp);
  const j = one((p) => (p.jar = 5), 50);
  ok('a bell jar takes the blow', j.r === null && j.seen.jar && j.hp === 100);
  const k = one((p) => (Fg.take(p, 'root'), Fg.take(p, 'crust'), (p.stood = 2)), 50, true);
  ok('coral takes the blow, even a red one', k.r === null && k.seen.coral && k.hp === 100, String(k.r));
}
{
  // being eaten when something else finishes them must not finish them twice
  const s = new Sim({});
  s.startMaster('reed', 0);
  const e = s.enemies[0];
  e.spawnT = 0;
  s.p.x = e.x;
  s.p.z = e.z + 1.5;
  s.brk(e);
  while (s.stop > 0) s.step({ mx: 0, mz: 0 });
  s.step({ mx: 0, mz: 0, atk: true });
  let k = 0;
  for (let i = 0; i < 120; i++) {
    s.step({ mx: 0, mz: 0 });
    if (i === 4) s.hurt(e, 1e6, 0, 0, 'self');
    k += s.ev.filter((v) => v.k === 'kneel').length;
    s.ev = [];
  }
  ok('a master kneels once', k === 1, String(k));
}
// ---- past the first ending
group(
  'foes from the special rooms and under the step',
  Object.keys(FOES).filter((k) => !['guest', 'nobody'].includes(k)),
  (k) => {
    const s = new Sim({ seed: 8 });
    s.startWaves([[k, 'skit']], 2, null, k === 'snatch' ? { k: 'chase', T: 9, t: 0, loot: 0 } : null);
    return play(s, 14, 4);
  },
);
group('what is left of everyone you could have eaten', Object.keys(D.MASTERS), (k) => {
  if (!shade(k).strings.length) return 'nothing left';
  const s = new Sim({ seed: 8 });
  s.bare = true;
  s.startWaves([['%' + k]], 1);
  return play(s, 60, 4) || (s.state === 'fight' && 'never let go');
});
{
  // every special room, won and lost, on every floor, and something always comes of it
  const Q = {};
  for (const door of Object.keys(SPECIAL).filter((k) => k !== 'feast'))
    for (let f = 0; f < 4; f++)
      for (let n = 0; n < 6; n++) {
        const R = rng(n * 31 + f),
          s = new Sim({ seed: n * 7 + f }),
          r = {
            after: 1,
            door,
            floor: f,
            room: 1,
            seats: ['reed', 'cook', 'thread', 'moth', 'first'],
            stake: STAKE.opts[n % 3].fx,
          };
        enter(s, r, R);
        // a few seeds stand about and lose
        let b = bot(s, n < 3 ? SKILL.good : { react: 0.3, slop: 0.3, miss: 0.95, greed: 1, aps: 0.4 }, R);
        for (let i = 0; i < 60 * 150 && s.state === 'fight'; i++) {
          if (s.p.hp < 50) s.p.hp = 90;
          if (i === 60 * 60) b = bot(s, SKILL.good, R); // and then somebody else has a go
          s.step(b());
          for (const v of s.ev) PROOF[v.k] = 1;
          s.ev = [];
        }
        const was = JSON.stringify([s.p, r]),
          got = prize(s, r, door);
        (Q[door] = Q[door] || {})[s.goal.lost ? 'lost' : 'won'] = 1;
        if (s.state !== 'clear') Q[door].bad = `floor ${f} seed ${n} ${s.state}`;
        if (!got || !got[0] || sane(s.p) || (!s.goal.lost && JSON.stringify([s.p, r]) === was && s.p.hp < s.p.max))
          Q[door].bad = 'prize';
      }
  for (const k in Q) {
    const both = ['hold', 'dark'].includes(k) ? Q[k].won : Q[k].won && Q[k].lost;
    ok(`room: ${SPECIAL[k].name.toLowerCase()}`, both && !Q[k].bad, both ? Q[k].bad || '' : JSON.stringify(Q[k]));
  }
  ok(
    'a room with a goal makes itself known',
    ['goal', 'ouch', 'touch', 'gotaway', 'drop'].every((k) => PROOF[k]),
    ['goal', 'ouch', 'touch', 'gotaway', 'drop'].filter((k) => !PROOF[k]).join(),
  );
}
{
  // everybody you can meet, every time you can meet them, every way you can have treated them
  const w = [];
  let n = 0;
  const answer = (o, name) => {
    n++;
    if (!o.t || !o.d || (!o.then && o.fx !== 'bet' && !o.fx.startsWith('stake'))) w.push(name + ' has no words');
    if (o.clue && !CLUES.includes(o.clue)) w.push(name + ' unknown clue');
    for (const v of [0.01, 0.99]) {
      const s = new Sim({}),
        r = { met: [] },
        was = JSON.stringify([s.p, r]);
      s.p.hp = 60;
      if (resolve(s, r, o.fx, () => v) === undefined) w.push(name + ' returned nothing');
      if (o.fx !== 'none' && !o.fx.startsWith('stake') && JSON.stringify([s.p, r]) === was.replace('"hp":100', '"hp":60'))
        w.push(name + ' did nothing');
      if (s.p.hp < 1 || s.p.hp > s.p.max || sane(s.p)) w.push(`${name} hp ${s.p.hp}/${s.p.max}`);
    }
  };
  for (const q of ALL()) {
    if (q.opts.length < 2) w.push(q.id);
    q.opts.forEach((o, i) => NEWFIVE.includes(q) && answer(o, q.id + '/' + i));
    // walk every path of three meetings
    const walk = (mem, d) => {
      const m = meeting(q, mem);
      if (!m.text || !m.opts || (d && m.n !== d + 1)) w.push(`${q.id} meeting ${d + 1}`);
      m.opts.forEach((o, i) => {
        if (d) answer(o, `${q.id} ${d + 1}/${i}`);
        if (d < 3) walk(remember({ ...mem }, q, o.fx), d + 1);
      });
      return m;
    };
    walk({}, 0);
    if (!LATER[q.id]) w.push(q.id + ' never comes back');
  }
  FEAST.opts.forEach((o, i) => answer(o, 'feast/' + i));
  const a = meeting(D.STRANGERS[0], { student: { n: 1, fx: ['teach'] } }),
    b = meeting(D.STRANGERS[0], { student: { n: 1, fx: ['eatstudent'] } });
  ok(`people who come back (${n} answers)`, !w.length && a.text[0] !== b.text[0], [...new Set(w)].slice(0, 4).join(', '));
}
{
  // promises made on the way up are kept, and kept again if you have to come back
  const w = [];
  for (const [o, f] of [
    [{ help: ['chick'] }, (s, e, C) => C.has('helper')],
    [{ help: ['hand'] }, (s, e, C) => C.has('helper')],
    [{ loaf: 1 }, (s, e) => e.max < new Sim({}).startMaster('abbot', 1).max],
    [{ tip: 1 }, (s, e) => e.told === 2],
  ]) {
    const r = { after: 1, floor: 1, room: 3, seats: ['reed', 'abbot', 'thread', 'moth', 'first'], ...o };
    for (let go = 0; go < 2; go++) {
      const s = new Sim({ seed: 5 }),
        e = enterMaster(s, r, null),
        C = new Set();
      e.told = e.tell;
      e.spawnT = 0;
      s.hurt(e, e.hp * 0.6, 0, 0, 'shot');
      for (let i = 0; i < 400; i++) {
        s.p.hp = 100;
        s.step({ mx: 0, mz: 0 });
        s.ev.forEach((v) => v.k === 'cue' && C.add(v.c));
        s.ev = [];
      }
      if (!f(s, e, C)) w.push(JSON.stringify(o) + (go ? ' second time' : ''));
    }
  }
  ok('favours are remembered at the next master', !w.length, w.join(', '));
}
{
  // each tide does the thing it says, and only from its own height upwards
  const at = (n, f, room, door = 'hunt', master) => {
      const s = new Sim({ seed: 3 }),
        r = newTide(
          rng(5),
          { after: 1, floor: f, room, door, deeds: {}, seats: ['reed', 'cook', 'thread', 'moth', 'first'], hunt: { f: 0, n: 2 } },
          n,
          { parry: 90 },
        );
      if (master) enterMaster(s, r, null);
      else enter(s, r, rng(8));
      return [s, r];
    },
    gold = (s) => s.enemies.flatMap((e) => e.d.strings.flatMap((q) => q.steps)).some((q) => !q.red && !q.feint && !q.need),
    red = (n) => [0, 1, 2, 3].map((f) => { const r = at(n, f, 0)[1]; return !gold(at(n, f, r.red[f])[0]); }), // prettier-ignore
    T = {
      heard: (n) => at(n, 1, 3, 'hunt', 1)[0].enemies[0].d.strings.some((q) => q.c === 'parry'),
      crown: (n) =>
        at(n, 1, 0)[0]
          .waves.concat([[]])
          .flat()
          .some((k) => k.includes('^')) || at(n, 1, 0)[0].enemies.some((e) => e.elite),
      shut: (n) => { const r = at(n, 1, 1)[1]; offers(rng(3), r); return r.shut.length === 2; }, // prettier-ignore
      post: (n) => at(n, 2, 1)[0].waves.flat().includes('post'),
      red: (n) => red(n).every(Boolean),
      flood: (n) => [0, 1, 2, 3].filter((f) => at(n, f, 0)[0].T.flood).length === 1,
      feint: (n) => at(n, 1, 0)[0].T.feint,
      rise: (n) => at(n, 1, 0)[0].T.rise,
      both: (n) => at(n, 1, 3, 'hunt', 1)[0].T.other === 'abbot',
      last: (n) => at(n, 4, 3, 'hunt', 1)[0].enemies[0].elite === 'echoing',
    },
    w = [];
  TIDES.forEach((t, i) => {
    if (!t.desc || !TIDESAY[t.id]) w.push(t.id + ' has no words');
    if (T[t.id] && !T[t.id](i + 1)) w.push(t.id + ' does nothing');
    if (T[t.id] && T[t.id](i)) w.push(t.id + ' starts early');
  });
  ok(`${MAXTIDE} tides, each from its own height up`, !w.length && Object.keys(HEARDYOU).length === 4, w.join(', '));
  // nothing gets up twice, and nothing that was eaten gets up at all
  const s = new Sim({ seed: 2 });
  s.T = { rise: true };
  s.startWaves([['skit', 'skit']], 0);
  let ups = 0;
  for (let i = 0; i < 60 * 60 && s.state === 'fight'; i++) {
    s.p.hp = 100;
    s.enemies.forEach((e, j) => e.st !== 'dead' && e.spawnT <= 0 && ((e.ate = j === 0 && !e.got), s.hurt(e, 999, 0, 0, 'shot')));
    s.step({ mx: 0, mz: 0 });
    ups += s.ev.filter((v) => v.k === 'gotup').length;
    s.ev = [];
  }
  ok('nothing stays down, once, unless you eat it', s.state === 'clear' && ups === 1, String(ups));
}
process.exit(bad ? 1 : 0);
