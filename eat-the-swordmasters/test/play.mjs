// A bot plays the real page, menus included. node test/play.mjs <eat|spare|mix|rush|under> <skill> <diff> [seconds]
// coast: from a save that has finished once, gets on the raft and goes all the way along to the last ending. ORDER=bank,spit,ring
// under: from a save that has finished once and heard enough, answers the knock with the real parry key and goes down to the end.
// TIDE=11 plays that tide from a save that has reached it.
// FROM=3 starts at floor 4. SEATS=toad,cook,puppet,moth chooses who is waiting. PELL=4 has met the hunter four times.
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
import { build } from 'esbuild';
import fs from 'fs';
const [, , way = 'eat', skill = 'good', diff = 'swim', lim = 58] = process.argv,
  OUT = (process.env.OUT || new URL('../out', import.meta.url).pathname) + '/play_' + way;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const js = await build({
  stdin: {
    contents: `import { bot, SKILL } from './bot.mjs'; let cur, b; window.__etsBot = s => { if (s !== cur || !b) { cur = s; b = bot(s, SKILL['${skill}'], Math.random); } const r = b(); if (!s.enemies.some(e => e.st !== 'dead')) r.mx = Math.sin(s.t); return { atk: false, dash: false, tech: false, guardP: false, guard: false, ...r }; };`,
    resolveDir: new URL('.', import.meta.url).pathname,
  },
  bundle: true,
  write: false,
  format: 'iife',
  define: { 'process.argv': '["","x"]' },
});
const br = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  p = await br.newPage({ viewport: { width: 1280, height: 720 } }),
  errs = [];
