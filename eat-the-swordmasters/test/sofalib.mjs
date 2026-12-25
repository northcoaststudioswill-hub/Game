// What test/sofa.mjs is made of: a pad and nothing else, somebody who has all of it, and how to get to every page there is
import { open, until } from './lib.mjs';
const ALL = 'reed abbot cook puppet thread lamp first toad moth horse pen house'.split(' '),
  IDEAS = 'shell pool whet kin elite stranger fork t_sand pell sword early wants road pellrun leve finds wear wpiece wlong werrands marks special tides rush clues upper'.split(' '); // prettier-ignore
export const LATE = (opt = {}) => ({
  tutDone: 1,
  ends: { school: 1, eater: 1, tide: 1 },
  opt: { still: 1, ...opt },
  led: {
    blades: ['drowned', 'needle', 'penance'],
    blade: 'needle',
    m: Object.fromEntries(ALL.map((k, i) => [k, { ate: 1 + (i % 2), spared: 1 }])),
    deeds: {
      hunt: 20,
      won: 3,
      kill: 300,
      parry: 200,
      died: 20,
      floor: 5,
      streak: 9,
      heldfell_1_1: 3,
      kill_skit: 40,
      kill_spear: 9,
      hurt: 900,
    },
    best: 1000,
    rush: 500,
    mast: { needle: { n: 90, lv: 3 } },
    pell: { n: 6 },
    tide: { v: 1, best: 5, done: 4, open: 1, below: 1, asked: 5, set: 2, heard: { pool: 1, chair: 1, elder: 1 } },
    ship: { v: 1, marks: { clean: 1 }, seen: '9' },
    pace: { v: 1, rooms: 300, homes: 30, all: 3, last: 1, open: Object.fromEntries(IDEAS.map((k) => [k, 1])) },
    upper: { v: 1, up: 1, top: 1, ends: { bottom: 1 }, met: {} },
    ring: { v: 1, n: 9, has: { ring: 1, trials: 1, book: 1, album: 1, table: 1, two: 1 }, got: { five: [1, 1, 0], red: [1, 0, 0], small: [1, 0, 0] } }, // prettier-ignore
    road: { n: 2, done: 1, asked: 1 },
    pellrun: { v: 1, n: 5, taught: 1, buttons: 14, told: { weather: 1, wet: 1, excuse: 1, post: 1 }, met: { reed: { n: 2, kept: 1, back: 1 }, abbot: { n: 1, kept: 0, back: 1 } }, caught: { reed: 2, rush: 3, stilt: 1, abbot: 1 }, last: { hook: 1 }, ends: {} }, // prettier-ignore
  },
  shore: { v: 1, day: 30, hunts: 30, home: Object.fromEntries(ALL.map((k) => [k, 1])), seen: {}, said: Object.fromEntries(ALL.map((k) => [k, { s: [0, 1, 2, 3, 4, 5], on: {}, day: 0, rday: 0, small: 0 }])), mem: {}, stir: 0 }, // prettier-ignore
});
// before the page has started: a pad in a socket
export const PAD = () => {
  window.gp = { connected: true, index: 0, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: async () => 'complete' } }; // prettier-ignore
  navigator.getGamepads = () => [window.gp];
};
const KIT = () => {
  const G = __ets;
  window.$ = (s) => document.querySelector(s);
  // down for so many frames, and then up for as many
  window.tap = (i, n = 2, d = 1) => (
    (gp.buttons[i].pressed = true),
    adv(d, null, false),
    (gp.buttons[i].pressed = false),
    adv(n, null, false)
  );
  window.until = (f, n = 900) => {
    for (let i = 0; i < n; i += 5) {
      if (f()) return true;
      adv(5, null, false);
    }
    return !!f();
  };
  window.read = () => G.panel === 'cards' && (G.tale.finish(), $('#card-b').click());
  window.away = () => {
    if (G.ring.on) G.ring.close();
    if (G.mode !== 'title') G.toTitle();
    until(() => G.mode === 'title');
    G.home({ from: 'new' });
    until(() => G.mode === 'shore' && G.shore.on);
    if (G.shore.say0) G.shore.skip();
  };
  window.fighting = () => until(() => (read(), G.mode === 'intro' && G.endIntro(), G.mode === 'fight' && !G.panel));
  const grown = () => until(() => (read(), G.panel === 'reward' || G.panel === 'fuse' ? $(`#${G.panel} :is(.pick,#fu-b)`).click() : 0, G.mode === 'intro' && G.endIntro(), G.mode === 'fight' && !G.panel)); // prettier-ignore
  const m = (id, arg, tab) => () => (G.menu.on && G.menu.shut(null), G.menu.open(id, arg, tab)),
    title = () => {
      if (G.ring.on) G.ring.close();
      if (G.menu.on) G.menu.shut('title');
      if (G.mode !== 'title') G.toTitle();
      until(() => G.mode === 'title' && G.panel === 'title');
    },
    on = (f) => () => (title(), f()),
    sand = (f) => () => (away(), f()),
    hunt = () => (away(), G.goto(1, 2, ['reed', 'cook']), fighting());
  // every page there is, and how to be on it. The ones with parts are looked at part by part
  window.PAGES = {
    title,
    more: on(() => $('#b-more').click()),
    first: on(() => G.menu.open('first')),
    play: on(() => $('#b-play').click()),
    hunt: on(m('hunt')),
    saves: on(m('saves')),
    out: on(() => (G.menu.open('saves'), G.menu.open('saves', { mode: 'out', n: 0 }))),
    in: on(() => (G.menu.open('saves'), G.menu.open('saves', { mode: 'in', n: 1 }))),
    credits: on(m('credits')),
    news: on(m('news')),
    options: on(m('options')),
    how: on(m('how')),
    marks: on(m('marks')),
    records: on(m('records')),
    larder: on(m('larder')),
    lardwho: on(m('lardwho', { k: 'reed' })),
    lardsmall: on(m('lardwho', { k: 'skit', small: 1 })),
    lardsword: on(m('lardsword', { k: 'needle' })),
    practice: on(m('practice')),
    swords: sand(() => G.pickBlade(false, () => G.menu.shut(null))),
    shoremenu: sand(() => G.held.shore()),
    heldgo: sand(m('heldgo')),
    heldwants: sand(m('heldwants')),
    heldwear: sand(m('heldwear')),
    stairmap: sand(m('stairmap')),
    tides: sand(() => G.depths.mark(null, () => 0)),
    pack: sand(() => G.coast.pack()),
    road: sand(() => ((G.coast.pick0 = {}), G.shore.up('road', 1), until(() => (read(), G.at === 'road')))),
    shask: () => {
      away();
      G.goto(2, 1, ['reed', 'cook']);
      until(() => G.mode === 'fight');
      G.toTitle();
      until(() => G.mode === 'title');
      G.home({ from: 'new' });
      until(() => G.mode === 'shore' && G.shore.on);
      if (G.shore.say0) G.shore.skip();
      G.shore.leave('up');
    },
    upage: () => {
      away();
      G.shore.up('short', 1);
      grown();
      Object.assign(G.run, { eaten: ['reed', 'lamp', 'clock'], spared: ['abbot', 'thread', 'first', 'grower', 'joiner'], seats: ['reed', 'abbot', 'thread', 'lamp', 'first'], time: 1900, deaths: 4 }); // prettier-ignore
      G.run.upper.seats = ['clock', 'grower', 'joiner'];
      G.upper.page('bottom', { kid: { name: 'Pim', way: 'own' }, pell: 'back', under: 1, sea: 1 });
    },
    duel: sand(() => G.ring.ui.open('duel')),
    trials: sand(() => G.ring.ui.open('trials')),
    table: sand(() => G.ring.ui.open('table')),
    two: sand(() => G.ring.ui.open('two')),
    book: sand(() => G.ring.ui.openBook()),
    rt: sand(() => (G.ring.sitDown('needle'), until(() => G.at === 'rt'))),
    plcamp: sand(() => (G.pell.enter('x'), until(() => (read(), G.at === 'plcamp')))),
    basket: () => (PAGES.plcamp(), $('[data-pl=basket]').click()),
    rack: () => (PAGES.plcamp(), $('[data-pl=rack]').click()),
    post: () => (PAGES.plcamp(), $('[data-pl=post]').click()),
    window: () => (PAGES.plcamp(), $('[data-pl=window]').click()),
    held: () => (hunt(), tap(9, 6)),
    heldyou: () => (hunt(), tap(9, 6), G.menu.open('heldyou')),
    dead: () => {
      hunt();
      G.sim.p.saved = 1;
      for (let i = 0; i < 90 && G.sim.state === 'fight'; i++)
        (Object.assign(G.sim.p, { hp: 1, inv: 0, perk: {} }), G.sim.damage(9999, 0, false), adv(2, null, false));
      until(() => G.at === 'dead');
    },
    results: () => (hunt(), tap(9, 6), leaveIt(), until(() => G.at === 'results' || G.mode === 'shore')),
    reward: () => (hunt(), G.forge.reward(), until(() => G.panel === 'reward')),
    doors: () => (hunt(), G.doors(), until(() => G.panel === 'doors')),
    meet: () => (hunt(), G.meet('moth0'), until(() => G.panel === 'meet', 1500)),
    choice: () => {
      away();
      G.goto(0, 3, ['reed'], ['reed', 'cook', 'puppet', 'lamp', 'first']);
      fighting();
      G.sim.fell(G.sim.enemies[0], 0);
      until(() => G.panel === 'choice');
    },
  };
  // and the places that are not pages
  window.SPOTS = {
    shore: () => (away(), adv(30, null, false)),
    talk: () => {
      away();
      const t = G.shore.things.find((q) => q.talk);
      G.shore.about.walk(t);
      until(() => G.shore.near === t || G.panel === 'talk', 900);
      if (G.panel !== 'talk') tap(0, 8);
      G.tale.finish();
    },
    fight: () => (hunt(), adv(60, null, false)),
    lesson: () => (
      title(),
      G.store.set({ tutDone: 0 }),
      G.home({ from: 'new' }),
      $('#b-new').click(),
      until(() => (read(), G.mode === 'fight' && $('#tip').classList.contains('on')))
    ),
    watch: () => {
      away();
      G.goto(0, 1);
      fighting();
      for (let i = 0; i < 300; i++) (Object.assign(G.sim.p, { inv: 9 }), tap(2, 6));
      const T = G.sim.tape && G.sim.tape.data();
      G.ring.watch(T, { name: 'A fight' });
      until(() => G.ring.on && G.ring.on.k === 'watch', 300);
      adv(100, null, false);
    },
    album: () => (SPOTS.watch(), tap(2, 6)),
    // the student, and the first thing it is shown
    kid: () => {
      const K = G.kid.K;
      away();
      G.kid.forget();
      Object.assign(G.kid.k, K.blank(), { n: 1 });
      K.accept(G.kid.k, 1);
      Object.assign(G.kid.k, { at: K.AGES[1] + 2, lead: 'quick', mood: 'glad', trust: 6, hunts: 2 });
      G.kid.k.age = K.ageOf(G.kid.k.at);
      G.kid.save();
      away();
      G.kid.lesson('parry');
      until(() => G.mode === 'fight', 400);
      adv(60, null, false);
    },
    drill: () => (
      away(),
      G.sets.yard.show({ who: 'reed', str: 0, still: 0 }),
      until(() => G.ring.on && G.mode === 'fight', 600),
      adv(60, null, false)
    ),
    spell: () => (PAGES.in(), adv(12, null, false), tap(0, 4)),
  };
  // the page as it is: everything on it that can be pressed, and how far somebody gets from where they were put, by the four ways there are to go
  window.walk = () => {
    const S = G.sofa,
      i = G.I.inp,
      // by name, because a page may put itself together again under somebody's feet
      all = () => {
        const n = {};
        return S.stops().map((e) => {
          const k =
            e.id ||
            e.dataset.k ||
            e.dataset.tab ||
            e.textContent.trim().slice(0, 24) ||
            e.getAttribute('aria-label') ||
            e.tagName;
          return [k + ((n[k] = (n[k] || 0) + 1) > 1 ? ' ' + n[k] : ''), e];
        });
      },
      stops = () => new Map(all()),
      say = (e) => (all().find((q) => q[1] === e) || ['nowhere: ' + (e && e.tagName)])[0],
      from = say(document.activeElement),
      F = [...stops().keys()],
      seen = new Set([from]),
      L = [from],
      dead = [];
    if (!F.includes(from)) return { from, n: F.length, bad: F.length ? ['nothing was chosen: ' + from] : [] };
    const press = (n) => {
      Object.assign(i, { nav: n, ok: false, look: 0 });
      S.nav(i, 1 / 60);
      i.nav = null;
    };
    while (L.length) {
      const a = L.shift();
      for (const n of ['d', 'u', 'r', 'l']) {
        const e = stops().get(a);
        if (!e) {
          dead.push(a + ' has gone');
          break;
        }
        if ((e.type === 'range' && (n === 'l' || n === 'r')) || (e.dataset.tab && (n === 'l' || n === 'r'))) continue;
        e.focus({ preventScroll: true });
        S.see(e);
        for (let k = 0; k < 14 && say(document.activeElement) === a; k++) {
          const sc = S.scroller(document.activeElement),
            y = sc && sc.scrollTop;
          press(n);
          if (say(document.activeElement) === a && (!sc || Math.abs(sc.scrollTop - y) < 1)) break;
        }
        const z = say(document.activeElement);
        if (!stops().has(z)) dead.push(`${a} ${n}: ${z}`);
        else if (!seen.has(z)) (seen.add(z), L.push(z));
      }
    }
    const f = stops().get(from);
    if (f) (f.focus({ preventScroll: true }), S.see(f));
    return { from, n: F.length, bad: [...F.filter((f) => !seen.has(f)).map((f) => 'never got to ' + f), ...dead] };
  };
  window.still0 = () => document.getAnimations().forEach((a) => { try { a.effect.getComputedTiming().iterations < 9 && a.finish(); } catch (e) {} }); // prettier-ignore
  G.tale.plain = true;
};
export const page = async (b, o = {}) => {
  const p = await open(b, { save: LATE(o.opt), viewport: { width: 1280, height: 720 }, deviceScaleFactor: 0.4, init: PAD, ...o });
  await p.evaluate(KIT);
  // somebody has picked it up
  await p.evaluate(() => tap(1));
  return p;
};
// to a page, and as long there as it takes to be put somewhere
export const go = async (p, n) => {
  await p.evaluate((n) => ((PAGES[n] || SPOTS[n])(), adv(3, null, false)), n);
  await p.waitForTimeout(90);
  await p.evaluate(() => (adv(14, null, false), adv(1)));
};
export { until, KIT };
