// Blows and what they do to people. Every sword against every body: nobody without a reaction, nothing later than the rules say, pieces that
// stay and do not cost anything, the same fights as before, and a contest between two heavy blows that is worth nothing.
// node test/hit.mjs            all of it     PART=duels,page,sound node test/hit.mjs    some of it     node test/hit.mjs 600  more fights
import fs from 'fs';
import { launch, open, ok, done, part } from './lib.mjs';
import { bot, SKILL } from './bot.mjs';
import { Sim, DT } from '../src/sim.js';
import { BLADES, MASTERS, ENEMIES } from '../src/data.js';
import { FOES } from '../src/below.js';
import { arm } from '../src/forge.js';
import { HAZ } from '../src/run.js';
import { DUEL } from '../src/hitclash.js';
import { KIND, BLOW, STUFF, WHO, reason } from '../src/hitdata.js';
import { Tape, check, pack, unpack } from '../src/replay.js';
const N = +process.argv[2] || 240,
  K = Object.keys(BLADES),
  ALL = [...new Set([...Object.keys(ENEMIES), ...Object.keys(MASTERS), ...Object.keys(FOES), 'pell'])].filter((k) => k !== 'guest' && k !== 'her'); // prettier-ignore
const rnd = (i) => {
  let s = i * 7919 + 13;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
let b = null;
// ---------------------------------------------------------------- the tables, and what is a rule
if (part('duels')) {
  const none = ALL.filter((k) => !WHO[k]);
  ok('everybody there is has a line about how they take a blow', !none.length, none);
  ok(
    'and is made of something',
    Object.values(WHO).every((w) => STUFF[w.m]),
  );
  ok(
    'every sword does one kind of thing',
    K.every((k) => BLOW[KIND[k]]),
    K.filter((k) => !BLOW[KIND[k]]),
  );
  ok('a last blow has one reason, and the rarest goes first', reason({ last: 1, edge: 1, parry: 1, back: 1 }) === 'last' && reason({ parry: 1, back: 1 }) === 'parry' && reason({}) === 'plain'); // prettier-ignore
  const rules = fs.readdirSync(new URL('../src', import.meta.url)).filter((f) => /^(sim|forge|wide(forge|foes|ground|set)|roadsim|uppersim|goals|kidfight)\.js$/.test(f)), // prettier-ignore
    asks = rules.flatMap((f) => [...fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').matchAll(/from '\.\/(hit\w+)\.js'/g)].map((m) => f + ' ' + m[1])); // prettier-ignore
  ok('the only thing in hit*.js that the rules read is the contest', asks.length === 1 && asks[0] === 'sim.js hitclash', asks);
  // ---- one of them, set up by hand. press: a list of moments
  const meet = (press, on = 1) => {
    const S = new Sim({ seed: 3 });
    if (on) S.hitduels = 1;
    S.p.blade = 'penance';
    arm(S.p, {});
    S.state = 'fight';
    const e = S.spawn('shell', 0, 0);
    Object.assign(e, { spawnT: 0, hp: 1e4, max: 1e4, a: 0 });
    Object.assign(S.p, { x: 0, z: 2.3, a: Math.PI, hp: 1000, max: 1000, inv: 0 });
    S.begin(e, e.d.strings[0]);
    let asked = 0,
      how = null,
      met = 0,
      left = press.slice(),
      n = 0;
    for (let i = 0; i < 200; i++) {
      const inp = { mx: 0, mz: 0, aim: Math.PI };
      if (!asked && e.st === 'glint' && S.glint - e.t < 0.225) ((inp.atk = 1), (asked = 1));
      if (S.hitduel && left.length && S.hitduel.t + DT >= left[0]) ((inp.atk = 1), left.shift(), n++);
      S.step(inp);
      for (const v of S.ev) ((how = v.k === 'hitdone' ? v.how || 'none' : how), (met += v.k === 'hitlock'));
      S.ev.length = 0;
    }
    return { how, met, me: 1000 - S.p.hp, them: Math.round(1e4 - e.hp), n };
  };
  const off = meet([], 0),
    idle = meet([]),
    good = meet([DUEL.at]),
    mash = meet(Array.from({ length: 40 }, (_, i) => i * 0.03)),
    late = meet([DUEL.at + 0.12]);
  ok('two heavy blows can meet', idle.met === 1 && off.met === 0, idle);
  ok('doing nothing about it changes nothing', idle.me === off.me && idle.them === off.them && off.me > 0 && off.them > 0, [
    off,
    idle,
  ]);
  ok('one press as it closes undoes both of them', good.how === 'won' && good.me === 0 && good.them === 0, good);
  ok('pressing over and over is pressing too soon', mash.how === 'soon' && mash.me === off.me && mash.them === off.them, mash);
  ok('too late is too late', late.how === 'late' && late.me === off.me, late);
  // ---- and what it is worth, by the same fights with and without, whatever is done about it
  const M = Object.keys(MASTERS).slice(0, 8),
    fight = (i, sk, on) => {
      const R = rnd(i),
        S = new Sim({ seed: i * 101 + 7, diff: 'swim' }),
        f = i % 4,
        T = new Tape();
      if (on) S.hitduels = 1;
      S.p.blade = K[i % K.length];
      arm(S.p, {});
      S.p.max = S.p.hp = 140;
      S.tape = T;
      if (i % 2) S.startMaster(M[(i >> 1) % 8], f);
      else
        S.startWaves(
          [
            ['shell', 'skit'],
            ['shell', 'urchin'],
          ],
          f,
          HAZ[f],
        );
      const B = bot(S, SKILL[sk], R);
      let n = 0,
        met = 0,
        won = 0;
      while (S.state === 'fight' && n++ < 60 * 200) {
        S.ev.length = 0;
        const D = S.hitduel;
        S.step(D ? { mx: 0, mz: 0, aim: null, atk: on === 2 ? Math.abs(D.t - DUEL.at) < 0.02 : R() < 0.04 } : B());
        for (const v of S.ev) ((met += v.k === 'hitlock'), (won += v.k === 'hitdone' && v.won));
      }
      return { w: S.state !== 'dead' ? 1 : 0, met, won, d: T.end(S, S.state !== 'dead') };
    };
  let tapes = 0,
    bad = 0,
    same = 0;
  for (const sk of ['new', 'ok']) {
    const r = [0, 1, 2].map((on) => {
      let w = 0,
        met = 0,
        won = 0;
      for (let i = 0; i < N; i++) {
        const q = fight(i, sk, on);
        w += q.w;
        met += q.met;
        won += q.won;
        if (on && q.met) {
          tapes++;
          if (!check(q.d).ok) bad++;
          const u = unpack(pack(q.d));
          if (u && u.s && u.s.hitduels === 1 && check(u).ok) same++;
        }
      }
      return { win: +((100 * w) / N).toFixed(1), met, won };
    });
    // two in a hundred is about as close as this many fights can tell
    ok(`it is worth nothing to a bot that is ${sk}, bad at it or perfect`, Math.abs(r[1].win - r[0].win) <= 4 && Math.abs(r[2].win - r[0].win) <= 5 && r[2].won > 0, r); // prettier-ignore
  }
  ok('fights with one in them play back exactly, and as text', tapes > 8 && !bad && same === tapes, { tapes, bad, same });
}
// ---------------------------------------------------------------- every sword, every body, in the page
if (part('page') || part('floor') || part('sound')) b = await launch();
const field = `const G = __ets; G.goto(0, 1); adv(220, null, false); G.sim.waves = [['skit']]; G.sim.enemies.length = 0; adv(2, null, false);
  window.put = (k, x, z) => { const S = G.sim, e = S.spawn(k, x, z, !!(G.masters[k] && G.masters[k].strings && ${JSON.stringify(Object.keys(MASTERS))}.includes(k))); Object.assign(e, { spawnT: 0, cool: 1e9, hp: 1e6, max: 1e6, postMax: 1e9 }); e.d = { ...e.d, flee: 0 }; return e; };`;
if (part('page')) {
  const p = await open(b, { every: 1, save: { tutDone: 1 } });
  await p.evaluate(`(() => { ${field} })()`);
  const out = { dull: [], broke: [], late: [], away: [], n: 0 };
  for (let i = 0; i < ALL.length; i += 8) {
    const r = await p.evaluate(
      ([L, K]) => {
        const G = __ets,
          S = G.sim,
          I = G.I.inp,
          o = { dull: [], broke: [], late: [], away: [], n: 0 };
        for (const k of L) {
          S.enemies.length = 0;
          let e = null;
          try {
            e = put(k, 0, 0);
          } catch (x) {
            o.broke.push(k + ' ' + x.message);
            continue;
          }
          adv(2, null, false);
          for (const w of K) {
            G.setBlade(w);
            Object.assign(S.p, {
              x: 0,
              z: e.r + (w === 'clapper' ? 2.9 : 1.6),
              a: Math.PI,
              st: 'free',
              hp: 100,
              inv: 0,
              comboT: 0,
              buf: null,
              combo: 0,
              t: 0,
            });
            Object.assign(e, {
              x: 0,
              z: 0,
              vx: 0,
              vz: 0,
              a: 0,
              st: 'idle',
              atk: null,
              hp: 7e5,
              post: 0,
              ward: 0,
              y: 0,
              off: false,
              cool: 1e9,
              hit: 0,
            });
            S.shots = [];
            S.rings = [];
            S.zones = [];
            S.stop = 0;
            S.wlate = [];
            adv(20, null, false);
            const q = G.rigs.get(e.id),
              b = q && (q.q || q);
            if (!b) {
              o.broke.push(k + ' no body');
              break;
            }
            const was = b.g.quaternion.clone(),
              at = b.g.position.clone(),
              hs = G.you.hitHand;
            let t = 0,
              hit = -1,
              most = 0,
              c = null;
            I.aim = Math.PI;
            I.atk = true;
            for (let i = 0; i < 44; i++) {
              const n = e.hp;
              adv(1, null, false);
              if (S.stop <= 0 || hit < 0) t++;
              c = c || S.p.c;
              if (hit < 0 && e.hp < n) {
                hit = t;
                // where the blade is, at that very moment: in the middle of what it is doing
                if (!c.late && !c.whirl && !(hs.u >= 0.95 && hs.u < 1.75)) o.away.push(`${w} ${k} ${hs.u.toFixed(2)}`);
              }
              if (hit >= 0) most = Math.max(most, was.angleTo(b.g.quaternion) + at.distanceTo(b.g.position) * 0.5);
              e.x = e.z = 0;
              if (![b.g.position.x, b.g.position.y, b.g.quaternion.w].every(Number.isFinite)) {
                o.broke.push(`${w} ${k} is nowhere`);
                break;
              }
            }
            o.n++;
            if (hit < 0) {
              if (!['draft', 'hinge', 'kite'].includes(k)) o.late.push(`${w} ${k} never`); // not finished yet, shut, and somewhere up there
            } else if (!c.late && !c.whirl && hit > Math.ceil(c.pre * 60) + 2) o.late.push(`${w} ${k} ${hit}`);
            if (hit >= 0 && most < 0.04) o.dull.push(`${w} ${k} ${most.toFixed(3)}`);
          }
        }
        return o;
      },
      [ALL.slice(i, i + 8), K],
    );
    for (const k of ['dull', 'broke', 'late', 'away']) out[k].push(...r[k]);
    out.n += r.n;
  }
  ok(`all ${K.length} swords on all ${ALL.length} bodies: everybody feels it`, out.n >= K.length * ALL.length * 0.98 && !out.dull.length, { n: out.n, dull: out.dull.slice(0, 12) }); // prettier-ignore
  ok('nobody comes apart in the wrong way', !out.broke.length, out.broke.slice(0, 8));
  ok(
    'and every blow lands exactly when the rules say',
    out.late.filter((q) => !/never/.test(q)).length === 0 && out.late.length < 3,
    [out.late.length, ...out.late.slice(0, 12)],
  );
  ok('with the blade in the middle of its way, not at one end of it', !out.away.length, [
    out.away.length,
    ...out.away.slice(0, 12),
  ]);
  // ---- the ways to finish, for each sword
  const ends = await p.evaluate((K) => {
    const G = __ets,
      S = G.sim,
      I = G.I.inp,
      o = {};
    for (const w of K) {
      o[w] = {};
      for (const why of ['plain', 'parry', 'back', 'edge', 'last']) {
        S.enemies.length = 0;
        S.state = 'fight';
        S.endT = 0;
        S.waves = [];
        G.setBlade(w);
        const x = why === 'edge' ? 9.4 : 1,
          e = put('skit', x, 0);
        if (why !== 'last') Object.assign(put('skit', -5, -4), { cool: 1e9 });
        Object.assign(S.p, {
          x: x - 2.1 - (w === 'clapper' ? 0.8 : 0),
          z: 0,
          a: Math.PI / 2,
          st: 'free',
          hp: 100,
          inv: 0,
          comboT: 0,
          buf: null,
          combo: 0,
        });
        G.hits.lastParry = why === 'parry' ? S.t + 1 : -9;
        adv(3, null, false);
        e.hp = 0.5;
        e.a = why === 'back' ? Math.PI / 2 : -Math.PI / 2;
        G.hits.why = null;
        for (let i = 0; i < 130 && e.st !== 'dead'; i++) {
          I.aim = Math.PI / 2;
          I.atk = i % 9 === 0;
          e.cool = 1e9;
          e.x = x;
          e.z = 0;
          e.a = why === 'back' ? Math.PI / 2 : -Math.PI / 2;
          adv(1, null, false);
        }
        const b = G.rigs.get(e.id),
          re = b && b.hitRe;
        o[w][why] =
          e.st === 'dead' && re && re.end
            ? G.hits.why + ':' + re.end.how + (re.end.slant || '') + (re.end.far || '') + (re.end.late || '')
            : 'alive';
        adv(70, null, false);
      }
    }
    return o;
  }, K);
  const wrong = K.flatMap((w) =>
      Object.entries(ends[w])
        .filter(([y, v]) => !v.startsWith(y))
        .map(([y, v]) => `${w} ${y} ${v}`),
    ),
    few = K.filter((w) => new Set(Object.values(ends[w]).map((v) => v.split(':')[1])).size < 3);
  ok('the last blow is chosen by what is happening', !wrong.length, wrong.slice(0, 8));
  ok(
    'and there are three quite different ones for every sword',
    !few.length,
    few.map((w) => [w, ends[w]]),
  );
  // ---- the ones with names
  const low = await p.evaluate(
    (L) => {
      const G = __ets,
        S = G.sim,
        o = [];
      for (const k of L) {
        G.goto(0, 1);
        adv(200, null, false);
        const s = G.sim;
        s.waves = [];
        s.enemies.length = 0;
        const e = put(k, 0, -1);
        s.state = 'fight';
        s.p.z = 2.5;
        adv(3, null, false);
        e.hp = 1;
        s.hurt(e, 9, 0, Math.PI, 'heavy');
        let m = 0;
        const b = G.rigs.get(e.id),
          r = b.q || b,
          w = r.g.quaternion.clone();
        for (let i = 0; i < 80; i++) {
          adv(1, null, false);
          m = Math.max(m, w.angleTo(r.g.quaternion) + Math.abs(1 - r.hitTall));
        }
        if (e.st !== 'kneel' || m < 0.15) o.push(`${k} ${e.st} ${m.toFixed(2)}`);
      }
      return o;
    },
    Object.keys(MASTERS).filter((k) => k !== 'pell' && k !== 'kid'),
  );
  ok('every master goes down in a way of their own', !low.length, low);
}
// ---------------------------------------------------------------- what is left on the floor, and what it costs
if (part('floor')) {
  const p = await open(b, { every: 1, viewport: { width: 390, height: 844 }, save: { tutDone: 1 } });
  await p.evaluate(`(() => { ${field} })()`);
  await p.evaluate(async () => {
    const G = __ets;
    window.brawl = (n, draw) => {
      for (let i = 0; i < n; i++) {
        G.sim.p.hp = 100;
        G.I.inp.mx = Math.sin(i / 20);
        if (i % 24 === 0) G.I.inp.atk = true;
        if (i % 70 === 0) G.I.inp.guardP = true;
        if (G.sim.enemies.filter((e) => e.st !== 'dead').length < 5) {
          const e = G.sim.spawn(['skit', 'jelly', 'shell', 'bell', 'spear', 'urchin'][i % 6], Math.sin(i) * 5, Math.cos(i) * 3);
          e.hp = Math.min(e.hp, 30);
        }
        G.sim.waves = [['skit']];
        adv(1, null, draw);
      }
    };
    brawl(420, true);
    // and until the last of them has: on a busy machine that is later (warm.js)
    for (let i = 0; i < 600 && G.scene && G.scene.children.some((o) => o.position.y === -60); i++)
      (await new Promise((f) => setTimeout(f, 50)), brawl(6, true)); // long enough for everything that is drawn under the floor to have been drawn (warm.js)
  });
  const c = await p.context().newCDPSession(p);
  await c.send('HeapProfiler.enable');
  await c.send('HeapProfiler.startSampling', {
    samplingInterval: 8192,
    includeObjectsCollectedByMajorGC: true,
    includeObjectsCollectedByMinorGC: true,
  });
  ok('what is made ready beforehand is ready', await p.evaluate(() => !__ets.scene.children.some((o) => o.position.y === -60)));
  const g0 = await p.evaluate(() => ({ p: __ets.R.info.programs.length, k: __ets.sim.stats.eaten }));
  await p.evaluate(() => brawl(360, true));
  const { profile } = await c.send('HeapProfiler.stopSampling');
  let t = 0;
  const w = (n) => ((t += n.selfSize), n.children.forEach(w));
  w(profile.head);
  ok(
    'a brawl with people going to pieces makes under 190 KB of rubbish a frame',
    t / 360 / 1024 < 190,
    (t / 360 / 1024).toFixed(0) + ' KB',
  );
  const r = await p.evaluate(() => {
    const G = __ets,
      I = G.R.info,
      L = G.hits.lit;
    const o = { programs: I.programs.length, calls: 0, tris: 0, left: L.count, sizes: L.geo.index.count / 3 };
    for (let i = 0; i < 30; i++) {
      brawl(1, true);
      o.calls = Math.max(o.calls, I.render.calls);
      o.tris = Math.max(o.tris, I.render.triangles);
    }
    return o;
  });
  ok('no shader is built for any of it', r.programs === g0.p, [g0.p, r.programs]);
  ok('pieces lie about, no more than forty', r.left > 4 && r.left <= 40, r.left);
  ok('under 90 draw calls and 130 thousand triangles', r.calls < 90 && r.tris < 13e4, `${r.calls}, ${r.tris}`);
  // and somebody large opens up when they stand in the way
  const see = await p.evaluate(() => {
    const G = __ets,
      n = G.R.info.programs.length,
      s = G.sim;
    s.enemies.length = 0;
    s.waves = [];
    const e = s.spawn('shell', 0, 0); // z towards you
    let opened = 0;
    // the reeds at the front of the picture, which the camera only sometimes sees
    G.scene.traverse((o) => o.material && o.material.uniforms && o.material.uniforms.uWind && (o.visible = true));
    for (let i = 0; i < 120; i++) {
      Object.assign(e, { x: 0, z: 1.2, hp: e.max, st: 'idle', cool: 9 });
      Object.assign(s.p, { x: 0, z: 0.6 - i / 40, hp: 100, st: 'free' }); // further and further behind them
      adv(1, null, true);
      if ([...G.rigs.values()].some((b) => [b, b.q].some((q) => q && q.bt && q.bt.M && q.bt.M[0].material === q.bt.mats[4])))
        opened++;
    }
    return [opened, n, G.R.info.programs.length];
  });
  ok('or when somebody large opens up in front of you', see[0] > 5 && see[1] === see[2], see);
  // they stay, and then the next room is a clean one
  const k = await p.evaluate(() => {
    const G = __ets,
      L = G.hits.lit,
      S = G.sim;
    S.enemies.length = 0;
    S.p.x = 8;
    adv(400, null, false);
    const kept = L.count,
      still = L.S.every((s) => s.on !== 1);
    G.goto(1, 1);
    adv(5, null, false);
    return { kept, still, then: G.hits.lit.count };
  });
  ok('swords and pieces lie still until you leave the room, and crumbs do not', k.kept > 1 && k.still && k.then === 0, k);
  // somebody who has asked for less
  const q = await open(b, { every: 1, save: { tutDone: 1, opt: { calm: 1, motion: 0, still: 1, flash: 0 } } });
  const calm = await q.evaluate(`(() => { ${field}
    const opt = G.store.get().opt || {}, was = G.hits.still; G.hits.still = () => true;
    const e = put('shell', 0, 0); G.sim.p.z = 2.2; G.sim.p.a = Math.PI; adv(3, null, false); e.hp = 1;
    G.sim.hurt(e, 9, 0, Math.PI, 'heavy'); adv(1, null, false); const b = G.rigs.get(e.id); adv(6, null, false); const o = { how: b.hitRe.end && b.hitRe.end.how, bits: G.hits.lit.count }; G.hits.still = was; return o; })()`);
  ok(
    'with things kept still nobody is cut in two and nothing flies about',
    calm.how && calm.how !== 'half' && calm.bits === 0,
    calm,
  );
}
// ---------------------------------------------------------------- what it sounds like
if (part('sound')) {
  const p = await open(b, { save: { tutDone: 1 } });
  const S = await p.evaluate(async () => {
    const A = __ets.audio,
      o = {},
      m = (k, q) => A.measure(1.6, (play) => play(k, { at: 0.05, ...q }), { quiet: 1 });
    for (const s of ['edge', 'point', 'blunt', 'burn', 'chip', 'hook', 'late'])
      o['hitbody ' + s] = await m('hitbody', { s, m: 'shell', n: 1 });
    for (const k of ['shell', 'bell', 'steel', 'glass', 'wood', 'reed', 'paper', 'string', 'stone', 'jelly'])
      o['hitland ' + k] = await m('hitland', { m: k, n: 1 });
    for (const k of ['shell', 'bell', 'glass', 'wood', 'string', 'paper', 'puff', 'reed', 'jelly'])
      o['hitdown ' + k] = await m('hitdown', { m: k, n: 1 });
    for (const w of ['drowned', 'needle', 'penance', 'pair', 'wick', 'stub', 'oar', 'clapper', 'reply', 'question', 'after'])
      o['hitend ' + w] = await m('hitend', { w, why: 'last' });
    for (const k of ['hitoff', 'hitsnip', 'hitplop', 'hitneat', 'hitgive', 'hithalf', 'hitlock', 'hitwon', 'hitlost'])
      o[k] = await m(k, { m: 'shell', n: 3 });
    o.glint = await m('glint');
    o.red = await m('red');
    return o;
  });
  const L = Object.entries(S),
    top = Math.min(S.glint.top, S.red.top);
  ok('all of it can be heard', L.every(([, v]) => v.top > -52), L.filter(([, v]) => v.top <= -52).map(([k, v]) => [k, v.top])); // prettier-ignore
  ok('none of it clips', L.every(([, v]) => v.peak < 0.98), L.filter(([, v]) => v.peak >= 0.98).map(([k, v]) => [k, v.peak])); // prettier-ignore
  ok('and nothing in it is louder than a warning', L.every(([k, v]) => k === 'glint' || k === 'red' || v.top <= top + 0.5), [top, ...L.filter(([k, v]) => k !== 'glint' && k !== 'red' && v.top > top + 0.5).map(([k, v]) => [k, v.top])]); // prettier-ignore
}
await done(b);
