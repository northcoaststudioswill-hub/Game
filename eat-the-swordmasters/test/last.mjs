// The last of the pages to go on the menu system, in the real page: a hunt that is waiting, how high the water is, packing, the coast's map, the page after
// the very last floor, the ring and its book, the long table, being Pell at home; and what is paper over a picture: the sand, two in one, a card, a picture being made.
// Every one of them by mouse, with keys only, with a pad only and with one thumb; back from all of them; and whether it fits, at every size, with the largest words, and with nothing moving.
//   PART=keys,pad,mouse,thumb,sea,fits,fits2,fits3 node test/last.mjs
import { launch, open, ok, done, part } from './lib.mjs';
const b = await launch(),
  ALL = 'reed abbot cook puppet thread lamp first toad moth horse pen house'.split(' '),
  IDEAS = 'shell pool whet kin elite stranger fork t_sand pell sword early wants road pellrun leve finds wear wpiece wlong werrands marks special tides rush clues upper'.split(' '), // prettier-ignore
  LATE = (opt) => ({
    tutDone: 1,
    ends: { school: 1, eater: 1, tide: 1 },
    opt,
    led: {
      blades: ['drowned', 'needle', 'penance'],
      blade: 'needle',
      m: Object.fromEntries(ALL.map((k, i) => [k, { ate: 1 + (i % 2), spared: 1 }])),
      deeds: { hunt: 20, won: 3, kill: 300, parry: 200, died: 20, floor: 5, streak: 9 },
      best: 1000,
      rush: 500,
      mast: { needle: { n: 90, lv: 3 } },
      pell: { n: 6 },
      tide: { v: 1, best: 5, done: 4, open: 1, below: 1, asked: 5, set: 2, heard: { pool: 1, chair: 1, elder: 1 } },
      ship: { v: 1, marks: {} },
      pace: { v: 1, rooms: 300, homes: 30, all: 3, last: 1, open: Object.fromEntries(IDEAS.map((k) => [k, 1])) },
      upper: { v: 1, up: 1, top: 1, ends: {}, met: {} },
      ring: { v: 1, n: 9, has: { ring: 1, trials: 1, book: 1, album: 1, table: 1, two: 1 }, got: { five: [1, 1, 0], red: [1, 0, 0], small: [1, 0, 0] } }, // prettier-ignore
      road: { n: 2, done: 1, asked: 1 },
      pellrun: { v: 1, n: 5, taught: 1, buttons: 14, told: { weather: 1, wet: 1, excuse: 1, post: 1 }, met: { reed: { n: 2, kept: 1, back: 1 }, abbot: { n: 1, kept: 0, back: 1 } }, caught: { reed: 2, rush: 3, stilt: 1, abbot: 1 }, last: { hook: 1 }, ends: {} }, // prettier-ignore
    },
    shore: { v: 1, day: 30, hunts: 30, home: Object.fromEntries(ALL.map((k) => [k, 1])), seen: {}, said: Object.fromEntries(ALL.map((k) => [k, { s: [0, 1, 2, 3, 4, 5], on: {}, day: 0, rday: 0, small: 0 }])), mem: {}, stir: 0 }, // prettier-ignore
  });
