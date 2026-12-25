// The first two hours: the lesson, help, one voice, thumbs, the map of the shore, and large words on small screens.
// node test/first.mjs            PART=lesson,touch for some of it: help coach map | lesson air | touch | shore fits
//
// Five people, a minute at a time, and what each of them made us change. A bot is not a person, but each of these is played below by one.
//   Nan, 62, a phone held upright, has never played anything like this. Reads each card. Puts her thumb where she wants to go and taps: nothing.
//     So a hand moves on the glass until she slides hers. Presses Cut from across the sand: nothing. So the first word is Walk, and it stands still.
//     "Parry" means nothing to her, and a third of a second is no time to find a button. So the first blow stops in the air, with the button lit,
//     until she has found it. She will hold it down for ever after: that blocks most of it, so it is allowed.
//   Dev, 28, keyboard and mouse, plays everything. Mashes through the cards and presses every key at once. Wants to be fighting inside a minute, so
//     nothing in the lesson waits for a timer: it goes on the moment a thing is done.
//   A girl of eleven, a laptop with no mouse, hands on the arrows. "Left click or J" is no use to her: J is under the hand that is walking. So Z X C
//     cut, parry and dash as well, and once she has used the arrows those are the ones we name.
//   Sam, 35, a pad, on the sofa, reading from three metres. One line, the picture of the button, nothing in the corners he has not met.
//   Jo, 40, one thumb, holding a baby. Slides to walk, taps to cut, taps as gold lands to parry, flicks to dash. Only the art keeps a button.
import { launch, open, ok, done, part } from './lib.mjs';
import { Sim } from '../src/sim.js';
import { ease } from '../src/run.js';
import { help, learn, remember, TOP, ROOMS } from '../src/firsthand.js';
import { run } from './bot.mjs';
import { Watch, NOTES } from '../src/firstcoach.js';
import * as P from '../src/firstplots.js';
import { ENEMIES, MASTERS } from '../src/data.js';

