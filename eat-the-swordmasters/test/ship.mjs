// The front of the game and what it keeps: slots, copies, a save as text, a window that will not keep anything, two windows at once,
// something breaking, starting again from nothing, marks, and getting round all of it by keys, pad and touch.
import { Saves, KEY, BOOK, fromText, toText, gist, keyOf } from '../src/shipsaves.js';
import * as M from '../src/shipmarks.js';
import { mendLedger } from '../src/save.js';
import { launch, open, ok, done, freeze, errs, part, until } from './lib.mjs';
// ------------------------------------------------------------ in node, with a cupboard made of string
const box = (room = 1e9) => {
  const m = {};
  return {
    m,
    getItem: (k) => (k in m ? m[k] : null),
    setItem(k, v) {
      const n = Object.entries(m).reduce((a, [q, s]) => a + (q === k ? 0 : s.length), 0) + String(v).length;
      if (n > this.room) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      m[k] = String(v);
    },
    removeItem: (k) => delete m[k],
    room,
  };
};
const LIFE = {
  tutDone: 1,
  opt: { music: 0.2 },
  ends: { eater: 1 },
  led: { blade: 'needle', deeds: { hunt: 9, parry: 510, eat: 3, streak: 12 }, m: { reed: { ate: 2, spared: 1 } } },
  run: { v: 2, floor: 2, eaten: ['reed'], deaths: 1 },
};
const make = (L, now = () => 1e12, id = 'a') => {
  const s = new Saves({ ls: () => L, now, id });
  s.open();
  return s;
};
if (part('saves')) {
  {
    const L = box();
    L.m[KEY] = JSON.stringify(LIFE);
    L.m[BOOK] = JSON.stringify({ fights: [{ code: 'x', name: 'one' }], recent: [{ code: 'y' }], best: { five: 'z' }, pics: [{ src: 'data:image/png,1' }] });
    const s = make(L);
    ok('a save from before is the first place, untouched', s.slot === 0 && JSON.stringify(s.get()) === JSON.stringify(LIFE));
    s.choose(1);
    ok('somewhere new is empty, with the options you had', !gist(s.get()) && s.get().opt.music === 0.2 && s.key === keyOf(1));
    s.set({ tutDone: 1, led: { deeds: { hunt: 1 } } });
    s.choose(0);
    ok('two games do not touch', s.get().led.deeds.hunt === 9 && s.read(1).led.deeds.hunt === 1);
    // out of one machine, through a chat window, and into another
    const t = await s.text(0),
      worn = `my save:\n> ${t.replace(/(.{60})/g, '$1\n  ')}\nthanks`,
      B = make(box()),
      o = await fromText(worn);
    B.set({ opt: { music: 0.9 } });
    B.bring(2, o);
    B.choose(2);
    const got = B.get();
    ok('a save goes out as text and comes in again whole, however it was folded', JSON.stringify({ ...got, opt: 0 }) === JSON.stringify({ ...LIFE, opt: 0 }), `${t.length} letters`);
    ok('and the options of the machine it came to are left alone', got.opt.music === 0.9);
    const bk = JSON.parse(B.raw(B.book));
    ok('fights you kept come too, and pictures do not', bk.fights.length === 1 && bk.best.five === 'z' && !bk.pics.length);
    const bad = [['', 'none'], ['hello', 'odd'], [t.slice(0, -40), 'short'], [t.replace(/(EATS1Z\..{30})(.)/, (m, a, b) => a + (b === 'Q' ? 'R' : 'Q')), 'bent'], ['EATS1Z.!!!.12345678.', 'odd']], off = [];
    for (const [q, why] of bad) { const r = await fromText(q); if (r.err !== why && !(why === 'odd' && r.err)) off.push(why + ' said ' + r.err); }
    ok('text that is not all there is refused, and says how', !off.length, off.join());
    const z = globalThis.CompressionStream;
    globalThis.CompressionStream = undefined;
    const j = await toText({ v: 1, save: LIFE });
    globalThis.CompressionStream = z;
    ok('a browser that cannot squeeze can still read and write', j.startsWith('EATS1J') && (await fromText(j)).save.led.blade === 'needle');
    ok('the bare thing can be brought in as well', (await fromText(JSON.stringify(LIFE))).save.tutDone === 1);
  }
  {
    let now = 1e12;
    const L = box();
    L.m[KEY] = JSON.stringify(LIFE);
    let s = make(L, () => now);
    now += 9e7;
    s.set({ led: { ...LIFE.led, deeds: { hunt: 12 } } });
    s.backup();
    L.m[KEY] = '{"tutDone":1,"led":{"bl';
    s = make(L, () => now + 5e3);
    ok('a damaged save goes back to the copy, and says so', s.note.k === 'mended' && s.get().led.deeds.hunt === 12 && L.m[KEY + '.bad'].startsWith('{"tut'));
    L.m[KEY] = '7';
    delete L.m[KEY + '.bak'];
    s = make(L, () => now + 6e3);
    ok('or to the one from the day before', s.note.k === 'mended' && s.get().led.deeds.hunt === 9);
    const b = box();
    b.m[KEY] = 'nonsense';
    s = make(b);
    ok('with no copy at all it starts clean and throws nothing away', s.note.k === 'lost' && b.m[KEY + '.bad'] === 'nonsense' && !gist(s.get()));
    s = make(L, () => now + 7e3);
    s.clear(0);
    ok('an emptied place can be fetched back, and so can one something was put on top of', !gist(s.read(0)) && s.back(0) && s.restore(0) && s.read(0).led.deeds.hunt === 9);
    s.bring(0, { save: { tutDone: 1, led: { deeds: { hunt: 77 } } } });
    s = make(L, () => now + 8e3); // it was opened since, which makes a copy of its own
    ok('even after it has been opened', s.read(0).led.deeds.hunt === 77 && s.back(0).s.led.deeds.hunt === 9 && s.restore(0, s.back(0).which) && s.read(0).led.deeds.hunt === 9);
  }
  {
    const s = make({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } });
    s.set({ tutDone: 1 });
    s.set({ led: { deeds: { hunt: 2 } } });
    ok('a window that keeps nothing still remembers until it is closed', !s.ok && s.get().tutDone === 1 && s.get().led.deeds.hunt === 2 && (await fromText(await s.text())).save.tutDone === 1);
    const L = box(9000);
    L.m[BOOK] = JSON.stringify({ fights: [], recent: [{ code: 'x'.repeat(6000) }], pics: [{ src: 'data:image/png,1' }] });
    const f = make(L);
    f.set({ tutDone: 1, x: 'y'.repeat(4000) });
    ok('when there is no room, what nobody asked to keep makes some', !f.full && f.get().x.length === 4000 && JSON.parse(L.m[BOOK]).pics.length === 1 && JSON.parse(L.m[KEY]).x);
    f.set({ x: 'y'.repeat(12000) });
    const g = f.get().x.length;
    f.set({ x: 'z' });
    ok('and when that is not enough, it says so and carries on', g === 12000 && !f.full && JSON.parse(L.m[KEY]).x === 'z');
  }
  {
    const L = box();
    L.m[KEY] = JSON.stringify(LIFE);
    const a = make(L, undefined, 'a'), b = make(L, undefined, 'b');
    const t = a.taken();
    a.set({ tutDone: 0 });
    ok('two windows: the newest has it and the older one stops writing', t && !b.taken() && a.lost && b.get().tutDone === 1);
    b.choose(1);
    a.claim();
    ok('unless they are not the same game', !b.taken() && !a.taken());
  }
  // ---- marks
  const ids = M.MARKS.map((m) => m.id),
    old = mendLedger({ deeds: { hunt: 40, parry: 900, streak: 13, eat: 1200, died: 60, clean_reed: 1, met_a: 1 }, m: { reed: { ate: 9, spared: 0 } }, pell: { n: 6 } }),
    c = M.context({ led: old, ends: { eater: 1 }, run: { deeds: { streak: 26 } } }),
    got = M.check(old.ship, c, 5).map((m) => m.id);
  ok(`${ids.length} marks, all different, all with something to say`, ids.length >= 40 && new Set(ids).size === ids.length && new Set(M.MARKS.map((m) => m.name)).size === ids.length && M.MARKS.every((m) => m.how && !/[—–]/.test(m.how + m.name) && M.ROWS[m.row]));
  ok('an old save has already earned some, and only once', ['doorman', 'streak', 'streak2', 'peckish', 'clean', 'pell', 'chair', 'regular', 'died'].every((k) => got.includes(k)) && !got.includes('clean8') && !M.check(old.ship, c).length, got.length);
  const none = mendLedger({});
  ok('nobody starts with any', !M.check(none.ship, M.context({ led: none })).length);
  const junk = [7, 'x', [], { marks: 'no', t: 'x', show: 4 }, { marks: { gone: 1, chair: 'x' } }].map((q) => M.mend(q));
  ok('a broken record is mended, and marks from a newer copy stay', junk.every((q) => q.t === 0 && Array.isArray(q.show)) && junk[4].marks.gone === 1 && !junk[4].marks.chair);
} // prettier-ignore

