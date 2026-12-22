// What the page tests share: a browser, a page with the built game, exact frames, and one line per check.
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
export const URL_ = process.env.GAME || new URL('../dist/index.html', import.meta.url).href;
export const launch = () =>
  chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
let bad = 0,
  openPage = null;
// a page left open keeps drawing in software and starves the rest, so opening one closes the last unless told to keep it
export const ok = (n, v, more = '') => {
  if (!v) bad++;
  console.log(v ? 'pass' : 'FAIL', n, more === '' ? '' : typeof more === 'string' ? more : JSON.stringify(more));
  return v;
};
export const errs = [];
export const done = async (b) => {
  ok('no page errors', !errs.length, errs.length ? [...new Set(errs)].slice(0, 4) : '');
  await b?.close();
  process.exit(bad ? 1 : 0);
};
// still: stop the page's own frames; then adv(n) steps n sixtieths of a second and draws only the last
// story: let it turn its pages when you come home. Everything that is not about the story would rather it did not
export async function open(b, { still = true, save, init, keep = false, story = false, ...o } = {}) {
  if (openPage && !keep)
    await openPage
      .context()
      .close()
      .catch(() => {});
  const c = await b.newContext({ viewport: { width: 640, height: 360 }, ...o }),
    p = await c.newPage();
  if (!keep) openPage = p;
  p.on('pageerror', (e) => errs.push((e.stack || String(e)).slice(0, 400)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
  if (init) await p.addInitScript(init);
  await p.goto(URL_);
  // set from the page and then reloaded: a script that runs before the page can find its storage empty and leave it so
  if (save != null) {
    await p.evaluate(
      (s) => localStorage.setItem('eat-the-swordmasters.v1', s),
      typeof save === 'string' ? save : JSON.stringify(save),
    );
    await p.reload();
  }
  await p.waitForFunction(() => window.__ets);
  if (!story) await p.evaluate(() => (window.__ets.story.mute = 1));
  if (still) await freeze(p);
  return p;
}
export async function freeze(p) {
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    window.adv = (n, f, draw = true) => {
      const G = __ets,
        r = G.R.render;
      G.R.render = () => {};
      try {
        for (let i = 0; i < n; i++) {
          if (i === n - 1 && draw) G.R.render = r;
          f && f(i);
          G.step(1 / 60);
        }
      } finally {
        G.R.render = r;
      }
    };
    window.key = (c, up) =>
      document.body.dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { code: c, bubbles: true, cancelable: true }));
  });
  await p.waitForTimeout(80);
}
