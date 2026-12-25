// People passing through, and the shape of the first two hours: node test/passing.mjs. PART=rules,page,late,life for some of it.
//   rules  who turns up on which hunt, that nobody is ever kept waiting for, that nobody says where they come from, saves, something new often enough
//   page   each of the seven walks in, is beaten, leaves something, and says goodbye on a page you were stopping at anyway
//   late   where there is no such page; falling to them; somebody in a master’s chair; the house in the water; coming home without another stop
//   life   whole lives, to a little past a first ending (test/whole.mjs), with room for luck. LIFE=file.json reads one that has been lived already
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import * as P from '../src/pacefolk.js';
import { STEPS, blank, next, has, beat, SPELL } from '../src/unfold.js';
import { MASTERS } from '../src/data.js';
import '../src/upperdata.js';
import { mendRun, mendLedger } from '../src/save.js';
import { room, enterRoom } from '../src/run.js';
import { Sim } from '../src/sim.js';
import { ok, launch, open, done, part, errs } from './lib.mjs';
const R = Math.random;
if (part('rules')) {
  // a life in hunts: how far up they get each time, and whether they beat whoever they meet
  const live = (hunts, floors, luck) => {
    const led = { m: {} },
      met = [];
    for (let h = 0; h < hunts; h++) {
      const run = { paceq: P.plan(R, led, h), door: 'hunt', floor: 0, room: 0 };
      for (run.floor = 0; run.floor < floors(h); run.floor++) {
        for (run.room = 0; run.room < 3; run.room++) {
          const w = P.waveFor(run);
          if (!w || R() > luck) continue;
          met.push([h, w.k]);
          P.gone(new Sim({}), run, w.k);
          led.pacemet = P.mend(led.pacemet);
          led.pacemet.beat[w.k] = 1;
        }
        const s = P.seatOf(run);
        if (s && R() < luck) {
          met.push([h, s.k]);
          P.gone(new Sim({}), run, s.k);
          led.pacemet = P.mend(led.pacemet);
          led.pacemet.beat[s.k] = 1;
        }
      }
    }
    return met;
  };
  const L = Array.from({ length: 200 }, () => live(4, (h) => Math.min(4, h + 2), 1));
  ok(
    'the quickest climb there is meets three or four of them on the way, and never two in a hunt before the last',
    L.every(
      (m) =>
        m.length >= 3 &&
        m.length <= 5 &&
        m.filter(([h]) => h === 0).length === 0 &&
        [1, 2].every((h) => m.filter((q) => q[0] === h).length === 1),
    ),
    L[0],
  );
  ok('and a second one only when there has been nothing else new for a while', [0, 1].every((dry) => !!P.waveFor({ paceq: { L: [{ k: 'clay', f: 1, done: 1 }, { k: 'pen', f: 2, dry: 1, done: 0 }] }, pacedry: dry, floor: 2, room: 1, door: 'hunt' }) === !!dry)); // prettier-ignore
  const slow = Array.from({ length: 200 }, () => live(12, () => 2, 0.7));
  ok('somebody who never gets past the second floor meets all of them in the end', slow.every((m) => m.length >= 5 && new Set(m.map((q) => q[1])).size === m.length), slow[0]); // prettier-ignore
  const led = { m: { horse: { ate: 1, spared: 0 }, pen: { ate: 0, spared: 1 } } },
    W = Array.from({ length: 60 }, () => P.plan(R, led, 5));
  ok(
    'whoever you have met at home does not come all this way',
    W.every((q) => q.L.length <= 2 && q.L.every((r) => !['horse', 'pen'].includes(r.k))),
  );
  // nobody says where that is
  const said = Object.entries(P.PASSING).flatMap(([k, q]) => [...q.intro, q.again, ...q.left].map((t) => [k, t]));
  const tell = said.filter(([, t]) =>
    /above the chair|behind the chair|sixth|seventh|eight floors|joiner|the coast\b|raft|—|undefined/i.test(t),
  );
  ok('nobody says where they come from', !tell.length, tell);
  const long = said.filter(([, t]) => t.split(' ').length > 26);
  ok('and nobody goes on', !long.length, long);
  ok(
    'everybody who passes through has something to say when you find out where they live',
    P.LATE.filter((k) => k !== 'joiner').every(
      (k) =>
        P.PASSING[k].hello.length === 2 &&
        P.hello({ m: {}, pacemet: { beat: { [k]: 1 } } }, k) &&
        !P.hello({ m: { [k]: { ate: 1, spared: 0 } }, pacemet: { beat: { [k]: 1 } } }, k) &&
        MASTERS[k],
    ),
  );
  // the fights: every one of them is a room the rules know, and she rides through hers
  const bad = [];
  for (const k of P.ORDER) {
    const run = {
        floor: 1,
        room: 1,
        door: 'hunt',
        seats: ['reed', 'cook', 'thread', 'lamp', 'first'],
        eaten: [],
        spared: [],
        paceq: { L: [{ k, f: 1, done: 0 }], seat: null },
      },
      w = room(R, run);
    if (w[w.length - 1][0] !== '@' + k) bad.push([k, w]);
    if (room(R, { ...run, shy: ['pacefolk'] }).some((q) => q[0][0] === '@')) bad.push([k, 'not shy']);
    const S = new Sim({ seed: 3 });
    enterRoom(S, run, R);
    let rode = 0;
    for (let i = 0; i < 900; i++) {
      S.p.hp = S.p.max;
      S.p.inv = 1;
      S.step({ mx: 0, mz: 0 });
      for (const v of S.ev.splice(0)) if (v.k === 'paceride') rode++;
      if (k !== 'horse' && S.waves.length) S.enemies.forEach((e) => S.alive(e) && S.fell(e, 0));
    }
    if (!S.enemies.some((e) => e.k === k && e.guest)) bad.push([k, 'did not come']);
    if (!!rode !== (k === 'horse')) bad.push([k, 'rode ' + rode]);
  }
  ok('each of them comes into a room, and the Cavalry clears it herself', !bad.length, bad);
  // saves
  const run = (q) => mendRun({ v: 2, seats: ['reed', 'cook', 'thread', 'lamp', 'first'], paceq: q });
  ok('a hunt from before has nobody in it, and rubbish is nobody', !run(undefined).paceq && !run('x').paceq && !run({ L: 4 }).paceq && run({ L: [{ k: 'toString', f: 1 }, null, { k: 'clay', f: 1 }], seat: { k: 'no' } }).paceq.L.length === 1); // prettier-ignore
  ok('and so for what is kept', !mendLedger({}).pacemet && JSON.stringify(mendLedger({ pacemet: { saw: { horse: 1, x: 1, pen: 'q' }, met: 7 } }).pacemet) === '{"saw":{"horse":1},"met":{},"v":1,"beat":{}}', mendLedger({ pacemet: { saw: { horse: 1, x: 1, pen: 'q' }, met: 7 } }).pacemet); // prettier-ignore
  // something new often enough. Long hunts, one after another, by somebody who has seen an ending
  const p = blank();
  let since = 0,
    worst = 0,
    twice = 0;
  for (let h = 0; h < 12; h++) {
    for (let f = 0; f < 4; f++)
      for (let r = 0; r < 4; r++) {
        p.rooms++;
        since++;
        const c = { floor: f, room: r, muts: 6, arts: 3, ripe: true, hp: 0.6, ended: h > 3, led: {} },
          got = ['room', 'grow', 'door'].filter((at) => next(p, at, c)).length;
        if (got > 1) twice++;
        // only while there is anything left that could have come
        const left = STEPS.some(
          (s) =>
            ['room', 'grow', 'door'].includes(s.at) &&
            !has(p, s.id) &&
            s.when({ rooms: p.rooms, homes: p.homes, fell: 0, has: (k) => has(p, k), ...c }),
        );
        if (got) since = 0;
        else if (left && p.homes) worst = Math.max(worst, since);
      }
    p.homes++;
    if (next(p, 'home', { ended: h > 3, led: {} })) since = 0;
  }
  ok('nobody goes far without something new while there is anything left', worst <= SPELL + 3 && !twice && beat(p) > 100, [
    worst,
    twice,
  ]);
}
const SAVE = (homes = 3, more = {}) => ({
  tutDone: 1,
  opt: { still: 1, said: 0 },
  led: {
    deeds: { hunt: 4, floor: 3 },
    pace: { v: 1, rooms: 40, homes, all: 3, last: -1, open: {} },
    tale: { v: 1, open: { bite: 0, student: 1, chair: 2 }, shut: {} },
    m: { reed: { ate: 1, spared: 0 }, abbot: { ate: 0, spared: 1 } },
    ...more,
  },
});
// in the page: puts somebody in the next room and gets as far as their first words. Gives back what is on the screen
const meet = (p, k, f = 1) =>
  p.evaluate(
    ([k, f]) => {
      const G = __ets,
        seat = k === 'onion';
      G.goto(f, seat ? 3 : 1);
      G.run.wide = undefined;
      G.run.hunt.done = 1;
      G.run.eaten = [];
      G.run.paceq = { L: seat ? [] : [{ k, f, done: 0 }], seat: seat ? { k, f, done: 0 } : null };
      G.redo();
      for (let i = 0; i < 400 && G.panel !== 'minfo'; i++) {
        adv(5, null, false);
        G.sim.p.hp = G.sim.p.max;
        if (k !== 'horse' && !G.sim.enemies.some((e) => e.master))
          G.sim.enemies.forEach((e) => Object.assign(e, { hp: 0, st: 'dead', t: 9 }));
      }
      adv(40, null, false);
      return [G.panel, document.querySelector('#minfo').innerText, G.audio.now().id];
    },
    [k, f],
  );