// ------------------------------------------------------------ in the page
const b = await launch(),
  SAVE = { ...LIFE, led: { ...LIFE.led, pace: { v: 1, rooms: 90, homes: 9, open: {}, all: 3, last: -1 } } };
if (part('front')) {
  const p = await open(b, { save: SAVE, viewport: { width: 1000, height: 640 } });
  const at = () => p.evaluate(() => [__ets.panel, __ship.saves.slot, __ship.life].join());
  const press = async (k) => {
    await p.keyboard.press(k);
    await p.evaluate(() => adv(2, null, false));
    await p.waitForTimeout(70);
  };
  // by keyboard alone: saves, the second place, and begin there
  await p.evaluate(() => (adv(5, null, false), document.getElementById('b-more').focus()));
  // More, and then the first word of those. Each is cut before it does anything
  for (let i = 0; i < 2; i++) {
    await press('Space');
    await p.evaluate(() => adv(30, null, false));
    await p.waitForTimeout(70);
  }
  await press('ArrowDown'); // past what can be done with this one
  await press('ArrowDown');
  await press('Space');
  await press('ArrowDown');
  await press('ArrowUp');
  const f = await p.evaluate(() => [
    document.activeElement.className,
    document.querySelectorAll('.slot').length,
    document.querySelector('[data-k=s1]').getAttribute('aria-pressed'),
  ]);
  ok('keys alone: saves, along to the second, down to what can be done with it, and back', f.join() === 'slot,3,true', f.join());
  await p.evaluate(() => document.querySelector('[data-k=s1]').focus());
  await press('Space');
  await p.evaluate(() => adv(60, null, false));
  await until(p, () => __ship.life === 2 && __ets.panel === 'title');
  ok('another place starts the game again without loading the page', (await at()) === 'title,1,2');
  const fresh = await p.evaluate(() => [
    document.getElementById('b-cont').hidden,
    document.getElementById('b-play').hidden,
    document.querySelectorAll('#menu').length,
    document.querySelectorAll('canvas#c').length,
    __ets.store.get().opt.music,
  ]);
  ok('and it is somebody new, with nothing left of the last one', fresh.join() === 'true,true,1,1,0.2', fresh.join());
  // twelve lives in one page
  const n0 = await p.evaluate(() => document.getElementsByTagName('*').length);
  for (let i = 0; i < 10; i++) {
    const l = await p.evaluate((i) => (__ship.saves.choose(i % 3), __ship.again(), __ship.life), i);
    await until(p, (l) => __ship.life === l && __ets.panel === 'title', 15000, l);
  }
  await freeze(p);
  const n1 = await p.evaluate(() => {
    adv(30, null, false);
    return [document.getElementsByTagName('*').length, __ets.panel];
  });
  ok('twelve lives in one page leave nothing behind', Math.abs(n1[0] - n0) < 30 && n1[1] === 'title', `${n0} then ${n1[0]}`);
  // out and in, by hand
  const t = await p.evaluate(async () => {
    __ship.saves.choose(0);
    document.getElementById('b-saves').click();
    document.getElementById('sv-out').click();
    await new Promise((r) => setTimeout(r, 300));
    return document.querySelector('#sv-x textarea').value;
  });
  await p.evaluate(() => {
    __ets.menu.back();
    document.querySelector('[data-k=s2]').click();
    document.getElementById('sv-in').click();
  });
  await p.fill('#sv-x textarea', t.slice(0, -30));
  await p.waitForTimeout(120);
  const no = await p.evaluate(() => [document.getElementById('sv-put').disabled, document.querySelector('#sv-x p').textContent]);
  await p.fill('#sv-x textarea', '  ' + t + '\n');
  await p.waitForTimeout(200);
  const yes = await p.evaluate(() => document.querySelector('#sv-x p').textContent);
  await p.click('#sv-put');
  const into = await p.evaluate(() => __ship.saves.gist(2));
  ok(
    'a save is pasted in by hand, and a short one is turned away',
    no[0] && /missing/.test(no[1]) && /hunt 10/.test(yes) && into.hunts === 10,
    yes,
  );
  // the word WASD in a box is a word
  await p.evaluate(() => (__ets.ship.saves('in', 1), document.querySelector('#sv-x textarea').focus()));
  await p.keyboard.type('wasd e');
  await p.evaluate(() => adv(3, null, false));
  ok(
    'typing in the box does not press anything',
    await p.evaluate(() => document.querySelector('#sv-x textarea').value === 'wasd e' && __ets.panel === 'menu'),
  );
  // two pages were opened to get here, one on top of the other, and each is one step back
  for (let i = await p.evaluate(() => __ets.menu.stack.length); i > 0; i--) await press('Escape');
  ok('Escape goes back a step at a time', (await p.evaluate(() => __ets.panel)) === 'title');
  // marks and about, and everything on them big enough to press
  const small = await p.evaluate(async () => {
    const out = [],
      see = (id) => {
        document.getAnimations().forEach((q) => q.effect.getTiming().iterations !== Infinity && q.finish()); // where they end up, and not on the way there
        document.querySelectorAll(`#${id} button`).forEach((e) => {
          const r = e.getBoundingClientRect();
          if (e.offsetParent && (r.height < 44 || r.width < 40 || r.left < 0 || r.right > innerWidth + 1)) out.push(id + ' ' + (e.id || e.textContent) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
        });
      };
    const M = __ets.menu;
    for (const [a, z] of [['b-saves', 'saves'], ['b-marks', 'marks'], ['b-about', 'news'], ['b-cred', 'credits'], ['b-play', 'play'], ['b-lard', 'larder']]) {
      document.getElementById(a).click();
      adv(2, null, false);
      see(__ets.panel);
      if (__ets.panel !== z && !(M.on && M.top.id === z)) out.push('did not open ' + z);
      M.back();
      if (__ets.panel !== 'title') out.push('did not close ' + z);
    }
    see('title');
    return out;
  }); // prettier-ignore
  ok('every way round the front of the game, and every button big enough', !small.length, small.join());
  const mk = await p.evaluate(() => {
    __ets.ship.look();
    document.getElementById('b-marks').click();
    const L = [...document.querySelectorAll('.setst0')],
      said = L.map((e) => (e.click(), e.getAttribute('aria-label') + ' ' + document.getElementById('setbig').textContent)); // held up, one after another
    return [L.filter((e) => e.classList.contains('on')).length, L.length, said.filter((t) => /You will know/.test(t)).length, said.join().includes('You were expected')];
  }); // prettier-ignore
  ok(
    'marks are shown, and the hidden ones give nothing away',
    mk[0] >= 4 && mk[1] === M.MARKS.length && mk[2] > 5 && !mk[3],
    mk.join(),
  );
  const lic = await p.evaluate(() => {
    __ets.menu.back();
    __ets.menu.open('credits', null, 'made');
    return document.getElementById('mn-b').textContent;
  });
  ok(
    'the licences are in it, in full',
    /three\.js authors/.test(lic) && /SIL OPEN FONT LICENSE Version 1.1/.test(lic) && /AS IS/.test(lic) && !/Made by/.test(lic),
  );
}
if (part('trouble')) {
  // somewhere that refuses to keep anything
  let p = await open(b, {
    init: () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } }),
  }); // prettier-ignore
  const r = await p.evaluate(async () => {
    adv(3, null, false);
    const said = document.getElementById('t-note').textContent;
    __ets.store.set({ tutDone: 1 });
    __ets.setLed({ deeds: { hunt: 3 } });
    __ets.home({ from: 'new' });
    adv(90, null, false);
    const on = __ets.mode;
    __ship.again();
    return [said, on, __ets.store.get().tutDone];
  });
  ok(
    'a window that keeps nothing says so, plays on, and remembers until it is closed',
    /will not keep/.test(r[0]) && r[1] === 'shore' && r[2] === 1,
    r.join(' | '),
  );
  // a picture that stops
  p = await open(b, { save: SAVE, still: false });
  const wait = (f) => until(p, f);
  await p.evaluate(() => {
    const G = __ets.world;
    window.real = G.update;
    let n = 0;
    G.update = function (...a) {
      if (n++ === 3) throw new Error('once, for a test');
      return real.apply(this, a);
    };
  });
  await p.waitForTimeout(700);
  ok('one bad frame is only a bad frame', await p.evaluate(() => !document.getElementById('ship-x')));
  await p.evaluate(() => {
    __ets.world.update = () => {
      throw new Error('every time, for a test');
    };
  });
  const up = await wait(() => !!document.getElementById('ship-x'));
  const said = await p.evaluate(async () => {
    const B = [...document.querySelectorAll('#ship-x button')];
    B[1].click();
    await new Promise((r) => setTimeout(r, 400));
    return [document.querySelector('#ship-x textarea').value.slice(0, 6), B.map((x) => x.textContent).join(), document.querySelector('#ship-x small').textContent.includes('every time')];
  }); // prettier-ignore
  await p.evaluate(() => document.querySelector('#ship-x button').click());
  const again = await wait(() => __ship.life === 2 && __ets.panel === 'title' && !document.getElementById('ship-x'));
  ok(
    'a picture that has stopped is a kind page, with your save on it, and a way back in',
    up && again && said[0] === 'EATS1Z' && said[2],
    said.join(' | '),
  );
  // the picture is taken away by the machine, in the middle of a fight, and given back
  const gl = await p.evaluate(async () => {
    __ets.goto(1, 1);
    await new Promise((r) => setTimeout(r, 900));
    const c = document.getElementById('c'),
      x = c.getContext('webgl2').getExtension('WEBGL_lose_context'),
      t = __ets.sim.t;
    x.loseContext();
    await new Promise((r) => setTimeout(r, 500));
    const mid = [__ets.panel, __ets.sim.t - t < 0.4];
    x.restoreContext();
    await new Promise((r) => setTimeout(r, 900));
    document.getElementById('b-res').click();
    for (let i = 0; i < 60 && !(__ets.sim.t > t + 0.2); i++) await new Promise((r) => setTimeout(r, 100));
    const g = c.getContext('webgl2'),
      px = new Uint8Array(4 * 64);
    __ets.step(1 / 60);
    g.readPixels(c.width / 2, c.height / 2, 8, 8, g.RGBA, g.UNSIGNED_BYTE, px);
    return [...mid, __ets.sim.t > t + 0.2, px.some((v, i) => i % 4 < 3 && v > 20), !!document.getElementById('ship-x')];
  });
  ok(
    'the machine takes the picture away and gives it back: paused, and then as it was',
    gl.join() === 'pause,true,true,true,false',
    gl.join(),
  );
  await p.evaluate(() => {
    document.getElementById('c').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  });
  const gone = await until(p, () => !!document.getElementById('ship-x')); // prettier-ignore
  ok(
    'and if it never comes back, it says so',
    gone && /picture went away/.test(await p.evaluate(() => document.querySelector('#ship-x h1').textContent)),
  );
  // the same game in two windows
  const q = await p.context().newPage();
  const { URL_ } = await import('./lib.mjs');
  await p.evaluate(() => __ship.again());
  await q.goto(URL_);
  await q.waitForFunction(() => window.__ets);
  const other = await until(p, () => !!document.getElementById('ship-x')); // prettier-ignore
  const w = await p.evaluate(() => {
    __ets.store.set({ mine: 1 });
    return [document.querySelector('#ship-x h1')?.textContent, __ship.saves.get().mine];
  });
  ok('the same game in two windows: the older one stops, and says why', other && /somewhere else/.test(w[0]) && !w[1], w.join());
  await q.close();
  // no picture at all
  p = await open(b, { init: () => (HTMLCanvasElement.prototype.getContext = () => null), still: false, raw: true });
  await until(p, () => !!document.getElementById('ship-x'));
  const bl = await p.evaluate(() => document.querySelector('#ship-x h1')?.textContent);
  ok('a browser that cannot draw is told so, kindly', /cannot draw/.test(bl), bl);
  errs.splice(0, errs.length, ...errs.filter((e) => !/for a test|WebGL|cannot read|Context Lost/i.test(e)));
}
if (part('pads')) {
  const p = await open(b, { save: { ...SAVE, run: null, led: { ...SAVE.led, blades: ['drowned', 'needle'] } }, viewport: { width: 900, height: 560 } }); // prettier-ignore
  const r = await p.evaluate(() => {
    const mk = (index, id) => ({ index, id, connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), hum: 0, get vibrationActuator() { return { playEffect: () => (this.hum++, Promise.resolve()) }; } }); // prettier-ignore
    window.P = [
      mk(0, 'Some wheel'),
      mk(1, 'DualSense Wireless Controller (Vendor: 054c)'),
      mk(2, 'Pro Controller (Vendor: 057e)'),
      mk(3, 'Xbox Wireless Controller'),
    ];
    navigator.getGamepads = () => [P[0], null, P[1], P[2], P[3]];
    window.tap = (g, i) => { P[g].buttons[i].pressed = true; adv(1, null, false); P[g].buttons[i].pressed = false; adv(1, null, false); }; // prettier-ignore
    const I = __ets.I,
      o = [],
      name = () =>
        I.words(I.LABEL.pad.atk + I.LABEL.pad.ok)
          .replace(/\s+/g, ' ')
          .trim();
    for (const g of [0, 1, 2, 3]) {
      tap(g, 4);
      o.push(name());
    }
    // yes and no on the pads that have them the other way about
    __ets.larder();
    tap(2, 0);
    const shut = __ets.panel;
    return [o.join(), shut, I.device];
  });
  ok('four pads plugged in: the one in your hands is the one that counts, by its own names', r[0] === 'Left button Bottom button,Square Cross,Y A,X A' && r[1] !== 'menu' && r[2] === 'pad', r.join(' | ')); // prettier-ignore
  const h = await p.evaluate(() => {
    P[2].hum = P[3].hum = 0;
    __ets.goto(0, 1);
    adv(40, null, false);
    tap(3, 4);
    const s = __ets.sim;
    s.p.inv = 0;
    s.damage(5, 0, false);
    adv(2, null, false);
    return [P[2].hum, P[3].hum > 0];
  });
  ok('it hums in the hands it is in, and nobody else’s', h[0] === 0 && h[1], h.join());
  // two people, two pads, first to three. The one on the right has moved the buttons about
  const d = await p.evaluate(async () => {
    const G = __ets,
      I = G.I;
    I.rebind('pad', 'atk', 3);
    G.home({ from: 'new' });
    adv(80, null, false);
    const D = G.ring.duo;
    D.with = [1, 3];
    D.blade = ['drowned', 'needle'];
    const note = (() => {
      const B = document.createElement('div'),
        F = document.createElement('div');
      D.setup(B, F, G.ring.ui);
      return I.words(B.textContent).replace(/\s+/g, ' ');
    })();
    D.start();
    adv(80, null, false);
    let n = 0;
    const won = () => D.P.wins.join('');
    for (; n < 40000 && !(Math.max(...D.P.wins) >= 3); n++) {
      const [a, z] = D.P.S,
        A = a.p,
        Z = z.p;
      // the left one stands there. The right one walks up and cuts
      P[1].axes[0] = 0;
      const dx = Z.x - A.x,
        dz = Z.z - A.z,
        l = Math.hypot(dx, dz) || 1;
      P[3].axes[0] = l > 1.6 ? -dx / l : 0;
      P[3].axes[1] = l > 1.6 ? -dz / l : 0;
      P[3].buttons[3].pressed = n % 24 === 0;
      P[3].buttons[2].pressed = false;
      adv(1, null, false);
    }
    const w = won();
    adv(200, null, false);
    I.setBinds(null);
    return [w, n, G.mode, note.includes('Triangle cuts') || note.includes('Y cuts')];
  });
  ok('two people with a pad each play it to the end, and buttons that were moved stay moved', d[0] === '03' && d[3], d.join()); // prettier-ignore
}
if (part('sizes')) {
  // every front screen, at sizes nobody tests. Nothing off the side, and the way back always there
  const p = await open(b, { save: SAVE }),
    off = [];
  for (const [w, h] of [[1280, 720], [740, 360], [390, 844], [320, 480], [2560, 720], [500, 260], [900, 1900], [568, 320]]) {
    await p.setViewportSize({ width: w, height: h });
    off.push(...(await p.evaluate(([w, h]) => {
      const o = [];
      adv(2, null, false);
      const M = __ets.menu, vis = (e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden';
      for (const [a, z] of [[null, 'title'], ['b-more', 'title'], ['b-saves', 'saves'], ['b-marks', 'marks'], ['b-about', 'news'], ['b-cred', 'credits'], ['b-play', 'play'], ['b-new', 'hunt'], ['b-opt', 'options'], ['b-lard', 'larder']]) {
        if (a) document.getElementById(a).click();
        document.getAnimations().forEach((q) => q.effect.getTiming().iterations !== Infinity && q.finish()); // where they end up, and not on the way there
        // in a menu the way back is along the bottom, and everything else scrolls
        const P = document.getElementById(__ets.panel), first = M.on ? document.querySelector('#mn-f button') : [...P.querySelectorAll('button')].find(vis), r = first.getBoundingClientRect();
        if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1) o.push(`${w}x${h} ${z} ${first.id || first.textContent} at ${Math.round(r.left)},${Math.round(r.top)}`);
        for (const e of P.querySelectorAll('button')) { const q = e.getBoundingClientRect(); if (e.offsetParent && !e.closest('#mn-tabs,#mn-f') /* those two slide */ && (q.left < -2 || q.right > innerWidth + 2)) o.push(`${w}x${h} ${z} ${e.id} wide`); }
        if (z === 'title') { const last = [...P.querySelectorAll('.word')].filter(vis).pop().getBoundingClientRect(); if (last.bottom > innerHeight + 1) o.push(`${w}x${h} title goes off the bottom`);
          const h1 = P.querySelector('h1'), n = h1.getBoundingClientRect(), t = P.querySelector('.words:not([hidden])').getBoundingClientRect(); if (h1.offsetParent && (n.top < -1 || n.bottom > t.top + 4)) o.push(`${w}x${h} the name is cut off, or stood on`); }
        if (M.on) M.back(); else if (a) document.getElementById('b-less').click();
      }
      return o;
    }, [w, h])));
  } // prettier-ignore
  ok('odd windows: nothing off the edge', !off.length, off.slice(0, 6).join(' | '));
}
await done(b);
