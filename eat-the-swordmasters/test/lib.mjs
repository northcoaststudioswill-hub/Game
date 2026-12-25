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
// a long file is made of parts, and test/all.mjs runs them side by side: PART=front,sizes node test/ship.mjs. With no names it is all of them
const PARTS = process.env.PART ? process.env.PART.split(',') : null;
export const part = (n) => !PARTS || PARTS.includes(n);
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
// somebody has pressed something, and has had a hunt before
const begun = (p) => p.evaluate(() => ((window.__ets.front.known = 1), window.__ets.front.skip()));
// still: stop the page's own frames; then adv(n) steps n sixtieths of a second and draws only the last
// front: leave the title as somebody finds it who has only just opened the page: it asks for a press first, and a new player is shown what is in their
//   hands before the first hunt (test/front.mjs is about that). Everything else begins after it
// story: let it turn its pages when you come home. Everything that is not about the story would rather it did not
export async function open(
  b,
  { still = true, save, init, keep = false, raw = false, story = false, front = false, every, ...o } = {},
) {
  if (openPage && !keep)
    await openPage
      .context()
      .close()
      .catch(() => {});
  const c = await b.newContext({ viewport: { width: 640, height: 360 }, ...o }),
    p = await c.newPage();
  p.setDefaultTimeout(30000 * +(process.env.SLOW || 1)); // a machine that is busy with something else
  if (!keep) openPage = p;
  p.on('pageerror', (e) => errs.push((e.stack || String(e)).slice(0, 400)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
  if (init) await p.addInitScript(init);
  // every word there is in the larder, by way of the same button as anybody would press. It leaves it shut
  await p.addInitScript(() => {
    window.larderText = () => {
      const G = window.__ets,
        out = [];
      G.larder();
      const box = document.getElementById('menu'),
        parts = [...box.querySelectorAll('#mn-b .word')].map((b) => b.dataset.k);
      out.push(box.textContent);
      for (const k of parts) {
        G.menu.open('larder', null, k);
        out.push(document.getElementById('mn-b').textContent);
        for (const g of [...document.querySelectorAll('#mn-b .lardpick [data-k^=g_]')].map((b) => b.dataset.k)) {
          document.querySelector(`#mn-b [data-k="${g}"]`).click();
          out.push(document.getElementById('mn-b').textContent);
        }
        G.menu.back();
      }
      G.menu.back();
      return out.join('\n');
    };
  });
  // the save is put there from an empty page next door, so the game is only started once. (A script that runs before the page can find its
  // storage empty and leave it so.)
  if (save != null) {
    await p.goto(/^http/.test(URL_) ? new URL('/nothing', URL_).href : new URL('./blank.html', import.meta.url).href);
    await p.evaluate(
      (s) => localStorage.setItem('eat-the-swordmasters.v1', s),
      typeof save === 'string' ? save : JSON.stringify(save),
    );
  }
  await p.goto(URL_);
  if (raw) return p; // it is not going to start
  await p.waitForFunction(() => window.__ets);
  if (!front) await begun(p);
  if (!story) await p.evaluate(() => (window.__ets.story.mute = 1));
  if (still) await freeze(p, every, front);
  return p;
}
// every: in a fight, one frame in so many moves the bodies about as well as the rules. 1 where the bodies are what is being tested
// adv(n, f, draw): draw true always makes a picture of the last frame, false never does, and left out it is once in a while
export async function freeze(p, every = 5, front = false) {
  if (!front) await begun(p);
  await p.evaluate((every) => {
    window.requestAnimationFrame = () => 0;
    window.__etsDry = every;
    let drew = 0;
    window.adv = (n, f, draw) => {
      const G = __ets,
        r = G.R.render;
      if (draw === undefined) draw = n < 3 || performance.now() - drew > 300;
      if (draw) drew = performance.now();
      G.R.render = () => {};
      try {
        for (let i = 0; i < n; i++) {
          const last = i === n - 1 && draw;
          if (last) G.R.render = r;
          f && f(i);
          window.__etsDry = last ? 1 : every; // and the one that is looked at is always drawn
          G.step(1 / 60);
        }
      } finally {
        G.R.render = r;
      }
    };
    // out of whatever this is, from the page you stop it on: Leave, and yes. Then home, or to the page that says how it went
    window.leaveIt = () => {
      document.querySelector('#b-quit').click();
      document.querySelector('#mn-ask .yes').click();
    };
    // past the page that says how a hunt went, if there is one. Looks for it for so many frames
    window.pastResults = (n = 200) => {
      for (let i = 0; i < n && !document.querySelector('#menu.on #b-on'); i += 5) adv(5, null, false);
      const b = document.querySelector('#menu.on #b-on');
      if (b) b.click();
      return !!b;
    };
    window.key = (c, up) =>
      document.body.dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { code: c, bubbles: true, cancelable: true }));
  }, every);
  await p.waitForTimeout(30);
}

// asks from out here until it is so. Anything that waits inside the page stops waiting when the game starts again from nothing
export async function until(p, f, ms = 15000, arg) {
  for (const t = Date.now(); Date.now() - t < ms;) {
    if (await p.evaluate(f, arg).catch(() => 0)) return true;
    await new Promise((r) => setTimeout(r, 120));
  }
  return false;
}
