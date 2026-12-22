import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const f = async (u, js) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('file://' + u);
  await p.waitForTimeout(3000);
  await p.evaluate(js);
  await p.waitForTimeout(3000);
  const r = await p.evaluate(
    () =>
      new Promise((r) => {
        let n = 0;
        const t = performance.now(),
          g = () => {
            n++;
            performance.now() - t > 6000 ? r((performance.now() - t) / n) : requestAnimationFrame(g);
          };
        requestAnimationFrame(g);
      }),
  );
  await p.close();
  return r.toFixed(0);
};
console.log(
  'software-rendered ms per frame  old:',
  await f(
    '/home/user/plasma-blade/plasma-blade/index.html',
    `window.__pbNoOpening=true;document.querySelector('#btn-city').click()`,
  ),
  ' new:',
  await f('/home/user/eat-the-swordmasters/dist/index.html', `__ets.goto(0,1)`),
);
await b.close();
