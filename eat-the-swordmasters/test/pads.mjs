// A pad, all of it (src/padread.js, input.js, padways.js, menupad.js). No real one has ever been plugged into this: every one here is made up, the way browsers
// say they hand them over.
//   edges    a trigger that hovers, a press while the page is resting, something still held when a page opens, going from one device to another
//   lost     it goes away in the middle of a fight, and comes back; or something else is used instead
//   odd      pads that do not say where anything is, showing one, a stick that does not lie in the middle, buttons after the sixteenth, windows that may not look
//   layouts  every ready-made way has everything, and wins a fight
//   page     the whole of Controls, with a pad and nothing else, at four sizes with the largest words. page2 is the other two of them
//   two      two of them
// PART=edges,lost node test/pads.mjs
import { build } from 'esbuild';
import { launch, open, ok, done, part } from './lib.mjs';
import { PadRead, Teach, ASK, mapOf, cleanMaps } from '../src/padread.js';
import { WAYS } from '../src/padways.js';
const F = { dead: 0.2, full: 0.9, trig: 0.4 },
  raw = (id, nb, na, mapping = 'standard') => ({ id, index: 0, connected: true, mapping, axes: Array(na).fill(0), buttons: Array.from({ length: nb }, () => ({ pressed: false, value: 0 })) }), // prettier-ignore
  XID = 'Xbox 360 Controller (XInput STANDARD GAMEPAD)';
// in the page: gp is the pad, or as many as there are in PADS. hold(i, v) keeps a button down, let(i) lets go, tap(i) is both, a frame each. push(x, y) is
// the left stick. skew is how far the page's clock has been pushed on, so that nobody has to wait
const init = `(() => {
  const now = performance.now.bind(performance);
  window.skew = 0;
  performance.now = () => now() + skew;
  window.mk = (index, id, n = 17) => ({ index, id, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: n }, () => ({ pressed: false, value: 0 })), hum: 0, get vibrationActuator() { return { playEffect: () => (this.hum++, Promise.resolve()) }; } });
  window.gp = mk(0, '${XID}');
  window.PADS = [gp];
  navigator.getGamepads = () => PADS.map((g) => (g && g.connected ? g : null));
  window.hold = (i, v = 1, g = gp) => (g.buttons[i] = { pressed: v > 0.12, value: v });
  window.let_ = (i, g = gp) => hold(i, 0, g);
  window.tap = (i, g = gp) => (hold(i, 1, g), adv(1, null, false), let_(i, g), adv(1, null, false));
  window.push = (x, y, g = gp) => ((g.axes[0] = x), (g.axes[1] = y));
  window.$ = (s) => document.querySelector(s);
  window.$$ = (s) => [...document.querySelectorAll(s)];
  // somebody to stand there and do nothing
  window.calm = () => (__ets.sim.enemies.forEach((e) => Object.assign(e, { cool: 1e9, st: 'idle', t: 0, atk: null, z: -7, d: { ...e.d, strings: [], speed: 0 } })), (__ets.sim.p.inv = 1e9));
  window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
})()`;
const SAVE = { tutDone: 1, led: { blades: ['drowned', 'needle'], m: { reed: { ate: 1, spared: 1 } }, deeds: { hunt: 5, parry: 60, eat: 30 }, pace: { v: 1, rooms: 200, homes: 20, open: {}, all: 3, last: -1 } } }; // prettier-ignore
const needs = ['edges', 'lost', 'odd', 'layouts', 'page', 'page2', 'two'].some(part);
const b = needs && (await launch()),
  page = async (o = {}) => open(b, { init, save: SAVE, viewport: { width: 640, height: 360 }, ...o });