p.on('pageerror', (e) => errs.push(e.stack.slice(0, 500)));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
await p.goto(process.env.GAME || new URL('../dist/index.html', import.meta.url).href);
await p.waitForTimeout(800);
await p.addScriptTag({ content: js.outputFiles[0].text });
const HOOK = () => {
  __ets.front.known = 1;
  __ets.front.skip();
  __ets.story.mute = 1; // the whole stair from the first day, and no pages
  window.requestAnimationFrame = () => 0;
  window.adv = (n) => {
    window.steps = (window.steps || 0) + n;
    const G = __ets,
      r = G.R.render;
    G.R.render = () => {};
    try {
      for (let i = 0; i < n; i++) {
        if (i === n - 1) G.R.render = r;
        G.step(1 / 60);
      }
    } finally {
      G.R.render = r;
    }
  };
};
await p.evaluate(HOOK);
await p.waitForTimeout(100);
await p.evaluate((d) => __ets.front.deep(d), diff);
if (way === 'rush') {
  await p
    .evaluate(() => {
      __ets.store.set({ ends: { eater: 1 }, tutDone: 1 });
      __ets.setLed({ blades: ['drowned', 'needle', 'penance', 'pair', 'wick'], blade: 'wick' });
    })
    .catch(() => {});
  await p.reload();
  await p.waitForTimeout(800);
  await p.addScriptTag({ content: js.outputFiles[0].text });
  await p.evaluate(HOOK);
  await p.waitForTimeout(100);
  await p.evaluate(() => __ets.shore.up('rush', 2));
} else if (way === 'coast') {
  await p.evaluate(() => {
    __ets.store.set({ tutDone: 1, ends: { eater: 1 } });
    __ets.setLed({
      pace: { v: 1, rooms: 40, homes: 9, open: {}, all: 2, last: -1 },
      m: { toad: { ate: 1, spared: 0 }, reed: { ate: 0, spared: 1 }, cook: { ate: 0, spared: 1 } },
    });
  });
  await p.reload();
  await p.waitForTimeout(800);
  await p.addScriptTag({ content: js.outputFiles[0].text });
  await p.evaluate(HOOK);
  await p.waitForTimeout(100);
  await p.evaluate((d) => __ets.front.deep(d), diff);
  await p.evaluate(() => __ets.front.home());
  // walk up to the raft and press the key, twice: once to be told about it
  const raft = async () =>
    p.evaluate(() => {
      adv(90);
      const G = __ets,
        t = G.shore.things.find((q) => q.id === 'raft');
      if (!t) return 'no raft';
      Object.assign(G.sim.p, { x: t.x * 0.86, z: t.z * 0.86 });
      adv(5);
      const key = (k) => document.body.dispatchEvent(new KeyboardEvent(k, { code: 'KeyQ', bubbles: true, cancelable: true }));
      key('keydown');
      adv(2);
      key('keyup');
      for (let i = 0; i < 12 && G.panel === 'talk'; i++) (G.shore.next(), adv(12), G.shore.next(), adv(12));
      adv(30);
      return G.panel;
    });
  console.log('at the raft:', await raft(), await raft());
  await p.click('#pk-go');
  // LEG=2 starts at the far end of the second stretch, with a few things grown
  if (process.env.LEG)
    await p.evaluate((leg) => {
      adv(80);
      const G = __ets,
        J = G.run.road,
        n = G.coast.R.chart(J).N.find((q) => q.c === leg * 4);
      G.coast.R.chart(J).N.forEach((q) => q.c <= leg * 4 && (J.done[q.id] = 1));
      Object.assign(J, { at: n.id, path: [0, n.id], sea: n.c - 3 });
      G.forge.grow(['barbs', 'brittle', 'eye', 'streak', 'stomach'].slice(0, leg * 2));
      J.grown.push('barbs', 'brittle', 'eye', 'streak');
      G.coast.map();
    }, +process.env.LEG);
} else if (way === 'under' || process.env.TIDE) {
  await p.evaluate(
    (t) => {
      __ets.store.set({ tutDone: 1, ends: { eater: 1 } });
      __ets.setLed({
        m: {
          reed: { ate: 2, spared: 0 },
          puppet: { ate: 1, spared: 0 },
          cook: { ate: 0, spared: 1 },
          abbot: { ate: 0, spared: 1 },
        },
        tide: { best: t, heard: { pool: 1, elder: 1, steps: 1 } },
      });
    },
    +(process.env.TIDE || 1),
  );
  await p.reload();
  await p.waitForTimeout(800);
  await p.addScriptTag({ content: js.outputFiles[0].text });
  await p.evaluate(HOOK);
  await p.waitForTimeout(100);
  await p.evaluate((d) => __ets.front.deep(d), diff);
  await p.evaluate(() => __ets.front.home());
  await p.evaluate(() => adv(90));
  if (way === 'under') {
    // walk to the bottom step, stand still, and wait to be asked
    const n = await p.evaluate(() => {
      const G = __ets,
        key = (t) => document.body.dispatchEvent(new KeyboardEvent(t, { code: 'KeyK', bubbles: true, cancelable: true })),
        S = G.shore.L.stair;
      Object.assign(G.sim.p, { x: S[0] - 0.6, z: S[1] + 2 });
      let i = 0;
      for (; i < 2000 && !G.store.get().led.tide.open; i++) {
        const k = G.depths.know;
        if (k.st === 'glint' && k.t > G.sim.glint - 0.08) key('keydown');
        adv(1);
        key('keyup');
      }
      adv(70);
      return i;
    });
    console.log('the step opened after', (n / 60).toFixed(1), 'seconds of standing there');
  } else {
    await p.evaluate(() => (__ets.shore.leave('up'), adv(10)));
    await p.click('#td-go');
  }
} else if (process.env.WIDE) {
  // the longest climb there is: everything has turned up. WIDE=oar carries that sword. FROM=3 starts there
  await p.evaluate(
    (k) => {
      __ets.store.set({ tutDone: 1 });
      __ets.setLed({
        pace: { v: 1, rooms: 200, homes: 20, open: {}, all: 3, last: -1 },
        blades: ['drowned', 'needle', ...(k ? [k] : [])],
        blade: k || 'drowned',
      });
    },
    process.env.WIDE === '1' ? '' : process.env.WIDE,
  );
  await p.reload();
  await p.waitForTimeout(800);
  await p.addScriptTag({ content: js.outputFiles[0].text });
  await p.evaluate(HOOK);
  await p.waitForTimeout(100);
  await p.evaluate((d) => __ets.front.deep(d), diff);
  await p.evaluate(() => __ets.front.home());
  await p.evaluate(
    (f) => {
      adv(90);
      __ets.shore.leave('up');
      adv(60);
      if (f) (Object.assign(__ets.run, { floor: f, room: 0 }), __ets.redo());
    },
    +(process.env.FROM || 0),
  );
} else if (process.env.FROM || process.env.SEATS)
  await p.evaluate(
    ([f, S, n]) => {
      if (n) __ets.setLed({ pell: { n, how: 'cut' } });
      __ets.goto(f, f ? 2 : 0, S.slice(0, f), S);
    },
    [+(process.env.FROM || 0), [...(process.env.SEATS || 'reed,cook,puppet,lamp').split(','), 'first'], +(process.env.PELL || 0)],
  );
