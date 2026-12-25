// The menus in the middle of the game, in the real page: stopping and going on again at any moment of every mode and by every kind of hand, with the fight
// exactly as it was; leaving from anywhere; falling, and Again; how it went, after every kind of end, once; the stair, the shore, and whether it all fits.
//   PART=stop,hands,leave,fall,over,map,shore,fits node test/held.mjs
import { launch, open, ok, done, part } from './lib.mjs';
import { check } from '../src/replay.js';
import { ENEMIES, MASTERS } from '../src/data.js';
import '../src/save.js'; // which brings everybody else into the tables
import '../src/upperdata.js';
import '../src/widedata.js';
const b = await launch(),
  ALL = 'reed abbot cook puppet thread lamp first toad moth horse pen house'.split(' '),
  IDEAS = 'shell pool whet kin elite stranger fork t_sand pell sword early wants road pellrun leve finds wear wpiece wlong werrands marks special tides rush clues upper'.split(' '), // prettier-ignore
  // somebody who has all of it
  LATE = () => ({
    tutDone: 1,
    ends: { school: 1, eater: 1, tide: 1 },
    led: {
      blades: ['drowned', 'needle', 'penance'],
      blade: 'needle',
      m: Object.fromEntries(ALL.map((k, i) => [k, { ate: i % 2, spared: 1 }])),
      deeds: { hunt: 20, won: 3, kill: 300, parry: 200, died: 20, floor: 5, streak: 9, heldfell_1_1: 3, heldfell_1_3: 5 },
      best: 1000,
      rush: 500,
      pell: { n: 6 },
      mast: { needle: { n: 90, lv: 3 } },
      tide: { v: 1, best: 2, done: 1, open: 1, heard: { pool: 1, chair: 1, elder: 1 } },
      pace: { v: 1, rooms: 300, homes: 30, all: 3, last: 1, open: Object.fromEntries(IDEAS.map((k) => [k, 1])) },
      upper: { v: 1, up: 1, top: 1, ends: {}, met: {} },
      ring: { v: 1, n: 9, has: { ring: 1, trials: 1, book: 1, album: 1, table: 1, two: 1 } },
      road: { n: 2, done: 1, asked: 1 },
      pellrun: {
        v: 1,
        n: 2,
        taught: 1,
        told: { weather: 1, wet: 1, excuse: 1, post: 1 },
        met: {},
        caught: {},
        last: {},
        ends: {},
      },
    },
    shore: { v: 1, day: 30, hunts: 30, home: Object.fromEntries(ALL.map((k) => [k, 1])), seen: {}, said: Object.fromEntries(ALL.map((k) => [k, { s: [0, 1, 2, 3, 4, 5], on: {}, day: 0, rday: 0, small: 0 }])), mem: {}, stir: 0 }, // prettier-ignore
  });