if (part('edges')) {
  // ---- the reading of it, by itself
  const g = raw(XID, 17, 4),
    r = new PadRead(g);
  let t = 0;
  const say = (v, n = 1) => {
    // a browser calls a trigger pressed long before anybody would
    g.buttons[7] = { pressed: v > 0.12, value: v };
    for (let i = 0; i < n; i++) r.read(g, null, F, (t += 16));
    return r.n[7] | 0;
  };
  const light = say(0.3, 5);
  for (const v of [0.41, 0.39, 0.42, 0.37, 0.4, 0.35, 0.44]) say(v);
  ok('a trigger that hovers where it counts is one press, and resting a finger on it is none', light === 0 && r.n[7] === 1, [
    light,
    r.n[7],
  ]);
  say(0.1);
  ok('and it is let go of, and pressed again', say(0.6) === 2);
  g.buttons[2] = { pressed: true, value: 0 };
  r.read(g, null, F, (t += 16));
  ok('a button that only says yes is pressed', r.b[2] && r.n[2] === 1);

  // ---- a page that is resting. The frames are ours to give, sixty a second
  const p = await page({ still: false });
  const naps = await p.evaluate(async () => {
    const G = __ets;
    let cb = null;
    window.requestAnimationFrame = (f) => ((cb = f), 1);
    for (let i = 0; i < 200 && !cb; i++) await wait(30);
    G.R.render = () => {};
    let c = performance.now() + 1e4,
      n = 0;
    const seen = [],
      poll = G.menu.frame.bind(G.menu);
    G.menu.frame = (dt, i) => {
      for (const k of ['ok', 'back', 'atk', 'pause']) if (i[k]) seen.push([k, n]);
      return poll(dt, i);
    };
    const run = (k) => {
        for (let i = 0; i < k; i++) (n++, cb((c += 1000 / 60)));
      },
      out = {};
    // on the title, left alone for the better part of a minute
    run(2400);
    out.title = [];
    for (let k = 0; k < 6; k++) {
      run(2000 + k);
      seen.length = 0;
      const at = n;
      hold(2); // it does nothing here, so the page stays as it is
      run(1);
      let_(2);
      run(8);
      out.title.push(seen.filter((q) => q[0] === 'atk').map((q) => q[1] - at)[0]);
    }
    // stopped in the middle of a fight, which rests four frames in five
    G.goto(0, 1);
    run(200);
    out.fight = [];
    for (let k = 0; k < 6; k++) {
      calm();
      tapWait(9);
      run(200 + k);
      out.at = G.at;
      seen.length = 0;
      const at = n;
      hold(1);
      run(1);
      let_(1);
      run(8);
      out.fight.push(seen.filter((q) => q[0] === 'back').map((q) => q[1] - at)[0]);
      run(40);
      if (G.panel) return { ...out, stuck: G.at };
    }
    function tapWait(i) {
      hold(i);
      run(2);
      let_(i);
      run(2);
    }
    return out;
  });
  ok('a press of one sixtieth is never lost while the page rests, and is heard at once', naps.title.every((x) => x === 1) && naps.fight.every((x) => x === 1) && naps.at === 'held', naps); // prettier-ignore

  // ---- something is still being held
  const q = await page();
  const h = await q.evaluate(() => {
    const G = __ets,
      out = {},
      at = () => document.activeElement.dataset.k || document.activeElement.id;
    tap(4);
    G.goto(0, 1);
    adv(100, null, false);
    calm();
    push(0, 1);
    hold(0);
    adv(30, null, false);
    G.held.pause();
    adv(2, null, false);
    out.first = at();
    for (let i = 0; i < 40; i++) (adv(1, null, false), (skew += 30));
    out.still = [G.at, at()];
    push(0, 0);
    let_(0);
    adv(2, null, false);
    push(0, 1);
    adv(2, null, false);
    out.moved = at();
    push(0, 0);
    adv(1, null, false);
    G.held.resume();
    adv(3, null, false);
    // the sword is up. Then a key is touched
    hold(5);
    adv(2, null, false);
    out.up = G.I.inp.guard;
    push(0.9, 0);
    adv(4, null, false);
    key('KeyW');
    adv(1, null, false);
    out.kb = [G.I.device, G.I.inp.guard];
    adv(20, null, false);
    out.kb2 = [G.I.device, G.I.inp.mx, G.I.inp.mz];
    key('KeyW', 1);
    adv(5, null, false);
    out.kb3 = [G.I.device, G.I.inp.mx];
    push(0, 0);
    let_(5);
    adv(2, null, false);
    push(0.9, 0);
    adv(2, null, false);
    out.pad = [G.I.device, G.I.inp.mx > 0.8];
    push(0, 0);
    adv(2, null, false);
    return out;
  });
  ok('what was held when a page opened moves nothing and picks nothing, until it is let go of', h.first === h.still[1] && h.still[0] === 'held' && h.moved !== h.first, h); // prettier-ignore
  ok('a key takes over from a pad that is still being held: the sword comes down, and the stick does not take it back until it is pushed again', h.up === true && h.kb.join() === 'kb,false' && h.kb2.join() === 'kb,0,-1' && h.kb3.join() === 'kb,0' && h.pad.join() === 'pad,true', h); // prettier-ignore
  // the button to the left of the middle
  const v = await q.evaluate(() => {
    const G = __ets,
      o = [];
    tap(8);
    o.push(G.at);
    tap(8);
    adv(2, null, false);
    o.push(String(G.at));
    G.home({ from: 'new' });
    for (let i = 0; i < 60 && !(G.mode === 'shore' && !G.panel); i++) (adv(5, null, false), G.shore.say0 && G.shore.skip(), G.panel === 'cards' && $('#card-b').click()); // prettier-ignore
    tap(8);
    o.push(G.at);
    tap(8);
    adv(2, null, false);
    o.push(String(G.at));
    tap(6);
    o.push(G.at);
    tap(1);
    o.push(String(G.at));
    return o;
  });
  ok('View: you, on the stair, and the stair, on the shore. Again, and it goes away. LT is still who is where', v.join() === 'heldyou,null,stairmap,null,heldgo,null', v); // prettier-ignore
  // four arts on the cross, and a flick of the other stick
  const a = await q.evaluate(() => {
    const G = __ets,
      o = [];
    G.goto(0, 1, ['reed', 'cook', 'abbot']);
    adv(100, null, false);
    calm();
    G.options.set('cpCross', 1);
    const p = G.sim.p;
    for (const i of [15, 13, 14, 12]) (tap(i), adv(2, null, false), o.push(p.techs.indexOf(p.tech)));
    const x = p.x;
    hold(15);
    adv(30, null, false);
    let_(15);
    o.push(Math.abs(p.x - x) < 0.05);
    G.options.set('cpOther', 1);
    let n = 0;
    const em = G.sim.emit;
    G.sim.emit = function (k, d) {
      if (k === 'dash') n++;
      em.call(this, k, d);
    };
    Object.assign(p, { x: 0, z: 0 });
    gp.axes[2] = -1;
    adv(60, null, false);
    o.push(n, p.x < -1);
    gp.axes[2] = 0;
    adv(40, null, false);
    gp.axes[3] = 1;
    adv(20, null, false);
    gp.axes[3] = 0;
    o.push(n);
    G.options.set('cpOther', 0);
    G.options.set('cpCross', 0);
    return o;
  });
  ok('the cross picks each of four arts and does not walk; the other stick dashes once for each flick, that way', a.join() === '1,2,3,0,true,1,true,2', a); // prettier-ignore
}

