// Pictures of the game, taken by the game. Needs a browser through playwright, and ffmpeg for the trailer. Nothing is sent anywhere.
//   node tools/store.mjs icons      art/: icon in every size and the link preview. These are committed, because build.mjs needs them
//   node tools/store.mjs cover      release/store/cover.png, and a tall and a square one
//   node tools/store.mjs shots      release/store/screenshots at 1920x1080 and release/store/phone
//   node tools/store.mjs trailer    release/store/trailer.mp4: about a minute, played by a bot, with the sound it really made
//   node tools/store.mjs page       release/store/page.md: the words
//   GAME=file:///... to use another build
import { build } from 'esbuild';
import { chromium } from '../test/browser.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { sounds } from './pack.mjs';
process.chdir(new URL('..', import.meta.url).pathname);
const what = process.argv[2] || 'shots',
  URL_ = process.env.GAME || new URL('../dist/index.html', import.meta.url).href,
  OUT = 'release/store';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
// a life with something in it: who has been met, what is owned
const LIFE = (o = {}) => ({
  tutDone: 1,
  ends: { between: 1, eater: 1 },
  opt: { still: 0 },
  shore: { v: 1, day: 9, hunts: 16, home: { reed: 1, toad: 1, cook: 1, lamp: 1, moth: 1, puppet: 1 }, seen: {}, said: {}, mem: {}, stir: 0 },
  led: {
    blade: 'drowned',
    blades: ['drowned', 'needle', 'penance', 'pair', 'wick'],
    deeds: { hunt: 16, won: 3, kill: 700, eat: 420, parry: 500, floor: 5 },
    m: { reed: { ate: 1, spared: 3 }, toad: { ate: 0, spared: 2 }, cook: { ate: 1, spared: 2 }, lamp: { ate: 0, spared: 2 }, moth: { ate: 0, spared: 1 }, puppet: { ate: 1, spared: 2 }, thread: { ate: 1, spared: 0 }, abbot: { ate: 1, spared: 0 } },
    pellrun: { v: 1, n: 3, taught: 1, told: { weather: 1, wet: 1, excuse: 1, post: 1, three: 1, way0: 1, way1: 1 }, buttons: 12, caught: { reed: 3, rush: 9 }, met: { reed: { n: 2, kept: 1, back: 1 } }, wets: 3 },
    pace: { v: 1, rooms: 200, homes: 16, open: {}, all: 9, last: -1 },
    ship: { v: 1, t: 30000, at: 1, marks: {}, show: [], seen: '1.4' },
    grow: { v: 1, n: 16, want: [], met: {}, open: { 'wear:hat': 1 }, finds: ['ladle'], worn: [] },
    ...o.led,
  },
  ...o.top,
}); // prettier-ignore
const open = async (vp, { save = LIFE(), dsf = 1, touch = false, init } = {}) => {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch }),
    p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERROR', (e.stack || e).slice(0, 400)));
  if (init) await p.addInitScript(init);
  await p.goto(new URL('./blank.html', new URL('../test/', import.meta.url)).href);
  await p.evaluate((s) => localStorage.setItem('eat-the-swordmasters.v1', s), JSON.stringify(save));
  await p.goto(URL_);
  await p.waitForFunction(() => window.__ets);
  await p.addScriptTag({ content: BOT });
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const G = __ets,
      R = G.R,
      draw = R.render;
    R.render = function (s, c) {
      window.S = s;
      window.C = c;
      return window.quietly ? undefined : draw.call(R, s, c);
    };
    // n sixtieths, and only the last is drawn. f(i) after each: true stops there
    window.go = (n, f) => {
      window.quietly = 1;
      let i = 0;
      for (; i < n; i++) {
        G.step(1 / 60);
        if (f && f(i)) break;
      }
      window.quietly = 0;
      G.step(1 / 600);
      return i;
    };
    window.hide = (...L) =>
      document.head.append(Object.assign(document.createElement('style'), { textContent: L.join(',') + '{visibility:hidden!important}' }));
    window.$ = (s) => document.querySelector(s);
    // somebody who lives a long way off comes into the next room, as far as their first words
    window.passer = (k, f, r, eat) => {
      G.goto(f, r, eat);
      G.run.wide = undefined;
      G.run.hunt.done = 1;
      G.run.paceq = { L: [{ k, f, done: 0 }], seat: null };
      G.redo();
      go(2400, () => ((G.sim.p.hp = G.sim.p.max), G.panel === 'minfo'));
    };
  });
  return p;
}; // prettier-ignore
const BOT = (
  await build({
    stdin: {
      contents: `import { bot, SKILL } from './bot.mjs'; let cur, b, s = 7; const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
        window.bots = (k) => (window.__etsBot = k ? (z) => { if (z !== cur || !b) { cur = z; b = bot(z, SKILL[k], R); } const r = b(); return { atk: false, dash: false, tech: false, guardP: false, guard: false, ...r }; } : null); window.reseed = (n) => (s = n);`,
      resolveDir: new URL('../test/', import.meta.url).pathname,
    },
    bundle: true,
    write: false,
    format: 'iife',
    define: { 'process.argv': '["","x"]' },
  })
).outputFiles[0].text;
const ff = (args, input) =>
  new Promise((res, rej) => {
    const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
    let e = '';
    f.stderr.on('data', (d) => (e += d));
    f.on('close', (c) => (c ? rej(new Error(e)) : res()));
    if (input) f.stdin.end(input);
  });