// ---------------------------------------------------------------- what every part uses, in the page
const KIT = () => {
  const G = __ets,
    $ = (s) => document.querySelector(s);
  // everything about a fight that a fight is made of, all the way down. Not what is written down about it, and not what is only for looking at
  window.whole = () => {
    G.ring.c.unhold();
    const seen = new Map();
    return JSON.stringify(G.sim, (k, v) => {
      if (['tape', 'ev', 'stats', 'hunter', 'T'].includes(k) || typeof v === 'function') return undefined;
      if (v && typeof v === 'object') {
        if (seen.has(v)) return '#' + seen.get(v);
        seen.set(v, seen.size);
      }
      return v;
    });
  };
  window.until = (f, n = 900) => {
    for (let i = 0; i < n; i += 5) {
      if (f()) return true;
      adv(5, null, false);
    }
    return !!f();
  };
  const cards = () => G.panel === 'cards' && (G.tale.finish(), $('#card-b').click());
  window.fighting = () => until(() => (cards(), G.mode === 'intro' && G.endIntro(), G.mode === 'fight' && !G.panel));
  window.die = () => {
    G.sim.p.saved = 1;
    G.sim.p.mut.hearts = 0;
    for (let i = 0; i < 60 && G.sim.state === 'fight'; i++) {
      G.sim.p.perk = {};
      if (G.sim.p.pell) G.sim.p.pell.button = 0;
      Object.assign(G.sim.p, { hp: 1, inv: 0 });
      if (G.sim.p.st !== 'dead') G.sim.damage(9999, 0, false);
      adv(2, null, false);
    }
  };
  // out of whatever is going on, and back to a quiet shore
  window.away = () => {
    if (G.ring.on) G.ring.close();
    G.mode !== 'title' && G.toTitle();
    until(() => G.mode === 'title');
    G.home({ from: 'new' });
    until(() => G.mode === 'shore' && G.shore.on);
  };
  // through whatever there is to grow and to read before the first fight
  const grown = () => {
    for (let i = 0; i < 90 && !(G.mode === 'fight' && !G.panel); i++) {
      if (G.panel === 'reward' || G.panel === 'fuse') $(`#${G.panel} :is(.pick, #fu-b)`).click();
      cards();
      if (G.mode === 'intro') G.endIntro();
      adv(20, null, false);
    }
  };
  const road = () => {
    away();
    G.coast.pick0 = {};
    G.shore.up('road', 1);
    until(() => (cards(), G.at === 'road'));
  };
  // every place there is to be stopped in: how to get there
  window.WAYS = {
    hunt: () => (G.pell.on && away(), G.goto(1, 1, ['reed']), fighting()),
    'the first room': () => (G.goto(0, 0), fighting()),
    'a master': () => (G.goto(1, 3, ['reed'], ['reed', 'cook', 'thread', 'lamp', 'first']), fighting()),
    'the chair': () => (G.goto(4, 1, ['reed', 'abbot']), fighting()),
    'five courses': () => (away(), G.shore.up('rush', 1), grown(), fighting()), // and past whoever is saying who they are: nobody can fall while they do
    coast: () => {
      road();
      const J = G.run.road,
        q = G.coast.R.chart(J).N.find((n) => n.kind === 'hunt');
      Object.assign(J, { at: q.id, path: [0, q.id], sea: q.c - 2 });
      G.coast.arrived();
      fighting();
    },
    'above the chair': () => (away(), G.shore.up('short', 1), grown()),
    'under the step': () => (away(), G.depths.under(false), fighting()),
    duel: () => (away(), G.ring.duel({ foes: ['reed', 'toad'], hard: 1 }), fighting()),
    trial: () => (away(), G.ring.trial('kitchen'), fighting()),
    practice: () => (away(), G.ring.drillWith('reed'), fighting()),
    'two people': () => (away(), (G.ring.duo.with = ['left', 'right']), (G.ring.duo.blade = ['drowned', 'needle']), G.ring.duo.start(), fighting()), // prettier-ignore
    'the long table': () => {
      away();
      G.ring.sitDown('needle');
      until(() => G.at === 'rt');
      G.ring.takeCard(G.ring.meal, 0);
      fighting();
    },
    'the student': () => (away(), G.kid.lesson('hit'), until(() => G.kid.L && G.mode === 'fight' && !G.panel)),
    pell: () => (away(), G.pell.enter('x'), until(() => G.at === 'plcamp'), G.pell.set(), fighting()),
    'being Pell, practising': () => (
      away(),
      G.pell.enter('x'),
      until(() => G.at === 'plcamp'),
      G.pell.practise('reed'),
      fighting()
    ),
    'the first minute': () => (away(), G.pell.enter('x'), until(() => G.at === 'plcamp'), G.pell.lesson(), fighting()),
    'the first lesson': () => (away(), G.held.x.lesson(), fighting()),
  };
  window.esc = () => (key('Escape'), adv(1, null, false), key('Escape', 1));
};
const page = async (o = {}) => {
  const p = await open(b, { save: LATE(), viewport: { width: 640, height: 360 }, ...o });
  await p.evaluate(KIT);
  return p;
};
const W = [
  'hunt', 'the first room', 'a master', 'the chair', 'five courses', 'coast', 'above the chair', 'under the step', 'duel', 'trial', 'practice', 'two people',
  'the long table', 'the student', 'pell', 'being Pell, practising', 'the first minute', 'the first lesson',
]; // prettier-ignore

// ---------------------------------------------------------------- stopped, and exactly as it was
for (const [name, L] of [
  ['stop', W.slice(0, 9)],
  ['stop2', W.slice(9).filter((w) => w !== 'practice')], // the yard stops on a page of its own: test/set.mjs, yard
])
  // prettier-ignore
  if (part(name)) {
    const p = await page(),
      bad = [],
      said = {};
    for (const w of L) {
      const r = await p.evaluate((w) => {
        const G = __ets,
          o = { bad: [] };
        WAYS[w]();
        o.at = [G.mode, G.panel];
        if (G.mode !== 'fight') return { ...o, bad: ['never got there'] };
        // at a dozen moments of it, some of them in the middle of a swing
        for (let i = 0; i < 12 && G.sim.state !== 'dead' && G.mode === 'fight'; i++) {
          G.sim.p.hp = G.sim.p.max;
          if (i % 3 === 0) G.I.inp.atk = true;
          if (i % 4 === 1) G.I.inp.guardP = true;
          adv(7 + i * 5, null, false);
          if (G.mode !== 'fight' || G.panel) break;
          const was = whole();
          G.I.inp.pause = true;
          adv(1, null, false);
          if (G.at !== 'held') return { ...o, bad: ['would not stop: ' + G.at] };
          if (!i) o.title = [...document.querySelectorAll('#mn-t,#mn-s,#mn-b .word')].map((e) => e.textContent);
          // somebody goes on pressing everything
          for (const c of ['KeyJ', 'KeyK', 'KeyQ', 'KeyL', 'KeyI']) (key(c), adv(2, null, false), key(c, 1));
          document.body.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }));
          const you = document.querySelector('#b-you');
          if (you && i % 2) (you.click(), adv(20, null, false), G.menu.back());
          const st = document.querySelector('#b-stair');
          if (st && i % 5 === 2) (st.click(), adv(20, null, false), G.menu.back());
          adv(30, null, false);
          if (whole() !== was) o.bad.push(`${i}: not as it was, while it was stopped`);
          document.querySelector('#b-res').click();
          if (whole() !== was) o.bad.push(`${i}: not as it was, afterwards`);
          if (G.panel || G.mode !== 'fight') o.bad.push(`${i}: did not go on: ${G.at}`);
          const t = G.sim.gt,
            s = G.sim.p.st;
          adv(1, null, false);
          if (G.sim.gt <= t && !G.sim.stop) o.bad.push(`${i}: the clock did not start`);
          if (G.sim.p.st !== s && s === 'free' && ['atk', 'dash', 'guard', 'wind'].includes(G.sim.p.st)) o.bad.push(`${i}: a press got through: ${G.sim.p.st}`);
        }
        return o;
      }, w); // prettier-ignore
      if (r.bad.length) bad.push([w, ...r.bad.slice(0, 3)]);
      said[w] = r.title;
    }
    ok(`stopped at a dozen moments of ${L.length} kinds of fight, and every one of them exactly as it was`, !bad.length, bad);
    const thin = L.filter((w) => !said[w] || !said[w][0] || !said[w][1] || !said[w].includes('Resume') || !said[w].some((t) => /^Leave/.test(t))); // prettier-ignore
    ok('each says where it is, and has a way on and a way out', !thin.length, thin.length ? thin.map((w) => [w, said[w]]) : Object.values(said).map((t) => t && t[0]).join(' / ')); // prettier-ignore
  }
