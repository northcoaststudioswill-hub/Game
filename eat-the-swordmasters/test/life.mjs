// The page over time: old, broken and round-tripped saves, a hidden tab, a turned phone, and hundreds of rooms without a leak.
import { launch, open, ok, done, freeze, part } from './lib.mjs';
const b = await launch();
const settle = (p, n = 60) => p.evaluate((n) => adv(n, null, false), n);
// ---- saves
const P0 = {
  hp: 71,
  max: 130,
  meter: 2,
  meterMax: 3,
  tech: 'reed',
  techs: ['cut', 'reed'],
  mut: { eye: 1, long: 1 },
  lesson: {},
  saved: 0,
};
const cases = {
  'first version, two rooms a floor': {
    run: { floor: 1, room: 2, deaths: 2, time: 300, eaten: ['reed'], spared: [], diff: 'swim', p: P0 },
    tutDone: 1,
    opt: { music: 0.2 },
  },
  'second version, mid floor': {
    run: {
      v: 2,
      seats: ['reed', 'cook', 'puppet', 'lamp', 'first'],
      met: ['grave'],
      door: 'elite',
      pooled: 1,
      floor: 2,
      room: 1,
      deaths: 0,
      time: 9,
      eaten: [],
      spared: ['reed', 'cook'],
      diff: 'abyss',
      blade: 'needle',
      p: { ...P0, blade: 'needle', whet: 2, curse: 1 },
    },
  },
  damaged: {
    run: {
      v: 2,
      seats: ['nobody'],
      floor: 99,
      room: -4,
      diff: 'easy',
      door: 'window',
      eaten: 'reed',
      p: { hp: null, max: 'lots', techs: ['nope'], tech: 'nope', mut: { ghost: 1 }, lesson: [], blade: 'spoon' },
    },
    led: { blades: 'all', blade: 'spoon', m: { reed: null } },
    opt: { music: 'loud', keys: { kb: { atk: [] } }, diff: 7 },
  },
  'a run before its first room': {
    run: { v: 2, floor: 0, room: 0, deaths: 0, time: 0, eaten: [], spared: [], diff: 'tide', p: null },
  },
  'from the future': {
    run: {
      v: 2,
      floor: 0,
      room: 1,
      deaths: 0,
      time: 5,
      eaten: [],
      spared: [],
      diff: 'swim',
      p: { ...P0, techs: ['cut', 'moonbeam'], tech: 'moonbeam', wings: 2 },
    },
    news: [1, 2],
    led: { blade: 'drowned', blades: ['drowned', 'moon'], m: { sun: { ate: 1, spared: 0 } } },
  },
};
if (part('saves'))
  for (const [n, s] of Object.entries(cases)) {
    const p = await open(b, { save: s }),
      r = await p.evaluate(async () => {
        // nobody is playing, and somebody standing still in the trench can die before we have looked
        const live = () => __ets.run && (__ets.sim.p.hp = Math.max(60, __ets.sim.p.hp));
        document.getElementById('b-cont').click();
        adv(150, live, false);
        __ets.endIntro && __ets.panel === 'minfo' && __ets.endIntro();
        adv(90, live, false);
        const G = __ets,
          q = G.sim.p;
        G.larder();
        return {
          mode: G.mode,
          fin: [q.hp, q.max, q.meter, q.x].every(Number.isFinite),
          hp: q.hp,
          max: q.max,
          tech: q.tech,
          floor: G.run.floor,
          room: G.run.room,
          keep: G.store.get(),
          blade: q.blade,
        };
      });
    const good = n.startsWith('first')
      ? r.max === 130 && r.tech === 'reed' && r.floor === 1 && r.room === 3 && r.keep.opt.music === 0.2 && r.keep.tutDone
      : n.startsWith('second')
        ? r.blade === 'needle' && r.floor === 2 && r.room === 1
        : n.startsWith('from')
          ? JSON.stringify(r.keep.news) === '[1,2]' && r.max === 130
          : true;
    ok('save: ' + n, r.mode === 'fight' && r.fin && good, r.mode === 'fight' && good ? '' : { ...r, keep: 0 });
  }