if (part('lost')) {
  const p = await page();
  const r = await p.evaluate(async () => {
    const G = __ets,
      out = {},
      fight = () => {
        gp.connected = true;
        gp.index = 0;
        push(0, 0);
        adv(2, null, false);
        tap(4);
        G.goto(0, 1);
        adv(100, null, false);
        calm();
      };
    fight();
    push(1, 0);
    hold(5);
    adv(10, null, false);
    gp.connected = false;
    let n = 0;
    while (n++ < 60 && G.at !== 'padgone') adv(1, null, false);
    const t = G.sim.t,
      x = G.sim.p.x;
    adv(120, null, false);
    out.stop = [n, G.at, G.sim.t === t, $('#mn-t').textContent, G.I.inp.guard];
    // it is back, with another number, and nobody has pressed anything
    Object.assign(gp, { index: 2, connected: true });
    push(0, 0);
    let_(5);
    adv(30, null, false);
    out.back = [G.at, $('#mn-b').textContent, G.sim.t === t];
    let did = 0;
    const em = G.sim.emit;
    G.sim.emit = function (k, d) {
      if (['swing', 'dash', 'guard', 'tech'].includes(k)) did++;
      em.call(this, k, d);
    };
    tap(0);
    adv(20, null, false);
    out.on = [String(G.at), G.sim.t > t, did, G.I.device];
    push(-1, 0);
    adv(20, null, false);
    out.walks = G.sim.p.x < x;
    push(0, 0);
    tap(2);
    out.cuts = did;
    // B says go on as well, and does not go back to the page underneath
    gp.connected = false;
    adv(20, null, false);
    gp.connected = true;
    adv(20, null, false);
    tap(1);
    adv(3, null, false);
    out.b = String(G.at);
    // or the keys
    fight();
    gp.connected = false;
    adv(20, null, false);
    out.k0 = G.at;
    adv(30, null, false);
    key('KeyW');
    adv(3, null, false);
    key('KeyW', 1);
    adv(3, null, false);
    out.k = [G.I.device, String(G.at)];
    adv(200, null, false);
    out.k2 = String(G.at);
    // or stay as it is, by Escape: the page there always is
    fight();
    gp.connected = false;
    adv(60, null, false);
    key('Escape');
    adv(2, null, false);
    out.esc = G.at;
    $('#b-res').click();
    adv(20, null, false);
    out.res = [String(G.at), G.I.device];
    // it was the keys all along, and the pad on the shelf has gone flat
    fight();
    key('KeyD');
    adv(5, null, false);
    gp.connected = false;
    adv(30, null, false);
    key('KeyD', 1);
    out.shelf = [String(G.at), G.I.device];
    // it goes while nothing is happening yet, and a fight begins without it
    fight();
    G.redo();
    gp.connected = false;
    adv(200, null, false);
    out.later = G.at;
    gp.connected = true;
    adv(20, null, false);
    tap(4);
    // in the practice yard, which has a page of its own for being stopped
    G.toTitle();
    adv(60, null, false);
    tap(4);
    G.sets.yard.show({ who: 'skit' });
    for (let i = 0; i < 90 && !(G.mode === 'fight' && !G.panel); i++) adv(5, null, false);
    gp.connected = false;
    adv(20, null, false);
    const y = [G.at];
    gp.connected = true;
    adv(20, null, false);
    tap(0);
    adv(3, null, false);
    out.yard = [...y, String(G.at), !!G.sets.yard.on];
    G.ring.leave();
    return out;
  });
  ok('it goes in the middle of a fight: everything stops within a sixth of a second, and says so', r.stop[0] < 12 && r.stop[1] === 'padgone' && r.stop[2] && /pad has gone/.test(r.stop[3]) && !r.stop[4], r.stop); // prettier-ignore
  ok('it is back with another number: it waits to be pressed, and that press is not a cut', r.back[0] === 'padgone' && /There it is/.test(r.back[1]) && r.back[2] && r.on.join() === 'null,true,0,pad' && r.walks && r.cuts === 1 && r.b === 'null', r); // prettier-ignore
  ok('in the practice yard as well', r.yard.join() === 'padgone,null,true', r.yard);
  ok('or somebody takes the keys, and it goes on and does not stop again', r.k0 === 'padgone' && r.k.join() === 'kb,null' && r.k2 === 'null', [r.k0, r.k, r.k2]); // prettier-ignore
  ok('Escape leaves it stopped, on the usual page', r.esc === 'held' && r.res.join() === 'null,kb', [r.esc, r.res]);
  ok('a pad that nobody was using can go when it likes', r.shelf.join() === 'null,kb', r.shelf);
  ok('and a fight that is about to begin without one does not', r.later === 'padgone', r.later);
  // somewhere it would be wrong to stop
  const w = await p.evaluate(async () => {
    const G = __ets,
      o = {};
    push(0, 0);
    G.toTitle();
    adv(60, null, false);
    G.home({ from: 'new' });
    for (let i = 0; i < 60 && !(G.mode === 'shore' && !G.panel); i++) (adv(5, null, false), G.shore.say0 && G.shore.skip(), G.panel === 'cards' && $('#card-b').click()); // prettier-ignore
    tap(4);
    gp.connected = false;
    adv(40, null, false);
    o.shore = [G.mode, String(G.at), $('#sh-s').textContent];
    gp.connected = true;
    adv(2, null, false);
    tap(4);
    // a menu
    G.menu.open('options', null, 'keys');
    adv(4, null, false);
    gp.connected = false;
    adv(40, null, false);
    o.menu = [G.at, $('#cp-is')?.textContent];
    gp.connected = true;
    adv(4, null, false);
    o.menu2 = $('#cp-is')?.textContent;
    G.menu.back();
    // watching something that happened before
    tap(4);
    G.goto(0, 1);
    for (let i = 0; i < 900 && G.at !== 'dead'; i++) (adv(10, null, false), (G.sim.p.hp = Math.min(G.sim.p.hp, 5)));
    const d = G.ring.last;
    G.toTitle();
    adv(60, null, false);
    G.ring.show.open(d, {});
    adv(20, null, false);
    tap(4);
    o.has = [G.mode, G.ring.on.k, G.I.device];
    gp.connected = false;
    let stopped = 0;
    const hold0 = G.ring.hold.bind(G.ring);
    G.ring.hold = () => (stopped++, hold0());
    adv(40, null, false);
    o.watch = [stopped, G.at !== 'padgone', G.ring.on.k];
    return o;
  });
  ok('on the shore it is only said; in a menu it is in the line at the top', w.shore[0] === 'shore' && w.shore[1] === 'null' && /pad has gone/i.test(w.shore[2]) && w.menu[0] === 'options' && /no pad/.test(w.menu[1]) && /Xbox 360/.test(w.menu2), w); // prettier-ignore
  ok('a replay is not stopped', w.has.join() === 'fight,watch,pad' && w.watch.join() === '0,true,watch', w);
}

