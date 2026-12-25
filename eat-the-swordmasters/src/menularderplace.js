// Places, as they are, with whoever lives there standing in them, at any hour and in any weather. And every page and ending that has been told, told again.
// Both have a World and a Stage of their own, in the scene behind the menus, so nothing of the hunt or the shore is moved, and stopping half way is only shutting it.
import { FLOORS, SEATS, ENDINGS, SCHOOL, MASTERS, OPENING } from './data.js';
import { V, G, FX, clamp } from './gfx.js';
import { World, AIRS, lend } from './world.js';
import { LIFE } from './kit.js';
import { ROOMSET } from './rooms.js';
import { Stage } from './scenes.js';
import { RIGS, Squid } from './rigs.js';
import { PellRig } from './pellrig.js';
import { UPFLOORS, LAW, reckon } from './upper.js';
import { UPSEATS } from './upperdata.js';
import { HOURS, SKIES } from './liverules.js';
import { HOMEGROUND } from './roadsim.js';
import { SUPPER, TEXT as UNDER } from './below.js';
import { END as SEA } from './roadtalk.js';
import * as Up from './uppertalk.js';
import * as Pl from './pelltalk.js';
import { CHAPTERS } from './tale.js';
import { homes } from './shoretalk.js';
import { el, $ } from './menu.js';
import { few } from './menularder.js';
import { PLACES } from './menulardersay.js';
const { sin, max, min } = Math;
export function places(X) {
  const { c, menu, notes } = X;
  let W = null,
    fx = null;
  const st = menu.stand,
    world = () => {
      if (!W) {
        W = new World(st.scene);
        fx = new FX(st.scene);
      }
      return W;
    },
    // what every one of these needs putting back. f: what else
    borrow = (f) => {
      const back = lend(),
        fov = st.cam.fov,
        sky = st.scene.background.clone(),
        own = [st.sun, st.floor, st.rings];
      own.forEach((o) => (o.visible = false));
      if (fx) fx.im.visible = fx.sp.visible = true;
      return () => {
        f && f();
        fx.clear();
        fx.im.visible = fx.sp.visible = false;
        if (W.g) {
          st.scene.remove(W.g);
          W.g.traverse((o) => o.geometry && !o.userData.keep && o.geometry.dispose());
          W.g = W.key = W.lives = null;
        }
        W.fg.forEach((m) => (m.visible = false));
        st.cam.fov = fov;
        st.scene.background = sky;
        own.forEach((o) => (o.visible = true));
        back();
      };
    },
    // k: half of what is to be seen, up and down, from one step away
    wide = (cam, k) => ((cam.fov = (Math.atan(k) * 360) / Math.PI), cam.updateProjectionMatrix()),
    gap = () => (st.win[2] * innerWidth) / (st.win[3] * innerHeight),
    air = () => {
      G.uFog.value.copy(LIFE.uSky.value);
      G.uOut.value.set(W.P.out);
      G.uShCol.value.set(W.P.sh);
    };
  // ================================================================ places
  const all = (k) => notes.all(k),
    floorOf = (i) => all('floor') > i,
    seen = (k) => !!(notes.L.place || {})[k],
    here = [
      { id: 'tide', name: 'The shallows', on: () => true, who: () => [] },
      ...FLOORS.map((f, i) => ({ id: f.id, name: f.name, on: () => !i || floorOf(i) || seen(f.id) || SEATS[i].some((k) => notes.met(k)), who: () => SEATS[i] })), // prettier-ignore
      ...UPFLOORS.map((f, i) => ({ id: f.id, name: f.name, up: 1, on: () => (c.led().upper || {}).top > i || seen(f.id), who: () => UPSEATS[i], law: LAW[f.id] })), // prettier-ignore
      ...['spit', 'ring', 'bank', 'back', 'deck', 'open1'].map((id) => ({
        id,
        name: { spit: 'The spit', ring: 'The ring of sand', bank: 'The mud', back: 'Something’s back', deck: 'The pier', open1: 'Where it stops' }[id],
        on: () => seen(id) || (id === 'open1' ? !!notes.ends().tide : id === 'back' || id === 'deck' ? (c.led().road || {}).n > 1 : notes.there(Object.keys(HOMEGROUND).find((k) => HOMEGROUND[k] === id))), // prettier-ignore
        who: () => (id === 'open1' ? ['rest'] : Object.keys(HOMEGROUND).filter((k) => HOMEGROUND[k] === id)),
      })),
      { id: 'under', name: 'Under the bottom step', on: () => notes.told('descend'), who: () => ['nobody'] },
    ], // prettier-ignore
    known = () => here.filter((p) => p.on()),
    place = (id) => here.find((p) => p.id === id),
    hasAir = (id) => !['tide', 'under'].includes(id) && c.has('lair');
  X.been = (id) => !!place(id) && place(id).on();
  const at = { hour: 'day', sky: 'clear', room: {} };
  const rooms = (id) => ROOMSET[id].length + (SEATS.concat(UPSEATS).flat().length && place(id).who().some((k) => notes.met(k)) && !['open1', 'tide'].includes(id) ? 1 : 0); // prettier-ignore
  const view = (id) => {
    const p = place(id),
      n = rooms(id),
      r = (at.room[id] || 0) % n,
      seat = r >= ROOMSET[id].length || (id === 'open1' ? 1 : 0),
      folk = p.who().filter((k) => notes.met(k)),
      key = ['place', id, r, hasAir(id) ? at.hour + at.sky : ''].join();
    return {
      key,
      yaw: 0,
      wait: 0.16,
      make() {
        world();
        const C = [],
          back = borrow(() => C.forEach((q) => q.r.dispose())),
          q = hasAir(id) ? { h: at.hour, w: at.sky, a: 1 } : null,
          lives = Object.create(c.live.places);
        Object.assign(lives, { thing: null, W: null, at: null, c: { ...c.live.places.c, fx, play: () => {} } });
        AIRS.of = () => (q && !(q.h === 'day' && q.w === 'clear') ? q : null);
        AIRS.live = (w, i, P, a) => lives.build(w, i, P, a);
        W.calm = c.still();
        const who = seat && folk.length ? folk[(at.who || 0) % folk.length] : null;
        W.set(id, r, who, null);
        const put = (k, x, z, a) => {
          const rig = k === 'you' ? new Squid(st.scene) : RIGS[k](st.scene);
          if (k === 'you') c.dress(rig);
          C.push({ r: rig, o: { k, x, z, y: 0, a, st: k === 'you' ? 'free' : 'idle', t: 0, combo: 0, flash: 0, spawnT: 0, d: MASTERS[k] || {}, r: 0.7, hp: 1, max: 1, eyes: 1, low: 0, phase: 1, master: 1 } }); // prettier-ignore
        };
        // whoever has the room, and you, to show how big it is
        if (who) (put(who, 0.7, -1.8, 0.1), put('you', -1.7, 0.5, 2.6));
        else put('you', 0, 0.8, 0.35);
        let t = 0;
        return {
          update(dt) {
            t += dt;
            W.update(t + 9);
            lives.update(t + 9, dt);
            for (const o of C) ((o.o.t += dt), o.r.update(o.o, dt, 0.3));
            fx.update(dt);
          },
          air,
          after(w, h) {
            // as much of it as there is a gap for, whatever shape the gap is. It only has a back, so it can only be turned a little
            const cam = st.cam,
              [, , ww, wh] = st.win,
              slim = (ww * w) / (wh * h) < 1,
              H = slim ? (who ? 8.6 : 7.4) : 5.9,
              d = 14;
            st.yaw = clamp(st.yaw, -0.42, 0.42);
            const a = st.yaw + (c.still() ? 0 : 0.05 * sin(t * 0.13));
            wide(cam, H / (2 * d * wh));
            cam.position.set(d * sin(a), 3, d * Math.cos(a) + 0.4);
            cam.lookAt(0, H * 0.42, 0);
          },
          dispose: back,
        };
      },
    };
  };
  const redo = () => menu.look(view(at.id || 'tide'));
  X.part('places', {
    name: 'Places',
    field: 'weir',
    leaf: X.slim,
    count: () => few(known().length, 'place'),
    sub: () => few(known().length, 'place'),
    face: () => view(known()[known().length - 1].id),
    body(box, m) {
      const air = [el('div', 'lardpick'), el('div', 'lardpick')];
      if (c.has('lair')) {
        air[0].append(
          ...HOURS.map((h) => m.btn('h_' + h, { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' }[h], () => ((at.hour = h), menu.draw(), redo()), { on: at.hour === h })), // prettier-ignore
        );
        air[1].append(
          ...SKIES.map((s) => m.btn('w_' + s, { clear: 'Clear', rain: 'Rain', wind: 'Wind', fog: 'Fog' }[s], () => ((at.sky = s), menu.draw(), redo()), { on: at.sky === s })), // prettier-ignore
        );
        air.forEach((q) => q.querySelectorAll('button').forEach((b) => (b.className = '')));
      }
      box.append(
        m.rows(
          ...known().map((p, i) => {
            const L = p.who().filter((k) => notes.met(k)).map((k) => X.nameOf(k)); // prettier-ignore
            return m.row(p.id, p.name, PLACES[p.id] + (L.length ? ` ${L.join(', ')}.` : ''), null, () => another(p.id), { first: p.id === (at.id || (i ? '' : p.id)) }); // prettier-ignore
          }),
        ),
      );
      if (c.has('lair')) box.prepend(...air);
    },
    view(k) {
      if (!k || !place(k)) return at.id ? view(at.id) : undefined;
      at.id = k;
      return view(k);
    },
    foot: () => [
      ['tech', 'Another part of it', () => another(at.id || 'tide')],
      ...(c.has('lair') ? [['swap', 'Another hour', () => ((at.hour = HOURS[(HOURS.indexOf(at.hour) + 1) % 4]), menu.draw(), redo())]] : []), // prettier-ignore
    ],
  });
  const another = (id) => {
    const n = rooms(id);
    at.id = id;
    at.room[id] = ((at.room[id] || 0) + 1) % n;
    if (!at.room[id]) at.who = (at.who || 0) + 1;
    redo();
  };
  // ================================================================ scenes
  const led = () => c.led(),
    spared = () => homes(c.shore.S, led()).filter((k) => k !== 'first'),
    ate = () => Object.keys(led().m).filter((k) => led().m[k].ate > 0 && SCHOOL[k]).slice(0, 5), // prettier-ignore
    many = (k) => {
      const n = spared().filter((q) => SCHOOL[q]).slice(0, 5).map((q) => SCHOOL[q]), // prettier-ignore
        T = ENDINGS[k].text.map((l) => l.replace('{who}', n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || 'nobody yet')); // prettier-ignore
      return T;
    },
    pell = (page) => {
      const L = led().pellrun || {};
      return { s: 'pell', d: { pics: page.map((p) => p[0]), chair: (L.told || {}).post, swords: Object.keys(L.met || {}).filter((k) => L.met[k].kept).slice(0, 5), who: Object.keys(L.met || {}) }, L: page.map((p) => p[1]) }; // prettier-ignore
    };
  // id: as in menulardernote.js. make: which scene, what it is told, the words, one to a beat, and what is playing
  const SHOWS = [
    { h: 'How it began' },
    { id: 'opening', name: 'The Tide', make: () => ({ s: 'opening', d: {}, L: OPENING, tune: 'tide' }) },
    { h: 'What your arm wrote' },
    ...CHAPTERS.filter((q) => q.id !== 'bite').map((q) => ({ id: 't_' + q.id, name: q.name, make: () => {
      const L = c.story.pageOf(q.id),
        f = c.story.facts();
      return { s: 'tale', d: { pics: L.map((l) => l[0]), home: f.home, scarf: f.road.done, ch: q.id }, L: L.map((l) => l[1]), tune: 'chapter' };
    } })),
    { h: 'How it ended' },
    ...Object.keys(ENDINGS).map((k) => ({ id: k, name: ENDINGS[k].title, make: () => {
      const T = many(k);
      return { s: k, d: { n: T.length, eaten: ate(), spared: spared() }, L: T, tune: 'ending_' + k };
    } })),
    { id: 'descend', name: UNDER.step[0], make: () => ({ s: 'descend', d: {}, L: UNDER.open, tune: 'under' }) },
    { id: 'supper', name: SUPPER.title, make: () => {
      const cook = spared().includes('cook'),
        L = SUPPER.text(cook);
      return { s: 'supper', d: { n: L.length, cook, spared: spared() }, L, tune: 'ending_supper' };
    } },
    { id: 'andback', name: SEA.title, make: () => ({ s: 'andback', d: { went: true, spared: spared() }, L: SEA.cards(true, 0), tune: 'ending_tide' }) },
    { id: 'chairs', name: 'Behind the Chair', make: () => ({ s: 'chairs', d: { first: 1 }, L: Up.CHAIR.then, tune: 'stair' }) },
    ...Object.keys(Up.ENDTEXT).map((k) => ({ id: 'up_' + k, name: Up.ENDTEXT[k].title, make: () => {
      const K = reckon({ eaten: ate(), spared: spared() }, led(), homes(c.shore.S, led()), { kid: null }),
        B = Up.finale(k, K);
      return { s: 'upend', d: { id: k, B, K }, L: B.map((b) => b.t), tune: 'uplast' };
    } })),
    { h: 'From inside a scabbard' },
    ...Pl.PARTS.map((p) => ({ id: 'p_' + p.id, name: p.name, make: () => ({ ...pell(p.page), tune: 'chapter' }) })),
    ...Object.keys(Pl.ENDS).flatMap((k) => [
      { id: 'pe_' + k, name: Pl.ENDS[k].name, make: () => ({ ...pell(Pl.ENDS[k].page), tune: 'lull' }) },
      { id: 'p_a_' + k, name: `${Pl.ENDS[k].name}, afterwards`, make: () => ({ ...pell(Pl.ENDS[k].after), tune: 'chapter' }) },
    ]),
    { id: 'p_both', name: 'The Window', make: () => ({ ...pell(Pl.BOTH), tune: 'chapter' }) },
  ]; // prettier-ignore
  const told = () => SHOWS.filter((q) => q.id && notes.told(q.id));
  X.shows = told;
  X.part('scenes', {
    name: 'Scenes',
    field: 'night',
    on: () => told().length > 0,
    count: () => few(told().length, 'scene'),
    sub: () => 'Told again, as they were',
    face: () => 'you',
    body(box, m) {
      const L = told();
      for (let i = 0; i < SHOWS.length; i++) {
        const q = SHOWS[i];
        if (q.h) {
          const S = [];
          for (let j = i + 1; j < SHOWS.length && !SHOWS[j].h; j++) if (L.includes(SHOWS[j])) S.push(SHOWS[j]);
          if (S.length) box.append(m.h(q.h), m.rows(...S.map((s) => m.row(s.id, s.name, null, 'Watch', () => m.open('lardscene', { id: s.id }), { cut: 0 })))); // prettier-ignore
        }
      }
      if (L.length < 4) box.append(el('p', '', 'Anything else that happens will be here afterwards.'));
    },
    view: (k) => (k && SHOWS.some((q) => q.id === k) ? frame0(k) : undefined),
  });
  let now = null; // the one being watched
  // the first picture of it, standing still in the gap
  const frame0 = (id) => theatre(id, 1);
  // small: only a glimpse of it, in the gap, before anybody has asked for it
  const theatre = (id, small) => ({
    key: (small ? 'glimpse_' : 'scene_') + id,
    yaw: 0,
    wait: small ? 0.2 : 0.02,
    make() {
      world();
      const q = SHOWS.find((s) => s.id === id).make(),
        you = q.s === 'pell' ? new PellRig(st.scene) : new Squid(st.scene);
      if (q.s === 'pell') Object.assign(you, { pl: () => null, worn: () => ({}), seams: () => false });
      else c.dress(you);
      let S = null;
      const back = borrow(() => {
        S && S.stop();
        you.dispose();
        now = null;
      });
      AIRS.of = null;
      AIRS.live = null;
      W.calm = c.still();
      W.set('tide');
      const cp = V(),
        cl = V();
      let cut = 1,
        beat = 0,
        k = {};
      let t = 0;
      const shape = () => (small ? gap() : innerWidth / innerHeight);
      S = new Stage({ scene: st.scene, world: W, fx, calm: c.still(), play: (n, o) => !small && c.A.play(n, o), cut: () => (cut = 1), you: () => you, portrait: () => shape() < 0.8, aspect: shape, gaze: () => 0 }); // prettier-ignore
      S.start(q.s, q.d);
      if (!small) ((now = { L: q.L, i: 0, go: (i) => S.beat((beat = i)) }), say());
      return {
        update(dt) {
          t += dt;
          if (small && S.t > 2.6) return (fx.update(dt), W.update(t + 9)); // it waits there, for you
          W.update(t + 9);
          S.update(dt);
          you.update(Object.assign(k, { sag: 0 }, S.q), dt);
          fx.update(dt);
        },
        air,
        after(w, h, dt) {
          const cam = st.cam;
          if (cut) (cp.copy(S.tp), cl.copy(S.tl), (cut = 0));
          const r = 1 - Math.exp(-14 * dt);
          cp.lerp(S.tp, r);
          cl.lerp(S.tl, r);
          if (!small) cam.clearViewOffset(); // the whole of the screen. In the gap, it is made to fit
          cam.position.copy(cp);
          wide(cam, Math.tan(Math.PI / 10) / (small ? st.win[3] : 1));
          cam.lookAt(cl);
          if (!small) cam.rotateX(h < 480 ? -0.12 : -0.075);
        },
        dispose: back,
      };
    },
  });
  const next = () => {
    if (!now) return;
    if (now.i >= now.L.length - 1) return void menu.back();
    now.i++;
    now.go(now.i);
    say();
  };
  const say = () => {
    const p = $('lardline');
    if (!p || !now) return;
    p.textContent = now.L[now.i];
    $('lardnext').textContent = now.i < now.L.length - 1 ? 'Go on' : 'The end';
  };
  X.add('lardscene', {
    name: (a) => SHOWS.find((q) => q.id === a.id).name,
    leaf: 'none',
    field: 'night',
    body(box, t, a, m) {
      const q = SHOWS.find((s) => s.id === a.id).make(),
        p = el('p', '', q.L[0]);
      p.id = 'lardline';
      p.setAttribute('aria-live', 'polite');
      box.append(p, m.btn('next', 'Go on', next, { first: 1, id: 'lardnext' }));
      X.lull();
      c.A.music(q.tune, 0);
      notes.put('seen', a.id, 1);
    },
    view: (k, t, a) => theatre(a.id),
    // anywhere on the picture will do
    every: (dt, i) => {
      if (i.atk || i.dash) next();
    },
    out: () => X.quiet(),
  });
  $('mn-win').addEventListener('click', () => menu.on && menu.top.id === 'lardscene' && next());
  // the music goes back to what it was, whatever that was
  X.lull = () => (X.was = X.was || { ...c.A.now() });
  X.quiet = () => {
    if (X.was) c.A.music(X.was.id === 'other' ? 'tide' : X.was.id, X.was.l);
    X.was = null;
  };
}
