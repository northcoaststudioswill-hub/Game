// The shore. First the words, in node; then the place, in a real page with real keys, a stick and taps.
import { createRequire } from 'module';
import { part } from './lib.mjs';
import * as T from '../src/shoretalk.js';
import { MASTERS } from '../src/data.js';
import { Sim } from '../src/sim.js';
let bad = 0;
const ok = (n, v, x = '') => {
  if (!v) bad++;
  console.log(v ? 'pass' : 'FAIL', n, x);
};
// ---------------------------------------------------------------- words
if (part('words')) {
  const L = [],
    eat = (l, w) => {
      if (typeof l === 'string') L.push([w, l]);
      else if (l.ask) l.ask.forEach(([t, a]) => (L.push([w, t]), a.forEach((q) => eat(q, w))));
      else if (l.gift && !T.GIFTS[l.gift]) L.push([w, '—unknown gift']);
    };
  for (const [k, t] of Object.entries(T.TALK)) {
    t.steps.forEach((s) => (Array.isArray(s) ? s : s.say).forEach((l) => eat(l, k)));
    [...t.small, ...t.cut].forEach((l) => eat(l, k));
    for (const [r, v] of Object.entries(t.on))
      (Array.isArray(v) ? [v] : Object.values(v)).forEach((a) => a.forEach((l) => eat(l, k + '.' + r)));
  }
  T.MOMENTS.forEach((m) => m.lines.forEach(([, l]) => L.push([m.id, l])));
  ok(
    `${L.length} lines, none with a dash`,
    !L.some(([, l]) => /[—–]/.test(l)),
    JSON.stringify(L.filter(([, l]) => /[—–]/.test(l))),
  );
  const long = L.filter(([, l]) => l.length > 165);
  ok('no line too long for a phone', !long.length, JSON.stringify(long));
  ok(
    'eight or more conversations each',
    Object.values(T.TALK).every((t) => t.steps.length >= 8),
  );
  const ids = new Set(T.MOMENTS.map((m) => m.id));
  ok(`${ids.size} moments, all linked`, ids.size === T.MOMENTS.length && T.MOMENTS.every((m) => !m.need || ids.has(m.need)));

  // live there for a hundred days and talk to everyone each morning
  const S = T.blank(),
    K = Object.keys(MASTERS),
    led = { blade: 'drowned', blades: ['drowned'], m: Object.fromEntries(K.map((k) => [k, { ate: 0, spared: 1 }])) };
  let gifts = 0;
  for (let d = 0; d < 100; d++) {
    T.began(S);
    if (d === 60) (T.note(S, led, 'reed', true), led.m.reed.ate++);
    if (d === 62) (T.note(S, led, 'reed', false), led.m.reed.spared++);
    T.arrive(S, { deaths: d % 5, end: 'between' });
    const c = T.context(S, led, { ends: { between: 1 } }),
      m = T.moment(c);
    if (m && !m.done) T.saw(S, m.m.id);
    if (d === 60) ok('eaten is gone', !c.is('reed') && T.isGone(S, led, 'reed'));
    if (d === 62) ok('spared again is back', c.is('reed'));
    for (const k of c.home)
      for (let i = 0; i < 3; i++) {
        const r = T.talk(c, k);
        if (d === 62 && k === 'reed' && !i) ok('and remembers', r.id === 'back');
        r.lines.forEach((l) => l.gift && T.give(c, k, l.gift));
      }
    if (S.gift && d % 2) {
      gifts++;
      const p = new Sim({}).p,
        a = JSON.stringify(p);
      T.applyGift(p, S.gift);
      if (JSON.stringify(p) === a || p.hp > 112 || p.meter > p.meterMax) ok('gift is small and real', false, S.gift);
      S.gift = null;
    }
  }
  const mine = T.MOMENTS.filter((m) => m.who.every((k) => MASTERS[k]));
  ok(
    'every conversation gets said',
    K.filter((k) => T.TALK[k]).every((k) => S.said[k].s.length === T.TALK[k].steps.length),
  );
  ok(
    'every moment happens',
    mine.every((m) => S.seen[m.id]),
    mine
      .filter((m) => !S.seen[m.id])
      .map((m) => m.id)
      .join(),
  );
  ok('gifts come now and then', gifts > 10 && gifts < 50, gifts);
  ok('somebody with no lines still has manners', T.talkOf('nobody').steps.length > 2);
}
// ---------------------------------------------------------------- the place
const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  U = process.env.GAME || new URL('../dist/index.html', import.meta.url).href,
  errs = [];