if (part('help')) {
  ok('nobody who does not fall is helped', help(0, 0) === 0 && help(0, 1) < 0.25 && help(0, 3) > 0.5 && help(0, 9) === 1);
  let c = 0;
  for (let i = 0; i < 12; i++) c = learn(c, 4, 0.5, i % 4 === 3);
  const hard = c;
  for (let i = 0; i < 24; i++) c = learn(c, 0, 0.9, i % 4 === 3);
  ok('what is learned about somebody is kept, has a limit, and is given back', hard === TOP && c === 0, [hard, c]);
  ok(
    'rubbish is somebody new',
    [NaN, 'x', -4, null].every((v) => learn(v, 0, 1) === 0),
  );
  ok(
    'whoever sent you home is remembered, and forgotten again one good day at a time',
    remember(0, 4, 'left') === 4 &&
      remember(4, 0, 'won', 0.9) === 3 &&
      remember(3, 0, 'won', 0.2) === 3 &&
      remember(0, 0, 'won') === 0 &&
      remember('x', 0, 'left') === 0,
  );
  // whole lives, everything remembered: nobody gets the better of a clumsy person ten times any more
  const LIFE = { poor: [4, 5], first: [3, 7] },
    out = {};
  for (const sk in LIFE) {
    const most = [];
    for (let i = 0; i < 3; i++) {
      const by = {},
        F = {};
      let carry = 0;
      for (let h = 0; h < 6; h++) {
        const r = run(sk, 'swim', 900 + i * 50 + h, { fed: LIFE[sk][0], carry, by });
        carry = r.st.carry || 0;
        r.log.forEach((l) => !l.win && MASTERS[l.rm] && l.rm !== 'pell' && (F[l.rm] = (F[l.rm] || 0) + 1));
      }
      most.push(Math.max(0, ...Object.values(F)));
    }
    out[sk] = most;
  }
  ok(
    'in six hunts, no one master gets the better of them more than a few times',
    Object.keys(LIFE).every((sk) => out[sk].reduce((a, b) => a + b, 0) / 3 <= LIFE[sk][1]),
    out,
  );
  // the blow lands exactly when the glint ends, however much help there is
  let late = 0,
    n = 0;
  const T = {};
  for (const h of [0, 0.3, 1])
    for (const k of ['reed', 'cook', 'puppet', 'lamp', 'first']) {
      const s = new Sim({ seed: 5 });
      ease(s, 0, 1, 0);
      s.firstH = h;
      s.startMaster(k, 2);
      T[h] = s.glint;
      let at = null;
      for (let i = 0; i < 60 * 25; i++) {
        s.p.hp = s.p.max;
        s.step({ mx: 0, mz: 0, aim: null });
        for (const v of s.ev) {
          if (v.k === 'glint') at = s.gt;
          if (v.k === 'strike' && at != null) (n++, (late += Math.abs(s.gt - at - s.glint) > 0.035));
        }
        s.ev.length = 0;
      }
    }
  ok('every blow still lands at the end of its glint', n > 100 && !late, [n, late]);
  ok('and with all the help there is that is a third longer', Math.abs(T[1] / T[0] - 1.34) < 0.01, T);
  ok('no help is the same fight as ever, where there are no circles', (() => {
    const run = (f) => {
      const s = new Sim({ seed: 9 });
      f(s);
      s.startMaster('reed', 1);
      for (let i = 0; i < 900; i++) s.step({ mx: Math.sin(i / 30), mz: 0, aim: null, atk: i % 20 === 0 });
      return JSON.stringify([s.p.x, s.p.hp, s.enemies[0].hp, s.seed]);
    };
    return run(() => {}) === run((s) => ease(s, 0, 1, 0));
  })()); // prettier-ignore
  ok(
    'the first rooms are made of people there are, and red comes from somebody slow',
    ROOMS.flat(3).every((k) => ENEMIES[k]) && ROOMS[0][2][0].join() === 'shell',
  );
}
if (part('coach')) {
  // somebody who stands still, somebody who only cuts, somebody who parries
  const live = (press, sec = 40, seen = {}) => {
    const s = new Sim({ seed: 3 }),
      w = new Watch(seen),
      out = [];
    s.startMaster('reed', 0);
    for (let i = 0; i < 60 * sec; i++) {
      s.p.hp = s.p.max;
      const inp = { mx: 0, mz: 0, aim: null, ...press(s, i) };
      s.step(inp);
      for (const v of s.ev) w.event(v, s);
      s.ev = [];
      const q = w.step(s, inp);
      if (q) out.push(q.id);
      // held: they do as they are shown
      if (q && q.now && press.learns)
        s.step({ mx: 0, mz: 0, aim: null, [{ gold: 'guardP', red: 'dash', eat: 'atk' }[q.id]]: true });
    }
    return out;
  };
  const still = live(() => ({}));
  ok(
    'somebody who only stands there is shown the parry, once or twice and no more',
    still.filter((k) => k === 'gold').length >= 1 && still.every((k) => still.filter((q) => q === k).length <= 2),
    still,
  );
  const mash = live((s, i) => (i % 14 ? { mx: 0, mz: -0.3 } : { atk: true }));
  ok('somebody who only cuts is told why it hits back', mash.includes('greed') || mash.includes('gold'), mash);
  const good = live((s) => {
    const e = s.enemies[0],
      p = s.p,
      near = e.st === 'glint' && s.glint - e.t < 0.1;
    return { mx: Math.sign(e.x - p.x) * 0.5, mz: Math.sign(e.z - p.z) * 0.5, guardP: near && !e.atk.s.red, dash: near && e.atk.s.red, atk: e.st === 'broken' || e.st === 'rec' };
  }); // prettier-ignore
  ok('somebody who can do it is told nothing', !good.some((k) => ['gold', 'red', 'eat', 'early'].includes(k)), good);
  ok(
    'and what has been said is not said again another day',
    !live(() => ({}), 30, Object.fromEntries(Object.keys(NOTES).map((k) => [k, 2]))).length,
  );
}
if (part('map')) {
  const all = Object.keys(P.HOMES);
  ok('everybody who can live here has somewhere to', Object.keys(MASTERS).every((k) => P.HOMES[k] && P.QUARTERS[P.HOMES[k][0]]));
  for (const shape of ['wide', 'tall']) {
    const small = P.lay(shape, []),
      big = P.lay(shape, all);
    ok(`${shape}: the island is only as big as it needs to be`, big.rx * big.rz > small.rx * small.rz * 1.6 && P.lay(shape, ['reed', 'cook']).rx < small.rx + 1, [small.rx, small.rz, big.rx, big.rz]);
    const out = [],
      close = [];
    for (let m = 0; m < 300; m++) {
      const K = all.filter((_, i) => m === 0 || Math.sin(m * 9.1 + i * 7.7) > 0),
        L = P.lay(shape, K);
      for (const k of K) {
        const e = P.edge(L, ...L[k]);
        if (e > (['rest', 'raft', 'house', 'reed', 'clock'].includes(k) ? 1.45 : 1.02)) out.push(k + e.toFixed(2));
      }
      if (P.edge(L, ...L.stair) > 1.02) out.push('stair');
    }
    for (const a of all) for (const b of all) if (a < b && Math.hypot(P.LAY[shape][a][0] - P.LAY[shape][b][0], P.LAY[shape][a][1] - P.LAY[shape][b][1]) < 2.6) close.push(a + b);
    ok(`${shape}: nobody is out at sea, whoever else is here`, !out.length, [...new Set(out)].slice(0, 6));
    ok(`${shape}: nobody is on top of anybody`, !close.length, close);
    // thirty things ask for a place, and none is on another, in the water or on a path
    const S = { tall: shape === 'tall', L: big, solid: all.map((k) => ({ x: big[k][0], z: big[k][1], r: 1 })), free: [], actors: [], ways: P.paths(big, shape, new Set(Object.keys(P.QUARTERS))) },
      got = Array.from({ length: 30 }, (_, i) => [...P.place(S, 't' + i, { in: Object.keys(P.QUARTERS)[i % 8], r: 0.6 + (i % 3) * 0.3 }), 0.6 + (i % 3) * 0.3]);
    let clash = 0;
    got.forEach(([x, z, r], i) => {
      if (P.edge(big, x, z) > 1) clash++;
      got.forEach(([a, b, q], j) => j > i && Math.hypot(a - x, b - z) < r + q && clash++);
    });
    ok(`${shape}: thirty more things find room`, !clash, clash);
  }
} // prettier-ignore

