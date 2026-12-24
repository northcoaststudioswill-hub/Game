// The story in the real page: node test/talepage.mjs. The first word in the sand, every page and every picture, what masters say about her, things
// carried up and brought back, fights that are part of somebody's story, Pell, two weeks away, and what the last ending is handed.
import { launch, open, ok, done } from './lib.mjs';
const T = (o = {}) => ({ v: 1, open: { bite: 0 }, shut: {}, trace: {}, arc: {}, bag: [], day: 0, told: 0, still: 0, sig: '', at: 0, top: 0, how: null, free: 0, ...o }),
  ALL = 'reed abbot cook puppet thread lamp first toad moth horse pen house'.split(' '),
  m = (L) => Object.fromEntries(L.map((k) => [k, { ate: 0, spared: 1 }])),
  said = (L) => Object.fromEntries(L.map((k) => [k, { s: [0, 1, 2, 3, 4, 5, 6], on: { full: 1, clean: 1, endschool: 1, endtide: 1, endsupper: 1, died: 1 }, day: 0, rday: 0, small: 0 }])),
  save = (home, tale, o = {}) => ({
    tutDone: 1,
    ends: o.ends || {},
    shore: { v: 1, day: 9, hunts: 9, home: Object.fromEntries(home.map((k) => [k, 1])), seen: {}, said: said(home), mem: {}, gift: 'chip', last: null, stir: 1 },
    led: { blades: ['drowned', 'needle'], m: m(home), deeds: { hunt: 12, floor: 5, won: 1, kill: 200 }, pell: { n: 3 }, pace: { v: 1, rooms: 200, homes: 20, open: o.open || { t_sand: 1 }, all: 2, last: 1 }, tale, ...o.led },
  }); // prettier-ignore
