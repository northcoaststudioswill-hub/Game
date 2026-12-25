// Coming home, wanting things, setting out and dressing up, in the real page with real input. usage: node test/home.mjs
import { launch, open, ok, done, part } from './lib.mjs';
const b = await launch(),
  led = (o = {}) => ({
    blade: 'drowned',
    blades: ['drowned', 'needle'],
    m: { reed: { ate: 0, spared: 1 }, cook: { ate: 0, spared: 1 }, abbot: { ate: 2, spared: 0 } },
    ...o,
  }),
  grow = (o = {}) => ({
    v: 1,
    n: 4,
    want: [
      { id: 'five', at: 4 },
      { id: 'four', at: 4 },
      { id: 'supper', at: 4 },
    ],
    met: {},
    open: { 'way:planted': 1, 'way:loud': 2, 'wear:hat': 3 },
    finds: ['ladle'],
    ...o,
  }),
  save = (g, o = {}) => ({
    tutDone: 1,
    opt: { diff: 'swim' },
    led: led(g === null ? {} : { grow: grow(g) }),
    shore: { v: 1, day: 3, hunts: 4, home: { reed: 1, cook: 1 }, seen: {}, said: {}, mem: {}, stir: 1 },
    ...o,
  });
const kv = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('eat-the-swordmasters.v1'))),
  st = (p) => p.evaluate(() => ({ mode: __ets.mode, panel: __ets.at })),
  adv = (p, n) => p.evaluate((n) => adv(n), n),
  press = async (p, k) => (await p.keyboard.press(k), await adv(p, 2)),
  // everybody in the room is broken and eaten, by the real rules, with the real button
  feast = (p, n) =>
    p.evaluate((n) => {
      const s = __ets.sim;
      const at = __ets.run.deeds.eat || 0;
      let eaten = 0;
      for (let i = 0; i < 4000 && eaten < n; i++) {
        s.p.hp = s.p.max;
        const e = s.enemies.find((q) => s.alive(q) && !q.guest);
        if (e && s.p.st === 'free') {
          s.p.x = e.x - 1.5;
          s.p.z = e.z;
          s.p.a = Math.PI / 2;
          if (e.st !== 'broken') s.brk(e);
          __ets.I.inp.atk = true;
        }
        adv(1, null, false);
        eaten = (__ets.run.deeds.eat || 0) - at;
        if (__ets.panel) return eaten;
      }
      adv(60);
      return eaten;
    }, n);
