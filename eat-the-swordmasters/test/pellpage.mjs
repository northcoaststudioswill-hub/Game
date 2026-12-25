// Pell in the real page: found by knocking and not before, the first minute, whole climbs by a bot, falling over everywhere, leaving and
// coming back at every kind of place, both ways it ends, everything at home, phones, and nobody else's save touched by any of it.
import { launch, open, ok, done, part, until } from './lib.mjs';
import { STEPS } from '../src/unfold.js';
import { createRequire } from 'module';
const { build } = createRequire(import.meta.url)('esbuild');
const root = new URL('..', import.meta.url).pathname,
  hands = (await build({ stdin: { contents: `import { hands, SKILL, rng } from './test/pellbot.mjs'; window.__pb = { hands, SKILL, rng };`, resolveDir: root }, bundle: true, format: 'iife', write: false, define: { 'process.argv': '[]' } })).outputFiles[0].text; // prettier-ignore
const M = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first'],
  mets = Object.fromEntries(M.map((k) => [k, { ate: 2, spared: 1 }]));
export const LATE = (pellrun, o = {}) => ({
  tutDone: 1,
  ends: { school: 1, eater: 1 },
  opt: { diff: 'swim' },
  shore: { hunts: 30, day: 30, said: {} },
  led: { m: mets, blades: ['drowned', 'needle', 'penance'], blade: 'needle', pell: { n: 6, how: 'cut' }, deeds: { hunt: 30, cut: 2000, heavy: 500, parry: 300, slip: 120, tech: 200, tech_abbot: 40, floor: 5 }, tale: { v: 1, open: { bite: 0, student: 2, chair: 4, water: 8, night: 20 }, shut: { bite: 2 }, arc: { pell: { i: 4, st: '', w: { back: 1 }, end: 'back', day: 1, n: 0 } } }, pace: { v: 1, rooms: 200, homes: 30, all: 1, open: Object.fromEntries(STEPS.filter((s) => s.id !== 'pellrun').map((s) => [s.id, 9])), last: 1 }, lastHunt: { eaten: ['reed', 'cook'] }, ...(pellrun ? { pellrun } : {}), ...o.led }, // prettier-ignore
  ...o.save,
});
export const KNOWN = (o = {}) => ({ v: 1, n: 3, taught: 1, told: { weather: 1, wet: 1, excuse: 1, post: 1, three: 1 }, buttons: 12, caught: { reed: 3, rush: 9, stilt: 2, cook: 1 }, met: { reed: { n: 2, kept: 1, back: 1 }, cook: { n: 1, kept: 0, back: 1 } }, wets: 3, ...o }); // prettier-ignore
// plays whatever is in front of it. o: { skill, keep, end, until, max: how many turns, die: fall over in each room once }
const PLAY = async (o) => {
  const G = window.__ets,
    P = G.pell,
    R = __pb.rng(o.seed || 5),
    seen = [],
    S = __pb.SKILL[o.skill || 'good'],
    note = (k) => seen[seen.length - 1] !== k && seen.push(k);
  let h = null,
    of = null,
    died = {},
    stuck = 0,
    sig = '';
  window.__etsBot = (sim) => {
    if (of !== sim || (h && h.w !== sim.waves)) ((of = sim), (h = __pb.hands(sim, S, R)), (h.w = sim.waves));
    if (o.idle) return { mx: 0, mz: 0, aim: null, guard: false, atkH: false };
    return h();
  };
  const t0 = performance.now();
  for (let i = 0; i < (o.max || 4000); i++) {
    if (performance.now() - t0 > (o.ms || 50000))
      return { seen, end: 'time', at: P.run && [P.run.floor, P.run.room, P.run.door], mode: G.mode, panel: G.at };
    const run = P.run,
      p = G.at,
      m = G.mode;
    if (o.until && new Function('G', 'P', 'return ' + o.until)(G, P)) return { seen, end: 'until' };
    const k = [m, p, run && run.floor, run && run.room, Math.round(G.sim.t)].join();
    stuck = k === sig ? stuck + 1 : 0;
    sig = k;
    if (stuck > 300) return { seen, end: 'stuck', mode: m, panel: p, at: run && [run.floor, run.room, run.door] };
    if (m === 'fight' && !p) {
      note(
        `fight:${run.floor}.${run.room}${G.sim.enemies.some((e) => e.k === 'slimy') ? ':wet' : G.sim.enemies.some((e) => e.master) ? ':' + G.sim.enemies.find((e) => e.master).k : ''}`,
      );
      if (o.die) {
        const at = run.floor + '.' + run.room;
        if (!died[at] && G.sim.t > 2)
          ((died[at] = 1), (G.sim.p.pell.button = 0), (G.sim.p.hp = 1), (G.sim.p.inv = 0), G.sim.damage(50, 0, false));
      }
      if (o.fast)
        for (const e of G.sim.enemies)
          if (!e.plFast && e.spawnT <= 0) ((e.plFast = 1), (e.hp = Math.min(e.hp, e.max * o.fast)), (e.phase = 3));
      adv(o.step || 30, null, false);
      continue;
    }
    if (p) note(p + (p === 'meet' ? ':' + document.getElementById('mt-n').textContent : ''));
    const q = (s) => document.querySelector(`#${p} ${s}`),
      any = [...document.querySelectorAll(`#${p} button`)].filter((b) => b.offsetParent && !b.disabled);
    if (p === 'cards') document.getElementById('card-b').click();
    else if (p === 'minfo') adv(60, null, false);
    else if (p === 'choice') (o.keep ? document.getElementById('ch-eat') : document.getElementById('ch-sp')).click();
    else if (p === 'meet') {
      const L = [...document.querySelectorAll('#mt-o .opt')];
      if (document.getElementById('mt-n').textContent === 'It is still holding it out') L[o.end === 'click' ? 0 : 1].click();
      else L[(R() * L.length) | 0].click();
    } else if (p === 'reward' || p === 'doors')
      // whoever is on the handrail is only met by somebody who goes and looks
      (any.find((b) => /handrail is wet/.test(b.textContent)) || any[(R() * Math.min(3, any.length)) | 0]).click();
    else if (p === 'dead') document.getElementById('b-retry').click();
    else if (p === 'ending') {
      note('end:' + document.getElementById('mn-t').textContent);
      document.getElementById('b-end').click();
    } else if (p === 'results') document.getElementById('b-on').click();
    else if (p === 'plcamp') return { seen, end: 'camp' };
    adv(24, null, false);
  }
  return { seen, end: 'max', mode: G.mode, panel: G.at };
};
const b = await launch();
const go = async (save, o = {}) => {
  const p = await open(b, { save, ...o });
  await p.addScriptTag({ content: hands });
  return p;
};
const L = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('eat-the-swordmasters.v1')).led.pellrun || null);
const shut = (p) => p.evaluate(() => [__ets.mode, __ets.at]);