const b = await launch();
const wait = async (p, f, n = 200) => {
  for (let i = 0; i < n; i++) if (await p.evaluate(f)) return true;
  return false;
};
// ---------------------------------------------------------------- a new player, for the first two homecomings
{
  const p = await open(b, { story: true, viewport: { width: 1280, height: 720 } });
  const r = await p.evaluate(async () => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      r = {};
    $('#b-new').click();
    adv(60);
    G.store.set({ tutDone: 1 });
    const hunt = (f) => {
      G.goto(f, 0);
      adv(40, null, false);
      G.run.deeds.kill = 5;
      G.home({ from: 'left' });
      pastResults();
      adv(70, null, false);
      for (let i = 0; i < 4 && G.panel === 'came'; i++) (adv(120, null, false), $('#cm-go').click(), adv(10, null, false));
    };
    hunt(0);
    r.one = [
      G.shore.on,
      G.stage.on,
      !$('#sh-sand').hidden,
      $('#sh-sand p').textContent,
      G.shore.things.some((t) => t.id === 'sand'),
      G.story.q.mark.join(' '),
    ];
    r.pageless = Object.keys(G.story.t.shut).length;
    // go and stand on it, and read it
    const w = G.shore.things.find((t) => t.id === 'sand');
    w.use();
    r.read = [G.panel, G.shore.say0.L.length];
    G.shore.skip();
    adv(20);
    hunt(1);
    return r;
  });
  ok(
    'the first time home there is one word in the sand',
    r.one[0] && !r.one[1] && r.one[2] && r.one[4] && r.one[5] === 'UP' && !r.pageless,
    r.one,
  );
  ok('and it can be read', r.read[0] === 'talk' && r.read[1] === 1, r.read);
  const q = await p.evaluate(() => {
    const G = __ets,
      $ = (s) => document.querySelector(s),
      r = { on: G.stage.on, panel: G.panel, title: $('#card-t').textContent, n: 0 };
    for (let i = 0; i < 30 && G.panel === 'cards'; i++) {
      G.tale.finish();
      adv(4, null, false);
      $('#card-b').click();
      r.n++;
      adv(24, null, false);
    }
    adv(200, null, false);
    for (let i = 0; i < 4 && G.panel === 'came'; i++) ($('#cm-go').click(), adv(20, null, false));
    r.after = [G.shore.on, G.stage.on, G.story.q.mark.join(' '), G.panel];
    r.open = Object.keys(G.story.t.open).join();
    return r;
  });
  ok(
    'the second time, the first page is turned',
    q.on === 'tale' && q.panel === 'cards' && q.title === 'Somebody’s Student' && q.n === 4,
    q,
  );
  ok(
    'and then you are home, and it says what next',
    q.after[0] && !q.after[1] && q.after[2] === 'SHE HAD A WHISTLE ASK THEM' && q.open === 'bite,student',
    q.after,
  );
  // half way through a page, the phone goes off
  const z = await p.evaluate(() => {
    const G = __ets,
      t = G.story.t;
    t.pend = { id: 'student', what: 'open' };
    G.story.save();
    G.home({ from: 'new' });
    adv(60, null, false);
    const r = [G.panel, G.stage.on];
    for (let i = 0; i < 12 && G.panel === 'cards'; i++)
      (G.tale.finish(), adv(4, null, false), document.querySelector('#card-b').click(), adv(24, null, false));
    adv(60, null, false);
    G.home({ from: 'new' });
    adv(60, null, false);
    return [...r, G.shore.on, G.stage.on];
  });
  ok('a page that was cut off is told again, once', z[0] === 'cards' && z[1] === 'tale' && z[2] && !z[3], z);
  const a = await p.evaluate(() => {
    const G = __ets,
      L = () => [...document.querySelectorAll('#mi-l p')].map((e) => e.textContent),
      r = [];
    for (let i = 0; i < 2; i++) {
      G.goto(0, 3, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
      adv(70, null, false);
      r.push(L().filter((l) => /whistle/.test(l)).length, L().length);
      G.endIntro();
    }
    return [...r, G.story.t.trace[0]];
  });
  ok('a master says what they saw go by, once', a[0] === 1 && a[1] === 3 && a[2] === 0 && a[4] === 'reed', a);
}
// ---------------------------------------------------------------- every page, wide and tall
for (const [w, h] of [
  [1280, 720],
  [390, 844],
]) {
  const p = await open(b, { story: true, viewport: { width: w, height: h }, save: save(ALL, T({ open: { bite: 0, student: 1, chair: 2, water: 3 }, shut: { bite: 1, student: 2, chair: 3 } }), { ends: { school: 1 } }) }); // prettier-ignore
  const r = await p.evaluate(() => {
    const G = __ets,
      out = [],
      far = [];
    for (const [id, what, x] of [['student', 'open'], ['chair', 'open'], ['water', 'open'], ['raft', 'shut'], ['step', 'shut'], ['kid', 'shut', 'own'], ['kid', 'shut', 'eaten'], ['night', 'open'], ['door', 'open'], ['after', 'open']]) {
      const c = { ...G.story.facts(), above: true, road: { done: 1 }, step: { done: 1 }, kid: { last: { name: 'Knee', way: x || 'own' }, past: 1 } },
        L = G.story.pageOf(id, c);
      let over = 0;
      G.story.tell({ id, what }, L, c, () => (over = 1));
      for (let i = 0; i < L.length; i++) {
        adv(40, null, false);
        const s = G.stage,
          ok = s.on === 'tale' && s.fn && Number.isFinite(s.tp.x + s.tp.y + s.tp.z);
        const e = document.querySelector('#cards .in').getBoundingClientRect();
        if (!ok || e.right > innerWidth + 1 || e.bottom > innerHeight + 1) far.push(id + i);
        G.tale.finish();
        adv(3, null, false);
        document.querySelector('#card-b').click();
      }
      adv(40, null, false);
      out.push(over);
    }
    return { out, far };
  }); // prettier-ignore
  ok(`all ten pages at ${w}x${h}`, r.out.length === 10 && r.out.every(Boolean) && !r.far.length, r);
  await p.evaluate(() => (__ets.home({ from: 'new' }), adv(70), adv(280)));
  await p.waitForTimeout(700);
  const s = await p.evaluate(() => {
    adv(2);
    const R = (e) => document.querySelector(e).getBoundingClientRect(),
      a = R('#sh-sand'),
      z = R('#t-pause'),
      f = parseFloat(getComputedStyle(document.querySelector('#sh-sand p')).fontSize);
    return {
      a: [a.left, a.top, a.width, a.height].map(Math.round),
      f,
      clear: !z.width || a.right <= z.left,
      in: a.left >= 0 && a.top >= 0 && a.right <= innerWidth,
    };
  });
  ok('the copy in the corner is big enough to press and to read', s.a[3] >= 44 && s.f >= 13 && s.clear && s.in, s);
}
// ---------------------------------------------------------------- whatever it points at is there
{
  const O = { bite: 0, student: 1, chair: 2, water: 3 },
    S = { bite: 1, student: 2, chair: 3 },
    cases = [
      ['an early one', save(['reed'], T({ open: { bite: 0, student: 1 }, shut: { bite: 1 } }))],
      ['the raft', save(['reed', 'cook'], T({ open: O, shut: S }), { ends: { school: 1 } })],
      ['a knock', save(['cook'], T({ open: { ...O, raft: 3, step: 4 }, shut: { ...S, raft: 5 } }), { ends: { school: 1, tide: 1 }, led: { tide: { best: 1, heard: { pool: 1, chair: 1, elder: 1 } } } })],
      ['the step', save([], T({ open: { ...O, raft: 3, step: 4 }, shut: { ...S, raft: 5 } }), { ends: { eater: 1, tide: 1 }, led: { tide: { best: 1, open: 1, heard: { pool: 1 } } } })],
      ['Pell', save(['toad'], T({ open: { ...O, raft: 3, step: 4, night: 9 }, shut: { ...S, water: 9, raft: 5, step: 6 } }), { ends: { eater: 1, tide: 1, supper: 1 }, led: { tide: { best: 1, open: 1, below: 1, heard: { pool: 1 } } } })],
      ['afterwards', save(ALL, T({ open: { ...O, raft: 3, step: 4, night: 9, after: 10 }, shut: { ...S, water: 9, raft: 5, step: 6, night: 10 }, arc: { pell: { i: 5, end: 'keep' } } }), { ends: { eater: 1, school: 1, tide: 1, supper: 1 }, led: { tide: { best: 2, open: 1, below: 1, heard: { pool: 1 } } } })],
    ]; // prettier-ignore
  const L = [];
  for (const [n, s] of cases)
    for (const v of [
      { width: 960, height: 540 },
      { width: 390, height: 700 },
    ]) {
      const p = await open(b, { story: true, save: s, viewport: v });
      const r = await p.evaluate(() => {
        const G = __ets,
          r = [];
        for (let i = 0; i < 4; i++) {
          G.unfoldTick();
          G.home({ from: 'new' });
          adv(60, null, false);
          const q = G.story.q;
          r.push([q.id, q.at, q.at === 'stair' || G.shore.things.some((t) => t.id === q.at)]);
        }
        return r;
      });
      L.push(...r.map((q) => [n, ...q]));
    }
  ok(
    'everything it points at is really there',
    L.every((q) => q[3]),
    L.filter((q) => !q[3]).map((q) => q.join(' ')),
  );
  ok('and it says different things to different people', new Set(L.map((q) => q[1])).size >= 6, [...new Set(L.map((q) => q[1]))]);
}
// ---------------------------------------------------------------- people: carry something, fight somebody, and what stays
{
  const p = await open(b, { story: true, viewport: { width: 960, height: 540 }, save: save(ALL, T({ open: { bite: 0, student: 1, chair: 2, water: 3, raft: 3, step: 3, night: 9 }, shut: { bite: 1, student: 2, chair: 3, water: 9, raft: 5, step: 6 }, arc: { reed: { i: 1 }, cook: { i: 1 } } }), { ends: { school: 1, tide: 1, supper: 1 }, led: { tide: { best: 1, open: 1, below: 1, heard: { pool: 1 } } } }) }); // prettier-ignore
  await p.evaluate(() => {
    window.talk = (k, pick = 0) => {
      const S = __ets.shore;
      if (S.act) S.act = null;
      S.things.find((t) => t.id === k).use();
      let n = 0;
      const L = [];
      while (S.say0 && n++ < 60) {
        __ets.tale.finish();
        adv(8, null, false);
        if (!S.say0) break;
        if (S.say0.ask) document.querySelectorAll('#talk-o button')[pick].click();
        else (L.push(document.querySelector('#talk-t').textContent), S.next(true));
      }
      adv(10, null, false);
      return L;
    };
    window.day = () => {
      __ets.shore.S.stir = 1;
      __ets.home({ from: 'new' });
      adv(70, null, false);
    };
    day();
  });
  const c = await p.evaluate(() => {
    const G = __ets,
      r = {},
      A = () => G.story.t.arc;
    r.dot = G.shore.things.find((t) => t.id === 'reed').new();
    r.lines = talk('reed').length;
    r.asked = [A().reed.st, G.story.t.bag.join()];
    G.goto(3, 0);
    adv(230, null, false);
    r.early = A().reed.st;
    G.goto(4, 3);
    adv(20, null, false);
    G.goto(4, 0);
    adv(230, null, false);
    r.done = [A().reed.st, document.querySelector('#ban-b').textContent, !!G.story.gift];
    day();
    r.back = talk('reed');
    r.i = A().reed.i;
    return r;
  });
  ok('something is asked for, taken up, left, and thanked for', c.dot && c.asked.join() === 'asked,reed' && c.early === 'asked' && c.done[0] === 'done' && /feather/.test(c.done[1]) && c.i === 2 && c.back.length >= 3, c); // prettier-ignore
  // a fight with the soup, lost, and then one with the heron, won
  const f = await p.evaluate(async () => {
    const G = __ets,
      r = {};
    const fight = (k, won) => {
      day();
      G.story.t.arc[k].day = 0;
      G.story.t.told = 0;
      talk(k, 0);
      adv(80, null, false);
      const at = [G.ring.on && G.ring.on.k, G.mode, G.sim.enemies.length];
      for (let i = 0; i < 600 && G.ring.on; i++) {
        if (G.mode === 'fight' && i > 6) {
          if (won) G.sim.enemies.forEach((e) => e.st !== 'dead' && e.st !== 'kneel' && G.sim.hurt(e, 1e5, 0, 0, 'cut'));
          else if (G.sim.p.st !== 'dead') G.sim.damage(1e4, 0);
        }
        adv(8, null, false);
      }
      adv(120, null, false);
      let n = 0;
      const L = [];
      while (G.shore.say0 && n++ < 60) {
        G.tale.finish();
        adv(8, null, false);
        if (!G.shore.say0) break;
        if (G.shore.say0.ask) document.querySelectorAll('#talk-o button')[0].click();
        else (L.push(document.querySelector('#talk-t').textContent), G.shore.next(true));
      }
      adv(20, null, false);
      return { at, L, i: G.story.t.arc[k].i, on: G.shore.on };
    };
    r.cook = fight('cook', false);
    r.reed = fight('reed', true);
    G.story.t.arc.reed.day = 0;
    G.story.t.told = 0;
    day();
    const n = G.shore.solid.length;
    talk('reed', 1);
    r.end = [G.story.t.arc.reed.end, G.shore.solid.length > n, G.shore.on];
    return r;
  });
  ok('a fight that is part of a story, lost, and it goes on', f.cook.at[0] === 'tale' && f.cook.on && f.cook.i === 2 && f.cook.L.some((l) => /had the lot/.test(l)), f.cook); // prettier-ignore
  ok('and won', f.reed.at[0] === 'tale' && f.reed.i === 3 && f.reed.L.some((l) => /further to fall/.test(l)), f.reed);
  ok('and what she makes at the end of it is there', f.end.join() === 'door,true,true', f.end);
  // Pell, all in one evening
  const q = await p.evaluate(async () => {
    const G = __ets,
      r = {},
      A = () => G.story.t.arc.pell;
    day();
    talk('pell', 0);
    r.one = A().i;
    talk('pell');
    r.two = A().st;
    const P = G.shore.things.find((t) => t.id === 'pell'),
      me = G.sim.p;
    Object.assign(me, { x: P.x + 1.1, z: P.z + 0.6 });
    for (let i = 0; i < 40 && G.panel !== 'talk'; i++) {
      key('KeyJ');
      adv(4, null, false);
      key('KeyJ', 1);
      adv(10, null, false);
    }
    for (let i = 0; i < 20 && G.shore.say0; i++) (G.tale.finish(), G.shore.next(true), adv(8, null, false));
    r.cuts = [A().i, A().st];
    talk('pell', 1);
    r.three = A().i;
    talk('pell', 0);
    adv(80, null, false);
    r.fight = [G.ring.on && G.ring.on.name, G.audio.now().id];
    for (let i = 0; i < 400 && G.ring.on; i++) {
      if (G.mode === 'fight' && i > 6)
        G.sim.enemies.forEach((e) => e.st !== 'dead' && e.st !== 'kneel' && G.sim.hurt(e, 1e5, 0, 0, 'cut'));
      adv(8, null, false);
    }
    adv(120, null, false);
    for (let i = 0; i < 60 && G.shore.say0; i++) {
      G.tale.finish();
      adv(8, null, false);
      if (!G.shore.say0) break;
      G.shore.say0.ask ? document.querySelectorAll('#talk-o button')[0].click() : G.shore.next(true);
    }
    adv(20, null, false);
    r.end = [A().i, A().end, !!G.you.taleP];
    G.goto(0, 0);
    adv(60);
    r.up = !!G.you.taleP;
    r.fin = G.tale.finale();
    return r;
  });
  ok('Pell: the cushion, the cut, the knock', q.one === 1 && q.two === 'asked' && q.cuts[0] === 2 && q.three === 3, q);
  ok('the last fight has its own tune, and it comes up with you', q.fight.join() === 'Pell,pelllast' && q.end.join() === '4,back,true' && q.up, [q.fight, q.end, q.up]); // prettier-ignore
  ok('the last ending is told about all of it', q.fin.pell === 'back' && q.fin.brings.scarf && q.fin.words && q.fin.home.length === ALL.length && !q.fin.ready, q.fin.say); // prettier-ignore
  await wait;
}
// ---------------------------------------------------------------- two weeks away
{
  const s = save(['reed', 'cook'], T({ open: { bite: 0, student: 1 }, shut: { bite: 1 }, at: Date.now() - 15 * 864e5 })),
    p = await open(b, { story: true, save: { ...s, run: { v: 2, floor: 2, room: 1, eaten: [], spared: ['reed'], seats: ['reed', 'cook', 'thread', 'lamp', 'first'], deeds: { kill: 5 }, deaths: 1, time: 100, diff: 'swim', p: { hp: 80, max: 100 } } } }); // prettier-ignore
  const r = await p.evaluate(() => {
    const G = __ets,
      $ = (e) => document.querySelector(e);
    adv(20);
    $('#b-cont').click();
    adv(10, null, false);
    const a = [G.panel, $('#card-t').textContent, document.querySelectorAll('#card-p p').length];
    for (let i = 0; i < 12 && G.panel === 'cards'; i++)
      (G.tale.finish(), adv(3, null, false), $('#card-b').click(), adv(24, null, false));
    adv(60, null, false);
    return [...a, G.run && G.run.floor, G.mode];
  });
  ok(
    'somebody who has been away is told where they were, and then they carry on',
    r.join() === 'cards,Where you were,3,2,fight',
    r,
  );
  const p2 = await open(b, { story: true, save: s }),
    r2 = await p2.evaluate(() => {
      const G = __ets;
      adv(20);
      document.querySelector('#b-cont').click();
      adv(80, null, false);
      const a = [G.shore.on, G.panel, G.shore.say0 ? G.shore.say0.L.length : 0];
      G.shore.skip();
      G.home({ from: 'new' });
      adv(80, null, false);
      return [...a, G.panel];
    });
  ok('or on the sand, once', r2[0] && r2[1] === 'talk' && r2[2] >= 3 && r2[3] === null, r2);
}
// ---------------------------------------------------------------- the end, without anything above the chair and with
{
  const base = { open: { bite: 0, student: 1, chair: 2, water: 3, raft: 3, step: 4, night: 9 }, shut: { bite: 1, student: 2, chair: 3, water: 9, raft: 5, step: 6 }, arc: { pell: { i: 4, end: 'keep' } } }, // prettier-ignore
    o = { ends: { eater: 1, tide: 1, supper: 1 }, led: { tide: { best: 1, open: 1, below: 1, heard: { pool: 1 } } } };
  for (const above of [0, 1]) {
    const p = await open(b, { story: true, save: save(['reed', 'cook', 'toad'], T(base), o) });
    const r = await p.evaluate((above) => {
      const G = __ets,
        seen = [];
      G.story.above(!!above);
      const hunt = () => {
        G.goto(0, 0);
        adv(30, null, false);
        G.run.deeds.kill = 5;
        G.home({ from: 'left' });
        pastResults();
        adv(70, null, false);
        if (G.stage.on === 'tale') seen.push(document.querySelector('#card-t').textContent);
        for (let i = 0; i < 90 && (G.panel === 'cards' || G.panel === 'came'); i++) {
          G.tale.finish();
          adv(4, null, false);
          document.querySelector(G.panel === 'cards' ? '#card-b' : '#cm-go').click();
          adv(24, null, false);
        }
        adv(60, null, false);
      };
      hunt();
      if (above) {
        const f = G.tale.finale();
        seen.push(f.ready);
        f.done('through');
        hunt();
      }
      return [...seen, G.story.q.yours, G.shore.on, G.audio.now().id];
    }, above);
    ok(above ? 'behind the chair, and home again' : 'an end, when there is nothing behind the chair', r.join() === (above ? 'Behind the Chair,true,Only a Door,true,true,shore3' : 'Only a Door,true,true,shore3'), r); // prettier-ignore
  }
}
// ---- the first few times up there is less stair than there is going to be, and nobody who has finished ever sees that
for (const [homes, ends, floor, stops] of [
  [0, {}, 1, 1],
  [1, {}, 1, 0],
  [1, {}, 2, 1],
  [2, {}, 3, 1],
  [3, {}, 3, 0],
  [0, { eater: 1 }, 1, 0],
]) {
  const p = await open(b, { story: true, save: { tutDone: 1, ends, led: { m: {}, blades: ['drowned'], blade: 'drowned', pace: { v: 1, rooms: 3 + homes * 9, homes, open: {}, all: 0, last: -1 } } } }); // prettier-ignore
  const r = await p.evaluate((floor) => {
    const G = __ets,
      seats = ['reed', 'cook', 'thread', 'lamp', 'first'],
      t = () => (G.panel === 'cards' ? document.querySelector('#card-t').textContent : '');
    G.goto(floor, 5, [], seats);
    adv(60);
    if (G.mode === 'intro') G.endIntro();
    for (let i = 0; i < 60 && G.mode === 'fight'; i++) {
      G.sim.enemies.forEach((e) => ((e.spawnT = 0), G.sim.alive(e) && G.sim.hurt(e, 4000, 0, 0, 'tech')));
      adv(8);
    }
    for (let i = 0; i < 30 && G.panel !== 'choice'; i++) adv(20);
    document.querySelector('#ch-sp').click();
    let far = 0;
    for (let i = 0; i < 90 && !far && G.run && G.run.floor === floor; i++) {
      adv(20);
      if (/as far as it goes/.test(t())) far = 1;
      else if (G.panel === 'cards') document.querySelector('#card-b').click();
    }
    if (!far) return [0, G.run && G.run.floor === floor + 1];
    for (let i = 0; i < 20 && G.panel === 'cards'; i++) (G.tale.finish(), document.querySelector('#card-b').click(), adv(20));
    for (let i = 0; i < 20 && G.mode !== 'shore' && G.stage.on !== 'tale'; i++) adv(20);
    return [1, !G.store.get().run];
  }, floor);
  ok(`home ${homes} times${ends.eater ? ' and finished once' : ''}: the stair ${stops ? 'stops after' : 'goes on from'} floor ${floor + 1}`, r[0] === stops && r[1], r); // prettier-ignore
}
await done(b);