if (part('odd')) {
  // ---- as Linux and a Mac are said to hand them over. [buttons, axes, what is touched, which button it is]
  const FF = '045e-028e-Microsoft X-Box 360 pad';
  const LAY = [
    ['Linux, by a wire', FF, 11, 8, { 2: -1, 5: -1 }, [['b', 0, 0], ['b', 3, 3], ['b', 5, 5], ['b', 6, 8], ['b', 7, 9], ['b', 9, 10], ['b', 10, 11], ['a', 2, 1, 6], ['a', 5, 1, 7], ['a', 7, -1, 12], ['a', 7, 1, 13], ['a', 6, -1, 14], ['a', 6, 1, 15]], [3, 4]], // prettier-ignore
    ['Linux, without', '045e-02fd-Xbox Wireless Controller', 15, 8, { 4: -1, 5: -1 }, [['b', 0, 0], ['b', 3, 2], ['b', 4, 3], ['b', 6, 4], ['b', 7, 5], ['b', 10, 8], ['b', 11, 9], ['a', 5, 1, 6], ['a', 4, 1, 7], ['a', 7, -1, 12]], [2, 3]], // prettier-ignore
    ['a Mac, by a wire', FF, 15, 6, { 2: -1, 5: -1 }, [['b', 0, 0], ['b', 8, 9], ['b', 9, 8], ['b', 6, 10], ['b', 11, 12], ['b', 14, 15], ['a', 2, 1, 6]], [3, 4]], // prettier-ignore
    ['a Mac, without', '45e-2fd-Xbox Wireless Controller', 17, 10, { 3: -1, 4: -1, 9: 1.2857 }, [['b', 3, 2], ['b', 6, 4], ['b', 11, 9], ['b', 13, 10], ['a', 4, 1, 6], ['a', 3, 1, 7], ['a', 9, -1, 12], ['a', 9, -0.4286, 15], ['a', 9, 0.1429, 13], ['a', 9, 0.7143, 14]], [2, 5]], // prettier-ignore
  ];
  for (const [name, id, nb, na, rest, L, [rx, ry]] of LAY) {
    const g = raw(id, nb, na, ''),
      M = mapOf(g, null),
      r = new PadRead(g),
      bad = [];
    let t = 0;
    const read = () => r.read(g, M, F, (t += 16)),
      down = () => r.b.flatMap((v, i) => (v ? [i] : []));
    // nothing has been touched, and every axis says 0 until it is
    read();
    if (down().length) bad.push(['before anything', down()]);
    for (const [a, v] of Object.entries(rest)) g.axes[a] = v;
    read();
    if (down().length) bad.push(['lying there', down()]);
    for (const [k, i, v, w] of L) {
      const want = k === 'b' ? v : w,
        was = k === 'a' && g.axes[i];
      k === 'b' ? (g.buttons[i] = { pressed: true, value: 1 }) : (g.axes[i] = v);
      read();
      if (down().join() !== String(want)) bad.push([k, i, v, 'is', down(), 'and not', want]);
      k === 'b' ? (g.buttons[i] = { pressed: false, value: 0 }) : (g.axes[i] = was);
      read();
    }
    g.axes[0] = 1;
    g.axes[rx] = -1;
    g.axes[ry] = 0;
    read();
    if (r.l.ox !== 1 || r.r.ox !== -1) bad.push(['sticks', r.l.ox, r.r.ox]);
    ok(`${name}: everything is where it is`, !bad.length, bad);
  }
  const hat = raw('45e-2fd-Xbox Wireless Controller', 17, 10, ''),
    hr = new PadRead(hat);
  Object.assign(hat.axes, { 3: -1, 4: -1, 9: -0.7143 });
  hr.read(hat, mapOf(hat, null), F, 1);
  ok('a cross on one axis: between two of them is both', hr.b[12] && hr.b[15] && !hr.b[13] && !hr.b[14]);
  // a stick that lies at 0.28, and then is used, and then lies there again
  const g = raw(XID, 17, 4),
    r = new PadRead(g);
  let t = 0;
  const lie = (x, n) => {
    for (let i = 0; i < n; i++) ((g.axes[0] = x + (i % 2) * 0.008), r.read(g, null, F, (t += 16)));
    return +r.l.ox.toFixed(3);
  };
  const d = [lie(0.28, 5), lie(0.28, 200), lie(1, 5), lie(-1, 5), lie(0.28, 5), lie(0, 5), r.t];
  ok('a stick that does not lie in the middle: it settles, and still goes all the way, both ways', d[0] > 0 && d[1] === 0 && d[2] === 1 && d[3] === -1 && d[4] === 0 && d[5] === 0, d); // prettier-ignore
  ok('spoilt notes about a pad are thrown away, and the rest kept', JSON.stringify(cleanMaps({ a: { 0: 3, 1: 'x', 6: [2, -1, 1], 7: [2, 1, 1], lx: [0, null, 1], zz: 4 }, b: 5, c: {} })) === '{"a":{"0":3,"6":[2,-1,1]}}' && cleanMaps('x') === null); // prettier-ignore

  // ---- showing it one that nobody has ever heard of: everything in the wrong place, the cross on one axis, triggers that lie at -1 and say 0 until touched
  const p = await page();
  const s = await p.evaluate(async (ASK) => {
    const G = __ets,
      O = G.options,
      out = { bad: [] };
    const W = mk(0, 'Generic USB Joystick', 14);
    W.mapping = '';
    W.axes = [0, 0, 0, 0, 0, 0, 3.2857]; // x y, trigger, x y, trigger, cross
    PADS[0] = W;
    const REST = { 2: -1, 5: -1 },
      // [button] or [axis, value]
      AT = { 0: [9], 1: [2], 2: [11], 3: [0], 4: [13], 5: [12], 6: [2, 1], 7: [5, 1], 8: [4], 9: [5], lx: [3, 1], ly: [4, 1], 10: null, rx: [1, 1], ry: [0, -1], 11: [7], 12: [6, -1], 15: [6, -0.4286], 13: [6, 0.1429], 14: [6, 0.7143] }, // prettier-ignore
      go = (n) => {
        for (let i = 0; i < n; i++) ((skew += 16), adv(1, null, false));
      },
      put = (k, on) => {
        const q = AT[k];
        if (q.length === 1) W.buttons[q[0]] = { pressed: on, value: +on };
        else W.axes[q[0]] = on ? q[1] : q[0] === 6 ? 3.2857 : (REST[q[0]] ?? 0);
      };
    window.put = put;
    window.go = go;
    G.menu.open('options', null, 'keys');
    $('[data-k=dev_pad]').click();
    go(3);
    out.said = $('#cp-is').textContent;
    W.buttons[9] = { pressed: true, value: 1 }; // still holding whatever opened it
    $('#cp-teach').click();
    go(30);
    W.buttons[9] = { pressed: false, value: 0 };
    go(30);
    out.waits = $('#mn-b .lead').textContent;
    for (const [k, t] of ASK) {
      if (G.at !== 'padteach') out.bad.push([k, 'gone']);
      if ($('#mn-b .lead').textContent !== t + '.') out.bad.push([k, $('#mn-b .lead').textContent]);
      if (AT[k] === null)
        go(640); // it has not got one. Wait
      else (put(k, 1), go(14), put(k, 0), go(16));
      if (out.bad.length) break;
    }
    go(4);
    out.at = G.at;
    out.map = O.maps() && O.maps()['Generic USB Joystick'];
    out.line = $('#cp-is')?.textContent;
    out.forget = !!$('[data-k=forget]');
    // and now it is a pad like any other
    const hits = {};
    for (const [k] of ASK) {
      if (AT[k] === null) continue;
      const r0 = G.I.padNow();
      put(k, 1);
      go(1);
      if (typeof k === 'number') hits[k] = r0.b.flatMap((v, i) => (v ? [i] : [])).join();
      else hits[k] = [r0.l.ox, r0.l.oy, r0.r.ox, r0.r.oy].join();
      put(k, 0);
      go(1);
      if (G.at !== 'options') (G.menu.open('options', null, 'keys'), $('[data-k=dev_pad]').click());
    }
    out.hits = hits;
    return out;
  }, ASK);
  const right = Object.entries(s.hits || {}).filter(([k, v]) => v !== ({ lx: '1,0,0,0', ly: '0,1,0,0', rx: '0,0,1,0', ry: '0,0,0,1' }[k] ?? k)); // prettier-ignore
  ok('a pad that will not say where anything is can be shown, one after another, by itself, and then it is all there', /does not say/.test(s.said) && /bottom one/.test(s.waits) && !s.bad.length && s.at === 'options' && !!s.map && s.map[10] === undefined && !/does not say/.test(s.line) && s.forget && !right.length, { ...s, right }); // prettier-ignore
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  const again = await p.evaluate(() => [Object.keys(__ets.options.maps() || {}), __ets.store.get().opt.cpMaps]);
  ok('and it is remembered', again[0].join() === 'Generic USB Joystick', again);

  // ---- a stick that lies to one side does not walk, and does not take anything away from the keyboard
  const q = await page();
  const w = await q.evaluate(() => {
    const G = __ets,
      go = (n) => {
        for (let i = 0; i < n; i++) ((skew += 16), adv(1, null, false));
      };
    push(0.3, 0.1);
    G.goto(0, 1);
    go(100);
    calm();
    key('KeyJ');
    go(2);
    key('KeyJ', 1);
    go(300);
    const o = [G.I.device];
    tap(4);
    const x = G.sim.p.x;
    go(240);
    o.push(G.I.device, +(G.sim.p.x - x).toFixed(2));
    push(1, 0);
    go(20);
    o.push(G.sim.p.x > x + 0.5);
    push(0, 0);
    return o;
  });
  ok('a stick that lies at 0.3: the keyboard keeps it, nobody walks, and it works when it is pushed', w[0] === 'kb' && w[1] === 'pad' && Math.abs(w[2]) < 0.4 && w[3], w); // prettier-ignore
  // ---- twenty buttons
  const x = await q.evaluate(async () => {
    const G = __ets,
      big = mk(0, 'Xbox Elite Wireless Controller', 21);
    window.gp = PADS[0] = big;
    G.toTitle();
    adv(60, null, false);
    tap(4);
    G.menu.open('options', null, 'keys');
    adv(2, null, false);
    $('[data-bind="pad.atk"]').click();
    await wait(220);
    tap(17);
    await wait(300);
    const said = $('#setsaid').textContent;
    $('[data-k="pad+dash"]').click();
    await wait(220);
    tap(18);
    await wait(300);
    const said2 = $('#setsaid').textContent;
    G.I.setBinds(JSON.parse(JSON.stringify(G.store.get().opt.keys)));
    G.menu.back();
    G.goto(0, 1);
    adv(100, null, false);
    calm();
    let n = {};
    const em = G.sim.emit;
    G.sim.emit = function (k, d) {
      n[k] = (n[k] || 0) + 1;
      em.call(this, k, d);
    };
    tap(17);
    adv(60, null, false);
    tap(18);
    return [said, said2, G.I.binds.pad.atk[0], G.I.binds.pad.dash.join(), n.swing, n.dash, $('#pz-k')?.textContent];
  });
  ok('Share and a paddle can be given something to do, are called what they are, and do it', /^Share is Cut now/.test(x[0]) && /^Paddle 1 is Dash now/.test(x[1]) && x[2] === 20 && x[3] === '0,21' && x[4] === 1 && x[5] === 1, x); // prettier-ignore
  // ---- a window that may not look
  for (const [how, f] of [['not allowed', 'navigator.getGamepads = () => { throw new DOMException("no", "SecurityError"); }'], ['not there', 'Object.defineProperty(navigator, "getGamepads", { value: undefined, configurable: true })']]) {
    const z = await page({ init: init + ';' + f });
    const m = await z.evaluate(async () => {
      const G = __ets;
      adv(5, null, false);
      G.menu.open('options', null, 'keys');
      $('[data-k=dev_pad]').click();
      adv(2, null, false);
      const a = $('#cp-is').textContent;
      $('[data-bind="pad.atk"]').click();
      const said = $('#setsaid').textContent;
      $('#cp-teach').click();
      adv(2, null, false);
      return [a, said, G.at];
    });
    ok(`looking for a pad is ${how}: it says so, and what to do`, /not allowed/.test(m[0]) && /window of its own/.test(m[0]) && /not allowed/.test(m[1]) && m[2] === 'options', m); // prettier-ignore
  } // prettier-ignore
}

