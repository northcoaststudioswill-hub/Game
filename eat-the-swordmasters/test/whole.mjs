// The whole game, played from the first launch to the last ending, as somebody would: the real page, every panel read at the speed people
// read, going home when it has had enough, talking to whoever is there, trying what is new. It writes down when everything turned up.
//   node test/whole.mjs [first,poor,new,ok,good] [hours of their life] [lives each]     the report      (about 100 times real speed)
//   DIFF=tide starts them on the gentle water    EASY=1 they accept a gentler way when it is offered   FROM=save.json starts from there
//   OUT=out/whole.json keeps every number, and the save at the end of each life
// It knows nothing about any one screen beyond what is in KNOWN below: anything else it reads, and presses what it has not pressed before.
// So what other branches add is met by it too. What a whole life never met is listed at the end, from the tables of the game itself.
import { build } from 'esbuild';
import fs from 'fs';
import { launch, open } from './lib.mjs';
const A = process.argv.slice(2),
  who = (A[0] || 'poor,new,good').split(','),
  HOURS = +(A[1] || 3),
  LIVES = +(A[2] || 1),
  WALL = +(process.env.WALL || 600);
const js = await build({
  stdin: {
    contents: `import { bot, SKILL } from './bot.mjs';
      import * as D from '../src/data.js'; import * as W from '../src/wants.js'; import { STEPS } from '../src/unfold.js'; import { MARKS } from '../src/shipmarks.js';
      import { FUSIONS, FORKS, DUETS } from '../src/forge.js'; import { DOORS } from '../src/run.js'; import { TRIALS } from '../src/trials.js'; import { REGION } from '../src/road.js'; import { PINS, SLATES } from '../src/liverules.js'; import { EVENINGS } from '../src/liveevenings.js';
      window.__all = { D, W, STEPS, MARKS, FUSIONS, FORKS, DUETS, DOORS, TRIALS, REGION, PINS, SLATES, EVENINGS };
      let cur, b; window.__skill = 'new';
      window.__etsBot = s => { if (s !== cur || !b) { cur = s; b = bot(s, SKILL[window.__skill], Math.random); } const r = b(); if (!s.enemies.some(e => e.st !== 'dead')) r.mx = Math.sin(s.t); return { atk: false, dash: false, tech: false, guardP: false, guard: false, ...r, ...(s.p.techs.length > 1 && s.p.lastArt && s.gt - s.p.lastArt.t < 0.5 && Math.random() < 0.05 ? { swap: 1 } : {}) }; };`,
    resolveDir: new URL('.', import.meta.url).pathname,
  },
  bundle: true,
  write: false,
  format: 'iife',
  define: { 'process.argv': '["","x"]' },
});
// ------------------------------------------------------------ somebody's life, inside the page. Gives back what happened so far, and goes on
function live(cfg) {
  const G = window.__ets,
    $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)],
    R = Math.random,
    P = { // how long they stay cross about one room, how often they talk to people, how fast they read
      first: { fed: 3, chat: 0.8, wps: 2.6 }, poor: { fed: 4, chat: 0.8, wps: 3 }, new: { fed: 5, chat: 0.7, wps: 3.4 }, ok: { fed: 7, chat: 0.6, wps: 3.8 }, good: { fed: 12, chat: 0.5, wps: 4 },
    }[cfg.skill], // prettier-ignore
    L = {
      T: 0,
      fight: 0,
      read: 0,
      walk: 0,
      wait: 0,
      hunts: 0,
      homes: 0,
      first: {},
      falls: {},
      rooms: [],
      stuck: [],
      ends: {},
      left: {},
      menus: {},
      old: 0,
      told: {},
      by: {}, // where the reading goes: for each panel how often, how long, and how many words, and the same before the first ending
      said: {},
    };
  window.__skill = cfg.skill;
  window.__etsDry = 40;
  window.__life = L;
  const spend = (k, s) => ((L[k] += s), (L.T += s)),
    seen = new Set(),
    press = new Map(); // what they have pressed before, and how often
  const note = (kind, what, t = '') => {
    const k = kind + ': ' + what;
    if (!what || seen.has(k)) return;
    seen.add(k);
    L.first[k] = { T: Math.round(L.T), h: L.hunts, t: String(t).replace(/\s+/g, ' ').slice(0, 70) };
  };
  const words = (s) => (s || '').split(/\s+/).filter(Boolean).length;
  const readOnce = new Set();
  let lookK = '';
  const read = (e) => {
    let n = 0;
    for (const q of e.querySelectorAll('p,b,span,h2,h3,button,small,em')) {
      if (q.children.length || !q.offsetParent) continue;
      const t = q.textContent.trim();
      if (t && !readOnce.has(t)) (readOnce.add(t), (n += words(t)), cfg.say && (L.said[G.at] = L.said[G.at] || []).push(t));
    }
    // Looking up at a screen takes a moment, once for each screen. (This used to be charged every time the robot asked whether a screen that
    // had not changed was ready to be pressed, forty times for some of them. old: what that came to, to compare with what was written down then)
    const now = G.at + '|' + e.innerText,
      s = n / P.wps + (now === lookK ? 0 : 0.9),
      B = (L.by[G.at] = L.by[G.at] || { n: 0, s: 0, w: 0, s1: 0 });
    if (now !== lookK) B.n++;
    lookK = now;
    B.w += n;
    B.s += s;
    L.old += n / P.wps + 0.9;
    if (!Object.keys(L.ends).length) B.s1 += s;
    spend('read', s);
  };
  const go = (n) => {
    const t = G.sim.gt || 0;
    for (let i = 0; i < n; i++) {
      G.step(1 / 60);
      if (G.panel && i > 2) return i + 1;
    }
    void t;
    return n;
  };
  const vis = (s) => all(s).filter((b) => b.offsetParent && !b.disabled);
  const click = (b) => (b && (press.set(b.textContent, (press.get(b.textContent) || 0) + 1), b.click()), !!b);
  // the one they have not tried, or else the likeliest
  const pick = (L0, main) => {
    if (!L0.length) return false;
    const s = L0.map((b) => [(press.get(b.textContent) || 0) * 1.5 + R() - (main && b.matches(main) ? 0.8 : 0), b]).sort(
      (a, b) => a[0] - b[0],
    );
    return click(s[0][1]);
  };
  let want = 'any', // which ending they are after
    lastPanel = '',
    same = 0,
    fell = 0,
    roomK = '',
    roomT = 0,
    ringT = 0,
    ringF = null,
    met = 0,
    homeK = 0,
    visited = [];
  const plan = () => {
    const E = G.store.get().ends || {};
    want =
      !E.eater && !E.school && !E.between
        ? 'any'
        : !E.eater
          ? 'eat'
          : !E.school
            ? 'spare'
            : !E.between
              ? 'any'
              : ['any', 'eat', 'spare'][(R() * 3) | 0];
  };
  const look = () => {
    const r = G.run,
      s = G.store.get(),
      l = s.led || {};
    for (const id in (l.pace || {}).open || {}) note('new idea', id);
    for (const k in s.ends || {}) if (!L.ends[k]) ((L.ends[k] = Math.round(L.T)), note('ending', k));
    for (const k of l.blades || []) k !== 'drowned' && note('sword', k);
    for (const k in (l.tale || {}).open || {}) note('chapter', k);
    for (const k in (l.upper || {}).ends || {}) if (!L.ends[k]) ((L.ends[k] = Math.round(L.T)), note('ending', k));
    if (r && r.upper) note('above the chair', r.upper.f + 1);
    for (const k in l.m || {}) note('master beaten', k);
    for (const k in (l.pacemet || {}).saw || {}) note('glimpsed', k);
    for (const k in (l.ship || {}).marks || {}) note('mark', k);
    for (const k in (l.grow || {}).open || {}) note('opened', k);
    // as it happens, and (told) when it is written down for good, at the end of the hunt, which is all that used to be looked at
    for (const D of [(r && r.deeds) || {}, l.deeds || {}])
      for (const k in D)
        if (/^(fuse_|duet_|met_|door_|fork_)/.test(k)) {
          note(k.split('_')[0], k.split('_').slice(1).join('_'));
          if (D === l.deeds) L.told[k] ??= Math.round(L.T);
        }
    if (l.kid && l.kid.st) note('student', l.kid.st + (l.kid.st === 'here' ? l.kid.age : ''));
    if (l.tide && l.tide.best) note('tide', l.tide.best);
    if (r && r.below) note('under the step', r.level);
    if (r && r.road) note('coast', (G.coast.R.node(r.road) || {}).region || 'on it');
    // whatever another branch keeps of its own
    for (const b of ['upper', 'wide', 'tale']) if (r && r[b]) note(b, Object.keys(r[b]).slice(0, 3).join());
    if (r && !r.road && !r.below) note('floor', r.floor + 1);
  };
  const kinds = () => {
    for (const e of G.sim.enemies) note(e.master ? 'master met' : 'creature', e.k + (e.elite ? '!' : ''));
  };
  // ---- at home
  const things = () => G.shore.things.filter((t) => t.use && !/^(blade_|tide$)/.test(t.id));
  const atHome = () => {
    const S = G.shore;
    if (homeK !== S.S.day) {
      homeK = S.S.day;
      L.homes++;
      fell = 0;
      visited = [];
      plan();
      look();
      spend('walk', 3);
    }
    const T = things();
    T.forEach((t) => note('shore', t.id, t.name && t.name()));
    // up the raft or the stair, sooner or later
    const E = G.store.get().ends || {},
      ready = E.eater || E.school || E.between,
      raft = T.find((t) => t.id === 'raft'),
      under = T.find((t) => t.id === 'understep'),
      left = T.filter((t) => !visited.includes(t.id) && !['raft', 'understep'].includes(t.id) && (t.verb() || '')),
      go1 = left.filter((t) => !seen.has('used: ' + t.id) || R() < P.chat * 0.5);
    if (go1.length && visited.length < 9) {
      const t = go1[(R() * go1.length) | 0];
      visited.push(t.id);
      note('used', t.id);
      spend('walk', 2.6);
      const a = Math.hypot(t.x, t.z) || 1;
      Object.assign(G.sim.p, { x: t.x - (t.x / a) * ((t.r || 0) + 0.8), z: t.z - (t.z / a) * ((t.r || 0) + 0.8) });
      t.use();
      return go(4);
    }
    // the knock, when somebody is knocking
    if (G.depths.ready && !G.depths.T.open && R() < 0.9) {
      note('knock', 'heard');
      spend('walk', 6);
      const S0 = S.L.stair,
        key = (t) => document.body.dispatchEvent(new KeyboardEvent(t, { code: 'KeyK', bubbles: true, cancelable: true }));
      Object.assign(G.sim.p, { x: S0[0] - 0.6, z: S0[1] + 2, vx: 0, vz: 0 });
      for (let i = 0; i < 2400 && !G.depths.T.open; i++) {
        const k = G.depths.know;
        if (k.st === 'glint' && k.t > G.sim.glint - 0.08) key('keydown');
        G.step(1 / 60);
        key('keyup');
      }
      spend('walk', 15);
      return go(120);
    }
    if (raft && ready && !E.tide && R() < 0.5) return (visited.push('raft'), G.run ? 0 : raft.use(), go(4));
    if (under && under.verb() && !E.supper && R() < 0.6) return (under.use(), go(4));
    spend('walk', 3);
    if (G.shore.up) S.leave('up');
    return go(30);
  };
  // ---- what to do about a panel. Anything not here: read it, press what has not been pressed
  const KNOWN = {
    title: () => click($('#b-cont')?.offsetParent && R() < 0.3 ? $('#b-cont') : $('#b-new')),
    cards: () => (G.tale.finish && G.tale.finish(), click($('#card-b'))),
    minfo: () => (G.tale.finish && G.tale.finish(), G.cine && G.cine.t > 0.5 && G.endIntro(), 1),
    choice: () => {
      const T = $('#ch-3:not([hidden])');
      if (T && T.offsetParent && R() < 0.7) return click(T);
      const eat = want === 'eat' ? 0.95 : want === 'spare' ? 0.05 : 0.5;
      return click($(R() < eat ? '#ch-eat' : '#ch-sp'));
    },
    dead: () => {
      fell++;
      const k = (G.run && (G.run.below ? 'under ' + G.run.level : `${G.run.floor + 1}.${G.run.room >= 3 ? (G.run.seats || [])[G.run.floor] : G.run.room + 1}`)) || '?';
      L.falls[k] = (L.falls[k] || 0) + 1;
      if (cfg.easy && $('#b-easy').offsetParent && R() < 0.5) return (note('gentler', 'taken'), click($('#b-easy')));
      if (fell >= P.fed) return ((fell = 0), (L.left[k] = (L.left[k] || 0) + 1), click($('#b-dquit')));
      return click($('#b-retry'));
    },
    reward: () => pick(vis('#rw .pick')),
    doors: () => {
      vis('#dr .pick').forEach((b) => note('door seen', b.querySelector('b').textContent));
      return pick(vis('#dr .pick'));
    },
    // it can be pressed when everything on it has come in, by the clock on the wall, and this clock is a good deal quicker
    came: () => {
      const n0 = performance.now;
      performance.now = () => n0.call(performance) + 9000;
      (click($('#cm-go')), click($('#cm-go')));
      performance.now = n0;
    },
    tides: () => (vis('#td-l button').length && R() < 0.6 && click(vis('#td-l button').pop()), click($('#td-go'))),
    pack: () => click($('#pk-go')),
    road: () => pick(vis('#rm-l .way:not(.no)')) || pick(vis('#road button')),
    shask: () => pick(vis('#sa-o button')),
    talk: () => {
      const O = vis('#talk-o button');
      return O.length ? pick(O) : (G.shore.next(), 1);
    },
    held: () => click($('#b-res')),
    swords: () => pick(vis('#mn-b .mrow:not(.no)')) || (G.menu.back(), 1),
    // setting out, from the title
    hunt: () => (vis('#mn-ask button').length ? click(vis('#mn-ask button').pop()) : click($('#fr-go')) || (G.menu.back(), 1)),
    ending: () => (plan(), click($('#b-end'))),
    results: () => (same < 1 && R() < 0.4 ? (G.menu.turn(1), 1) : click($('#b-on')) || click(vis('#mn-b .word')[0]) || (G.menu.turn(1), 1)),
    // the ring: a trial or two, a duel, and out again. Not the one for two people
    rg: () => {
      const back = vis('#rg .x')[0];
      if (ringT > L.T - 60 || same > 14) return ((ringT = 0), click(back));
      const tab = vis('#rg [data-tab]').filter((b) => b.dataset.tab !== 'two');
      // practice never ends, so it is not where most of an evening goes
      if (same < 2 && tab.length) return click(tab.find((b) => b.dataset.tab === ['trials', 'trials', 'trials', 'table', 'duel', 'drill'][(R() * 6) | 0]) || tab[0]);
      const go1 = vis('#rg .rf .btn')[0];
      if (same > 4 && go1) return ((ringT = L.T), note('ring', $('#rg [aria-pressed=true]')?.textContent || 'a fight'), click(go1));
      return pick(vis('#rg .rb button')) || click(go1 || back);
    },
    bk: () => click(vis('#bk .x')[0] || vis('#bk button').pop()),
    ph: () => (G.ring.album.close(), 1),
  }; // prettier-ignore
  // any page of the menus that is not above: read it, try something on it, and go back. A question over the top of one gets an answer
  const page = () => {
    const q = vis('#mn-ask button');
    if (q.length) return click(q[(R() * q.length) | 0]);
    if (same > 2 || R() < 0.4) return (G.menu.back(), 1);
    return (
      pick(vis('#mn-b button').filter((b) => b.id !== 'sm-ti' && !/undo|^all$|^go$/.test(b.dataset.k || ''))) ||
      (G.menu.back(), 1)
    );
  };
  const what = () => (G.menu.on ? '#menu' : '#' + G.at);
  let quiet = 0,
    key = '';
  // one go: runs until ms have gone by
  window.__more = (ms) => {
    const t0 = performance.now();
    while (performance.now() - t0 < ms && L.T < cfg.hours * 3600) {
      const f0 = G.sim.t,
        n = go(G.mode === 'fight' ? 45 : 8);
      const fighting = ['fight', 'wait', 'dead'].includes(G.mode) && !G.panel;
      spend(fighting ? 'fight' : 'wait', n / 60);
      void f0;
      if (G.mode === 'fight') kinds();
      if (!G.run && met) met = 0;
      if (G.run && !met) ((met = 1), G.run.ring || G.run.kidL || L.hunts++);
      const r = G.run,
        rk = r ? [r.floor, r.room, r.below ? r.level : '', r.road ? r.road.at : ''].join() : '';
      if (rk !== roomK) {
        if (roomK && r) L.rooms.push(Math.round(L.T - roomT));
        roomK = rk;
        roomT = L.T;
        fell = 0;
        look();
      }
      const p = G.at,
        k = [
          p,
          G.mode,
          rk,
          G.sim.t > (window.__st || 0) + 0.2 ? Math.round(G.sim.t) : '',
          p && $(what()) ? $(what()).textContent.length : '',
        ].join('|');
      window.__st = G.sim.t;
      quiet = k === key ? quiet + n / 60 : 0;
      key = k;
      if (G.ring.on !== ringF) ((ringF = G.ring.on), (ringT = L.T)); // another fight
      // something that does not end: written down, and walked away from
      if (quiet > 40 || (G.ring.on && L.T - ringT > 240 && G.mode === 'fight')) {
        if (!G.ring.on || !['drill', 'watch'].includes(G.ring.on.k))
          L.stuck.push({
            T: Math.round(L.T),
            k: k.slice(0, 80),
            ring: G.ring.on ? G.ring.on.k + ' ' + G.sim.enemies.map((e) => e.k + ':' + e.st + ':' + Math.round(e.hp)).join() : 0,
          });
        quiet = 0;
        ringT = L.T;
        if (G.ring.on) G.ring.leave();
        else if ($('#skip').offsetParent) ($('#skip').click(), $('#skip').click());
        else G.home({ from: 'left' });
        go(90);
        continue;
      }
      if (G.mode === 'wipe') continue;
      if (p) {
        if (p !== lastPanel)
          ((lastPanel = p), (same = 0), note('panel', p, $(what())?.innerText), (L.menus[p] = (L.menus[p] || 0) + 1));
        else same++;
        const e = $(what());
        if (e) read(e);
        // a choice ignores whoever is still mashing
        const other = () => (G.menu.on ? page() : pick(vis('#' + p + ' button'), '.btn'));
        if (
          (['reward', 'doors', 'choice', 'meet', 'fuse', 'cards', 'road'].includes(p) || (G.menu.on && G.menu.d.hold)) &&
          same === 0
        ) {
          const now = performance.now;
          const at = now.call(performance) + 400;
          performance.now = () => Math.max(at, now.call(performance));
          (KNOWN[p] || other)();
          performance.now = now;
        } else (KNOWN[p] || other)();
        continue;
      }
      lastPanel = lookK = '';
      if (G.mode === 'shore') atHome();
    }
    look();
    return { T: L.T, ends: Object.keys(L.ends).length, hunts: L.hunts };
  };
}
// what the tables of the game have in them that this life never met
function never() {
  const { D, W, STEPS, MARKS, FUSIONS, FORKS, DUETS, DOORS, TRIALS, REGION, PINS, SLATES, EVENINGS } = window.__all,
    s = __ets.store.get(),
    l = s.led || {},
    d = l.deeds || {},
    F = window.__life.first,
    miss = (L, has) => L.filter((k) => !has(k));
  return {
    'new ideas': [STEPS.length, miss(STEPS.map((q) => q.id), (k) => (l.pace || {}).open?.[k] != null)],
    masters: [Object.keys(D.MASTERS).length, miss(Object.keys(D.MASTERS), (k) => (l.m || {})[k])],
    creatures: [Object.keys(D.ENEMIES).length, miss(Object.keys(D.ENEMIES), (k) => d['kill_' + k] || F['creature: ' + k])],
    'hidden things': [PINS.length, miss(PINS.map((q) => q.id), (k) => ((l.live || {}).pins || {})[k])],
    slates: [SLATES.length, miss(SLATES.map((q) => q.id), (k) => ((l.live || {}).slate || {})[k])],
    evenings: [EVENINGS.length, miss(EVENINGS.map((q) => q.id), (k) => ((l.live || {}).eve || {})[k])],
    swords: [Object.keys(D.BLADES).length, miss(Object.keys(D.BLADES), (k) => (l.blades || []).includes(k))],
    growths: [D.MUTATIONS.length + D.DEEP.length, miss([...D.MUTATIONS, ...D.DEEP].map((m) => m.id), (k) => ((l.ring || {}).mut || []).includes(k))],
    fusions: [FUSIONS.length, miss(FUSIONS.map((f) => f.id), (k) => d['fuse_' + k])],
    'arts that fork': [Object.values(FORKS).flat().length, miss(Object.entries(FORKS).flatMap(([a, L]) => L.map((f) => a + '_' + f.id)), (k) => d['fork_' + k])],
    duets: [DUETS.length, miss(DUETS.map((f) => f.id), (k) => d['duet_' + k])],
    doors: [Object.keys(DOORS).length, miss(Object.keys(DOORS), (k) => d['door_' + k] || k === 'hunt')],
    strangers: [D.STRANGERS.length, miss(D.STRANGERS.map((q) => q.id), (k) => d['met_' + k])],
    wants: [W.WANTS.length, miss(W.WANTS.map((q) => q.id), (k) => (l.grow || {}).met?.[k] != null)],
    finds: [W.FINDS.length, miss(W.FINDS.map((q) => q.id), (k) => ((l.grow || {}).finds || []).includes(k))],
    marks: [MARKS.length, miss(MARKS.map((q) => q.id), (k) => (l.ship || {}).marks?.[k] != null)],
    trials: [TRIALS.length, miss(TRIALS.map((q) => q.id), (k) => ((l.ring || {}).got || {})[k]?.[0])],
    'places on the coast': [Object.keys(REGION).length, miss(Object.keys(REGION), (k) => F['coast: ' + k])],
    endings: [Object.keys(D.ENDINGS).length + 2, miss([...Object.keys(D.ENDINGS), 'supper', 'tide'], (k) => (s.ends || {})[k])],
  }; // prettier-ignore
}
// ------------------------------------------------------------ all of them, side by side
const b = await launch(),
  from = process.env.FROM
    ? fs.readFileSync(process.env.FROM, 'utf8')
    : JSON.stringify({ opt: { diff: process.env.DIFF || 'swim', still: 1, said: 0 } }),
  errs = [],
  t0 = Date.now();