// the places where nobody is fighting: a card to choose, two doors, somebody asking, a master talking, the map
if (part('hands')) {
  const p = await page();
  const r = await p.evaluate(async () => {
    const G = __ets,
      o = [];
    const stop = (id) => {
      const was = G.at,
        what = () => document.querySelector('#' + G.panel).innerText,
        x = what();
      esc();
      const at = G.at;
      adv(400, null, false); // for as long as it takes a master to have finished, and to be tired of waiting
      esc();
      const same = G.at === was && what().length >= x.length;
      o.push([id, was, at, same]);
    };
    G.goto(0, 0);
    fighting();
    G.forge.reward();
    until(() => G.panel === 'reward');
    stop('something to grow');
    G.doors();
    until(() => G.panel === 'doors');
    stop('two doors');
    G.meet('argument');
    until(() => G.panel === 'meet');
    stop('somebody');
    G.goto(0, 3, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
    until(() => G.panel === 'minfo');
    stop('a master talking');
    away();
    G.coast.pick0 = {};
    G.shore.up('road', 1);
    until(() => (G.panel === 'cards' && (G.tale.finish(), document.querySelector('#card-b').click()), G.at === 'road'));
    stop('the map');
    return o;
  });
  ok('it can be stopped where nobody is fighting, and what was there is there again', r.every((q) => q[2] === 'held' && q[3]), r); // prettier-ignore
  // every kind of hand. Real presses, one at a time
  const at = () => p.evaluate(() => [__ets.at, __ets.mode, __ets.sim.p.st, +__ets.sim.gt.toFixed(3)]);
  await p.evaluate(() => (WAYS.hunt(), (__ets.sim.waves = []), __ets.sim.enemies.forEach((e) => (e.cool = 99)), adv(60)));
  const H = [];
  for (const k of ['Escape', 'KeyP']) {
    await p.keyboard.press(k);
    await p.evaluate(() => adv(2));
    const a = await at();
    await p.evaluate(() => adv(6));
    await p.keyboard.down(k);
    await p.evaluate(() => adv(1));
    await p.keyboard.up(k);
    H.push([k, a[0], ...(await at())]);
  }
  // keys only: across to You, in, back, across, Enter
  await p.keyboard.press('Escape');
  await p.evaluate(() => adv(2));
  await p.waitForTimeout(80);
  await p.keyboard.press('ArrowRight');
  await p.evaluate(() => adv(2));
  await p.keyboard.press('Enter');
  await p.evaluate(() => adv(30));
  const you = await at();
  await p.keyboard.press('Escape');
  await p.evaluate(() => adv(4));
  const back = await p.evaluate(() => [__ets.at, document.activeElement.id]);
  await p.keyboard.press('ArrowLeft');
  await p.evaluate(() => adv(2));
  await p.keyboard.press('Enter');
  await p.evaluate(() => adv(2));
  H.push(['keys only', you[0], ...(await at())]);
  ok('Escape and P both stop it, and one press goes on in the same frame', H[0][1] === 'held' && H[0][2] === null && H[1][1] === 'held' && H[1][2] === null, H); // prettier-ignore
  ok('with keys only: in, back to where you were, and on', you[0] === 'heldyou' && back.join() === 'held,b-you' && H[2][2] === null, { you, back, H: H[2] }); // prettier-ignore
  // the mouse, really clicking, on something that is cut in two
  await p.keyboard.press('Escape');
  await p.evaluate(() => (adv(2), document.getAnimations().forEach((a) => a.finish && a.effect.getComputedTiming().iterations < 9 && a.finish()))); // prettier-ignore
  await p.click('#b-res');
  const m = await at();
  await p.evaluate(() => adv(3));
  const m2 = await at();
  ok('a click on Resume is not also a cut', m[0] === null && m2[2] !== 'atk' && m2[3] > m[3], [m, m2]);
  // a pad and nothing else
  const g = await p.evaluate(async () => {
    const G = __ets,
      o = [];
    window.gp = { connected: true, index: 0, id: 'xbox', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; // prettier-ignore
    navigator.getGamepads = () => [gp];
    const tap = (i, n = 2) => {
      gp.buttons[i].pressed = true;
      adv(1, null, false);
      const now = [G.at, G.sim.p.st];
      gp.buttons[i].pressed = false;
      adv(n, null, false);
      return now;
    };
    const wait = (t) => new Promise((r) => setTimeout(r, t));
    adv(40, null, false);
    tap(9);
    o.push(G.at);
    await wait(80);
    // A on Resume. A is dash, in a fight
    o.push(...tap(0, 0));
    adv(1, null, false);
    o.push(G.sim.p.st);
    tap(9);
    await wait(80);
    tap(15);
    tap(0, 30);
    o.push(G.at);
    tap(1);
    o.push(G.at);
    tap(9);
    o.push(G.at);
    return o;
  });
  ok('a pad and nothing else: stop, go on without dashing, in, back and on', g.join() === 'held,,free,free,heldyou,held,', g);
  // one thumb
  const t = await page({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await t.evaluate(() => (WAYS.hunt(), adv(30)));
  await t.tap('#t-pause');
  await t.evaluate(() => (adv(3), document.getAnimations().forEach((a) => a.finish && a.effect.getComputedTiming().iterations < 9 && a.finish()))); // prettier-ignore
  const a = await t.evaluate(() => __ets.at);
  await t.tap('#b-res');
  await t.evaluate(() => adv(3));
  const z = await t.evaluate(() => [__ets.at, __ets.sim.p.st]);
  ok('one thumb: stop, and on', a === 'held' && z[0] === null && z[1] !== 'atk', [a, z]);
}
// a whole fight that was stopped again and again, with the art changed on the page, is still the fight that is written down
if (part('hands')) {
  const p = await page();
  const L = await p.evaluate(() => {
    const G = __ets,
      out = [];
    for (const [f, seats] of [[0, ['reed', 'abbot', 'thread', 'lamp', 'first']], [1, ['reed', 'cook', 'thread', 'lamp', 'first']], [0, ['toad', 'cook', 'thread', 'lamp', 'first']]]) {
      G.goto(f, 3, ['reed', 'abbot'], seats);
      fighting();
      const T = G.sim.tape;
      let n = 0;
      window.__etsBot = (s) => {
        const e = s.enemies[0],
          p = s.p,
          i = { mx: 0, mz: 0, atk: false, guardP: false, tech: false, dash: false, guard: false };
        n++;
        if (!e) return i;
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        if (e.st === 'glint' && s.glint - e.t < 0.09) return { ...i, guardP: true, guard: true };
        if (d > 2.4) return { ...i, mx: (e.x - p.x) / d, mz: (e.z - p.z) / d };
        return { ...i, atk: n % 14 === 0, tech: n % 100 === 0 && p.meter >= 1 };
      };
      for (let i = 0; i < 40 && G.mode === 'fight'; i++) {
        adv(60 + ((i * 37) % 50), null, false);
        if (G.mode !== 'fight' || G.panel) break;
        G.I.inp.pause = true;
        adv(3, null, false);
        document.querySelector('#b-you').click();
        adv(5, null, false);
        const A = [...document.querySelectorAll('#mn-b [data-k^=t_]')];
        A[i % A.length].click();
        const form = i % 7 === 3 && document.querySelector('#mn-b [data-k=blade]');
        if (form) (form.click(), document.querySelector('[data-k=form]')?.click());
        G.menu.back();
        document.querySelector('#b-res').click();
      }
      window.__etsBot = null;
      until(() => G.sim.state !== 'fight', 6000);
      adv(5, null, false);
      out.push([T.data(), new Set(T.data().i.flat().filter((q) => ['reed', 'cut', 'abbot'].includes(q))).size]);
    }
    return out;
  }); // prettier-ignore
  const R = L.map(([d]) => check(d));
  ok('stopped over and over, with the art changed from the page, it is the same fight in node', R.every((r) => r.ok) && L.some((q) => q[1] > 1 && q[0].n > 500), L.map(([d, n], i) => [d.n, R[i].ok, n])); // prettier-ignore
}

// ---------------------------------------------------------------- leaving, from everywhere
for (const [name, L] of [
  ['leave', W.slice(0, 9)],
  ['leave2', W.slice(9).filter((w) => w !== 'practice')],
])
  // prettier-ignore
  if (part(name)) {
    const p = await page(),
      bad = [],
      asks = {};
    for (const w of L) {
      const r = await p.evaluate((w) => {
        const G = __ets,
          $ = (s) => document.querySelector(s);
        WAYS[w]();
        adv(20, null, false);
        const was = G.run && [G.run.floor, G.run.room].join();
        G.I.inp.pause = true;
        adv(2, null, false);
        $('#b-quit').click();
        const q = [$('#mn-ask h2').textContent, $('#mn-ask p').textContent];
        // the safe one is first, and Escape means it
        const safe = document.activeElement.textContent;
        G.I.inp.back = true;
        adv(2, null, false);
        const stay = G.at === 'held' && $('#mn-ask').hidden;
        leaveIt();
        const went = until(() => ['shore', 'reward'].includes(G.mode) && (G.shore.on || G.at === 'plcamp' || G.at === 'results'), 400); // prettier-ignore
        if (G.at === 'results') pastResults();
        until(() => G.shore.on || G.at === 'plcamp', 400);
        const kept = G.store.get().run;
        return { q, safe, stay, went, where: G.shore.on ? 'shore' : G.at, was, kept: kept && [kept.floor, kept.room].join(), paused: G.held.on }; // prettier-ignore
      }, w);
      asks[w] = r.q;
      const home = /pell|Pell|minute/.test(w) ? 'plcamp' : 'shore';
      if (!r.stay || r.safe !== 'Stay' || !r.went || r.where !== home || r.paused) bad.push([w, r]);
      if (['hunt', 'a master', 'the chair', 'five courses'].includes(w) && r.kept !== r.was) bad.push([w, 'was not kept', r.was, r.kept]);
    } // prettier-ignore
    ok(`leaving ${L.length} kinds of thing: it asks, staying is easy, and then you are home`, !bad.length, bad);
    const kept = Object.entries(asks).filter(([, q]) => !/\bkept\b|nothing to lose|will be here|goes\.|will ask again|keeps|lost|not be counted/.test(q[1])); // prettier-ignore
    ok('and it says plainly what is kept and what is not', !kept.length, kept.length ? kept : asks[L[0]]);
  }

// ---------------------------------------------------------------- falling, and Again
if (part('fall')) {
  const p = await page(),
    bad = [],
    T = {};
  for (const w of ['hunt', 'the first room', 'a master', 'the chair', 'five courses', 'above the chair', 'under the step', 'pell']) {
    const r = await p.evaluate(async (w) => {
      const G = __ets,
        $ = (s) => document.querySelector(s),
        o = {};
      WAYS[w]();
      adv(30, null, false);
      const r0 = G.run,
        d0 = r0.deaths;
      die();
      let n = 0;
      while (G.at !== 'dead' && n < 200) (adv(1, null, false), n++);
      o.up = n;
      o.words = [...document.querySelectorAll('#mn-b .word')].map((e) => e.textContent);
      o.name = $('#mn-t').textContent;
      o.first = document.activeElement.id;
      // Escape is not a way out of it, and somebody still mashing has not chosen anything
      G.I.inp.back = G.I.inp.pause = true;
      adv(2, null, false);
      o.still = G.at === 'dead';
      await new Promise((r) => setTimeout(r, 380));
      $('#b-retry').click();
      n = 0;
      while (!(G.mode === 'fight' || G.mode === 'intro') && n < 200) (adv(1, null, false), n++);
      o.again = n;
      const P = G.sim.p;
      o.whole = P.hp === (P.mut.famine ? Math.ceil(P.max * 0.5) : P.max); // Famine never lets you past half. Before anybody has had time to do anything about it
      o.fell = G.run === r0 && G.run.deaths === d0 + 1;
      fighting();
      o.on = [G.mode, o.whole];
      return o;
    }, w);
    T[w] = [r.up, r.again];
    if (r.first !== 'b-retry' || !r.still || !r.fell || r.on.join() !== 'fight,true' || !r.name || r.words[0] !== 'Again') bad.push([w, r]);
  } // prettier-ignore
  ok('falling, and Again, in eight kinds of climb', !bad.length, bad);
  // it is pressed hundreds of times. 80 is what there is between going down and being asked; 26 is the ink going over, and nothing else
  ok(
    'Again takes no longer than it ever did',
    Object.values(T).every(([a, z]) => a <= 80 && z <= 26),
    T,
  );
  // three times in one room, and it offers a hand. Leaving from there is home
  const h = await p.evaluate(async () => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      o = {};
    WAYS.hunt();
    for (let i = 0; i < 3; i++) {
      die();
      until(() => G.at === 'dead');
      if (i < 2) ($('#b-retry').click(), fighting());
    }
    o.easy = !!$('#b-easy') && $('#dead-p').textContent;
    $('#b-easy').click();
    fighting();
    o.diff = G.run.diff;
    die();
    until(() => G.at === 'dead');
    $('#b-dquit').click();
    until(() => G.at === 'results');
    o.at = [G.at, $('#mn-t').textContent];
    const run = G.store.get().run;
    o.kept = run && [run.floor, run.room].join();
    // starting the room again of your own accord is a fall as well
    WAYS.hunt();
    const d = G.run.deaths;
    G.I.inp.pause = true;
    adv(2, null, false);
    $('#b-again').click();
    fighting();
    o.again = [G.run.deaths - d, G.sim.p.hp === G.sim.p.max, G.held.on];
    return o;
  });
  ok('the third time it offers a gentler way, and takes it', !!h.easy && h.diff === 'tide', h);
  ok('leaving from there says how it went, and the place is kept', h.at.join() === 'results,Sent home' && h.kept === '1,1', h);
  ok('starting a room again counts as falling in it', h.again.join() === '1,true,false', h.again);
  // everybody there is has something to say about it
  const mute = await p.evaluate(
    (L) => L.filter((k) => !__ets.held.says(k)),
    [...Object.keys(ENEMIES), ...Object.keys(MASTERS), 'pell', 'slimy'],
  );
  ok('everybody who can get you has something to say when they do', !mute.length, mute);
}

// ---------------------------------------------------------------- how it went
if (part('over')) {
  const p = await page();
  const r = await p.evaluate(async () => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      o = {};
    const see = () => {
      const n = [];
      let was = '';
      // from here until you are standing on the sand: every page on the way, in order
      for (let i = 0; i < 500; i++) {
        const at = G.at;
        if (at !== was) n.push((was = at) || 'sand');
        if (at === 'results') (n.push($('#mn-t').textContent + ' | ' + $('#mn-b').innerText.replace(/\s+/g, ' ')), $('#b-on').click(), adv(3, null, false)); // prettier-ignore
        if (at === 'ending') (n.push($('#mn-t').textContent), $('#b-end').click(), adv(3, null, false));
        if (at === 'cards') (G.tale.finish(), $('#card-b').click());
        if (at === 'came') (n.push($('#came').innerText.replace(/\s+/g, ' ')), $('#cm-go').click(), adv(2, null, false), $('#cm-go').click()); // prettier-ignore
        if (!at && G.shore.on && G.mode === 'shore') break;
        adv(5, null, false);
      }
      return n;
    };
    const busy = (d = {}) => Object.assign(G.run.deeds, { kill: 12, eat: 4, parry: 20, streak: 14, ...d });
    // went home
    G.goto(1, 1, ['reed']);
    fighting();
    G.forge.grow(['long', 'eye']);
    busy();
    G.home({ from: 'left' });
    o.left = see();
    // the same hunt, picked up and put down again with nothing having happened: nothing is said twice
    $('#menu.on') || G.shore.up('cont', 2);
    fighting();
    G.home({ from: 'left' });
    o.twice = see();
    // all the way up
    G.goto(4, 1, ['reed', 'cook', 'puppet', 'moth']);
    adv(40);
    busy();
    G.run.time = 700;
    G.ending(true);
    o.won = see();
    // five courses
    WAYS['five courses']();
    busy();
    G.run.time = 300;
    G.ending(true);
    o.rush = see();
    // along the coast, and out of it
    WAYS.coast();
    busy();
    G.home({ from: 'left' });
    o.road = see();
    WAYS['under the step']();
    busy();
    G.home({ from: 'left' });
    o.below = see();
    WAYS['above the chair']();
    busy();
    G.home({ from: 'left' });
    o.above = see();
    // nothing happened at all
    G.goto(0, 0);
    fighting();
    G.home({ from: 'left' });
    o.none = see();
    return o;
  });
  const says = (L, re) => L.filter((s) => s === 'results').length === 1 && re.test(L.join(' '));
  ok('you went home: how it went, once, then the sand', says(r.left, /You went home/) && r.left.at(-1) === 'sand' && /Your longest/.test(r.left.join()), r.left); // prettier-ignore
  ok('the same hunt with nothing new in it is not gone over again', !r.twice.includes('results'), r.twice);
  ok('an ending: its name, then how it went, then home', r.won.indexOf('ending') < r.won.indexOf('results') && r.won.indexOf('ending') >= 0 && says(r.won, /The One Who Ate/) && /Your best/.test(r.won.join()), r.won); // prettier-ignore
  ok('five courses: the time, and whether it is your best', says(r.rush, /Five courses/) && /5:00/.test(r.rush.join()) && /Your best/.test(r.rush.join()), r.rush); // prettier-ignore
  ok('the coast, under the step and above the chair', [r.road, r.below, r.above].every((L) => says(L, /./)), [r.road[1], r.below[1], r.above[1]]); // prettier-ignore
  ok('and nothing at all is not a hunt', !r.none.includes('results'), r.none);
  const came = [r.left, r.won, r.rush].map((L) => L[L.indexOf('came') + 1] || '');
  ok('what has been said once is not said again on the sand', came.every((s) => !/You ate (Mother|the)|You wanted this|All the way up|five courses/i.test(s)), came); // prettier-ignore
  // the ring, the table and Pell use the same page
  const q = await p.evaluate(() => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      o = {},
      read = () => [G.at, $('#mn-t').textContent, [...document.querySelectorAll('#mn-b .word')].map((e) => e.textContent).join('/')];
    for (const w of ['duel', 'trial', 'the long table']) {
      WAYS[w]();
      die();
      until(() => G.at === 'results');
      o[w] = read();
    }
    // back out of it with Escape
    G.I.inp.back = true;
    adv(1, null, false);
    o.out = until(() => G.shore.on);
    WAYS.duel();
    die();
    until(() => G.at === 'results');
    $('#mn-b [data-k=again]').click();
    o.again = fighting() && G.ring.on.k;
    WAYS.pell();
    G.pell.run.caught = { rush: 2, stilt: 1, heavy: 1 };
    die();
    until(() => G.at === 'dead');
    $('#b-dquit').click();
    until(() => G.at === 'results');
    o.pell = [...read(), $('#mn-b').innerText.replace(/\s+/g, ' ')];
    $('#b-on').click();
    o.camp = until(() => (G.panel === 'cards' && (G.tale.finish(), $('#card-b').click()), G.at === 'plcamp'));
    return o;
  }); // prettier-ignore
  ok('a duel, a trial and the long table end on the same page', q.duel.join() === 'results,Theirs,Again/Back' && /Again/.test(q.trial[2]) && /Sit down again/.test(q['the long table'][2]) && q.out && q.again === 'duel', q); // prettier-ignore
  ok('and so does a climb of Pell’s, with what it brought home', q.pell[0] === 'results' && /button/.test(q.pell[3]) && q.camp, q.pell); // prettier-ignore
}

// ---------------------------------------------------------------- the stair
if (part('map')) {
  // somebody who has been home once
  let p = await open(b, { save: { tutDone: 1, led: { blades: ['drowned'], m: { reed: { ate: 1, spared: 0 } }, deeds: { hunt: 1 }, pace: { v: 1, rooms: 5, homes: 1, open: { shell: 1 }, all: 0, last: 1 } } } }); // prettier-ignore
  const few = await p.evaluate(() => {
    __ets.home({ from: 'new' });
    adv(80);
    __ets.menu.open('stairmap');
    adv(20);
    return document.querySelector('#mn-b').innerText;
  });
  ok('a new player sees the two floors they know, and shapes', /Reed Flats/.test(few) && /Shell Abbey/.test(few) && !/Weir|Lantern|Slow Wheel|bottom step|Verdict/.test(few) && /Further up/.test(few), few.replace(/\s+/g, ' ')); // prettier-ignore
  p = await page();
  const r = await p.evaluate(() => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      o = {},
      say = () => $('.heldfloor').innerText.replace(/\s+/g, ' ');
    // a hunt: into two rooms by two different doors, down in the second
    G.goto(1, 0, ['reed'], ['reed', 'cook', 'thread', 'lamp', 'first']);
    fighting();
    G.run.room = 1;
    G.run.door = 'whet';
    G.redo();
    fighting();
    die();
    until(() => G.at === 'dead');
    $('#b-retry').click();
    fighting();
    G.I.inp.pause = true;
    adv(2, null, false);
    $('#b-stair').click();
    adv(30);
    o.sub = $('#mn-s').textContent;
    o.here = say();
    o.now = $('.heldrooms .now')?.textContent;
    o.rows = document.querySelectorAll('.heldst .mrow').length;
    const names = [];
    for (let i = 0; i < 12; i++) {
      key('ArrowUp');
      adv(2, null, false);
      key('ArrowUp', 1);
      names.push(say());
    }
    o.up = names[0];
    o.top = names.at(-1);
    for (let i = 0; i < 14; i++) (key('ArrowDown'), adv(2, null, false), key('ArrowDown', 1));
    o.down = say();
    G.menu.back();
    o.back = G.at;
    return o;
  });
  ok('it says where you are, what was in the rooms, and who is there', /Shell Abbey/.test(r.sub) && /whetstone/i.test(r.here) && /Auntie Salt/.test(r.here) && /The whetstone/.test(r.now), r); // prettier-ignore
  ok('and where you have fallen, this time and every other', /fallen here nine times/.test(r.here), r.here);
  ok('up and down it with two keys, from under the step to the top', /Under the bottom step/.test(r.down) && r.rows === 10 && r.back === 'held', [r.up, r.top, r.down]); // prettier-ignore
}