if (part('find')) {
  // before Pell has been met a time or two, there is nothing there
  let p = await go({ tutDone: 1, ends: { school: 1 }, led: { m: mets, blades: ['drowned'], pell: { n: 1 }, deeds: { hunt: 6 }, pace: { v: 1, rooms: 60, homes: 8, all: 3, open: {}, last: 1 } } }); // prettier-ignore
  const early = await p.evaluate(() => {
    __ets.home({ from: 'new' });
    adv(90);
    return [__ets.mode, __ets.shore.things.some((t) => t.id === 'pellrun'), __ets.front.modes.some((m) => m.id === 'pell')];
  });
  ok('early on, nobody meets it', early[0] === 'shore' && !early[1] && !early[2], early);
  p = await go(LATE(null));
  const late = await p.evaluate(() => {
    const G = __ets;
    const title = G.front.modes.some((m) => m.id === 'pell');
    G.home({ from: 'left' });
    adv(120);
    for (let i = 0; i < 40 && G.at; i++) (document.querySelector(`#${G.panel} button`).click(), adv(40));
    const open = G.unfold.pace.open.pellrun != null,
      T = G.shore.things.find((t) => t.id === 'pellrun');
    return { title, open, there: !!T, desc: T && T.desc(), verb: T && T.verb(), was: JSON.stringify(localStorage).length };
  });
  ok('late on, a scabbard has been put out to air, and nobody says so', late.there && late.open && !late.title, late);
  const knock = await p.evaluate(() => {
    const G = __ets,
      T = G.shore.things.find((t) => t.id === 'pellrun');
    T.use();
    adv(200);
    const one = T.desc();
    T.use();
    adv(20);
    T.use();
    adv(20);
    const two = [G.mode, T.desc()];
    T.use();
    adv(120);
    return { one, two, panel: G.at, name: document.getElementById('card-t').textContent, on: G.pell.on };
  });
  ok('one knock is only a knock', /light on/.test(knock.one), knock.one);
  ok('three, and it opens', knock.on && knock.panel === 'cards' && knock.name === 'The Weather', knock);
  // the whole of the first page, and then the lesson, with somebody who has never done it
  const r = await p.evaluate(PLAY, { until: `G.mode==='fight'&&P.tut`, max: 200 });
  ok('the first page ends in the first lesson', r.end === 'until', r);
  const les = await p.evaluate(() => {
    const G = __ets,
      out = [],
      t0 = G.sim.t;
    let n = 0;
    const press = (k, q = {}) => ({
      mx: 0,
      mz: 0,
      aim: null,
      atk: false,
      atkH: false,
      dash: false,
      tech: false,
      guard: false,
      guardP: false,
      ...q,
      ...(k ? { [k]: true } : {}),
    });
    let hold = 0;
    window.__etsBot = (s) => {
      const T = G.pell.tut,
        e = s.enemies[0];
      if (!T) return press();
      if (out[out.length - 1] !== T.id) out.push(T.id);
      if (T.ok) return press();
      n++;
      if (T.id === 'move') return press(null, { mx: 1 });
      if (T.id === 'catch' && e.st === 'glint' && s.glint - e.t < 0.09 && s.p.st === 'free')
        return press('guardP', { guard: true });
      if (T.id === 'draw' && n % 40 === 0) return press('atk');
      if (T.id === 'still') {
        if (s.p.st === 'free' && s.p.pl.b && !hold) return ((hold = s.t + 1), press('atk', { atkH: true }));
        if (hold && s.t < hold) return press(null, { atkH: true });
        hold = 0;
      }
      if (T.id === 'click' && n % 40 === 0) return press('tech');
      if (T.id === 'hop' && e.st === 'glint' && s.glint - e.t < 0.14 && s.p.st === 'free') return press('dash', { dashTo: 1.57 });
      return press();
    };
    for (let i = 0; i < 240 && G.pell.tut; i++) adv(15, null, false);
    adv(120, null, false);
    return { out, sec: Math.round(n / 60), tut: !!G.pell.tut, mode: G.mode, run: !!G.pell.run, words: 0, t0 };
  });
  ok('the first lesson: hop, catch, draw, still, click, hop over', les.out.join() === 'move,catch,draw,still,click,hop' && !les.tut && les.run, les); // prettier-ignore
  ok('and it is over in a minute', les.sec < 60, les.sec);
  const s = await L(p);
  ok('it is written down', s.taught === 1 && s.told.weather === 1 && !!s.run, s && Object.keys(s));
}

