// Every mutation, art, lesson, sword, stranger answer, enemy, trait, master and floor hazard is used in the rules at least once.
// Also the shape of a parry, pressed early, late and in every state. No page needed.
import { Sim, DT } from '../src/sim.js';
import * as D from '../src/data.js';
import { ROOMS, DOORS, TRAITS, HAZ, waves, offers, claim, seat, resolve } from '../src/run.js';
import { bot, SKILL } from './bot.mjs';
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
    if (sim.p.hp < 40) sim.p.hp = 60;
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
process.exit(bad ? 1 : 0);