// ---------------------------------------------------------------- the shore
if (part('shore')) {
  let p = await open(b, {
    save: { tutDone: 1, led: { blades: ['drowned'], m: {}, pace: { v: 1, rooms: 3, homes: 0, open: {}, all: 0, last: -1 } } },
  });
  const few = await p.evaluate(() => {
    __ets.home({ from: 'new' });
    adv(80);
    __ets.held.shore();
    adv(2);
    return [...document.querySelectorAll('#mn-b button')].map((e) => e.textContent).join();
  });
  ok('on the first evening there is not much of a menu', !/want|wear|Swords|Marks/.test(few) && /The stair/.test(few), few);
  p = await page({ viewport: { width: 1280, height: 720 } });
  const r = await p.evaluate(async () => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      o = {};
    away();
    esc();
    o.words = [...document.querySelectorAll('#mn-b .word')].map((e) => e.textContent);
    $('#sm-go').click();
    adv(20);
    o.go = [G.at, document.querySelectorAll('.heldmap [data-dot]').length, document.querySelectorAll('.heldgo .gob').length];
    // pick somebody: the map shows where, they are standing there, and you walk
    const b0 = $('#mn-b [data-k=cook]');
    b0.focus();
    adv(10, null, false);
    o.dot = $('.heldmap .on') && $('.heldmap .on').dataset.dot;
    o.who = G.menu.stand.v && G.menu.stand.v.who;
    b0.click();
    o.walk = [G.panel, G.shore.goal && G.shore.goal.t.id];
    o.there = until(() => G.shore.near && G.shore.near.id === 'cook', 1500);
    G.shore.goal = null;
    if (G.shore.say0) G.shore.skip();
    // wearing: it is on you when you come out
    G.grow.showWear();
    adv(5);
    $('#mn-b [data-k=none]').click();
    o.none = G.store.get().led.grow.worn.length;
    $('#mn-b [data-k=abbot]').click();
    o.on = G.store.get().led.grow.worn.slice();
    adv(12);
    o.body = G.menu.stand.v.key;
    G.menu.back();
    o.out = [G.panel, G.mode, G.held.on];
    // a page inside a page: back is one at a time
    esc();
    // out of the map of the stair, with all of it still standing there
    $('#sm-st').click();
    adv(30, null, false);
    esc();
    adv(30, null, false);
    o.map = G.at;
    // a real press is cut in two first, and somebody who goes back before that is done has gone back
    G.menu.real = 1;
    $('#sm-la').click();
    adv(3, null, false);
    esc();
    adv(40, null, false);
    o.cut = G.at;
    esc();
    adv(2, null, false);
    $('#sm-wa').click();
    adv(3);
    o.want = document.querySelectorAll('.wn').length;
    const t = $('.wn b').textContent;
    $('.wn .later').click();
    o.changed = ![...document.querySelectorAll('.wn b')].some((e) => e.textContent === t);
    esc();
    o.one = G.at;
    esc();
    o.zero = G.at;
    return o;
  }); // prettier-ignore
  ok('everything that is on the shore is on its menu', ['Go to', 'The stair', 'What you want', 'What you wear', 'Swords', 'Larder'].every((w) => r.words.includes(w)), r.words); // prettier-ignore
  ok('a map with everybody on it, and pressing a name walks you there', r.go[0] === 'heldgo' && r.go[1] === r.go[2] - 1 && r.dot === 'cook' && r.who === 'cook' && r.walk[1] === 'cook' && r.there, r); // prettier-ignore
  ok('things come off and go on, in the water and on the sand', r.none === 0 && r.on.join() === 'abbot' && /abbot/.test(r.body) && r.out[1] === 'shore' && !r.out[0], r); // prettier-ignore
  ok('not now finds something else, and back goes back one', r.want === 3 && r.changed && r.one === 'shoremenu' && !r.zero, r);
  ok('out of the map again, and a change of mind while it is being cut', r.map === 'shoremenu' && r.cut === null, [r.map, r.cut]);
}