let b = null;
const page = async (o) => open((b ||= await launch()), { every: 1, ...o });
const PEOPLE = {
  nan: { w: 390, h: 844, touch: 1, slow: 50, wrong: 1, sees: 0.47 },
  dev: { w: 1280, h: 720, mash: 1, sees: 0.45 },
  arrows: { w: 1280, h: 720, keys: { atk: 'KeyZ', guard: 'KeyX', dash: 'KeyC', tech: 'KeyV', u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight' }, slow: 25, sees: 0.46 },
  sam: { w: 1280, h: 720, pad: 1, slow: 15, sees: 0.45 },
  jo: { w: 390, h: 844, touch: 1, one: 1, slow: 30, sees: 0.46 },
}; // prettier-ignore
// what is said in capitals has somewhere of its own to be: not on top of what a master has left, nor of you, at any size of anything
if (part('said')) {
  const bad = [];
  for (const [w, h, touch, text, setHud] of [[390, 844, 1, 1, 1], [390, 844, 1, 1.36, 1], [360, 640, 1, 1, 1.5], [844, 390, 1, 1, 1], [667, 375, 1, 1.36, 1], [768, 1024, 1, 1.36, 1], [1024, 768, 1, 1, 1.5], [1280, 720, 0, 1, 1], [1000, 600, 0, 1.36, 1]]) {
    const p = await page({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, save: { tutDone: 1, opt: { text, setHud } } });
    const r = await p.evaluate((touch) => {
      const G = __ets,
        $ = (s) => document.querySelector(s),
        R = (s) => $(s).getBoundingClientRect(),
        over = (a, b) => a.width && b.width && a.left < b.right && b.left < a.right && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      if (touch) dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 2, clientY: 2 }));
      G.goto(0, 3, [], ['toad', 'cook', 'thread', 'moth', 'first']);
      adv(200, null, false);
      G.endIntro();
      adv(60);
      const out = [];
      for (const [a, b, low] of [['The second lesson', '', 'low '], ['The second lesson', '', ''], ['Crossed', 'Cut just after a dash', ''], ['Crossed', 'Cut just after a dash', 'low ']]) {
        $('#ban').className = low + 'on';
        $('#ban-a').textContent = a;
        $('#ban-b').textContent = b;
        $('#ban-b').hidden = !b;
        document.getAnimations().forEach((q) => q.effect.getTiming().iterations !== Infinity && q.finish());
        for (const s of ['#boss-n', '#boss .b', '#boss .s', '#hp', '#t-pause', '#prog', '#tech-n']) if ([R('#ban-a'), ...(b ? [R('#ban-b')] : [])].some((q) => over(q, R(s)))) out.push(low + a + ' ' + s);
      }
      return $('#boss').classList.contains('on') ? out : ['no master'];
    }, touch);
    if (r.length) bad.push([w, h, text, setHud, ...r]);
  }
  ok('what is said in capitals is never on top of anybody’s health', !bad.length, bad);
} // prettier-ignore
// whatever they do in it, there is always something left to do it to: the one to eat can die another way, and the last two before any art is let out
if (part('stuck')) {
  const p = await page();
  const r = await p.evaluate(() => {
    const G = __ets,
      k = () => document.body.dataset.tut,
      left = () => G.sim.enemies.filter((e) => e.st !== 'dead'),
      wait = (f, n) => {
        for (let i = 0; i < n && !f(); i++) adv(1, null, false);
        return f();
      },
      press = (c) => (key(c), adv(1, null, false), key(c, true)),
      kill = () => left().forEach((e) => G.sim.hurt(e, 1e6, 0, 0, 'tech'));
    document.querySelector('#b-new').click();
    adv(60);
    for (let i = 0; i < 12 && G.panel === 'cards'; i++) (G.tale.finish(), document.querySelector('#card-b').click(), adv(4));
    adv(60);
    const near = () => left()[0] && Object.assign(G.sim.p, { x: left()[0].x, z: left()[0].z + 1.3 });
    let n = 0;
    while (+k() < 5 && n++ < 3600) {
      const e = left()[0],
        s = +k();
      if (e && s === 0) near();
      if (e && (s === 1 || s === 4) && n % 12 === 0) (near(), press('KeyJ'));
      if (e && s === 2 && e.st === 'glint' && G.sim.glint - e.t < 0.06) press('KeyK');
      if (e && s === 3 && e.st === 'glint' && G.sim.glint - e.t < 0.08) (key('KeyD'), press('Space'), key('KeyD', true));
      adv(1, null, false);
    }
    const out = { at: k() };
    kill();
    out.gone = left().length;
    out.back = wait(() => left()[0] && left()[0].st === 'broken', 240);
    for (let i = 0; i < 40 && k() === '5'; i++) (near(), press('KeyJ'), adv(12, null, false));
    out.on = wait(() => k() === '6', 120);
    adv(30, null, false);
    kill();
    out.none = left().length;
    out.two = wait(() => left().length === 2, 240);
    press('KeyQ');
    adv(40, null, false);
    kill();
    out.end = wait(() => k() == null, 400);
    return out;
  });
  ok('nobody is left alone in the lesson with something still to do', r.at === '5' && !r.gone && r.back && r.on && !r.none && r.two && r.end, r); // prettier-ignore
}
if (part('lesson'))
  for (const [who, h] of Object.entries(PEOPLE)) {
    const p = await page({ viewport: { width: h.w, height: h.h }, hasTouch: !!h.touch, isMobile: !!h.touch, save: h.one ? { opt: { hand: 'one' } } : null }); // prettier-ignore
    const r = await p.evaluate(async (h) => {
      const G = __ets,
        $ = (s) => document.querySelector(s),
        pe = (el, t, x, y, id) => (typeof el === 'string' ? $(el) : el).dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })),
        K = h.keys || { atk: 'KeyJ', guard: 'KeyK', dash: 'Space', tech: 'KeyQ', u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD' },
        BT = { atk: '#t-atk', guard: '#t-gd', dash: '#t-da', tech: '#t-te' },
        PB = { atk: 2, guard: 5, dash: 0, tech: 3 },
        gp = { index: 0, connected: true, id: 'xbox', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      if (h.pad) navigator.getGamepads = () => [gp];
      if (h.touch) dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 2, clientY: 2 }));
      const X = innerWidth * (h.one ? 0.5 : 0.22), Y = innerHeight - 130;
      let down = 0, T = 0;
      const step = (n = 1) => (adv(n, null, false), (T += n));
      const held = {};
      const go = (x, z) => {
        const l = Math.hypot(x, z);
        if (h.pad) return void ((gp.axes[0] = l ? x / l : 0), (gp.axes[1] = l ? z / l : 0));
        if (h.touch) {
          if (l && !down) (pe('#pad', 'pointerdown', X, Y, 7), (down = 1));
          if (l) pe('#pad', 'pointermove', X + (x / l) * 44, Y + (z / l) * 44, 7);
          if (!l && down) (pe('#pad', 'pointerup', X, Y, 7), (down = 0));
          return;
        }
        for (const [k, on] of [['l', x < -0.4], ['r', x > 0.4], ['u', z < -0.4], ['d', z > 0.4]]) if (!!held[k] !== on) ((held[k] = on), key(K[k], !on));
      };
      const press = (a) => {
        if (h.pad) {
          gp.buttons[PB[a]].pressed = true; step(2); gp.buttons[PB[a]].pressed = false; return step(1);
        }
        if (h.one && a !== 'tech') {
          go(0, 0);
          const t = performance.now();
          pe('#pad', 'pointerdown', 200, 500, 11);
          if (a === 'dash') pe('#pad', 'pointermove', 260, 500, 11);
          pe('#pad', 'pointerup', a === 'dash' ? 260 : 200, 500, 11);
          void t;
          return step(1);
        }
        if (h.touch) {
          const q = $(BT[a]).getBoundingClientRect();
          pe(BT[a], 'pointerdown', q.x + 20, q.y + 20, 9); step(2); pe(BT[a], 'pointerup', q.x + 20, q.y + 20, 9); return;
        }
        key(K[a]); step(1); key(K[a], true);
      };
      const words = [], seen = new Set();
      let chip = '';
      $('#b-new').click(); step(60);
      for (let i = 0; i < 12 && G.panel === 'cards'; i++) (G.tale.finish(), $('#card-b').click(), step(4));
      step(60);
      const T0 = T, at = {};
      let last = -1, shown = 0, over = 0;
      while (document.body.dataset.tut != null && T - T0 < 60 * 150) {
        const k = +document.body.dataset.tut, e = G.sim.enemies.find((q) => q.st !== 'dead'), q = G.sim.p, now = document.body.dataset.now;
        if (k !== last) ((at[k] = Math.round((T - T0) / 6) / 10), (last = k));
        const t = $('#tip-t').textContent;
        if (!seen.has(t)) (seen.add(t), words.push(t));
        if ($('#tip-k').textContent) chip = $('#tip-k').textContent;
        if ($('#tip').classList.contains('on') && $('#ban').classList.contains('on')) over++;
        if (now) {
          shown++;
          go(0, 0);
          step(h.slow || 4);
          if (!document.body.dataset.now) continue;
          if (h.wrong && shown === 1) (press('atk'), step(10)); // the button she knows
          press(now);
          continue;
        }
        const d = e ? Math.hypot(e.x - q.x, e.z - q.z) : 0;
        if (k === 2 || k === 3) {
          go(0, 0);
          // sees: seconds from the flash of the sword to a finger on the button. Nearly all of the long glint the lesson gives
          if (e && e.st === 'glint' && e.t > h.sees) press(k === 2 ? 'guard' : 'dash'); else step(1);
          if (h.mash && T % 40 < 2) press('atk');
          continue;
        }
        if (e && d > 1.9) go(e.x - q.x, e.z - q.z); else go(0, 0);
        step(h.mash ? 5 : 12);
        if (k) press(k === 6 && (T >> 3) % 3 === 0 ? 'tech' : 'atk');
      }
      go(0, 0);
      step(90);
      return { at, T: (T - T0) / 60, words, shown, chip, over, mode: G.mode, tut: G.store.get().tutDone, floor: G.run && G.run.floor, foes: G.sim.enemies.length, seat: G.run && G.run.seats[0], gt: G.run && G.run.firstW };
    }, h); // prettier-ignore
    ok(
      `${who} gets through the lesson, and straight into the first room`,
      r.tut === 1 && r.mode === 'fight' && r.floor === 0 && r.seat === 'reed',
      r,
    );
    ok(`${who}: under a minute and a half, and hardly any reading`, r.T < 90 && r.words.join(' ').split(/\s+/).length < 60, [
      r.T,
      r.words.join(' ').split(/\s+/).length,
    ]);
    if (who === 'nan') ok('the first gold and the first red wait for her', r.shown >= 2 && !r.chip, [r.shown, r.chip]);
    if (who === 'arrows') ok('the keys that are named are the ones under her hand', r.chip === 'V', r.chip);
    ok(`${who}: nothing else speaks meanwhile`, !r.over, r.over);
  }
