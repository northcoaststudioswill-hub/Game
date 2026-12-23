// The student in the real page: it asks, it stays, it is taught, it comes along, it grows up, it fights you, and what comes of that.
import { launch, open, ok, done, errs, part } from './lib.mjs';
const b = await launch(),
  M = Object.fromEntries(['first', 'reed', 'cook', 'puppet', 'lamp', 'toad'].map((k) => [k, { ate: 0, spared: 1 }])),
  save = (o = {}) => ({ tutDone: 1, led: { blade: 'drowned', blades: ['drowned'], m: M, deeds: { hunt: 9, kill: 300 }, ...o.led }, shore: { v: 1, day: 4, hunts: 9, home: { reed: 1, cook: 1, puppet: 1, lamp: 1, toad: 1 }, seen: {}, said: {}, mem: {}, gift: null, last: null, stir: 1, ...o.shore }, ...o.top }); // prettier-ignore
const tools = () => {
  const G = __ets;
  window.G = G;
  window.K = G.kid.K;
  // run without drawing until something is so
  window.until = (f, n = 3000) => {
    const r = G.R.render;
    G.R.render = () => {};
    let i = 0;
    try {
      while (i++ < n && !f()) G.step(1 / 60);
    } finally {
      G.R.render = r;
    }
    return i <= n;
  };
  window.grown = (age, o = {}) => {
    G.kid.forget();
    G.shore.st = null;
    const k = G.kid.k;
    Object.assign(k, K.blank(), { n: 1 });
    K.accept(k, 1);
    Object.assign(k, {
      at: K.AGES[age] + 2,
      lead: o.style || 'quick',
      sword: age > 1 ? 'saw' : null,
      why: null,
      mood: 'glad',
      trust: 6,
      hunts: 2,
      ...o,
    });
    k.age = K.ageOf(k.at);
    G.kid.save();
    G.home({ from: 'new' });
    return until(() => G.mode === 'shore' && G.shore.on && G.kid.A, 200);
  };
  // read whatever is being said, and press the button that says b
  window.read = (b) => {
    for (let i = 0; i < 80 && G.panel === 'talk'; i++) {
      const O = [...document.querySelectorAll('#talk-o button')];
      if (G.shore.say0 && G.shore.say0.ask && O.length) (O.find((q) => q.textContent.includes(b)) || O[O.length - 1]).click();
      else G.shore.next();
      until(() => false, 9);
    }
    return G.panel !== 'talk';
  };
  window.beside = () => {
    const A = G.kid.A,
      p = G.sim.p;
    p.x = A.x - 1;
    p.z = A.z + 0.8;
    p.vx = p.vz = 0;
    until(() => false, 3);
  };
  window.fight = (sim) => {
    const p = sim.p,
      T = sim.target(),
      i = { mx: 0, mz: 0, aim: null, atk: false, dash: false, guardP: false, guard: false, tech: false };
    if (!T) return i;
    for (const e of sim.enemies)
      if (e.st === 'glint' && e.atk && sim.glint - e.t < 0.1 && e.did !== e.atk.shape) {
        e.did = e.atk.shape;
        if (e.atk.s.red) ((i.dash = true), (i.mx = 1));
        else i.guardP = true;
        return i;
      }
    const k = sim.kid,
      d = Math.hypot(T.x - p.x, T.z - p.z);
    if (k && k.st === 'now' && k.how === 'throw' && p.dash > 0) {
      const q = Math.hypot(k.x - p.x, k.z - p.z);
      if (q < 2.6) return { ...i, dash: true, mx: (k.x - p.x) / q, mz: (k.z - p.z) / q };
    }
    if (d > 1.9 + T.r) ((i.mx = (T.x - p.x) / d), (i.mz = (T.z - p.z) / d));
    else if ((window.beat = (window.beat || 0) + 1) % 9 === 0) i.atk = true;
    return i;
  };
  return 1;
};
let p, r;
const fresh = async () => ((p = await open(b, { save: save() })), await p.evaluate(tools));
if (part('home')) {
  await fresh();
  // ------------------------------------------------------------ arriving
  r = await p.evaluate(() => {
    G.home({ from: 'new' });
    until(() => G.mode === 'shore', 200);
    const st = G.kid.k.st,
      t = G.shore.things.find((q) => q.id === 'kid');
    G.sim.p.x = t.x + 1.2;
    G.sim.p.z = t.z - 0.8;
    until(() => false, 5);
    t.use();
    const open = G.panel;
    read('Leave it');
    const no = G.kid.k.st;
    until(() => false, 30);
    t.use();
    read('Show it');
    until(() => G.kid.k.st === 'here', 60);
    return {
      st,
      open,
      no,
      now: G.kid.k.st,
      there: !!G.kid.A,
      saved: G.store.get().led.kid.st,
      old: G.shore.actors.filter((a) => a.k === 'student').length,
    };
  });
  ok('it asks, and can be left to it, and asked again', r.st === 'asking' && r.open === 'talk' && r.no === 'asking', r);
  ok('and stays if you show it', r.now === 'here' && r.there && r.saved === 'here');
  // ------------------------------------------------------------ a day with it
  r = await p.evaluate(() => {
    const out = {};
    for (const m of K.MOODS) {
      grown(1, { mood: m });
      until(() => false, 400);
      out[m] = G.kid.A.o.act;
    }
    grown(0);
    beside();
    G.sim.p.x = G.kid.A.x - 3.2; // out of earshot, or it would be a conversation
    until(() => false, 3);
    const n = G.kid.copy.length;
    document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
    until(() => false, 2);
    document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', bubbles: true }));
    const c = until(() => G.kid.A.o.act === 'hop', 90);
    grown(1, { mood: 'sulk' });
    until(() => Math.hypot(G.kid.A.x - 3.4, G.kid.A.z - 5.9) < 0.6, 900);
    beside();
    const better = until(() => G.kid.k.mood === 'glad', 500);
    return { out, n, c, better };
  });
  ok('every mood has something to do', Object.values(r.out).every(Boolean), r.out);
  ok('it copies what you do', r.c);
  ok('standing next to a sulk helps', r.better);
  // everything on its mind, said in the real bubble
  r = await p.evaluate(() => {
    const T = G.kid.words_,
      bad = [],
      k0 = [...T.MOMENTS, ...T.ROWS];
    let n = 0;
    for (const age of [0, 1, 2, 3]) {
      grown(age, { ate: { reed: 1 }, spared: { cook: 1, lamp: 1 } });
      const k = G.kid.k;
      for (const m of k0.filter((q) =>
        q.a ? age >= q.a[0] && age <= q.a[1] : age === 2 && q.who.every((w) => G.shore.c.is(w)),
      )) {
        k0.forEach((q) => (k.said[q.id] = 1));
        delete k.said[m.id];
        if (m.if) ((k.ate = m.id === 'nobodyin' ? {} : k.ate), (k.spared = { cook: 1, lamp: 1 }));
        Object.assign(k, { on: null, news: [], why: null, mood: 'glad', n: 1 });
        G.kid.pest = 0;
        let D = G.shore.S.day;
        for (let i = 0; i < 12 && !T.pending(k, G.kid.ctx()); i++) G.shore.S.day++;
        beside();
        G.shore.things.find((q) => q.id === 'kid').use();
        if (!k.said[m.id] || !read('')) bad.push(m.id);
        n++;
        void D;
      }
    }
    return { n, bad };
  });
  ok(`${r.n} moments said out loud`, !r.bad.length && r.n > 30, r.bad);
  // ------------------------------------------------------------ lessons
  r = await p.evaluate(() => {
    const out = {};
    for (const [id, age, style] of [
      ['show', 0, 'quick'],
      ['hit', 0, 'quick'],
      ['catch', 1, 'slip'],
      ['still', 0, 'gentle'],
      ['parry', 1, 'answer'],
      ['both', 2, 'quick'],
      ['both', 1, 'trick'],
    ]) {
      grown(age, { style, did: {} });
      const t0 = G.kid.k.trust,
        day = G.shore.S.day,
        kills = (G.led && 0) || (G.store.get().led.deeds || {}).kill;
      G.kid.lesson(id);
      until(() => G.kid.L && G.mode === 'fight', 200);
      window.__etsBot = (s) => {
        const L = G.kid.L,
          q = s.p,
          i = { mx: 0, mz: 0, aim: null, atk: false, dash: false, guardP: false, guard: false, tech: false };
        if (!L || L.over || id === 'still' || id === 'hit') return i;
        if (id === 'catch') {
          const a = L.o.x - q.x,
            c = L.o.z - q.z,
            d = Math.hypot(a, c);
          i.mx = a / d;
          i.mz = c / d;
          i.dash = d < 4 && q.dash > 0;
          return i;
        }
        return fight(s);
      };
      const t = G.sim.t,
        over = until(() => G.kid.L && G.kid.L.over, 60 * 58),
        n = G.kid.L && G.kid.L.n,
        need = G.kid.L && G.kid.L.need,
        took = G.sim.t - t,
        hp = G.sim.p.hp;
      until(() => G.mode === 'shore' && !G.kid.L, 400);
      window.__etsBot = null;
      out[id + style] = { over, full: n >= need - 0.01, took: Math.round(took), did: G.kid.k.did[id], up: G.kid.k.trust > t0, gift: G.kid.k.gift, same: G.shore.S.day === day, free: G.store.get().led.deeds.kill === kills, hp: hp > 0, tip: document.body.dataset.kl === undefined, near: Math.hypot(G.sim.p.x - G.kid.A.x, G.sim.p.z - G.kid.A.z) < 4 }; // prettier-ignore
    }
    return out;
  });
  for (const [k, v] of Object.entries(r))
    ok(
      `lesson ${k}, ${v.took}s`,
      v.over && v.full && v.took < 60 && v.did === 1 && v.up && v.gift && v.same && v.free && v.tip && v.near,
      v,
    );
  r = await p.evaluate(() => {
    grown(0);
    G.kid.lesson('show');
    until(() => G.kid.L && G.mode === 'fight', 200);
    until(() => false, 60);
    document.getElementById('skip').click();
    const a = until(() => G.mode === 'shore' && !G.kid.L, 300);
    G.kid.lesson('hit');
    until(() => G.kid.L && G.mode === 'fight', 200);
    document.getElementById('t-pause').click();
    const q = G.panel;
    document.getElementById('b-quit').click();
    const c = until(() => G.mode === 'shore' && !G.kid.L, 300);
    return { a, q, c, skip: document.getElementById('skip').hidden, run: G.store.get().run || null };
  });
  ok('you can walk out of one, twice over', r.a && r.q === 'pause' && r.c && r.skip && !r.run, r);
  // ------------------------------------------------------------ up the stair together
  r = await p.evaluate(() => {
    grown(1, { style: 'quick' });
    const g = G.kid;
    let d = 3;
    while (!K.wants(g.k, d)) d++;
    G.shore.S.day = d;
    g.asked = 0;
    G.sim.p.x = 0;
    G.sim.p.z = -5;
    until(() => false, 60);
    const down = (u) => document.body.dispatchEvent(new KeyboardEvent(u ? 'keyup' : 'keydown', { code: 'KeyW', bubbles: true }));
    down();
    const asks = until(() => G.panel === 'talk', 300);
    down(1);
    read('Not this time');
    const no = until(() => G.mode === 'fight' && G.run, 600),
      alone = !G.sim.kid;
    G.store.set({ run: null });
    grown(1, { style: 'quick', gift: 'shell' });
    G.shore.S.day = d;
    G.kid.asked = 0;
    G.shore.up('new', 1);
    until(() => G.panel === 'talk', 60);
    read('Come on');
    const yes = until(() => G.mode === 'fight' && G.run, 600);
    return { asks, no, alone, yes, kid: !!G.sim.kid, on: G.run.kid, max: G.sim.p.max, gift: G.kid.k.gift };
  });
  ok('it asks at the stair, and no means no', r.asks && r.no && r.alone, r);
  ok('yes means it is there, with what it put in your scarf', r.yes && r.kid && r.on.on === 1 && r.max === 110 && !r.gift, r);
  r = await p.evaluate(() => {
    window.__etsBot = fight;
    G.sim.p.max = G.sim.p.hp = 9999;
    const seen = {};
    const on = G.kid.event.bind(G.kid);
    G.kid.event = (v) => (v.k === 'kid' && (seen[v.w] = (seen[v.w] || 0) + 1), on(v));
    G.sim.kid.tie = 1;
    let rooms = 0;
    for (let i = 0; i < 7; i++) {
      if (!until(() => G.panel && G.panel !== 'pause', 60 * 150)) break;
      if (G.panel === 'reward') rooms++;
      if (G.panel === 'doors') G.run.kidWas = 1;
      const q = document.querySelector('#' + G.panel + ' button');
      until(() => false, 30);
      if (G.panel === 'minfo') G.endIntro();
      else if (G.panel === 'cards') G.tale.finish();
      if (G.panel && q) q.click();
      until(() => false, 80);
      if (G.sim.kid) G.sim.p.hp = G.sim.p.max;
    }
    window.__etsBot = null;
    return { seen, rooms, kid: !!G.sim.kid, kept: !!(G.store.get().run || {}).kid };
  });
  ok('it fights beside you, and you have hit something together', r.seen.hit > 2 && r.seen.now && r.seen.both, r);
  ok('it is still there after the cards and the doors', r.rooms > 0 && r.kid && r.kept);
  // somebody walks in half way through: the picture may move it, the fight may not
  r = await p.evaluate(() => {
    const k = G.sim.kid;
    Object.assign(k, { x: 5, z: -3, a: 1, y: 0.4 });
    const was = JSON.stringify([k.x, k.z, k.a, k.y, k.t]),
      e = G.sim.guest('pell');
    G.sim.ev = [];
    G.kid.c.intro(e, 'x', 'y', ['z']);
    until(() => false, 40);
    return { mode: G.mode, was, is: JSON.stringify([k.x, k.z, k.a, k.y, k.t]) };
  });
  ok('drawing it never moves it', r.mode !== 'fight' && r.was === r.is, r);
  // close the page in the middle of it and come back
  {
    const s = await p.evaluate(() => localStorage.getItem('eat-the-swordmasters.v1'));
    p = await open(b, { save: s });
    await p.evaluate(tools);
    r = await p.evaluate(() => {
      document.getElementById('b-cont').click();
      until(() => G.mode === 'fight' || G.mode === 'intro' || G.panel === 'cards' || G.panel === 'meet', 400);
      const k = !!G.sim.kid,
        w = G.run.kid;
      G.home({ from: 'left' });
      until(() => G.mode === 'shore', 200);
      until(() => false, 40);
      const came = [...document.querySelectorAll('#cm-l p')].map((q) => q.textContent).join(' ');
      return {
        k,
        w,
        hunts: G.kid.k.hunts,
        at: G.kid.k.at,
        came,
        st: G.kid.k.st,
        run: G.store.get().run && G.store.get().run.kid,
      };
    });
    ok('a hunt you come back to still has it', r.k && r.w.on === 1);
    ok('coming home, it is mentioned, and it has grown a little', /Elbow/.test(r.came) && r.hunts === 3 && r.at > 5, r);
    ok('the same hunt is not counted twice', !!(r.run && r.run.was));
  }
  // dying with it
  r = await p.evaluate(() => {
    G.store.set({ run: null });
    grown(2, { style: 'answer' });
    G.kid.going = 1;
    G.shore.up('new', 2);
    until(() => G.mode === 'fight' && G.run, 600);
    G.sim.p.hp = 1;
    G.sim.strike(50, true, null, 0, 0);
    G.sim.p.inv = 0;
    G.sim.strike(50, true, null, 0, 0);
    until(() => G.panel === 'dead', 400);
    document.getElementById('b-retry').click();
    const again = until(() => G.mode === 'fight', 300);
    until(() => false, 90);
    return { again, kid: !!G.sim.kid, said: document.getElementById('kd-say').textContent };
  });
  ok('when you wake up it is there', r.again && r.kid && /stone/.test(r.said), r);
}
// ------------------------------------------------------------ the last one
if (part('last')) {
  await fresh();
  r = await p.evaluate(() => {
    const out = [];
    for (const [how, i] of [
      ['won', 0],
      ['won', 1],
      ['won', 2],
      ['won', 3],
      ['lost', 0],
      ['lost', 1],
    ]) {
      G.store.set({ run: null });
      grown(3, {
        style: i ? 'gentle' : 'slip',
        at: 23,
        said: { came: 1, duel: 1 },
        sk: { parry: 1, slip: 1, both: 1, heart: 3 },
      });
      G.kid.lesson('duel');
      const intro = until(() => G.panel === 'minfo', 300);
      G.endIntro();
      until(() => G.mode === 'fight', 100);
      window.__etsBot = fight;
      until(() => false, 200);
      window.__etsBot = null;
      G.sim.p.inv = 0;
      if (how === 'won') {
        const e = G.sim.enemies.find((q) => q.k === 'kid');
        G.sim.p.hp = 100;
        e.hp = 1;
        G.sim.hurt(e, 50, 0, 0, 'heavy');
      } else {
        G.sim.p.st = 'free';
        G.sim.damage(9999, 0, false);
      }
      const asked = until(() => G.panel === 'meet', 500);
      until(() => false, 60);
      const B = [...document.querySelectorAll('#mt-o button')],
        fit = B.every((q) => q.getBoundingClientRect().bottom <= innerHeight + 1),
        dead = document.getElementById('dead').classList.contains('on');
      B[i].click();
      const cards = until(() => G.panel === 'cards', 200);
      for (let j = 0; j < 14 && G.panel === 'cards'; j++) (document.getElementById('card-b').click(), until(() => false, 30));
      const home = until(() => G.mode === 'shore' && G.shore.on, 400),
        q = K.last(G.kid.k);
      until(() => false, 60);
      out.push({
        how,
        n: B.length,
        intro,
        asked,
        fit,
        dead,
        cards,
        home,
        way: q && q.way,
        st: G.kid.k.st,
        busy: !!G.kid.L,
        run: G.store.get().run || null,
      });
    }
    return out;
  });
  ok('six last duels, all the way home', r.every((q) => q.intro && q.asked && q.fit && !q.dead && q.cards && q.home && q.st === 'done' && !q.busy && !q.run), r); // prettier-ignore
  ok(
    'with six different ends',
    new Set(r.map((q) => q.how + q.way)).size === 6,
    r.map((q) => q.how + ' ' + q.way),
  );
  ok('four things you can say if you won, two if you lost', r[0].n === 4 && r[4].n === 2);
  // afterwards
  r = await p.evaluate(() => {
    const out = {};
    for (const way of K.OUTCOMES) {
      G.store.set({ run: null });
      grown(3, { at: 23 });
      K.settle(G.kid.k, way, 'won', 1);
      G.kid.k.past[0].met = 1;
      G.kid.save();
      const day = { ...G.store.get().shore, day: 5, stir: 1 };
      G.store.set({ shore: day });
      G.shore.st = null;
      G.home({ from: 'new' });
      until(() => G.mode === 'wipe', 9);
      until(() => G.mode === 'shore' && G.shore.on, 300);
      until(() => false, 30);
      const t = G.shore.things.filter((q) => ['old', 'post', 'bowls'].includes(q.id));
      let said = 0;
      for (const q of t) {
        q.use();
        if (G.panel === 'talk') said++;
        read('');
        until(() => false, 30);
      }
      out[way] = { t: t.map((q) => q.id).join(), said, gift: G.kid.k.gift };
    }
    return out;
  });
  ok('each of them leaves something on the shore', Object.values(r).every((q) => q.t && q.said), r); // prettier-ignore
  r = await p.evaluate(() => {
    G.store.set({ run: null });
    grown(3, { at: 23, style: 'trick' });
    K.settle(G.kid.k, 'seat', 'won', 1);
    G.kid.save();
    G.shore.up('new', 2);
    until(() => G.mode === 'fight' && G.run, 600);
    const seats = G.run.seats.slice();
    G.goto(3, 3, [], seats);
    until(() => G.panel === 'minfo', 400);
    const name = document.getElementById('mi-n').textContent;
    G.endIntro();
    until(() => false, 200);
    const e = G.sim.enemies.find((q) => q.master);
    e.hp = 1;
    G.sim.hurt(e, 50, 0, 0, 'heavy');
    until(() => G.panel === 'choice', 600);
    const d = document.getElementById('ch-eat-d').textContent;
    until(() => false, 60);
    document.getElementById('ch-eat').click();
    until(() => G.panel === 'cards', 300);
    until(() => false, 60);
    const tech = G.sim.p.tech;
    G.sim.p.meter = 3;
    G.sim.tech({ aim: 0 }, 0);
    for (let j = 0; j < 9 && G.panel === 'cards'; j++) (document.getElementById('card-b').click(), until(() => false, 40));
    const next = until(() => G.panel === 'minfo', 900),
      says = [...document.querySelectorAll('#mi-l p')].map((q) => q.textContent).join(' ');
    return { seats, name, d, tech, next, says, met: K.last(G.kid.k).met, beat: K.last(G.kid.k).beat };
  });
  ok(
    'your student has a seat, a name and a cut of its own',
    r.seats[3] === 'kid' && r.name === 'Elbow' && /Wrong Cut/.test(r.d),
    r,
  );
  ok('and is remembered at the top', r.tech === 'kid' && r.next && /walk/.test(r.says) && r.met === 1 && r.beat === 2, r.says);
  // ------------------------------------------------------------ nobody has to
  r = await p.evaluate(() => {
    G.store.set({ run: null });
    grown(3, { at: 26.9, trust: 3, said: { came: 1 } });
    // home from a hunt, having never once talked to it
    G.shore.up('new', 2);
    until(() => G.mode === 'fight' && G.run, 600);
    Object.assign(G.run.deeds, { kill: 40, parry: 9 });
    G.home({ from: 'left' });
    until(() => G.mode === 'shore', 300);
    const quiet = G.panel !== 'cards';
    for (let j = 0; j < 20 && G.panel; j++) {
      until(() => false, 60);
      if (G.panel === 'came') G.grow.skip();
      if (G.panel === 'cards') document.getElementById('card-b').click();
    }
    const a = until(() => G.panel === 'cards', 500);
    for (let j = 0; j < 14 && G.panel === 'cards'; j++) (document.getElementById('card-b').click(), until(() => false, 40));
    until(() => G.mode === 'shore' && !G.panel, 500);
    return { quiet, a, way: K.last(G.kid.k).way, mode: G.mode, panel: G.panel };
  });
  ok('left alone long enough, it goes, and says so', r.way === 'own' && r.mode === 'shore' && !r.panel, r);
}
// ------------------------------------------------------------ saves from before, and broken ones
if (part('saves')) {
  for (const [n, s] of Object.entries({
    'a save from before any of this': save({ shore: { student: 'taught' } }),
    'one who has never finished a hunt': { tutDone: 1, led: { blade: 'drowned', blades: ['drowned'], m: {} } },
    'half a student': save({ led: { kid: { st: 'here', at: 'x', w: null, past: [{}], news: ['zz'], on: 7 } } }),
    'one in the middle of a hunt with a student who is gone': save({ led: { kid: { st: 'done', n: 1, past: [{ way: 'seat' }] } }, top: { run: { v: 2, floor: 3, room: 3, seats: ['reed', 'abbot', 'thread', 'kid', 'first'], diff: 'swim', deaths: 0, time: 9, eaten: [], spared: [], deeds: { kill: 9 }, p: null, kid: { on: 1 } } } }), // prettier-ignore
  })) {
    p = await open(b, { save: s });
    await p.evaluate(tools);
    r = await p.evaluate(() => {
      const c = document.getElementById('b-cont');
      if (!c.hidden) (c.click(), until(() => G.panel === 'minfo', 500));
      const name = document.getElementById('mi-n').textContent;
      G.home({ from: 'left' });
      until(() => G.mode === 'shore', 300);
      until(() => false, 100);
      return {
        mode: G.mode,
        st: G.kid.k.st,
        name,
        larder: (G.larder(), document.getElementById('lard-g').textContent.length > 100),
      };
    });
    ok(n, r.mode === 'shore' && r.larder, r);
  }
  ok('and nothing before the third hunt', await (async () => {
  p = await open(b, { save: { tutDone: 1, led: { blade: 'drowned', blades: ['drowned'], m: {}, deeds: { hunt: 1 } } } });
  await p.evaluate(tools);
  return p.evaluate(() => {
    G.home({ from: 'new' });
    until(() => G.mode === 'shore', 300);
    return G.kid.k.st === 'away' && !G.shore.things.some((t) => t.id === 'kid');
  });
})()); // prettier-ignore
}
// ------------------------------------------------------------ on a phone
if (part('phone'))
  for (const [w, h] of [
    [390, 844],
    [740, 360],
  ]) {
    p = await open(b, { every: 1, save: save(), viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await p.evaluate(tools);
    r = await p.evaluate(async () => {
      const out = [],
        fits = (n, q) => {
          const e = document.querySelector(q),
            c = e.getBoundingClientRect();
          if (c.left < -1 || c.right > innerWidth + 1 || c.top < -1 || c.bottom > innerHeight + 1)
            out.push([n, q, c.left | 0, c.top | 0, c.right | 0, c.bottom | 0]);
        },
        small = (n, q) =>
          document.querySelectorAll(q).forEach((e) => e.offsetHeight && e.offsetHeight < 43 && out.push([n, q, e.offsetHeight]));
      grown(1);
      beside();
      G.shore.things.find((q) => q.id === 'kid').use();
      until(() => false, 30);
      fits('talk', '#talk-b');
      for (let i = 0; i < 12 && !(G.shore.say0 && G.shore.say0.ask); i++) (G.shore.next(), until(() => false, 9));
      until(() => false, 9);
      fits('ask', '#talk-b');
      small('ask', '#talk-o button');
      read('');
      G.kid.lesson('parry');
      until(() => G.kid.L && G.mode === 'fight', 200);
      until(() => false, 60);
      await new Promise((q) => setTimeout(q, 400));
      fits('tip', '#tip');
      fits('skip', '#skip');
      small('skip', '#skip');
      G.kid.say('A thing that is said by somebody small');
      until(() => false, 3);
      fits('say', '#kd-say');
      G.kid.skip();
      until(() => G.mode === 'shore', 300);
      grown(3, { at: 23, style: 'gentle', said: { came: 1, duel: 1 } });
      G.kid.lesson('duel');
      until(() => G.panel === 'minfo', 300);
      G.endIntro();
      until(() => false, 100);
      const e = G.sim.enemies.find((q) => q.k === 'kid');
      e.hp = 1;
      G.sim.hurt(e, 50, 0, 0, 'heavy');
      until(() => G.panel === 'meet', 500);
      until(() => !G.tale.busy, 900);
      await new Promise((q) => setTimeout(q, 500));
      document.querySelectorAll('#mt-o button').forEach((_, i) => fits('end', `#mt-o button:nth-child(${i + 1})`));
      small('end', '#mt-o button');
      return out;
    });
    ok(`everything fits at ${w}x${h}`, !r.length, r);
  }
void errs;
await done(b);