if (part('climb')) {
  // all of it, by somebody who can play, both ways that it can go
  for (const end of ['knock', 'click']) {
    const p = await go({ ...LATE(KNOWN()), run: { v: 2, floor: 2, room: 1, seats: ['reed', 'cook', 'thread', 'moth', 'first'], eaten: ['reed'], spared: ['cook'], door: 'hunt', diff: 'swim', deeds: {}, p: { hp: 61, max: 100, techs: ['cut', 'reed'], tech: 'reed', mut: { long: 1 }, lesson: { cook: 1 }, blade: 'needle' } } }); // prettier-ignore
    const was = await p.evaluate(() => JSON.stringify(__ets.store.get().run));
    await p.evaluate(() => (__ets.pell.enter('x'), adv(90), __ets.pell.set(), adv(60)));
    const all = [];
    let r;
    for (let i = 0; i < 12; i++) {
      r = await p.evaluate(PLAY, { skill: 'good', fast: 0.5, keep: end === 'click', end, ms: 25000, seed: 3 + i });
      all.push(...r.seen);
      if (r.end !== 'time') break;
    }
    ok(`${end}: from the bottom to the top and home again`, r.end === 'camp' && all.some((k) => /^end:/.test(k)), {
      ...r,
      seen: all.slice(-14),
    });
    ok(`${end}: five people, and the wet one on the way and at the top`, new Set(all.filter((k) => /^fight:\d\.\d:(?!wet)/.test(k))).size >= 5 && all.filter((k) => /wet/.test(k)).length >= 2, all.filter((k) => /:.*:/.test(k))); // prettier-ignore
    const s = await L(p);
    ok(`${end}: kept for good`, s.won === 1 && s.ends[end] === 1 && !s.run && s.buttons > 12 && Object.keys(s.caught).length > 6, { won: s.won, ends: s.ends, b: s.buttons, c: Object.keys(s.caught).length }); // prettier-ignore
    ok(`${end}: a hunt in progress is just as it was`, (await p.evaluate(() => JSON.stringify(__ets.store.get().run))) === was);
    const back = await p.evaluate(() => {
      const G = __ets;
      document.querySelector('[data-pl=out]').click();
      adv(150);
      return { mode: G.mode, on: G.pell.on, body: !!G.you.goo, cut: document.getElementById('t-gd').textContent, eat: document.querySelector('#ch-eat b').textContent, pr: document.body.dataset.pellrun || '' }; // prettier-ignore
    });
    ok(`${end}: and out again, wet, with a sword`, back.mode === 'shore' && !back.on && back.body && back.cut === 'Parry' && back.eat === 'Eat' && !back.pr, back); // prettier-ignore
  }
}