// the same moment, from somewhere else
const stand = (p, fov, at, to) =>
  p.evaluate(
    ([fov, at, to]) => {
      C.fov = fov;
      C.position.set(...at);
      C.lookAt(...to);
      C.updateProjectionMatrix();
      C.updateMatrixWorld();
      __ets.R.render(S, C);
    },
    [fov, at, to],
  );
// ------------------------------------------------------------ icons
if (what === 'icons') {
  fs.mkdirSync('art', { recursive: true });
  const square = async (name, n, fov, at, y) => {
    const p = await open({ width: n, height: n }, { save: { tutDone: 1 } });
    await p.evaluate(() => (go(40), hide('body > :not(#c)')));
    await stand(p, fov, at, [0, y, 0]);
    await p.screenshot({ path: name });
    await p.context().close();
  };
  const tmp = path.join(OUT, 'icon-1024.png');
  await square(tmp, 1024, 25, [0.3, 1.6, 7], 1.42);
  const near = path.join(OUT, 'icon-near-1024.png');
  await square(near, 1024, 17.5, [0.3, 1.7, 7], 1.62);
  const wide = path.join(OUT, 'icon-maskable-1024.png');
  await square(wide, 1024, 36, [0.2, 1.7, 7], 1.32);
  for (const [f, n, s] of [['icon-512.png', 512, tmp], ['icon-192.png', 192, near], ['icon-64.png', 64, near], ['apple-touch-icon.png', 180, near], ['icon-maskable-512.png', 512, wide]])
    await ff(['-i', s, '-vf', `scale=${n}:${n}:flags=lanczos,split[a][b];[a]palettegen=max_colors=${n > 100 ? 200 : 64}:reserve_transparent=0[p];[b][p]paletteuse=dither=none`, 'art/' + f]); // prettier-ignore
  const p = await open({ width: 1200, height: 630 });
  await title(p, 'left');
  await p.screenshot({ path: OUT + '/preview.png' });
  await ff(['-i', OUT + '/preview.png', '-vf', 'split[a][b];[a]palettegen=max_colors=220:reserve_transparent=0[p];[b][p]paletteuse=dither=none', 'art/preview.png']); // prettier-ignore
  for (const f of fs.readdirSync('art')) console.log(f, (fs.statSync('art/' + f).size / 1024).toFixed(0) + ' KB');
}
// the title, with nothing on it but the name
async function title(p) {
  await p.evaluate(() => {
    go(60);
    hide('#title .row', '#diff', '#diff-d', '#t-foot', '#t-note', '#t-press', '#mk');
    go(20);
  });
}
if (what === 'cover') {
  for (const [f, w, h] of [
    ['cover', 1920, 1080],
    ['cover-tall', 1200, 1600],
    ['cover-square', 1200, 1200],
  ]) {
    const p = await open({ width: w, height: h });
    await title(p);
    // the name as large as it will go, and you clear of it
    await p.addStyleTag({ content: `#title.panel{padding:0!important}#title .in{justify-content:flex-start!important;max-width:none!important}#title h1{font-size:${w > h ? 164 : w * 0.158}px!important;margin:${w > h ? 70 : w * 0.05}px 0 0 ${w > h ? 84 : w * 0.05}px!important}` }); // prettier-ignore
    if (w > h) await stand(p, 34, [-2.4, 1.45, 6.9], [-2.12, 1.62, 0]);
    else if (w === h) await stand(p, 40, [-0.5, 1.5, 8.2], [-0.62, 2.35, 0]);
    else await stand(p, 44, [0, 1.55, 9.2], [0, 2.75, 0]);
    await p.screenshot({ path: `${OUT}/${f}.png` });
    await p.context().close();
    console.log(f);
  }
}
// ------------------------------------------------------------ screenshots. Every one is the game being played, with everything on the screen that is on the screen
const SCENES = {
  '01-title': () => go(70),
  '02-parry': () => {
    // chance decides who comes, so it may take more than one go
    for (let t = 0, n = 0; t < 8 && !n; t++) {
      reseed(21 + t);
      __ets.goto(0, 2);
      go(30);
      const s = __ets.sim,
        say = s.emit;
      s.waves = [];
      ['skit', 'spear', 'skit', 'clam'].forEach((k, i) => s.spawn(k, -4 + i * 2.8, -2 + (i % 2) * 2.5));
      s.enemies.forEach((e) => (e.hp = e.max = 400));
      s.emit = function (k, d) {
        if (k === 'parry' && s.gt > 1.5 && s.enemies.filter((e) => s.alive(e)).length > 2) n = 1;
        return say.call(this, k, d);
      };
      bots('good');
      go(1200, () => ((s.p.hp = Math.max(82, s.p.hp)), n || __ets.mode !== 'fight'));
    }
    bots(0);
    go(4);
  },
  '03-mother-reed': () => {
    __ets.goto(0, 3, [], ['reed', 'cook', 'thread', 'moth', 'first']);
    go(260);
    __ets.tale.finish();
    go(30);
  },
  '04-the-choice': () => {
    __ets.goto(1, 3, ['reed'], ['reed', 'cook', 'thread', 'moth', 'first']);
    go(200);
    __ets.endIntro();
    bots('good');
    go(200);
    const e = __ets.sim.enemies.find((q) => q.master);
    e.hp = 6;
    go(4000, () => {
      __ets.sim.p.hp = 90;
      return __ets.panel === 'choice';
    });
    bots(0);
    go(60);
    __ets.tale.finish();
    go(20);
  },
  '05-growing': () => {
    __ets.goto(1, 1, ['reed']);
    go(60);
    __ets.forge.grow(['long', 'barbs', 'eye']);
    __ets.sim.clearField();
    __ets.forge.reward();
    go(60);
  },
  '06-the-weir': () => fight(2, 3, ['reed', 'abbot'], ['toad', 'abbot', 'thread', 'moth', 'first'], ['long', 'twodash', 'wake', 'eye']),
  '07-the-lantern-deep': () => fight(3, 2, ['reed', 'cook', 'puppet'], ['reed', 'cook', 'puppet', 'lamp', 'first'], ['knives', 'barbs', 'hearts', 'reverb']),
  '08-the-moth': () => fight(3, 3, ['reed', 'cook', 'thread'], ['reed', 'cook', 'thread', 'moth', 'first'], ['eye', 'long', 'streak']),
  '09-home': () => {
    __ets.home({ from: 'new' });
    go(240);
    if (__ets.panel === 'came') __ets.grow.skip();
    go(120);
  },
  '10-the-coast': () => {
    __ets.setLed({ road: { n: 1, asked: 1 } });
    __ets.home({ from: 'new' });
    go(60);
    __ets.coast.pick0 = {};
    __ets.shore.up('road', 1);
    go(90);
    for (let i = 0; i < 20 && __ets.at !== 'road'; i++) ($('#card-b').click(), go(12));
    go(90);
  },
  '11-the-abbey': () => fight(1, 3, ['reed'], ['reed', 'abbot', 'thread', 'moth', 'first'], ['barbs', 'husk', 'eye']),
  '13-the-long-oar': () => (__ets.setBlade('oar'), fight(1, 2, ['reed'], ['reed', 'abbot', 'thread', 'moth', 'first'], ['long', 'eye'], 'oar')),
  '14-further-up': () => fight(4, 0, ['reed', 'abbot'], ['reed', 'abbot', 'puppet', 'moth', 'first'], ['eye', 'long', 'reverb'], 'reply', 1),
  '12-the-top': () => fight(4, 0, ['reed', 'abbot', 'puppet', 'moth'], ['reed', 'abbot', 'puppet', 'moth', 'first'], ['eye', 'long', 'reverb', 'hearts', 'twodash']),
  '15-rain-in-the-reeds': () => ((__ets.live.force = { h: 'night', w: 'rain', a: 1 }), fight(0, 3, [], ['toad', 'cook', 'thread', 'moth', 'first'], ['long', 'eye'], 'needle')),
  '16-a-windy-dawn': () => ((__ets.live.force = { h: 'dusk', w: 'wind', a: 1 }), fight(2, 2, ['reed', 'cook'], ['reed', 'cook', 'puppet', 'moth', 'first'], ['barbs', 'wake'], 'pair')),
  '17-the-other-side': () => {
    __ets.pell.enter('x');
    go(100);
    for (let i = 0; i < 20 && __ets.panel === 'cards'; i++) ($('#card-b').click(), go(60));
    __ets.pell.set();
    go(200);
    __ets.sim.plPut('reed', 3);
    bots('good');
    go(900, () => ((__ets.sim.p.hp = 90), __ets.sim.gt > 6 && __ets.fx.sl.length > 0 && __ets.sim.enemies.length > 1));
    bots(0);
    if (!__ets.sim.p.pl.b) __ets.sim.plPut('reed', 3);
    go(6);
  },
  '18-only-passing': () => {
    passer('horse', 1, 1, ['reed']);
    go(70);
    __ets.tale.finish();
    go(20);
  },
  '19-the-larder': () => {
    __ets.home({ from: 'new' });
    go(60);
    __ets.menu.open('lardwho', { k: 'lamp' }, 'blows');
    go(90);
  },
  '20-how-high-is-the-water': () => {
    __ets.setLed({ tide: { v: 1, best: 5, done: 4, open: 1, below: 1, asked: 5, set: 2, heard: {} } });
    __ets.home({ from: 'new' });
    go(60);
    __ets.depths.mark(null, () => 0);
    go(90);
  },
}; // prettier-ignore
const FIGHT = (f, r, eat, seats, grow, blade, up, turn = 0) => {
  reseed(7 + turn * 13);
  __ets.goto(f, r, eat, seats);
  // nobody but whoever the picture is of
  Object.assign(__ets.run.hunt, { done: 1 });
  __ets.run.paceq = null;
  __ets.redo();
  if (up != null) {
    go(20);
    __ets.run.upper = { v: 1, f: up, seats: ['clay', 'grower', 'joiner'], fates: {}, met: ['top', 'tock', 'daub', 'pod', 'pip', 'snip', 'nod'], from: 'stair' }; // prettier-ignore
    __ets.run.room = 2;
    __ets.upper.arrived();
  }
  if (blade) ((__ets.sim.p.blade = blade), __ets.setBlade(blade));
  go(200);
  if (__ets.panel === 'minfo') __ets.endIntro();
  __ets.forge.grow(grow);
  grow.forEach((k) => (__ets.sim.p.mut[k] = 1));
  go(10);
  bots('good');
  const s = () => __ets.sim;
  // a while without being hit, so that there is none of you on the glass
  let h = 0,
    dry = 0;
  // and then the moment somebody's sword is about to come down and there is something to look at
  go(420, () => ((s().p.hp = Math.max(60, s().p.hp)), false));
  let found = 0;
  go(3000, () => {
    s().p.hp = Math.max(74, s().p.hp);
    dry = s().stats.hurt === h ? dry + 1 : 0;
    h = s().stats.hurt;
    if (dry < 420) return false;
    const e = s().enemies.find((q) => q.st === 'glint' && q.atk && q.atk.shape && (q.master || s().enemies.length > 2));
    return (found =
      e &&
      e.t > s().glint * 0.55 &&
      Math.hypot(e.x - s().p.x, e.z - s().p.z) < 6 &&
      __ets.fx.sl.length + __ets.fx.stars.length > 0);
  });
  bots(0);
  if (!found && turn < 5) return window.fight(f, r, eat, seats, grow, blade, up, turn + 1);
  // advice is for whoever is playing
  for (const e of document.querySelectorAll('#hud > *, #tip, #fed, #ban'))
    if (/ready for that|too soon|cannot be turned|as it lands/.test(e.textContent)) e.style.visibility = 'hidden';
};
if (what === 'shots' || what === 'phone') {
  const only = (process.argv[3] || '').split(',').filter(Boolean);
  const take = async (dir, vp, o) => {
    fs.mkdirSync(`${OUT}/${dir}`, { recursive: true });
    for (const [n, f] of Object.entries(SCENES)) {
      if (only.length && !only.some((k) => n.includes(k))) continue;
      const p = await open(vp, o);
      await p.evaluate(() => {
        go(2);
        __ets.ship.look();
        __ets.story.mute = 1;
        __ets.ship.queue = [];
        __ets.ship.up = 0;
        $('#mk').remove();
        $('#t-note').after(Object.assign(document.createElement('i'), { id: 'mk', hidden: true }));
      });
      await p.evaluate(`window.fight=${FIGHT};(${f})()`);
      await p.evaluate(() =>
        document.getAnimations().forEach((a) => Number.isFinite(a.effect.getComputedTiming().endTime) && a.finish()),
      ); // the panels have arrived
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${OUT}/${dir}/${n}.png` });
      await p.context().close();
      console.log(dir, n);
    }
  };
  if (what === 'shots') await take('screenshots', { width: 1920, height: 1080 }, {});
  await take('phone', { width: 390, height: 844 }, { dsf: 3, touch: true });
}
// ------------------------------------------------------------ the words. All of it has to be true: check it again whenever something is added
if (what === 'page') {
  fs.writeFileSync(
    `${OUT}/page.md`,
    `# Eat the Swordmasters

**In a line:** You are a slimy thing from the tide, with one cut and an appetite. Climb the stair, beat a swordmaster on every floor, and then decide.

**Short (under 300 letters):** A sword-fighting game about a hungry thing with tentacles and the teachers of the person it ate. Wait for the glint, turn the blow aside, and break their stance. Then eat them and take their art, or let them live and learn something else. They remember.

**Longer**

A swordmaster drowned in you. It was nobody's fault. Now you know one cut, and that they had teachers.

- Every attack glints, and lands a fixed moment later exactly where it said it would. Gold can be parried. Red cannot.
- Beat a master and choose: eat them and take their art, or spare them. The ones you spare move in on the shore. They talk about you.
- Grow things. Some of them go together and become something else.
- Every hunt is short, and can be left in the middle and picked up again.
- Eleven swords, and none of them is only a better one. A bell on a rope, an oar, one that answers when it is spoken to.
- A story in ten chapters, a coast, a ring with thirty odd challenges in it, and somebody small who wants to know how you do that.
- Eight endings. The first of them is about an hour away, and most of the game is after it.
- If you are good at it, they have heard, and do more. If you are not, it helps, and does not mention it.
- Drawn like a print and played like a duel. No blood.

**Plays with** keyboard and mouse, a pad (all of it, menus too, with rumble), or two thumbs. Keys and buttons can all be changed. Sounds can be drawn, marks can be sounded, the parry can be widened, and motion can be turned down.

**Needs** a browser with WebGL 2: Chrome, Edge, Firefox or Safari from the last few years. No installation, no account, no connection once it is open, no adverts, nothing to buy.

**What is in it:** cartoon sword fighting, eating people who are made of shell, stilts and string, flashing when blows land (it can be turned down), and some sadness.

**Saves** are kept by the browser on your own machine. They can be copied out as text and brought in somewhere else.

**Made with** three.js (MIT), Dela Gothic One and Familjen Grotesk (SIL Open Font License).${sounds().length ? ' Music and effects made with ElevenLabs.' : ''} Everything else is worked out by the game while it runs.

---
Files here: cover.png (1920x1080), cover-tall.png, cover-square.png, icon-512.png, screenshots/ (1920x1080), phone/ (1170x2532), trailer.mp4.
Not filled in, because only you know: the maker's name (src/shipwords.js, MAKER), a price, a contact, an age rating.
`,
  );
  fs.copyFileSync('art/icon-512.png', `${OUT}/icon-512.png`);
  console.log('page.md');
}
// ------------------------------------------------------------ the trailer. Every frame is the game, stepped by hand, and the sound is what the
// game's own engine made while that happened: it plays into an offline context which stops at every frame and waits for the picture
if (what === 'trailer') {
  const SEC = +(process.argv[3] || 79),
    FPS = 30,
    dir = `${OUT}/frames`,
    W = +(process.env.W || 1280);
  fs.mkdirSync(dir, { recursive: true });
  const p = await open(
    { width: W, height: Math.round((W * 9) / 16) },
    {
      init: `{
        // time belongs to us from here on
        const real = performance.now.bind(performance), set = window.setTimeout.bind(window);
        let Q = [], id = 1e6;
        window.V = { on: false, t: 0, step(ms) { V.t += ms; for (const q of Q.filter((q) => q.at <= V.t)) { Q = Q.filter((r) => r !== q); q.f(); } } };
        performance.now = () => (V.on ? V.t : real());
        window.setTimeout = (f, ms, ...a) => (V.on ? (Q.push({ id: ++id, at: V.t + (ms || 0), f: () => f(...a) }), id) : set(f, ms, ...a));
        const clr = window.clearTimeout.bind(window);
        window.clearTimeout = (i) => (Q = Q.filter((q) => q.id !== i), clr(i));
        window.realWait = (ms) => new Promise((r) => set(r, ms));
        const ac = new OfflineAudioContext(2, 44100 * ${SEC}, 44100);
        Object.defineProperty(ac, 'state', { get: () => 'running' });
        window.AudioContext = function () { return ac; };
        window.ac = ac;
      }`,
    },
  );
  await p.exposeFunction('shoot', async (n) => {
    // on a busy machine one of two thousand is bound to be slow
    for (let k = 0; ; k++)
      try {
        await p.screenshot({ path: `${dir}/${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93, timeout: 90000 });
        break;
      } catch (e) {
        if (k > 4) throw e;
      }
    if (n % 60 === 0) console.log(n / FPS + 's');
  });
  await p.addStyleTag({
    content: `#tip{visibility:hidden}#say-t{position:fixed;left:0;right:0;top:9%;z-index:60;text-align:center;pointer-events:none}#say-t b{display:inline-block;font:400 40px/1.1 Dela,Impact;background:var(--ink);color:var(--cream);padding:.18em .5em .34em}#skip,#t-note,#mk,#fed{display:none!important}`,
  });
  const wav = await p.evaluate(
    async ([SEC, FPS, FIGHTSRC]) => {
      const G = __ets,
        A = G.audio;
      void FIGHTSRC;
      G.story.mute = 1;
      document.body.append(Object.assign(document.createElement('div'), { id: 'say-t' }));
      // low: there is something to read at the top already
      const say = (s, low) => (($('#say-t').innerHTML = s ? `<b>${s}</b>` : ''), ($('#say-t').style.top = low ? '78%' : '')),
        hold = () => (G.sim.p.hp = Math.max(G.sim.p.max * 0.55, G.sim.p.hp)),
        room = (f, r, eat, seats, grow = [], foes) => {
          G.goto(f, r, eat, seats);
          // through the doors before anybody is looking
          for (let i = 0; i < 100; i++) G.step(1 / 60);
          if (G.panel === 'minfo') G.endIntro();
          G.forge.grow(grow);
          if (foes) G.sim.waves = foes;
        };
      let each = () => {};
      const fall = () => {
        const e = G.sim.enemies.find((q) => q.master);
        if (e) e.hp = 1;
      };
      // when, and what
      const plan = [
        [0, () => (hide('#title .row', '#diff', '#diff-d', '#t-foot', '#t-press'), $('#title .in').style.visibility = 'hidden')],
        [0.6, () => say('You are a thing from the tide')],
        [3.4, () => say('You know one cut')],
        [6, () => (say(''), reseed(11), room(0, 2, [], ['reed', 'cook', 'thread', 'moth', 'first'], ['long']), bots('good'), (each = hold))],
        [8.4, () => say('It glints. Then it lands')],
        [11, () => say('')],
        [12.6, () => say('Knock them over, and eat')],
        [15.2, () => say('')],
        [16, () => (say(''), (each = () => {}), bots(0), G.goto(0, 3, [], ['reed', 'cook', 'thread', 'moth', 'first']))],
        [22, () => say('And that they had teachers')],
        [24.6, () => say('')],
        [20.4, () => (G.endIntro(), bots('good'), (each = hold))],
        [27, fall],
        [31.4, () => say('')],
        [32.6, () => G.panel === 'choice' && $('#ch-eat').click()],
        [37.6, () => ((G.live.force = { h: 'day', w: 'rain', a: 1 }), reseed(5), room(1, 3, ['reed'], ['reed', 'abbot', 'thread', 'moth', 'first'], ['barbs', 'eye']), bots('good'), (each = hold))],
        [42, () => ((G.live.force = { h: 'dusk', w: 'wind', a: 1 }), reseed(8), room(2, 3, ['reed', 'abbot'], ['toad', 'abbot', 'puppet', 'moth', 'first'], ['twodash', 'long', 'wake']), (G.sim.p.blade = 'oar'), G.setBlade('oar'), bots('good'))],
        [46.4, () => ((G.live.force = null), reseed(3), room(3, 3, ['reed', 'cook', 'thread'], ['reed', 'cook', 'thread', 'moth', 'first'], ['knives', 'hearts', 'streak', 'eye']), bots('good'))],
        [48.7, () => (reseed(4), room(4, 0, ['reed', 'abbot'], ['reed', 'abbot', 'puppet', 'moth', 'first'], ['eye', 'long']), (G.run.upper = { v: 1, f: 1, seats: ['clay', 'grower', 'joiner'], fates: {}, met: ['pod', 'pip', 'snip', 'nod'], from: 'stair' }), (G.run.room = 2), G.upper.arrived(), (G.sim.p.blade = 'reply'), G.setBlade('reply'), bots('good'))],
        // somebody on her way somewhere else
        [51, () => ((each = () => {}), bots(0), passer('horse', 1, 1, ['reed']))],
        [51.6, () => say('Some of them are only passing through')],
        [54.2, () => (say(''), G.endIntro(), reseed(6), bots('good'), (each = hold))],
        [57.4, () => ((each = () => {}), bots(0), (G.live.force = null), G.sim.clearField(), G.setLed({ road: { n: 1, asked: 1 } }), G.home({ from: 'new' }), go(60), (G.coast.pick0 = {}), G.shore.up('road', 1), go(300, () => (G.panel === 'cards' && $('#card-b').click(), G.at === 'road')))],
        [57.8, () => say('There is a coast', 1)],
        [60.2, () => say('')],
        [60.6, () => ((each = () => {}), bots(0), G.sim.clearField(), G.home({ from: 'new' }))],
        [61.8, () => say('Or let them live', 1)],
        [65, () => say('')],
        [65.2, () => ((G.live.force = { h: 'dawn', w: 'clear', a: 1 }), G.pell.enter('x'))],
        [66.2, () => (G.pell.set(), say('There is another side to it', 1))],
        [67.2, () => (bots('good'), (each = () => (hold(), G.sim.gt > 0.5 && G.sim.p.pl && !G.sim.p.pl.b && G.sim.gt % 2 < 0.1 && G.sim.plPut('reed', 3))))],
        [69, () => say('')],
        [72.6, () => ((each = () => {}), bots(0), (G.live.force = null), G.toTitle())],
        [73.6, () => (($('#title .in').style.visibility = ''), Object.assign(document.head.appendChild(document.createElement('style')), { textContent: '#title h1{font-size:150px!important}' }))],
      ]; // prettier-ignore
      A.start();
      V.on = true;
      const anims = (ms) => {
        for (const a of document.getAnimations()) {
          if (!a.__ours) ((a.__ours = 1), a.pause(), (a.currentTime = 0));
          const end = a.effect.getComputedTiming().endTime,
            t = (+a.currentTime || 0) + ms;
          if (t >= end && Number.isFinite(end)) a.finish();
          else a.currentTime = t;
        }
      };
      let i = 0;
      const frame = async (n) => {
        const t = n / FPS;
        while (i < plan.length && plan[i][0] <= t) plan[i++][1]();
        for (let k = 0; k < 2; k++) {
          each();
          window.quietly = k === 0;
          V.step(1000 / 60);
          G.step(1 / 60);
          if (G.panel === 'cards' && n % 60 === 59) $('#card-b').click();
        }
        window.quietly = 0;
        anims(1000 / FPS);
        await shoot(n);
      };
      const N = Math.floor(SEC * FPS);
      for (let n = 1; n < N; n++) ac.suspend(n / FPS).then(async () => (await frame(n), OfflineAudioContext.prototype.resume.call(ac)));
      await frame(0);
      const r = await OfflineAudioContext.prototype.startRendering.call(ac),
        L = r.getChannelData(0),
        Q = r.getChannelData(1),
        o = new Int16Array(L.length * 2);
      for (let j = 0; j < L.length; j++) ((o[j * 2] = Math.max(-1, Math.min(1, L[j])) * 32767), (o[j * 2 + 1] = Math.max(-1, Math.min(1, Q[j])) * 32767));
      let s = '';
      const u = new Uint8Array(o.buffer);
      for (let j = 0; j < u.length; j += 8192) s += String.fromCharCode(...u.subarray(j, j + 8192));
      return btoa(s);
    },
    [SEC, FPS, ''],
  ); // prettier-ignore
  fs.writeFileSync(`${OUT}/trailer.pcm`, Buffer.from(wav, 'base64'));
  await ff(['-framerate', String(FPS), '-i', `${dir}/%05d.jpg`, '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', `${OUT}/trailer.pcm`, '-af', `loudnorm=I=-16:TP=-2,alimiter=limit=0.8:level=false,afade=t=out:st=${SEC - 1.6}:d=1.6`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', `${OUT}/trailer.mp4`]); // prettier-ignore
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(`${OUT}/trailer.pcm`, { force: true });
  console.log('trailer', (fs.statSync(`${OUT}/trailer.mp4`).size / 1e6).toFixed(1) + ' MB');
}
await b.close();
