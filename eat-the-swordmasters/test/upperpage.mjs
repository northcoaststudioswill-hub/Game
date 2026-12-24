// Above the chair in the real page: how it opens, the whole way up from the one who ate first to the last page, left and picked up again
// on every floor and in the middle of the end, the short way afterwards, and whether it all fits on a phone held either way.
import fs from 'fs';
import { launch, open, ok, done, freeze } from './lib.mjs';
const b = await launch(),
  who = { reed: { ate: 0, spared: 1 }, abbot: { ate: 1, spared: 0 }, thread: { ate: 0, spared: 1 }, lamp: { ate: 1, spared: 0 } },
  pace = (o) => ({ v: 1, rooms: 80, homes: 9, all: 2, open: o, last: -1 }),
  LED = { m: who, deeds: { hunt: 8, won: 3 }, blades: ['drowned'], blade: 'drowned', tide: { v: 1, n: 3, done: 3, best: 3, below: 1 }, pell: { n: 5 }, pace: pace({ road: 3, special: 4, tides: 5, rush: 6, upper: 7 }) }, // prettier-ignore
  SAVE = { tutDone: 1, ends: { eater: 1, school: 1 }, led: LED };
// everything the page needs to play itself: win what is in front of you, take the first thing offered, read what there is to read
const kit = () => {
  const A = window.adv;
  window.adv = (n) => A(n, null, false); // nobody is looking
  window.win = () => {
    const G = __ets;
    if (G.mode === 'intro') G.endIntro();
    for (let i = 0; i < 90 && G.mode === 'fight'; i++) {
      const s = G.sim;
      s.p.hp = s.p.max;
      s.enemies.forEach((e) => {
        e.spawnT = 0;
        if (s.alive(e)) s.hurt(e, 4000, 0, 0, 'tech');
      });
      adv(8);
    }
  };
  // nobody is on the stair between two floors, or behind a wipe
  window.settle = () => {
    for (let i = 0; i < 40 && !['fight', 'intro', 'choice', 'cards', 'end'].includes(__ets.mode); i++) adv(20);
  };
  window.read = (n = 60) => {
    for (let i = 0; i < n && __ets.panel === 'cards'; i++)
      (__ets.tale.finish(), document.querySelector('#card-b').click(), adv(14));
  };
  window.where = () => {
    const r = __ets.run;
    return r && [r.upper ? 'u' + r.upper.f : 'f' + r.floor, r.room, r.door, __ets.panel || __ets.mode].join();
  };
};
const resume = async (p) => {
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await freeze(p);
  await p.evaluate(kit);
  const name = await p.evaluate(() => document.querySelector('#b-cont-d').textContent);
  await p.click('#b-cont');
  await p.evaluate(() => (adv(60), settle()));
  return name;
};
// ---------------------------------------------------------------- how it opens
{
  const p = await open(b, { save: { ...SAVE, led: { ...LED, deeds: { hunt: 3, won: 1 }, pace: pace({}) } } });
  const r = await p.evaluate(() => {
    const G = __ets,
      has = (id) => G.shore.things.some((t) => t.id === id);
    G.home({ from: 'new' });
    adv(90);
    const a = [has('updust'), has('backstair')];
    G.goto(4, 3);
    adv(30);
    return { a, chair: G.upper.chair(true) };
  });
  ok('after one ending there is no sawdust and nobody asks about the chair', !r.a[0] && !r.a[1] && r.chair === false, r);
  const q = await open(b, { save: SAVE });
  const s = await q.evaluate(() => {
    const G = __ets;
    G.home({ from: 'new' });
    adv(90);
    const t = G.shore.things.find((k) => k.id === 'updust');
    if (!t) return null;
    t.use();
    adv(30);
    const say = G.panel;
    for (let i = 0; i < 20 && G.panel === 'talk'; i++) (G.shore.next(), adv(12));
    return { say, looked: G.upper.L.dust, back: G.shore.things.some((k) => k.id === 'backstair') };
  });
  ok(
    'later there is some at the foot of the stair, and it can be looked at',
    s && s.say === 'talk' && s.looked === 1 && !s.back,
    s,
  );
}
// ---------------------------------------------------------------- all the way up
{
  const p = await open(b, { save: SAVE });
  await p.evaluate(kit);
  const c = await p.evaluate(() => {
    const G = __ets;
    G.goto(4, 3);
    Object.assign(G.run, { eaten: ['abbot', 'lamp'], spared: ['reed', 'thread'], time: 700 });
    adv(60);
    win();
    adv(200);
    document.querySelector('#ch-sp').click();
    adv(60);
    return {
      panel: G.panel,
      t: document.querySelector('#mt-n').textContent,
      n: document.querySelectorAll('#mt-o button').length,
    };
  });
  ok('the one who ate first goes down, and then there is the chair', c.panel === 'meet' && c.n === 2 && /chair/i.test(c.t), c);
  await resume(p);
  const d = await p.evaluate(() => [__ets.panel, document.querySelector('#mt-n').textContent]);
  ok('somebody who leaves it there is asked again', d[0] === 'meet' && /chair/i.test(d[1]), d);
  const up = await p.evaluate(() => {
    const G = __ets;
    document.querySelector('#mt-o button').click();
    adv(90);
    read();
    adv(500);
    return { at: where(), up: G.upper.L.up, below: G.depths.T.done, saved: !!G.store.get().run.upper };
  });
  ok('moving it goes up, and is written down', /^u0,0/.test(up.at) && up.up === 1 && up.saved, up);
  const lost = [],
    names = [],
    been = new Set();
  let stuck = '';
  for (let f = 0; f < 3 && !stuck; f++)
    for (let r = 0; r < 4 && !stuck; r++) {
      const a = await p.evaluate(() => (settle(), where()));
      if (!a || !a.startsWith(`u${f},${r}`)) {
        stuck = `wanted ${f},${r}, was at ${a}`;
        break;
      }
      been.add(a.split(',')[2]);
      if (r === 1 || r === 3) {
        names.push(await resume(p));
        const z = await p.evaluate(() => where());
        // (a master may still be saying hello)
        if (z.replace('minfo', 'fight') !== a.replace('minfo', 'fight')) lost.push(`${a} came back as ${z}`);
      }
      await p.evaluate((r) => {
        const G = __ets,
          press = (q) => {
            const e = document.querySelector(q);
            if (e) e.click();
            adv(60);
          };
        if (G.panel === 'meet') (press('#mt-o button'), read());
        else if (G.panel === 'cards') read();
        else win();
        adv(110);
        for (let i = 0; i < 12; i++) {
          if (G.panel === 'reward') press('#rw button');
          else if (G.panel === 'fuse') press('#fuse button');
          else if (G.panel === 'cards') read();
          else if (G.panel === 'doors') {
            const L = [...document.querySelectorAll('#dr button')],
              q = L.find((k) => /stranger|pool/.test(k.className)) || L[0];
            q.click();
            adv(90);
            break;
          } else if (r === 3 && G.panel === 'choice') {
            if (G.run.upper.f === 2) break;
            press(G.run.upper.f ? '#ch-sp' : '#ch-eat');
            adv(160);
          } else if (['fight', 'intro'].includes(G.mode)) break;
          adv(90);
        }
        settle();
      }, r);
    }
  ok('every floor can be climbed in the page', !stuck, stuck || [...been].join(' '));
  ok('and left and picked up again in the middle', !lost.length && names.length >= 6 && /Slow Wheel|wheel/i.test(names[0]), lost.join(', ') || names.join(' | ')); // prettier-ignore
  const e = await p.evaluate(() => ({ at: where(), three: !document.querySelector('#ch-3').hidden, can: !document.querySelector('#ch-3').disabled })); // prettier-ignore
  ok('at the top there are three things you could do', /choice$/.test(e.at) && e.three && e.can, e);
  await resume(p);
  const z = await p.evaluate(() => [
    where(),
    document.querySelector('#ch-eat b').textContent,
    document.querySelector('#ch-3').hidden,
  ]);
  ok('and they wait for you if you go away', /choice$/.test(z[0]) && !z[2], z);
  const g = await p.evaluate(() => {
    document.querySelector('#ch-3').click();
    adv(120);
    const n = document.querySelectorAll('#card-p p').length;
    read(4);
    return { n, panel: __ets.panel, ends: __ets.upper.L.ends, won: __ets.setLed && __ets.store.get().led.deeds.won };
  });
  ok('the end is a long one', g.panel === 'cards' && g.n >= 14 && g.ends.bottom === 1, g);
  await resume(p);
  const h = await p.evaluate(() => {
    const G = __ets,
      again = G.panel;
    read();
    adv(40);
    const t = document.querySelector('#upage').textContent;
    return { again, panel: G.panel, t, ends: G.upper.L.ends, won: G.store.get().led.deeds.won, m: G.store.get().led.m.joiner };
  });
  ok('left half way through the end, it is told again and counted once', h.again === 'cards' && h.panel === 'upage' && h.ends.bottom === 1 && h.won === g.won && h.m.spared === 1, { ...h, t: '' }); // prettier-ignore
  ok('the last page says who, and what else there is', /The First Step/.test(h.t) && /You ate/.test(h.t) && /Joiner/.test(h.t) && !/undefined|NaN/.test(h.t)); // prettier-ignore
  const s = await p.evaluate(() => {
    const G = __ets;
    document.querySelector('#up-go').click();
    pastResults();
    adv(200);
    if (G.panel === 'came') (G.grow.skip(), adv(30), G.grow.skip(), adv(30));
    for (let i = 0; i < 30 && G.panel === 'talk'; i++) (G.shore.next(), adv(12));
    const L = G.shore.things.map((t) => t.id);
    G.larder();
    const T = document.querySelector('#larder').textContent;
    document.querySelector('#b-lback').click();
    return {
      mode: G.mode,
      L: L.filter((k) => ['joiner', 'backstair', 'made0'].includes(k)),
      T: /The First Step/.test(T) && /The Joiner/.test(T),
      run: G.store.get().run,
    };
  });
  ok('he comes to live on the shore, and there are back stairs', s.mode === 'shore' && s.L.length >= 2 && s.T && !s.run, {
    ...s,
  });
  const k = await p.evaluate(() => {
    const G = __ets;
    G.shore.things.find((t) => t.id === 'backstair').use();
    adv(40);
    const ask = G.panel;
    document.querySelector('#sa-o button').click();
    adv(200);
    read();
    adv(120);
    let n = 0;
    for (let i = 0; i < 30 && !/^u0,0,hunt,fight/.test(where()); i++) {
      if (G.panel === 'reward') (n++, document.querySelector('#rw button').click());
      else if (G.panel === 'fuse') document.querySelector('#fuse button').click();
      adv(150);
    }
    return { ask, n, at: where(), arts: G.sim.p.techs.length, max: G.sim.p.max };
  });
  ok('which start you on the sixth floor, with a body to do it in', k.ask === 'shask' && k.n >= 5 && /^u0,0/.test(k.at) && k.arts > 1, k); // prettier-ignore
  // an old build would have nothing to say about any of this
  const old = await p.evaluate(() => { const s = __ets.store.get(); return [typeof s.led.upper, s.led.m.reed.spared]; }); // prettier-ignore
  ok('what was there before is still there', old[0] === 'object' && old[1] >= 1, old);
}
// ---------------------------------------------------------------- nothing up there is silent
{
  const used = ['upperplay', 'uppershore', 'upperscenes'].flatMap((f) => [...fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8').matchAll(/sound\([^,]+, (?:v\.cut \? )?'(\w+)'(?: : '(\w+)')?/g)].flatMap((m) => [m[1], m[2]].filter(Boolean))), // prettier-ignore
    p = await open(b, { save: SAVE });
  const r = await p.evaluate(
    async (folk) => {
      const G = __ets,
        A = G.audio,
        { SOUND, make } = G.upper.sounds,
        o = {};
      for (const id of Object.keys(SOUND)) o[id] = await A.measure(3, (play) => make({ play }, id), { quiet: 1 });
      for (const id of folk) {
        o['tech ' + id] = await A.measure(2, (play) => play('tech', { id }), { quiet: 1 });
        o['hit ' + id] = await A.measure(1, (play) => play('hit', { k: id }), { quiet: 1 });
      }
      // and every single thing a line asks for is something that can be played
      for (const k of new Set(Object.values(SOUND).flatMap((L) => L.map((q) => q[0])))) o['part ' + k] = await A.measure(2, (play) => play(k), { quiet: 1 }); // prettier-ignore
      return o;
    },
    ['clay', 'clock', 'grower', 'onion', 'joiner'],
  );
  const ids = Object.keys(r),
    dumb = ids.filter((k) => !(r[k].top > -40)),
    loud = ids.filter((k) => r[k].peak > 1),
    gone = used.filter((k) => !r[k]);
  ok(`${ids.length} sounds from above the chair, and none is silent or clips`, ids.length > 60 && used.length > 25 && !dumb.length && !loud.length && !gone.length, { dumb, loud: loud.map((k) => k + ' ' + r[k].peak), gone }); // prettier-ignore
  if (process.argv.includes('-v')) console.log(ids.map((k) => `${k} ${r[k].top}dB ${r[k].peak} ${r[k].sec}s`).join('\n'));
}
// ---------------------------------------------------------------- does it fit
for (const [w, h] of [
  [390, 844],
  [740, 360],
  [1280, 720],
]) {
  const p = await open(b, { save: SAVE, viewport: { width: w, height: h }, hasTouch: w < 800 });
  await p.evaluate(kit);
  const fits = (id) =>
    p.evaluate((id) => {
      const P = document.getElementById(id),
        bad = [];
      if (!P.classList.contains('on')) return [id + ' is not open, ' + __ets.panel];
      const box = P.querySelector('.in') || P;
      for (const e of P.querySelectorAll('button,p,h2,b,span,dd,dt,small')) {
        if (!e.offsetParent || !e.textContent.trim()) continue;
        const r = e.getBoundingClientRect(),
          s = parseFloat(getComputedStyle(e).fontSize);
        if (s < 13) bad.push(`${e.textContent.slice(0, 18)} is ${s}px`);
        if (e.tagName === 'BUTTON' && r.height < 43.5) bad.push(`${e.textContent.slice(0, 18)} is ${r.height.toFixed(0)} high`);
        if (r.left < -1 || r.right > innerWidth + 1) bad.push(`${e.textContent.slice(0, 18)} is off the side`);
        if (e.tagName === 'BUTTON' && (r.top < -1 || r.bottom > innerHeight + 1) && box.scrollHeight <= box.clientHeight + 1 && P.scrollHeight <= P.clientHeight + 1) bad.push(`${e.textContent.slice(0, 18)} cannot be reached`); // prettier-ignore
      }
      return bad;
    }, id);
  const bad = [];
  await p.evaluate(() => (__ets.goto(4, 3), adv(40), __ets.upper.chair(true), __ets.tale.finish(), adv(80)));
  bad.push(...(await fits('meet')));
  for (const below of [1, 0]) {
    await p.evaluate((below) => {
      const G = __ets;
      G.setLed({ tide: { v: 1, n: 3, done: 3, best: 3, below } });
      G.run.upper = {
        v: 1,
        f: 2,
        seats: ['clock', 'grower', 'joiner'],
        fates: { clock: 'ate', grower: 'spared' },
        met: [],
        won: 1,
      };
      Object.assign(G.run, {
        eaten: ['abbot', 'lamp', 'first', 'clock'],
        spared: ['reed', 'thread', 'grower'],
        room: 3,
        time: 1900,
      });
      G.redo();
      G.tale.finish();
      adv(90);
    }, below);
    bad.push(...(await fits('choice')));
  }
  await p.evaluate(() => (document.querySelector('#ch-sp').click(), adv(120), read(), adv(40)));
  bad.push(...(await fits('upage')));
  const reach = await p.evaluate(() => { const r = document.querySelector('#up-go').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; }); // prettier-ignore
  ok(`it fits on a screen of ${w} by ${h}`, !bad.length && reach, bad.slice(0, 5).join('; ') || (reach ? '' : 'the way out is not on the screen')); // prettier-ignore
}
await done(b);