if (part('badly')) {
  // fall over in every room there is, and get up, and carry on
  const p = await go(LATE(KNOWN({ n: 6 })));
  await p.evaluate(() => (__ets.pell.enter('x'), adv(90), __ets.pell.set(), adv(60)));
  const all = [];
  let r;
  for (let i = 0; i < 12; i++) {
    r = await p.evaluate(PLAY, { skill: 'good', fast: 0.35, die: 1, end: 'knock', ms: 25000, seed: 30 + i });
    all.push(...r.seen);
    if (r.end !== 'time') break;
  }
  ok('falling over once in every room', r.end === 'camp' && all.filter((k) => k === 'dead').length >= 12, { end: r.end, at: r.at, fell: all.filter((k) => k === 'dead').length, tail: all.slice(-6) }); // prettier-ignore
  // somebody who does nothing at all, and goes home
  const q = await go(LATE(KNOWN()));
  await q.evaluate(() => (__ets.pell.enter('x'), adv(90), __ets.pell.set(), adv(60)));
  // not in the long grass, where nobody would ever find them
  await q.evaluate(() => ((__ets.pell.run.at = { key: 0, g: null }), __ets.pell.floorOr(), adv(30)));
  const idle = await q.evaluate(PLAY, { idle: 1, until: `G.at==='dead'&&P.run.fell>=4`, ms: 40000 });
  const easy = await q.evaluate(() => [document.getElementById('b-easy').hidden, document.getElementById('dead-p').textContent]);
  ok('doing nothing: they fall, and are offered a hand', idle.end === 'until' && !easy[0], { ...idle, easy });
  const home = await q.evaluate(() => {
    document.getElementById('b-dquit').click();
    const went = pastResults();
    adv(120);
    for (let i = 0; i < 12 && __ets.at === 'cards'; i++) (document.getElementById('card-b').click(), adv(40));
    return [__ets.at, !!__ets.pell.saved, went];
  });
  ok('and going home from there is the end of that climb', home[0] === 'plcamp' && !home[1] && home[2], home);
  const s = await L(q);
  ok('which counts for something', s.n === 4 && s.by, { n: s.n, by: s.by });
}

