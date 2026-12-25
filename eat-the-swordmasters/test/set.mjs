// Options, how to play, the practice yard, marks, records, and the cards in a hunt (menuopts, menuhow, menuyard, menumarks, menurecords, menucards).
// Every option is moved and has to do what it says, there and after a reload. Buttons are moved on all three sorts of hands, with clashes. Everybody who can be
// asked into the yard is, and nothing that happens there may be written down. Every panel you choose from is chosen from by mouse, keys, pad and thumb.
import { launch, open, ok, done, part, until, freeze } from './lib.mjs';
import * as D from '../src/data.js';
import { FOE } from '../src/ring.js';
import { MARKS } from '../src/shipmarks.js';
const b = await launch();
let DEF; // how everything is made (options.js), asked of the page
const   led = (o = {}) => ({ pace: { v: 1, rooms: 200, homes: 20, open: {}, all: 3, last: -1 }, blades: ['drowned', 'needle'], blade: 'drowned', m: { reed: { ate: 1, spared: 1 } }, deeds: { hunt: 5, parry: 60, eat: 30, cut: 400, kill: 40, floor: 2, kill_skit: 20, died: 3, blade_drowned: 3 }, ...o }), // prettier-ignore
  MID = { tutDone: 1, led: led() },
  // somebody who has done all of it
  FULL = {
    tutDone: 1,
    ends: { eater: 1, school: 1, between: 1, supper: 1, tide: 1 },
    led: led({
      blades: Object.keys(D.BLADES),
      m: Object.fromEntries(Object.keys(D.MASTERS).map((k) => [k, { ate: 3, spared: 3 }])),
      deeds: Object.fromEntries(['hunt', 'parry', 'streak', 'slip', 'eat', 'kill', 'break', 'cut', 'heavy', 'hurt', 'blocked', 'died', 'tech', 'empty', 'won', ...Object.keys(FOE).map((k) => 'kill_' + k), ...Object.keys(D.MASTERS).flatMap((k) => ['master_' + k, 'clean_' + k, 'tech_' + k]), ...Object.keys(D.BLADES).map((k) => 'blade_' + k)].map((k, i) => [k, 40000 + i])), // prettier-ignore
      best: 1500, rush: 80, pell: { n: 9 }, ring: { v: 1, n: 9, has: { ring: 1, trials: 1, book: 1, table: 1 }, mut: [...D.MUTATIONS, ...D.DEEP].map((m) => m.id), table: { best: 14 } },
      setrec: { v: 1, quick: Object.fromEntries(Object.keys(D.MASTERS).map((k, i) => [k, 20 + i])), by: { reed: [4, 9], skit: [2, 0] }, log: Array.from({ length: 60 }, (_, i) => [1 + (i % 5), i % 7 ? 'left' : 'won', 9, 1, 300, 'needle']) },
    }), // prettier-ignore
  },
  BROKEN = { tutDone: 1, led: { ...led(), m: { reed: 'x', toad: { ate: 'many' } }, deeds: { cut: 'lots', parry: null }, ship: { marks: [], show: 'all', t: 'x' }, setrec: { quick: { reed: 'fast', nobodyatall: 3 }, by: 'x', log: [1, null, [9e9, 'x'], ['a']] }, best: 'x' } }; // prettier-ignore
// slid in, faded in, whatever it was: over
const settle = (p) =>
  p.evaluate(() => document.getAnimations().forEach((a) => a.effect.getTiming().iterations !== Infinity && a.finish()));