if (part('layouts')) {
  const ALL = ['atk', 'guard', 'dash', 'tech', 'swap', 'pause', 'you'],
    HALF = { onlyleft: [4, 6, 8, 10, 12, 13, 14, 15], onlyright: [0, 1, 2, 3, 5, 7, 9, 11] };
  for (const w of WAYS) {
    const L = Object.values(w.b).flat(),
      bad = [];
    if (ALL.some((a) => !(w.b[a] || []).length) || Object.keys(w.b).length !== ALL.length) bad.push('something is missing');
    if (new Set(L).size !== L.length) bad.push('a button is there twice');
    if (HALF[w.id] && L.some((i) => !HALF[w.id].includes(i))) bad.push('it is on the other half');
    if (w.id === 'onlyleft' && (w.stick || !w.cpHalf)) bad.push('the stick, or the menus, are on the other half');
    if (w.id === 'onlyright' && !w.stick) bad.push('the stick is on the other half');
    ok(`${w.t}: everything is on it, once`, !bad.length, bad);
  }
  // the same bot as everywhere, with a pad in its hands: what it wants to do is the first button for that, held for three frames
  const js = await build({
    stdin: { contents: `import { bot, SKILL } from './bot.mjs'; window.mkbot = (s, seed) => { let q = seed; return bot(s, SKILL.good, () => ((q = (q * 16807) % 2147483647) / 2147483647)); };`, resolveDir: new URL('.', import.meta.url).pathname }, // prettier-ignore
    bundle: true, write: false, format: 'iife', define: { 'process.argv': '["","x"]' },
  }); // prettier-ignore
  const p = await page();
  await p.evaluate(js.outputFiles[0].text);
  for (const w of WAYS) {
    const r = await p.evaluate((w) => {
      const G = __ets,
        O = G.options;
      gp = PADS[0] = mk(0, gp.id);
      O.lay(w);
      tap(9);
      const out = { tries: 0, n: {} };
      while (out.tries++ < 4 && !out.won) {
        G.goto(0, 1);
        adv(60, null, false);
        const s = G.sim,
          em = s.emit,
          think = window.mkbot(s, 7 + out.tries),
          until = {};
        s.emit = function (k, d) {
          out.n[k] = (out.n[k] || 0) + 1;
          em.call(this, k, d);
        };
        let guard = false;
        for (let i = 0; i < 60 * 90 && !out.won; i++) {
          if (G.sim !== s || s.p.st === 'dead') break;
          const q = think(),
            ax = w.stick ? 2 : 0;
          if (!q) continue;
          gp.axes[ax] = q.mx || 0;
          gp.axes[ax + 1] = q.mz || 0;
          for (const [a, k] of [
            ['atk', 'atk'],
            ['dash', 'dash'],
            ['tech', 'tech'],
            ['guard', 'guardP'],
          ]) {
            const b = w.b[a][0];
            if (q[k] && !(until[a] > i)) (hold(b), (until[a] = i + 3));
            else if (until[a] <= i && !(a === 'guard' && q.guard)) let_(b);
          }
          adv(1, null, false);
          if (s.state === 'clear' || (G.mode !== 'fight' && G.mode !== 'wait')) out.won = s.p.st !== 'dead';
        }
        for (let i = 0; i < 17; i++) let_(i);
        gp.axes = [0, 0, 0, 0];
        out.hp = Math.round(s.p.hp);
      }
      // every action there is, by every button it has
      G.goto(0, 1, ['reed']);
      adv(100, null, false);
      calm();
      const p = G.sim.p,
        em = G.sim.emit;
      let last = {};
      G.sim.emit = function (k, d) {
        last[k] = 1;
        em.call(this, k, d);
      };
      out.dead = [];
      for (const [a, k] of [
        ['atk', 'swing'],
        ['guard', 'guard'],
        ['dash', 'dash'],
        ['tech', 'tech'],
      ])
        for (const b of w.b[a]) {
          Object.assign(p, { x: 0, z: 0, meter: 3, st: 'free' });
          last = {};
          tap(b);
          adv(50, null, false);
          if (!last[k]) out.dead.push([a, b]);
        }
      for (const b of w.b.swap) {
        const was = p.tech;
        tap(b);
        if (p.tech === was) out.dead.push(['swap', b]);
      }
      // stop, by its own button, and go down the page and back, by its own two
      tap(w.b.pause[0]);
      out.stop = G.at;
      const a = document.activeElement,
        ax = w.stick ? 2 : 0;
      gp.axes[ax + 1] = 1;
      adv(1, null, false);
      gp.axes[ax + 1] = 0;
      adv(2, null, false);
      out.moved = document.activeElement !== a;
      const yes = w.cpHalf ? 6 : 0,
        no = w.cpHalf ? 4 : 1;
      gp.axes[ax + 1] = -1;
      adv(1, null, false);
      gp.axes[ax + 1] = 0;
      adv(1, null, false);
      G.menu.open('options');
      adv(1, null, false);
      tap(w.cpHalf ? 15 : 5);
      out.tab = G.menu.tab;
      tap(no);
      out.back = G.at;
      tap(yes);
      adv(2, null, false);
      out.on = String(G.at);
      tap(w.b.you[0]);
      out.you = G.at;
      return out;
    }, w);
    ok(`${w.t}: a fight won with it, every button of it does what it says, and stopping, choosing, turning the page, going back and going on`, r.won && !r.dead.length && r.stop === 'held' && r.moved && r.tab === 'picture' && r.back === 'held' && r.on === 'null' && r.you === 'heldyou', { ...r, n: { swing: r.n.swing, guard: r.n.guard, parry: r.n.parry, dash: r.n.dash } }); // prettier-ignore
  }
}

