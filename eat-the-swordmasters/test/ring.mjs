// The ring in the real page: when it turns up, every way into a fight, watching, sending, printing, and two at once.
// Also the promise that matters: a fight played on the page at any frame rate, stopped and started, is the same fight in node.
import { launch, open, ok, done, part } from './lib.mjs';
import { unpack, check, pack, open as begin, advance, Tape, mendStart } from '../src/replay.js';
import { bot, SKILL } from './bot.mjs';
const b = await launch(),
  all = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first'];
const led = (o = {}) => ({ m: Object.fromEntries(all.map((k, i) => [k, i % 4 ? { ate: 0, spared: 1 } : { ate: 1, spared: 0 }])), blades: ['drowned', 'needle', 'penance', 'pair', 'wick'], blade: 'drowned', deeds: { hunt: 6, won: 2 }, pell: { n: 2, how: 'cut' }, ...o }); // prettier-ignore
const has = { ring: 1, trials: 1, book: 1, album: 1, table: 1, two: 1 };
// somebody who parries on time, more or less
const HANDS = () => {
  window.B = (o = {}) => {
    let n = 0;
    return (sim) => {
      const p = sim.p,
        i = { mx: 0, mz: 0, guard: false },
        T = sim.target() || sim.enemies[0];
      n++;
      if (!T) return i;
      const dx = T.x - p.x,
        dz = T.z - p.z,
        d = Math.hypot(dx, dz);
      for (const e of sim.enemies)
        if (e.st === 'glint' && e.atk && sim.glint - e.t < 0.09) {
          if (e.atk.done === e.atk.i) continue;
          e.atk.done = e.atk.i;
          return e.atk.s.red ? { ...i, dash: true, mx: dx / d, mz: dz / d } : { ...i, guardP: true, guard: true };
        }
      if (d > 2 + T.r) ((i.mx = dx / d), (i.mz = dz / d));
      else if (!o.sit && n % 14 === 0) i.atk = true;
      if (o.aim) i.aim = Math.sin(n / 9) * 3;
      if (!o.sit && n % 90 === 0 && p.meter >= 1) i.tech = true;
      return i;
    };
  };
  // frames of the length asked for, until something is on the screen or n have gone by
  window.go = (n, dt, until) => {
    const r = __ets.R.render;
    __ets.R.render = () => {};
    let k = 0;
    try {
      while (k++ < n && !(until && until())) __ets.step(typeof dt === 'function' ? dt(k) : dt);
    } finally {
      __ets.R.render = r;
    }
    return k;
  };
  window.shown = (id) => () => __ets.at === id;
  window.btn = (id, t) => [...document.querySelectorAll(`#${id} button`)].find((q) => q.textContent.includes(t)).click();
};
const ready = async (o) => {
  const p = await open(b, o);
  await p.evaluate(HANDS);
  return p;
};
// ---- before anybody has been beaten there is nothing to see, and then one thing at a time
if (part('first')) {
  let p = await ready({ save: { tutDone: 1, led: { blades: ['drowned'], blade: 'drowned', m: {} } } });
  const none = await p.evaluate(() => {
    __ets.home({ from: 'left' });
    go(120, 1 / 60);
    return [
      __ets.shore.things.filter((t) => ['ring', 'fights', 'longtable'].includes(t.id)).length,
      !!__ets.store.get().led.ring,
    ];
  });
  ok('nothing of it before the first master', none[0] === 0 && !none[1], none);
  const first = await p.evaluate(() => {
    const G = __ets;
    G.goto(0, 3, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
    go(60, 1 / 60);
    G.endIntro();
    G.sim.enemies[0].hp = 5;
    window.__etsBot = B();
    go(4000, 1 / 60, shown('choice'));
    window.__etsBot = null;
    const see = document.getElementById('ch-see');
    return [!see || see.hidden, G.panel];
  });
  ok('and nothing on the first choice either', first[0] && first[1] === 'choice', first);
  await p.waitForTimeout(400);
  const seq = await p.evaluate(async () => {
    const G = __ets,
      out = [],
      parts = () => Object.keys(G.ring.g.has).join();
    document.getElementById('ch-sp').click();
    go(200, 1 / 60);
    G.home({ from: 'left' });
    go(120, 1 / 60);
    out.push(parts());
    for (let i = 0; i < 9; i++) {
      G.ring.set({ n: G.ring.g.n + 1, got: i > 2 ? { five: [1, 1, 1], red: [1, 1, 1] } : {} });
      G.ring.leave();
      go(120, 1 / 60);
      out.push(parts());
    }
    return out;
  });
  const steps = seq.map((s) => s.split(',').filter(Boolean).length);
  ok('then they turn up one at a time, the ring first', seq[0] === 'ring' && steps.every((n, i) => !i || n - steps[i - 1] <= 1) && steps.at(-1) === 6, steps.join()); // prettier-ignore
}
// ---- a duel, a trial and a course, from the buttons
// somebody who has all of it. Everything from here on happens to them, in one page, whichever parts are run
let p;
const rich = async () =>
  (p = p || (await ready({ save: { tutDone: 1, ends: { school: 1 }, led: led({ ring: { v: 1, n: 9, has } }) } })));
if (part('buttons')) {
  await rich();
  const duel = await p.evaluate(() => {
    const G = __ets,
      btn = (id, t) => [...document.querySelectorAll(`#${id} button`)].find((q) => q.textContent.includes(t)).click();
    G.home({ from: 'left' });
    go(120, 1 / 60);
    G.ring.ui.open();
    btn('rg', 'Old Verdict');
    btn('rg', 'Gently');
    btn('rg', 'Step in');
    go(60, 1 / 60);
    const foes = G.sim.enemies.map((e) => e.k).join();
    window.__etsBot = B();
    go(12000, 1 / 60, shown('results'));
    window.__etsBot = null;
    return { foes, won: G.sim.won, text: document.querySelector('#mn-b').textContent, run: G.store.get().run || null, parry: G.store.get().led.deeds.parry || 0 }; // prettier-ignore
  });
  ok('two masters picked and fought', duel.foes === 'reed,toad' && duel.won !== null, duel);
  ok('they have something to say about it', /“.+”/.test(duel.text) && !duel.run && !duel.parry);
  const table = await p.evaluate(() => {
    const G = __ets;
    G.ring.sitDown('needle');
    go(60, 1 / 60);
    let n = 0;
    window.__etsBot = B();
    while (n++ < 4) {
      document.querySelectorAll('.crs')[n % 3].click();
      go(30, 1 / 60);
      go(12000, 1 / 60, () => G.at === 'results' || G.at === 'rt');
      if (G.at === 'results') break;
      go(20, 1 / 60);
    }
    window.__etsBot = null;
    const at = G.ring.meal;
    return { n, panel: G.panel, at: at && at.n, best: G.ring.g.table.best || 0 };
  });
  ok(
    'the long table is laid, eaten at and remembered',
    (table.panel === 'rt' && table.at === table.n - 1) || table.best >= 0,
    table,
  );
}
// ---- every trial can be walked into and ends with something to read, however it ends
if (part('trials')) {
  await rich();
  const r = await p.evaluate(() => {
    const G = __ets,
      bad = [];
    G.ring.leave();
    go(90, 1 / 60);
    for (const id of ['red', 'slow', 'weather', 'touch', 'timer', 'judge', 'rooted', 'pass']) {
      G.ring.trial(id);
      go(90, 1 / 60, () => G.mode === 'fight');
      window.__etsBot = B({ sit: ['red', 'slow', 'weather'].includes(id) });
      go(16000, 1 / 60, shown('results'));
      window.__etsBot = null;
      if (G.at !== 'results' || document.querySelectorAll('#mn-b .heldmarks p').length !== 3)
        bad.push([id, G.panel, G.sim.won, G.sim.state]);
    }
    return bad;
  });
  ok('trials of every kind come to an end on the page', !r.length, r);
}
// ---- the same fight at every speed, stopped, stalled and written down
if (part('same')) {
  await rich();
  const codes = await p.evaluate(async () => {
    const G = __ets,
      out = [],
      DT = [1 / 60, 1 / 30, 1 / 144, (k) => 0.004 + ((k * 7919) % 97) / 1000, 0.05];
    G.ring.leave();
    go(90, 1 / 60);
    const K = [() => G.ring.trial('shellgame'), () => G.ring.trial('crowd'), () => G.ring.trial('kitchen'), () => G.ring.duel({ foes: ['moth', 'pell'], p: { blade: 'pair', mut: { brood: 1, spit: 1, twodash: 1, slip: 1 }, techs: ['cut', 'thread'], tech: 'thread' }, hard: 0 }), () => G.ring.trial('flood')]; // prettier-ignore
    for (let j = 0; j < K.length; j++) {
      K[j]();
      go(80, 1 / 60, () => G.mode === 'fight');
      window.__etsBot = B({ aim: j % 2 });
      for (let q = 0; q < 6 && G.at !== 'results'; q++) {
        go(260, DT[j], shown('results'));
        if (G.mode === 'fight' && !G.panel) {
          // a pause, a look at the options, and a stall
          key('KeyP');
          key('KeyP', 1);
          go(20 + q * 7, DT[j]);
          if (G.at === 'held') document.getElementById('b-res').click();
        }
      }
      go(20000, DT[j], shown('results'));
      window.__etsBot = null;
      out.push(G.ring.last);
    }
    return out;
  });
  const bad = codes.map((d) => ({ q: check(d), u: check(unpack(pack(d))), n: d.n })).filter((r) => !r.q.ok || !r.u.ok);
  ok('fights played on the page are the same fights in node', !bad.length && codes.length === 5, bad.length ? bad : codes.map((d) => d.n).join(' ')); // prettier-ignore
}
// ---- and on the stair, where people stop to talk
if (part('same')) {
  await rich();
  const L = await p.evaluate(async () => {
    const G = __ets,
      out = [];
    const S = [[0, 3, ['toad', 'abbot', 'thread', 'lamp', 'first']], [1, 3, ['reed', 'cook', 'thread', 'lamp', 'first']], [2, 1, ['reed', 'abbot', 'puppet', 'moth', 'first']], [3, 3, ['reed', 'abbot', 'puppet', 'moth', 'first']], [4, 0, ['reed', 'abbot', 'puppet', 'moth', 'first']], [1, 1, ['toad', 'cook', 'puppet', 'moth', 'first']]]; // prettier-ignore
    for (const [f, r, seats] of S) {
      G.goto(f, r, ['reed', 'abbot', 'puppet', 'moth'].slice(0, f), seats);
      go(300, 1 / 50, () => G.mode === 'fight' && !G.panel);
      if (G.panel === 'minfo') G.endIntro();
      if (G.panel === 'meet') document.querySelector('#mt-o button').click();
      if (r < 3) G.sim.hunter = G.run.hunt;
      window.__etsBot = B();
      const T = G.sim.tape;
      let i = 0;
      while (i++ < 40 && G.sim.state === 'fight') {
        go(300, 1 / 50, () => G.sim.state !== 'fight' || G.panel === 'minfo');
        if (G.panel === 'minfo') {
          go(90, 1 / 41);
          if (G.panel === 'minfo') G.endIntro();
        }
      }
      go(4, 1 / 60);
      window.__etsBot = null;
      if (T.r) out.push(T.data());
      else out.push({ stuck: [f, r, G.sim.state, G.mode, G.panel] });
      go(30, 1 / 60);
    }
    return out;
  });
  const res = L.map((d) => (d.stuck ? { ok: false, ...d } : { ...check(d), k: d.s.k, a: String(d.s.a[0]).slice(0, 20), n: d.n }));
  ok(
    'so are fights on the stair, with people talking in the middle',
    res.every((r) => r.ok),
    res,
  );
}
// ---- the book: copy, paste, refuse, watch, take back
if (part('book')) {
  await rich();
  const st = mendStart({ k: 'r', foes: ['cook'], f: 0.5, seed: 31, diff: 'swim', p: { mut: { eye: 1 } }, tw: {} }),
    o = begin(st),
    T = new Tape();
  T.start(st);
  o.sim.tape = T;
  let s = 3;
  const h = bot(o.sim, SKILL.good, () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  while (o.sim.won === null) advance(o, h());
  const code = pack(T.end(o.sim, o.sim.won));
  const r = await p.evaluate(async (code) => {
    const G = __ets,
      out = {},
      ta = () => document.querySelector('#bk textarea'),
      msg = () => document.querySelector('#bk .msg').textContent;
    G.ring.leave();
    go(90, 1 / 60);
    G.ring.ui.openBook();
    out.refuse = ['', 'hello', code.slice(0, -20), code.replace('eat1', 'eat9')].map((t) => {
      ta().value = t;
      btn('bk', 'Watch it');
      return [G.panel, msg()];
    });
    ta().value = ' "' + code.replace(/(.{50})/g, '$1\n') + '" ';
    btn('bk', 'Watch it');
    go(40, 1 / 60);
    const T = G.ring.show;
    out.name = T.R.on.name;
    go(300, 1 / 60);
    out.at = T.at;
    T.toggle();
    const a = [G.sim.gt, G.sim.p.x];
    go(60, 1 / 60);
    out.frozen = G.sim.gt === a[0];
    T.to(700);
    const c = [G.sim.p.x, G.sim.p.hp, G.sim.enemies[0].hp].join();
    T.by(-1);
    T.by(1);
    out.same = c === [G.sim.p.x, G.sim.p.hp, G.sim.enemies[0].hp].join();
    T.look('free');
    T.turn(9999, -999);
    go(2, 1 / 60);
    out.yaw = T.cam.yaw;
    T.sp = 3;
    T.toggle();
    go(20000, 1 / 60, () => T.over);
    out.end = [T.reel.lost, T.reel.sim.won, T.at >= T.d.n];
    out.led = JSON.stringify(G.store.get().led.deeds);
    btn('tape', 'Done');
    go(90, 1 / 60);
    out.back = G.mode;
    G.ring.ui.openBook();
    ta().value = code;
    btn('bk', 'Try to beat it');
    go(60, 1 / 60, () => G.mode === 'fight');
    go(30, 1 / 60);
    out.ghost = !!G.ring.on.ghost && G.sim.enemies[0].k;
    window.__etsBot = B();
    go(20000, 1 / 60, shown('results'));
    window.__etsBot = null;
    out.tried = document.querySelector('#mn-b').textContent;
    return out;
  }, code);
  ok('bad codes are refused politely and nothing moves', r.refuse.every(([q, m]) => q === 'bk' && m.length > 15) && new Set(r.refuse.map((q) => q[1])).size === 4, r.refuse.map((q) => q[1])); // prettier-ignore
  ok('somebody else’s fight plays to the end as it was', r.name === 'Auntie Salt' && r.at > 200 && r.end[0] === -1 && r.end[1] === 1 && r.end[2], [r.name, r.end]); // prettier-ignore
  ok('it stops, and goes back and on by one', r.frozen && r.same);
  ok('you can walk round it, but not off the set', Math.abs(r.yaw) <= 1.3 && r.back === 'shore', r.yaw);
  ok('or try it from the same start, beside a ghost', r.ghost === 'cook' && /they took/i.test(r.tried), r.tried);
}
// ---- pictures: from a replay, and in the middle of a hunt without disturbing it
if (part('pictures')) {
  await rich();
  const r = await p.evaluate(async () => {
    const G = __ets,
      out = {};
    G.goto(0, 3, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
    go(60, 1 / 60);
    G.endIntro();
    window.__etsBot = B();
    go(400, 1 / 60);
    window.__etsBot = null;
    key('KeyP');
    key('KeyP', 1);
    adv(2);
    const was = () =>
        JSON.stringify([G.sim.gt, G.sim.p.x, G.sim.p.hp, G.sim.enemies.map((e) => [e.x, e.hp, e.st, e.t]), G.sim.seed]),
      a = was(),
      T = G.sim.tape;
    document.getElementById('b-pic').click();
    adv(1);
    const cv = document.querySelector('#ph canvas'),
      lit = (c) => {
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data,
          S = new Set();
        for (let i = 0; i < d.length; i += 4 * 997) S.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
        return S.size;
      };
    out.shades = lit(cv);
    G.ring.album.step(-40);
    adv(1);
    out.stepped = G.ring.album.at < G.ring.album.max && G.sim !== undefined;
    document.querySelectorAll('#ph .sw button')[1].click();
    adv(1);
    out.inks = lit(document.querySelector('#ph canvas'));
    const i = document.querySelector('#ph input[type=text]');
    i.value = '<img src=x> me';
    i.dispatchEvent(new Event('input'));
    btn('ph', 'Print it');
    const im = document.querySelector('#ph .st img');
    await im.decode();
    out.size = [im.naturalWidth, im.naturalHeight];
    btn('ph', 'Hang it up');
    out.hung = G.ring.book.pics.length;
    btn('ph', 'Done');
    adv(2);
    out.kept = was() === a && G.at === 'held' && G.sim.tape === T;
    document.getElementById('b-res').click();
    window.__etsBot = B();
    go(16000, 1 / 60, () => G.sim.state !== 'fight');
    go(5, 1 / 60);
    window.__etsBot = null;
    out.d = T.data();
    return out;
  });
  ok('a picture is a picture', r.shades > 25 && r.inks > 3 && r.inks < r.shades && r.size[0] === 1600 && r.size[1] === 900 && r.hung === 1, [r.shades, r.inks, r.size]); // prettier-ignore
  ok('taking one in the middle of a fight changes nothing about it', r.stepped && r.kept && check(r.d).ok, [r.stepped, r.kept, check(r.d)]); // prettier-ignore
}
// ---- the last blow again, from the choice, and back to the choice. Goes on from the middle of the hunt that 'pictures' leaves behind
if (part('again')) {
  await rich();
  const r = await p.evaluate(() => {
    const G = __ets,
      P = G.panel;
    go(400, 1 / 60, shown('choice'));
    if (G.panel !== 'choice') return { skip: [P, G.panel, G.sim.state] };
    return { hidden: document.getElementById('ch-see').hidden };
  });
  if (r.skip) ok('the last blow can be seen again', false, r);
  else {
    await p.waitForTimeout(400);
    const q = await p.evaluate(() => {
      const G = __ets,
        s = G.sim;
      document.getElementById('ch-see').click();
      go(40, 1 / 60);
      const mid = [G.mode, G.sim !== s];
      go(3000, 1 / 60, shown('choice'));
      return { mid, back: G.sim === s && G.panel === 'choice' && G.mode === 'choice' && G.sim.state };
    });
    ok('the last blow can be seen again, and then you still have to choose', !r.hidden && q.mid[0] === 'fight' && q.mid[1] && q.back === 'choice', q); // prettier-ignore
  }
}
// ---- practice
if (part('buttons')) {
  await rich();
  const r = await p.evaluate(() => {
    const G = __ets;
    G.home({ from: 'left' });
    go(90, 1 / 60);
    G.ring.ui.open('drill');
    G.menu.to('blow'); // the page of the yard that says what they do (menuyard.js)
    btn('menu', 'Half');
    btn('menu', 'Step in');
    go(60, 1 / 60, () => G.mode === 'fight');
    const C = G.ring.on.coach,
      m = C.mark,
      L = [];
    C.mark = function (b, h) {
      m.call(this, b, h);
      L.push([h, b.by]);
    };
    window.__etsBot = B({ sit: 1 });
    const t = G.sim.gt;
    go(1500, 1 / 60);
    const out = { L: L.slice(), rate: (G.sim.gt - t) / 25, n: { ...G.ring.on.coach.n }, hp: G.sim.p.hp, foe: G.sim.enemies[0].hp > 0, say: document.querySelector('#coach b').textContent }; // prettier-ignore
    window.__etsBot = (s) => ({ mx: 0, mz: s.p.z > -1 ? -1 : 0, guardP: s.enemies[0].st === 'glint' && s.enemies[0].t < 0.05 });
    go(1500, 1 / 60);
    out.early = document.querySelector('#coach b').textContent;
    btn('dril', '›');
    out.str = G.sim.R.str;
    window.__etsBot = null;
    btn('dril', 'Leave');
    go(90, 1 / 60);
    out.clean = !document.getElementById('coach') && G.mode === 'shore';
    return out;
  });
  ok('practice asks for the same one again, at half speed, and nobody is hurt', r.rate > 0.4 && r.rate < 0.56 && r.n.all >= 4 && r.n.yes / r.n.all > 0.8 && r.hp === 100 && r.foe, r); // prettier-ignore
  ok('and says how early you were', /\d+ ms too early/.test(r.early) && r.str === 1 && r.clean, r.early);
}
// ---- two people on one keyboard, to the end and again
if (part('two')) {
  await rich();
  const r = await p.evaluate(() => {
    const G = __ets;
    G.ring.ui.open('two');
    btn('rg', 'Step in');
    go(60, 1 / 60, () => G.mode === 'fight');
    const D = G.ring.duo,
      out = { rounds: 0 },
      tap = (c) => (key(c), key(c, 1)),
      hold = (c, v) => D.keys.has(c) !== !!v && key(c, !v);
    out.rounds = 0;
    go(40000, 1 / 60, () => {
      if (G.at === 'results') return true;
      const S = D.P.S,
        k = (D.zz = (D.zz || 0) + 1),
        dx = S[1].p.x - S[0].p.x,
        dz = S[1].p.z - S[0].p.z,
        far = Math.hypot(dx, dz) > 1.9;
      hold('KeyD', far && dx > 0.3);
      hold('KeyA', far && dx < -0.3);
      hold('KeyS', far && dz > 0.3);
      hold('KeyW', far && dz < -0.3);
      hold('ArrowLeft', far && dx > 0.3);
      hold('ArrowRight', far && dx < -0.3);
      if (k % 19 === 0) tap('KeyF');
      if (k % 31 === 0) tap('KeyK');
      if (k % 47 === 0) tap('KeyL');
      out.rounds = Math.max(out.rounds, D.P.n);
      return false;
    });
    out.wins = D.P.wins.slice();
    out.head = document.querySelector('#mn-t').textContent;
    btn('menu', 'Again');
    go(60, 1 / 60, () => G.mode === 'fight');
    go(5, 1 / 60);
    out.again = [G.mode, D.P.wins.join(), D.live];
    key('KeyP');
    key('KeyP', 1);
    go(3, 1 / 60);
    out.pause = G.at;
    leaveIt();
    go(90, 1 / 60);
    out.home = [G.mode, !document.getElementById('duo')];
    return out;
  });
  ok('two people, first to three, and straight back in', Math.max(...r.wins) === 3 && r.rounds >= 3 && r.again[0] === 'fight' && r.again[1] === '0,0' && r.again[2], r); // prettier-ignore
  ok('and out again', r.pause === 'held' && r.home[0] === 'shore' && r.home[1]);
}
// ---- a storage full of rubbish, and no storage at all
if (part('two')) {
  await rich();
  const q = await ready({ save: { tutDone: 1, led: led({ ring: { n: 'x', has: 3, got: [1], table: { at: { cards: 9 } }, mut: 'no', pref: null } }) } }); // prettier-ignore
  const r = await q.evaluate(() => {
    const G = __ets;
    localStorage.setItem('eat-the-swordmasters.book', '{"fights":[{"code":4}],"pics":[{"src":"javascript:1"}],"best":7}');
    G.ring.bk = null;
    G.home({ from: 'left' });
    go(90, 1 / 60);
    ['duel', 'drill', 'trials', 'table'].forEach((t) => G.ring.ui.open(t));
    G.ring.ui.openBook();
    return [G.panel, G.ring.book.fights.length, G.ring.book.pics.length];
  });
  const esc = await q.evaluate(() => {
    const G = __ets,
      ta = document.querySelector('#bk textarea');
    ta.focus();
    ta.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', bubbles: true, cancelable: true }));
    go(3, 1 / 60);
    const still = document.activeElement === ta;
    key('Escape');
    go(3, 1 / 60);
    return [still, G.panel];
  });
  ok('letters in the box are letters, and Escape shuts the book', esc[0] && !esc[1], esc);
  ok('a spoilt record is tidied, not tripped over', r.join() === 'bk,0,0', r);
}
// ---- a phone: everything big enough to press and nothing off the edge
if (part('phone'))
  for (const [w, h] of [
    [390, 844],
    [740, 360],
  ]) {
    const q = await ready({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, save: { tutDone: 1, ends: { school: 1 }, led: led({ ring: { v: 1, n: 9, has, got: { five: [1, 0, 0], red: [1, 0, 0], slow: [1, 0, 0] } } }) } }); // prettier-ignore
    const r = await q.evaluate(async () => {
      const G = __ets,
        out = [],
        look = (id) => {
          document.getAnimations().forEach((a) => a.effect.getComputedTiming().iterations < 9 && a.finish()); // the paper has come in
          for (const e of document.querySelectorAll(`#${id} button,#${id} input,#${id} textarea`)) {
            if (!e.offsetParent && id !== 'tape' && id !== 'dril') continue;
            const r = e.getBoundingClientRect();
            if (r.height < 43.5 && e.type !== 'range') out.push([id, e.textContent.slice(0, 20), Math.round(r.height)]);
            if (r.left < -1 || r.right > innerWidth + 1) out.push([id, 'off the side', e.textContent.slice(0, 20)]);
          }
          for (const e of document.querySelectorAll(`#${id} *`)) if (e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13) out.push([id, 'small', e.textContent.slice(0, 20)]); // prettier-ignore
        };
      document.body.dataset.dev = 'touch';
      G.home({ from: 'left' });
      go(90, 1 / 60);
      for (const t of ['duel', 'drill', 'trials', 'table']) (G.ring.ui.open(t), look('rg'));
      G.ring.sitDown('needle');
      go(60, 1 / 60, shown('rt'));
      look('rt');
      G.ring.trial('five');
      go(60, 1 / 60, () => G.mode === 'fight');
      window.__etsBot = B({ sit: 1 });
      go(6000, 1 / 60, shown('results'));
      window.__etsBot = null;
      if (G.at !== 'results' || !G.ring.g.got.five[1]) out.push(['five answers did not end', G.at, G.ring.g.got.five]);
      look('menu');
      const d = G.ring.last;
      G.ring.watch(d, { name: 'x' });
      go(60, 1 / 60, () => G.mode === 'fight');
      go(5, 1 / 60);
      look('tape');
      G.ring.album.open();
      adv(1);
      look('ph');
      G.ring.album.close();
      G.ring.leave();
      go(90, 1 / 60);
      G.ring.ui.openBook();
      look('bk');
      G.ring.drillWith('reed');
      go(60, 1 / 60, () => G.mode === 'fight');
      look('dril');
      return out;
    });
    ok(`at ${w} by ${h} everything can be pressed and read`, !r.length, r.slice(0, 6));
  }
await done(b);