if (part('air')) {
  const p = await page({ save: { tutDone: 1 }, viewport: { width: 640, height: 360 } }),
    r = await p.evaluate(() => {
      const G = __ets,
        $ = (s) => document.querySelector(s),
        on = () => ['#ban', '#tip', '#fed', '#mk'].filter((q) => $(q).className.split(' ').includes('on')).length;
      G.goto(0, 0);
      adv(200, null, false);
      const A = G.first.air,
        said = [];
      let most = 0;
      for (const k of ['ban', 'fed', 'mk'])
        for (let i = 0; i < 2; i++) A.put(k, k + i, 1.2, () => ($('#' + k).classList.add('on'), said.push(k + i)), () => $('#' + k).classList.remove('on'));
      G.first.tell('', 'Something to be told', 1.5);
      for (let i = 0; i < 700; i++) (G.sim.p.hp = 100, adv(1, null, false), (most = Math.max(most, on())));
      A.put('ban', 'late', 1, () => said.push('late'), () => {}, 2);
      return { most, said };
    }); // prettier-ignore
  ok('two messages never speak at once', r.most === 1, r);
  ok(
    'they all get their turn, and what cannot wait does not',
    ['fed0', 'fed1', 'mk0', 'mk1'].every((k) => r.said.includes(k)) && r.said.at(-1) === 'late',
    r.said,
  );
}
if (part('touch'))
  for (const [w, h] of [[390, 844], [740, 360]]) {
    for (const hand of ['right', 'left', 'one']) {
      const p = await page({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, save: { tutDone: 1, opt: { hand } } });
      const r = await p.evaluate(async (hand) => {
        const G = __ets, $ = (s) => document.querySelector(s), o = { bad: [] },
          pe = (el, t, x, y, id) => el.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
        dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 2, clientY: 2 }));
        G.goto(0, 0);
        adv(120, null, false);
        const B = ['#t-atk', '#t-gd', '#t-da', '#t-te'].map((s) => $(s)).filter((e) => e.offsetParent),
          R = B.map((e) => e.getBoundingClientRect());
        o.n = B.length;
        // a thumb that holds the phone by its corner reaches about this far
        const cx = hand === 'left' ? 0 : innerWidth, cy = innerHeight;
        R.forEach((q, i) => {
          if (q.width < 60) o.bad.push(['small', B[i].id, q.width]);
          const d = Math.hypot(q.x + q.width / 2 - cx, q.y + q.height / 2 - cy);
          if (d > 262) o.bad.push(['far', B[i].id, d | 0]);
          if (q.right > innerWidth || q.bottom > innerHeight || q.x < 0) o.bad.push(['off', B[i].id]);
          R.forEach((s, j) => j > i && Math.hypot(q.x + q.width / 2 - s.x - s.width / 2, q.y + q.height / 2 - s.y - s.height / 2) < q.width / 2 + s.width / 2 + 4 && o.bad.push(['touching', B[i].id, B[j].id]));
        });
        // nothing that has to be read is under a thumb
        const under = [];
        for (let i = 0; i < 900; i++) {
          G.sim.p.hp = 100;
          G.I.inp.mx = Math.sin(i / 40);
          adv(1, () => 0, false);
          if (i % 30) continue;
          const v = G.shore.proj.call({ cam: G.cam }, G.sim.p.x, 0.8, G.sim.p.z);
          if (R.some((q) => Math.hypot(q.x + q.width / 2 - v[0], q.y + q.height / 2 - v[1]) < q.width / 2)) under.push(i);
        }
        o.under = under.length;
        const ev = {}, em = G.sim.emit;
        G.sim.emit = function (k, d) { ev[k] = (ev[k] || 0) + 1; em.call(this, k, d); };
        const calm = () => { G.sim.enemies.forEach((e) => ((e.cool = 99), (e.atk = null), (e.st = 'idle'))); G.sim.p.st = 'free'; G.sim.p.hp = 100; G.sim.p.dash = 1; adv(40, null, false); };
        calm();
        if (hand !== 'one') {
          // a thumb that lands just beside Parry
          const q = $('#t-gd').getBoundingClientRect(), x = hand === 'left' ? q.right + 9 : q.x - 9;
          pe($('#free'), 'pointerdown', x, q.y + q.height / 2, 5); adv(3, null, false); pe($('#free'), 'pointerup', x, q.y + q.height / 2, 5); adv(3, null, false);
          o.near = [ev.guard || 0, ev.swing || 0];
          calm();
        } else {
          const tap = (dx = 0) => { pe($('#pad'), 'pointerdown', 180, 200, 5); if (dx) pe($('#pad'), 'pointermove', 180 + dx, 200, 5); pe($('#pad'), 'pointerup', 180 + dx, 200, 5); };
          tap(); adv(3, null, false); o.cut = ev.swing || 0; calm();
          tap(60); adv(3, null, false); o.dash = ev.dash || 0; calm();
          // and one that is a parry, because something gold is on its way, pressed as somebody would: a moment after it is seen
          let got = 0;
          for (let n = 0; n < 6; n++) {
            const e = G.sim.enemies.find((q) => q.st !== 'dead');
            Object.assign(G.sim.p, { x: e.x, z: e.z + 1.7, inv: 0 });
            G.sim.enemies.forEach((q) => q !== e && (q.st = 'dead'));
            const b0 = ev.parry || 0;
            G.sim.begin(e, e.d.strings[0]);
            for (let i = 0; i < 80 && !(e.st === 'glint' && e.t > 0.12); i++) adv(1, null, false);
            tap(); adv(40, null, false);
            got += (ev.parry || 0) > b0; calm();
          }
          o.parry = got;
        }
        return o;
      }, hand); // prettier-ignore
      ok(`${w}x${h} ${hand}: buttons are big enough, apart, and in reach of the thumb that presses them`, !r.bad.length && r.n === (hand === 'one' ? 1 : 4), r.bad);
      ok(`${w}x${h} ${hand}: you are never under a thumb`, r.under <= 1, r.under);
      if (hand === 'one') ok(`${w}x${h} one thumb: a tap cuts, a flick dashes, and a tap when gold is coming parries`, r.cut && r.dash && r.parry >= 5, r);
      else ok(`${w}x${h} ${hand}: just beside Parry is Parry, not a cut`, r.near[0] === 1 && !r.near[1], r.near);
    }
  } // prettier-ignore
