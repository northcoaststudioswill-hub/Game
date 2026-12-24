// Real input events in real time, then pause, save and continue. Then how many presses survive, and how soon, at every screen rate.
import { launch, open as page, ok, done, part } from './lib.mjs';
const b = await launch(),
  open = async (o) => {
    const p = await page(b, { still: false, viewport: { width: 480, height: 270 }, ...o });
    await p.waitForTimeout(300);
    return p;
  };
const probe = (p) =>
    p.evaluate(() => {
      const o = __ets.sim.emit;
      window.seen = {};
      __ets.sim.emit = function (k, d) {
        seen[k] = (seen[k] || 0) + 1;
        o.call(this, k, d);
      };
    }),
  S = (p) => p.evaluate(() => seen),
  quiet = (p) =>
    p.evaluate(() =>
      __ets.sim.enemies.forEach((e) => {
        e.cool = 99;
        e.d = { ...e.d, strings: [] };
      }),
    );
if (part('keys')) {
  const p = await open({});
  await p.keyboard.press('ArrowDown');
  await p.waitForTimeout(200);
  ok('menu focus by arrows', await p.evaluate(() => document.activeElement.tagName === 'BUTTON'));
  await p.evaluate(() => __ets.goto(0, 0));
  await p.waitForTimeout(300);
  await probe(p);
  await quiet(p);
  const x0 = await p.evaluate(() => __ets.sim.p.x);
  await p.keyboard.down('KeyD');
  await p.waitForTimeout(900);
  await p.keyboard.up('KeyD');
  ok('WASD moves', await p.evaluate((x) => __ets.sim.p.x > x + 0.5, x0));
  await p.keyboard.press('KeyJ');
  await p.waitForTimeout(450);
  await p.keyboard.press('KeyK');
  await p.waitForTimeout(450);
  await p.keyboard.press('Space');
  await p.waitForTimeout(450);
  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(450);
  let s = await S(p);
  ok('keyboard cut, parry, dash, art ' + JSON.stringify(s), s.swing && s.guard && s.dash && s.tech);
  await p.mouse.move(320, 40);
  await p.mouse.click(320, 40);
  await p.waitForTimeout(450);
  await p.mouse.click(320, 40, { button: 'right' });
  await p.waitForTimeout(450);
  const s2 = await S(p);
  ok('mouse cut and parry', s2.swing > s.swing && s2.guard > s.guard);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  ok('pause opens', await p.evaluate(() => __ets.panel === 'pause'));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  ok('pause closes', await p.evaluate(() => !__ets.panel));
  await p.reload();
  await p.waitForTimeout(900);
  await p.mouse.click(300, 20); // it asks for a press first, and that is all that press does
  ok('continue offered', await p.isVisible('#b-cont'));
  await p.click('#b-cont');
  await p.waitForTimeout(2500);
  ok('continue resumes', await p.evaluate(() => __ets.mode === 'fight' && !!__ets.run));
}
if (part('touch')) {
  const p = await open({ hasTouch: true, isMobile: true, viewport: { width: 640, height: 320 } });
  await p.evaluate(() => __ets.goto(0, 0));
  await p.waitForTimeout(300);
  await probe(p);
  await quiet(p);
  ok('touch controls visible', await p.isVisible('#t-atk'));
  for (const i of ['#t-atk', '#t-gd', '#t-da', '#t-te']) {
    await p.tap(i);
    await p.waitForTimeout(500);
  }
  const s = await S(p);
  ok('touch buttons ' + JSON.stringify(s), s.swing && s.guard && s.dash && s.tech);
  await p.tap('#t-pause');
  await p.waitForTimeout(400);
  ok('touch pause', await p.evaluate(() => __ets.panel === 'pause'));
}
if (part('pad')) {
  const p = await open({});
  await p.evaluate(() => {
    window.gp = {
      connected: true,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    navigator.getGamepads = () => [gp];
    __ets.goto(0, 0);
  });
  await p.waitForTimeout(300);
  await probe(p);
  await quiet(p);
  for (const i of [2, 5, 0, 3]) {
    await p.evaluate((i) => {
      gp.buttons[i].pressed = true;
    }, i);
    await p.waitForTimeout(350);
    await p.evaluate((i) => {
      gp.buttons[i].pressed = false;
    }, i);
    await p.waitForTimeout(450);
  }
  const s = await S(p);
  ok('gamepad buttons ' + JSON.stringify(s), s.swing && s.guard && s.dash && s.tech);
}
if (part('cost')) {
  const p = await open({});
  const r = await p.evaluate(async () => {
    __ets.goto(3, 1);
    await new Promise((r) => setTimeout(r, 300));
    const G = __ets,
      r = G.R.render;
    G.R.render = () => {};
    const t = performance.now();
    for (let i = 0; i < 600; i++) {
      G.sim.p.hp = 100;
      G.step(1 / 60);
    }
    G.R.render = r;
    return (performance.now() - t) / 600;
  });
  console.log('script cost per frame, busiest room: ' + r.toFixed(2) + ' ms');
  ok('script cost under 4 ms', r < 4);
}

if (part('rates')) {
  const p = await page(b, {});
  const r = await p.evaluate(() => {
    const G = __ets,
      o = {},
      draw = G.R.render;
    G.R.render = () => {};
    for (const hz of [30, 60, 90, 120, 144, 240]) {
      G.goto(0, 0);
      G.sim.enemies.forEach((e) => (e.cool = 1e9));
      let n = 0,
        wait = 0,
        t = 0,
        at = 0;
      const em = G.sim.emit;
      G.sim.emit = function (k, d) {
        if (k === 'guard') {
          n++;
          wait = Math.max(wait, t - at);
        }
        em.call(this, k, d);
      };
      for (let i = 0; i < 40; i++) {
        // the press lands at a random moment between two frames
        at = t + Math.random() / hz;
        key('KeyK');
        t += 1 / hz;
        G.step(1 / hz);
        key('KeyK', 1);
        for (let j = 0; j < hz * 0.55 + (i % 5); j++) {
          t += 1 / hz;
          G.step(1 / hz);
        }
      }
      o[hz] = [n, Math.round(wait * 1000)];
    }
    G.R.render = draw;
    return o;
  });
  ok(
    '40 of 40 parries kept at every screen rate',
    Object.values(r).every((x) => x[0] === 40),
    Object.entries(r)
      .map(([h, x]) => `${h} Hz ${x[0]}`)
      .join(', '),
  );
  ok(
    'press to rule within a frame and a step',
    Object.entries(r).every(([h, x]) => x[1] <= 1000 / h + 18),
    Object.entries(r)
      .map(([h, x]) => `${h} Hz ${x[1]} ms`)
      .join(', '),
  );
}
await done(b);
