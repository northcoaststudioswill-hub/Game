// Real input events in real time, then pause, save and continue.
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  U = 'file:///home/user/eat-the-swordmasters/dist/index.html',
  errs = [],
  ok = (n, v) => console.log(v ? 'pass' : 'FAIL', n);
const open = async (o) => {
  const c = await b.newContext({ viewport: { width: 640, height: 360 }, ...o }),
    p = await c.newPage();
  p.on('pageerror', (e) => errs.push(e.stack.slice(0, 300)));
  await p.goto(U);
  await p.waitForTimeout(900);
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
{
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
  await p.waitForTimeout(700);
  await p.keyboard.press('KeyK');
  await p.waitForTimeout(700);
  await p.keyboard.press('Space');
  await p.waitForTimeout(700);
  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(700);
  let s = await S(p);
  ok('keyboard cut, parry, dash, art ' + JSON.stringify(s), s.swing && s.guard && s.dash && s.tech);
  await p.mouse.move(320, 40);
  await p.mouse.click(320, 40);
  await p.waitForTimeout(700);
  await p.mouse.click(320, 40, { button: 'right' });
  await p.waitForTimeout(700);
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
  ok('continue offered', await p.isVisible('#b-cont'));
  await p.click('#b-cont');
  await p.waitForTimeout(2500);
  ok('continue resumes', await p.evaluate(() => __ets.mode === 'fight' && !!__ets.run));
}
{
  const p = await open({ hasTouch: true, isMobile: true, viewport: { width: 740, height: 360 } });
  await p.evaluate(() => __ets.goto(0, 0));
  await p.waitForTimeout(300);
  await probe(p);
  await quiet(p);
  ok('touch controls visible', await p.isVisible('#t-atk'));
  for (const i of ['#t-atk', '#t-gd', '#t-da', '#t-te']) {
    await p.tap(i);
    await p.waitForTimeout(800);
  }
  const s = await S(p);
  ok('touch buttons ' + JSON.stringify(s), s.swing && s.guard && s.dash && s.tech);
  await p.tap('#t-pause');
  await p.waitForTimeout(400);
  ok('touch pause', await p.evaluate(() => __ets.panel === 'pause'));
}
{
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
{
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
console.log('ERRS', JSON.stringify(errs));
await b.close();