const one = async (skill, n) => {
  const p = await open(b, { save: from, keep: true, story: true, viewport: { width: 1000, height: 600 } });
  p.on('pageerror', (e) => errs.push(skill + ' ' + (e.stack || e).slice(0, 300)));
  await p.addScriptTag({ content: js.outputFiles[0].text });
  await p.evaluate(() => {
    __ets.R.render = () => {};
    __ets.audio.play = () => {};
  }).catch(() => {}); // prettier-ignore
  await p.evaluate(live, { skill, hours: HOURS, easy: !!process.env.EASY, say: !!process.env.SAY });
  let r = { T: 0 };
  while (r.T < HOURS * 3600 && Date.now() - t0 < WALL * 1000)
    r = await p.evaluate(() => {
      try {
        return __more(4000);
      } catch (e) {
        // the game broke. Written down, and they start again from where the page would: the title
        const L = window.__life;
        L.broke = [...(L.broke || []), `${Math.round(L.T / 60)} min: ${String(e.stack || e).split('\n').slice(0, 3).join(' ')}`]; // prettier-ignore
        L.T += 30;
        try {
          __ets.toTitle();
        } catch (_) {}
        return L.broke.length > 12 ? { T: 1e9 } : { T: L.T };
      }
    });
  const L = await p.evaluate(() => window.__life),
    miss = await p.evaluate(never),
    save = await p.evaluate(() => __ets.store.get());
  await p.context().close();
  return { skill, n, L, miss, save };
};
const lives = await Promise.all(who.flatMap((s) => Array.from({ length: LIVES }, (_, i) => one(s, i + 1))));
await b.close();
// ------------------------------------------------------------ what it came to
const hm = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`,
  pc = (a, b) => ((a / b) * 100).toFixed(0) + '%';
for (const { skill, n, L, miss } of lives) {
  console.log(`\n==== ${skill} ${n}: ${hm(L.T)} of their life, ${L.hunts} hunts, home ${L.homes} times. Fighting ${pc(L.fight, L.T)}, reading and choosing ${pc(L.read, L.T)}, walking about ${pc(L.walk, L.T)}, doors opening ${pc(L.wait, L.T)}`);
  const B = Object.entries(L.by).sort((a, b) => b[1].s - a[1].s);
  console.log('reading  ' + B.slice(0, 14).map(([k, v]) => `${k} ${(v.s / 60).toFixed(1)} min (${v.n} times, ${v.w} words)`).join(', '));
  console.log('endings  ' + (Object.entries(L.ends).map(([k, t]) => `${k} ${hm(t)}`).join(', ') || 'none'));
  const F = Object.entries(L.first).sort((a, b) => a[1].T - b[1].T);
  if (LIVES < 3) {
    let h = -1,
      row = [];
    const out = () => row.length && console.log(`  hunt ${String(h).padStart(2)}  ${hm(row[0][1].T)}  ${row.map(([k]) => k).join(' | ')}`.slice(0, 520));
    for (const f of F) {
      if (/^(panel|used|door seen|creature)/.test(f[0]) && f[1].h > 3) continue;
      if (f[1].h !== h) (out(), (h = f[1].h), (row = []));
      row.push(f);
    }
    out();
  }
  // the longest stretches with nothing they had not seen before
  const T = [0, ...F.filter(([k]) => !/^(used|door seen|panel)/.test(k)).map(([, v]) => v.T), Math.round(L.T)],
    gaps = T.slice(1).map((t, i) => [t - T[i], T[i]]).sort((a, b) => b[0] - a[0]);
  console.log('nothing new for  ' + gaps.slice(0, 6).map(([g, at]) => `${Math.round(g / 60)} min from ${hm(at)}`).join(', '));
  console.log('fell most at  ' + (Object.entries(L.falls).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => `${k} ${v}${L.left[k] ? ` (went home ${L.left[k]})` : ''}`).join(', ') || 'nowhere'));
  if (L.broke) console.log(`BROKE ${L.broke.length} times  ` + [...new Set(L.broke)].slice(0, 5).join('\n   '));
  if (L.stuck.length) console.log('STUCK  ' + L.stuck.slice(0, 8).map((s) => `${hm(s.T)} ${s.k}${s.ring ? ' ring ' + s.ring : ''}`).join(' ; '));
  console.log('never met  ' + Object.entries(miss).filter(([, [, m]]) => m.length).map(([k, [of, m]]) => `${k} ${m.length} of ${of}${m.length < 9 ? ' (' + m.join(' ') + ')' : ''}`).join('; '));
} // prettier-ignore
// in a few numbers. late: the eight who live along the coast and above the chair
const LATE = ['horse', 'pen', 'house', 'clay', 'clock', 'grower', 'onion', 'joiner'],
  H2 = Math.min(2, HOURS) * 3600;
console.log(
  '\n          first ending  late ones by then     by two hours          longest with nothing new   reading    (each as it was counted before)  other endings',
);
for (const { skill, n, L } of lives) {
  const e1 = Math.min(...Object.values(L.ends), 1e9),
    F = Object.entries(L.first),
    who = (t, kind) => LATE.filter((k) => (L.first[kind + ': ' + k] || { T: 1e9 }).T <= t),
    say = (t) => `${who(t, 'master met').length} fought, ${LATE.filter((k) => who(t, 'glimpsed').includes(k) && !who(t, 'master met').includes(k)).length} seen`,
    T = [0, ...F.filter(([k]) => !/^(used|door seen|panel)/.test(k)).map(([, v]) => v.T).filter((t) => t < H2).sort((a, b) => a - b), Math.min(L.T, H2)],
    g = T.slice(1).map((t, i) => t - T[i]).sort((a, b) => b - a),
    T0 = [0, ...F.filter(([k]) => !/^(used|door seen|panel|fuse|duet|met|door|fork)/.test(k)).map(([, v]) => v.T), ...Object.values(L.told)].filter((t) => t < H2).sort((a, b) => a - b).concat(Math.min(L.T, H2)),
    g0 = Math.max(...T0.slice(1).map((t, i) => t - T0[i]));
  console.log(`${(skill + ' ' + n).padEnd(9)} ${(e1 < 1e9 ? hm(e1) : 'none').padEnd(13)} ${say(Math.min(e1, H2)).padEnd(21)} ${say(H2).padEnd(21)} ${(g.slice(0, 3).map((q) => (q / 60).toFixed(1)).join(', ') + ' (' + (g0 / 60).toFixed(1) + ')').padEnd(26)} ${pc(L.read, L.T).padEnd(10)} ${pc(L.old, L.T - L.read + L.old).padEnd(27)} ${Object.entries(L.ends).filter(([, t]) => t > e1).map(([k, t]) => k + ' ' + hm(t)).join(', ')}`);
} // prettier-ignore
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(lives));
if (errs.length) console.log('ERRORS', [...new Set(errs)].slice(0, 6));
console.log(`\n${lives.reduce((a, l) => a + l.L.T, 0) / 3600 | 0} hours of play in ${((Date.now() - t0) / 1000).toFixed(0)}s`); // prettier-ignore