const ALL = Object.keys(MASTERS).filter((k) => !['nobody', 'rest'].includes(k)),
  everybody = { tutDone: 1, ends: { between: 1, eater: 1, school: 1 }, led: { blades: ['drowned', 'needle', 'penance', 'pair', 'wick'], m: Object.fromEntries(ALL.map((k) => [k, { ate: 0, spared: 3 }])), road: { n: 3, done: 1 }, pace: { v: 1, rooms: 200, homes: 30, open: {}, all: 3, last: -1 }, deeds: { hunt: 30, won: 9 } }, shore: { home: Object.fromEntries(ALL.map((k) => [k, 1])), student: 'taught', day: 4 } }; // prettier-ignore
if (part('shore'))
  for (const [w, h] of [[390, 844], [740, 360], [1280, 720]]) {
    const p = await page({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800, save: everybody });
    const r = await p.evaluate(async () => {
      const G = __ets, o = { stuck: [], far: [] };
      G.home({ from: 'new' });
      adv(120, null, false);
      const S = G.shore, L0 = S.L, L = S.things.filter((t) => !t.id.startsWith('blade_') && !t.id.startsWith('way_'));
      o.n = L.length;
      o.home = S.actors.length;
      for (const t of L) {
        if (G.panel) (G.shore.say0 ? S.skip() : document.querySelector('.panel.on .btn')?.click(), adv(30, null, false));
        if (!S.on) break;
        S.goal = null;
        const use = t.use; let used = 0;
        t.use = () => (used = 1); // only whether you get there
        S.about.walk(t);
        let n = 0;
        while (!used && S.near !== t && S.goal && n < 1300) (adv(5, null, false), (n += 5));
        t.use = use;
        if (!used && S.near !== t) o.stuck.push(t.id);
        if (n > 900) o.far.push([t.id, n]);
      }
      S.goal = null; // the last of them has been walked to, and would be spoken to
      if (S.say0) S.skip();
      const q = S.about;
      q.open();
      o.list = document.querySelectorAll('.heldgo .gob').length;
      o.small = [...document.querySelectorAll('.heldgo .gob')].filter((e) => e.offsetHeight < 43).length;
      G.menu.back();
      // the picture follows you
      Object.assign(G.sim.p, { x: 0, z: L0.stair[1] + 3 });
      adv(200, null, false);
      o.rest = S.actors.filter((a) => !a.w.visible).length;
      Object.assign(G.sim.p, { x: S.L.clay[0] + 1.5, z: S.L.clay[1] + 1.5 });
      adv(200, null, false);
      const v = S.proj(G.sim.p.x, 0.8, G.sim.p.z);
      o.seen = v[0] > 20 && v[0] < innerWidth - 20 && v[1] > 20 && v[1] < innerHeight - 20;
      const u = document.querySelector('#sh-up').getBoundingClientRect();
      o.up = u.x >= 0 && u.right <= innerWidth + 1 && u.y >= 0;
      document.querySelector('#sh-up').click();
      let n = 0;
      while (S.on && n < 1500) (adv(5, null, false), (n += 5));
      o.left = !S.on || ['tides', 'talk', 'shask'].includes(G.at) ? n : 'still there'; // or somebody has something to say before you go
      return o;
    }); // prettier-ignore
    ok(`${w}x${h}: everybody and everything can be walked to from the list`, r.n > 25 && !r.stuck.length && !r.far.length, r);
    ok(`${w}x${h}: the list has them all, big enough to press`, r.list > 25 && !r.small, [r.list, r.small]);
    ok(`${w}x${h}: the picture goes with you, and whoever is out of it rests`, r.seen && r.rest > 3, [r.seen, r.rest]);
    ok(`${w}x${h}: the way up is always in the picture, and pressing it goes there`, r.up && r.left !== 'still there', [r.up, r.left]);
  } // prettier-ignore