// ---------------------------------------------------------------- losing on the second floor, by hand
if (part('lose')) {
  const p = await open(b, { save: save(), viewport: { width: 1280, height: 720 } });
  await p.evaluate(() => (__ets.goto(1, 0, [], ['toad', 'cook', 'thread', 'lamp', 'first']), adv(80)));
  await feast(p, 3);
  await adv(p, 30);
  await p.evaluate(() => {
    const s = __ets.sim;
    // whoever has been eaten may have been the last of them, and nobody falls in a room that they have won
    if (((window.was = s.state), s.state !== 'fight' || !s.enemies.some((e) => s.alive(e))))
      ((s.state = 'fight'), s.spawn('skit', 6, 5));
    s.p.hp = 1;
    s.p.inv = 0;
    s.p.st = 'free';
    s.damage(50, 0, false);
    adv(100);
  });
  ok('fell', (await st(p)).panel === 'dead', await p.evaluate(() => window.was));
  await p.waitForTimeout(400);
  await p.click('#b-dquit');
  await adv(p, 80);
  const how = await p.evaluate(() => [
    __ets.at,
    document.querySelector('#mn-t').textContent,
    document.querySelector('#mn-b').innerText,
  ]);
  ok(
    'first how it went: where, who, what is new',
    how[0] === 'results' &&
      how[1] === 'Sent home' &&
      /fall/.test(how[2]) &&
      /wanted this|thought to count|had not known/i.test(how[2]),
    how,
  );
  await p.waitForTimeout(400);
  await press(p, 'Enter');
  await adv(p, 80);
  ok('and then you are on the sand, without another page', !(await st(p)).panel && (await st(p)).mode === 'shore', await st(p));
  const t = await p.textContent('#sh-s');
  ok(
    'and under its name, one good thing about it, or what the sea brought, and nothing that has been said already',
    t.length > 10 && t.length < 170 && !/wanted this|You left|Sent home/.test(t),
    t,
  );
  let s = await kv(p);
  ok('something lasting: one more thing from the sea, one more hunt', s.led.grow.finds.length === 2 && s.led.grow.n === 5);
  ok('and the hunt can still be gone back to', s.run && s.run.home > 0 && s.run.deeds.eat === 3, s.run && s.run.deeds);
  const things = await p.evaluate(() => __ets.shore.things.map((t) => t.id));
  ok(
    'the string, the pool, the plank and three ways out are there',
    ['wants', 'pool', 'plank', 'way_plain', 'way_planted', 'way_loud'].every((k) => things.includes(k)),
    things.join(),
  );
  // ---- what you want
  const go = (id, dz = 0.7) =>
    p.evaluate(
      ([id, dz]) => {
        const t = __ets.shore.things.find((q) => q.id === id),
          q = __ets.sim.p;
        q.x = t.x;
        q.z = t.z + dz + (t.r || 0);
        q.a = Math.PI;
        adv(26);
        return __ets.shore.near && __ets.shore.near.id;
      },
      [id, dz],
    );
  ok('walk up to the string', (await go('wants')) === 'wants');
  await press(p, 'KeyE');
  ok('and turn over what is on it', (await st(p)).panel === 'heldwants' && (await p.locator('.wn').count()) === 3);
  const first = await p.textContent('.wn:nth-child(1) b');
  await p.click('.wn:nth-child(1) .later');
  await adv(p, 2);
  s = await kv(p);
  ok(
    'not now puts one back and finds another',
    s.led.grow.want.length === 3 && ![...(await p.locator('.wn b').allTextContents())].includes(first),
  );
  await press(p, 'Escape');
  ok('and Escape goes back', !(await st(p)).panel);
  // ---- the pool
  ok('walk up to the pool', (await go('pool', 1)) === 'pool');
  await press(p, 'KeyE');
  ok('look in it', (await st(p)).panel === 'heldwear');
  await p.click('.put:has-text("straw hat")');
  await adv(p, 3);
  s = await kv(p);
  ok('put the hat on', s.led.grow.worn.includes('hat') && (await p.evaluate(() => true)), s.led.grow.worn.join());
  await p.click('[aria-label="Turn The straw hat"]');
  await adv(p, 3);
  ok('at an angle', (await kv(p)).led.grow.turn.hat === 1);
  await press(p, 'Escape');
  await adv(p, 3);
  // ---- setting out
  ok('walk up to a way out', (await go('way_planted', 0.4)) === 'way_planted');
  await press(p, 'KeyE');
  ok('and take it', (await kv(p)).led.grow.way === 'planted');
  await p.evaluate(() => __ets.shore.leave('up'));
  await adv(p, 3);
  await p.click('#sa-o button:nth-child(2)');
  await adv(p, 90);
  const w = await p.evaluate(() => ({
    way: __ets.run.way,
    mut: Object.keys(__ets.sim.p.mut),
    max: __ets.sim.p.max,
    mode: __ets.mode,
  }));
  ok('the hunt begins that way', w.way === 'planted' && w.mut.join() === 'tongue' && w.max === 80 && w.mode === 'fight', w);
  await p.keyboard.press('Space');
  await adv(p, 3);
  ok('and it does not dash', (await p.evaluate(() => __ets.sim.p.st)) !== 'dash');
  await press(p, 'Escape');
  ok(
    'the pause sheet says what you want, and how you set out',
    /Planted/.test(await p.textContent('#mn-b')) && /You want/.test(await p.textContent('#mn-b')),
  );
  await p.click('#b-quit');
  await adv(p, 20);
  await p.click('#mn-ask .yes');
  await adv(p, 60);
  ok(
    'leaving before anything happened is not a hunt',
    !(await st(p)).panel && (await st(p)).mode === 'shore' && (await kv(p)).led.grow.n === 5,
  );
  await p.evaluate(() => (__ets.toTitle(), adv(60)));
  ok(
    'the hat is on the title too',
    await p.evaluate(
      () => __ets.mode === 'title' && JSON.parse(localStorage.getItem('eat-the-swordmasters.v1')).led.grow.worn.includes('hat'),
    ),
  );
}
// ---------------------------------------------------------------- wanting something and getting it, in a fight
if (part('want')) {
  const p = await open(b, {
    save: save({
      want: [
        { id: 'five', at: 4 },
        { id: 'patient', at: 4 },
      ],
      way: 'loud',
    }),
    viewport: { width: 740, height: 360 },
  });
  await p.evaluate(() => (__ets.home({ from: 'new' }), adv(60), __ets.shore.leave('up'), adv(80)));
  ok(
    'singing: everybody has heard',
    (await p.evaluate(() => __ets.sim.waves.length)) === 2 && (await p.evaluate(() => __ets.run.seats[0])) === 'toad',
  );
  let n = 0;
  for (let i = 0; i < 6 && n < 5; i++) n += await feast(p, 5 - n);
  await p.waitForTimeout(450);
  ok(
    'it is noticed the moment it happens',
    (await p.evaluate(() => document.getElementById('fed').className)) === 'on' && /five/.test(await p.textContent('#fed b')),
    await p.textContent('#fed'),
  );
  const s = await kv(p);
  ok(
    'and written down, and something else is wanted',
    s.led.grow.met.five != null && s.led.grow.open['mut:crowd'] != null && s.led.grow.want.length >= 2,
    s.led.grow.want.map((w) => w.id),
  );
  for (let i = 0; i < 12 && (await st(p)).panel !== 'reward'; i++) (await feast(p, 3), await adv(p, 60));
  ok('the room ends', (await st(p)).panel === 'reward', await st(p));
  await p.waitForTimeout(400);
  await p.click('#rw button');
  // the first one takes hold before the second is offered
  await adv(p, 150);
  ok('and singing grows two things', (await st(p)).panel === 'reward');
  await p.waitForTimeout(400);
  await p.click('#rw button');
  await adv(p, 150);
  // two at once now and then grow into each other, which has a page of its own
  if ((await st(p)).panel === 'fuse') (await p.waitForTimeout(400), await p.click('#fu-b'), await adv(p, 150));
  ok(
    'and then the way on',
    (await st(p)).panel === 'doors' && (await p.evaluate(() => Object.keys(__ets.sim.p.mut).length)) === 2,
  );
}
// ---------------------------------------------------------------- the shrimp, the window, and coming back to a half done hunt
if (part('want')) {
  const p = await open(b, { save: save({ open: { 'way:shrimp': 1, 'way:window': 1 }, way: 'shrimp' }) });
  await p.evaluate(() => (__ets.home({ from: 'new' }), adv(60), __ets.shore.leave('up'), adv(200)));
  const hp = await p.evaluate(() => {
    const s = __ets.sim,
      L = [];
    __ets.grow.hunt.F.friend = 0;
    for (let i = 0; i < 2; i++) {
      s.p.inv = 0;
      s.p.st = 'free';
      s.p.hp = 100;
      s.damage(20, 0, false);
      adv(2);
      L.push(s.p.hp);
    }
    return L;
  });
  ok('the first hit is the shrimp’s, the second is yours', hp[0] === 100 && hp[1] < 100, hp);
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  const { freeze } = await import('./lib.mjs');
  await freeze(p);
  await p.click('#b-cont');
  await adv(p, 90);
  ok(
    'a hunt picked up again keeps its shrimp',
    await p.evaluate(() => __ets.run.way === 'shrimp' && !!__ets.grow.hunt && __ets.mode === 'fight'),
  );
  await p.evaluate(() => (localStorage.setItem('x', 1), __ets.grow.setWay('window'), __ets.home({ from: 'left' }), adv(60)));
  await p.evaluate(() => {
    __ets.store.set({ run: null });
    __ets.shore.leave('up');
    adv(90);
  });
  const w = await p.evaluate(() => ({ f: __ets.run.floor, n: Object.keys(__ets.sim.p.mut).length }));
  ok('in by the window: the second floor, with two things grown', w.f === 1 && w.n === 2, w);
}
// ---------------------------------------------------------------- the end of a whole hunt, and somebody asking for the ladle
if (part('end')) {
  const p = await open(b, {
    save: save({
      want: [
        { id: 'win', at: 1 },
        { id: 'four', at: 4 },
      ],
    }),
    viewport: { width: 1280, height: 720 },
  });
  await p.evaluate(() => {
    __ets.goto(4, 3, ['reed', 'abbot'], ['reed', 'abbot', 'thread', 'lamp', 'first']);
    Object.assign(__ets.run, { spared: ['thread', 'lamp', 'first'] });
    Object.assign(__ets.run.deeds, { kill: 40, parry: 12, streak: 7 });
    adv(60);
    __ets.ending(false);
    adv(120);
  });
  for (let i = 0; i < 40 && (await st(p)).panel !== 'ending'; i++)
    (await p.waitForTimeout(40), await p.evaluate(() => (document.getElementById('card-b').click(), adv(20))));
  ok('the ending has its name up, large', /School|Half a Mouthful|One Who Ate/.test(await p.textContent('#mn-t')));
  await p.waitForTimeout(400);
  await p.click('#b-end');
  await adv(p, 90);
  const t = await p.textContent('#mn-leaf');
  ok(
    'winning says how it went',
    (await st(p)).panel === 'results' && /All the way up/.test(t) && /You wanted this/.test(t) && /window/.test(t),
    t.slice(0, 220),
  );
  await p.waitForTimeout(400);
  await p.click('#b-on');
  await adv(p, 100);
  ok('and comes home too', !(await st(p)).panel && (await st(p)).mode === 'shore', await st(p));
  ok('nothing is left half done', !(await kv(p)).run && (await kv(p)).led.deeds.won === 1);
  await p.evaluate(() => {
    __ets.shore.S.said.cook = { s: [0], on: {}, day: 0, rday: 99, small: 0 };
    __ets.shore.S.said.cook.rday = __ets.shore.S.day;
    __ets.shore.act = null;
    __ets.shore.fresh();
    __ets.shore.talkTo('cook');
    adv(20);
  });
  ok('she has seen the ladle', /ladle/.test(await p.textContent('#talk-t')), await p.textContent('#talk-t'));
  // one press writes the line out, the next goes on
  for (let i = 0; i < 8 && !(await p.$('#talk-o button')); i++) (await press(p, 'KeyJ'), await adv(p, 12));
  await p.click('#talk-o button:nth-child(1)');
  await adv(p, 12);
  ok('and is glad of it', /mine/.test(await p.textContent('#talk-t')) && (await kv(p)).shore.mem.gave_ladle > 0);
  await press(p, 'Escape');
  await p.evaluate(() => __ets.shore.build());
  ok('and it is hers now', await p.evaluate(() => !__ets.grow.plank().some((f) => f.id === 'ladle')));
}
// ---------------------------------------------------------------- it fits, and thumbs can reach it, on everything
if (part('fits'))
  for (const [w, h] of [
    [1280, 720],
    [390, 844],
    [740, 360],
  ]) {
    const p = await open(b, {
      save: save({ n: 1 }),
      viewport: { width: w, height: h },
      ...(w < 1000 ? { hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : {}),
    });
    const over = [];
    const fits = async (id) => {
      await p.evaluate(() => document.getAnimations().forEach((a) => a.effect.getComputedTiming().iterations < 9 && a.finish())); // the paper has come in, and what is on it
      return p.evaluate((id) => {
        const bad = [],
          P = document.getElementById(id),
          sc = [...P.querySelectorAll('*')].find(
            (e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY),
          );
        for (const e of P.querySelectorAll('.pl,.wn,button,h2,p,b,small,span,em')) {
          const r = e.getBoundingClientRect();
          if (!r.width || e.closest('[hidden]')) continue;
          if (r.left < -1 || r.right > innerWidth + 1 || (!sc && (r.top < -1 || r.bottom > innerHeight + 1)))
            bad.push(`${id}: ${e.className || e.tagName} is off the screen: ${e.textContent.slice(0, 30)}`);
          if (e.textContent && parseFloat(getComputedStyle(e).fontSize) < 13)
            bad.push(`${id}: small text ${e.textContent.slice(0, 20)}`);
          if (e.tagName === 'BUTTON' && (r.height < 43.5 || r.width < 43.5))
            bad.push(`${id}: small button ${e.textContent} ${r.width | 0}x${r.height | 0}`);
        }
        const go = P.querySelector('#cm-go');
        if (go) {
          const g = go.getBoundingClientRect();
          for (const e of P.querySelectorAll('.pl')) {
            const r = e.getBoundingClientRect();
            if (r.right > g.left && r.left < g.right && r.bottom > g.top + 1 && r.top < g.bottom)
              bad.push('Go on is covered by ' + e.className);
          }
        }
        return bad;
      }, id);
    };
    // the longest arrival there is: two people, two good things, a record, a find, two wants met and more
    await p.evaluate(() => {
      __ets.goto(3, 0, ['cook', 'puppet'], ['toad', 'cook', 'puppet', 'moth', 'first']);
      adv(10);
      Object.assign(__ets.run.deeds, {
        kill: 30,
        eat: 21,
        parry: 60,
        streak: 12,
        feat_mercy: 1,
        feat_patient: 1,
        feat_supper: 0,
      });
      __ets.run.spared = ['toad'];
      __ets.home({ from: 'left' });
      adv(120);
    });
    over.push(...(await fits('menu')));
    await p.evaluate(() => (__ets.menu.turn(1), adv(3)));
    over.push(...(await fits('menu')));
    await p.evaluate(() => (__ets.menu.turn(1), pastResults(), adv(120)));
    await p.waitForTimeout(1000);
    // what is left to say is under the name of the place, and the writing in the sand is going to be below that (it slides, so ask where to)
    over.push(
      ...(await p.evaluate(() => {
        const [n, s] = ['sh-name', 'sh-sand'].map((k) => document.getElementById(k)),
          a = n.getBoundingClientRect(),
          to = s && !s.hidden ? +(/,\s*([\d.]+)px/.exec(s.style.transform) || [0, 999])[1] : 999;
        return [n.innerText.length < 14 && 'nothing said', a.right > innerWidth && 'the name is too wide', to < n.offsetTop + n.offsetHeight && 'the sand is over the name'].filter(Boolean); // prettier-ignore
      })),
    );
    await p.evaluate(() => (__ets.grow.showWants(), adv(5)));
    over.push(...(await fits('menu')));
    await p.evaluate(() => (__ets.menu.back(), __ets.grow.showWear(), adv(5)));
    over.push(...(await fits('menu')));
    ok(`${w}x${h}: arrivals, wants and the pool all fit`, !over.length, [...new Set(over)].slice(0, 6));
    if (w === 390) {
      await p.evaluate(() => (__ets.menu.back(), adv(30)));
      const at = await p.evaluate(() => {
        const t = __ets.shore.things.find((q) => q.id === 'way_loud');
        return __ets.shore.proj(t.x, 0.3, t.z);
      });
      // a tap is a third of a second by the clock on the wall, which a busy machine can miss
      for (let i = 0; i < 4 && (await kv(p)).led.grow.way !== 'loud'; i++) {
        await p.touchscreen.tap(at[0], at[1]);
        await adv(p, 260);
      }
      ok('tap a way out to walk over and take it', (await kv(p)).led.grow.way === 'loud', (await kv(p)).led.grow.way);
    }
  }
// ---------------------------------------------------------------- somebody who has played for weeks, before any of this
if (part('end')) {
  const p = await open(b, {
    save: {
      ...save(null),
      ends: { eater: 1, between: 1 },
      led: led({
        rush: 600,
        best: 800,
        deeds: { hunt: 30, won: 9, died: 44, streak: 11, eat: 300, kill: 700, parry: 400, floor: 5, end_eater: 2 },
      }),
    },
  });
  await p.evaluate(() => (__ets.home({ from: 'new' }), adv(60)));
  const s = await kv(p);
  ok('an old save walks straight on to the shore', (await st(p)).mode === 'shore' && !(await st(p)).panel);
  ok(
    'with what it has already done, done',
    ['ten', 'falls', 'win', 'eater', 'rush'].every((k) => s.led.grow.met[k] != null) && s.led.grow.want.length === 3,
    Object.keys(s.led.grow.met).join(),
  );
  ok('and somewhere new to go from', (await p.evaluate(() => __ets.shore.things.filter((t) => /^way_/.test(t.id)).length)) >= 4);
}
await done(b);