if (part('saves')) {
  // every kind of rubbish, in one page
  const p = await open(b, { still: false }),
    w = [];
  for (const s of ['', '{', 'null', '[]', '5', '"x"']) {
    await p.evaluate((s) => localStorage.setItem('eat-the-swordmasters.v1', s), s);
    await p.reload();
    if (!(await p.waitForFunction(() => window.__ets && __ets.panel === 'title', null, { timeout: 20000 }).catch(() => 0)))
      w.push(s);
  }
  ok('save: unreadable ones start clean', !w.length, w.join(' '));
}
if (part('away')) {
  const p = await open(b, { save: { tutDone: 1 } });
  const r = await p.evaluate(() => {
    const G = __ets;
    G.goto(1, 1, ['reed']);
    adv(40, null, false);
    Object.assign(G.sim.p, { hp: 77, max: 150, meter: 2.4, whet: 3, curse: 1, ate: 9, arts: 4, tech: 'reed', blade: 'wick' });
    G.sim.p.mut.husk = 1;
    G.sim.p.lesson.lamp = 1;
    G.run.met.push('grave');
    G.run.room = 2;
    G.doors();
    const el = document.querySelector('#dr .door');
    el.click();
    adv(80, null, false);
    return JSON.stringify(G.store.get().run);
  });
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await freeze(p);
  const q = await p.evaluate(() => {
    document.getElementById('b-cont').click();
    adv(30, null, false);
    return JSON.stringify({ ...__ets.store.get().run });
  });
  const A = JSON.parse(r),
    B = JSON.parse(q),
    diff = [
      ...Object.keys(A).filter((k) => k !== 'p' && JSON.stringify(A[k]) !== JSON.stringify(B[k])),
      ...Object.keys(A.p).filter((k) => JSON.stringify(A.p[k]) !== JSON.stringify(B.p[k])),
    ];
  ok('save: everything comes back the same', !diff.length, diff.join());
  const off = await p.evaluate(() => {
    const o = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('full');
    };
    __ets.store.set({ x: 1 });
    Storage.prototype.setItem = o;
    return 1;
  });
  ok('save: storage refused, game carries on', off === 1);
}
// ---- away and back
if (part('away')) {
  const p = await open(b, { still: false });
  await p.evaluate(() => __ets.goto(0, 1));
  await p.waitForTimeout(500);
  await p.keyboard.down('KeyD');
  await p.keyboard.down('KeyK');
  await p.waitForTimeout(150);
  const hide = (h) =>
    p.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
    }, h);
  await hide(true);
  const a = await p.evaluate(() => [__ets.panel, __ets.sim.t]);
  await p.waitForTimeout(700);
  const c = await p.evaluate(() => __ets.sim.t);
  await hide(false);
  await p.waitForTimeout(200);
  const d = await p.evaluate(() => {
    const I = __ets.I;
    document.getElementById('b-res').click();
    return [__ets.panel, I.inp.guard];
  });
  // by the game's own clock: on a busy machine the parry that was under way has hardly moved on in the same time on the wall.
  // A key that really was stuck would hold it up for as long as anybody cared to wait
  const on = (t) => p.waitForFunction((t) => __ets.sim.t > t, t, { timeout: 20000 }).catch(() => 0);
  await on(c + 0.9);
  const x = await p.evaluate(() => __ets.sim.p.x);
  await on(c + 1.4);
  const e = await p.evaluate((x) => [__ets.sim.t, Math.abs(__ets.sim.p.x - x), __ets.sim.p.st], x);
  ok('hidden tab pauses, and stays paused', a[0] === 'pause' && c === a[1], a[0]);
  ok('coming back resumes with no key stuck down', d[0] === null && e[0] > c && e[1] < 0.6 && e[2] !== 'guard', e);
  // turning the phone in the middle of it
  const f = [];
  for (const [w, h] of [
    [390, 844],
    [844, 390],
    [320, 568],
    [1280, 720],
    [640, 360],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(260);
    f.push(
      await p.evaluate(() => {
        const c = document.getElementById('c'),
          G = __ets;
        return (
          Math.abs(c.width / c.height - innerWidth / innerHeight) < 0.02 &&
          G.mode === 'fight' &&
          Number.isFinite(G.sim.p.x) &&
          document.documentElement.scrollWidth <= innerWidth
        );
      }),
    );
  }
  ok('resize and rotate mid-fight', f.every(Boolean), f.join());
}
// ---- a very long evening
if (part('long')) {
  const p = await open(b, {
    every: 1,
    init: () => {
      const L = WebGL2RenderingContext.prototype.linkProgram;
      window.links = 0;
      WebGL2RenderingContext.prototype.linkProgram = function (x) {
        links++;
        return L.call(this, x);
      };
    },
  });
  const r = await p.evaluate(() => {
    const G = __ets,
      I = G.R.info,
      lap = (n) => {
        for (let i = 0; i < n; i++) {
          const f = i % 5,
            r = f === 4 ? 3 : i % 4;
          G.goto(f, r, ['reed', 'thread'].slice(0, i % 3));
          G.sim.p.mut = { husk: 1, wake: 1, reverb: 1, knives: 1 };
          if (i % 7 === 3) G.meet('argument');
          else {
            adv(40, null, false);
            if (G.panel === 'minfo') G.endIntro();
            const c = ['KeyJ', 'KeyK', 'Space', 'KeyQ'];
            adv(
              70,
              (j) => {
                G.sim.p.hp = 100;
                if (j % 9 === 0) {
                  key(c[((j / 9) % 4) | 0]);
                  key(c[((j / 9) % 4) | 0], 1);
                }
                if (j % 14 === 0) {
                  const e = G.sim.enemies.find((e) => G.sim.alive(e));
                  e && G.sim.hurt(e, 30, 30, 0, 'heavy');
                }
              },
              i % 2 === 0,
            );
          }
        }
        // home to one known place, and let everything finish
        G.goto(0, 0);
        G.sim.state = 'idle';
        G.sim.clearField(); // which creatures came is chance, and each has its own number of parts
        adv(150);
        return {
          geometries: I.memory.geometries,
          textures: I.memory.textures,
          programs: I.programs.length,
          scene: (() => {
            let n = 0;
            let o = G.fx.scene;
            o.traverse(() => n++);
            return n;
          })(),
        };
      };
    lap(10);
    const a = lap(20),
      b0 = lap(40);
    return { a, b: b0 };
  });
  await p.evaluate(() => {
    __ets.doors();
    __ets.larder();
    __ets.goto(0, 0);
    adv(100);
  });
  await p.waitForTimeout(1200);
  const dom = await p.evaluate(() => document.getElementsByTagName('*').length);
  await p.evaluate(() => {
    for (let i = 0; i < 30; i++) {
      __ets.goto(i % 4, 1);
      adv(20, null, false);
      __ets.doors();
      __ets.larder();
    }
    __ets.goto(0, 0);
    adv(100);
  });
  await p.waitForTimeout(900);
  const dom2 = await p.evaluate(() => document.getElementsByTagName('*').length);
  const up = Object.keys(r.a).filter((k) => r.b[k] > r.a[k] * 1.03 + 3);
  ok('no leak over 70 rooms', !up.length, `${JSON.stringify(r.a)} then ${JSON.stringify(r.b)}`);
  ok('page nodes steady', Math.abs(dom2 - dom) <= 40, `${dom} then ${dom2}`);
  const l = await p.evaluate(() => {
    __ets.goto(0, 1);
    adv(30);
    const a = links;
    for (let i = 0; i < 200; i++) {
      __ets.sim.p.hp = 100;
      if (i % 25 === 0) key(['KeyJ', 'KeyK', 'KeyQ'][(i / 25) % 3]);
      if (i % 25 === 5) ['KeyJ', 'KeyK', 'KeyQ'].forEach((c) => key(c, 1));
      adv(1, null, i % 2 === 0);
    }
    return links - a;
  });
  ok('no shader compiles during a fight', l === 0, String(l));
}
await done(b);
