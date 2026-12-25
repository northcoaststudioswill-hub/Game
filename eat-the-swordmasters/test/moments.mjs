// Interrupts every kind of moment there is. The game is played quickly by somebody who presses whatever is there, and at a moment chosen by
// chance (a door closing, somebody kneeling, a page turning) something happens: stopped, left, killed, the window lost, turned round, pressed
// twice, mashed, the picture taken away. Then they are left alone with it, and it has to come to somewhere they can act, and look as it should.
//   node test/moments.mjs [how many] [seed] [hunt | coast | upper | below | pell | ring | kid | yard | title ...]     LOG=1 every one of them
import { launch, open, ok, done, errs } from './lib.mjs';
import { STEPS } from '../src/unfold.js';
const many = +process.argv[2] || 60,
  seed = +process.argv[3] || 1,
  only = process.argv[4] ? process.argv[4].split(',') : null;
const M = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first'];
export const SAVE = {
  tutDone: 1,
  ends: { school: 1, eater: 1 },
  opt: { diff: 'swim', said: 0 },
  shore: { hunts: 30, day: 30, said: {} },
  led: {
    m: Object.fromEntries(M.map((k) => [k, { ate: 2, spared: 1 }])),
    blades: ['drowned', 'needle', 'penance'],
    blade: 'needle',
    pell: { n: 6, how: 'cut' },
    deeds: { hunt: 30, cut: 2000, parry: 300, floor: 5 },
    kid: { st: 'here', n: 1, at: 15, lead: 'trick', sword: 'brolly', trust: 6, hunts: 2, said: { came: 1 } },
    pace: { v: 1, rooms: 200, homes: 30, all: 1, open: Object.fromEntries(STEPS.map((s) => [s.id, 9])), last: 1 },
    pellrun: { v: 1, n: 3, taught: 1, told: { weather: 1, wet: 1, excuse: 1, post: 1, three: 1 }, met: { reed: { n: 2, kept: 1, back: 1 } }, wets: 3 },
  },
}; // prettier-ignore
// everything below is inside the page
export const inPage = (seed) => {
  let s = (seed * 2654435761) >>> 0;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296,
    G = window.__ets,
    $ = (q) => document.querySelector(q),
    any = (L) => L[(R() * L.length) | 0],
    vis = (q) => [...document.querySelectorAll(q)].filter((b) => b.offsetParent && !b.disabled && !b.classList.contains('no'));
  Math.random = R;
  // the clock on the wall goes as fast as the frames do, or nothing on a page would ever be ready to press
  let wall = performance.now();
  performance.now = () => wall;
  const log = [],
    say = (t) => (log.push(t), log.length > 60 && log.shift()),
    where = () => [G.mode, G.at || '-', G.run ? `${G.run.floor}.${G.run.room}${G.run.road ? 'r' + G.run.road.at : ''}${G.run.upper ? 'u' + G.run.upper.f : ''}${G.run.below ? 'b' + G.run.level : ''}` : ''].join('/'); // prettier-ignore
  let was = '',
    since = 0; // frames since something changed
  const step = (n) => {
    for (let i = 0; i < n; i++) {
      wall += 1000 / 60;
      adv(1, null, false);
      const w = where() + (G.menu.on ? G.menu.tab : ''); // prettier-ignore
      window.__spy && __spy();
      if (w !== was) (say(w), (was = w), (since = 0));
      else since++;
    }
  };
  // a person cannot press what is not listening
  const deaf = () => G.mode === 'wipe' || since < 24,
    press = (b) => b && !deaf() && (say('press ' + (b.id || b.dataset.k || b.textContent.slice(0, 24))), b.click(), true),
    tap = (c) => (key(c), step(2), key(c, true));
  let same = 0,
    lastK = '',
    turns = 0;
  // one thing that somebody would do. calm: they want to get on, and not to look round
  const act = (calm) => {
    turns++;
    const p = G.at,
      k = where();
    same = k === lastK ? same + 1 : 0;
    lastK = k;
    if (G.mode === 'wipe') return step(6);
    if (G.menu.on) {
      const q = vis('#mn-ask button');
      if (q.length) return (press(calm || R() < 0.6 ? q[q.length - 1] : q[0]), step(8));
      if (same > 7 && !G.menu.d.stay) return (tap('Escape'), step(8));
      if (deaf()) return step(8);
      if (['held', 'dead', 'ending', 'results', 'hunt', 'pack'].includes(p) && (calm || R() < 0.6)) return (press($('#mn-b [data-first]') || $('#fr-go') || $('#pk-go') || vis('#mn-b button')[0]), step(8)); // prettier-ignore
      const L = vis('#mn-b button').filter((b) => !/undo|erase|wipe|forget|begin again|start again from nothing|^all$/i.test((b.dataset.k || '') + b.textContent)); // prettier-ignore
      if (!['road', 'title', 'dead', 'shask'].includes(p) && R() < 0.5 && !G.menu.d.stay) return (tap('Escape'), step(8));
      return (press(any(L)) || tap('Escape'), step(8));
    }
    if (p === 'title') return (press(calm ? $('#b-new') : any(vis('#title button'))), step(10));
    if (p === 'cards') return (tap('Enter'), step(8));
    if (p === 'minfo') return (step(30), tap('KeyJ'));
    if (p === 'came') return (step(20), tap('Enter'), step(10));
    if (p === 'talk') return (vis('#talk-o button').length ? press(any(vis('#talk-o button'))) : tap('KeyJ'), step(8));
    if (p) return (press(any(vis(`#${p} button`))), step(10));
    if (G.mode === 'shore') {
      if (same < 2) return step(20);
      const T = G.shore.things.filter((t) => t.use && t.verb());
      if (R() < 0.35 || calm) return (G.shore.up('new'), step(10));
      const t = any(T),
        a = Math.hypot(t.x, t.z) || 1;
      say('use ' + t.id);
      Object.assign(G.sim.p, { x: t.x - (t.x / a) * ((t.r || 0) + 0.8), z: t.z - (t.z / a) * ((t.r || 0) + 0.8) });
      t.use();
      return step(6);
    }
    if (G.mode === 'fight') {
      const sim = G.sim,
        sk = $('#skip');
      if (sk.offsetParent && same > 6) return (sk.click(), step(4), sk.offsetParent && sk.click(), step(4));
      if (sim.p.hp < sim.p.max * 0.4 && sim.p.st !== 'dead' && R() < 0.8) sim.p.hp = sim.p.max;
      const e = sim.enemies.find((q) => sim.alive(q));
      if (e && since > 50) for (let i = 0; i < 3 && sim.alive(e) && sim.enemies.includes(e); i++) sim.hurt(e, e.max * 0.7, 99, R() * 6, 'cut'); // prettier-ignore
      if (sim.goal || (G.ring.on && since > 900)) sim.waves = [];
      if (sim.goal && since > 600 && !G.ring.on) sim.goal.open = 0;
      any([() => tap('KeyJ'), () => tap('KeyK'), () => tap('Space'), () => tap('KeyQ'), () => 0])();
      return step(14);
    }
    step(10);
  };
  // ------------------------------------------------------------ ways in
  const S = window.__save,
    fresh = () => {
      G.store.set(JSON.parse(JSON.stringify({ run: null, ...S })));
    };
  const seats = () => ['reed', 'toad'].slice((R() * 2) | 0).slice(0, 1).concat([any(['abbot', 'cook']), any(['thread', 'puppet']), any(['lamp', 'moth']), 'first']); // prettier-ignore
  // a hunt set out on properly, and then already some way up
  const at = (f, r) => {
    G.shore.up('new', 1);
    for (let i = 0; i < 30 && !(G.run && G.mode !== 'wipe'); i++) step(4);
    for (let i = 0; i < 30 && G.mode !== 'fight'; i++) act(1);
    Object.assign(G.run, { floor: f, room: r, seats: seats(), firstW: 0 });
    if (f && R() < 0.5) G.run.eaten.push('reed');
  };
  const IN = {
    hunt: () => (at((R() * 5) | 0, (R() * 4) | 0), G.redo()),
    set: () => G.shore.up('new'),
    master: () => (at((R() * 5) | 0, 9), G.redo()),
    doors: () => (at((R() * 4) | 0, 1), G.sim.clearField(), G.doors()),
    door: () => {
      at((R() * 4) | 0, 1);
      G.run.door = any(['pool', 'stranger', 'whet', 'shell', 'elite', 'feast', 'stake', 'e_ferry', 'e_smith', 'e_game']);
      if (G.run.door === 'stranger') G.run.meet = any(['student', 'argument', 'seller', 'hand', 'elder']);
      G.redo();
    },
    coast: () => ((G.coast.pick0 = {}), G.shore.up('road', 1)),
    short: () => G.shore.up('short', 1),
    upper: () => {
      at(4, 0);
      Object.assign(G.run, { eaten: ['reed', 'first'], spared: ['lamp', 'abbot'], room: (R() * 4) | 0 });
      G.run.upper = { v: 1, f: (R() * 3) | 0, seats: [R() < 0.5 ? 'clay' : 'clock', R() < 0.5 ? 'grower' : 'onion', 'joiner'], fates: {}, met: [] }; // prettier-ignore
      G.upper.arrived();
    },
    below() {
      G.depths.set({ open: 1, at: (R() * 4) | 0 });
      G.depths.under(R() < 0.8);
    },
    // whoever has a question of their own at the end of it
    ends: () =>
      any([
        () => (G.depths.set({ open: 1, at: 3 }), G.depths.under(true)),
        () => (IN.upper(), Object.assign(G.run, { room: 9 }), (G.run.upper.f = 2), (G.run.upper.won = 0), G.upper.arrived()),
        () => {
          G.shore.up('road', 1);
          for (let i = 0; i < 60 && !(G.run && G.run.road); i++) step(5);
          step(30);
          if (G.menu.on) G.menu.shut(null);
          G.sim.spawn('rest', 0, 0);
          G.coast.kneel(G.sim.enemies.find((q) => q.k === 'rest'));
        },
      ])(),
    rush: () => G.shore.up('rush', 1),
    pell: () => G.pell.enter(any(['title', 'shore'])),
    pelltut: () => (G.setLed({ pellrun: { ...G.pell.L, taught: 0 } }), G.pell.enter('shore')),
    ring: () => G.ring.ui.open(any(['duel', 'trials', 'table', 'two'])),
    kid: () => G.kid.lesson(any(['show', 'hit', 'parry', 'catch', 'still', 'both', 'duel'])),
    yard: () => G.menu.open('practice'),
    home: () => G.home({ from: any(['new', 'left', 'end']) }),
    title: () => G.toTitle(),
    first: () => (G.store.set({ tutDone: 0, run: null }), G.toTitle(), step(60), $('#b-new').click()),
    ending: () => {
      at(4, 9);
      G.ending(R() < 0.5);
    },
  };
  // ------------------------------------------------------------ what can happen to anybody
  let size = null;
  const turned = (w, h) => {
    size = [w, h];
    dispatchEvent(new Event('resize'));
  };
  Object.defineProperty(window, 'innerWidth', { get: () => (size ? size[0] : 640), configurable: true });
  Object.defineProperty(window, 'innerHeight', { get: () => (size ? size[1] : 360), configurable: true });
  let hidden = false;
  Object.defineProperty(document, 'hidden', { get: () => hidden, configurable: true });
  const HIT = {
    pause: () => tap('Escape'),
    pauseTwice: () => (tap('Escape'), step(1), tap('Escape')),
    leave: () => {
      tap('Escape');
      step(26);
      const q = $('#b-quit') || $('#b-dquit');
      if (q && q.offsetParent) (q.click(), step(2), vis('#mn-ask .yes').forEach((b) => b.click()));
    },
    blur: () => dispatchEvent(new Event('blur')),
    away() {
      hidden = true;
      document.dispatchEvent(new Event('visibilitychange'));
      dispatchEvent(new Event('blur'));
      wall += 60000;
      hidden = false;
      document.dispatchEvent(new Event('visibilitychange'));
      dispatchEvent(new Event('focus'));
    },
    turn: () => turned(...(innerWidth > 500 ? [390, 844] : [640, 360])),
    die() {
      const m = G.sim;
      if (G.first.c.tut() || (G.run && G.run.drill)) return; // nobody can be hurt in there
      Object.assign(m.p, { hp: 1, inv: 0 });
      if (m.p.pell) m.p.pell.button = 0;
      if (['fight', 'wait'].includes(G.mode)) for (let i = 0; i < 4 && m.p.st !== 'dead'; i++) ((m.p.inv = 0), m.strike(900, true, null, m.p.x + 1, m.p.z)); // prettier-ignore
    },
    twice() {
      if (deaf()) return;
      const L = vis('.panel.on button');
      if (L.length) for (const b of [any(L), any(L)]) G.mode !== 'wipe' && b.offsetParent && (say('twice ' + (b.id || b.dataset.k || b.textContent.slice(0, 20))), b.click()); // prettier-ignore
    },
    mash() {
      for (let i = 0; i < 30; i++) tap(any(['KeyJ', 'Space', 'Enter', 'KeyK', 'KeyQ', 'Escape', 'Enter', 'KeyJ']));
    },
    glass() {
      const c = document.getElementById('c');
      c.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
      step(5);
      c.dispatchEvent(new Event('webglcontextrestored'));
    },
    back: () => (tap('Backspace'), step(1), tap('Escape')),
  };
  // ------------------------------------------------------------ is this as it should be?
  const state = () => {
    const G = __ets,
      bad = [],
      on = [...document.querySelectorAll('.panel.on')].map((q) => q.id);
    if (on.length > 1) bad.push('two panels ' + on);
    if ((G.panel || '') !== (on[0] || '')) bad.push(`panel is ${G.panel} and ${on} is up`);
    if ((document.body.dataset.panel || '') !== (G.panel || '')) bad.push('data-panel');
    if (G.mode === 'wipe') return bad;
    if (since > 60 && $('#wipe').className) bad.push('the curtain is still ' + $('#wipe').className);
    if (since > 110 && $('#maw').className) bad.push('the jaws are still ' + $('#maw').className);
    if (!$('#skip').hidden && !(G.first.c.tut() || (G.pell.on && G.pell.tut) || (G.run && G.run.kidL) || G.run)) bad.push('skip'); // prettier-ignore
    if (G.mode === 'fight' && !G.panel && since > 40) {
      if (!G.run) bad.push('a fight with no run');
      if (G.cine) bad.push('still looking at ' + G.cine.k);
      if (G.stage.on) bad.push('a stage in a fight');
      if (G.shore.on) bad.push('the shore under a fight');
      if (!G.world.g.visible && !G.pay.pr) bad.push('no floor in ' + G.world.args.join() + (window.__st1 || ''));
      if (G.you.fake) bad.push('still eating');
      if (G.held.on) bad.push('held in a fight');
    }
    if (G.mode === 'shore' && !G.panel && since > 40) {
      if (!G.shore.on) bad.push('no shore');
      const left = ['tut', 'tape', 'view', 'two', 'drill', 'kl', 'fin', 'pellrun', 'nohud'].filter(
        (k) => k in document.body.dataset,
      );
      if (left.length) bad.push('still says ' + left);
      if ($('#ch-eat').textContent.slice(0, 3) !== 'Eat') bad.push('eat is ' + $('#ch-eat').textContent.slice(0, 20));
      for (const q of ['#tip.on', '#boss.on', '#goal.on', '#lick.on', '.half.on', '#cutline.on', '.halfword', '.slashline']) if ($(q) && $(q).offsetParent) bad.push('left over ' + q); // prettier-ignore
      if (G.run) bad.push('a run on the shore');
      if (G.stage.on) bad.push('a stage on the shore');
      if (G.cine) bad.push('cine on the shore ' + G.cine.k);
    }
    if (![G.sim.p.x, G.sim.p.z, G.sim.p.hp].every(Number.isFinite)) bad.push('not a number');
    return bad;
  };
  // can they do anything here? A page with something to press, or somewhere they can walk about
  const alive = () => {
    if (G.mode === 'wipe') return false;
    if (['cards', 'minfo', 'talk', 'came'].includes(G.panel)) return since > 10;
    if (G.panel) return vis(`#${G.panel} button`).length > 0;
    if (G.mode !== 'fight' && G.mode !== 'shore') return false;
    const p = G.sim.p,
      x = p.x,
      z = p.z;
    for (const k of p.x > 0 ? ['KeyA', 'KeyD', 'KeyW', 'KeyS'] : ['KeyD', 'KeyA', 'KeyS', 'KeyW']) {
      key(k);
      step(8);
      key(k, true);
      if (Math.hypot(p.x - x, p.z - z) > 0.15 || G.sim.p !== p || G.panel) return true;
    }
    return false;
  };
  window.moment = (inn, hit, deep) => {
    log.length = 0;
    size = null;
    ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Space'].forEach((k) => key(k, true));
    // put it all away first, by the way anybody would: they leave, and are at home
    step(2);
    for (let i = 0; i < 40 && ['wait', 'grow', 'dead', 'climb', 'wipe', 'cards'].includes(G.mode); i++) act(1);
    if (G.held.on || G.run || G.ring.on || G.pell.on) {
      G.menu.on && G.menu.shut(null);
      G.held.on = false;
      G.held.x.leave();
    }
    for (let i = 0; i < 60 && !(G.mode === 'shore' && !G.panel && since > 30); i++) {
      if (G.mode === 'shore' && G.panel) tap('Escape');
      else if (G.at === 'plcamp' && G.mode !== 'wipe') $('#mn-b [data-k=out]')?.click();
      else if (G.mode === 'title') G.home({ from: 'new' });
      else if (G.panel) act(1);
      else if (G.mode === 'fight' && i % 20 === 19) G.held.x.leave();
      step(10);
    }
    if (G.mode !== 'shore') return { inn, hit, from: '?', bad: ['could not be put away: ' + where()], log: log.slice() };
    fresh();
    say('IN ' + inn);
    IN[inn]();
    // on into it for a while, and then to the next change, and a few frames past that
    for (let i = 0; i < deep; i++) act();
    const w = where();
    for (let i = 0; i < 40 && where() === w; i++) act();
    const at = (R() * R() * 130) | 0;
    step(at);
    say(`HIT ${hit} at ${where()} +${since}`);
    const from = where();
    HIT[hit]();
    // and now nobody touches anything they need not
    let bad = [];
    const t0 = turns;
    let free = 0;
    for (let i = 0; i < 900 && !free; i++) {
      step(4);
      if (since > 70 || (G.panel && since > 30)) free = alive();
    }
    if (!free) bad.push('nothing can be done at ' + where());
    bad.push(...state());
    // and it goes on: from here to somewhere else, and that is all right too
    const seen = new Set();
    for (let i = 0; i < (G.sim.goal ? 260 : 70) && seen.size < 7; i++) {
      act(1);
      seen.add(where());
      if (since > 45) bad.push(...state());
    }
    if (seen.size < 2 && !(G.ring.on && G.ring.on.k === 'drill')) bad.push('it goes nowhere from ' + where());
    void t0;
    return { inn, hit, from, bad: [...new Set(bad)], log: log.slice(), n: G.scene.children.length, to: where() };
  };
  window.ways = () => [Object.keys(IN), Object.keys(HIT)];
};
if (process.argv[1].endsWith('moments.mjs')) {
  const b = await launch(),
    fresh = async () => {
      const p = await open(b, { save: SAVE, every: 10 });
      await p.evaluate((s) => (window.__save = s), SAVE);
      await p.evaluate(inPage, seed);
      if (process.env.SPY) await p.evaluate((s) => (window.__spy = new Function('return ' + s)), process.env.SPY);
      return p;
    };
  let p = await fresh();
  const [ins, hits] = await p.evaluate(() => ways()),
    A = only || ins,
    froms = new Set(),
    bad = [];
  for (let i = 0; i < many; i++) {
    const e0 = errs.length,
      inn = A[(i + seed) % A.length],
      hit = hits[(i * 7 + ((i / A.length) | 0) + seed) % hits.length],
      r = await p.evaluate(([a, h, d]) => {
        try {
          return moment(a, h, d);
        } catch (e) {
          return { inn: a, hit: h, bad: ['threw ' + (e.stack || e).slice(0, 500)], log: [], from: '?' };
        }
      }, [inn, hit, (i * 5 + seed) % 9]); // prettier-ignore
    // a page that has thrown is not a page to go on with
    if (errs.length > e0 || /^threw|put away/.test(r.bad[0] || '')) {
      const q = errs.length;
      p = await fresh();
      void q;
    }
    if (errs.length > e0) r.bad.push('error ' + errs.slice(e0).join(' ').slice(0, 500));
    froms.add(r.from.replace(/\/[^/]*$/, ''));
    if (process.env.LOG) console.log(i, inn, hit, r.from, '->', r.to, r.n, r.bad.join('; '));
    if (r.bad.length) (bad.push(`${i} ${inn} ${hit} at ${r.from}: ${r.bad.join('; ')}`), process.env.LOG && console.log('   ' + r.log.slice(-40).join(' > '))); // prettier-ignore
  }
  ok(`${many} interruptions at ${froms.size} kinds of moment all come to somewhere`, !bad.length, bad.slice(0, 12));
  await done(b);
}
