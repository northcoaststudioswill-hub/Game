// The longer climb, played by bots in node: node test/wide.mjs [climbs]. How long a floor is and when, every place, every set piece, every
// small one and rival, what the five swords do, every new growth, errands and what they owe, old hunts, and all of it written down and
// played again. node test/wide.mjs 24 table prints minutes, deaths and swords instead (half a minute a line).
import { Sim, DT } from '../src/sim.js';
import { BLADES, ENEMIES, MUTATIONS, DEEP, STRANGERS } from '../src/data.js';
import * as Fg from '../src/forge.js';
import { rooms, enterRoom, offers, waves, seat, hunt, isPiece, isErrand, DOORS } from '../src/run.js';
import { plan, lengthen, whole, pieceAt, mendWide, groundFor, WTHROUGH } from '../src/widerun.js';
import { PLACES, STAGES, put } from '../src/wideground.js';
import { PIECES, piecesOf, prizeOf } from '../src/wideset.js';
import { ERRANDS, errand, dues, collector } from '../src/wideerrands.js';
import { RIVALS, lines, remember, choose, shape, mendRivals } from '../src/widerivals.js';
import { WBLADES, WFOLK, WMUTS, WDEEPS, WFUSIONS } from '../src/widedata.js';
import { FOES } from '../src/below.js';
import { off } from '../src/roadsim.js';
import { Tape, pack, unpack, check } from '../src/replay.js';
import { STEPS, blank, next, has } from '../src/unfold.js';
import { mendRun } from '../src/save.js';
import { bot, SKILL, run, CNT, table } from './bot.mjs';
let bad = 0;
const N = +process.argv[2] || 6,
  ok = (n, v, more = '') => {
    if (!v) bad++;
    console.log(v ? 'pass' : 'FAIL', n, more === '' ? '' : typeof more === 'string' ? more : JSON.stringify(more));
  },
  rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296),
  still = { mx: 0, mz: 0, aim: null };
if (process.argv[3] === 'table') {
  const many = (sk, df, o) => Array.from({ length: N }, (_, i) => run(sk, df, i + 1, { wide: true, ...o }));
  for (const [sk, df] of [['new', 'tide'], ['new', 'swim'], ['ok', 'swim'], ['good', 'swim'], ['ok', 'abyss'], ['good', 'abyss']]) table(many(sk, df), `${sk} @ ${df}`); // prettier-ignore
  for (const b of Object.keys(BLADES)) {
    const rs = many('ok', 'swim', { blade: b });
    console.log(b.padEnd(10), 'fight', (rs.reduce((a, r) => a + r.log.reduce((x, l) => x + l.t, 0), 0) / N / 60).toFixed(2), 'min, deaths', (rs.reduce((a, r) => a + r.tries, 0) / N).toFixed(2)); // prettier-ignore
  }
  process.exit(0);
}
// one fight, by a bot, until it is over. each(sim, events) sees every step
function fight(sim, sk, seed, each, lim = 100) {
  const b = bot(sim, SKILL[sk], rng(seed * 7919 + 13));
  let n = 0;
  while (sim.state === 'fight' && n++ < 60 * lim) {
    sim.step(b());
    const E = sim.ev;
    sim.ev = [];
    for (const v of E) {
      if (v.k === 'glint') v.e.gAt = sim.gt;
      if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) CNT.LATE = (CNT.LATE || 0) + 1;
    }
    each && each(sim, E);
  }
  return sim.state;
}
const fresh = (o = {}) => {
  const s = new Sim({ seed: o.seed || 3, diff: 'swim' });
  Object.assign(s.p, { max: 200, hp: 200 }, o.p);
  (o.mut || []).forEach((m) => Fg.take(s.p, m));
  Fg.arm(s.p, { [s.p.blade]: { lv: o.know || 0, form: o.form || 0 } });
  return s;
};
const newRun = (R, open = whole, seen) => {
  const r = { v: 2, seats: seat(R), floor: 0, room: 0, door: 'hunt', met: [], eaten: [], spared: [], came: {}, terms: {}, deeds: {}, hunt: hunt(R), pooled: 0, blade: 'drowned', diff: 'swim' }; // prettier-ignore
  plan(r, R, open, seen);
  r.wide.mem = {};
  r.wide.own = ['drowned', 'needle', 'oar'];
  return r;
};

