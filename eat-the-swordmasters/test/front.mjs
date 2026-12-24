// The title and everything it leads to: by mouse, keys, pad and thumb; back everywhere; every way to play really starts; the first minute; three saves, some of
// them spoilt; fights when nobody is there; leaving at odd moments; every window size and the largest letters, with nothing off the edge.
//   PART=words | first | hunt | ways | saves | alone | sizes | odd node test/front.mjs
import { launch, open, ok, done, part, until, freeze } from './lib.mjs';
import { NEW, MID, FULL, KEYS } from './frontsaves.mjs';
import { unpack, check } from '../src/replay.js';
import { FIGHTS } from '../src/frontfights.js';
import { gist } from '../src/shipsaves.js';
const b = await launch(),
  SIZE = { width: 640, height: 360 },
  // a press that is a real one, and the page moved on by hand until the word has been cut
  tools = () => {
    const $ = (s) => document.querySelector(s);
    window.$ = $;
    window.at = () => (__ets.menu.on ? __ets.menu.top.id : __ets.panel);
    window.pads = () => {
      window.gp = {
        connected: true,
        id: 'Xbox',
        index: 0,
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      };
      navigator.getGamepads = () => [gp];
    };
    window.tapPad = (i) => {
      gp.buttons[i].pressed = true;
      adv(1, null, false);
      gp.buttons[i].pressed = false;
      adv(1, null, false);
    };
    // everything there is to press, that is off the side, or too small for a thumb, or whose letters are too small to read
    window.bad = (tag) => {
      const o = [],
        P = __ets.menu.on ? $('#menu') : $('.panel.on');
      document.getAnimations().forEach((a) => a.finish());
      for (const e of P.querySelectorAll('button,input,textarea,summary')) {
        if (!e.offsetParent || getComputedStyle(e).visibility === 'hidden' || e.type === 'file') continue;
        const q = e.getBoundingClientRect(),
          n = `${tag} ${e.id || e.dataset.k || e.dataset.tab || e.textContent.slice(0, 14)}`;
        if (e.closest('#mn-tabs')) continue; // that row slides
        if (q.left < -2 || q.right > innerWidth + 2) o.push(n + ' off the side');
        if (e.classList.contains('word') && e.scrollWidth > e.clientWidth + 3) o.push(n + ' is cut short');
        if (q.height < 43 || q.width < 40) o.push(`${n} ${Math.round(q.width)}x${Math.round(q.height)}`);
      }
      const x = $('#mn-b');
      if (__ets.menu.on && x.scrollWidth > x.clientWidth + 3) o.push(tag + ' is too wide');
      for (const e of P.querySelectorAll('p,span,small,em,b,i,h3,button')) {
        if (!e.offsetParent || !e.firstChild || e.firstChild.nodeType !== 3 || !e.firstChild.data.trim()) continue;
        const z = parseFloat(getComputedStyle(e).fontSize) * (parseFloat(getComputedStyle($('#mn-b')).zoom) || 1);
        if (z < 12.9) o.push(`${tag} "${e.textContent.slice(0, 16)}" ${z}`);
      }
      return o;
    };
  },
  page = async (save, o = {}) => {
    const p = await open(b, { save, viewport: SIZE, ...o });
    await p.evaluate(tools);
    p.w = (n = 1) => p.evaluate((n) => adv(n, null, false), n);
    p.key = async (k) => {
      await p.keyboard.press(k);
      await p.w(2);
      await p.waitForTimeout(70);
    };
    // on a word: it is cut, and then it does what it does
    p.pick = async (s, how = 'click') => {
      if (how === 'key') await p.focus(s);
      how === 'key' ? await p.keyboard.press('Enter') : how === 'tap' ? await p.tap(s) : await p.click(s);
      await p.w(24);
      await p.waitForTimeout(70);
    };
    p.at = () => p.evaluate(() => at());
    return p;
  };