else await p.click('#b-new');
const t0 = Date.now(),
  seen = {};
let last = '',
  n = 0,
  end = false,
  under = 0,
  ch = Date.now(),
  ps = '',
  k0 = '',
  asked = {},
  top = {};
while (Date.now() - t0 < lim * 1000) {
  const s = await p.evaluate(() => {
    adv(40);
    const G = __ets,
      r = G.run;
    return {
      mode: G.mode,
      panel: G.panel,
      f: r && (r.below ? 'under ' + r.level : r.road ? 'coast ' + r.road.at : r.floor),
      rm: r && (r.road ? G.coast.R.node(r.road).kind : r.room),
      took: r && r.road ? r.road.taken : 0,
      hp: Math.round(G.sim.p.hp),
      third: !!document.querySelector('#ch-3:not([hidden])'),
      tip: document.querySelector('#tip.on #tip-t')?.textContent,
      d: r && r.deaths,
      dc: G.R.info.render.calls,
      tri: G.R.info.render.triangles,
    };
  });
  if (s.panel && k0 !== s.panel + s.f + s.rm) asked[s.panel] = (asked[s.panel] || 0) + 1;
  k0 = s.panel + s.f + s.rm;
  if (s.tri > (top.tri || 0)) top = { tri: s.tri, dc: s.dc, at: [s.mode, s.panel, s.f, s.rm].join(' ') };
  const k = [s.panel || s.mode, s.f, s.rm, ['reward', 'doors'].includes(s.panel) ? '' : s.tip || ''].join('|');
  seen.dc = Math.max(seen.dc || 0, s.dc);
  seen.tri = Math.max(seen.tri || 0, s.tri);
  if (Date.now() - ch > (way === 'coast' || process.env.WIDE ? 60000 : 20000)) {
    console.log('STUCK', JSON.stringify(s));
    break;
  }
  if (k !== last || s.panel === 'doors') {
    const prev = last;
    last = k;
    ch = Date.now();
    if (k !== prev) console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', k, 'hp', s.hp, 'deaths', s.d);
    await p.screenshot({ path: `${OUT}/${String(n++).padStart(2, '0')}_${s.panel || s.mode}${s.f ?? ''}${s.rm ?? ''}.png` });
  }
  const c = {
    cards: '#card-b',
    reward: '#rw button',
    fuse: '#fu-b',
    doors: `#dr button:nth-child(${1 + ((Math.random() * 3) | 0)})`,
    meet: `#mt-o button:nth-child(${1 + ((Math.random() * 2) | 0)})`,
    blades: '#bl-g button:not([disabled])',
    road: '#rm-l .way:not(.no)',
    choice:
      way === 'coast'
        ? ['#ch-eat', '#ch-sp'][under++ % 2]
        : way === 'under'
          ? s.third
            ? '#ch-3'
            : ['#ch-eat', '#ch-sp'][under++ % 2]
          : way === 'spare' || (way === 'mix' && s.f % 2)
            ? '#ch-sp'
            : '#ch-eat',
    dead: '#b-retry',
  }[s.panel];
  if (c) await p.click(c, { timeout: 2000 }).catch((e) => errs.push('click ' + c + ' ' + e.message.slice(0, 120)));
  if (s.panel === 'ending') {
    end = true;
    console.log(await p.textContent('#en-t'), '/', await p.textContent('#en-s'));
    break;
  }
}
console.log('most:', JSON.stringify(top));
console.log('minutes on screen, without reading anything:', ((await p.evaluate(() => window.steps)) / 3600).toFixed(1), 'asked:', JSON.stringify(asked)); // prettier-ignore
console.log(
  'FINISHED',
  end,
  'maxcalls',
  seen.dc,
  'tris',
  seen.tri,
  'ERRS',
  JSON.stringify([...new Set(errs)].slice(0, 4), null, 1),
);
await br.close();