const helpers = (p) =>
  p.evaluate(() => {
    window.$ = (s) => document.querySelector(s);
    window.$$ = (s) => [...document.querySelectorAll(s)];
    window.pads = () => {
      window.gp = { index: 0, id: 'xbox', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; // prettier-ignore
      navigator.getGamepads = () => [gp];
      window.tap = (i) => {
        gp.buttons[i].pressed = true;
        adv(1, null, false);
        gp.buttons[i].pressed = false;
        adv(1, null, false);
      };
    };
  });
const get = async (o) => {
  const p = await open(b, { every: 1, ...o });
  await helpers(p);
  DEF ||= await p.evaluate(() => __ets.options.DEF);
  return p;
};
if (part('opts')) {
  let p = await get({ save: MID });
  // every setting there is has a line on some page, and the page says what it is set to
  const r = await p.evaluate(async (DEF) => {
    const G = __ets,
      out = { bad: [], seen: [] };
    G.menu.open('options');
    const o = () => G.store.get().opt;
    for (const t of G.menu.tabs().map((q) => q.id)) {
      G.menu.to(t);
      const devs = t === 'keys' ? ['kb', 'pad', 'touch'] : [null];
      for (const d of devs) {
        if (d) $(`[data-k=dev_${d}]`).click();
        for (const e of $$('#mn-b [id^="o-"]')) {
          const k = e.id.slice(2);
          if (!(k in DEF)) continue;
          out.seen.push(k);
          e.querySelector?.('button')?.focus();
          if (e.type === 'range') {
            const to = +e.value > (+e.min + +e.max) / 2 ? +e.min : +e.max;
            e.focus();
            e.value = to;
            e.oninput();
            adv(12, null, false);
            if (Math.abs(o()[k] - to) > 0.01 || !e.parentNode.querySelector('output').textContent.startsWith(Math.round(to * 100))) out.bad.push([k, to, o()[k]]); // prettier-ignore
          } else
            for (let i = 0; i < e.children.length; i++) {
              const was = JSON.stringify(o()?.[k]);
              document.getElementById(e.id).children[i].click();
              adv(12, null, false);
              const now = document.getElementById(e.id);
              if (now.children[i].getAttribute('aria-pressed') !== 'true' || $$(`#${e.id} [aria-pressed=true]`).length !== 1) out.bad.push([k, i, 'does not say so']); // prettier-ignore
              if (i && was === JSON.stringify(o()[k]) && k !== 'hand') out.bad.push([k, i, 'nothing changed', was]);
            }
        }
      }
    }
    return out;
  }, DEF);
  const unseen = Object.keys(DEF).filter((k) => !r.seen.includes(k) && !['keys', 'setGlass', 'still', 'cpMaps'].includes(k));
  ok('every option has a line, says what it is, and changes', !r.bad.length && !unseen.length, {
    bad: r.bad.slice(0, 5),
    unseen,
  });
  // and this is how each was left. All of it has to be there tomorrow
  const was = await p.evaluate(() => __ets.store.get().opt);
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await freeze(p, 1);
  await helpers(p);
  const now = await p.evaluate(() => __ets.store.get().opt),
    lost = Object.keys(DEF).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(now[k]));
  ok('and is the same after a reload', !lost.length && Object.keys(DEF).some((k) => JSON.stringify(now[k]) !== JSON.stringify(DEF[k])), lost); // prettier-ignore
  // what the newer ones do, by looking at the thing itself
  p = await get({ save: MID, viewport: { width: 900, height: 600 } });
  const w = await p.evaluate(async () => {
    const G = __ets,
      O = {},
      set = (t, k, i) => {
        G.menu.on || G.menu.open('options');
        G.menu.to(t);
        const e = document.getElementById('o-' + k);
        e.type === 'range' ? ((e.value = i), e.oninput()) : e.children[i].click();
      },
      out = () => (G.menu.back(), adv(2, null, false));
    set('picture', 'setSharp', 1);
    O.fine = [G.px, G.R.getPixelRatio()];
    set('picture', 'setSharp', 2);
    O.soft = [G.px, G.R.getPixelRatio()];
    set('picture', 'setSharp', 0);
    set('picture', 'setHud', 1.5);
    set('picture', 'setHudOn', 1); // the second of the two: hidden
    set('fight', 'setDmg', 1);
    set('fight', 'setLatch', 1);
    set('sound', 'setMono', 1);
    out();
    G.audio.start();
    O.mono = G.audio.vol.mono;
    G.goto(0, 1);
    adv(100, null, false);
    O.hidden = getComputedStyle($('#vit')).visibility;
    O.big = +getComputedStyle($('#vit')).zoom;
    // the sword stays up after the key has been let go of, and comes down at the next press
    const s = G.sim;
    s.enemies.forEach((e) => Object.assign(e, { cool: 1e9, x: -8 }));
    key('KeyK');
    adv(2, null, false);
    key('KeyK', 1);
    adv(60, null, false);
    O.up = s.p.st;
    key('KeyK');
    adv(2, null, false);
    key('KeyK', 1);
    adv(60, null, false);
    O.down = s.p.st;
    // a number for a blow
    const e = s.enemies[0];
    Object.assign(e, { hp: 500, max: 500, spawnT: 0 });
    $$('.fl').forEach((q) => q.remove());
    s.hurt(e, 33, 0, 0, 'cut');
    adv(2, null, false);
    O.dmg = $$('.fl')
      .map((q) => q.textContent)
      .join();
    // clicked away
    dispatchEvent(new Event('blur'));
    adv(2, null, false);
    O.away = G.at;
    $('#b-res').click();
    adv(2, null, false);
    G.menu.open('options');
    set('fight', 'setLeave', 1);
    out();
    dispatchEvent(new Event('blur'));
    adv(2, null, false);
    O.on = G.panel;
    // help with aim: somebody behind you, and nothing to point with
    const cut = (k) => {
      G.menu.open('options');
      set('fight', 'setAim', k);
      out();
      G.I.setBinds(null);
      Object.assign(s.p, { x: 0, z: 0, a: 0, st: 'free', combo: 0, comboT: 0 });
      s.enemies.length = 1;
      Object.assign(e, { x: 0.2, z: -1.6, cool: 1e9, st: 'idle', hp: 500 });
      key('KeyJ');
      adv(4, null, false);
      key('KeyJ', 1);
      const a = s.p.a;
      adv(60, null, false);
      return Math.cos(a);
    };
    O.aim = [cut(0), cut(1)];
    return O;
  });
  ok('drawn as finely as it goes, or soft', w.fine[0] >= 1.5 && w.fine[1] >= 1.5 && w.soft[0] <= 0.7, [w.fine, w.soft]);
  ok('what is on the screen can be bigger, or hidden', w.big > 1.45 && w.hidden === 'hidden', [w.big, w.hidden]);
  ok('press to hold the sword up, and press to put it down', w.up === 'guard' && w.down === 'free', [w.up, w.down]);
  ok('a number for a blow', w.dmg === '33', w.dmg);
  ok('clicking away stops it, unless it is told not to', w.away === 'held' && !w.on, [w.away, String(w.on)]);
  ok('help with aim: without it you cut where you are facing', w.aim[0] > 0.9 && w.aim[1] < -0.9, w.aim);
  ok('one ear', w.mono === 1);
  const to = await p.evaluate(() => {
    const M = __ets.menu;
    return ['o-saves', 'o-about'].map((id) => {
      while (M.on) M.back();
      M.open('options', null, 'copy');
      const b = document.getElementById(id) || (M.tabs().some((q) => (M.to(q.id), document.getElementById(id))), document.getElementById(id));
      b.click();
      return [M.top.id, M.tab, M.stack.length];
    });
  }); // prettier-ignore
  ok('what options lead to is there, and comes back to them', to[0][0] === 'saves' && to[1].join() === 'news,note,2', to);
  // thirty: half the frames of a screen that shows sixty, and the fight goes just as fast. The page is given a clock of its own to go by
  const rate = async (fps) => {
    const p = await open(b, { still: false, save: { ...MID, opt: { setFps: fps } }, viewport: { width: 320, height: 200 } });
    return p.evaluate(async () => {
      const G = __ets;
      let cb = null;
      window.requestAnimationFrame = (f) => ((cb = f), 1);
      for (let i = 0; i < 200 && !cb; i++) await new Promise((r) => setTimeout(r, 30));
      G.goto(0, 1);
      let n = 0;
      G.R.render = () => n++;
      const t0 = performance.now() + 1e4;
      for (let i = 0; i < 90; i++) cb(t0 + (i * 1000) / 60);
      const n0 = n,
        g0 = G.sim.t;
      G.sim.enemies.forEach((e) => (e.cool = 1e9));
      for (let i = 90; i < 210; i++) cb(t0 + (i * 1000) / 60);
      return [n - n0, G.sim.t - g0];
    });
  };
  const f60 = await rate(60),
    f30 = await rate(30);
  ok('thirty pictures a second is half as many, and the fight is no slower', f60[0] === 120 && Math.abs(f30[0] - 60) <= 1 && Math.abs(f30[1] - f60[1]) < 0.12, [f60, f30]); // prettier-ignore
  // odd things in an old save are put right, one at a time
  p = await get({ save: { ...MID, opt: { setAim: 9, setHud: 'big', setGlass: ['atk', 'atk'], buzz: 1, setFps: 12, setStory: 'no', music: 0.3 } } }); // prettier-ignore
  const m = await p.evaluate(() => (__ets.menu.open('options'), __ets.menu.to('fight'), $('#o-parry').children[1].click(), __ets.store.get().opt)); // prettier-ignore
  ok('a spoilt setting is put right and the rest are kept', m.setAim === 1 && m.setHud === 1 && !m.setGlass && m.setFps === 60 && m.setStory === 1 && m.music === 0.3 && m.buzz === 1, m); // prettier-ignore
  // a pad alone: along to the next page, down to something that slides, and slide it
  const q = await p.evaluate(async () => {
    const G = __ets,
      wait = (ms) => new Promise((r) => setTimeout(r, ms));
    pads();
    G.menu.back();
    G.menu.open('options');
    tap(5);
    const at = [G.menu.tab];
    for (let i = 0; i < 12 && document.activeElement.id !== 'o-shake'; i++) (tap(13), await wait(20));
    const a = document.activeElement,
      v = +a.value;
    tap(14);
    await wait(20);
    tap(14);
    at.push(a.id, v, G.store.get().opt.shake, G.I.device);
    tap(1);
    return [...at, G.panel];
  });
  ok('a pad alone: the next page, down to a slider, and along it', q[0] === 'picture' && q[1] === 'o-shake' && Math.abs(q[2] - q[3] - 0.2) < 0.01 && q[4] === 'pad' && q[5] === 'title', q); // prettier-ignore
  await p.evaluate(() => ((gp.connected = false), __ets.menu.open('options')));
  // everything back, but not without being asked
  const all = await p.evaluate(() => {
    const G = __ets;
    G.menu.to('copy');
    $('#o-all').click();
    const asked = !$('#mn-ask').hidden && document.activeElement.textContent;
    $('#mn-ask .yes').click();
    adv(2, null, false);
    return [asked, G.store.get().opt];
  });
  ok('all of it goes back, once you are sure', all[0] === 'Leave them' && Object.keys(DEF).every((k) => JSON.stringify(all[1][k]) === JSON.stringify(DEF[k])), all[0]); // prettier-ignore
}
if (part('binds')) {
  const p = await get({ save: MID, still: true });
  await p.evaluate(() => {
    pads();
    __ets.menu.open('options', null, 'keys');
  });
  const ask = async (d, a, f) => {
    await p.evaluate(([d, a]) => ($(`[data-k=dev_${d}]`).getAttribute('aria-pressed') === 'true' || $(`[data-k=dev_${d}]`).click(), $(`.setbind[data-bind="${d}.${a}"]`).click()), [d, a]); // prettier-ignore
    await p.waitForTimeout(220);
    await p.evaluate(f);
    await p.waitForTimeout(300);
    return p.evaluate(() => [$('#setsaid').textContent, __ets.store.get().opt.keys]);
  };
  // J is a cut. Ask for it as a parry, twice as rude as anybody would be: with the only key that a walk has
  const k = await ask('kb', 'guard', "key('KeyJ')"),
    k2 = await ask('kb', 'dash', "key('KeyW')"),
    esc = await ask('kb', 'atk', "key('Escape')");
  ok('a key somebody else had: it says so, and nobody is left with nothing', /J was Cut/.test(k[0]) && k[1].kb.guard[0] === 'KeyJ' && /W was Up. Now it is Dash, and Up is Space/.test(k2[0]) && k2[1].kb.up[0] === 'Space' && Object.values(k2[1].kb).every((l) => l.length), [k[0], k2[0]]); // prettier-ignore
  ok('Escape leaves it, and the page, as they were', /Nothing/.test(esc[0]) && esc[1].kb.atk[0] === k2[1].kb.atk[0] && (await p.evaluate(() => __ets.menu.top.id)) === 'options', esc[0]); // prettier-ignore
  const g = await ask('pad', 'atk', 'gp.buttons[0].pressed = true; adv(1, null, false); gp.buttons[0].pressed = false; adv(1, null, false)'); // prettier-ignore
  ok('a button of the pad, the same', g[1].pad.atk[0] === 0 && g[1].pad.dash.length > 0 && !g[1].pad.dash.includes(0) && /was Dash/.test(g[0]), [g[0], g[1].pad]); // prettier-ignore
  const t = await p.evaluate(() => {
    $('[data-k=dev_touch]').click();
    $('.setbind[data-bind="touch.0"]').click();
    const said = $('#setsaid').textContent;
    $('.setbind[data-bind="touch.2"]').click();
    const o = __ets.store.get().opt.setGlass,
      drawn = $$('.setphone button').map((q) => q.textContent);
    return [said, $('#setsaid').textContent, o, drawn, $('#t-atk').dataset.seat, $('#t-da').dataset.seat];
  });
  ok('two buttons on the glass change places, and the drawing with them', t[2].join() === 'dash,guard,atk,tech' && t[3][0] === 'Dash' && t[4] === '2' && t[5] === '0' && /changed places/.test(t[1]), t); // prettier-ignore
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await freeze(p, 1);
  await helpers(p);
  const r = await p.evaluate(() => {
    const G = __ets,
      o = [G.I.binds.kb.guard[0], G.I.binds.pad.atk[0], $('#t-atk').dataset.seat];
    document.body.dataset.dev = 'touch';
    G.goto(0, 1);
    adv(3, null, false);
    const at = (i) => $('#' + i).getBoundingClientRect();
    o.push(at('t-da').width > at('t-atk').width, at('t-da').right > at('t-atk').right);
    document.body.dataset.dev = 'kb';
    G.toTitle();
    adv(60, null, false);
    G.menu.open('options', null, 'keys');
    for (const d of ['kb', 'pad', 'touch']) {
      $(`[data-k=dev_${d}]`).click();
      $('#keyr').click();
      $('#mn-ask .yes').click();
    }
    const q = G.store.get().opt;
    return [...o, JSON.stringify(q.keys.kb) + JSON.stringify(q.keys.pad) === JSON.stringify(G.I.DEFAULT.kb) + JSON.stringify(G.I.DEFAULT.pad), q.setGlass, $('#t-atk').dataset.seat]; // prettier-ignore
  });
  ok('all three are there after a reload, and all three can be put back', r[0] === 'KeyJ' && r[1] === 0 && r[2] === '2' && r[3] && r[4] && r[5] && !r[6] && r[7] === '0', r); // prettier-ignore
}
if (part('how')) {
  for (const [name, save, want] of [
    ['somebody new', null, 4],
    ['somebody who has been home', MID, 7],
  ]) {
    const p = await get({ save });
    const r = await p.evaluate(async () => {
      const G = __ets,
        out = [];
      G.menu.open('how');
      for (const t of G.menu.tabs()) {
        G.menu.to(t.id);
        const n = {};
        for (let i = 0; i < 40; i++) {
          adv(20, null, i % 20 === 0);
          const b = G.menu.bout;
          if (!b) continue;
          if (!b.hk) ((b.hk = 1), (b.o.on = (v) => void (n[v.k] = (n[v.k] || 0) + 1)));
        }
        out.push([
          t.id,
          $('.sethow').textContent.length,
          $$('.setkey kbd')
            .map((q) => q.textContent)
            .join(),
          n,
        ]);
      }
      return out;
    });
    const did = Object.fromEntries(r.map((q) => [q[0], q[3]]));
    ok(`${name}: ${want} pages, each with one thing being done on it`, r.length === want && r.every((q) => q[1] > 20) && did.cut.hit > 5 && did.gold.parry > 1 && !did.gold.hurt && did.red.dash > 1 && !did.red.hurt && did.eat.bite >= 1 && (want < 5 || did.arts.tech > 2), did); // prettier-ignore
  }
  const p = await get({ save: MID });
  const r = await p.evaluate(async () => {
    const G = __ets,
      out = [];
    for (const [t, f] of [['cut', (R) => R.still], ['gold', (R) => !R.still && !R.red], ['red', (R) => R.red], ['eat', (R) => R.str === -1], ['arts', (R) => R.still]]) {
      G.menu.on || G.menu.open('how');
      G.menu.to(t);
      $('#how-try').click();
      adv(140, null, false);
      out.push([t, G.mode, !!G.sets.yard.on, !!f(G.sim.R)]);
      $('#dril').lastChild.click();
      adv(140, null, false);
      out.push([G.mode, G.panel, G.menu.top && G.menu.top.id, G.menu.tab]);
    }
    // the button that is in your hands
    document.body.dataset.dev = 'pad';
    return out;
  }); // prettier-ignore
  ok('Try it is the yard, set out for that, and back is the page you were on', r.every((q, i) => (i % 2 ? q.join() === `title,menu,how,${r[i - 1][0]}` : q[1] === 'fight' && q[2] && q[3])), r); // prettier-ignore
}
if (part('yard')) {
  const p = await get({ save: FULL, every: 8 }); // how they move is somebody else's business (test/hit.mjs)
  // everybody, one after another. A minute of each is not needed: long enough for whatever they do to have been done
  const list = await p.evaluate(() => [...__ets.sets.yard.masters(), ...__ets.sets.yard.small()]);
  const before = await p.evaluate(() => {
    __ets.ship.look();
    __ets.ship.flush();
    return localStorage.getItem('eat-the-swordmasters.v1');
  });
  const bad = [];
  for (let i = 0; i < list.length; i += 12)
    bad.push(
      ...(await p.evaluate(
        (L) => {
          const G = __ets,
            Y = G.sets.yard,
            out = [];
          for (const k of L) {
            G.menu.open('practice');
            Object.assign(Y.o, { who: k, str: -1, speed: 1, still: 0, mortal: 0 });
            G.menu.draw();
            adv(20, null, false); // they are in the gap
            Y.go();
            adv(40, null, false);
            const s = G.sim,
              seen = {},
              e0 = s.emit;
            s.emit = function (n, d) {
              seen[n] = (seen[n] || 0) + 1;
              e0.call(this, n, d);
            };
            // walk up to them, and a cut now and then
            let i = 0;
            window.__etsBot = (s) => {
              const p = s.p,
                e = s.enemies[0] || p,
                d = Math.hypot(e.x - p.x, e.z - p.z) || 1,
                go = d > 2.4 ? 1 : 0;
              i++;
              return { mx: (go * (e.x - p.x)) / d, mz: (go * (e.z - p.z)) / d, atk: i % 130 === 9, tech: i === 300 };
            };
            adv(420, null, false);
            window.__etsBot = null;
            const did = (seen.wind || 0) + (seen.strike || 0) + (seen.glint || 0) + (seen.wyawn || 0); // one of them is asleep
            if (!G.sets.yard.on || G.mode !== 'fight' || !did || G.sim.p.hp !== G.sim.p.max || (s.tape && s.tape.on)) out.push([k, G.mode, did, G.sim.p.hp, G.sim.state]); // prettier-ignore
            $('#dril').lastChild.click();
            adv(70, null, false);
            if (G.mode !== 'title') out.push([k, 'did not come back', G.mode]);
          }
          return out;
        },
        list.slice(i, i + 12),
      )),
    );
  ok(`everybody there is to ask, ${list.length} of them, does something and hurts nobody`, list.length > 40 && !bad.length, bad.slice(0, 6)); // prettier-ignore
  const after = await p.evaluate(() => [localStorage.getItem('eat-the-swordmasters.v1'), localStorage.getItem('eat-the-swordmasters.book'), !!__ets.ring.last]); // prettier-ignore
  ok('and nothing of it is written down: no save, no book, no fight to watch', after[0] === before && !after[1] && !after[2], after.slice(1)); // prettier-ignore
  // stopped in front of a master, off to practise against them, and back to the same moment. Then it goes on
  const h = await get({ save: FULL });
  const w = await h.evaluate(() => {
    const G = __ets,
      esc = () => (window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })), adv(20, null, false)),
      snap = () => JSON.stringify([G.sim.t, G.sim.p.x, G.sim.p.z, G.sim.p.hp, G.sim.enemies.map((e) => [e.k, e.x, e.z, e.hp, e.st]), G.run.floor, G.run.room]); // prettier-ignore
    G.goto(0, 3, [], ['reed', 'toad', 'thread', 'lamp', 'first']);
    adv(60, null, false);
    G.endIntro();
    adv(120, null, false);
    const was = snap(),
      o = [];
    esc();
    $('#menu [data-k=yard]').click();
    adv(5, null, false);
    $('#yd-go').click();
    adv(120, null, false);
    o.push(G.ring.on && G.ring.on.k, G.sim.enemies[0].k);
    esc();
    $('#yd-out').click();
    adv(160, null, false);
    o.push(G.at, snap() === was);
    $('#b-res').click();
    adv(30, null, false);
    o.push(G.at, snap() !== was);
    return o;
  });
  ok('stop, practise against whoever it is, come back to the same moment, and go on', JSON.stringify(w) === '["drill","reed","held",true,null,true]', w); // prettier-ignore
}
if (part('ways')) {
  const p = await get({ save: FULL, every: 5 });
  // being hurt, if you ask for it
  const r = await p.evaluate(() => {
    const G = __ets,
      Y = G.sets.yard,
      o = {};
    G.menu.open('practice');
    Object.assign(Y.o, { who: 'reed', str: 0, mortal: 1 });
    Y.go();
    adv(60, null, false);
    let low = 100,
      fell = 0;
    adv(6000, () => {
      low = Math.min(low, G.sim.p.hp);
      if (G.sim.p.st === 'dead') fell = 1;
    }, false); // prettier-ignore
    Object.assign(o, { low, fell, up: G.sim.p.hp > 0 && G.mode === 'fight' && !!Y.on });
    // the strip along the bottom, and what is on it
    const e = G.sim.enemies[0];
    G.sim.hurt(e, 21, 0, 0, 'heavy');
    adv(2, null, false);
    o.said = $('#coach u').textContent;
    o.deaths = (G.store.get().led.deeds || {}).died;
    // stop, change who it is, and carry on
    key('Escape');
    adv(2, null, false);
    o.stop = [G.panel, G.menu.top.id];
    G.menu.to('who');
    $('[data-k=w_toad]').click();
    $('#yd-go').click();
    adv(90, null, false);
    o.now = [G.mode, G.sim.enemies[0].k];
    Y.leave();
    adv(80, null, false);
    return o;
  });
  ok('you can be hurt if you want to be, and get up again', r.fell && r.low <= 0 && r.up && r.deaths === FULL.led.deeds.died, r);
  ok('what the last cut was, stopping, and somebody else', /21/.test(r.said) && r.stop.join() === 'menu,practice' && r.now.join() === 'fight,toad', r); // prettier-ignore
  // from the middle of a hunt, and back to the same moment of it
  const h = await p.evaluate(() => {
    const G = __ets;
    G.goto(1, 1);
    adv(200, null, false);
    G.sim.p.hp = 61;
    const S = G.sim,
      was = [S.p.hp, S.enemies.length, S.enemies[0].x, S.gt, G.world.key].join();
    dispatchEvent(new Event('blur'));
    adv(2, null, false);
    G.menu.open('how', null, 'gold');
    $('#how-try').click();
    adv(300, null, false);
    const there = [G.mode, !!G.sets.yard.on, G.sim !== S];
    $('#dril').lastChild.click();
    adv(90, null, false);
    const back = [G.menu.top.id, G.sim === S, [S.p.hp, S.enemies.length, S.enemies[0].x, S.gt, G.world.key].join() === was];
    G.menu.back();
    adv(2, null, false);
    const pause = G.at;
    $('#b-res').click();
    adv(40, null, false);
    return { there, back, pause, on: G.mode, went: S.gt > +was.split(',')[3] && G.sim === S };
  });
  ok('out of the middle of a hunt, and back to the same moment', h.there.join() === 'fight,true,true' && h.back.join() === 'how,true,true' && h.pause === 'held' && h.on === 'fight' && h.went, h); // prettier-ignore
  // from the shore, and back to where you were standing
  const s = await p.evaluate(() => {
    const G = __ets;
    G.home({ from: 'left' });
    adv(90, null, false);
    // once there and back first: whoever is on the shore is looked up the first time, and that is written down
    G.menu.open('practice');
    G.sets.yard.go();
    adv(60, null, false);
    G.sets.yard.leave();
    adv(80, null, false);
    const save = () => ((G.ship.t = 0), localStorage.getItem('eat-the-swordmasters.v1')),
      a = save(),
      at = [G.sim.p.x, G.sim.p.z];
    G.menu.open('practice');
    G.sets.yard.go();
    adv(200, null, false);
    G.sets.yard.leave();
    adv(80, null, false);
    // whatever is different, by name
    const z = save(),
      diff = (x, y, k) => (JSON.stringify(x) === JSON.stringify(y) ? [] : x && y && typeof x === 'object' && typeof y === 'object' ? [...new Set([...Object.keys(x), ...Object.keys(y)])].flatMap((q) => diff(x[q], y[q], k + '.' + q)) : [k]); // prettier-ignore
    return [G.mode, Math.hypot(G.sim.p.x - at[0], G.sim.p.z - at[1]) < 0.4, a === z, ...diff(JSON.parse(a), JSON.parse(z), '')];
  });
  ok('and off the shore, and back to where you stood, with the save as it was', s.slice(0, 3).join() === 'shore,true,true', s);
  const no = await p.evaluate(() => {
    const G = __ets;
    G.goto(0, 1);
    adv(30, null, false);
    G.run.road = {};
    G.menu.open('practice');
    G.sets.yard.go();
    const r = [G.sets.yard.on, $('#yd-go').classList.contains('no')];
    G.run.road = null;
    return r;
  });
  ok('not from somewhere it could not put back', !no[0] && no[1], no);
}
if (part('books')) {
  for (const [name, save, got, tabs] of [
    ['fresh', null, 0, 1],
    ['middling', MID, 2, 5],
    ['full', FULL, 20, 5],
    ['damaged', BROKEN, 0, 1],
  ]) {
    const p = await get({ save });
    const r = await p.evaluate(() => {
      const G = __ets;
      G.ship.look();
      G.menu.open('marks');
      adv(10, null, false);
      const n = $$('.setst0'),
        o = { n: n.length, on: n.filter((q) => q.classList.contains('on')).length, first: $('.setwall .nu') && $('.setwall').firstChild.classList.contains('nu') }; // prettier-ignore
      n.forEach((q) => q.click());
      G.menu.back();
      G.menu.open('marks');
      o.again = $$('.nu').length; // they are only new once
      G.menu.back();
      G.menu.open('records');
      o.tabs = G.menu.tabs().map((q) => q.id);
      o.text = '';
      for (const t of o.tabs) {
        G.menu.to(t);
        adv(10, null, false);
        $$('#mn-b button').forEach((q) => (q.focus(), adv(6, null, false)));
        o.text += $('#mn-b').innerText + '\n';
      }
      o.w = $$('.setbar u').map((q) => parseFloat(q.style.width));
      G.menu.back();
      return o;
    });
    ok(`${name}: ${got ? 'at least ' + got : 'no'} marks up, and all 64 have a place`, r.n === MARKS.length && (got ? r.on >= got && r.first : !r.on) && !r.again, [r.n, r.on]); // prettier-ignore
    ok(`${name}: ${tabs} page${tabs > 1 ? 's' : ''} of records, and nothing on them that has not happened`, r.tabs.length === tabs && !/NaN|undefined|Infinity|null/.test(r.text) && !/(^|\n)0(\n|$)/.test(r.text) && r.w.every((v) => v > 0 && v <= 100), [r.tabs, r.text.slice(0, 160)]); // prettier-ignore
  }
  // and it is written down as it happens
  const p = await get({ save: MID });
  const r = await p.evaluate(() => {
    const G = __ets;
    G.goto(0, 3, [], ['reed', 'toad', 'thread', 'lamp', 'first']);
    adv(60, null, false);
    G.endIntro();
    adv(120, null, false);
    const s = G.sim,
      e = s.enemies[0];
    s.p.hp = 3;
    e.dmgK = 99;
    for (let i = 0; i < 40 && s.p.st !== 'dead'; i++) adv(60, null, false);
    const by = G.store.get().led.setrec;
    adv(200, null, false);
    $('#b-retry').click();
    adv(120, null, false);
    if (G.panel === 'minfo') G.endIntro();
    adv(150, null, false);
    G.sim.p.hp = 100;
    const m = G.sim.enemies[0];
    m.hp = 1;
    G.sim.hurt(m, 50, 0, 0, 'cut');
    adv(20, null, false);
    G.home({ from: 'left' });
    adv(90, null, false);
    // it is added up when the next one begins
    G.toTitle();
    adv(60, null, false);
    $('#b-new').click();
    adv(30, null, false);
    $('#fr-go').click();
    adv(30, null, false);
    $('#mn-ask').hidden || [...$$('#mn-ask button')].pop().click(); // yes, leave that one
    adv(60, null, false);
    return [by && by.by, G.store.get().led.setrec];
  });
  ok('who it was that got you, how quickly they went, and how far up it was', r[0] && r[0].reed && r[0].reed[0] + r[0].reed[1] === 1 && r[1].quick.reed > 1 && r[1].log.length === 1 && r[1].log[0][0] === 1 && r[1].log[0][3] === 1, r); // prettier-ignore
}
if (part('cards')) {
  // each panel you choose from, by each way of choosing. go(): bring it up. was(): what choosing did
  const PANELS = {
    reward: ['G.goto(0, 1); adv(40, null, false); G.sim.enemies = []; G.forge.reward()', '#rw .pick', 'Object.keys(G.sim.p.mut).length'], // prettier-ignore
    doors: ["G.goto(0, 1); adv(40, null, false); G.sim.enemies = []; G.run.room = 2; G.unfold.has = () => true; G.doors()", '#dr .pick', "G.mode === 'wipe' ? 1 : 0"], // prettier-ignore
    meet: ["G.goto(0, 1); adv(40, null, false); G.meet('elder')", '#mt-o .opt', "G.panel === 'meet' ? 0 : 1"],
    choice: ["G.goto(0, 3, [], ['reed', 'toad', 'thread', 'lamp', 'first']); adv(60, null, false); G.endIntro(); adv(30, null, false); G.sim.enemies[0].hp = 1; G.sim.hurt(G.sim.enemies[0], 50, 0, 0, 'cut'); for (let i = 0; i < 60 && G.panel !== 'choice'; i++) adv(10, null, false)", '#choice .big:not([hidden])', 'G.run.eaten.length + G.run.spared.length'], // prettier-ignore
    // the last room before a master: anywhere else, what came of it is read on the next page
    cards: ["G.goto(0, 2); adv(40, null, false); G.meet('elder'); $('#mt-o .opt').click(); G.tale.finish()", '#card-b', "G.panel === 'cards' && $('#card-t').textContent === 'Someone your own shape' ? 0 : 1"], // prettier-ignore
    fuse: ["G.goto(0, 1); adv(40, null, false); G.sim.enemies = []; G.forge.reveal(Object.keys(G.forge.FUSE)[0])", '#fu-b', "G.panel === 'fuse' ? 0 : 1"], // prettier-ignore
    minfo: ["G.goto(0, 3, [], ['reed', 'toad', 'thread', 'lamp', 'first']); for (let i = 0; i < 20 && G.panel !== 'minfo'; i++) adv(5, null, false)", null, "G.mode === 'fight' ? 1 : 0"], // prettier-ignore
  };
  for (const how of ['mouse', 'keys', 'pad', 'touch']) {
    const p = await get({ save: MID, viewport: how === 'touch' ? { width: 390, height: 844 } : { width: 1000, height: 620 }, ...(how === 'touch' ? { hasTouch: true, isMobile: true } : {}) }), // prettier-ignore
      bad = [];
    if (how === 'pad') await p.evaluate(() => pads());
    const press = async (sel, late) => {
      if (how === 'mouse' || how === 'touch') {
        await settle(p);
        const r = await p.evaluate((s) => {
          const e = (s && $$(s).filter((q) => q.offsetParent)[0]) || document.body,
            q = e.getBoundingClientRect();
          return [q.x + Math.min(q.width / 2, 120), q.y + q.height / 2, q.width, q.height];
        }, sel);
        if (sel && (r[2] < 44 || r[3] < 44)) bad.push([sel, 'is too small', r[3]]);
        how === 'mouse' ? await p.mouse.click(r[0], r[1]) : await p.touchscreen.tap(r[0], r[1]);
      } else {
        if (sel && !late) await p.waitForTimeout(90);
        await p.evaluate((k) => (k ? tap(0) : key('Enter')), how === 'pad');
        if (how === 'keys') await p.keyboard.press('Enter');
      }
    };
    for (const [id, [go, sel, was]] of Object.entries(PANELS)) {
      const see = () => p.evaluate(`(() => { const G = __ets; return [G.panel, ${was}] })()`);
      // the clock stops as it comes up, so that however slow this machine is the first press is a hasty one
      await p.evaluate(`(() => { const G = __ets; ${go}; adv(1, null, false); const t = performance.now(); window.clock = performance.now.bind(performance); performance.now = () => t; })()`); // prettier-ignore
      const a = await see();
      if (a[0] !== id) {
        await p.evaluate(() => (performance.now = clock));
        bad.push([id, 'did not come up', a]);
        continue;
      }
      if (sel && id !== 'cards') {
        // somebody still hammering at whatever they were hammering at has not chosen anything
        await press(sel, 1);
        await p.evaluate(() => adv(2, null, false));
        const m = await see();
        if (id !== 'minfo' && m[1] !== a[1]) bad.push([id, 'was chosen by accident', m]);
      }
      await p.evaluate(() => (performance.now = clock));
      await p.waitForTimeout(420);
      await p.evaluate(() => adv(50, null, false));
      await press(sel);
      // it is in two halves first, and then it has happened
      const cut = await p.evaluate(() => $$('.halfword').filter((q) => getComputedStyle(q).position === 'fixed' && getComputedStyle(q).clipPath !== 'none').length); // prettier-ignore
      if (['reward', 'doors', 'meet', 'choice'].includes(id) && cut !== 2) bad.push([id, 'was not cut', cut]);
      await p.evaluate(() => adv(20, null, false));
      // there may be another line to it
      for (let i = 0; i < 4 && id === 'cards' && (await see())[1] === a[1]; i++) (await press(sel), await p.evaluate(() => adv(4, null, false))); // prettier-ignore
      const z = await see();
      if (!(z[1] > a[1])) bad.push([id, 'was not chosen', a, z]);
      await p.evaluate(() => adv(20, null, false));
      const left = await p.evaluate(() => $$('.halfword,.chosen').length);
      if (left) bad.push([id, 'left bits of itself about', left]);
    }
    ok(`by ${how}: all seven panels, none of them by accident`, !bad.length, bad.slice(0, 5));
  }
  // you, with it already grown, and yourself again afterwards
  const p = await get({ save: MID, viewport: { width: 1000, height: 620 } });
  const r = await p.evaluate(() => {
    const G = __ets;
    G.goto(0, 1);
    adv(40, null, false);
    G.sim.enemies = [];
    const me = G.you,
      seen = new Set();
    G.forge.reward();
    adv(4, null, false);
    let worst = 0;
    for (const q of $$('#rw .pick')) {
      q.focus();
      const t = performance.now();
      adv(14, null, false);
      worst = Math.max(worst, performance.now() - t);
      seen.add(G.you);
    }
    const others = [...seen].filter((q) => q !== me).length,
      first = $$('#rw .pick')[0];
    first.click();
    const same = G.you === me;
    adv(200, null, false);
    // and if they go home in the middle of it
    G.goto(0, 1);
    adv(40, null, false);
    G.sim.enemies = [];
    G.forge.reward();
    adv(30, null, false);
    G.home({ from: 'left' });
    adv(120, null, false);
    return [others, same, Math.round(worst), G.mode, G.scene.children.filter((q) => q === me.g).length];
  });
  ok('you are shown with each of them grown, and it is still you afterwards', r[0] >= 2 && r[1] && r[3] === 'shore' && !r[4], r);
}
if (part('fits')) {
  // every page of every one of them, at four sizes and with the words as big as they go: nothing off the side, everything big enough to press and to read
  const bad = [];
  for (const [w, h, text] of [[1280, 720, 1], [390, 844, 1], [740, 360, 1], [1920, 1080, 1], [390, 844, 1.36], [740, 360, 1.36]]) {
    const touch = w < 1000,
      p = await get({ save: { ...FULL, opt: { text, still: 1 } }, viewport: { width: w, height: h }, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
    bad.push(
      ...(await p.evaluate(([tag, touch]) => {
        const G = __ets,
          out = [],
          look = (id, sel) => {
            document.getAnimations().forEach((a) => a.effect.getTiming().iterations !== Infinity && a.finish());
            for (const e of $$(sel + ' button,' + sel + ' input')) {
              if (!e.offsetParent || e.closest('#mn-tabs,#mn-f,.setkeys,.setmouse,.setpad,.setphone')) continue; // two that slide, and four that are drawings: what they do is in the list as well
              const r = e.getBoundingClientRect();
              if (r.left < -14 || r.right > innerWidth + 14) out.push([tag, id, 'off the side', e.textContent.slice(0, 20) || e.id, Math.round(r.right)]);
              if (r.height < 43.5) out.push([tag, id, 'too small', e.textContent.slice(0, 20) || e.id, Math.round(r.height)]);
            }
            for (const e of $$(sel + ' *'))
              if (!e.children.length && e.textContent.trim() && e.offsetParent && !e.closest('svg') && parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1) < 12.9)
                out.push([tag, id, 'cannot be read', e.textContent.slice(0, 20), getComputedStyle(e).fontSize]);
          };
        if (touch) document.body.dataset.dev = 'touch';
        for (const s of ['options', 'how', 'practice', 'marks', 'records']) {
          G.menu.open(s);
          const T = G.menu.tabs();
          for (const t of T.length ? T : [{ id: null }]) {
            if (t.id) G.menu.to(t.id);
            adv(3, null, false);
            look(s + ' ' + t.id, '#menu');
            if (t.id === 'keys') for (const d of ['kb', 'pad', 'touch']) ($(`[data-k=dev_${d}]`).click(), look('keys ' + d, '#menu'));
          }
          G.menu.back();
        }
        G.goto(0, 1);
        adv(20, null, false);
        G.sim.enemies = [];
        G.forge.grow(['long', 'barbs', 'hot']);
        G.forge.reward();
        adv(3, null, false);
        look('reward', '#reward');
        G.unfold.has = () => true;
        G.run.room = 2;
        G.doors();
        adv(3, null, false);
        look('doors', '#doors');
        G.meet('elder');
        G.tale.finish();
        adv(3, null, false);
        look('meet', '#meet');
        G.menu.open('practice');
        return out;
      }, [`${w}x${h}${text > 1 ? ' large' : ''}`, touch])),
    );
  } // prettier-ignore
  ok('every page, four sizes, and the largest words: nothing off the side, too small to press or to read', !bad.length, bad.slice(0, 8)); // prettier-ignore
  void until;
}
await done(b);