// ---------------------------------------------------------------- it fits, whatever it is on
for (const [name, sizes] of [
  [
    'fits',
    [
      [1280, 720],
      [390, 844],
    ],
  ],
  [
    'fits2',
    [
      [740, 360],
      [390, 844, 1.4],
      [1920, 1080],
      [740, 360, 1.4],
    ],
  ],
])
  // prettier-ignore
  if (part(name))
    for (const [w, h, text] of sizes) {
      const save = LATE();
      if (text) save.opt = { text };
      const p = await page({ save, viewport: { width: w, height: h }, ...(w < 1000 ? { hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : {}) }); // prettier-ignore
      const bad = await p.evaluate(() => {
        const G = __ets,
          $ = (s) => document.querySelector(s),
          out = [];
        const look = (id) => {
          if (G.at !== id) return void out.push(`${id}: never opened (${G.at})`);
          document.getAnimations().forEach((a) => a.effect.getComputedTiming().iterations < 9 && a.finish());
          const B = $('#mn-b').getBoundingClientRect(),
            foot = $('#mn-f').getBoundingClientRect().top;
          for (const e of document.querySelectorAll('#menu button,#menu h2,#menu h3,#menu p,#menu b,#menu small,#menu span,#menu em,#menu li')) {
            const r = e.getBoundingClientRect(),
              t = (e.textContent || '').slice(0, 24);
            if (!r.width || e.closest('[hidden]')) continue;
            if (r.left < -1 || r.right > innerWidth + 1) out.push(`${id}: ${t} is off the side`);
            if (!e.children.length && t && parseFloat(getComputedStyle(e).fontSize) * (parseFloat(getComputedStyle(e).zoom) || 1) < 12.9) out.push(`${id}: ${t} is small`);
            if (e.tagName === 'BUTTON' && (r.height < 43.5 || r.width < 43.5)) out.push(`${id}: ${t} is hard to press, ${r.width | 0}x${r.height | 0}`);
          }
          // it scrolls, or it is all there. And there is something to press without scrolling
          if ($('#mn-b').scrollWidth > $('#mn-b').clientWidth + 2) out.push(`${id}: it goes on to one side`);
          if (B.bottom > foot + 2 || foot > innerHeight) out.push(`${id}: the bottom of it is behind the bottom`);
          const near = [...document.querySelectorAll('#mn-b button')].some((q) => q.offsetParent && q.getBoundingClientRect().bottom <= foot + 1);
          if (!near && !['heldgo', 'heldwants'].includes(id) && !(id === 'results' && G.menu.tab === 'rest')) out.push(`${id}: nothing to press without looking for it`);
          const title = $('#mn-t').getBoundingClientRect();
          if (title.top < -1) out.push(`${id}: no room for its name`);
        };
        WAYS.hunt();
        G.forge.grow(['long', 'eye', 'barbs', 'root', 'hot', 'brittle', 'reverb', 'splinter']);
        G.sim.p.lesson = { reed: 1, cook: 1, lamp: 1 };
        G.sim.p.whet = 3;
        G.I.inp.pause = true;
        adv(3);
        look('held');
        $('#b-you').click();
        adv(3);
        look('heldyou');
        G.menu.back();
        $('#b-stair').click();
        adv(3);
        look('stairmap');
        G.menu.back();
        $('#b-quit').click();
        look('held');
        G.menu.back();
        $('#b-res').click();
        G.run.fell = 3;
        die();
        until(() => G.at === 'dead');
        look('dead');
        Object.assign(G.run.deeds, { kill: 100, streak: 30, eat: 40, parry: 100, floor: 6, tech: 9, break: 9, slip: 9, hurt: 999, fuse_answer: 1 });
        G.run.eaten = ['reed', 'cook', 'puppet'];
        G.run.spared = ['moth', 'first'];
        $('#b-dquit').click();
        until(() => G.at === 'results');
        look('results');
        G.menu.turn(1);
        look('results');
        G.goto(4, 1, ['reed', 'cook', 'puppet', 'moth']);
        adv(40);
        G.ending(false);
        until(() => (G.panel === 'cards' && (G.tale.finish(), $('#card-b').click()), G.at === 'ending'));
        look('ending');
        away();
        G.held.shore();
        adv(3);
        look('shoremenu');
        for (const [b0, id] of [['#sm-go', 'heldgo'], ['#sm-wa', 'heldwants'], ['#sm-we', 'heldwear']]) ($(b0).click(), adv(3), look(id), G.menu.back());
        G.menu.back();
        WAYS.trial();
        G.I.inp.pause = true;
        adv(3);
        look('held');
        $('#b-res').click();
        die();
        until(() => G.at === 'results');
        look('results');
        WAYS.pell();
        G.sim.p.pell.has = { felt: 1, wax: 1, umbrella: 1, coat: 1 };
        G.sim.p.pell.kept = ['reed'];
        G.I.inp.pause = true;
        adv(3);
        $('#b-you').click();
        adv(3);
        look('heldyou');
        return [...new Set(out)];
      }); // prettier-ignore
      ok(`${w}x${h}${text ? ', with the largest words' : ''}: every page fits, can be pressed and can be read`, !bad.length, bad.slice(0, 12)); // prettier-ignore
    }
await done(b);