const SIZES = [
  ...(part('page') ? [[1280, 720], [390, 844]] : []),
  ...(part('page2') ? [[740, 360], [1920, 1080]] : []),
]; // prettier-ignore
if (SIZES.length) {
  const text = 1.36;
  for (const [width, height] of SIZES) {
    const p = await page({ viewport: { width, height }, deviceScaleFactor: 0.5, save: { ...SAVE, opt: { text } } });
    const r = await p.evaluate(async () => {
      const G = __ets,
        out = { bad: [], seen: [] },
        at = () => document.activeElement,
        k = () => at().dataset.k || at().id || at().dataset.tab,
        O = G.options,
        box = $('#mn-b');
      // whatever is picked can be seen, and is not behind the picture that stays where it is
      const look = () => {
        document.getAnimations().forEach((a) => a.effect.getTiming().iterations !== Infinity && a.finish());
        const e = at();
        if (!e.closest('#mn-b')) return;
        if (G.sofa.off(e)) return; // the next is a long way down, so the page goes by first, to be read
        const q = e.getBoundingClientRect(),
          x = Math.min(innerWidth - 2, q.x + Math.min(q.width / 2, 30)),
          h = document.elementFromPoint(x, q.y + q.height / 2);
        if (!h || !(e === h || e.contains(h) || h.contains(e))) out.bad.push([k(), 'is behind', h && (h.className.baseVal ?? h.className) + ' ' + h.id, Math.round(q.y)]);
        if (q.left < -1 || q.right > innerWidth + 1) out.bad.push([k(), 'goes off the side']);
        if (q.height < 43.5 || q.width < 43.5) out.bad.push([k(), 'is too small', Math.round(q.width), Math.round(q.height)]);
        out.seen.includes(k()) || out.seen.push(k());
      };
      const press = async (i, ms = 0) => (tap(i), ms && (await wait(ms)), look()),
        // down to it, as somebody would: down, and along
        to = async (id, way = 13) => {
          for (let i = 0; i < 70 && k() !== id; i++) {
            const was = at(),
              e = document.querySelector(`#mn-b [data-k="${id}"], #mn-b #${CSS.escape(id)}`);
            if (!e) return out.bad.push(['there is no', id]);
            const a = at().getBoundingClientRect(),
              b = e.getBoundingClientRect(),
              dy = b.y + b.height / 2 - a.y - a.height / 2,
              dx = b.x + b.width / 2 - a.x - a.width / 2,
              slide = at().type === 'range';
            await press(Math.abs(dy) > 12 || slide ? (dy > 0 ? 13 : 12) : dx > 0 ? 15 : 14);
            // the page may be going by under it, and that takes a moment
            if (at() === was && !slide) (await wait(160), adv(1, null, false));
            if (at() === was && (slide || Math.abs(dy) <= 12)) await press(slide ? way : dx > 0 ? 15 : 14);
          }
          if (k() !== id) out.bad.push(['never got to', id, 'stopped at', k()]);
          return k() === id;
        };
      tap(4);
      G.menu.open('options');
      adv(3, null, false);
      await press(5);
      await press(5);
      out.tab = G.menu.tab;
      out.dev = $('[data-k=dev_pad]').getAttribute('aria-pressed');
      // each of the ready-made ones is drawn before it is taken
      const pic = () => $$('.setpad .b7 small, .setpad .b5 small, .setpad .b13 small').map((e) => e.textContent).join(); // prettier-ignore
      out.pics = [];
      for (const w of ['shoulders', 'triggers', 'left', 'onlyleft', 'onlyright']) (await to('way_' + w), out.pics.push(pic()), out.pics.push(G.I.binds.pad.atk[0])); // prettier-ignore
      await to('way_shoulders');
      await press(0);
      out.way = [G.I.binds.pad.atk.join(), $('[data-k=way_shoulders]').getAttribute('aria-pressed'), k(), $('#setsaid').textContent];
      // a second button for something, and off again
      await to('pad+swap');
      tap(0);
      await wait(200);
      adv(1, null, false);
      tap(10);
      await wait(280);
      adv(1, null, false);
      look();
      out.second = [G.I.binds.pad.swap.join(), k()];
      tap(0);
      await wait(200);
      adv(1, null, false);
      tap(10);
      await wait(280);
      out.off = G.I.binds.pad.swap.join();
      // the first one, and somebody else had it
      await to('pad.tech');
      tap(0);
      await wait(200);
      adv(1, null, false);
      tap(5);
      await wait(280);
      adv(1, null, false);
      out.swap = [G.I.binds.pad.tech[0], G.I.binds.pad.atk[0], $('#setsaid').textContent, G.menu.tab];
      // every other line there is
      const o = () => G.store.get().opt;
      await to('cpDead');
      const d0 = o().cpDead;
      await press(15);
      await press(15);
      out.dead = [d0, o().cpDead, G.I.feel.dead];
      push(0.27, 0);
      adv(3, null, false);
      out.pic = [G.I.padNow().l.m, $('.setpad .dz').getAttribute('r'), $('.setpad .dot').getAttribute('transform')];
      push(0, 0);
      await to('cpFull');
      await press(14);
      await to('cpTrig');
      await press(15);
      out.trig = [o().cpFull, o().cpTrig];
      await to('buzz');
      gp.hum = 0;
      await press(14);
      out.hum = gp.hum;
      await to('teach');
      // all of it back
      await to('undo');
      await press(0);
      out.asks = !$('#mn-ask').hidden;
      await press(15);
      if (!/^Put/.test(at().textContent)) await press(13);
      tap(0);
      adv(2, null, false);
      const D = O.DEF;
      out.put = [G.I.binds.pad.atk.join(), G.I.binds.pad.swap.join(), ['stick', 'cpOther', 'cpCross', 'cpDead', 'cpFull', 'cpTrig', 'cpHalf', 'buzz'].filter((q) => o()[q] !== D[q]).join()]; // prettier-ignore
      out.left = G.I.device;
      // nothing off the side, and nothing cut short
      for (const e of $$('#mn-b *')) {
        const q = e.getBoundingClientRect();
        if (e.offsetParent && q.width && (q.left < -2 || q.right > innerWidth + 2)) out.bad.push([e.className || e.tagName, 'off the side', Math.round(q.right)]);
      }
      const small = $$('#mn-b *').filter((e) => e.childNodes.length && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && e.offsetParent && parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1) < 12.9 && !/^[\ue000-\uefff]+$/.test(e.textContent)); // prettier-ignore
      if (small.length) out.bad.push(['small words', small[0].textContent, getComputedStyle(small[0]).fontSize]);
      tap(1);
      out.out = String(G.at);
      out.seen = out.seen.length;
      void box;
      return out;
    });
    const good = r.tab === 'keys' && r.dev === 'true' && new Set(r.pics.filter((_, i) => !(i % 2))).size >= 4 && r.pics.filter((_, i) => i % 2).every((x) => x === 2) && r.way[0] === '5,2' && r.way[1] === 'true' && r.way[2] === 'way_shoulders' && r.second[0] === '11,10' && r.second[1] === 'pad+swap' && r.off === '11' && r.swap[0] === 5 && r.swap[1] !== 5 && r.swap[3] === 'keys' && Math.abs(r.dead[1] - r.dead[0] - 0.1) < 0.001 && r.dead[2] === r.dead[1] && r.pic[0] === 0 && +r.pic[1] === 10.2 && /^translate\(9\.2/.test(r.pic[2]) && r.trig.join() === '0.85,0.5' && r.hum > 0 && r.asks && r.put.join('|') === '2,7|6,11|' && r.left === 'pad' && r.out === 'title'; // prettier-ignore
    ok(`${width} by ${height}, the largest words, a pad and nothing else: every line of it, and all of it back`, good && !r.bad.length, good ? r.bad.slice(0, 6) : r); // prettier-ignore
  } // prettier-ignore
}