if (part('fits'))
  for (const [w, h] of [
    [390, 844],
    [740, 360],
  ]) {
    const p = await page({
      viewport: { width: w, height: h },
      hasTouch: true,
      isMobile: true,
      save: { tutDone: 1, opt: { text: 1.36 } },
    });
    const r = await p.evaluate(async () => {
      const G = __ets, $ = (s) => document.querySelector(s), bad = [],
        wait = (ms) => new Promise((r) => setTimeout(r, ms)),
        look = (n, L) => {
          document.getAnimations().forEach((a) => a.effect && a.effect.getTiming().iterations !== Infinity && a.finish());
          for (const s of L) for (const e of document.querySelectorAll(s)) {
            if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
            const q = e.getBoundingClientRect();
            let sc = e.parentElement;
            while (sc && !(/auto|scroll/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 2)) sc = sc.parentElement; // it can be scrolled to
            if (!q.width) continue;
            if (q.x < -1 || q.right > innerWidth + 1) bad.push([n, s, 'side', q.x | 0, q.right | 0]);
            if (!sc && (q.y < -1 || q.bottom > innerHeight + 1)) bad.push([n, s, 'end', q.y | 0, q.bottom | 0]);
          }
        };
      dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 2, clientY: 2 }));
      G.goto(0, 0); adv(150, null, false);
      G.first.tell('', 'It was ready for that. Let it swing first, then cut', 9); adv(40, null, false); await wait(320);
      look('told', ['#tip', '#vit', '#t-pause']);
      G.first.air.clear(); G.redo(); adv(90, null, false);
      G.sim.enemies.forEach((e) => ((e.st = 'dead'), (e.t = 9)));
      G.forge.reward(); adv(30, null, false); await wait(260);
      look('grow', ['#reward h2', '#rw .pick']);
      G.run.room = 1; G.doors(); adv(30, null, false); await wait(260);
      look('doors', ['#doors h2', '#dr .pick']);
      G.goto(0, 3, [], ['reed', 'cook', 'puppet', 'lamp', 'first']); adv(170, null, false); G.tale.finish(); await wait(400);
      look('master', ['#mi-n', '#mi-e', '#mi-l p']);
      G.endIntro(); adv(60, null, false); await wait(320);
      look('fight', ['#boss', '#vit', '#t-atk']);
      const a = $('#boss').getBoundingClientRect(), v = $('#vit').getBoundingClientRect(), z = $('#t-pause').getBoundingClientRect();
      const hit = (a, b) => a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.bottom - 1 && b.y < a.bottom - 1;
      if (hit(a, v)) bad.push(['fight', 'your health is under theirs']);
      if (hit(a, z) || hit(v, z)) bad.push(['fight', 'the pause button is on top of something']);
      G.sim.fell(G.sim.enemies[0], 0); adv(200, null, false); G.tale.finish(); adv(20, null, false); await wait(260);
      look('choice', ['#choice .q', '#ch-eat', '#ch-sp']);
      return bad;
    }); // prettier-ignore
    ok(`${w}x${h}: the largest words fit, from the first room to the first master`, !r.length, r.slice(0, 6));
  }
await done(b);