if (part('leave')) {
  // left and picked up again at every kind of place
  const p = await go(LATE(KNOWN()));
  const r = await p.evaluate(async () => {
    const G = __ets,
      P = G.pell,
      out = [];
    P.enter('x');
    adv(90);
    P.set();
    adv(60);
    for (const [f, r, door] of [
      [0, 1, 'pl_stairs'],
      [1, 0, 'pl_stairs'],
      [1, 2, 'pl_crowd'],
      [2, 3, 'pl_stone'],
      [2, 1, 'pl_line'],
      [3, 1, 'pl_box'],
      [1, 1, 'pl_knock'],
      [2, 2, 'pl_basket'],
      [3, 4, 'pl_stairs'],
      [4, 0, 'pl_stairs'],
      [4, 1, 'pl_stairs'],
      [4, 2, 'pl_stairs'],
    ]) {
      // prettier-ignore
      Object.assign(P.run, { floor: f, room: r, door, fell: 0 });
      P.floorOr();
      adv(60, null, false);
      const was = [G.mode, G.at, G.sim.enemies.length > 0];
      G.toTitle();
      adv(90, null, false);
      const t = G.mode;
      G.front.modes.find((m) => m.id === 'pell').go();
      adv(120, null, false);
      for (let i = 0; i < 12 && G.at === 'cards'; i++) (document.getElementById('card-b').click(), adv(40, null, false));
      const on = document.querySelector('[data-pl=on]');
      if (!on) {
        out.push([f, r, door, 'no way on', G.at, t]);
        P.set();
        adv(60);
        continue;
      }
      on.click();
      adv(90, null, false);
      const now = [G.mode, G.at, G.sim.enemies.length > 0];
      if (now.join() !== was.join() || P.run.floor !== f || P.run.room !== r)
        out.push([f, r, door, was, now, P.run.floor, P.run.room]);
      if (G.at) (G.at === 'cards' && document.getElementById('card-b').click(), adv(30, null, false));
    }
    return out;
  });
  ok('left at twelve kinds of place, and found again', !r.length, r);
  // damage: whatever is in there, it starts
  const junk = [null, 5, 'x', [], { v: 1, n: 'a', caught: { nobody: 3, reed: 'x' }, met: { reed: 4, abbot: null }, last: { hook: 1, zz: 1 }, rack: 'nobody', told: 7 }, { v: 1, n: 2, taught: 1, told: { weather: 1 }, run: { v: 1, pellrun: 1, seats: ['reed'], floor: 99 } }, { v: 1, n: 2, taught: 1, told: { weather: 1, wet: 1, excuse: 1, post: 1 }, run: { v: 1, pellrun: 1, seats: ['reed', 'cook', 'thread', 'moth', 'first'], floor: 2, room: 77, door: 'zz', p: { hp: -4, max: 'x', pell: { has: { felt: 1, zz: 1 }, kept: ['reed', 'zz'], fold: 3 } }, prints: 'x', way: null, you: 3 } }]; // prettier-ignore
  let bad = [];
  for (const j of junk) {
    const q = await go(LATE(j));
    const o = await q.evaluate(async () => {
      const G = __ets;
      try {
        G.pell.enter('x');
        adv(100, null, false);
        for (let i = 0; i < 30 && G.at === 'cards'; i++) (document.getElementById('card-b').click(), adv(40, null, false));
        const b = document.querySelector('[data-pl=on]') || document.querySelector('[data-pl=up]');
        if (b) (b.click(), adv(120, null, false));
        return [G.mode, G.at, !!(G.pell.run && G.pell.run.seats)];
      } catch (e) {
        return String(e.stack).slice(0, 300);
      }
    });
    if (typeof o === 'string' || !o[2]) bad.push([JSON.stringify(j).slice(0, 60), o]);
  }
  ok('damaged saves start', !bad.length, bad);
}

