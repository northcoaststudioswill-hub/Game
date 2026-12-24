// Weather, hidden things, slates, evenings, the tin and the light, in the real page: done properly, then done badly and in the wrong order.
//   PART=sky | hidden | shore | evening | light | badly node test/livepage.mjs
import { launch, open, ok, done, part } from './lib.mjs';
const b = await launch();
const K = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first'],
  PINS = (await import('../src/liverules.js')).PINS,
  every = Object.fromEntries(PINS.map((q) => [q.id, 1]));
const save = (live = {}, o = {}) => ({
  tutDone: 1,
  ends: { between: 1 },
  led: {
    blade: 'drowned',
    blades: ['drowned', 'needle'],
    m: Object.fromEntries(K.map((k) => [k, { ate: 0, spared: 2 }])),
    deeds: { hunt: 12, won: 1, end_between: 1 },
    pace: { v: 1, rooms: 140, homes: 14, all: 3, last: -1, open: Object.fromEntries(['lair', 'lslate', 'ltide', 'leve', 'ltin', 'llight'].map((k) => [k, 1])) }, // prettier-ignore
    ring: { v: 1, n: 3, has: { ring: 1, trials: 1 } },
    live: { v: 1, s: 5, h: 1, pins: {}, ...live },
    ...o.led,
  },
  shore: { v: 1, day: 6, hunts: 12, home: Object.fromEntries(K.map((k) => [k, 1])), seen: {}, said: Object.fromEntries(K.map((k) => [k, { s: [0, 1, 2], on: {}, day: 0, rday: 0, small: 0 }])), mem: {}, stir: 0 }, // prettier-ignore
  ...o.top,
});
// what every part uses, in the page
const tools = () => {
  const G = __ets;
  window.T = {
    // clears whoever is there, and stands still in an empty room
    empty() {
      G.sim.waves = [];
      G.sim.enemies = [];
      const e = G.sim.spawn('clam', 0, 5.5);
      Object.assign(e, { hp: 1e6, max: 1e6, cool: 1e9, spawnT: 0, y: 0 });
      return e;
    },
    at(floor, room, air, pins) {
      G.live.force = air;
      const L = G.live.L;
      L.pins = { ...pins };
      G.live.save();
      G.goto(floor, room);
      G.run.live = { v: 1, h: 1, s: 7, q: 2, on: 1, owe: [], hung: { key: -1, id: null } };
      adv(110);
      if (G.panel === 'minfo') (G.endIntro(), adv(5));
      this.empty();
      adv(5);
      return G.live.places.thing;
    },
    near(t, d = 1.7) {
      if (!t) return;
      const l = Math.hypot(t.x, t.z) || 1;
      Object.assign(G.sim.p, { x: t.x - (t.x / l) * d, z: t.z - (t.z / l) * d, vx: 0, vz: 0, a: Math.atan2(t.x, t.z), hp: 100 });
    },
    pin(id) {
      const { PIN, wait } = this,
        q = PIN(id),
        L = G.live.L;
      for (let i = 0; i < 40 && !L.pins[id]; i++) {
        const t = G.live.places.thing;
        if (!t) break;
        G.sim.p.hp = 100;
        if (q.do === 'stand') (this.near(t, 1.6), adv(40));
        if (q.do === 'cut') (this.near(t, 1.9), (G.sim.p.st = 'free'), (G.I.inp.atk = true), (G.I.inp.aim = Math.atan2(t.x - G.sim.p.x, t.z - G.sim.p.z)), adv(30)); // prettier-ignore
        if (q.do === 'tap') (this.near(t, 1.7), (G.sim.p.st = 'free'), (G.I.inp.guardP = true), adv(40));
        if (q.do === 'bump') (this.near(t, 4), adv(4), this.near(t, 0.8), adv(4));
      }
      void wait;
      return !!L.pins[id];
    },
    PIN: (id) => (G.live.tr && G.live.tr.q.id === id ? G.live.tr.q : { id, do: 'stand' }),
    home(day) {
      if (day) G.shore.S.day = day;
      G.live.side.day = null;
      G.home({ from: 'ring' });
      adv(80);
      return G.mode;
    },
    thing: (id) => G.shore.things.find((t) => t.id === id),
    // read all of whatever is being said. how: which answer to give, or 'skip'
    hear(how = 0) {
      let n = 0,
        s = [];
      while (G.panel === 'talk' && n++ < 80) {
        G.tale.finish && G.tale.finish();
        s.push(document.querySelector('#talk-t').textContent);
        const B = [...document.querySelectorAll('#talk-o button')];
        if (B.length) how === 'skip' ? G.shore.skip() : B[Math.min(how, B.length - 1)].click();
        else how === 'skip' && n > 2 ? G.shore.skip() : ((G.shore.say0.age = 1), G.shore.next());
        adv(2);
      }
      return s;
    },
    use(id, how) {
      const t = this.thing(id);
      if (!t) return null;
      Object.assign(G.sim.p, { x: t.x * 0.8, z: t.z * 0.8 });
      t.use();
      adv(3);
      return this.hear(how);
    },
  };
};
const page = async (s, o = {}) => {
  const p = await open(b, { save: s, ...o });
  await p.evaluate(tools);
  return p;
};
// ================================================================ every place, every hour, every weather
if (part('sky')) {
  const p = await page(save());
  const r = await p.evaluate(() => {
    const G = __ets,
      o = { inn: new Set(), cost: {}, sets: 0, lives: {}, odd: [] },
      I = G.R.info;
    T.at(0, 0, null, {});
    for (const [id, vs] of Object.entries({
      reeds: [0, 1, 2, 'm'],
      abbey: [0, 1, 2, 'm'],
      weir: [0, 1, 'm'],
      deep: [0, 1, 2, 'm'],
      stair: [0],
      wheel: [0, 1, 2],
      glass: [0, 2],
      boards: [0, 1],
      spit: [0],
      ring: [0],
      bank: [0],
      back: [0],
      deck: [0],
      open1: [0],
    }))
      // prettier-ignore
      for (const v of vs) {
        let i = 0;
        for (const h of ['dawn', 'day', 'dusk', 'night'])
          for (const w of ['clear', 'rain', 'wind', 'fog']) {
            // every fourth of them drawn, so that all of it is drawn somewhere
            const see = (i++ + (v === 'm' ? 1 : v)) % 4 === 0;
            G.live.force = { h, w, a: i % 2 ? 1 : -1 };
            G.world.set(id, v === 'm' ? 0 : v, v === 'm' ? { reeds: 'reed', abbey: 'cook', weir: 'puppet', deep: 'moth' }[id] : null); // prettier-ignore
            G.live.places.put(id, v, { x: 11, z: 7.6 }, null);
            for (let k = 0; k < 8; k++) {
              G.world.update(k * 7.7);
              G.live.places.update(k * 7.7, 0.05);
              if (k % 3 === 0) G.live.places.poke(k);
            // whoever lives here stays out of the way: nobody's middle is inside the ring, where it would be taken for something
            for (const l of G.world.lives) {
              const at = l.o || l;
              if (!at.isObject3D) continue;
              at.updateWorldMatrix(true, true);
              at.traverseVisible((m) => {
                if (!m.geometry || m.isInstancedMesh) return;
                if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
                const c = m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld);
                if (m.geometry.boundingSphere.radius < 4 && Math.hypot(c.x / 9, c.z / 6) < 1 && c.y < 5) o.inn.add([id, v, h, w].join(' '));
              });
            }
            }
            o.sets++;
            o.lives[id] = Math.max(o.lives[id] || 0, G.world.lives.length);
            G.world.g.traverse((q) => [q.position.x, q.position.y, q.scale.y].every(Number.isFinite) || o.odd.push(id + h + w));
            if (see) {
              G.R.render(G.fx.scene, G.live.c.cam);
              const m = (o.cost[id] = o.cost[id] || [0, 0]);
              m[0] = Math.max(m[0], I.render.calls);
              m[1] = Math.max(m[1], I.render.triangles);
            }
          }
      }
    G.live.force = null;
    o.inn = [...o.inn];
    o.geos = I.memory.geometries;
    o.tex = I.memory.textures;
    return o;
  });
  ok(`${r.sets} skies, all of them somewhere`, r.sets > 400 && !r.odd.length, r.odd.slice(0, 4));
  ok(
    'somebody lives in every place',
    Object.values(r.lives).every((n) => n >= 2),
    r.lives,
  );
  // The budget is 90 calls and 130 thousand triangles with nine on the floor. Nine of them are about 33 and 38, which leaves 57 and 92 for the
  // place. This is what each place was before there was any weather (three were over already), and what may be added to it
  const WAS = { reeds: [36, 87088], abbey: [36, 90458], weir: [33, 87914], deep: [31, 85932], stair: [31, 83918], wheel: [33, 100319], glass: [31, 97258], boards: [65, 83408], spit: [37, 79891], ring: [37, 82720], bank: [36, 79481], back: [38, 79023], deck: [36, 80546], open1: [32, 77499] }, // prettier-ignore
    more = Object.entries(r.cost).map(([id, [c, n]]) => [id, c - WAS[id][0], n - WAS[id][1]]);
  ok('weather and whoever lives there cost a place under 20 calls and 8 thousand triangles', more.every(([, c, n]) => c < 20 && n < 8e3), more.join(' ')); // prettier-ignore
  ok('and leave room for nine to fight in it, but for the one place that never had it', Object.entries(r.cost).every(([id, [c]]) => c < 57 || id === 'boards'), r.cost); // prettier-ignore
  ok('and none of them is standing in the middle of the fight', !r.inn.length, r.inn.slice(0, 5));
  ok('and nothing is left behind by the last one', r.geos < 420 && r.tex < 40, [r.geos, r.tex]);
  // every weather in a fight, on a phone and wide, and what the budget says
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) {
    const q = await page(save(), { viewport: vp, every: 1 });
    const c = await q.evaluate(() => {
      const G = __ets,
        o = [];
      for (const [f, h, w] of [[0, 'dusk', 'rain'], [1, 'night', 'fog'], [2, 'dawn', 'wind'], [3, 'night', 'clear']]) {
        G.live.force = { h, w, a: 1 };
        G.goto(f, 1);
        G.run.live = { v: 1, h: 1, s: 7, q: 2, on: 1, owe: [], hung: { key: f * 10 + 1, id: 'five' } };
        adv(100, null, true);
        G.sim.waves = [];
        ['shell', 'jelly', 'eel', 'bell', 'spear'].forEach((k, i) => (G.sim.spawn(k, -6 + i * 2.6, -2).cool = 99));
        adv(60, () => (G.sim.p.hp = 100), true);
        o.push([G.R.info.render.calls, G.R.info.render.triangles, !!G.live.board]);
      }
      return o;
    });
    ok(`${vp.width}: a full room in the weather is under 90 calls and 130 thousand triangles`, c.every((x) => x[0] < 90 && x[1] < 13e4 && x[2]), c); // prettier-ignore
  } // prettier-ignore
}
// ================================================================ what is hidden
if (part('hidden')) {
  const p = await page(save());
  const r = await p.evaluate(() => {
    const G = __ets,
      A = (h, w) => ({ h, w, a: 1 }),
      o = {};
    for (const [id, f, room, air, pins] of [
      ['frog', 0, 0, A('day', 'rain')], ['sock', 0, 0, A('day', 'wind')], ['egg', 0, 1, A('dawn', 'clear')], ['post', 0, 2, A('day', 'clear')],
      ['match', 1, 0, A('night', 'clear')], ['lid', 1, 1, A('day', 'clear')], ['ship', 1, 2, A('day', 'fog')], ['shuttle', 2, 0, A('day', 'wind')],
      ['halves', 2, 1, A('day', 'clear')], ['scale', 2, 2, A('night', 'clear')], ['warm', 3, 0, A('day', 'clear'), { match: 1 }], ['tooth', 3, 1, A('day', 'clear')], ['boat', 3, 2, A('day', 'clear')],
    ]) {
      T.at(f, room, air, pins);
      const has = G.live.tr && G.live.tr.q.id;
      o[id] = [has === id, T.pin(id), G.run.live.owe.length];
    } // prettier-ignore
    return o;
  });
  ok(
    'thirteen of them on the stair, found by hand',
    Object.values(r).every((q) => q[0] && q[1] && q[2] === 1),
    r,
  );
  const m = await p.evaluate(() => {
    const G = __ets,
      o = {};
    // where a master sits
    for (const [id, f, air] of [
      ['gap', 0, null],
      ['bow', 1, { h: 'dawn', w: 'clear', a: 1 }],
    ]) {
      T.at(f, 3, air, {});
      o[id] = T.pin(id);
    }
    // and what is not there when it is not the day for it
    T.at(0, 0, { h: 'day', w: 'clear', a: 1 }, {});
    o.none = !G.live.tr && !!G.live.places.thing;
    T.at(3, 0, null, {});
    o.need = !G.live.tr; // no match, no lamp
    return o;
  });
  ok('two where a master sits', m.gap && m.bow, m);
  ok('and none of them when it is the wrong sort of day, or too soon', m.none && m.need, m);
  // the last of them falls while you are half way through
  const l = await p.evaluate(() => {
    const G = __ets,
      e = (T.at(0, 2, null, {}), G.sim.enemies[0]);
    const t = G.live.places.thing;
    T.near(t, 1.9);
    G.I.inp.atk = true;
    G.I.inp.aim = Math.atan2(t.x - G.sim.p.x, t.z - G.sim.p.z);
    adv(30);
    const half = G.live.tr.v;
    e.st = 'dead';
    adv(150);
    const mode = G.mode,
      panel = G.panel;
    const got = T.pin('post');
    adv(200);
    return { half, mode, panel, got, then: G.panel };
  });
  ok('the room waits for you to finish', l.half === 1 && l.mode === 'fight' && !l.panel && l.got && l.then === 'reward', l);
  const w = await p.evaluate(() => {
    const G = __ets;
    T.at(0, 2, null, {});
    T.near(G.live.places.thing, 2.2);
    adv(3);
    G.sim.enemies[0].st = 'dead';
    adv(150);
    const m = G.mode;
    adv(500);
    const a = [m, G.panel];
    // and not at all, for somebody who was not
    T.at(0, 2, null, {});
    G.sim.p.x = 0;
    G.sim.p.z = 3;
    G.sim.enemies[0].st = 'dead';
    adv(170);
    return [...a, G.panel];
  });
  ok(
    'but not for ever, and not for somebody who was only passing',
    w[0] === 'fight' && w[1] === 'reward' && w[2] === 'reward',
    w,
  );
  // the room in the jar
  const j = await p.evaluate(() => {
    const G = __ets,
      o = {};
    G.goto(4, 3);
    adv(60);
    G.endIntro();
    adv(5);
    G.world.set('wheel', 2);
    G.live.L.pins = {};
    G.live.key = 'x';
    adv(3);
    o.is = G.live.tr && G.live.tr.q.id;
    T.empty();
    T.near(G.live.places.thing, 1.5);
    adv(2);
    let after = 0;
    G.sim.state = 'clear';
    G.live.linger(() => (after = 1));
    adv(60);
    o.at = [G.world.id, G.panel, document.querySelector('#mt-n').textContent];
    G.tale.finish();
    document.querySelector('#mt-o button').click();
    adv(5);
    for (let i = 0; i < 12 && !after; i++) {
      const b = document.querySelector('#card-b');
      if (G.panel === 'cards') (G.tale.finish(), b.click());
      adv(30);
    }
    o.after = after;
    o.got = !!G.live.L.pins.cup;
    o.back = G.world.id;
    return o;
  });
  ok(
    'there is a room in the jar',
    j.is === 'cup' && j.at[0] === 'jar' && j.at[1] === 'meet' && j.after && j.got && j.back !== 'jar',
    j,
  );
  // the one room there is before the last of them, on a longer stair
  const u = await p.evaluate(() => {
    const G = __ets;
    G.goto(4, 0);
    G.run.wide = { v: 1, n: 5, top: 1, mid: -1, pc: [], riv: [], err: {}, last: [], at: null, on: {} };
    adv(60);
    G.endIntro();
    G.world.set('stair', 0, null);
    G.live.L.pins = {};
    G.live.key = 'x';
    adv(3);
    T.empty();
    const is = G.live.tr && G.live.tr.q.id;
    return [G.world.key, is, is === 'crumb' && T.pin('crumb')];
  });
  ok('one plate out of six was not quite clean', u[1] === 'crumb' && u[2], u);
  // something to follow, and three that are up there or along the coast
  const s = await p.evaluate(() => {
    const G = __ets,
      o = {};
    for (const [id, v, pin, pins] of [
      ['glass', 0, 'house', {}],
      ['glass', 1, 'house'],
      ['glass', 2, 'house'],
      ['wheel', 1, 'handle', {}],
      ['boards', 0, 'pencil', {}],
      ['spit', 0, 'feather', {}],
      ['open1', 0, 'cork', { ship: 1 }],
    ]) {
      // prettier-ignore
      T.at(0, 1, null, pins || G.live.L.pins);
      G.world.set(id, v);
      G.live.key = '';
      adv(3);
      if (pin === 'house') (T.near(G.live.places.thing, 4), adv(3), T.near(G.live.places.thing, 0.8), adv(5));
      else T.pin(pin);
      o[id + v] = [G.live.L.snail, !!G.live.L.pins[pin]];
    }
    return o;
  });
  ok('something is followed through three rooms', s.glass0[0] === 1 && !s.glass0[1] && s.glass2[1], s);
  ok('and the others are where they are', s.wheel1[1] && s.boards0[1] && s.spit0[1] && s.open10[1], s);
  // a slate, done, and one spoiled
  const g = await p.evaluate(() => {
    const G = __ets,
      hang = (id) => {
        T.at(0, 1, null, {});
        G.run.live.hung = { key: 1, id };
        G.live.key = '';
        adv(4);
        T.empty();
      };
    G.live.L.slate = {};
    hang('red');
    const up = !!G.live.board;
    for (let i = 0; i < 3; i++) G.live.event({ k: 'slip', x: 0, z: 0 });
    adv(2);
    const done = [G.live.board.st, G.live.L.slate.red, G.run.live.owe.join(), G.ring.g.chalk];
    const m0 = (G.sim.p.meter = 0);
    G.run.door = 'hunt';
    G.redo();
    adv(120);
    const paid = G.sim.p.meter > m0 && !G.run.live.owe.length;
    hang('rooted');
    G.live.event({ k: 'dash', x: 0, z: 0, a: 0 });
    adv(2);
    return { up, done, paid, spoiled: [G.live.board.st, G.live.L.slate.rooted] };
  });
  ok('a slate is chalked, and pays at the next door', g.up && g.done[0] === 'done' && g.done[1] === 1 && g.done[2] === 'charge' && g.done[3] === 1 && g.paid, g); // prettier-ignore
  ok('and one that is spoiled says so and costs nothing', g.spoiled[0] === 'gone' && !g.spoiled[1], g);
}
// ================================================================ the shore
if (part('shore')) {
  const p = await page(save({ pins: { frog: 1, sock: 1, egg: 1, pencil: 1 } }), { viewport: { width: 1280, height: 720 } });
  const a = await p.evaluate(() => {
    const G = __ets,
      o = {};
    G.live.side.date = 'a';
    G.live.L.eve = { day: 5, at: 0, play: 5 }; // nothing on tonight
    T.home(7);
    o.ids = ['tidething', 'shell2', 'easel', 'tin', 'light'].map((k) => !!T.thing(k));
    o.free = ['tidething', 'shell2', 'easel', 'tin'].every((k) => G.shore.edge(T.thing(k).x, T.thing(k).z) < 1.02);
    // the tide's, thrown back, and then given
    const i = G.live.L.tide.i;
    o.thrown = T.use('tidething', 1).length > 1 && G.live.L.tide.got === 0;
    o.given = T.use('tidething', 0).length > 1 && G.live.L.tide.got === 1;
    T.home(8);
    o.once = !T.thing('tidething') && G.live.L.tide.i === i;
    G.live.side.date = 'b';
    T.home(9);
    o.next = !!T.thing('tidething') && G.live.L.tide.i === i + 1;
    // the tin, with most of it missing
    const n = [];
    G.audio.vol;
    o.tin = [T.use('tin').length, T.use('tin'), G.live.side.wound > 0];
    void n;
    return o;
  });
  ok('everything has somewhere to stand', a.ids.every(Boolean) && a.free, a);
  ok('what the tide brings is given to somebody, once a day', a.thrown && a.given && a.once && a.next, a);
  ok('the tin says something the first time, and winds', a.tin[0] === 3 && a.tin[2], a.tin);
  // what is hidden here
  const h = await p.evaluate(() => {
    const G = __ets,
      L = G.live.L,
      o = {},
      day = (h, w) => ((G.live.force = { h, w, a: 1 }), T.home());
    day('night', 'clear');
    Object.assign(G.sim.p, { x: 0, z: 2 });
    adv(560);
    adv(60);
    o.star = !!L.pins.star;
    const [fx, fz] = G.shore.L.fire;
    for (let i = 0; i < 90; i++)
      (Object.assign(G.sim.p, { x: fx + 2.4 * Math.sin(i / 4), z: fz + 2.4 * Math.cos(i / 4) }), adv(1));
    o.round = !!L.pins.round;
    day('day', 'clear');
    const cut = (x, z, a) => (
      Object.assign(G.sim.p, { x, z, a, st: 'free', vx: 0, vz: 0 }),
      (G.I.inp.aim = a),
      (G.I.inp.atk = true),
      adv(28)
    );
    // somewhere along the edge of the sea with nobody near: beside somebody, the same button is a word with them
    const quiet = () => {
      let best = [-1];
      for (let i = 0; i < 48; i++) {
        const q = (i / 48) * Math.PI * 2;
        let r = 2;
        while (r < 40 && G.shore.edge(Math.sin(q) * r, Math.cos(q) * r) < 0.95) r += 0.1;
        const x = Math.sin(q) * r,
          z = Math.cos(q) * r,
          d = Math.min(...G.shore.things.map((t) => Math.hypot(t.x - x, t.z - z) - (t.r || 0) - (t.reach || 1.8)));
        if (d > best[0]) best = [d, x, z, q];
      }
      return best;
    };
    for (let i = 0; i < 4; i++) cut(...quiet().slice(1));
    o.skim = !!L.pins.skim;
    const c = G.live.side.crab;
    for (let i = 0; i < 9 && c && !c.gone; i++) (Object.assign(G.sim.p, { x: c.x * 0.8, z: c.z * 0.8 }), adv(100));
    o.crab = !!L.pins.crab;
    const H = G.live.side.shells;
    o.sings = !!G.live.side.bird;
    // wrongly, and then as it was said
    const hit = (i) => (T.thing('shell' + i).use(), adv(3));
    [0, 0, 0, 0, 0].forEach(hit);
    o.wrong = !L.pins.bird;
    H.ask.forEach(hit);
    o.bird = !!L.pins.bird;
    T.use('easel', 1);
    o.leftOut = !L.pins.corner;
    T.use('easel', 0);
    adv(4);
    o.corner = !!L.pins.corner;
    return o;
  });
  ok('six things are hidden on the shore, and each can be found', h.star && h.round && h.skim && h.crab && h.bird && h.corner, h);
  ok('only by getting it right', h.wrong && h.leftOut && h.sings, h);
}
// ================================================================ every evening
if (part('evening')) {
  const p = await page(save({ pins: { frog: 1, sock: 1, egg: 1, pencil: 1 } }), { viewport: { width: 1280, height: 720 } });
  // every evening, with every answer
  const e = await p.evaluate(() => {
    const G = __ets,
      L = G.live.L,
      o = { n: 0, lines: 0, bad: [], calls: 0 };
    G.live.force = null;
    for (let i = 0; i < 10; i++)
      for (let how = 0; how < 3; how++) {
        const d = 20 + i * 3 + how;
        L.eve = { day: d, at: i };
        T.home(d);
        G.live.side.today(G.shore);
        const t = T.thing('evening');
        if (!t) {
          o.bad.push('none ' + i);
          continue;
        }
        adv(2, null, true);
        o.calls = Math.max(o.calls, G.R.info.render.calls);
        const s = T.use('evening', how);
        o.n++;
        o.lines += s.length;
        if (G.panel || s.length < 4) o.bad.push([i, how, s.length, G.panel]);
        if (t.verb()) o.bad.push('again ' + i);
        // nobody is left standing in the sea
        for (const A of G.shore.actors) if (!Number.isFinite(A.x) || G.shore.edge(A.x, A.z) > 1.25) o.bad.push([i, A.k]);
      }
    return o;
  });
  ok('ten evenings, three ways each', e.n === 30 && !e.bad.length, e);
  ok('with everybody round the fire, in under 300 calls', e.calls < 300, e.calls);
}
// ================================================================ the light, the one that takes everything, and the ring
if (part('light')) {
  const p = await page(save({ pins: { frog: 1, sock: 1, egg: 1, pencil: 1 } }), { viewport: { width: 1280, height: 720 } });
  // the light, from the first stone to the last of the people it brings
  const l = await p.evaluate(() => {
    const G = __ets,
      L = G.live.L,
      o = { say: [], tall: [] };
    L.eve = { day: 60, at: 0, play: 60 };
    L.light = null;
    for (let i = 0; i < 8; i++) {
      T.home(61 + (i % 3));
      L.eve.day = G.shore.S.day;
      const s = T.use('light', i === 6 ? 0 : 1);
      o.say.push(s && s.length);
      o.tall.push(+T.thing('light').h.toFixed(1));
      if (L.light.i < 6) L.light.up = 1;
      G.live.save();
    }
    o.lit = L.light.i;
    for (let i = 0; i < 20; i++) ((L.eve.day = 80 + i), T.home(80 + i));
    o.came = [L.light.n, G.shore.things.filter((t) => t.id.startsWith('called')).length];
    for (let i = 0; i < 7; i++) T.use('called' + i);
    o.sand = G.story.facts().light;
    return o;
  });
  ok('the light goes up a piece at a time, and is lit', l.lit === 7 && l.tall[7] > l.tall[0] && l.say.every((n) => n > 0), l);
  ok('and brings seven people in, who stay', l.came[0] === 7 && l.came[1] === 7 && l.sand === null, l);
  // and the big one
  const g = await p.evaluate((every) => {
    const G = __ets,
      L = G.live.L,
      o = {};
    L.pins = { ...every };
    G.live.force = { h: 'day', w: 'clear', a: 1 };
    T.home();
    o.day = T.use('tin').length;
    o.not = !L.big;
    G.live.force = { h: 'night', w: 'clear', a: 1 };
    T.home();
    o.night = T.use('tin', 1).length;
    o.big = !!L.big;
    adv(120, null, true);
    T.home();
    o.still = !!G.live.side.big;
    o.again = T.use('tin').length;
    return o;
  }, every);
  ok(
    'the last of them comes when all the rest are there, after dark',
    g.not && g.big && g.night > 6 && g.still && g.again === 1,
    g,
  );
  // somebody with a slate
  const t = await p.evaluate(() => {
    const G = __ets,
      o = {};
    G.live.force = null;
    const who = () => {
      for (const k of G.shore.c.home) {
        const n = G.live.side.asks(k);
        o.nth = o.nth || (n && G.shore.c.home.indexOf(k) + 1);
        if (n) return k;
      }
    };
    G.live.L.said.asked = -1;
    G.live.L.eve = { day: 90, at: 0, play: 90 };
    T.home(90);
    o.who = who();
    T.hear(1);
    o.no = [G.mode, !!G.ring.on];
    o.twice = who();
    o.soon = [91, 92, 93, 94].map((d) => ((G.shore.S.day = d), G.live.side.asks('reed'), !!G.live.side.asks('toad')));
    T.hear(1);
    G.shore.S.day = 90;
    G.live.side.heard = 0;
    G.live.L.said.asked = -1;
    who();
    T.hear(0);
    adv(120);
    o.yes = [G.mode, G.ring.on && G.ring.on.k, G.ring.on && G.ring.on.id];
    // won: it offers the next one
    const id = G.ring.on.id;
    G.ring.set({ got: { [id]: [1, 0, 0] } });
    G.sim.won = 1;
    G.ring.result(G.ring.on, true);
    adv(3);
    o.next = [...document.querySelectorAll('#mn-b .word')].map((b) => b.textContent);
    document.querySelector('#mn-b .word').click();
    adv(120);
    o.on = G.ring.on && G.ring.on.id !== id;
    G.ring.leave();
    adv(90);
    o.home = G.mode;
    return o;
  });
  ok(
    'the second person you speak to holds up a slate, and you can say no',
    t.who && t.nth === 2 && t.no[0] === 'shore' && !t.no[1] && !t.twice,
    t,
  );
  ok('and then nobody asks again for four days', t.soon.join() === 'false,false,false,true', t.soon);
  ok('or have a go, and then the next one', t.yes[1] === 'trial' && t.on && t.home === 'shore', t);
}
// ================================================================ badly, and in the wrong order
if (part('badly')) {
  const p = await page(save({ pins: { sock: 1 } }));
  const r = await p.evaluate(() => {
    const G = __ets,
      L = G.live.L,
      o = {};
    // walking out of everything half way
    L.eve = { day: 7, at: 1 };
    G.live.side.date = 'x';
    T.home(7);
    for (const id of ['evening', 'tidething', 'easel', 'tin', 'light', 'evening', 'light']) T.use(id, 'skip');
    o.out = [G.mode, G.panel];
    o.kept = L.tide.got === 0 && !L.light.up;
    // going up in the middle of an evening, and coming home the next day
    L.eve = { day: 12, at: 4 };
    T.home(12);
    G.shore.up('new', 2);
    adv(150);
    o.up = [G.mode, !!G.run];
    // falling over while you are being kind to something
    T.at(0, 2, null, {});
    T.near(G.live.places.thing);
    adv(3);
    G.sim.damage(9999, 0, false);
    adv(200);
    o.dead = G.at;
    document.querySelector('#b-retry').click();
    adv(150);
    o.again = [G.mode, !!G.live.places.thing];
    // going home while a room is waiting for you
    T.at(0, 2, null, {});
    T.near(G.live.places.thing, 2);
    adv(3);
    G.sim.enemies[0].st = 'dead';
    adv(150);
    o.wait = !!G.live.wait;
    G.home({ from: 'left' });
    pastResults();
    adv(200);
    o.home = [G.mode, G.panel === 'reward'];
    // pausing in it
    G.goto(0, 1);
    adv(120);
    G.I.inp.pause = true;
    adv(1);
    o.paused = G.at;
    adv(60);
    document.querySelector('#b-res').click();
    adv(10);
    o.on = G.mode;
    return o;
  });
  ok('you can walk out of all of it', r.out[0] === 'shore' && !r.out[1] && r.kept, r);
  ok('and up the stair in the middle of a storm', r.up[1], r.up);
  ok(
    'falling over in the middle of being kind is only falling over',
    r.dead === 'dead' && r.again[0] === 'fight' && r.again[1],
    r,
  );
  ok('a room that is waiting does not follow you home', r.wait && r.home[0] === 'shore' && !r.home[1], r);
  ok('and it can all be paused', r.paused === 'held' && r.on === 'fight', r);
  // saves that somebody has been at
  for (const [n, s] of [
    ['a ruined record', save({ pins: 'x', slate: 4, light: { i: 'z' }, tide: [], eve: 'n', word: null, said: 7, owe: { a: 1 } })],
    [
      'a record from later on',
      save({ v: 9, pins: { ...every, more: 3 }, light: { i: 40, up: 1, n: 90 }, big: 5, eve: { day: 6, at: 77 } }),
    ],
    ['no record at all', save({}, { led: { live: undefined } })],
    ['a hunt with a ruined sky', save({}, { top: { run: { v: 2, floor: 1, room: 1, live: { h: 'q', s: {}, hung: 4 }, eaten: [], spared: [], seats: ['reed', 'abbot', 'thread', 'lamp', 'first'] } } })], // prettier-ignore
  ]) {
    const q = await page(s);
    const v = await q.evaluate(() => {
      const G = __ets;
      T.home(7);
      const a = G.mode;
      G.shore.things
        .filter((t) => ['evening', 'tidething', 'tin', 'light', 'easel'].includes(t.id))
        .forEach((t) => T.use(t.id, 0));
      if (G.store.get().run) (document.querySelector('#b-cont'), G.shore.up('cont', 2));
      else G.shore.up('new', 2);
      adv(160);
      return [a, G.mode, !!G.run];
    });
    ok(n + ' does no harm', v[0] === 'shore' && v[2], v);
  }
  // on a phone, and turned round in the middle of an evening
  const q = await page(save({ light: { i: 7, up: 0, day: 1, n: 7 }, pins: { sock: 1, egg: 1 } }), { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); // prettier-ignore
  const t = await q.evaluate(() => {
    const G = __ets;
    G.live.L.eve = { day: 7, at: 6 };
    T.home(7);
    return { tall: G.shore.tall, ids: ['evening', 'tin', 'light', 'called6'].map((k) => !!T.thing(k)), off: G.shore.things.filter((q) => { const s = G.shore.proj(q.x, 0.4, q.z); return s[0] < 0 || s[0] > innerWidth || s[1] < 0 || s[1] > innerHeight; }).map((q) => q.id) }; // prettier-ignore
  });
  ok('all of it fits on a phone', t.tall && t.ids.every(Boolean) && !t.off.length, t);
  await q.setViewportSize({ width: 740, height: 360 });
  const u = await q.evaluate(() => {
    window.dispatchEvent(new Event('resize'));
    adv(20);
    const G = __ets,
      s = T.use('evening', 0);
    return { tall: G.shore.tall, n: s && s.length, mode: G.mode };
  });
  ok('and turning it round in the middle of an evening', !u.tall && u.n > 3 && u.mode === 'shore', u);
}
await done(b);
