// Somebody on a sofa with a pad and nothing else: every page there is, everything on it, and back out with B; a whole first hunt from a fresh save; spelling;
// prompts for whatever is in somebody's hands, on a page that is already open too; a long mash; no sound, a sleeping screen and a big picture a long way off.
//   PART=pages1,pages2,pages3,pages4,hunt,spell,words,mash,quiet,far node test/sofa.mjs
import { launch, open, ok, done, part, errs } from './lib.mjs';
import { page, go, until, PAD, KIT, LATE } from './sofalib.mjs';
const b = await launch();
// ---------------------------------------------------------------- every page, everything on it, and out again
// where B leaves you: a page, null for the game itself, or 'stay' for somewhere that is only left by choosing something
const NAMES = {
  pages1: { title: 'title', more: 'title', play: 'title', hunt: 'title', saves: 'title', out: 'saves', in: 'saves', credits: 'title', news: 'title', options: 'title', how: 'title' },
  pages2: { marks: 'title', records: 'title', larder: 'title', lardwho: 'title', lardsmall: 'title', lardsword: 'title', practice: 'title' },
  pages3: { swords: null, shoremenu: null, heldgo: null, heldwants: null, heldwear: null, stairmap: null, tides: null, pack: null, road: 'held', shask: null, upage: 'results', duel: null, trials: null },
  pages4: { table: null, two: null, book: null, rt: null, plcamp: null, basket: 'plcamp', window: 'plcamp', held: null, heldyou: 'held', dead: 'stay', reward: 'stay', doors: 'stay', meet: 'stay', choice: 'stay' },
}; // prettier-ignore
for (const [pt, L] of Object.entries(NAMES)) {
  if (!part(pt)) continue;
  const p = await page(b),
    bad = [];
  let n = 0;
  for (const [name, to] of Object.entries(L)) {
    await go(p, name);
    const tabs = await p.evaluate(() => (__ets.menu.on ? __ets.menu.tabs().map((t) => t.id) : []));
    for (const t of tabs.length ? tabs : [null]) {
      if (t) await p.evaluate((t) => (__ets.menu.to(t, true), adv(12, null, false)), t);
      const r = await p.evaluate(() => {
        const r = walk(),
          e = document.activeElement,
          c = document.querySelector('#pa-cur');
        adv(2, null, false);
        still0();
        adv(1, null, false);
        still0();
        const z = c.getBoundingClientRect(),
          q = e.getBoundingClientRect(),
          P = __ets.sofa.top,
          o = r.bad.filter((s) => !/^form has gone/.test(s)); // only there for the sword that is being looked at
        if (!c.classList.contains('on')) o.push('there is no frame round what is chosen');
        else if (z.x > q.x || z.y > q.y || z.right < q.right || z.bottom < q.bottom) o.push('the frame is somewhere else');
        if (q.bottom < 4 || q.top > innerHeight - 4) o.push('what is chosen is off the screen');
        // nothing on it is for somebody else
        const m = /\b(click|mouse|Enter|Esc|tap)\b/i.exec([...P.querySelectorAll('p,button,kbd,span,small')].filter((x) => x.offsetParent && !x.closest('.setart,.setbinds,#o-dev,.setrow,.frnw')).map((x) => x.firstChild && x.firstChild.nodeType === 3 ? x.firstChild.data : '').join(' ')); // prettier-ignore
        if (m) o.push('it says ' + m[0]);
        // and what B does is written down
        if (__ets.menu.on && !__ets.menu.d.stay && !document.querySelector('#mn-f').textContent.includes(__ets.I.LABEL.pad.back)) o.push('B is not named'); // prettier-ignore
        return { n: r.n, bad: o };
      });
      n += r.n;
      if (r.bad.length) bad.push([name, t, ...r.bad.slice(0, 4)]);
    }
    if (to === 'stay') continue;
    const z = await p.evaluate(() => {
      const G = __ets,
        was = G.menu.on ? G.menu.stack.length : 0;
      tap(1, 8);
      until(() => G.mode !== 'wipe', 300);
      adv(6, null, false);
      return [G.at || null, was, G.menu.on ? G.menu.stack.length : 0];
    });
    if (z[0] !== to && (name !== 'upage' || z[0] === name)) bad.push([name, 'B went to', z[0]]);
  }
  ok(`${pt}: with the d-pad everything on every page is got to, it is plain which is chosen, and B goes back (${n} of them)`, !bad.length, bad); // prettier-ignore
}
// ---------------------------------------------------------------- from the very first press to home again
if (part('hunt')) {
  const p = await open(b, { front: true, story: true, viewport: { width: 1280, height: 720 }, deviceScaleFactor: 0.4, init: PAD }); // prettier-ignore
  await p.evaluate(KIT);
  const r = await p.evaluate(async () => {
    const G = __ets,
      o = { stuck: null, seen: {}, focus: [], names: [] },
      wait = (ms) => new Promise((r) => setTimeout(r, ms)),
      stick = (x, z) => {
        const l = Math.hypot(x, z);
        gp.axes[0] = l ? x / l : 0;
        gp.axes[1] = l ? z / l : 0;
      },
      see = (k) => (o.seen[k] = (o.seen[k] || 0) + 1);
    // the title, and what is in your hands
    adv(30, null, false);
    tap(0, 30);
    await wait(90);
    adv(12, null, false);
    o.at = document.activeElement.id;
    tap(0, 30);
    o.first = G.at;
    stick(1, 0);
    adv(20, null, false);
    stick(0, 0);
    for (const i of [2, 5, 0, 3]) tap(i, 30);
    o.all = document.querySelector('#fr-all')?.textContent;
    o.ready = document.querySelector('#fr-next small')?.textContent === `${G.I.LABEL.pad.pause} when you are ready`;
    for (let i = 0; i < 3 && G.at === 'first'; i++) (tap(9, 30), await wait(20));
    // and from there on whatever is up is dealt with by whoever is holding it
    let last = '',
      n = 0;
    const press = (i, w = 1) => tap(i, w, 2);
    for (let t = 0; t < 26000 && !o.home; t++) {
      const now = G.mode + '/' + (G.at || '') + '/' + (document.body.dataset.tut ?? '');
      if (now !== last) (see(now), (last = now), (n = 0));
      if (++n > 2600) {
        o.stuck = now;
        break;
      }
      if (G.at) {
        stick(0, 0);
        adv(24, null, false);
        await wait(
          G.at === 'reward' || G.at === 'doors' || G.at === 'choice' || G.at === 'fuse' || G.at === 'meet' || G.at === 'cards'
            ? 370
            : 5,
        );
        adv(2, null, false);
        const top = G.sofa.top,
          a = document.activeElement;
        if (G.at && top && G.sofa.stops().length && !top.contains(a)) o.focus.push(now);
        // the second fall is where most people would like to go home
        if (G.at === 'choice') press(15, 6);
        press(0, 14);
        continue;
      }
      if (G.mode === 'shore') {
        o.home = 1;
        break;
      }
      if (G.mode !== 'fight') {
        stick(0, 0);
        adv(6, null, false);
        if (G.mode === 'intro') press(0, 6);
        continue;
      }
      const q = G.sim.p,
        L = G.sim.enemies.filter((e) => e.st !== 'dead'),
        w = document.body.dataset.now;
      q.hp = Math.max(q.hp, q.max * 0.5); // this is not about how good they are
      if (w) {
        o.names.push(document.querySelector('#now i').textContent === G.I.LABEL.pad[w]);
        stick(0, 0);
        adv(14, null, false);
        press({ atk: 2, guard: 5, dash: 0, tech: 3 }[w]);
        continue;
      }
      const e = L.sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0];
      if (!e) {
        stick(Math.sin(t / 30), Math.cos(t / 30));
        adv(4, null, false);
        continue;
      }
      const k = document.body.dataset.tut,
        g = L.find((v) => v.st === 'glint' && v.atk && G.sim.glint - v.t < 0.13);
      if (g) {
        stick(...(g.atk.s.red ? [q.x - g.x, q.z - g.z] : [0, 0]));
        press(g.atk.s.red ? 0 : 5);
        continue;
      }
      if (k === '2' || k === '3') {
        stick(0, 0);
        adv(1, null, false);
        continue;
      }
      Math.hypot(e.x - q.x, e.z - q.z) > 1.9 ? stick(e.x - q.x, e.z - q.z) : stick(0, 0);
      adv(3, null, false);
      press(k === '6' && t % 3 === 0 ? 3 : 2, 4);
      if (G.sim.enemies.some((v) => v.master)) for (const v of L) v.hp = Math.min(v.hp, v.max * 0.2);
      // two floors are enough of an evening: stopping, and leaving, by hand
      if (G.run && G.run.floor >= 1 && !k) {
        stick(0, 0);
        press(9, 14);
        o.held = G.at;
        for (let i = 0; i < 12 && document.activeElement.id !== 'b-quit'; i++) press(13, 3);
        o.quit = document.activeElement.id;
        press(0, 40);
        o.ask = document.activeElement.textContent;
        press(15, 4);
        press(0, 60);
      }
    }
    // home: whoever is nearest, what they say, and the menu of the shore
    adv(60, null, false);
    for (let i = 0; i < 60 && G.at; i++) (await wait(5), press(0, 20));
    o.last = [G.mode, G.at, G.I.device];
    press(9, 10);
    o.shore = G.at;
    press(1, 10);
    o.out = G.at;
    o.kills = G.run && G.run.kills;
    return o;
  });
  ok('one press opens it, and somebody is on Start', r.at === 'b-new' && r.first === 'first', [r.at, r.first]);
  ok('what is in their hands is tried, and it says which button goes on', /all of it/.test(r.all) && r.ready, [r.all, r.ready]);
  ok('the lesson stops for the right button, by its picture', r.names.length > 0 && r.names.every(Boolean), r.names);
  ok('a whole first hunt with a pad and nothing else, and home', r.home && !r.stuck, [r.stuck, r.seen]);
  ok('there was a growth to choose, a door, and somebody to eat or not', ['reward', 'doors', 'choice'].every((k) => Object.keys(r.seen).some((s) => s.includes(k))), r.seen); // prettier-ignore
  ok('somebody was always on something', !r.focus.length, r.focus);
  ok('stopping and leaving, by hand, and the safe answer comes first', r.held === 'held' && r.quit === 'b-quit' && r.home, [r.held, r.quit, r.ask]); // prettier-ignore
  ok('on the shore Menu opens its menu and B shuts it', r.shore === 'shoremenu' && r.out === null, [r.last, r.shore, r.out]);
}
// ---------------------------------------------------------------- spelling
if (part('spell')) {
  const p = await page(b);
  await go(p, 'in');
  const r = await p.evaluate(async () => {
    const G = __ets,
      K = '#pa-keys',
      o = {},
      T = $('#menu textarea'),
      to = (c) => {
        // by hand: across and down to it
        for (let i = 0; i < 40; i++) {
          const a = document.activeElement,
            w = [...document.querySelectorAll(`${K} button`)].find((b) => (b.dataset.n === c || b.dataset.c === c) && b),
            [r, q] = [a, w].map((e) => e.getBoundingClientRect());
          if (a === w) return true;
          if (Math.abs(q.y - r.y) > 8) tap(q.y > r.y ? 13 : 12, 2);
          else tap(q.x > r.x ? 15 : 14, 2);
        }
        return false;
      };
    tap(0, 4);
    o.open = [G.sofa.spell.on, $(K).hidden];
    o.type = ['e', 'a', 't'].map((c) => (to(c), tap(0, 2), T.value));
    tap(2, 2);
    o.rub = T.value;
    tap(3, 2);
    o.space = T.value;
    (tap(4, 2), tap(4, 2), to('up'), tap(0, 2), to('s'), tap(0, 2));
    o.along = T.value;
    tap(5, 3);
    // held, it goes on by itself
    gp.buttons[2].pressed = true;
    adv(90, null, false);
    gp.buttons[2].pressed = false;
    adv(3, null, false);
    o.held = T.value;
    o.all = (() => {
      const S = new Set();
      for (const s of ['up', 'up', 'sym'])
        (document.querySelectorAll(`${K} .pk button`).forEach((b) => S.add(b.textContent)), $(`${K} [data-n=${s}]`).click());
      document.querySelectorAll(`${K} .pk button`).forEach((b) => S.add(b.textContent));
      return [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=-_.'].filter((c) => !S.has(c));
    })();
    tap(9, 4);
    o.done = [G.sofa.spell.on, G.at, document.activeElement === T];
    // the wrong way out leaves it as it was
    tap(0, 4);
    (to('q'), tap(0, 2));
    const q = T.value;
    tap(1, 4);
    o.back = [q, T.value, G.at, G.sofa.spell.on];
    // pasting: let, and not let
    const clip = (f) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText: f } });
    clip(async () => 'EATS1.nothing much');
    tap(0, 4);
    (to('paste'), tap(0, 2));
    await new Promise((r) => setTimeout(r, 30));
    o.paste = T.value;
    clip(async () => { throw new Error('no'); }); // prettier-ignore
    tap(0, 2);
    await new Promise((r) => setTimeout(r, 30));
    o.not = $(`${K} p`).textContent;
    // the page goes from under it
    G.menu.shut(null);
    adv(2, null, false);
    o.gone = G.sofa.spell.on;
    return o;
  });
  ok('A on a box opens the letters, and they are written with it', r.open[0] && !r.open[1] && r.type[2] === 'eat', [
    r.open,
    r.type,
  ]);
  ok('X rubs out, Y is a space, the shoulders move along', r.rub === 'ea' && r.space === 'ea ' && r.along === 'eSa ', [r.rub, r.space, r.along]); // prettier-ignore
  ok('X held down goes on rubbing', r.held === ' ' || r.held === '', JSON.stringify(r.held));
  ok('every letter a save is made of is there', !r.all.length, r.all);
  ok('Menu is done, and you are back on the box', !r.done[0] && r.done[1] === 'saves' && r.done[2], r.done);
  ok('B leaves it as it was, and only shuts the letters', r.back[0] !== r.back[1] && r.back[2] === 'saves' && !r.back[3], r.back);
  ok('it pastes where that is allowed, and says so where it is not', r.paste === 'EATS1.nothing much' && /may not look/.test(r.not), [r.paste, r.not]); // prettier-ignore
  ok('it does not stay when the page has gone', !r.gone);
  // the title of a picture, and a fight in the book: the same letters
  await go(p, 'album');
  const s = await p.evaluate(() => {
    const G = __ets,
      I = $('#ph input[type=text]'),
      A = G.ring.album,
      k0 = { ...A.k },
      o = {};
    I.focus();
    adv(2, null, false);
    tap(0, 4);
    o.on = G.sofa.spell.on;
    const v = I.value.length;
    for (let i = 0; i < v; i++) tap(2, 1);
    tap(0, 2);
    tap(9, 4);
    o.title = [A.o.title, I.value, G.at];
    gp.axes[2] = 1;
    adv(20, null, false);
    gp.axes[2] = 0;
    o.turned = A.k.yaw !== k0.yaw;
    gp.buttons[7].pressed = true;
    adv(20, null, false);
    gp.buttons[7].pressed = false;
    o.near = A.k.d < k0.d;
    const x = A.k.x;
    gp.buttons[4].pressed = true;
    gp.axes[2] = 1;
    adv(20, null, false);
    gp.buttons[4].pressed = false;
    gp.axes[2] = 0;
    o.slid = A.k.x !== x;
    o.says = $('#ph .mnote').textContent.includes(G.I.picOf(18));
    tap(1, 6);
    o.back = [G.ring.album.on, G.ring.on && G.ring.on.k];
    tap(1, 6);
    until(() => G.mode === 'shore', 400);
    o.home = G.mode;
    return o;
  });
  ok(
    'a picture is given a title with them',
    s.on && s.title[0] === s.title[1] && s.title[0].length === 1 && s.title[2] === 'ph',
    s,
  );
  ok('the right stick walks round a picture, the triggers come and go, the shoulder slides, and it says so', s.turned && s.near && s.slid && s.says, s); // prettier-ignore
  ok(
    'B goes from the picture to the fight, and from the fight home',
    !s.back[0] && s.back[1] === 'watch' && s.home === 'shore',
    s,
  );
  const w = await go(p, 'watch').then(() =>
    p.evaluate(() => {
      const G = __ets,
        P = [...document.querySelectorAll('#tape button')].map((b) => [
          b.dataset.pap,
          getComputedStyle(b, '::before').content.length > 2,
        ]),
        S = G.ring.show,
        o = { all: P.every((q) => q[0] && q[1]), n: P.length };
      tap(0, 3);
      o.stop = S.frozen;
      const a = S.at;
      tap(15, 3);
      o.on = S.at - a;
      const sp = S.sp;
      tap(6, 3);
      o.speed = S.sp !== sp;
      const v = S.view;
      tap(3, 3);
      o.view = S.view !== v;
      return o;
    }),
  );
  ok('watching a fight: every button has its own on the pad, by its picture', w.all && w.n > 5 && w.stop && w.on > 0 && w.speed && w.view, w); // prettier-ignore
}
// ---------------------------------------------------------------- whatever is in their hands is what it talks about
if (part('words')) {
  const p = await page(b),
    bad = [];
  const read = () =>
    p.evaluate(() => {
      adv(16, null, false);
      const P = [...document.querySelectorAll('.panel.on,#tip.on,#sh-go:not([hidden]),#tape,#dril,#now.on,.tag.on,#plhud')];
      return P.map((e) => [...e.querySelectorAll('kbd,b,p,small,i,button,u')].map((x) => (x.offsetParent && !x.closest('.setnow:not(.on)') && x.firstChild && x.firstChild.nodeType === 3 ? x.firstChild.data : '')).join(' ')).join(' ').replace(/\s+/g, ' '); // prettier-ignore
    });
  for (const n of ['held', 'how', 'first', 'album', 'shore', 'lesson', 'kid']) {
    await go(p, n);
    const a = await read();
    if (!/[\ue000-\ue07f]/.test(a)) bad.push([n, 'no picture of a button on a pad', a.slice(0, 80)]);
    // a key, a pad of another make, and the first one again, with the page open all the while
    await p.keyboard.press('ShiftRight');
    const k = await read();
    if (/[\ue000-\ue07f]/.test(k))
      bad.push([n, 'a picture of a button for somebody on keys', k.match(/.{0,20}[\ue000-\ue07f].{0,20}/)[0]]);
    await p.evaluate(() => ((gp.id = 'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)'), tap(16, 3)));
    const d = await read();
    if (!/[\ue020-\ue03f]/.test(d) || /[\ue000-\ue01f]/.test(d)) bad.push([n, 'still the other maker', d.slice(0, 80)]);
    await p.evaluate(() => ((gp.id = 'Xbox 360 Controller'), tap(16, 3)));
    const x = await read();
    if (!/[\ue000-\ue01f]/.test(x) || /[\ue020-\ue03f]/.test(x))
      bad.push([n, 'not back again', escape((x.match(/.{0,30}[\ue020-\ue03f].{0,20}/) || [x.slice(0, 80)])[0])]);
  }
  ok('what is written changes with what is in somebody’s hands, on a page that is already open', !bad.length, bad);
  // told something else does it
  await go(p, 'how');
  const r = await p.evaluate(() => {
    const G = __ets,
      f = () => $('.setkey .atk kbd').textContent;
    const a = f();
    G.I.rebind('pad', 'atk', 7);
    // the options page tells everybody; here it is done by hand
    G.sofa.dev();
    adv(20, null, false);
    const b = f();
    G.I.setBinds(null);
    return [a === G.I.picOf(2), b === G.I.picOf(7)];
  });
  ok('and with what the buttons have been told to do', r[0] && r[1], r);
  // a knock on the table, and picking the mouse up
  await p.mouse.move(300, 300);
  await p.evaluate(() => tap(16, 3));
  const m = [];
  const cur = () => p.evaluate(() => (adv(2, null, false), [__ets.I.device, document.body.classList.contains('pa-still'), getComputedStyle(document.body).cursor])); // prettier-ignore
  m.push(await cur());
  await p.mouse.move(303, 301);
  m.push(await cur());
  await p.mouse.move(500, 420, { steps: 4 });
  m.push(await cur());
  await p.evaluate(() => tap(16, 3));
  m.push(await cur());
  ok('a mouse that is knocked changes nothing, and one that is picked up has its arrow back until the pad is touched', m[0][1] && m[1].join() === m[0].join() && m[1][2] === 'none' && !m[2][1] && m[2][2] !== 'none' && m[3][1], m); // prettier-ignore
  // it was a mouse that was last used, and what a pad chooses is still plain to see
  await p.mouse.move(520, 400, { steps: 6 });
  await p.mouse.click(700, 700);
  const v = await p.evaluate(() => (tap(13, 3), adv(12, null, false), [document.querySelector('#pa-cur').className, document.activeElement.matches(':focus-visible')])); // prettier-ignore
  ok('after a mouse the frame is round whatever a pad has chosen', /\bon\b/.test(v[0]) && v[1], v);
}
// ---------------------------------------------------------------- anything at all, for a long time
if (part('mash')) {
  const p = await page(b),
    r = { lost: [], n: 0, at: new Set() };
  for (const [start, seed] of [
    ['title', 3],
    ['shoremenu', 11],
    ['duel', 5],
    ['held', 8],
  ]) {
    await go(p, start);
    for (let k = 0; k < 6; k++) {
      const q = await p.evaluate(async ([seed, k]) => {
        const G = __ets,
          o = { lost: [], n: 0, at: {} };
        let s = seed * 7919 + k * 104729;
        const R = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
        for (let i = 0; i < 46; i++) {
          const d = [12, 13, 14, 15, 13, 13, 15, 0, 0, 1, 4, 5, 2, 3, 9][Math.floor(R() * 15)];
          tap(d, 3 + Math.floor(R() * 8), 1 + Math.floor(R() * 3));
          if (i % 9 === 8) await new Promise((r) => setTimeout(r, 70));
          adv(12, null, false);
          const S = G.sofa,
            P = S.spell.on ? S.spell.box : S.top,
            now = () => document.activeElement;
          o.at[G.at] = 1;
          if (S.lost && S.lost < 8) adv(8 - S.lost + 1, null, false); // a page that has only just come up has an eighth of a second to say where they are
          if (!P || G.mode === 'wipe' || G.menu.going || G.menu.cutting || !S.stops(P).length) continue;
          o.n++;
          const a = now();
          if (!P.contains(a) || !a.getClientRects().length || a.closest('[hidden]')) o.lost.push([G.at, G.menu.tab, a.tagName, a.id]);
        }
        return o;
      }, [seed, k]); // prettier-ignore
      r.n += q.n;
      r.lost.push(...q.lost);
      Object.keys(q.at).forEach((a) => r.at.add(a));
    }
  }
  ok(`a long mash, ${r.at.size} pages of it: somebody is always on something that is there (${r.n} times of asking)`, !r.lost.length && r.n > 300, r.lost.slice(0, 8)); // prettier-ignore
}
// ---------------------------------------------------------------- what a browser will not do for a pad
if (part('quiet')) {
  // before there is any sound, and until there is
  let p = await open(b, { front: true, viewport: { width: 640, height: 360 }, init: PAD });
  await p.evaluate(KIT);
  const r = await p.evaluate(() => {
    // as a browser that is strict about it has it: asleep until there is a key
    let up = 0;
    addEventListener('keydown', () => (up = 1), true);
    Object.defineProperty(AudioContext.prototype, 'state', { configurable: true, get: () => (up ? 'running' : 'suspended') });
    const G = __ets,
      A = G.audio,
      line = () => $('#pa-line')?.textContent || '',
      o = {};
    adv(40, null, false);
    o.before = line();
    tap(0, 20);
    o.soon = line();
    adv(100, null, false);
    o.said = line();
    o.quiet = A.asleep();
    return o;
  });
  ok('with a pad and no sound it says why, once, in one line, and not before', !r.before && !r.soon && r.quiet && /key or a click/.test(r.said), r); // prettier-ignore
  await p.keyboard.press('ShiftLeft');
  const s = await p.waitForFunction(() => (adv(2, null, false), !document.querySelector('#pa-line')), null, { timeout: 8000 }).then(() => 1, () => 0); // prettier-ignore
  const again = await p.evaluate(() => (tap(13, 200), !!$('#pa-line')));
  ok('it goes when the sound comes, and does not come back', s && !again, [s, again]);
  // the screen
  p = await page(b);
  const w = await p.evaluate(async () => {
    const G = __ets,
      L = [],
      o = [],
      t = () => new Promise((r) => setTimeout(r, 5)),
      n = async (k) => (adv(4, null, false), await t(), adv(2, null, false), o.push([k, L.filter((q) => !q.off).length]));
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { const q = { off: 0, release: async () => (q.off = 1), addEventListener() {} }; L.push(q); return q; } } }); // prettier-ignore
    await n('title');
    PAGES.shoremenu();
    await n('a menu');
    tap(1, 4);
    await n('shore');
    PAGES.held();
    await n('stopped');
    tap(1, 6);
    await n('fight');
    key('KeyW');
    adv(2);
    key('KeyW', 1);
    await n('keys');
    tap(16, 3);
    await n('pad');
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    await t();
    o.push(['hidden', L.filter((q) => !q.off).length]);
    delete document.hidden;
    // and a window that may not ask is not asked for ever
    let asked = 0;
    navigator.wakeLock.request = async () => (asked++, Promise.reject(new Error('no')));
    G.menu.on && tap(1, 4);
    for (let i = 0; i < 20; i++) (adv(2, null, false), await t());
    o.push(['asked', asked]);
    return Object.fromEntries(o);
  });
  ok('the screen is kept on for the shore and a fight, with a pad, and let go when it is stopped or out of sight', w.shore === 1 && w.fight === 1 && w.pad === 1 && !w.title && !w['a menu'] && !w.stopped && !w.keys && !w.hidden && w.asked < 8, w); // prettier-ignore
}
if (part('far')) {
  // a big picture
  let p;
  const far = [];
  for (const [width, height, opt] of [[1920, 1080, {}], [1280, 720, {}], [1920, 1080, { text: 1.18 }]]) {
    const save = LATE(opt);
    save.led.ship.paMenu = 1;
    p = await page(b, { viewport: { width, height }, deviceScaleFactor: 0.2, save });
    far.push(await p.evaluate(() => {
      SPOTS.shore();
      let n = 0;
      for (let i = 0; i < 160; i++) (adv(10, null, false), $('#pa-line') && /Reading/.test($('#pa-line').textContent) && n++);
      const a = n;
      $('#pa-line')?.remove();
      return [a > 0, !!__ets.ship.led.paFar];
    })); // prettier-ignore
  } // prettier-ignore
  ok('on a big screen it says that the words can be bigger, once ever, and not to anybody who knows', far[0][0] && far[0][1] && !far[1][0] && !far[2][0], far); // prettier-ignore
  // filling the screen
  const f = await page(b).then(async (p) => {
    await go(p, 'options');
    return p.evaluate(async () => {
      __ets.menu.to('picture', true);
      document.documentElement.requestFullscreen = () => Promise.reject(new Error('no'));
      const b = [...document.querySelectorAll('#o-full button')].at(-1);
      b.focus();
      adv(2, null, false);
      tap(0, 3);
      await new Promise((r) => setTimeout(r, 20));
      return (
        document.querySelector('#menu').textContent.includes('F11') || document.body.textContent.includes('F11 on the keyboard')
      );
    });
  });
  ok('it does not pretend that a pad can fill the screen', f);
  // and when something has come loose there is nothing left running but the page that says so
  p = await page(b);
  await p.evaluate(() => (__ship.broke(new Error('a test'), true), 1)).catch(() => 0);
  errs.length = 0; // that one was on purpose
  const hold = async (i) => {
      await p.evaluate((i) => (gp.buttons[i].pressed = true), i);
      await p.waitForTimeout(250);
      await p.evaluate((i) => (gp.buttons[i].pressed = false), i).catch(() => 0);
      await p.waitForTimeout(250);
    },
    on = () => p.evaluate(() => document.activeElement.textContent);
  await p.waitForTimeout(700);
  const x = [await on()];
  (await hold(15), x.push(await on()), await hold(14), x.push(await on()), await hold(0));
  const up = await until(p, () => window.__ets && !document.querySelector('#ship-x'));
  ok('the page for when it breaks can be left with a pad', x[0] === 'Carry on' && x[1] === 'Copy my save' && x[2] === x[0] && up, [x, up]); // prettier-ignore
}
await done(b);