const open = async (save, o = {}) => {
  const c = await b.newContext({ viewport: { width: 640, height: 360 }, ...o }),
    p = await c.newPage();
  p.on('pageerror', (e) => errs.push(e.stack.slice(0, 400)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
  await p.addInitScript(
    (s) => {
      if (s && !localStorage.getItem('eat-the-swordmasters.v1')) localStorage.setItem('eat-the-swordmasters.v1', s);
    },
    save && JSON.stringify(save),
  );
  await p.goto(U);
  await p.waitForTimeout(700);
  // real events, but the clock is ours: t(n) runs n sixtieths of a second
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const G = window.__ets,
      r = G.R.render;
    G.front.known = 1; // and so has the title (front.mjs)
    G.front.skip();
    G.story.mute = 1; // the story has a test of its own
    window.t = (n) => {
      G.R.render = () => {};
      for (let i = 0; i < n; i++) G.step(1 / 60);
      G.R.render = r;
    };
  });
  await p.waitForTimeout(80);
  p.t = (n) => p.evaluate((n) => window.t(n), n);
  p.g = (f, a) => p.evaluate(f, a);
  p.key = async (k) => {
    await p.keyboard.press(k);
    await p.t(2);
  };
  // hold direction keys until close enough
  p.walk = async (x, z, near = 0.6) => {
    let on = [],
      was = 1e9,
      stuck = 0;
    for (let i = 0; i < 160; i++) {
      const [dx, dz, pan] = await p.g(([x, z]) => [x - __ets.sim.p.x, z - __ets.sim.p.z, __ets.panel], [x, z]);
      // people wander about, and may be standing in the way: go round
      const d = Math.hypot(dx, dz);
      stuck = d > was - 0.05 ? stuck + 1 : Math.max(0, stuck - 1);
      was = d;
      const want =
        d < near || pan
          ? []
          : stuck > 5
            ? ((stuck -= 0.7), [Math.abs(dx) > Math.abs(dz) ? 'KeyS' : 'KeyA'])
            : [Math.abs(dx) > 0.25 && (dx > 0 ? 'KeyD' : 'KeyA'), Math.abs(dz) > 0.25 && (dz > 0 ? 'KeyS' : 'KeyW')].filter(
                Boolean,
              );
      for (const k of on) if (!want.includes(k)) await p.keyboard.up(k);
      for (const k of want) if (!on.includes(k)) await p.keyboard.down(k);
      on = want;
      if (!want.length) break;
      await p.t(4);
    }
    await p.t(3);
  };
  p.at = (id) => p.g((id) => (({ x, z }) => [x, z])(__ets.shore.things.find((q) => q.id === id)), id);
  p.near = () => p.g(() => __ets.shore.near && __ets.shore.near.id);
  p.st = () => p.g(() => ({ mode: __ets.mode, panel: __ets.at, run: !!__ets.run, on: __ets.shore.on }));
  p.kv = () => p.g(() => JSON.parse(localStorage.getItem('eat-the-swordmasters.v1') || '{}'));
  return p;
};
const v1 = {
  tutDone: 1,
  ends: { between: 1 },
  opt: { diff: 'swim', music: 0.6 },
  led: {
    blade: 'needle',
    blades: ['drowned', 'needle', 'penance'],
    best: 900,
    m: { reed: { ate: 1, spared: 2 }, abbot: { ate: 2, spared: 0 }, cook: { ate: 0, spared: 1 }, lamp: { ate: 1, spared: 1 } },
  },
};
if (part('new')) {
  const p = await open(null);
  await p.click('#b-new');
  await p.t(60);
  const s = await p.st();
  ok('a new player gets the opening, not the shore', s.panel === 'cards' && !s.on && s.run);
}
if (part('day')) {
  const p = await open(v1);
  ok('title says who is there', /3 live/.test(await p.textContent('#b-cont-d')), await p.textContent('#b-cont-d'));
  await p.click('#b-cont');
  // how long from the click to swinging a sword, holding W the whole way
  await p.keyboard.down('KeyW');
  let n = 0;
  while (n < 400 && (await p.g(() => __ets.mode)) !== 'fight') (await p.t(5), (n += 5));
  await p.keyboard.up('KeyW');
  ok('title to fighting in under 3 seconds', n / 60 < 3, (n / 60).toFixed(2) + 's');
  ok('a hunt began, with the blade carried', await p.g(() => __ets.run.floor === 0 && __ets.sim.p.blade === 'needle'));
  await p.key('Escape');
  await p.click('#b-quit');
  await p.t(20);
  await p.click('#mn-ask .yes');
  await p.t(80);
  let s = await p.st();
  ok('leave comes home', s.on && s.mode === 'shore' && !s.panel);
  const home = await p.g(() =>
    __ets.shore.actors
      .map((a) => a.k)
      .sort()
      .join(),
  );
  ok('old save: whoever was spared at least as often lives here', home === 'cook,lamp,reed', home);
  ok('and the eaten one has left something', await p.g(() => __ets.shore.trace.map((q) => q.k).join() === 'abbot'));

  // blades
  await p.walk(...(await p.at('blade_penance')).map((v, i) => v + (i ? 1.0 : 0)), 0.35);
  ok('walk to a sword', (await p.near()) === 'blade_penance', await p.near());
  await p.key('KeyE');
  ok('and carry it', (await p.kv()).led.blade === 'penance' && (await p.g(() => __ets.sim.p.blade)) === 'penance');
  await p.walk(...(await p.at('blade_pair')).map((v, i) => v + (i ? 1.0 : 0)), 0.35);
  await p.key('KeyE');
  ok('an empty place gives nothing', (await p.kv()).led.blade === 'penance');

  // difficulty, larder, menu
  await p.walk(...(await p.at('tide')), 1.5);
  await p.key('KeyE');
  ok('the float changes the tide', (await p.kv()).opt.diff === 'abyss');
  await p.t(30);
  await p.key('KeyE');
  await p.t(30);
  await p.key('KeyE');
  ok('and comes round again', (await p.kv()).opt.diff === 'swim');
  await p.walk(...(await p.at('larder')), 1.9);
  await p.t(20);
  await p.key('Enter');
  ok('the larder opens', (await p.st()).panel === 'larder' && /The larder/.test(await p.textContent('#mn-t')));
  await p.key('Escape');
  s = await p.st();
  ok('and closes back to the shore', !s.panel && s.on);
  await p.key('Escape');
  await p.t(2);
  await p.click('#sm-bl');
  await p.t(20); // it is cut in two first
  ok('sword menu still reachable', (await p.st()).panel === 'swords' && /sword/i.test(await p.textContent('#mn-t')));
  await p.click('#mn-b .mrow:nth-child(1)');
  await p.t(2);
  ok('and works', (await p.kv()).led.blade === 'drowned' && !(await p.st()).panel);

  // talking
  const cook = await p.at('cook');
  await p.walk(cook[0] + 1, cook[1] - 1.6, 1.2);
  await p.t(20);
  ok('walk up to Auntie Salt', (await p.near()) === 'cook', await p.near());
  await p.key('KeyE');
  ok('she talks', (await p.st()).panel === 'talk' && /thin/.test(await p.textContent('#talk-t')), await p.textContent('#talk-t'));
  await p.t(15);
  await p.key('KeyJ');
  ok(
    'one press writes out the rest of the line',
    /thin/.test(await p.textContent('#talk-t')) && (await p.g(() => !__ets.tale.busy)),
  );
  await p.key('KeyJ');
  ok('and goes on', /Sit/.test(await p.textContent('#talk-t')));
  await p.t(150);
  await p.key('Space');
  s = await p.st();
  ok('and stops', !s.panel && s.on);
  ok('and it is remembered', (await p.kv()).shore.said.cook.s.join() === '0');
  await p.t(30);
  await p.key('KeyE');
  await p.t(10);
  {
    // by now she either has nothing much to say, or wants something
    const t = await p.textContent('#talk-t');
    ok('small talk after that, or a want', (await p.st()).panel === 'talk' && t.length > 3 && !/\bthin\b|\bSit\b/.test(t), t);
  }
  await p.key('Escape');
  await p.t(30);
  await p.keyboard.press('KeyJ');
  await p.t(1);
  s = await p.st();
  await p.key('Escape');

  // come back tomorrow: the next conversation, with an answer in it
  await p.g(() => {
    const S = __ets.shore.S;
    S.stir = 1;
    __ets.home({ from: 'left' });
  });
  await p.t(90);
  await p.g(() => {
    __ets.shore.act = null;
    const A = __ets.shore.who('cook');
    __ets.sim.p.x = A.x + 1;
    __ets.sim.p.z = A.z - 2;
  });
  await p.t(5);
  await p.key('KeyE');
  await p.t(280);
  await p.key('KeyE');
  ok('a question', (await p.g(() => document.querySelectorAll('#talk-o button').length)) === 2);
  await p.key('ArrowDown');
  await p.keyboard.press('Enter');
  await p.t(3);
  ok('can be answered from the keyboard', (await p.textContent('#talk-t')) === 'Hm.', await p.textContent('#talk-t'));
  ok('and the answer is kept', (await p.kv()).shore.mem.ofthem > 0);
  await p.key('Escape');

  // the hunt you left is still there
  await p.walk(0, -3, 0.6);
  await p.walk(0, -9, 0.4);
  s = await p.st();
  ok('the stair asks about the hunt you left', s.panel === 'shask', JSON.stringify(s));
  await p.click('#sa-o button:nth-child(3)');
  await p.t(30);
  s = await p.st();
  ok('not yet', !s.panel && s.on && !!(await p.kv()).run);
  await p.walk(0, -9, 0.4);
  await p.click('#sa-o button:nth-child(1)');
  await p.t(60);
  s = await p.st();
  ok('carry on carries on', s.mode === 'fight' && !s.on);

  // a real choice moves a real person
  await p.g(() => __ets.goto(0, 3, [], ['reed', 'cook', 'thread', 'lamp', 'first']));
  await p.t(400);
  await p.g(() => {
    const e = __ets.sim.enemies[0];
    __ets.sim.p.hp = 100;
    e.hp = 1;
    e.phase = 2;
    __ets.sim.hurt(e, 50, 5, 0, 'heavy');
  });
  await p.t(200);
  if ((await p.st()).panel === 'choice') {
    await p.waitForTimeout(450); // a choice may ignore clicks for a moment, in case you were still fighting
    await p.click('#ch-eat');
    await p.t(130);
    ok('eating somebody who lived there is noted', /empty place/.test(await p.textContent('#card-p')));
    ok('and they are gone', (await p.kv()).shore.home.reed === 0);
  } else ok('reached the choice', false, JSON.stringify(await p.st()));
}
if (part('gift')) {
  // a gift goes up the stair with you, once
  const p = await open({ ...v1, shore: { ...T.blank(), day: 2, gift: 'lunch', home: { reed: 1, puppet: 1 } } });
  await p.click('#b-cont');
  await p.t(60);
  ok('gift is shown', await p.isVisible('#sh-gift'));
  await p.walk(0, -9, 0.4);
  await p.t(80);
  ok('gift is worn', (await p.g(() => __ets.sim.p.max)) === 112);
  ok('and spent', (await p.kv()).shore.gift === null);
}
if (part('phone')) {
  // no hands but a thumb
  const p = await open(
    { ...v1, shore: { ...T.blank(), home: { reed: 1, puppet: 1, abbot: 1 }, stir: 1 } },
    { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } },
  );
  await p.tap('#b-cont');
  await p.t(90);
  ok('one button, for whatever is near', (await p.isVisible('#t-atk')) && !(await p.isVisible('#t-gd')));
  const at = await p.g(() => {
    const A = __ets.shore.who('abbot');
    return __ets.shore.proj(A.x, 1, A.z);
  });
  await p.touchscreen.tap(at[0], at[1]);
  await p.t(240);
  ok('tap a person to walk over and talk', (await p.st()).panel === 'talk', await p.textContent('#talk-n'));
  for (let i = 0; i < 16 && (await p.st()).panel === 'talk'; i++) {
    await p.touchscreen.tap(195, 780);
    await p.t(15);
  }
  ok('tap to go on', !(await p.st()).panel);
  await p.setViewportSize({ width: 844, height: 390 });
  await p.waitForTimeout(250);
  await p.t(3);
  ok('turning the phone re-lays the island', await p.g(() => !__ets.shore.tall && __ets.shore.on));
  const up = await p.g(() => __ets.shore.proj(__ets.shore.L.stair[0], 0.6, __ets.shore.L.stair[1]));
  await p.touchscreen.tap(up[0], up[1]);
  await p.t(300);
  ok('tap the stair to go up', (await p.st()).mode === 'fight', JSON.stringify(await p.st()));
}
if (part('pad')) {
  const p = await open(v1);
  await p.g(() => {
    window.gp = {
      connected: true,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    navigator.getGamepads = () => [gp];
  });
  const btn = async (i) => {
    await p.g((i) => (gp.buttons[i].pressed = true), i);
    await p.t(2);
    await p.g((i) => (gp.buttons[i].pressed = false), i);
    await p.t(2);
  };
  await p.click('#b-cont');
  await p.t(50);
  await p.g(() => {
    const A = __ets.shore.who('reed');
    __ets.sim.p.x = A.x - 2;
    __ets.sim.p.z = A.z - 1;
    gp.axes[0] = 1;
  });
  await p.t(6);
  await p.g(() => (gp.axes[0] = 0));
  await p.t(2);
  await btn(0);
  ok('gamepad: talk', (await p.st()).panel === 'talk');
  await p.t(12);
  await btn(1);
  await p.t(25);
  await btn(9);
  ok('gamepad: menu', (await p.st()).panel === 'shoremenu');
  await btn(1);
  ok('gamepad: back', !(await p.st()).panel);
}
console.log('ERRS', JSON.stringify(errs));
console.log(bad || errs.length ? `${bad} FAILED` : 'all good');
await b.close();
process.exit(bad || errs.length ? 1 : 0);