const beat1 = (p) =>
  p.evaluate(() => {
    const G = __ets;
    for (let i = 0; i < 40 && G.mode === 'intro'; i++) (key('Enter'), adv(3, null, false), key('Enter', 1), adv(3, null, false));
    const e = G.sim.enemies.find((q) => q.master),
      was = { max: G.sim.p.max, meter: (G.sim.p.meter = 0) };
    G.sim.p.hp = 30;
    e.hp = 1;
    G.sim.hurt(e, 60, 0, 0, 'cut');
    const stops = [];
    let last = null;
    for (let i = 0; i < 160 && !['reward', 'doors'].includes(G.panel) && !(last === 'minfo' && G.panel); i++) {
      adv(4, null, false);
      if (G.panel && G.panel !== last) stops.push(G.panel);
      last = G.panel || last;
    }
    return {
      stops,
      said: (document.querySelector('#reward .pacesaid') || {}).textContent,
      ban: document.querySelector('#ban').innerText,
      max: G.sim.p.max - was.max,
      meter: G.sim.p.meter,
      hp: G.sim.p.hp,
      tip: G.run.tip || 0,
      help: G.run.help || [],
      met: G.store.get().led.pacemet,
      who: document.querySelector('#mi-n').textContent,
    };
  });
const b = part('page') || part('late') ? await launch() : null;
if (part('page')) {
  const p = await open(b, { save: SAVE() });
  const bad = [];
  const gave = {
    horse: (r) => r.help.includes('cavalry'),
    clay: (r) => r.max === 12,
    pen: (r) => r.meter >= 2,
    clock: (r) => r.tip === 1,
    house: (r) => r.hp >= 70,
    grower: (r) => r.max === 12,
  };
  const tunes = {};
  for (const k of P.ORDER) {
    const a = await meet(p, k),
      r = await beat1(p);
    tunes[k] = a[2];
    if (a[0] !== 'minfo' || !a[1].includes(P.PASSING[k].intro[0])) bad.push([k, 'came', a]);
    if (r.stops.join() !== 'reward' || r.said !== P.PASSING[k].left.join(' ')) bad.push([k, 'went', r.stops, r.said]);
    if (!gave[k](r)) bad.push([k, 'gave', r]);
    if (!r.met.beat[k] || r.met.met[k] !== 1) bad.push([k, 'kept', r.met]);
  }
  ok('six of them come in, say who they are, are beaten, leave something, and nothing extra stops for it', !bad.length, bad);
  ok('nobody has been eaten or let off, so nobody is missing where they live', await p.evaluate((L) => L.every((k) => !(__ets.store.get().led.m || {})[k]), P.ORDER)); // prettier-ignore
  // upright, on a phone: what they say on their way out leaves room for the name of the page and all three cards, even the three wordiest there are
  await p.setViewportSize({ width: 390, height: 844 });
  const cutoff = [];
  for (const k of P.ORDER) {
    await meet(p, k);
    await beat1(p);
    const r = await p.evaluate(() => {
      const L = [...document.querySelectorAll('#rw .pick')];
      adv(30);
      const see = () => {
        document.getAnimations().forEach((a) => a.effect.getTiming().iterations !== Infinity && a.finish());
        const q = document.querySelector('#reward .in');
        return [document.querySelector('#rw-t').getBoundingClientRect().top - q.getBoundingClientRect().top - innerWidth * 0.07, innerHeight - Math.max(...L.map((e) => e.getBoundingClientRect().bottom))].map(Math.round); // prettier-ignore
      };
      const as = see();
      L.forEach((e) => {
        e.querySelector('span').textContent =
          'After a parry, your next cut crosses the room to whoever you parried and hits twice as hard.';
        const w = e.querySelector('.kin') || e.appendChild(Object.assign(document.createElement('em'), { className: 'kin' }));
        w.textContent = 'Would go with Barbed Suckers or Somebody Else’s Ending';
      });
      return [...as, ...see()];
    });
    if (Math.min(...r) < 0) cutoff.push([k, ...r]);
  }
  ok('and on a phone nothing on that page is cut off', !cutoff.length, cutoff);
  await p.setViewportSize({ width: 640, height: 360 });
  // the larder has them, and does not say where from
  const text = await p.evaluate(() => {
    const G = __ets;
    G.home({ from: 'left' });
    for (let i = 0; i < 60 && G.mode !== 'shore'; i++) (pastResults(5), adv(10, null, false));
    return larderText();
  });
  ok(
    'the larder knows who they are',
    P.ORDER.every((k) => text.includes(MASTERS[k].name)),
  );
  ok('and not where they live', !/The Slow Wheel|The Forcing House|Above the chair|Along the coast|The ring of sand/.test(text), (text.match(/.{30}(The Slow Wheel|The Forcing House|Above the chair|Along the coast|The ring of sand).{30}/) || [])[0]); // prettier-ignore
}
if (part('late')) {
  const p = await open(b, { save: SAVE(3) });
  // somebody in the chair
  const a = await meet(p, 'onion', 2),
    r = await beat1(p);
  ok('somebody is sitting where a master should be', a[0] === 'minfo' && a[1].includes('fell down the stairs'), a);
  ok('and then whose chair it is comes back, with nothing in between', r.stops.join() === 'minfo' && ['The Twice-Born', 'Little Marrow'].includes(r.who) && r.hp > 90, [r.stops, r.who, r.hp]); // prettier-ignore
  // falling to one of them
  const fall = await p.evaluate(() => {
    const G = __ets,
      out = [];
    G.goto(2, 3);
    G.run.wide = undefined;
    G.run.hunt.done = 1;
    G.run.paceq = { L: [], seat: { k: 'onion', f: 2, done: 0 } };
    G.redo();
    for (let n = 0; n < 3; n++) {
      const stops = [];
      let last = null;
      adv(3, null, false);
      for (let i = 0; i < 120 && !(G.mode === 'fight' && G.sim.enemies.some((e) => e.master)); i++) {
        adv(4, null, false);
        if (G.panel && G.panel !== last) stops.push(G.panel);
        last = G.panel;
        if (G.mode === 'intro') (key('Enter'), adv(3, null, false), key('Enter', 1));
      }
      out.push([G.sim.enemies.find((e) => e.master).k, stops.join(), document.querySelector('#ban').innerText]);
      Object.assign(G.sim.p, { hp: 1, inv: 0, st: 'free', saved: 9 });
      G.sim.damage(500, 0, false);
      for (let i = 0; i < 60 && G.at !== 'dead'; i++) adv(5, null, false);
      document.querySelector('#b-retry').click();
      adv(40, null, false);
    }
    return out;
  });
  ok('getting up again goes straight on, and they say so while it does', fall[0][1] === 'minfo' && fall[1][0] === 'onion' && fall[1][1] === '' && /sets me off/.test(fall[1][2]), fall); // prettier-ignore
  ok('and the third time whoever lives there has come back', fall[2][0] !== 'onion', fall[2]);
  // the pool, with somebody by it
  const pool = await p.evaluate(() => {
    const G = __ets;
    G.goto(1, 0);
    G.run.wide = undefined;
    G.sim.waves = [];
    G.sim.clearField();
    G.sim.state = 'clear';
    G.run.door = 'pool';
    G.sim.p.hp = 20;
    G.redo();
    const stops = [];
    let last = null;
    for (let i = 0; i < 120 && G.panel !== 'doors'; i++) {
      adv(4, null, false);
      if (G.panel && G.panel !== last) stops.push(G.panel);
      last = G.panel;
      if (G.panel === 'reward') document.querySelector('#rw .pick').click();
    }
    return [
      [...stops, G.panel],
      (document.querySelector('#doors .pacesaid') || {}).textContent,
      G.store.get().led.pacemet.saw,
      G.sim.p.hp,
    ];
  });
  ok('a pool heals you and asks which way, and what was there is written over the ways', pool[0].at(-1) === 'doors' && !pool[0].includes('cards') && /watering can/.test(pool[1]) && pool[2].grower === 1 && pool[3] > 60, pool); // prettier-ignore
  // coming home
  const q = await open(b, { save: SAVE(3) });
  const home = await q.evaluate(() => {
    const G = __ets;
    G.goto(1, 2);
    adv(30, null, false);
    Object.assign(G.run.deeds, { kill: 9, eat: 4, parry: 3 });
    G.home({ from: 'left' });
    const stops = [];
    let last = null;
    for (let i = 0; i < 160 && !(G.mode === 'shore' && i > 60); i++) {
      adv(5, null, false);
      if (G.at && G.at !== last) stops.push(G.at);
      last = G.at;
      if (G.at === 'results') document.querySelector('#b-on').click();
    }
    const t = G.shore.things.find((k) => k.id === 'pacehouse');
    if (t) (Object.assign(G.sim.p, { x: t.x * 0.9, z: t.z * 0.9 }), t.use(), adv(20, null, false));
    return [stops, document.querySelector('#sh-name').innerText, !!t, G.panel, G.store.get().led.pacemet];
  });
  ok('home is one page and then the sand', home[0].join() === 'results' && home[1].length > 12, home);
  ok('there is a house in the water, and it can be looked at', home[2] && home[3] === 'talk' && home[4].saw.house === 1, home);
  const after = await q.evaluate(() => {
    const G = __ets,
      L = G.store.get().led;
    G.store.set({ led: { ...L, pacemet: { ...L.pacemet, met: { house: 1 } } } });
    G.shore.build();
    return G.shore.things.some((k) => k.id === 'pacehouse');
  });
  ok('until she has been to see you', !after);
}
if (part('life')) {
  // Two people, from the first launch to twenty minutes past where a first ending usually is. What is asked is well inside what it comes to
  // (see the table at the end of test/whole.mjs), because luck is large
  let file = process.env.LIFE;
  if (!file) {
    file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ets-life-')), 'life.json');
    const r = spawnSync(process.execPath, [new URL('./whole.mjs', import.meta.url).pathname, 'new,ok', '1.25', '1'], { env: { ...process.env, OUT: file, WALL: String(900 * +(process.env.SLOW || 1)), PART: '' }, encoding: 'utf8' }); // prettier-ignore
    if (r.status) console.log(r.stderr.slice(-400));
  }
  for (const { skill, L } of JSON.parse(fs.readFileSync(file, 'utf8'))) {
    const end = Math.min(...Object.values(L.ends), L.T),
      fought = P.LATE.filter((k) => (L.first['master met: ' + k] || { T: 1e9 }).T <= end),
      seen = P.LATE.filter((k) => (L.first['glimpsed: ' + k] || { T: 1e9 }).T <= end || fought.includes(k)),
      T = [0, ...Object.entries(L.first).filter(([k]) => !/^(used|door seen|panel)/.test(k)).map(([, v]) => v.T), L.T].sort((a, b) => a - b), // prettier-ignore
      dry = Math.max(...T.slice(1).map((t, i) => t - T[i])) / 60;
    ok(`${skill}: two of the late ones fought by the first ending, and another one seen`, fought.length >= 2 && seen.length >= 3, [fought.join(' '), seen.join(' '), Math.round(end / 60) + ' min']); // prettier-ignore
    ok(`${skill}: never ten minutes with nothing new`, dry < 10, dry.toFixed(1));
    ok(`${skill}: reading is under half of it`, L.read / L.T < 0.47, (L.read / L.T).toFixed(2));
    ok(`${skill}: and nothing broke`, !(L.broke || []).length, L.broke);
  }
}
void errs;
if (b) await done(b);
else await done();