if (part('home')) {
  const p = await go(LATE(KNOWN({ buttons: 60, n: 9 })));
  const r = await p.evaluate(() => {
    const G = __ets,
      P = G.pell,
      $ = (s) => document.querySelector(s),
      out = {};
    P.enter('x');
    adv(100);
    for (let i = 0; i < 20 && G.at === 'cards'; i++) (document.getElementById('card-b').click(), adv(60));
    out.camp = G.at;
    $('[data-pl=basket]').click();
    adv(4);
    let n = 0;
    for (let i = 0; i < 20; i++) {
      const b = [...document.querySelectorAll('[data-buy]')].find((q) => !q.disabled);
      if (!b) break;
      b.click();
      n++;
      adv(2);
    }
    out.bought = n;
    out.left = P.L.buttons;
    $('#pl-back').click();
    adv(4);
    $('[data-pl=rack]').click();
    adv(4);
    $('[data-rack=reed]').click();
    adv(4);
    out.rack = P.L.rack;
    $('#pl-back').click();
    adv(4);
    $('[data-pl=window]').click();
    adv(4);
    $('[data-page=weather]').click();
    adv(60);
    out.told = [G.at, document.getElementById('card-t').textContent];
    for (let i = 0; i < 20 && G.at === 'cards'; i++) (document.getElementById('card-b').click(), adv(60));
    out.again = G.at;
    $('[data-pl=post]').click();
    adv(4);
    $('[data-post=reed]').click();
    adv(90, null, false);
    out.post = [G.mode, G.at, G.sim.enemies[0] && G.sim.enemies[0].k];
    G.endIntro();
    adv(30, null, false);
    G.sim.enemies[0].hp = 1;
    G.sim.p.inv = 9;
    G.sim.hurt(G.sim.enemies[0], 50, 0, 0, 'tech');
    adv(300, null, false);
    out.home = G.at;
    out.n = P.L.n;
    $('[data-pl=up]').click();
    adv(90, null, false);
    const q = G.sim.p;
    out.start = { max: q.max, b: q.pl.b && q.pl.b.k, has: Object.keys(q.pell.has).length, button: q.pell.button };
    return out;
  });
  ok('everything in the basket can be bought, once', r.bought >= 8 && r.left < 20, [r.bought, r.left]);
  ok('the window tells it again', r.told[1] === 'The Weather' && r.again === 'plcamp', r.told);
  ok('the post is anybody you like, and nothing comes of it', r.post[2] === 'reed' && r.home === 'plcamp' && r.n === 9, [
    r.post,
    r.home,
    r.n,
  ]);
  ok(
    'and all of it is there when you set out',
    r.start.max > 110 && r.start.b === 'reed' && r.start.has >= 1 && r.start.button === 1,
    r.start,
  );
}

if (part('again')) {
  // it is written down like anybody else's: see that again, and the book on the shore
  const p = await go(LATE(KNOWN()));
  const r = await p.evaluate(() => {
    const G = __ets,
      P = G.pell,
      out = {};
    G.ring.set({ has: { ...G.ring.g.has, ring: 1, book: 1, trials: 1, album: 1 } });
    P.enter('x');
    adv(100, null, false);
    for (let i = 0; i < 20 && G.at === 'cards'; i++) (document.getElementById('card-b').click(), adv(60, null, false));
    P.set();
    adv(60, null, false);
    P.run.room = 3;
    P.sim.p.whet = 30; // very sharp indeed, from before it starts, so that it is not a long one
    P.floorOr();
    adv(30, null, false);
    G.endIntro();
    out.own = [!G.first.c.mine()];
    const h = __pb.hands(G.sim, __pb.SKILL.good, __pb.rng(4));
    window.__etsBot = () => h();
    let i = 0;
    for (; i < 900 && G.mode !== 'choice'; i++) adv(10, null, false);
    adv(30, null, false);
    window.__etsBot = null;
    const b = document.getElementById('ch-see');
    out.mode = [G.mode, G.at, !!b && !b.hidden];
    out.last = G.ring.last && [G.ring.last.s.p.pell != null, G.ring.last.s.a[0]];
    G.ring.peek();
    adv(60, null, false);
    out.peek = [!!G.ring.on, !!G.you.isPell, G.sim !== P.sim, !!G.sim.pellrun];
    adv(500, null, false);
    out.back = [!!G.ring.on, G.mode, G.at, G.sim === P.sim, !!G.you.isPell];
    if (G.ring.on)
      (G.ring.show.leave(), adv(20, null, false), (out.back = [!!G.ring.on, G.mode, G.at, G.sim === P.sim, !!G.you.isPell]));
    document.getElementById('ch-sp').click();
    adv(120, null, false);
    out.on = [G.at, P.run.spared.length];
    out.book = G.ring.book.recent.length;
    P.back('left');
    adv(90, null, false);
    for (let j = 0; j < 20 && G.at === 'cards'; j++) (document.getElementById('card-b').click(), adv(60, null, false));
    P.out();
    adv(120, null, false);
    // and from the book, on the shore, when you are somebody else
    const d = G.ring.last;
    G.ring.show.open(d, { name: 'x' });
    adv(120, null, false);
    out.shore = [!!G.you.isPell, G.pell.on, !!G.sim.pellrun];
    G.ring.show.leave();
    adv(150, null, false);
    out.wet = [!!G.you.goo, G.mode];
    return out;
  });
  ok(
    'see that again, as you',
    r.mode[2] && r.last && r.last[0] && r.peek.every(Boolean) && !r.back[0] && r.back[3] && r.back[4],
    r,
  );
  ok('and on with it afterwards', r.on[1] === 1);
  ok('nobody tells Pell how to do what Pell does not do', r.own[0]);
  ok(
    'it is in the book, and can be watched by somebody wet',
    r.book >= 1 && r.shore[0] && !r.shore[1] && r.shore[2] && r.wet[0],
    [r.book, r.shore, r.wet],
  );
}