// ---------------------------------------------------------------- how long it is, and when
{
  const R = rng(5),
    old = { floor: 2, room: 1 },
    none = newRun(R, () => false),
    some = newRun(R, (k) => k === 'wpiece'),
    all = newRun(R);
  ok('a hunt from before is as long as it was', [0, 1, 2, 3, 4].map((f) => rooms(old, f)).join() === '3,3,3,3,0');
  ok('and so is a first hunt', [0, 1, 2, 3, 4].map((f) => rooms(none, f)).join() === '3,3,3,3,0' && !pieceAt(none, 0, 2));
  ok('then four, with something in the middle', rooms(some, 1) === 4 && pieceAt(some, 1, 2) === some.wide.pc[1]);
  ok('then five, and one at the top', [0, 1, 2, 3, 4].map((f) => rooms(all, f)).join() === '5,5,5,5,1' && !!pieceAt(all, 4, 0));
  lengthen(some, whole);
  ok('it can grow while you are on it, and never shrinks', rooms(some) === 5 && (lengthen(some, () => false), rooms(some) === 5));
  ok('floors above are somebody else’s to count', rooms({ ...all, above: 4 }, 6) === 4 && rooms(all, 6) === 3);
  ok('two set pieces a floor at least, and hunts take turns', [0, 1, 2, 3, 4].every((f) => piecesOf(f).length >= 2 && newRun(R, whole, { [piecesOf(f)[0]]: 1 }).wide.pc[f] === piecesOf(f)[1])); // prettier-ignore
  ok('every way on has its words, and a sound through a shut door', Object.keys(DOORS).filter((k) => /^[pe]_/.test(k)).every((k) => DOORS[k].name && DOORS[k].gives && DOORS[k].desc && WTHROUGH[k])); // prettier-ignore
  // what a new player meets, hunt by hunt
  const p = blank(),
    by = [],
    W = STEPS.filter((s) => s.since === 3 && s.id[0] === 'w').map((s) => s.id);
  for (let h = 0; h < 18; h++) {
    let n = 0;
    for (let f = 0; f < 4; f++)
      for (let r = 0; r < 4; r++) {
        const c = { floor: f, room: r, muts: f * 3 + r, arts: 1 + f, hp: 0.6, ripe: f > 0, ended: h > 3 };
        p.rooms++;
        for (const at of ['room', 'grow', 'door']) if (W.includes(next(p, at, c))) n++;
      }
    p.homes++;
    if (W.includes(next(p, 'home', { ended: h > 3 }))) n++;
    by.push(n);
  }
  ok(
    'none of it in the first two hunts, never more than two in one (three after an ending), and all of it in the end',
    !by[0] && !by[1] && by.every((n, h) => n < (h > 4 ? 4 : 3)) && W.every((k) => has(p, k)),
    by.join(' '),
  );
}
// ---------------------------------------------------------------- gone quiet in the grass, and then upstairs
{
  const S = new Sim({ seed: 5 });
  Object.assign(S, { whid: { x: 3, z: 3, vx: 0, vz: 0, r: 0.5 }, whidT: 1 });
  S.startMaster('toad', 0, null);
  ok('nobody is still hidden when the next fight begins', !S.whid && !S.whidT);
}
// ---------------------------------------------------------------- the rooms
{
  const R = rng(9),
    bad1 = [];
  for (const g of [...Object.keys(PLACES)]) {
    let inPost = 0,
      out = 0,
      win = 0;
    for (let i = 0; i < 3; i++) {
      const s = fresh({ seed: i + 40, mut: ['long', 'brittle'] });
      put(s, g);
      const f = PLACES[g].f;
      s.startWaves(
        waves(
          R,
          f,
          1,
          'hunt',
          Object.keys(WFOLK).filter((k) => k !== 'pea'),
        ),
        f,
        null,
      );
      const st = fight(s, 'good', i + 1, (S) => {
        for (const o of [S.p, ...S.enemies]) {
          if (o.st === 'dead' || o.y > 0.6 || o.off || ['dash', 'leap', 'reed'].includes(o.st) || o.kup) continue;
          for (const q of S.wst) if (q.k === 'post' && Math.hypot(o.x - q.x, o.z - q.z) < q.r + o.r * 0.8 - 0.25) inPost++;
          if (o === S.p) S.deep = off(S.A, o.x, o.z) > 0.6 ? (S.deep || 0) + 1 : 0;
          if (S.deep > 45) out++;
        }
      });
      if (st === 'clear') win++;
    }
    if (inPost > 6 || out || !win) bad1.push([g, inPost, out, win]);
  }
  ok(`${Object.keys(PLACES).length} places, at least four a floor, and nobody is left inside a post or off the edge`, !bad1.length && [0, 1, 2, 3].every((f) => Object.values(PLACES).filter((q) => q.f === f).length >= 4), bad1); // prettier-ignore
  const r = newRun(R);
  r.room = 3;
  const g1 = groundFor(r, R);
  ok(
    'the same room is the same place if you have to come back to it',
    [1, 2, 3].every(() => groundFor(r, R) === g1),
  );
}
{
  // things to use
  const s = fresh(),
    say = {};
  put(s, 'w_stakes');
  s.startWaves([['cask']], 0, null);
  const e = s.enemies[0];
  Object.assign(e, { x: -7.5, z: -1.9, spawnT: 0, cool: 0, a: Math.PI / 2 });
  Object.assign(s.p, { x: -1.2, z: -1.9, hp: 200 });
  for (let i = 0; i < 200 && !say.wbonk; i++) (s.step(still), s.ev.forEach((v) => (say[v.k] = 1)), (s.ev = []));
  ok('somebody who charges into a post is sorry', say.wbonk && (e.st === 'stag' || e.st === 'broken'), e.st);
  const j = fresh();
  put(j, 'w_scullery');
  j.startWaves([['skit', 'skit']], 1, null);
  const q = j.wst.find((o) => o.k === 'jar');
  j.enemies.forEach((o, i) => Object.assign(o, { x: q.x + i, z: q.z + 1, spawnT: 0, cool: 9 }));
  Object.assign(j.p, { x: q.x - 1.8, z: q.z, a: Math.PI / 2 });
  const hp = j.enemies.map((o) => o.hp);
  for (let i = 0; i < 60; i++) j.step({ ...still, atk: i === 0, aim: Math.PI / 2 });
  ok('a hot pot is for other people', q.gone && j.enemies.every((o, i) => o.hp < hp[i] || o.st === 'dead') && j.p.hp === 200);
  const h = fresh();
  put(h, 'w_grass');
  h.startWaves([['skit']], 0, null);
  const w = h.wst[0];
  Object.assign(h.p, { x: w.x, z: w.z });
  for (let i = 0; i < 40; i++) h.step(still);
  const m = h.mark();
  ok('in the long grass they lose you', m !== h.p && Math.hypot(m.x - h.p.x, m.z - h.p.z) > 1.5);
}
// ---------------------------------------------------------------- set pieces
{
  const lost = [],
    never = [],
    seen = {};
  for (const id of Object.keys(PIECES)) {
    // somebody who has not understood and is only standing there
    const R = rng(3),
      r = newRun(R);
    r.floor = PIECES[id].f;
    r.door = 'p_' + id;
    r.eaten = ['reed', 'cook'];
    r.spared = ['puppet'];
    const s = fresh();
    enterRoom(s, r, R);
    let n = 0;
    while (s.state === 'fight' && n++ < 60 * 130) {
      s.p.hp = 200;
      if (['mirror', 'pairs', 'seats'].includes(id) && n > 60 * 20) s.enemies.slice().forEach((e) => s.hurt(e, 1e5, 0, 0, 'cut')); // an ordinary fight, with something added
      s.step({ ...still, atk: n % 40 === 0 });
      s.ev = [];
    }
    if (s.state !== 'clear') never.push(id + ' ' + s.state);
    for (let i = 0; i < 6; i++) {
      const q = fresh({ seed: i + 7, mut: ['long', 'eye', 'brittle'], p: { max: 260, hp: 260 } });
      enterRoom(q, r, R);
      const st = fight(q, i % 2 ? 'good' : 'ok', i + 1, null, 130),
        k = q.goal.lost ? 'lost' : q.goal.clean ? 'clean' : 'won';
      seen[id] = { ...(seen[id] || {}), [st === 'clear' ? k : st]: 1 };
      const z = JSON.stringify([q.p.max, q.p.meterMax, q.p.hp, q.p.perk, r.help]);
      if (st === 'clear' && !q.goal.lost) {
        const got = prizeOf(q, { ...r, help: [] }, id);
        if (!got || !got[0] || !got[1] || (!got[2] && z === JSON.stringify([q.p.max, q.p.meterMax, q.p.hp, q.p.perk, r.help]) && !['ferry', 'chains', 'flight', 'seats'].includes(id))) lost.push(id); // prettier-ignore
      }
    }
  }
  ok('every set piece ends by itself, understood or not', !never.length, never);
  ok('and can be won, and is worth something', Object.values(seen).every((q) => q.won || q.clean) && !lost.length, [seen, lost]);
}
// ---------------------------------------------------------------- the five swords
{
  const cut = (blade, o = {}) => {
    const s = fresh({ p: { blade }, ...o });
    s.startWaves([['shell']], 0, null);
    const e = s.enemies[0];
    Object.assign(e, { x: 0, z: 1 - (o.d || 2.2), spawnT: 0, cool: 99, hp: 9999, max: 9999, postMax: 1e9 });
    Object.assign(s.p, { x: 0, z: 1, a: Math.PI });
    return [s, e];
  };
  const old = { drowned: 0.06, needle: 0.07, penance: 0.17, pair: 0.04, wick: 0.06, stub: 0.05 };
  ok(
    'the six old ones answer a press exactly as fast as they did',
    Object.keys(old).every((k) => BLADES[k].combo[0].pre === old[k]),
  );
  ok('each new one moves the moment you press', Object.keys(WBLADES).every((b) => {
    const [s] = cut(b);
    s.step({ ...still, atk: true, aim: Math.PI });
    return s.p.st === 'atk' && s.p.t < 0.02;
  })); // prettier-ignore
  const [a, e1] = cut('clapper', { d: 1.6 }),
    [b, e2] = cut('clapper', { d: 4.0 });
  for (const s of [a, b]) for (let i = 0; i < 30; i++) s.step({ ...still, atk: !i, aim: Math.PI });
  ok('the Clapper hurts more from further off', 9999 - e2.hp > (9999 - e1.hp) * 1.7, [9999 - e1.hp, 9999 - e2.hp]);
  const [c, e3] = cut('after');
  let first = 0,
    at = 0;
  for (let i = 0; i < 70; i++) {
    c.step({ ...still, atk: !i, aim: Math.PI });
    if (!first && c.ev.some((v) => v.k === 'swing')) first = i + 1;
    if (!at && e3.hp < 9999) at = i;
    c.ev = [];
  }
  ok('Afterwards lands afterwards', first === 1 && at > 34 && at < 56, at);
  const [h, e4] = cut('question', { d: 4.4 }),
    z0 = e4.z;
  for (let i = 0; i < 40; i++) h.step({ ...still, atk: i === 0 || i === 22, aim: Math.PI });
  ok('the Question brings them to you and turns them round', e4.z > z0 + 0.8 && e4.wback > 0, [z0, e4.z]);
  const [o] = cut('oar'),
    sk = [o.spawn('skit', 0.1, -2), o.spawn('skit', 0.1, -5.2)];
  let bump = 0;
  o.enemies[0].x = 8;
  sk[1].d = { ...sk[1].d, speed: 0 };
  sk.forEach((q) => Object.assign(q, { spawnT: 0, cool: 99, hp: 900 }));
  for (let i = 0; i < 60; i++)
    (o.step({ ...still, atk: i % 20 === 0, aim: Math.PI }), (bump += o.ev.filter((v) => v.k === 'wbump').length), (o.ev = []));
  ok('the Oar sends somebody into somebody', bump > 0);
  const reply = (red, flurry) => {
    const [s, e] = cut('reply', { d: 2.4 });
    e.d = { ...e.d, strings: [{ range: 9, steps: [{ pre: 0.4, shape: { t: 'arc', r: 3.4, a: 2.4 }, red, dmg: 10, rec: 1 }] }] };
    e.cool = 0;
    let got = 0;
    for (let i = 0; i < 140; i++) {
      const due = e.st === 'glint' && e.t > s.glint - 0.05 && e.t < s.glint - 0.03;
      s.step({ ...still, atk: flurry ? i % 9 === 0 : due, aim: Math.PI });
      got += s.ev.filter((v) => v.k === 'wreply').length;
      s.ev = [];
    }
    return got;
  };
  ok(
    'the Reply answers a gold blow you cut into, not a red one, and not by accident',
    reply(0) === 1 && !reply(1) && !reply(0, 1),
  );
}
// ---------------------------------------------------------------- the small ones
{
  const see = {};
  for (const k of Object.keys(WFOLK)) {
    const s = fresh({ mut: ['stomach'], p: { max: 900, hp: 900 } });
    s.startWaves([[k, 'skit']], 1, null);
    // slowly: a cut now and then, from somebody who will not go down
    for (let n = 0; n < 1500 && s.state === 'fight'; n++) {
      s.p.hp = 900;
      s.p.meter = 2;
      const e = s.enemies.find((q) => q.k === k && s.alive(q));
      if (e && n > (k === 'pod' ? 60 : 900)) s.hurt(e, 1e5, 0, 0, 'tech');
      s.step({ ...still, atk: n % 50 === 0, tech: n % 200 === 100 });
      s.ev.forEach((v) => (see[v.k] = 1));
      s.ev = [];
    }
    s.p.hp = 900;
  }
  const s = fresh();
  s.startWaves([['doze']], 0, null);
  let t = 0;
  while (s.state === 'fight' && t++ < 600) s.step(still);
  ok(
    'a sleeper nobody wakes is let sleep, and that is a room cleared',
    s.state === 'clear' && s.ev.some((v) => v.k === 'wyawn'),
    t,
  );
  const d = fresh();
  d.startWaves([['doze']], 0, null);
  Object.assign(d.enemies[0], { x: 0, z: 0, spawnT: 0 });
  Object.assign(d.p, { x: 0, z: 2.2 });
  d.step({ ...still, dash: true, mx: 1 });
  for (let i = 0; i < 20; i++) d.step(still);
  ok('dash past it and it wakes', !d.enemies[0].asleep);
  const u = fresh();
  u.startWaves([['snuff']], 0, null);
  u.p.meter = 2;
  Object.assign(u.enemies[0], { x: 0, z: 1, spawnT: 0, cool: 0 });
  Object.assign(u.p, { x: 0, z: 3 });
  for (let i = 0; i < 160 && u.p.meter > 1.5; i++) u.step(still);
  const took = u.enemies[0].loot;
  u.p.inv = 9;
  u.hurt(u.enemies[0], 9999, 0, 0, 'cut');
  ok('a Snuffer has your charge until you have it', took >= 0.9 && u.p.meter > 2, [took, u.p.meter]);
  ok('each of them does what it is for', ['wsplit', 'wpot', 'wbeat', 'wpinch', 'wpane'].every((k) => see[k]), Object.keys(see).filter((k) => k[0] === 'w')); // prettier-ignore
  ok('ten of them, each with a name, a price and somewhere to be', Object.keys(WFOLK).length >= 11 && Object.keys(WFOLK).every((k) => ENEMIES[k].name)); // prettier-ignore
}
// ---------------------------------------------------------------- people who come back
{
  const w = [];
  for (const k of Object.keys(RIVALS)) {
    if (!FOES[k]) w.push(k);
    for (let n = 0; n < 9; n++)
      for (const sword of Object.keys(BLADES)) {
        const m = { n, kind: 2, died: 1, all: 4, sword },
          L = lines({ deaths: 2 }, k, m, 0);
        if (
          !L.intro.length ||
          !L.left.length ||
          [...L.intro, ...L.left].some((t) => typeof t !== 'string' || !t || /undefined|—/.test(t))
        )
          w.push([k, n, sword]);
        if (n < RIVALS[k].meet.length - 1 && !(L.ask && L.ask.opts.length > 1)) w.push([k, n, 'asks nothing']);
        (L.ask ? L.ask.opts : []).forEach((o) => {
          const s = fresh({ p: { hp: 90 } }),
            r = {},
            was = JSON.stringify([s.p, r]),
            [more] = choose(s, r, o.fx, () => 0.2);
          if (JSON.stringify([s.p, r]) === was && !more) w.push([k, n, o.fx, 'does nothing']);
          if (!o.then && !more) w.push([k, n, o.t, 'no words']);
        });
      }
    if (!RIVALS[k].meet[4].end) w.push(k + ' has no end');
  }
  ok(
    'three of them, five meetings and more, and every answer does something',
    Object.keys(RIVALS).length >= 3 && !w.length,
    w.slice(0, 5),
  );
  const S = Object.keys(BLADES).map((sword) => shape('nettle', { n: 1, sword }).strings.length);
  ok(
    'Nettle has learned whichever sword it was',
    S.every((n) => n > shape('nettle', {}).strings.length),
  );
  const st = [];
  for (const k of Object.keys(RIVALS))
    for (const n of [0, 2, 4]) {
      const s = fresh({ mut: ['long', 'eye'], p: { max: 300, hp: 300 } });
      s.wriv = { [k]: { n, sword: 'penance' } };
      s.startWaves([['@' + k]], 1, null);
      if (fight(s, 'good', n + 2) !== 'clear') st.push([k, n, s.state]);
    }
  ok('and each can be beaten, and leaves', !st.length, st);
  ok('a memory from anywhere is made safe', !mendRivals({ nettle: { n: 'x', sword: 'moon' }, who: 1 }).who && mendRivals({ nettle: { n: -4 } }).nettle.n === 0 && remember({ n: 1 }, { beaten: 1, kind: 1 }).n === 2); // prettier-ignore
}
// ---------------------------------------------------------------- errands, and what is owed for them
{
  const w = [];
  for (const id of Object.keys(ERRANDS))
    for (let i = 0; i < 4; i++) {
      const R = rng(i + 2),
        r = newRun(R),
        s = fresh({ mut: ['eye', 'long', 'slick'], p: { hp: 80 } });
      r.p = s.p;
      const q = errand(s, r, id, R);
      if (!q.name || !q.text.length || q.opts.length < 2) w.push(id);
      const o = q.opts[i % q.opts.length],
        was = JSON.stringify([s.p, r.wide.err, r.seats]);
      o.go();
      if (!o.then || !o.d) w.push([id, i, 'words']);
      if (JSON.stringify([s.p, r.wide.err, r.seats]) === was) w.push([id, i, 'nothing']);
    }
  ok('five errands, and every answer means something', Object.keys(ERRANDS).length === 5 && !w.length, w);
  const R = rng(4),
    r = newRun(R),
    s = fresh({ mut: ['eye', 'long', 'slick'] });
  r.p = s.p;
  errand(s, r, 'pawn', R).opts[0].go();
  errand(s, r, 'seed', R).opts[0].go();
  errand(s, r, 'loan', R).opts[0].go();
  const n0 = Object.keys(s.p.mut).length;
  r.deeds = { slip: 9 };
  r.floor = 1;
  const f = dues(s, r, 'floor', R),
    n1 = Object.keys(s.p.mut).length,
    c = collector(r),
    d = dues(s, r, 'door', R);
  ok('what was handed in comes back with company, what was carried opens, and somebody comes to collect', f.length && n1 === n0 + 2 && d.length && Object.keys(s.p.mut).length > n1 && c && c[0].includes(':'), [n0, n1, c, d]); // prettier-ignore
  ok('and none of it twice', !dues(s, r, 'floor', R).length && !dues(s, r, 'door', R).length);
}
// ---------------------------------------------------------------- things that grow
{
  const does = {},
    L = [...WMUTS, ...WDEEPS].map((m) => [m.id]).concat(WFUSIONS.map((f) => f.of));
  for (const ids of L)
    for (let i = 0; i < 3; i++) {
      const s = fresh({ seed: 60 + i, mut: ids, p: { max: 500, hp: 500, meter: 3, tech: 'cut' } });
      s.startWaves(
        [
          ['skit', 'skit', 'spear'],
          ['shell', 'jelly', 'skit'],
          ['spear', 'eel', 'huff'],
        ],
        1,
        null,
      );
      const b = bot(s, SKILL.ok, rng(i + 5));
      let n = 0;
      while (s.state === 'fight' && n++ < 60 * 70) {
        const q = b();
        if (n % 170 === 0) ((q.dash = 1), (q.mx = Math.sin(n)), (q.mz = Math.cos(n)));
        if (n % 400 < 80 && ids.some((k) => ['plot', 'root'].includes(k))) ((q.mx = q.mz = 0), (q.dash = 0));
        if (ids.includes('stray') && s.enemies.some((e) => e.st === 'broken')) q.atk = false;
        if (ids.includes('waltz') && q.guardP)
          ((q.guardP = q.guard = false), (q.dash = true), (q.mx = Math.cos(n)), (q.mz = Math.sin(n)));
        if (s.p.hp > 200 && ids.includes('bag') && n % 300 === 0) s.p.hp = 160;
        s.step(q);
        s.ev.forEach((v) => (does[v.k + (v.what || '')] = 1));
        s.ev = [];
        if (!Number.isFinite(s.p.hp + s.p.x + s.p.meter)) does.NaN = ids;
      }
    }
  {
    // two that a bot is too busy for
    const s = fresh({ mut: ['stray'] });
    s.startWaves([['skit', 'shell']], 0, null);
    s.enemies.forEach((e, i) => Object.assign(e, { x: i * 3 - 1, z: -2, spawnT: 0, cool: 99 }));
    s.brk(s.enemies[0]);
    const c = fresh({ mut: ['ending'] });
    c.startWaves([['shell']], 0, null);
    Object.assign(c.enemies[0], { x: 0, z: -1.2, spawnT: 0, cool: 99, hp: 9999, max: 9999, postMax: 1e9 });
    Object.assign(c.p, { x: 0, z: 1 });
    for (let i = 0; i < 400; i++) {
      s.step(still);
      c.step({ ...still, atk: i % 8 === 0, aim: Math.PI });
      for (const q of [s, c]) (q.ev.forEach((v) => (does[v.k] = 1)), (q.ev = []));
    }
  }
  const want = ['wborrow', 'minewown', 'wplot', 'minewplot', 'wswap', 'wpool', 'wspring', 'wpacked', 'wmeal', 'wround', 'wpalcut', 'wwaltz', 'wsaid', 'minewloud', 'wending', 'wraw', 'wwhole', 'wbump', 'wvolley']; // prettier-ignore
  ok('thirteen growths and thirteen more, and each is seen to do something', WMUTS.length + WDEEPS.length >= 12 && want.every((k) => does[k]) && !does.NaN, want.filter((k) => !does[k])); // prettier-ignore
  const s = fresh({ p: { meter: 1 } });
  s.startWaves([['skit']], 0, null);
  s.p.mut.change = 1;
  s.p.meter = 0.6;
  s.step({ ...still, tech: true });
  ok('Small Change: an art for half a charge', Math.abs(s.p.meter - 0.1) < 0.05 && s.p.arts === 1, s.p.meter);
}
// ---------------------------------------------------------------- an old hunt, half way up a floor
{
  const o = mendRun({ v: 2, seats: ['reed', 'cook', 'puppet', 'lamp', 'first'], floor: 1, room: 2, door: 'hunt', eaten: ['reed'], spared: [], met: [], diff: 'swim', blade: 'needle', p: { hp: 60, max: 100, meter: 1, meterMax: 3, tech: 'cut', techs: ['cut'], mut: { eye: 1 }, lesson: {}, blade: 'needle', whet: 0 } }); // prettier-ignore
  ok('it loads where it was, as long as it was', o && o.floor === 1 && o.room === 2 && rooms(o) === 3 && !o.wide);
  const s = fresh({ p: { max: 400, hp: 400 } });
  enterRoom(s, o, rng(3));
  ok('and goes on', fight(s, 'good', 2) === 'clear' && !s.A.id);
  const R = rng(8),
    n = newRun(R);
  Object.assign(n, { floor: 2, room: 3 });
  const m = mendRun(JSON.parse(JSON.stringify(n)));
  ok(
    'a long one goes through a file and back',
    rooms(m) === 5 && m.room === 3 && JSON.stringify(m.wide.pc) === JSON.stringify(n.wide.pc),
  );
  const junk = [{ wide: 7 }, { wide: { n: 99, pc: ['moon'], riv: [{ id: 'x' }], at: { g: 'nowhere' }, on: 4 } }, { wide: { n: -1, mid: 40 } }].map((q) => mendRun({ ...JSON.parse(JSON.stringify(n)), ...q })); // prettier-ignore
  ok(
    'and nonsense is made sense of',
    junk.every((q) => rooms(q) >= 3 && rooms(q) <= 5 && (!q.wide || q.wide.pc.every((k) => PIECES[k]))),
  );
  void mendWide;
  void STRANGERS;
}
// ---------------------------------------------------------------- written down, and played again
{
  const off1 = [],
    long = [],
    R = rng(77),
    B = Object.keys(BLADES),
    jobs = [];
  for (const id of Object.keys(PIECES)) jobs.push(['p_' + id, PIECES[id].f]);
  for (const g of Object.keys(PLACES)) jobs.push([g, PLACES[g].f]);
  for (const k of Object.keys(RIVALS)) jobs.push(['@' + k, 1]);
  for (const k of Object.keys(WFOLK)) jobs.push([k, 2]);
  const G0 = [...WMUTS, ...WDEEPS].map((m) => m.id);
  jobs.forEach(([k, f], i) => {
    const r = newRun(R),
      blade = i % 3 ? Object.keys(WBLADES)[i % 5] : B[i % B.length],
      s = fresh({
        seed: 900 + i,
        know: 3,
        form: i % 2,
        mut: [G0[i % G0.length], G0[(i * 5 + 3) % G0.length], 'long'],
        p: { max: 220, hp: 220, blade },
      });
    Object.assign(r, { floor: f, room: 1, eaten: ['reed'], spared: ['cook'] });
    s.tape = new Tape();
    s.wriv = { nettle: { n: 2, sword: 'oar' } };
    if (k.startsWith('p_')) enterRoom(s, Object.assign(r, { door: k }), R);
    else if (k[0] === '@') (put(s, null), s.startWaves([['skit'], [k]], f, null));
    else if (PLACES[k])
      (put(s, k),
        s.startWaves(
          [
            ['skit', 'cask'],
            ['doze', 'kite', 'stitch'],
          ],
          f,
          null,
        ));
    else
      (put(s, null),
        s.startWaves(
          [
            [k, 'skit'],
            [k, 'pane'],
          ],
          f,
          null,
        ));
    fight(s, 'ok', i + 3, null, 45);
    const d = s.tape.end(s, s.state === 'clear'),
      code = pack(d),
      u = unpack(code),
      c = u.sorry ? { ok: 0, at: u.why } : check(u);
    long.push(code.length);
    if (!c.ok) off1.push([k, blade, c.at, d.n]);
  });
  ok(`${jobs.length} fights with everything new in them play back exactly`, !off1.length, off1.length ? off1.slice(0, 6) : `${Math.round(long.reduce((a, b) => a + b, 0) / long.length)} letters each`); // prettier-ignore
  // written down by the build before this one
  const before = [
    'eat1.IUh8SUc3nUF2_C-2z_LLRZSIWkBfQdvPJmQ2TZt7yW45n5L1Bs-_otKCTDE9ZdTo37Fz8-nglelTHxsMUteGP4y2t2utyUvEc1yTB-8Ccc0BYZTz3WY3BKwxudSiVvy1Lllm2to1wbrl7mDnnmjlzISnEgxCfIvBcrp7c9BSk9GjW5bQyaLiUs2BT2lA8eVDWq-GcQx7QmS3b2jihrD2kPOsgCU8BA8SlNADaclsIgClekFOno5zwXG-KAg0z6UjkzIlueoi5tzYGNmHZlr5v3ZsNT5UuZk',
    'eat1.IUh8SUdJ1DUEE6hOrOmboUJu-yDNOvmPDAgfL0vn3OUfUqJRLx9tPGHNgei-j5ekqhMoeZ_xf0VbRGL30D6GQ9_pJZk7lU4uhe1cMWOOyugnJJDPg496RyhTVeyBZo0Yl00b6Uxh39_jyOQoFWPSJ1K6RPFF4LW2Vxr__TNQ5sUA3TekQCq3pJl129Q1l2T2oX-4jF8rL2Gx9d2TEURD9XBibuiwFZ6OZZ4izdWKA8peNWN1lMP60a9-pMQRSVM7NNjJJfOPyhBEaQehH4oKfnLRFBQU3NIlN_GgPYemctaQfPpqgo5KsW6oxzdGk66CWlUMEH6oCHGhQNMIxYPJrQ0JR3n_-H-_blfQ3hRcyi7FPLFUaowEY4PNJenOBgEwfxEeute6_nuZKonCqoNDbo-OTJopDUIlV7dU5sQ6QvkhpPOdrCn1oWDmxLl5JpxPRnBpQ6979h-b4FcrHIggHjdgjqf0Biuipotni-0ra6JFO6U',
    'eat1.IUh8SUdK960GxOgPDfmk2T6p2xCkBIljjZRrfpYJRq_WY3bnENQOXfLVLWR5qQjnL-dKQPbkLellsArif3i1tOqkXaHjVEUMXtGpVz-9XE2Hbis89dSPJoMYowfIBEPYCqkZPooryCklKM9XoE5mkhLkHQ736tBPLHNeuQp4wgXRFz7ci1bJDHzvnsopGupYGjeipkiCE9v2fd0Mqp83VpTp1NyrYWVF8KpOwwuWs-lzdVmfjL4Q-yImXN9OftAe0KdKUSMIsiWtmDsg3Fy3I7M7k9Xtbq8nq8qveQdarydfSIWV9gEI3W9D3xGwHNdFeC4neU4lTKv2hgOlMrEZe_O65WIq6VvxMjHcv6mYKbUMfxND0U6Ekf4lW726VgPLQNLkGCUKXnAHlDzMVDL_zbSfrQy2uqzm7WhxI_z--iHdElS1n0GF0AzFR-HL3pm2B77UtYhxrYAWPe5CoRY6IeNcKj0UAG-UEhVk9dxXTlEaN5zB50S4SqTzyRtyc1SEJIh14puXaNG_Bw',
    'eat1.IUh8SUdR9flsJv4pi9Yi0ertFTuVQf2XYiDuNp8ppl_X0b7NoEZ5gJBhWPxNYp0oMF5vyVlJ7N3rShy0hgYjzDuHk3dSlJqxDP50eZa6pg7ESJLnKg_jJPAN2aAdy0EljbS-PrpFYVR05KvUxdzQypiP70qcxXrUwLVREqM_h1hnVS2PJQIKPr0wMsMvcaZye8xitXwU8HDPfxZZZ0Kqf2_120P7RxLTZRgtslA6pAtisNoBSchG_WpkJEGtiBNv-sYqE03eAMtj-gKCBkr32WGnaH_fxBIkRFx4SPMViJ-zZpdxSbtjozd2r8mxoD7rRS3EwCm6ovR2bcOG4GYr4EQTzqzAsRac1aCv6w1ckKux1xC-OsGA8QHWhzNZZQlgd2TAY1V_KUyc4VlU8IZHPiq6APf5lVckulL2dFbo_lpV26twgk7bm6ndV8MNcfVCetHJA6scSt2C2cuVa7C_iHwryyKeUsqvYi_EZApgIaEGBcNZ98m5pMZMEIBx9vd3fbHfqhjVOGSfYQbvzy3NT0r6cBF9WFD7Ek55GlsCjvePaeoMYJVRjQ',
    'eat1.IUgCVpIGxd5C6tAFjO-x_DOkrv_mUCTIEyDn0swfmw3Vl1yWD6Zw3MRHSxHqyyNqQtAnUHopmyKEspxI72Jdb0lybS_P4d0tuHhfgInOPvow7CqgH75Zzu3lQzv888QSt6aessYqBr-b1RcEhu5ULazqzW1eeYYildkXQ7J3wiOlfoUY_3dx1_hYK3wPHVYavhwNdjDfJn00rtwHv8OJZrwixW2fLeWtoT493CzDBTGrcYiDe9JaoT-9FuRN1c0MvLgq92_XM7YPF0vFGEfUaUWikHo9IGEULCwmF6Sc-M46UVSujQQqqtEYaxUo_6Spcmmcb9BA3mDatV4m9sr_CiKa3nVQQIcl-h7IAuwR8GX7jJucqbInhJGoSQv6LHYH-XYOy5g86NXuOqNsSTyAc3PHIPngCylCW6vUEKP7RjAHlFf4BMh93x2Z8g8w532ZkdLUrLobdTbfGMCAqY6APpTneAIRVPmY7dZ0HDxbhEDq6Xz1DTdc_P-jmsXJqgWP2O-E2k-MdjiyzTZ2-VzsA6pLAgVq3LYJZ_tDC_CmPZ77-0iVz3jME0gtUdq3AI8Uncg',
    'eat1.IUh8SUdJ06v6WGlFnyhPRDaGIyId-tFV7tgQKpFmtXRQpDgGpXMoEPeUnluikpqZlNA7s7EjafE8VRZ-yNcrdYpyDZaywAtTyvmeiCKWIThVh1KK18fn66Vdw9iAB8XgZHshB7e3YvD5mBGzm9hvrBMTeLiujcTKNsVowsrJ8wlG1WA72l0Kf1u3QuPVEtmuonzbzB0GwaqA03bnsnv1lIJNa_2Z0FrxN7JlWwNABgow_vw9VrvJc3LrxC3amOVtiYBOk4KZY_ONwcl-xcH4yoCms3R6lDONPLNqqrFS9FMHimNvB9c_tDVFAS_96gyKf7m6XJAruVjyf5ZzvKWTLUU_LJYuF7HaO5gjH0iHXNUvzwqaOTworc9dPI-ShLiLKuYV3lWfDmrT0wL3ZQzQ4e_yolTaSYvzKSPYYgcry7gfEZKxjjpyEoE5sD6iBdNO6iJJda9dK4zBLoFCVgAhlynRkxmPEVgJHGMhnMy4KIw47CHJPFKX47B7kAb94sSHKprBWlGcy3vsC5m9qrwzkz0h6U9_CL7ovVyf9QrVGJ1cm0GVWfiXFp_hH_OceI5x0Og--IvbRC1FTIIYM1QmkkYCnWLX1u4sn1sNh2GJAkgwoYrLLUz6A6168UfiVJjqge3wFOvZMJYuf_J_LA',
  ];
  ok(
    'codes from before still play exactly, but for the Correspondent, who has been made kinder since, and then it says so',
    before.every((c) => {
      const u = unpack(c),
        q = !u.sorry && check(u);
      return q && (q.ok || (u.s.foes.includes('pen') && !q.broke));
    }),
  );
  void isPiece;
  void isErrand;
  void offers;
  void DT;
  void STAGES;
  void MUTATIONS;
  void DEEP;
}
// ---------------------------------------------------------------- the whole way up
{
  const D = {};
  let min = 0;
  for (const [sk, df] of [
    ['new', 'swim'],
    ['ok', 'swim'],
    ['good', 'swim'],
    ['good', 'abyss'],
  ]) {
    const rs = Array.from({ length: sk === 'new' ? N * 3 : N }, (_, i) => run(sk, df, i + 61, { wide: true })),
      stuck = rs.some((r) => r.log.some((l) => l.stuck));
    D[sk + df] = rs.reduce((a, r) => a + r.tries, 0) / rs.length;
    min = rs.reduce((a, r) => a + r.log.reduce((x, l) => x + l.t, 0), 0) / rs.length / 60;
    ok(`a long climb, ${sk} @ ${df}, is finished`, rs.every((r) => r.done) && !stuck && min > 5.5 && min < 11, `${min.toFixed(1)} minutes of fighting, ${D[sk + df].toFixed(1)} deaths`); // prettier-ignore
  }
  ok(
    'playing better helps, and a new player dies one to three times',
    D.newswim > D.goodswim && D.newswim >= 0.4 && D.newswim < 4,
    D,
  );
  ok('every blow landed exactly when it said it would', !CNT.LATE, CNT.LATE || '');
}
process.exit(bad ? 1 : 0);