if (part('two')) {
  const p = await page();
  const r = await p.evaluate(async () => {
    const G = __ets,
      out = {},
      A = (window.A1 = mk(0, 'Xbox Wireless Controller')),
      Z = (window.Z1 = mk(1, 'Xbox 360 Controller'));
    PADS.splice(0, 9, A, Z);
    tap(4, A);
    G.menu.open('options', null, 'keys');
    adv(2, null, false);
    out.a = $('#cp-is').textContent;
    tap(3, Z);
    adv(2, null, false);
    out.b = $('#cp-is').textContent;
    G.menu.back();
    // the one in your hands is not taken away by one that is still being held
    G.goto(0, 1);
    adv(80, null, false);
    calm();
    push(1, 0, A);
    adv(2, null, false);
    push(0, 1, Z);
    adv(2, null, false);
    const now = [];
    for (let i = 0; i < 20; i++) (adv(1, null, false), now.push(G.I.padNow().index));
    out.held = [...new Set(now)].join();
    push(0, 0, A);
    push(0, 0, Z);
    G.home({ from: 'new' });
    adv(80, null, false);
    const D = G.ring.duo;
    D.with = [0, 1];
    D.blade = ['drowned', 'needle'];
    D.start();
    adv(100, null, false);
    const S = D.P.S,
      n = [0, 0];
    S.forEach((s, i) => {
      const em = s.emit;
      s.emit = function (k, d) {
        if (k === 'swing') n[i]++;
        em.call(this, k, d);
      };
    });
    // a trigger that hovers, on the right one
    for (const v of [0.3, 0.41, 0.38, 0.42, 0.36, 0.41, 0.1]) (hold(7, v, Z), adv(4, null, false));
    adv(60, null, false);
    out.hover = n.join();
    // a stick that lies a little to one side
    push(0.15, 0, Z);
    const x = S[1].p.x;
    adv(60, null, false);
    out.drift = +(S[1].p.x - x).toFixed(3);
    push(0, 0, Z);
    // the right one goes
    Z.connected = false;
    let k = 0;
    while (k++ < 60 && G.at !== 'padgone') adv(1, null, false);
    out.gone = [k, G.at, $('#mn-b').textContent];
    await wait(5);
    // the left one can press what they like
    for (let i = 0; i < 40; i++) (adv(1, null, false), i % 10 === 5 && tap(2, A));
    out.waits = G.at;
    Object.assign(Z, { index: 3, connected: true });
    PADS.splice(0, 9, A, null, null, Z);
    adv(20, null, false);
    out.back = [G.at, $('#mn-b').textContent.slice(0, 12)];
    tap(0, Z);
    adv(60, null, false);
    out.on = [String(G.at), D.with.join()];
    const m = n[1];
    tap(2, Z);
    adv(30, null, false);
    out.cuts = n[1] - m;
    // gone again, and this time they take half of the keyboard
    Z.connected = false;
    adv(60, null, false);
    $('#mn-b [data-k=keys]').click();
    adv(60, null, false);
    out.keys = [String(G.at), D.with.join()];
    const m2 = n[1];
    key('KeyF');
    adv(30, null, false);
    out.cuts2 = n[1] - m2;
    return out;
  });
  ok('two of them: it says which, and touching the other makes it that one', /^Xbox Wireless Controller\..*another/.test(r.a) && /^Xbox 360 Controller\./.test(r.b), [r.a, r.b]); // prettier-ignore
  ok('two that are both being held do not take turns at being yours', r.held === '1', r.held);
  ok('two people: a trigger that hovers is one cut, and a stick lying to one side walks nowhere', r.hover === '0,1' && r.drift === 0, [r.hover, r.drift]); // prettier-ignore
  ok('one of them goes: it stops, says which of you, and the other cannot go on without them', r.gone[0] < 20 && r.gone[1] === 'padgone' && /green one/.test(r.gone[2]) && r.waits === 'padgone', [r.gone, r.waits]); // prettier-ignore
  ok('it comes back with another number, and is still theirs', r.back[0] === 'padgone' && r.back[1] === 'There it is.' && r.on.join() === 'null,0,3' && r.cuts === 1, [r.back, r.on, r.cuts]); // prettier-ignore
  ok('or they have half of the keyboard', r.keys.join() === 'null,0,left' && r.cuts2 === 1, [r.keys, r.cuts2]);
}
await done(b || null);