if (part('phone')) {
  for (const [w, h] of [
    [390, 844],
    [740, 360],
    [1280, 720],
  ]) {
    // prettier-ignore
    const p = await go(LATE(KNOWN({ buttons: 40 })), { viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000 });
    const r = await p.evaluate(async () => {
      const G = __ets,
        P = G.pell,
        bad = [],
        small = (w) => {
          const p = document.getElementById(G.panel);
          if (!p) return;
          document.getAnimations().forEach((a) => a.effect.getTiming().iterations !== Infinity && a.finish()); // it has slid in
          for (const b of p.querySelectorAll('button')) {
            if (!b.offsetParent) continue;
            const r = b.getBoundingClientRect();
            if (r.height < 43.5 || r.width < 43.5)
              bad.push([w, b.textContent.slice(0, 20), Math.round(r.width), Math.round(r.height)]);
            if ((r.left < -1 || r.right > innerWidth + 1) && !b.closest('#mn-tabs'))
              bad.push([w, 'off the side', b.textContent.slice(0, 20)]);
          }
          for (const e of p.querySelectorAll('span,p,b,small,em,i')) if (e.offsetParent && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12.9) bad.push([w, 'small print', e.textContent.slice(0, 24)]); // prettier-ignore
          const f = [...p.querySelectorAll('button')].filter((b) => b.offsetParent)[0],
            r = f && f.getBoundingClientRect();
          if (r && (r.top < -1 || r.bottom > innerHeight + 1))
            bad.push([w, 'first button off the screen', Math.round(r.top), Math.round(r.bottom)]);
        };
      P.enter('x');
      adv(100);
      small('camp');
      for (const k of ['basket', 'rack', 'post', 'window']) {
        document.querySelector(`[data-pl=${k}]`).click();
        adv(3);
        small(k);
        document.getElementById('pl-back').click();
        adv(3);
      }
      P.set();
      adv(80);
      const hud = document.getElementById('plhud').getBoundingClientRect(),
        T = ['t-atk', 't-gd', 't-da', 't-te'].map((k) => document.getElementById(k).textContent);
      if (hud.width < 60) bad.push(['no hud', hud.width]);
      G.sim.plPut('rush', 2);
      adv(16);
      const T2 = document.getElementById('t-atk').textContent;
      P.pick(false, 'Something useful', () => {});
      adv(30);
      small('pick');
      P.run.floor = 1;
      P.doors();
      adv(30);
      small('doors');
      return { bad, T, T2 };
    });
    ok(`${w}x${h}: everything fits, and can be touched`, !r.bad.length, r.bad.slice(0, 5));
    if (w < 1000)
      ok(`${w}x${h}: the buttons say what they do`, r.T.join() === 'Strap,Catch,Hop,Knock' && r.T2 === 'Draw', [r.T, r.T2]);
  }
}
void shut;
void until;
await done(b);