// ---------------------------------------------------------------- the words
if (part('words')) {
  // somebody who has never been here
  let p = await page(NEW, { front: true });
  const see = () => p.evaluate(() => [...document.querySelectorAll('#title button')].filter((e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map((e) => e.firstChild.data)); // prettier-ignore
  const quiet = await see();
  ok('the first thing it says is to press anything, and there is nothing else to press', !quiet.length && (await p.isVisible('#t-press')), quiet); // prettier-ignore
  await p.w(3);
  await p.mouse.click(320, 300);
  await p.w(3);
  const first = await see();
  ok('one press, and that press does nothing else', (await p.at()) === 'title' && first[0] === 'Start' && first.includes('Options'), first); // prettier-ignore
  ok('somebody new is asked very little', first.length <= 5 && !first.includes('Ways to play') && !first.includes('Continue'), first); // prettier-ignore
  const sound = await p.evaluate(() => {
    __ship.again();
    return new Promise((r) => setTimeout(() => r(__ets.front.waiting), 300));
  });
  ok('it is only asked once for a page', sound === false);
  // a tap right where a word is about to be
  p = await page(MID, { front: true, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await p.w(3);
  const spot = await p.evaluate(() => {
    const r = $('#b-cont').getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  });
  await p.touchscreen.tap(...spot);
  await p.w(40);
  await p.waitForTimeout(100);
  const tapped = await p.at();
  await p.touchscreen.tap(...spot);
  await p.w(90);
  ok(
    'a tap where a word turns up is not a tap on the word, and the next one is',
    tapped === 'title' && (await p.evaluate(() => __ets.mode)) === 'fight',
    tapped,
  );
  // by a key, and by a pad
  for (const [how, f] of [
    ['a key', () => p.keyboard.press('KeyG')],
    ['Enter', () => p.keyboard.press('Enter')],
    ['a pad', () => p.evaluate(() => (pads(), adv(2, null, false), tapPad(0)))],
  ]) {
    p = await page(MID, { front: true });
    await p.w(3);
    await f();
    await p.w(20);
    await p.waitForTimeout(150);
    await p.w(20);
    ok(`${how} will do, and does not also pick the first word`, (await p.at()) === 'title' && !(await p.evaluate(() => __ets.front.waiting))); // prettier-ignore
  }
  // the words for three sorts of people
  const words = (s) => p.evaluate((s) => [...document.querySelectorAll(s + ' .word')].filter((e) => e.offsetParent).map((e) => e.firstChild.data), s); // prettier-ignore
  const mid = await words('#t-words');
  ok('half way up: what it goes back to is the first word', mid[0] === 'Continue' && /Shell Abbey, 2 deaths/.test(await p.textContent('#b-cont-d')), mid); // prettier-ignore
  ok('never more than six', mid.length <= 6, mid.length);
  p = await page(FULL);
  const full = await words('#t-words');
  ok('nor for somebody who has done all of it, and they go back to the shore', full.length === 6 && /shore, where \d+ live/.test(await p.textContent('#b-cont-d')), full); // prettier-ignore
  await p.pick('#b-more');
  const more = await words('#t-more');
  ok('the rest are behind More', ['Saves', 'What is new', 'Credits', 'Back'].every((w) => more.includes(w)) && more.length <= 7, more); // prettier-ignore
  await p.key('Escape');
  ok('and back is back', !(await p.evaluate(() => $('#t-words').hidden)) && (await p.at()) === 'title');
  // every word, by each kind of hand, and back again to the word you left by
  const WAYS = [['b-new', 'hunt'], ['b-play', 'play'], ['b-lard', 'larder'], ['b-saves', 'saves'], ['b-about', 'news'], ['b-cred', 'credits']]; // prettier-ignore
  const lost = [];
  for (const how of ['click', 'key']) {
    for (const [w, to] of WAYS) {
      if (['b-saves', 'b-about', 'b-cred'].includes(w)) await p.pick('#b-more', how);
      await p.pick('#' + w, how);
      if ((await p.at()) !== to) lost.push(`${how} ${w} went to ${await p.at()}`);
      await p.key('Escape');
      await p.waitForTimeout(60);
      const on = await p.evaluate(() => document.activeElement.id);
      if ((await p.at()) !== 'title') lost.push(`${how} ${w} did not come back`);
      if (on !== w) lost.push(`${how} ${w} came back to ${on}`);
      if (await p.evaluate(() => __ets.front.more)) await p.key('Escape');
    }
  }
  // a pad and nothing else: down to each, in, and out
  await p.evaluate(() => (pads(), $('#b-cont').focus(), adv(2, null, false)));
  for (let i = 0; i < 6; i++) {
    const r = await p.evaluate(async (i) => {
      const L = [...document.querySelectorAll('#t-words .word')].filter((e) => e.offsetParent);
      L[i].focus();
      if (['b-cont', 'b-more', 'b-opt'].includes(L[i].id)) return null;
      tapPad(0);
      adv(24, null, false);
      const a = at();
      tapPad(1);
      adv(3, null, false);
      return [L[i].id, a, at()];
    }, i);
    if (r && (r[1] === 'title' || r[2] !== 'title')) lost.push('pad ' + r);
  }
  ok('every word leads somewhere and back, by mouse, by keys and by pad, to where you were', !lost.length, lost.slice(0, 5));
  // the one standing there
  await p.mouse.move(630, 4); // a mouse that is on a word is what it looks at, whatever the keys say
  const looks = await p.evaluate(() => {
    const L = [...document.querySelectorAll('#t-words .word')].filter((e) => e.offsetParent),
      q = __ets.stage.q,
      aim = (e) => (e.focus(), adv(50, null, false), [q.a, q.frontAim && q.frontAim.y, q.frontAim && q.frontAim.x]);
    const a = aim(L[0]),
      z = aim(L[L.length - 1]);
    __ets.front.c.swing();
    adv(8, null, false);
    return [a, z, q.st];
  });
  ok('whoever is standing there points at the word you are on, and cuts when it is cut', looks[0][0] < -0.2 && looks[1][1] < looks[0][1] - 0.05 && looks[2] === 'atk', looks); // prettier-ignore
}
// ---------------------------------------------------------------- the first minute
if (part('first')) {
  let p = await page(NEW, { front: true });
  await p.mouse.click(300, 300);
  await p.w(20);
  await p.pick('#b-new', 'key');
  ok('somebody new is shown what is in their hands first', (await p.at()) === 'first');
  const lit = () => p.evaluate(() => [...document.querySelectorAll('.fre.lit')].map((e) => e.dataset.act).join());
  for (const k of ['KeyD', 'KeyJ', 'KeyK']) await p.key(k);
  const three = await lit();
  await p.key('Space');
  ok('each lights as it is pressed, and Space there is only a dash', three === 'move,atk,guard' && (await lit()) === 'move,atk,guard,dash' && (await p.evaluate(() => $('#mn-s').textContent)) === '1 of 3', three); // prettier-ignore
  await p.key('KeyQ');
  ok('that is all of it', /all of it/.test(await p.textContent('#fr-all')));
  await p.key('Enter');
  await p.w(30);
  ok('and on to how loud it is', (await p.evaluate(() => $('#mn-s').textContent)) === '2 of 3');
  await p.focus('[data-k=v_sfx]');
  await p.key('ArrowLeft');
  ok('which is kept', (await p.evaluate(() => __ets.store.get().opt.sfx)) < 0.8);
  await p.key('Escape');
  ok('back goes back one of them', (await p.evaluate(() => $('#mn-s').textContent)) === '1 of 3');
  for (let i = 0; i < 2; i++) await p.pick('#fr-next', 'key');
  await p.click('[data-k="text_1.36"]');
  await p.w(3);
  ok('and the letters are the size you said, at once', (await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ts'))) === '1.36'); // prettier-ignore
  await p.pick('#fr-next', 'key');
  await p.w(80);
  ok('and then into the water', (await p.evaluate(() => [__ets.panel, __ets.stage.on].join())) === 'cards,opening');
  await p.evaluate(() => __ets.toTitle());
  await p.w(60);
  await p.pick('#b-new', 'key');
  await p.w(80);
  ok('it is never asked again', (await p.evaluate(() => __ets.panel)) === 'cards');
  // gone past at once, and in the second place of somebody who has a first
  p = await page(NEW, { front: true });
  await p.mouse.click(300, 300);
  await p.w(20);
  await p.pick('#b-new');
  await p.click('#fr-skip');
  await p.w(80);
  ok('it can be skipped with one press', (await p.evaluate(() => __ets.panel)) === 'cards');
  p = await page(MID);
  await p.evaluate(() => (__ship.saves.choose(1), __ship.again()));
  await until(p, () => window.__ets && __ets.panel === 'title');
  ok('a second person on the same machine is not asked', await p.evaluate(() => __ets.front.met()));
  // with a pad, the button that is Yes everywhere else is a dash until all of it is lit
  p = await page(NEW, { front: true });
  const pad = await p.evaluate(() => {
    pads();
    adv(2, null, false);
    tapPad(0);
    adv(30, null, false);
    __ets.menu.open('first');
    adv(3, null, false);
    tapPad(0);
    tapPad(2);
    tapPad(5);
    tapPad(3);
    const a = [$('#mn-s').textContent, document.querySelectorAll('.fre.lit').length];
    tapPad(9);
    adv(3, null, false);
    return [...a, $('#mn-s').textContent].join();
  });
  ok('a pad: every button is only itself, and the menu button goes on', pad === '1 of 3,4,2 of 3', pad);
  // a thumb
  p = await page(NEW, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, front: true });
  await p.touchscreen.tap(200, 500);
  await p.w(30);
  await p.waitForTimeout(80);
  await p.pick('#b-new', 'tap');
  await p.waitForTimeout(300);
  for (const a of ['atk', 'guard', 'dash', 'tech']) await p.tap('.frt.' + a);
  await p.w(3);
  ok('a thumb has buttons of its own to try', (await lit()) === 'atk,guard,dash,tech', await lit());
}
// ---------------------------------------------------------------- setting out
if (part('hunt')) {
  let p = await page(FULL);
  await p.evaluate(() => __ets.store.set({ run: null }));
  await p.pick('#b-new', 'key');
  ok('one press from there is enough', (await p.evaluate(() => document.activeElement.id)) === 'fr-go');
  const L = await p.evaluate(() => {
    const G = __ets,
      out = {};
    for (const k of ['tide', 'swim', 'abyss']) ($(`[data-diff=${k}]`).click(), adv(40, null, false), (out[k] = [G.store.get().opt.diff, G.menu.stand.set.k, G.menu.stand.scene.background.getHexString()])); // prettier-ignore
    $('[data-k=b_penance]').click();
    $('[data-k=t_4]').click();
    $('[data-k=w_loud]').click();
    $('[data-k=k_1]').click();
    adv(10, null, false);
    out.hand = G.menu.stand.r.bl;
    out.line = $('#fr-go small').textContent;
    return out;
  });
  ok('three waters, and each looks like itself', new Set(['tide', 'swim', 'abyss'].map((k) => L[k][2])).size === 3 && ['tide', 'swim', 'abyss'].every((k) => L[k][0] === k && L[k][1] === k), L); // prettier-ignore
  ok('the sword you choose is in the hand you see', L.hand === 'penance', L.hand);
  ok('and the button says all of it', /The trench, with Penance and .*Singing/.test(L.line), L.line);
  const moves = await p.evaluate(() => {
    const s = new Set();
    for (let i = 0; i < 200; i++) (adv(2, null, false), s.add(__ets.menu.stand.o.st + (__ets.menu.stand.o.combo || 0)));
    return [...s].join();
  });
  ok('and going through every blow it has', /atk0/.test(moves) && /atk1/.test(moves), moves);
  await p.pick('#fr-go');
  await p.w(120);
  const r = await p.evaluate(() => {
    const G = __ets;
    return [G.mode, G.run.diff, G.run.blade, G.run.tide, G.run.way, !!(G.run.kid && G.run.kid.on), G.menu.stack.length, !!G.menu.stand.r]; // prettier-ignore
  });
  ok('Go up goes up, with all of it, and nobody is left standing in the menu', r.join() === 'fight,abyss,penance,4,loud,true,0,false', r); // prettier-ignore
  // half way up is something to lose
  await p.evaluate(() => (__ets.store.set({ run: { v: 2, floor: 2, room: 1, deaths: 1, eaten: [], p: { hp: 50, max: 100 } } }), __ets.toTitle(), adv(70))); // prettier-ignore
  await p.pick('#b-new');
  const keep = await p.evaluate(() => [$('[data-k=b_penance]').getAttribute('aria-pressed'), $('[data-k=w_loud]').getAttribute('aria-pressed'), $('[data-k=k_1]').getAttribute('aria-pressed')].join()); // prettier-ignore
  ok('it remembers what you chose last time', keep === 'true,true,true', keep);
  await p.pick('#fr-go');
  const q = await p.evaluate(() => [$('#mn-ask').hidden, document.activeElement.textContent, !!__ets.store.get().run]);
  ok('leaving a hunt for good is asked about, and the safe answer is the one you are on', q.join() === 'false,Keep it,true', q);
  await p.key('Escape');
  ok('and Escape is no', (await p.at()) === 'hunt' && (await p.evaluate(() => __ets.store.get().run.floor)) === 2);
  await p.click('[data-k=shore]');
  await p.w(90);
  ok('the shore is still there to walk down to first, and the hunt keeps', await p.evaluate(() => __ets.mode === 'shore' && __ets.store.get().run.floor === 2)); // prettier-ignore
  // somebody who has never been home goes by way of the shore, as ever
  p = await page({ tutDone: 1 });
  await p.pick('#b-new');
  await p.w(90);
  ok('somebody who has not been home yet goes there', await p.evaluate(() => __ets.mode === 'shore'));
}
// ---------------------------------------------------------------- every way to play
if (part('ways')) {
  const p = await page(FULL);
  const go = async (id) => p.evaluate(async (id) => {
    const G = __ets;
    if (G.pell.on) G.pell.off();
    G.store.set({ run: null });
    G.toTitle();
    adv(60, null, false);
    $('#b-play').click();
    for (const t of ['stair', 'ring', 'else']) if (!$(`#mn-b [data-k=${id}]`)) G.menu.to(t);
    adv(12, null, false);
    const b = $(`#mn-b [data-k=${id}]`);
    if (!b) return 'not there';
    b.focus();
    adv(12, null, false);
    const seen = !!(G.menu.stand.r || G.menu.stand.set);
    b.click();
    adv(20, null, false);
    if (at() === 'hunt') ($('#fr-go').click(), adv(20, null, false));
    adv(120, null, false);
    const r = G.run || {};
    return [seen, G.mode, G.panel || '', r.rush ? 'rush' : r.road ? 'road' : r.upper ? 'upper' : r.below ? 'below' : G.run ? 'stair' : '', G.pell.on ? 'pell' : ''].join(); // prettier-ignore
  }, id); // prettier-ignore
  const WANT = { hunt: 'true,fight,,stair,', shore: 'true,shore,,,', tides: 'true,fight,,stair,', rush: 'true,reward,reward,rush,', short: 'true,cards,cards,upper,', under: 'true,cards,cards,below,', duel: 'true,shore,rg,,', trials: 'true,shore,rg,,', table: 'true,shore,rg,,', two: 'true,shore,rg,,', book: 'true,shore,bk,,', road: 'true,cards,cards,road,', pell: 'true,cards,cards,,pell' }; // prettier-ignore
  for (const id of Object.keys(WANT)) {
    const r = await go(id);
    ok(`${id} can be seen, and really starts`, r === WANT[id], r);
  }
  const tab = await p.evaluate(() => (__ets.pell.on && __ets.pell.off(), __ets.toTitle(), adv(60, null, false), __ets.front.modes.find((m) => m.id === 'table').go(), adv(120, null, false), __ets.ring.ui.tab)); // prettier-ignore
  ok('and at the page it said', tab === 'table', tab);
  // what somebody in the middle of it sees: only what they have met, and true hints
  const q = await page(MID),
    L = await q.evaluate(() => __ets.front.modes.map((m) => [m.id, !!m.go, m.what]));
  ok('nobody is shown what has not turned up', !L.some(([k]) => ['pell', 'road', 'under', 'short', 'rush', 'tides'].includes(k)) && L.some(([k, on]) => k === 'trials' && on), L.map((l) => l[0])); // prettier-ignore
  const w = await q.evaluate(() => {
    __ets.setLed({ ring: { v: 1, n: 0, has: { ring: 1 } } });
    $('#b-play').click();
    adv(3, null, false);
    __ets.menu.to('ring');
    const b = $('[data-k=trials]');
    b.click();
    adv(30, null, false);
    return [b.getAttribute('aria-disabled'), at()].join();
  });
  ok('what is only a shape says so, and goes nowhere', w === 'true,play', w);
}
// ---------------------------------------------------------------- three of you
if (part('saves')) {
  const K = KEYS(MID, FULL, null),
    init = `for (const [k, v] of Object.entries(${JSON.stringify(K)})) if (v && !localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v));`;
  let p = await page(null, { init });
  await p.pick('#b-more');
  await p.pick('#b-saves');
  await p.w(20);
  const three = await p.evaluate(() => {
    const T = __ets.menu.stand.set,
      L = T.L.map((q) => (q ? q.r.bl : null)),
      z = () => T.L.map((q) => (q ? Math.round(q.o.z * 10) / 10 : null));
    $('[data-k=s1]').focus();
    adv(90, null, false);
    return [L, z(), document.querySelectorAll('.slot').length];
  });
  ok('three places, and everybody who has one is standing there with their own sword', three[2] === 3 && three[0].join() === 'needle,needle,', three[0]); // prettier-ignore
  ok('whoever you look at comes to the front', three[1][1] > 1 && three[1][0] < 0, three[1]);
  // each of them, copied out and brought into the empty one
  const text = await p.evaluate(async () => {
    $('[data-k=s1]').click();
    $('#sv-out').click();
    await new Promise((r) => setTimeout(r, 400));
    const t = $('#sv-x textarea').value;
    __ets.menu.back();
    $('[data-k=s2]').click();
    $('#sv-in').click();
    return t;
  });
  await p.fill('#sv-x textarea', text);
  await p.waitForTimeout(250);
  await p.click('#sv-put');
  await p.w(10);
  const three2 = await p.evaluate(() => [at(), !!__ets.menu.stand.set.L[2], __ship.saves.gist(2).hunts, __ets.menu.stack.length]);
  ok('one can be copied from place to place, and turns up in the row', three2.join() === `saves,true,${gist(FULL).hunts},1`, three2); // prettier-ignore
  await p.evaluate(() => $('#sv-no').click());
  const sure = await p.evaluate(() => [$('#mn-ask').hidden, !!__ship.saves.gist(2)]);
  await p.evaluate(() => [...document.querySelectorAll('#mn-ask button')][1].click());
  const gone = await p.evaluate(() => [!!__ship.saves.gist(2), !!$('#sv-bak')]);
  await p.evaluate(() => ($('#sv-bak').click(), [...document.querySelectorAll('#mn-ask button')][1].click()));
  ok('emptying one is asked about, and can be undone', sure.join() === 'false,true' && gone.join() === 'false,true' && (await p.evaluate(() => !!__ship.saves.gist(2)))); // prettier-ignore
  await p.evaluate(() => ($('[data-k=s1]').click(), $('#sv-go').click()));
  await p.w(60);
  ok('another one is played without loading the page', await until(p, () => __ship.life === 2 && __ets.panel === 'title' && __ship.saves.slot === 1)); // prettier-ignore
  // spoilt ones
  const JUNK = ['{', '[]', '7', '{"tutDone":1,"led":7,"run":"x"}', '{"tutDone":1,"led":{"blades":"no","m":[1],"grow":3,"ring":4,"tide":"x","front":"y","pellrun":9,"kid":[]},"run":{"floor":99,"room":-4,"p":[]},"opt":{"text":"big","diff":"?"},"shore":5,"ends":2}']; // prettier-ignore
  const wrong = [];
  for (const j of JUNK) {
    p = await page(j);
    const r = await p.evaluate(() => {
      const o = [];
      for (const id of ['play', 'hunt', 'saves', 'news', 'credits', 'first'])
        try {
          __ets.menu.open(id);
          adv(12, null, false);
          if (at() !== id) o.push(id + ' is ' + at());
          __ets.menu.back();
          adv(2, null, false);
        } catch (e) {
          o.push(id + ' ' + e.message);
        }
      return o;
    });
    wrong.push(...r.map((x) => j.slice(0, 20) + ' ' + x));
    if ((await p.at()) !== 'title') wrong.push('not at the title after ' + j.slice(0, 20));
  }
  ok('a spoilt save opens every page all the same', !wrong.length, wrong.slice(0, 4));
}
// ---------------------------------------------------------------- nobody is there
if (part('alone')) {
  ok(`${FIGHTS.length} fights to show, and every one still happens the way it was written`, FIGHTS.length >= 4 && FIGHTS.every((f) => check(unpack(f.code)).ok)); // prettier-ignore
  ok('and they are small', FIGHTS.reduce((a, f) => a + f.code.length, 0) < 6000);
  let p = await page(FULL, { front: true });
  const was = await p.evaluate(() => JSON.stringify(__ets.store.get()));
  await p.w(60 * 38);
  const early = await p.evaluate(() => !!__ets.front.att);
  await p.w(60 * 4);
  const on = await p.evaluate(() => [!!__ets.front.att, __ets.mode, __ets.ring.on && __ets.ring.on.k, !!$('#t-att'), getComputedStyle($('#hud')).display].join()); // prettier-ignore
  ok('left alone for forty seconds it shows a real fight, with the name over it', !early && on === 'true,fight,watch,true,none', on); // prettier-ignore
  const L = await p.evaluate(() => {
    const s = new Set();
    for (let i = 0; i < 900 && s.size < 3; i++) (adv(10, null, false), __ets.ring.on && s.add(__ets.ring.on.d.i.length));
    return s.size;
  });
  ok('one after another', L === 3, L);
  await p.keyboard.press('Enter');
  const back = await p.evaluate(() => [at(), __ets.mode, !!__ets.run, !!$('#t-att'), document.body.dataset.attract || '', __ets.audio.vol.sfx].join()); // prettier-ignore
  await p.w(30);
  await p.waitForTimeout(120);
  await p.w(30);
  ok(
    'and that was the press it was asking for',
    !(await p.evaluate(() => __ets.front.waiting)) && (await p.isVisible('#b-cont')),
  );
  ok('any press goes back, at once', back === 'title,title,false,false,,0.8', back);
  ok('and picks nothing', (await p.at()) === 'title');
  const now = await p.evaluate(() => JSON.stringify(__ets.store.get()));
  ok(
    'and nothing about it is written down',
    now === was,
    [...now].findIndex((x, i) => x !== was[i]) +
      ' ' +
      now.slice(Math.max(0, [...now].findIndex((x, i) => x !== was[i]) - 60)).slice(0, 160),
  );
  // every one of them, looked at to the end, and pressed away at every kind of moment
  const odd = await p.evaluate(() => {
    const o = [];
    for (let i = 0; i < 12; i++) {
      __ets.front.start(i % 6);
      adv([1, 5, 12, 23, 24, 26, 40, 90, 200, 700, 1300, 1500][i], null, false);
      __ets.front.touched();
      adv([0, 1, 3, 30][i % 4] + 1, null, false);
      if (at() !== 'title' || __ets.mode !== 'title' || __ets.ring.on || document.querySelectorAll('#t-att,#tape').length) o.push(i + ' ' + at() + ' ' + __ets.mode); // prettier-ignore
      adv(40, null, false);
      if (at() !== 'title') o.push(i + ' later ' + at());
    }
    return o;
  });
  ok('it can be pressed away at any moment', !odd.length, odd);
  // never when movement is off, never when nobody could be looking, never over a page
  const no = await p.evaluate(() => {
    const r = [];
    const F = __ets.front;
    F.idle = 39.9;
    __ets.menu.open('news');
    adv(200, null, false);
    r.push(!!F.att);
    __ets.menu.back();
    F.c.opt.still = 1;
    F.idle = 39.9;
    adv(200, null, false);
    r.push(!!F.att);
    F.c.opt.still = 0;
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    F.idle = 39.9;
    adv(200, null, false);
    r.push(!!F.att);
    return r.join();
  });
  ok('not over a page, not with movement off, and not when it is hidden', no === 'false,false,false', no);
}
// ---------------------------------------------------------------- every size, with the largest letters, movement off
if (part('sizes')) {
  const off = [];
  for (const [name, save] of [['new', NEW], ['mid', MID], ['full', FULL]]) {
    const p = await page(save);
    for (const text of [1, 1.36]) {
      await p.evaluate((t) => ((__ets.front.c.opt.text = t), __ets.front.c.saveOpt()), text);
      for (const [w, h] of [[1280, 720], [390, 844], [740, 360], [1920, 1080], [320, 568]]) {
        await p.setViewportSize({ width: w, height: h });
        off.push(...(await p.evaluate(([tag, big]) => {
          const o = [], G = __ets;
          G.front.titled(); adv(1, null, false);
          o.push(...bad(tag + ' title'));
          const T = $('#t-words').getBoundingClientRect(), H = $('#title h1').getBoundingClientRect();
          if (T.bottom > innerHeight + 1) o.push(tag + ' words off the bottom');
          if (H.top < -1 || H.bottom > T.top + 6) o.push(`${tag} the name is cut off or stood on ${Math.round(H.top)} ${Math.round(H.bottom)} ${Math.round(T.top)}`);
          if (big === 1) { const g = G.front.gap; if (g[1] * innerHeight < 60) o.push(tag + ' no room to stand'); }
          for (const id of ['play', 'hunt', 'saves', 'news', 'credits', 'first']) {
            G.menu.open(id); adv(2, null, false);
            for (const t of [null, ...G.menu.tabs().slice(1).map((q) => q.id)]) { if (t) G.menu.to(t); adv(1, null, false); o.push(...bad(`${tag} ${id} ${t || ''}`)); }
            if (id === 'first') for (const n of [1, 2]) { G.menu.top.arg = { n }; G.menu.draw(true); o.push(...bad(`${tag} first ${n}`)); }
            G.menu.stack.length = 1; G.menu.top.arg = undefined; G.menu.back(); adv(1, null, false);
          }
          return o;
        }, [`${name} ${w}x${h} ${text}`, text])));
      }
    }
  } // prettier-ignore
  ok('nothing off the edge, too small to press or too small to read, at any size', !off.length, off.slice(0, 8));
  const p = await page(FULL, { reducedMotion: 'reduce' });
  const still = await p.evaluate(() => {
    const G = __ets,
      o = [];
    G.menu.open('hunt');
    adv(100, null, false);
    if (G.menu.stand.o.st === 'atk') o.push('waves a sword about');
    G.menu.back();
    G.menu.open('credits');
    adv(700, null, false);
    if ($('.frz').getAttribute('aria-current') !== 'true') o.push('rolls');
    G.menu.back();
    $('#b-new').click();
    adv(2, null, false);
    if (at() !== 'hunt') o.push('waits');
    return o;
  });
  ok('with movement off, nothing waves, rolls or waits', !still.length, still);
}
// ---------------------------------------------------------------- leaving at odd moments
if (part('odd')) {
  const p = await page(FULL),
    wrong = [];
  await p.evaluate(() => __ets.store.set({ run: null }));
  // two words at once; back while a word is being cut; back while the screen is closing; the window turned in the middle
  wrong.push(...(await p.evaluate(async () => {
    const G = __ets, o = [], home = () => { G.store.set({ run: null }); G.toTitle(); adv(70, null, false); }, say = (t, v) => v || o.push(t + ' ' + at() + ' ' + G.mode);
    G.menu.cut($('#b-play'), () => G.menu.open('play')); G.menu.cut($('#b-lard'), () => G.menu.open('larder')); adv(30, null, false);
    say('two words', at() === 'play' && G.menu.stack.length === 1);
    G.menu.back();
    G.menu.open('hunt'); adv(3, null, false); $('#fr-go').click(); adv(3, null, false); G.menu.back(); adv(140, null, false);
    say('back while it is being cut', ['title', null].includes(at()) || G.mode === 'fight');
    home();
    G.menu.open('hunt'); adv(3, null, false); $('#fr-go').click(); adv(18, null, false); key('Escape'); adv(1); key('Escape', 1); adv(140, null, false);
    say('Escape while the screen is closing', G.mode === 'fight' && !G.panel);
    home();
    G.menu.open('hunt'); adv(3, null, false); $('#fr-go').click(); adv(18, null, false); $('[data-k=shore]').click(); adv(160, null, false);
    say('something else while the screen is closing', G.mode === 'fight');
    home();
    G.store.set({ run: null });
    for (let i = 0; i < 25; i++) { G.menu.open(['play', 'hunt', 'saves', 'news', 'credits', 'first', 'larder'][i % 7]); adv(i % 5, null, false); if (i % 3) G.menu.back(); if (i % 4 === 0) G.menu.open('saves', { mode: 'out' }); adv(1, null, false); }
    for (let i = 0; i < 60 && G.menu.on; i++) (G.menu.back(), adv(1, null, false));
    adv(5, null, false);
    say('opening and closing all of them', at() === 'title' && !G.menu.stack.length && !G.menu.stand.r && !G.menu.stand.set);
    return o;
  }))); // prettier-ignore
  await p.evaluate(() => __ets.menu.open('credits'));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.w(5);
  await p.setViewportSize({ width: 844, height: 390 });
  await p.w(5);
  if ((await p.at()) !== 'credits') wrong.push('turning the phone');
  ok('leaving at odd moments leaves nothing behind', !wrong.length, wrong);
  // nothing piles up in the machine
  const n = await p.evaluate(() => {
    const G = __ets,
      m = () => G.R.info.memory.geometries,
      round = () => {
        for (const id of ['play', 'hunt', 'saves', 'credits', 'news'])
          (G.menu.open(id), adv(10, null, true), G.menu.back(), adv(2, null, true));
      };
    while (G.menu.on) G.menu.back();
    round();
    const a = m();
    for (let i = 0; i < 6; i++) round();
    return [a, m()];
  });
  ok('and nothing piles up', n[1] - n[0] < 8, n);
  void freeze;
}
await done(b);