const KIT = () => {
  const G = __ets;
  window.$ = (s) => document.querySelector(s);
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
  const grown = () => until(() => (read(), G.panel === 'reward' || G.panel === 'fuse' ? $(`#${G.panel} :is(.pick,#fu-b)`).click() : 0, G.mode === 'intro' && G.endIntro(), G.mode === 'fight' && !G.panel)); // prettier-ignore
  // each page: how to get to it, and where you are when you go back from it
  window.PAGES = {
    shask: [
      () => {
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
      null,
    ],
    tides: [() => (away(), G.depths.mark(null, () => 0)), null],
    pack: [() => (away(), G.coast.pack()), null],
    road: [() => (away(), (G.coast.pick0 = {}), G.shore.up('road', 1), until(() => (read(), G.at === 'road'))), 'held'],
    upage: [
      () => {
        away();
        G.shore.up('short', 1);
        grown();
        Object.assign(G.run, { eaten: ['reed', 'lamp', 'clock'], spared: ['abbot', 'thread', 'first', 'grower', 'joiner'], seats: ['reed', 'abbot', 'thread', 'lamp', 'first'], time: 1900, deaths: 4 }); // prettier-ignore
        G.run.upper.seats = ['clock', 'grower', 'joiner'];
        G.upper.page('bottom', { kid: { name: 'Pim', way: 'own' }, pell: 'back', under: 1, sea: 1 });
      },
      'results',
    ],
    rg: [() => (away(), G.ring.ui.open('duel')), null],
    trials: [() => (away(), G.ring.ui.open('trials')), null],
    table: [() => (away(), G.ring.ui.open('table')), null],
    two: [() => (away(), G.ring.ui.open('two')), null],
    bk: [() => (away(), G.ring.ui.openBook()), null],
    rt: [() => (away(), G.ring.sitDown('needle'), until(() => G.at === 'rt')), null],
    plcamp: [() => (away(), G.pell.enter('x'), until(() => (read(), G.at === 'plcamp'))), null],
    basket: [() => (PAGES.plcamp[0](), $('[data-pl=basket]').click()), 'plcamp'],
    rack: [() => (PAGES.plcamp[0](), $('[data-pl=rack]').click()), 'plcamp'],
    post: [() => (PAGES.plcamp[0](), $('[data-pl=post]').click()), 'plcamp'],
    window: [() => (PAGES.plcamp[0](), $('[data-pl=window]').click()), 'plcamp'],
  };
  window.IS = { trials: 'rg', table: 'rg', two: 'rg', basket: 'plbook', rack: 'plbook', post: 'plbook', window: 'plbook' };
  // where it has got to, once it has stopped going there
  window.land = () => (until(() => G.mode !== 'wipe', 400), adv(6, null, false), G.at === 'came' ? 'came' : G.at);
  window.still0 = () => document.getAnimations().forEach((a) => { try { a.effect.getComputedTiming().iterations < 9 && a.finish(); } catch (e) {} }); // prettier-ignore
};
const page = async (o = {}) => {
  const p = await open(b, { save: LATE(o.opt), viewport: { width: 640, height: 360 }, deviceScaleFactor: 0.5, ...o });
  await p.evaluate(KIT);
  return p;
};
const NAMES = 'shask tides pack road upage rg trials table two bk rt plcamp basket rack post window'.split(' ');
// somebody who has just opened it, and has let the first third of a second go by
const go = async (p, n) => {
  const at = await p.evaluate((n) => (PAGES[n][0](), adv(3), __ets.at), n);
  await p.waitForTimeout(380);
  return at;
};
const here = (p) => p.evaluate(() => [__ets.at, __ets.menu.tab, document.activeElement && (document.activeElement.id || document.activeElement.dataset.k || document.activeElement.dataset.tab)]); // prettier-ignore
// ---------------------------------------------------------------- keys and nothing else
if (part('keys')) {
  const p = await page(),
    bad = [];
  for (const n of NAMES) {
    const at = await go(p, n),
      a = await here(p),
      tap = async (k) => (await p.keyboard.press(k), await p.evaluate(() => adv(2, null, false)));
    if (at !== (await p.evaluate((n) => IS[n] || n, n))) bad.push([n, 'never opened', at]);
    if (!a[2]) bad.push([n, 'nothing is picked']);
    // somewhere else, and back again
    const seen = new Set();
    for (const k of ['ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowUp'])
      (await tap(k), seen.add((await here(p))[2]));
    if (seen.size < 2 && !['rt'].includes(n)) bad.push([n, 'the arrows go nowhere', ...seen]);
    if ((await here(p))[0] !== at) bad.push([n, 'an arrow left the page', (await here(p))[0]]);
    await tap('Escape');
    const z = await p.evaluate(() => land()),
      want = await p.evaluate((n) => PAGES[n][1], n);
    if (z !== want && (n !== 'upage' || z === n)) bad.push([n, 'back went to', z, 'and not', want]);
  }
  ok('with keys only: something is picked, the arrows go somewhere, and Escape goes back one, from every page', !bad.length, bad);
  // what somebody most likely wants is one press of Enter
  const first = {};
  for (const n of ['shask', 'tides', 'pack', 'road', 'rg', 'trials', 'table', 'two', 'rt', 'plcamp']) {
    await go(p, n);
    await p.keyboard.press('Enter');
    first[n] = await p.evaluate(async () => (adv(24, null, false), until(() => __ets.mode !== 'wipe' && !['tides', 'shask', 'pack'].includes(__ets.at), 500), [__ets.mode, __ets.at])); // prettier-ignore
  }
  const gone = Object.entries(first).filter(([n, [m, a]]) =>
    n === 'tides' ? m !== 'shore' || a : m === 'shore' && !['road'].includes(n),
  );
  ok('and Enter does what most people want of it, once', !gone.length, first);
}
// ---------------------------------------------------------------- a pad and nothing else
if (part('pad')) {
  const p = await page(),
    bad = [];
  await p.evaluate(() => {
    window.gp = { connected: true, index: 0, id: 'xbox', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; // prettier-ignore
    navigator.getGamepads = () => [gp];
    window.tap = (i, n = 2) => ((gp.buttons[i].pressed = true), adv(1, null, false), (gp.buttons[i].pressed = false), adv(n, null, false)); // prettier-ignore
  });
  for (const n of NAMES) {
    await go(p, n);
    const r = await p.evaluate(async (n) => {
      const G = __ets,
        at = G.at,
        who = () => document.activeElement && (document.activeElement.id || document.activeElement.dataset.k),
        o = [];
      tap(13);
      o.push(who());
      tap(12);
      o.push(who());
      const tab = G.menu.tab;
      tap(5);
      const turned = G.menu.tab !== tab || !tab;
      if (G.at !== at) return [n, 'moving about left the page', G.at];
      tap(1);
      const z = land();
      if (!o[0] || !o[1]) return [n, 'nothing is picked', ...o];
      if (!turned) return [n, 'the shoulder does not turn the page'];
      if (z !== PAGES[n][1] && (n !== 'upage' || z === n)) return [n, 'B went to', z];
      return null;
    }, n);
    if (r) bad.push(r);
  }
  ok('with a pad only: up, down, the shoulders, and B goes back one, from every page', !bad.length, bad);
  // all the way out to a place on the coast, and to somebody in the ring
  await go(p, 'road');
  const out = await p.evaluate(async () => {
    const G = __ets,
      was = G.run.road.at;
    tap(0, 60);
    return [was, G.run.road.at, G.mode];
  });
  ok('A sets off for wherever is picked on the map', out[0] !== out[1], out);
  await p.evaluate(() => until(() => __ets.mode === 'fight' || __ets.panel, 600));
}
// ---------------------------------------------------------------- the mouse, really clicking
if (part('mouse')) {
  const p = await page({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 0.3 }),
    bad = [];
  const press = async (n, sel, f, more = 40) => {
    await go(p, n);
    await p.evaluate(() => still0());
    await p.click(sel, { timeout: 9000 });
    const r = await p.evaluate(`(adv(${more}, null, false), until(() => __ets.mode !== 'wipe', 300), (${f})(__ets))`);
    if (!r) bad.push([n, sel, await here(p)]);
  };
  await press('shask', '#sa-o button:nth-child(3)', '(G) => G.mode === "shore" && !G.panel');
  await press('tides', '#td-l button:nth-child(4)', '(G) => G.at === "tides" && document.querySelector("#td-n, .lastsay b").textContent === "Shut doors"'); // prettier-ignore
  await press('tides', '#td-go', '(G) => !G.panel && G.depths.T.set === 2');
  await press('pack', '#pk-l [data-k=l_abbot]', '(G) => G.at === "pack" && document.querySelector("#pk-l [data-k=l_abbot]").getAttribute("aria-pressed") === "true"'); // prettier-ignore
  await press('pack', '#pk-go', '(G) => !!G.run && !!G.run.road');
  await press('road', '#rm-l .wait, #rm-l .way:not(.no)', '(G) => G.run.road.step > 0');
  await press('road', '.lastspots .nd.go', '(G) => G.run.road.at !== 0 && G.at !== "road"');
  await press('upage', '#up-go', '(G) => G.at !== "upage" && G.mode !== "end" || G.at === "results"');
  await press(
    'rg',
    '#rg [data-k=w_toad]',
    '(G) => G.at === "rg" && document.querySelectorAll("#rg .mtile[aria-pressed=true]").length === 2',
  );
  await press('rg', '#rg-go', '(G) => G.mode === "fight" && !!G.ring.on');
  await press('trials', '#rg [data-k=t_red]', '(G) => /Red means leave/.test(document.querySelector(".lastsay b").textContent)');
  await press('trials', '#rg-go', '(G) => G.ring.on.k === "trial"');
  await press('table', '#rg-go', '(G) => G.at === "rt"');
  await press('rt', '.crs', '(G) => G.mode === "fight" && G.ring.on.k === "table"');
  await press('two', '#rg-go', '(G) => G.mode === "fight" && G.ring.on.k === "two"');
  await press('basket', '[data-buy]:not(:disabled)', '(G) => G.pell.L.buttons < 14 && Object.keys(G.pell.L.last).length > 1');
  await press('rack', '[data-rack=rush]', '(G) => G.pell.L.rack === "rush"');
  await press('window', '[data-page=weather]', '(G) => G.at === "cards"', 60);
  await press('plcamp', '[data-pl=out]', '(G) => G.mode === "shore" && !G.pell.on');
  ok('with a mouse: everything there is to press does it, wherever it was drawn', !bad.length, bad);
}
// ---------------------------------------------------------------- the map of the coast, and the water by the stair
if (part('sea')) {
  const p = await page({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 0.3 });
  await go(p, 'road');
  const r = await p.evaluate(async () => {
    const G = __ets,
      J = () => G.run.road,
      R = G.coast.R,
      o = { lost: [], n: 0 };
    // every place there is on it: all of the ways out have a sign on the model, on the clear part of the screen and none on top of another
    const N = R.chart(J()).N;
    for (const n of N) {
      if (n.kind === 'end') continue;
      Object.assign(J(), { at: n.id, path: [0, n.id], sea: n.c - 1.5, done: { [n.id]: 1 } });
      G.coast.map();
      adv(70, null, false);
      const W = R.ways(J()).filter((q) => !q.no),
        S = [...document.querySelectorAll('.lastspots .nd')].map((e) => e.getBoundingClientRect());
      o.n += W.length;
      if (S.length !== W.length) o.lost.push([n.name, S.length, W.length]);
      const fwd = [...document.querySelectorAll('#rm-l .way:not(.no)')].map((e) => e.dataset.k).filter((k) => k !== 'wait');
      for (const k of fwd) {
        const e = document.querySelector(`.lastspots [data-k=${k}]`),
          b = e && e.getBoundingClientRect(),
          x = b && b.x + b.width / 2,
          y = b && b.y + b.height / 2;
        if (!b || x < innerWidth * 0.44 || x > innerWidth - 8 || y < 8 || y > innerHeight - 60) o.lost.push([n.name, k, x | 0, y | 0]);
        else if (document.elementFromPoint(x, y) !== e && !document.elementFromPoint(x, y)?.classList.contains('nd')) o.lost.push([n.name, k, 'under something']); // prettier-ignore
      }
    }
    // the water: wait for it, and it moves, and so does what is behind you
    Object.assign(J(), { at: 0, path: [0], sea: -2, done: {} });
    G.coast.map();
    adv(5, null, false);
    const w = R.water(J()),
      s = J().sea;
    if (!document.querySelector('#rm-l .wait')) J().step++;
    G.coast.wait();
    adv(3, null, false);
    o.turned = [w, R.water(J()), s, J().sea, document.querySelector('.lastwater b').textContent];
    // stopped, and there again
    key('Escape');
    adv(2, null, false);
    key('Escape', 1);
    o.held = G.at;
    G.menu.back();
    adv(2, null, false);
    o.back = [G.at, G.menu.stack.length, G.held.on];
    return o;
  });
  ok(
    `every way on from every place on the map has a sign you can see and press (${r.n} of them)`,
    !r.lost.length,
    r.lost.slice(0, 6),
  );
  ok('waiting turns the water, and lets it come closer', r.turned[0] !== r.turned[1] && r.turned[3] > r.turned[2], r.turned);
  ok('stopping it and going on is the map again', r.held === 'held' && r.back.join() === 'road,1,false', [r.held, r.back]);
  const t = await p.evaluate(async () => {
    const G = __ets,
      o = [];
    PAGES.tides[0]();
    adv(90, null, false);
    for (const i of [0, 5, 2]) {
      document.querySelector(`#td-l button:nth-child(${i + 1})`).click();
      adv(4, null, false);
      o.push([i, document.querySelector('.lastsay b').textContent, document.querySelectorAll('#td-l .on').length, document.querySelectorAll('#td-l .top').length]); // prettier-ignore
    }
    document.querySelector('#td-s').click();
    document.querySelector('#td-go').click();
    adv(3, null, false);
    return { o, set: G.depths.T.set, bare: G.depths.T.bare, at: G.at };
  });
  ok(
    'the water stands where it is put, and stays there',
    t.o.map((q) => q[2]).join() === '0,5,2' && t.set === 2 && t.bare === 1 && !t.at,
    t,
  );
}
// ---------------------------------------------------------------- one thumb, and whether it fits
const SIZES = {
  thumb: [[390, 844], [740, 360]],
  fits: [[1280, 720], [1920, 1080]],
  fits2: [[390, 844, { text: 1.4 }], [740, 360, { text: 1.4 }]],
  fits3: [[1280, 720, { text: 1.4 }], [390, 844, { still: 1 }]],
}; // prettier-ignore
for (const [name, L] of Object.entries(SIZES))
  if (part(name))
    for (const [w, h, opt] of L) {
      const p = await page({ opt, viewport: { width: w, height: h }, deviceScaleFactor: w > 1000 ? 0.3 : 0.6, ...(w < 1000 ? { hasTouch: true, isMobile: true } : {}) }); // prettier-ignore
      const bad = await p.evaluate(async (NAMES) => {
        const G = __ets,
          out = [];
        const look = (id, root = '#menu', foot0) => {
          still0();
          const foot = foot0 || (root === '#menu' ? $('#mn-f').getBoundingClientRect().top : innerHeight);
          for (const e of document.querySelectorAll(`${root} :is(button,h2,h3,p,b,small,span,em,i,strong,textarea,input)`)) {
            const r = e.getBoundingClientRect(),
              t = (e.textContent || '').slice(0, 24);
            if (!r.width || e.closest('[hidden],.nd')) continue;
            if ((r.left < -1 || r.right > innerWidth + 1) && !e.closest('#mn-tabs')) out.push(`${id}: ${t || e.tagName} is off the side`);
            if (!e.children.length && t.trim() && parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1) < 12.9) out.push(`${id}: ${t} is small`); // prettier-ignore
            if (e.tagName === 'BUTTON' && (r.height < 43.5 || r.width < 43.5)) out.push(`${id}: ${t} is hard to press, ${r.width | 0}x${r.height | 0}`); // prettier-ignore
          }
          if (root === '#menu') {
            if (!G.menu.world && !G.menu.stand.r && !G.menu.stand.set) out.push(`${id}: nobody is standing there`);
            const B = $('#mn-b');
            if (B.scrollWidth > B.clientWidth + 2) out.push(`${id}: it goes on to one side`);
            if (B.getBoundingClientRect().bottom > foot + 2 || foot > innerHeight) out.push(`${id}: the bottom of it is behind the bottom`); // prettier-ignore
            if ($('#mn-t').getBoundingClientRect().top < -1) out.push(`${id}: no room for its name`);
          }
          // the thing somebody most likely wants is there without looking for it
          const go = $(`${root} [data-first]`),
            r = go && go.getBoundingClientRect();
          if (go && !['bk', 'basket', 'rack', 'post', 'window'].includes(id) && (r.top < -1 || (r.height > 100 ? r.top + 80 : r.bottom) > foot + 1)) out.push(`${id}: ${go.textContent.slice(0, 20)} is not on the screen, ${r.top | 0} to ${r.bottom | 0} of ${foot | 0}`); // prettier-ignore
        };
        for (const n of NAMES) {
          PAGES[n][0]();
          adv(4, null, false);
          if (G.at !== (IS[n] || n)) out.push(`${n}: never opened (${G.at})`);
          look(n);
        }
        // and what is paper over a picture
        away();
        G.goto(0, 1);
        adv(40, null, false);
        G.sim.enemies = [];
        G.forge.reveal(Object.keys(G.forge.FUSE)[0]);
        adv(4, null, false);
        look('fuse', '#fuse');
        $('#fu-b').click();
        G.meet('elder');
        $('#mt-o .opt').click();
        until(() => G.panel === 'cards');
        G.tale.finish();
        look('cards', '#cards');
        G.goto(4, 1, ['reed', 'cook', 'puppet', 'moth']);
        G.run.spared = ['abbot'];
        adv(40, null, false);
        Object.assign(G.run.deeds, { kill: 12, eat: 4, parry: 20, streak: 14 });
        G.run.time = 700;
        G.ending(true);
        until(() => (read(), G.at === 'ending' && $('#b-end').click(), G.at === 'results' && $('#b-on').click(), G.panel === 'came'), 3000); // prettier-ignore
        $('#came').classList.add('all');
        adv(5, null, false);
        look('came', '#came');
        G.grow.shut();
        G.goto(1, 1, ['reed']);
        until(() => G.mode === 'fight' && !G.panel);
        G.I.inp.pause = true;
        adv(3, null, false);
        $('#b-you').click(); // with a sword that has two ways of being held
        adv(4, null, false);
        look('heldyou');
        G.menu.back();
        $('#b-pic').click();
        adv(3, null, false);
        look('ph', '#ph');
        G.ring.album.close();
        return [...new Set(out)];
      }, NAMES); // prettier-ignore
      ok(`${w}x${h}${opt ? (opt.text ? ', with the largest words' : ', with nothing moving') : ''}: all of it fits, can be pressed and can be read`, !bad.length, bad.slice(0, 14)); // prettier-ignore
      if (name === 'thumb') {
        // really touching it
        const T = [];
        const tap = async (n, sel, f) => {
          await go(p, n);
          await p.evaluate(() => still0());
          await p.tap(sel, { timeout: 9000 }).catch((e) => T.push([n, sel, String(e).slice(0, 80)]));
          if (!(await p.evaluate(`(adv(40, null, false), until(() => __ets.mode !== 'wipe', 300), (${f})(__ets))`)))
            T.push([n, sel, await here(p)]);
        };
        await tap('tides', '#td-go', '(G) => !G.panel');
        await tap('tides', '#td-no', '(G) => !G.panel');
        await tap('pack', '#pk-go', '(G) => !!G.run.road');
        await tap('road', '.lastspots .nd.go', '(G) => G.run.road.at !== 0');
        await tap('road', '#mn-f button', '(G) => G.at === "held"');
        await tap('rg', '#rg-go', '(G) => G.mode === "fight"');
        await tap('rt', '.crs', '(G) => G.mode === "fight"');
        await tap('basket', '#pl-back', '(G) => G.at === "plcamp"');
        await tap('upage', '#up-go', '(G) => G.at !== "upage" && G.mode !== "end" || G.at === "results"');
        ok(`${w}x${h}: with one thumb, and nothing else`, !T.length, T);
      }
    }
await done(b);
