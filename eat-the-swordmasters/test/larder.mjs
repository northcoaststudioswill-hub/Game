// The larder: every page of every kind, for somebody new and somebody who has been everywhere, by every pair of hands; every blow of everybody, against the
// rules; every sword; choosing one from each place it is asked; scenes watched and stopped; two hundred bodies, and nothing left behind.
//   PART=words | blows | new | half | full | pages | swords | hands | choose | scenes | leak | notes node test/larder.mjs
import { launch, open, ok, done, part } from './lib.mjs';
import { FRESH, MID, FULL } from './larderlib.mjs';
import { MASTERS, ENEMIES, BLADES, TECHS, HUNTER } from '../src/data.js';
import { FOES } from '../src/below.js';
import { FORKS, MAST } from '../src/forge.js';
import { SMALL, TUNES, ARTS, PLACES } from '../src/menulardersay.js';
import { SIZE } from '../src/menulardersize.js';
import { blowName, adviceOf, answer, times } from '../src/menularderwords.js';
import { THEMES } from '../src/score.js';
import '../src/roadscore.js';
import '../src/talescore.js';
import '../src/pellscore.js';
const clone = (o) => JSON.parse(JSON.stringify(o)),
  one = (L, n = 5) => (L.length ? L.slice(0, n).map((q) => (typeof q === 'string' ? q : JSON.stringify(q))).join(' | ') : ''),
  SIZES = [[1280, 720], [390, 844], [740, 360]]; // prettier-ignore
if (part('words')) {
  const bad = [],
    all = { ...MASTERS, ...ENEMIES, ...FOES, pell: HUNTER };
  for (const k in all)
    (all[k].strings || []).forEach((s, i) => {
      if (!s.steps.length) return;
      const n = blowName(s),
        a = adviceOf(s);
      if (!n || !a || /undefined|nothing much|NaN|\u2014/.test(n + a)) bad.push(`${k} ${i}: ${n} / ${a}`);
      s.steps.forEach((q) => {
        if (!q.feint && (answer(q)[0] === 'red') !== !!q.red) bad.push(`${k} ${i} says ${answer(q)[0]} of something ${q.red ? 'red' : 'gold'}`); // prettier-ignore
      });
      if (times(s, 0.34).some((t) => t.some((v) => !(v >= 0)))) bad.push(`${k} ${i} has no times`);
    });
  ok('every blow of everybody has a name, and the right answer', !bad.length, one(bad));
  const no = Object.keys(ENEMIES).filter((k) => !SMALL[k]),
    size = [...Object.keys(MASTERS), ...Object.keys(ENEMIES), 'nobody', 'rest', 'pell'].filter((k) => !SIZE[k]);
  ok('a line for everybody small, and a size for everybody', !no.length && !size.length, [no, size]);
  const t = TUNES.map(([id]) => id),
    lost = Object.keys(THEMES).filter((k) => k !== 'other' && !t.includes(k)),
    odd = t.filter((k) => !THEMES[k]);
  ok('every tune there is can be heard again', !lost.length && !odd.length && new Set(t).size === t.length, [lost, odd]);
  ok('a drawing for every art', Object.keys(TECHS).every((k) => ARTS[k]) && Object.keys(FORKS).every((k) => ARTS[k]));
  const say = JSON.stringify([SMALL, TUNES, PLACES]);
  ok('and nobody has used the wrong sort of dash', !/\u2014|\u2013/.test(say));
}
const b = await launch(),
  // what the pages are asked, over and over
  kit = async (p) =>
    p.evaluate(() => {
      window.G = __ets;
      window.M = G.menu;
      window.go = (n) => adv(n, null, false);
      // the same, in two long steps: only for getting somebody to come and stand there
      window.hop = () => {
        const r = G.R.render;
        G.R.render = () => {};
        G.step(0.1);
        G.step(0.1);
        G.R.render = r;
      };
      window.at = (k) => {
        const e = document.querySelector(`#mn-b [data-k="${k}"]`);
        if (e) (e.focus({ preventScroll: true }), M.seen(e));
        return e;
      };
      window.keys = () => [...document.querySelectorAll('#mn-b [data-k]')].map((e) => e.dataset.k);
      // anything that does not fit, is too small to read or to press, or says something that nobody wrote
      window.wrong = (where) => {
        const o = [],
          box = document.getElementById('menu');
        box.classList.remove('in');
        for (const e of box.querySelectorAll('button')) {
          if (!e.offsetParent || e.closest('#mn-tabs') || e.closest('.lardpick')) continue;
          const r = e.getBoundingClientRect();
          if (r.left < -2 || r.right > innerWidth + 2) o.push(`${where}: "${e.textContent.slice(0, 30)}" is off the side`);
          if (r.height < 43.5) o.push(`${where}: "${e.textContent.slice(0, 30)}" is ${r.height.toFixed(0)} high`);
        }
        for (const e of box.querySelectorAll('#mn-leaf *')) {
          const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim());
          if (own && e.offsetParent && parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1) < 12.9) o.push(`${where}: "${e.textContent.slice(0, 30)}" is too small`); // prettier-ignore
          if (own && e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).display !== 'inline' && getComputedStyle(e).overflowX === 'hidden') o.push(`${where}: "${e.textContent.slice(0, 30)}" is cut off`); // prettier-ignore
        }
        const t = document.getElementById('mn-leaf').textContent;
        if (/undefined|NaN|\[object|\u2014|\{\w+\}/.test(t))
          o.push(`${where}: ${t.match(/.{0,20}(undefined|NaN|\[object|\u2014|\{\w+\}).{0,20}/)[0]}`);
        return o;
      };
    });
const start = async (save, o = {}) => {
  const p = await open(b, { save: clone(save), every: 1, viewport: { width: 1280, height: 720 }, ...o });
  await kit(p);
  return p;
};
// ---------------------------------------------------------------- every blow, by the rules
if (part('blows')) {
  const p = await start(FULL),
    who = await p.evaluate(() => (G.larder(), [G.lard.list.who(), G.lard.list.small, ['pell', 'nettle', 'plank', 'bunting']]));
  let n = 0;
  const bad = [];
  for (const L of who) {
    const r = await p.evaluate((L) => {
      const bad = [];
      let n = 0;
      for (const k of L) {
        M.open('lardwho', { k }, 'blows');
        go(8);
        const Y = G.lard.yard,
          S = G.lard.list.strings(k).filter((q) => q.known);
        if (S.length && Y.live !== 'yard_' + k) (bad.push(k + ' is not there'), M.back());
        else {
          for (let i = 0; i < S.length; i++)
            for (const how of ['answer', 'stand']) {
              n++;
              const s = S[i].s;
              let gl = 0,
                lands = 0,
                hurt = 0,
                kept = 0;
              Y.show = null;
              Y.blow(s, how);
              Y.seen = (v) => {
                if (v.k === 'glint' && v.e === Y.e) gl = Y.sim.gt;
                if (v.k === 'strike' && v.e === Y.e) {
                  lands++;
                  // the one promise there is: so long after the glint, and never anything else
                  if (Math.abs(Y.sim.gt - gl - Y.sim.glint) > 0.026)
                    bad.push(`${k} ${i} lands ${(Y.sim.gt - gl).toFixed(3)} after it glints`);
                }
                if (v.k === 'hurt') hurt++;
                if (v.k === 'parry' || v.k === 'slip') kept++;
              };
              let g = 0;
              while (g++ < 1500 && Y.on !== 2) Y.tick();
              Y.seen = null;
              const need = s.steps.filter((q) => !q.feint && !q.need).length;
              if (g >= 1500) bad.push(`${k} ${i} ${how} never ends`);
              // somebody small who has been parried is off their feet, and that is the end of it
              if (how === 'stand' && lands < need) bad.push(`${k} ${i} landed ${lands} of ${need}`);
              if (how === 'answer' && hurt) bad.push(`${k} ${i}: the right answer was hurt ${hurt} times`);
              void kept;
            }
          M.back();
        }
      }
      return { n, bad };
    }, L);
    n += r.n;
    bad.push(...r.bad);
  }
  ok(`${n} blows, each shown to somebody who answers and somebody who only stands there: they land when the rules say`, n > 380 && !bad.length, one(bad, 8)); // prettier-ignore
  // slower, and one moment at a time
  const s = await p.evaluate(() => {
    const o = {};
    M.open('lardwho', { k: 'reed' }, 'blows');
    go(8);
    at('blow5');
    const Y = G.lard.yard,
      word = () => document.getElementById('mn-f').textContent;
    o.name = document.querySelector('#lardnow h3').textContent;
    key('KeyR');
    go(2);
    o.half = Y.rate;
    key('KeyR');
    go(2);
    o.slow = Y.rate;
    key('KeyR');
    go(2);
    o.held = [Y.held, Y.now()];
    o.steps = [];
    for (let i = 0; i < 9; i++) {
      o.steps.push([...M.top.arg.at].join());
      key('ArrowRight');
      go(2);
    }
    key('ArrowLeft');
    go(2);
    key('KeyR');
    go(2);
    o.back = [Y.held, Y.rate];
    key('KeyT');
    go(2);
    o.mode = Y.mode;
    o.word = word();
    key('KeyT');
    go(2);
    return o;
  });
  ok('slower, slower, and then one moment at a time', s.half === 0.5 && s.slow < 0.3 && s.held[0] === 1 && s.back[0] === 0 && s.back[1] === 1, s); // prettier-ignore
  ok('a wind-up, a glint, and the moment it lands, for each of the three', s.steps.join(' ').startsWith('0,pre 0,glint 0,act 1,pre 1,glint 1,act 2,pre 2,glint 2,act'), s.steps); // prettier-ignore
  ok('or only stand there, and see', s.mode === 'stand', s.word);
  // what has not been seen is only said to be there
  const q = await start(MID),
    m = await q.evaluate(() => {
      const L = (k) => G.lard.list.strings(k).map((s) => s.known);
      return { lamp: L('lamp'), reed: L('reed') };
    });
  ok('somebody who has only been met keeps the rest of it to themselves', m.lamp.includes(false) && m.lamp.includes(true) && !m.reed.includes(false), m); // prettier-ignore
}
// ---------------------------------------------------------------- every page there is
for (const [name, save, id] of [
  ['somebody new', FRESH, 'new'],
  ['half way', MID, 'half'],
  ['somebody who has been everywhere', FULL, 'full'],
]) {
  if (!part(id)) continue;
  const off = [];
  let n = 0;
  for (const [w, h] of SIZES) {
    const p = await start(save, { viewport: { width: w, height: h } }),
      r = await p.evaluate((big) => {
        const o = [];
        let n = 0;
        // at one size they come and stand there. At the others only the words are looked at
        const look = (where) => {
          n++;
          if (big) hop();
          o.push(...wrong(where));
        };
        G.larder();
        look('home');
        const parts = keys();
        for (const k of parts) {
          M.open('larder', null, k);
          look(k);
          const groups = keys().filter((q) => /^[ghw]_/.test(q) && document.querySelector(`.lardpick [data-k="${q}"]`));
          for (const g of groups.length ? groups : ['']) {
            if (g) document.querySelector(`#mn-b [data-k="${g}"]`).click();
            look(k + ' ' + g);
            // and one after another down the list
            const L = keys().filter((q) => q !== 'none' && !document.querySelector(`.lardpick [data-k="${q}"]`));
            L.forEach((q, i) => {
              if (!big || (L.length > 12 && i % 6)) return;
              at(q);
              hop();
              if (M.stand.late > 0) o.push(`${k} ${q}: nobody came`);
            });
          }
          M.back();
        }
        // a page for each of everybody
        for (const [id, L, tabs] of [
          ['lardwho', [...G.lard.list.who().filter((k) => G.lard.notes.met(k)), ...G.lard.list.seen()], ['about', 'blows']],
          ['lardsword', G.lard.swords.shown().filter(G.lard.swords.has), ['about', 'blows']],
        ])
          // prettier-ignore
          L.forEach((k, i) => {
              if (!big && i % 3) return;
              for (const t of tabs) {
                M.open(id, { k, small: G.lard.list.small.includes(k) }, t);
                look(`${id} ${k} ${t}`);
                M.back();
              }
            });
        M.back();
        return { o, n, shut: G.panel };
      }, w === 1280);
    off.push(...r.o.map((s) => `${w}: ${s}`));
    n += r.n;
    if (r.shut !== 'title') off.push(`${w}: it did not shut: ${r.shut}`);
  }
  ok(`${name}: ${n} pages, at three sizes, and nothing off the edge or too small`, !off.length, one([...new Set(off)], 8));
}
if (part('pages')) {
  // nothing is given away
  const p = await start(FRESH),
    t = await p.evaluate(() => larderText());
  ok('somebody new is told nothing', !/Pell|Verdict|Abbot|Cavalry|Wheel|Joiner|scabbard|Nobody Eats|chair|coast/i.test(t) && /Somebody/.test(t), t.match(/.{0,30}(Pell|Verdict|Abbot|Cavalry|Wheel|Joiner|scabbard|Nobody Eats|chair|coast).{0,30}/i)); // prettier-ignore
  const q = await start(MID),
    u = await q.evaluate(() => larderText());
  ok('and somebody half way, only as far as they have been', /Old Verdict/.test(u) && !/Little Marrow|Cavalry|Slow Wheel|Joiner|Under the bottom|Going|From inside/i.test(u)); // prettier-ignore
  // the biggest letters, and nothing moving
  const z = await start({ ...clone(FULL), opt: { text: 1.4, still: true } }, { viewport: { width: 390, height: 844 } }),
    r = await z.evaluate(() => {
      const o = [];
      G.larder();
      go(4);
      o.push(...wrong('home'));
      for (const k of keys()) (M.open('larder', null, k), go(6), o.push(...wrong(k)), M.back());
      M.open('lardwho', { k: 'reed' }, 'blows');
      go(8);
      o.push(...wrong('blows'));
      const Y = G.lard.yard,
        a = [Y.held, M.top.arg.at.join()];
      document.querySelector('[data-k=lardon]').click();
      const c = M.top.arg.at.join();
      return { o, a, c, moved: Y.sim.gt };
    });
  ok('the biggest letters, on a phone', !r.o.length, one(r.o));
  ok('with movement off it holds still, and goes on when it is told to', r.a[0] === 1 && r.a[1] === '0,pre' && r.c === '0,glint', r); // prettier-ignore
}
// ---------------------------------------------------------------- by every pair of hands
if (part('hands')) {
  const p = await start(FULL);
  const k = await p.evaluate(() => {
    const press = (c, n = 3) => (key(c), go(1), key(c, true), go(n)),
      o = {};
    // up and down to the word, and in. Nothing but a keyboard
    document.getElementById('b-lard').focus();
    G.larder();
    go(3);
    o.first = document.activeElement.dataset.k;
    press('ArrowDown');
    press('ArrowDown');
    o.third = document.activeElement.dataset.k;
    document.activeElement.click();
    go(30);
    o.swords = [M.top.tab, document.activeElement.dataset.k];
    press('KeyE');
    o.next = M.top.tab;
    press('KeyQ');
    // an arrow that is held down goes on by itself
    press('BracketLeft');
    press('BracketLeft');
    o.masters = M.top.tab;
    const a = document.activeElement;
    key('ArrowDown');
    go(70);
    key('ArrowDown', true);
    go(3);
    o.held =
      [...document.querySelectorAll('#mn-b [data-k]')].indexOf(document.activeElement) -
      [...document.querySelectorAll('#mn-b [data-k]')].indexOf(a);
    o.on = document.activeElement.dataset.k;
    document.activeElement.click();
    go(4);
    o.page = [M.top.id, M.top.arg.k];
    const yaw = M.stand.yaw;
    press('ArrowRight', 20);
    o.turned = M.stand.yaw - yaw > 0.3;
    press('KeyT');
    o.after = M.top.arg.k;
    press('KeyE');
    o.blows = M.top.tab;
    go(8);
    press('ArrowDown');
    press('ArrowDown');
    o.blow = M.top.arg.i;
    press('Escape');
    o.back = [M.top.id, M.top.tab, document.activeElement.dataset.k];
    press('Escape');
    press('Escape');
    o.out = G.panel;
    return o;
  });
  ok('a keyboard and nothing else', k.first === 'masters' && k.third === 'swords' && k.swords[0] === 'swords' && k.swords[1] === 'drowned' && k.next === 'grow' && k.masters === 'masters' && k.page[0] === 'lardwho' && k.page[1] === k.on && k.turned && k.after !== k.on && k.blows === 'blows' && k.blow === 2 && k.back.join() === `larder,masters,${k.on}` && k.out === 'title', k); // prettier-ignore
  ok('holding an arrow down goes on down the list', k.held >= 6, k.held);
  // a pad
  const init = () => {
    const P = { id: 'Test pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; // prettier-ignore
    window.PAD = P;
    navigator.getGamepads = () => [P];
  };
  const q = await start(FULL, { init }),
    g = await q.evaluate(() => {
      const o = {},
        tap = (i, n = 3) => ((PAD.buttons[i].pressed = true), go(1), (PAD.buttons[i].pressed = false), go(n));
      tap(4);
      G.larder();
      go(3);
      for (let i = 0; i < 2; i++) tap(13);
      o.word = document.activeElement.dataset.k;
      tap(0, 40);
      o.tab = M.top && M.top.tab;
      tap(13);
      o.sword = document.activeElement.dataset.k;
      const t = G.lard.yard.sim && G.lard.yard.sim.p.blade;
      tap(3);
      o.mine = G.lard.yard.mine > 0;
      PAD.axes[2] = 1;
      const y = M.stand.yaw;
      go(20);
      o.turned = Math.abs(M.stand.yaw - y) > 0.2;
      PAD.axes[2] = 0;
      tap(5);
      o.next = M.top.tab;
      tap(1);
      tap(1);
      o.t = t;
      o.out = G.panel;
      return o;
    });
  ok('a pad and nothing else', g.word === 'swords' && g.tab === 'swords' && g.t === g.sword && g.mine && g.turned && g.next === 'grow' && g.out === 'title', g); // prettier-ignore
  // a thumb
  const t = await start(FULL, { viewport: { width: 390, height: 844 }, hasTouch: true });
  await t.evaluate(() => (G.larder(), go(4), document.getElementById('menu').classList.remove('in')));
  const thumb = async (k) => {
    const r = await t.evaluate((k) => {
      const e = document.querySelector(`#mn-b [data-k="${k}"]`);
      e.scrollIntoView({ block: 'end' });
      document.getElementById('menu').classList.remove('in');
      const q = e.getBoundingClientRect();
      return [q.x + Math.min(40, q.width / 2), q.y + q.height / 2];
    }, k);
    await t.touchscreen.tap(...r);
    return t.evaluate(() => (go(30), M.top && [M.top.id, M.top.tab, M.top.arg && M.top.arg.k]));
  };
  const h = [await thumb('masters'), await thumb('toad'), await thumb('watch'), await thumb('blow2')],
    c = await t.evaluate(() => [M.top.arg.i, G.lard.yard.live, document.getElementById('mn-f').textContent]);
  ok('one thumb', h[0][1] === 'masters' && h[1].join() === 'lardwho,about,toad' && h[2][1] === 'blows' && c[0] === 2 && c[1] === 'yard_toad', [h, c]); // prettier-ignore
  // and pressing on the straw
  await t.evaluate(() => (M.shut(), M.open('lardsword', { k: 'needle' }), go(30)));
  await t.touchscreen.tap(200, 120);
  const y = await t.evaluate(() => {
    go(2);
    const Y = G.lard.yard;
    return [Y.mine > 0, Y.sim.p.st];
  });
  ok('a press on the straw is a cut', y[0] && y[1] === 'atk', y);
}
// ---------------------------------------------------------------- the swords
if (part('swords')) {
  const p = await start(FULL),
    r = await p.evaluate((keys0) => {
      const bad = [],
        o = { hits: {}, last: {} };
      G.larder();
      for (const k of keys0) {
        M.open('lardsword', { k }, 'blows');
        go(6);
        const Y = G.lard.yard;
        let hits = 0;
        const why = {};
        // it does what it says, and it reaches
        Y.seen = (v) => v.k === 'hit' && hits++;
        for (const id of keys().filter((q) => q === 'chain' || q.startsWith('move'))) {
          hits = 0;
          at(id);
          for (let i = 0; i < 420 && hits < 2; i++) go(1);
          if (!hits) bad.push(`${k} ${id} never touched it`);
        }
        for (const id of ['last', 'edge', 'parry', 'back', 'plain']) {
          at('last_' + id);
          Y.hits.why = null;
          for (let i = 0; i < 520 && !Y.hits.why; i++) go(1);
          why[id] = Y.hits.why;
          if (Y.hits.why !== id) bad.push(`${k}: the last blow was ${Y.hits.why} and not ${id}`);
          // and somebody else is put up in its place
          for (let i = 0; i < 260 && !(Y.e && Y.e.st !== 'dead' && Y.e.hp > 100); i++) go(1);
          if (!Y.e || Y.e.st === 'dead') bad.push(`${k} ${id}: nobody put it up again`);
        }
        Y.seen = null;
        o.last[k] = Object.values(why).join();
        M.back();
      }
      return { bad, n: Object.keys(o.last).length };
    }, Object.keys(BLADES));
  ok('eleven swords, all of their blows, and five ways to end it with each', r.n === 11 && !r.bad.length, one(r.bad, 8));
  ok(
    'and three lessons for every one',
    Object.keys(BLADES).every((k) => MAST[k] && MAST[k].moves.length === 2 && MAST[k].form),
  );
  const f = await p.evaluate(() => {
    const led = () => G.store.get().led,
      was = led().mast.drowned.form;
    M.open('lardsword', { k: 'drowned' });
    go(3);
    document.querySelector('[data-k=form]').click();
    const on = led().mast.drowned.form;
    document.querySelector('[data-k=form]').click();
    const off = led().mast.drowned.form;
    M.back();
    M.open('lardsword', { k: 'oar' });
    go(3);
    document.querySelector('[data-k=carry]').click();
    const c = [led().blade, !!document.querySelector('[data-k=carry]')];
    return { was, on, off, c };
  });
  ok('the last lesson can be used, and put away again; and it can be carried from its own page', f.on === 1 && f.off === 0 && f.c.join() === 'oar,false', f); // prettier-ignore
}
if (part('choose')) {
  // for five courses in a row
  const p = await start(FULL),
    r = await p.evaluate(() => {
      const o = {};
      G.pickBlade(true);
      go(4);
      o.a = [M.top.id, document.getElementById('mn-t').textContent, document.activeElement.dataset.k];
      at('penance').click();
      go(2);
      o.b = [G.panel, G.store.get().led.blade];
      go(60);
      o.c = [G.run && G.run.rush, G.sim.p.blade, G.panel];
      return o;
    });
  ok('Five courses asks, once, and one press answers', r.a.join() === 'swords,Five courses,drowned' && r.b[1] === 'penance' && r.b[0] !== 'menu' && r.c[0] === 1 && r.c[1] === 'penance' && r.c[2] === 'reward', r); // prettier-ignore
  // from the shore
  const q = await start(FULL),
    s = await q.evaluate(() => {
      const o = {};
      G.home();
      go(120);
      G.shore.skip && G.panel === 'talk' && G.shore.skip();
      go(10);
      G.pickBlade(false, (k) => (o.got = k));
      go(4);
      o.id = M.top.id;
      o.n = document.querySelectorAll('#mn-b .mrow:not(.no)').length;
      at('pair').click();
      go(3);
      o.blade = G.store.get().led.blade;
      G.held.shore();
      go(2);
      document.getElementById('sm-bl').click();
      go(3);
      at('wick').click();
      go(3);
      o.then = [G.store.get().led.blade, G.sim.p.blade, G.you.bl, G.panel, G.mode];
      // and out again without choosing
      G.held.shore();
      go(2);
      document.getElementById('sm-bl').click();
      go(3);
      M.back();
      go(3);
      o.none = [G.store.get().led.blade, G.mode];
      return o;
    });
  ok('and so does the shore', s.id === 'swords' && s.n === 11 && s.got === 'pair' && s.blade === 'pair' && s.then.join() === 'wick,wick,wick,,shore' && s.none.join() === 'wick,shore', s); // prettier-ignore
  // only one: there is nothing to ask
  const z = await start(FRESH),
    y = await z.evaluate(() => (G.pickBlade(true), go(4), [G.panel === 'menu', !!G.run]));
  ok('nobody is asked who only has the one', !y[0] && y[1], y);
}
// ---------------------------------------------------------------- told again
if (part('scenes')) {
  const p = await start(FULL),
    r = await p.evaluate(() => {
      const bad = [],
        before = JSON.stringify({ ...G.store.get(), led: { ...G.store.get().led, lard: 0 } }),
        L = G.lard.shows(),
        sky = () => [G.scene.background.getHexString(), G.audio.now().id].join(),
        was = sky();
      let lines = 0;
      G.larder();
      go(3);
      M.open('larder', null, 'scenes');
      go(8);
      for (const [i, q] of L.entries()) {
        at(q.id);
        go(7);
        document.activeElement.click();
        go(12);
        if (M.top.id !== 'lardscene') bad.push(q.id + ' did not start');
        const said = [];
        // every other one is watched to the end, and the rest are walked out of
        for (let n = 0; n < 40 && M.top.id === 'lardscene'; n++) {
          const t = document.getElementById('lardline').textContent;
          if (!t || /undefined|\{\w+\}/.test(t)) bad.push(`${q.id} says ${t}`);
          said.push(t);
          go(n % 3 ? 20 : 4);
          if (i % 2 && n === 1) M.back();
          else document.getElementById('lardnext').click();
        }
        lines += said.length;
        if (new Set(said).size !== said.length && q.id !== 'x') bad.push(`${q.id} says the same thing twice`);
        go(8);
        if (M.top.id !== 'larder' || M.top.tab !== 'scenes' || document.activeElement.dataset.k !== q.id) bad.push(`${q.id} did not come back: ${M.top.id} ${document.activeElement.dataset.k}`); // prettier-ignore
        if (G.audio.now().id !== was.split(',')[1]) bad.push(`${q.id} left its music behind`);
      }
      M.back();
      M.back();
      go(5);
      const after = JSON.stringify({ ...G.store.get(), led: { ...G.store.get().led, lard: 0 } });
      return { n: L.length, lines, bad, same: before === after, sky: [was, sky()], panel: G.panel, mode: G.mode };
    });
  ok(`${r.n} pages and endings, ${r.lines} lines of them, watched to the end or walked out of`, r.n > 28 && !r.bad.length, one(r.bad, 6)); // prettier-ignore
  ok('and everything is where it was: the save, the sky and the music', r.same && r.sky[0] === r.sky[1] && r.panel === 'title' && r.mode === 'title', r); // prettier-ignore
  // from the shore, and back onto it
  const q = await start(FULL),
    s = await q.evaluate(() => {
      G.home();
      go(140);
      const ink = () => [G.scene.background.getHexString(), G.audio.now().id, G.shore.on, G.sim.p.x.toFixed(2)].join();
      const a = ink();
      G.larder();
      M.open('larder', null, 'places');
      go(8);
      for (const k of ['deep', 'glass', 'under', 'open1']) (at(k), go(8));
      M.back();
      M.open('lardscene', { id: 'school' });
      go(40);
      M.back();
      M.back();
      go(8);
      return { a, b: ink(), panel: G.panel, mode: G.mode };
    });
  ok('the shore is as it was left', s.a === s.b && !s.panel && s.mode === 'shore', s);
  // every tune, and then the one that was playing
  const m = await start(FULL),
    t = await m.evaluate(() => {
      const was = G.audio.now().id,
        bad = [];
      G.larder();
      M.open('larder', null, 'music');
      go(8);
      const L = keys().filter((k) => k.startsWith('t_'));
      for (const k of L) {
        document.querySelector(`#mn-b [data-k="${k}"]`).click();
        go(8);
        if (G.audio.now().id !== k.slice(2)) bad.push(`${k} played ${G.audio.now().id}`);
      }
      key('KeyT');
      go(2);
      const next = G.audio.now().id;
      M.to('masters', true);
      go(2);
      const left = G.audio.now().id;
      M.back();
      M.back();
      return { n: L.length, bad, was, next, left };
    });
  ok(
    `${t.n} tunes, and then whatever it was`,
    t.n === TUNES.length && !t.bad.length && t.next === 'title' && t.left === t.was,
    t,
  );
}
// ---------------------------------------------------------------- nothing is left behind
if (part('leak')) {
  const p = await start(FULL),
    r = await p.evaluate(() => {
      const count = () => {
        let n = 0,
          m = 0;
        M.stand.scene.traverse(() => n++);
        G.scene.traverse(() => m++);
        return {
          stand: n,
          scene: m,
          dom: document.getElementsByTagName('*').length,
          geo: G.R.info.memory.geometries,
          tex: G.R.info.memory.textures,
        };
      };
      const lap = (n0) => {
        let n = 0;
        const L = [];
        for (const t of ['masters', 'small', 'swords', 'grow', 'places', 'people', 'found', 'scenes', 'music']) L.push(...(M.to(t), keys().filter((k) => !/^[gh]_|none/.test(k)).map((k) => [t, k]))); // prettier-ignore
        for (let i = 0; n < n0; i += 7) {
          const [t, k] = L[i % L.length];
          M.to(t);
          at(k);
          adv(13, null, true);
          n++;
        }
        M.to('masters');
        for (const k of ['reed', 'thread', 'first']) {
          M.open('lardwho', { k }, 'blows');
          adv(8, null, true);
          at('blow1');
          adv(90, null, true);
          M.back();
        }
        adv(12, null, true);
        return count();
      };
      G.larder();
      M.open('larder', null, 'masters');
      go(8);
      lap(110); // everything has been made once by now
      const a = lap(100),
        c = lap(100);
      M.back();
      M.back();
      adv(3, null, true);
      return { a, c, end: count(), key: M.stand.key };
    });
  const up = Object.keys(r.a).filter((k) => r.c[k] > r.a[k] * 1.03 + 4);
  ok('two hundred bodies one after another, and nothing left lying about', !up.length, `${JSON.stringify(r.a)} then ${JSON.stringify(r.c)}`); // prettier-ignore
  ok('and nobody still standing there afterwards', r.key === '', r.end);
  // running down a list does not make every one of them
  const q = await p.evaluate(() => {
    G.larder();
    M.open('larder', null, 'masters');
    go(8);
    let made = 0;
    const put = M.stand.put.bind(M.stand);
    M.stand.put = (v) => (made++, put(v));
    for (const k of keys()) (at(k), go(2));
    const during = made;
    go(8);
    M.stand.put = put;
    return [during, made];
  });
  ok('somebody running down the list waits for nobody', q[0] === 0 && q[1] === 1, q);
}
// ---------------------------------------------------------------- what is written down
if (part('notes')) {
  const p = await start(MID),
    r = await p.evaluate(() => {
      const L = () => G.store.get().led.lard || {},
        o = { was: JSON.stringify(L().fell) };
      G.goto(0, 4, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
      const until = (f, n = 900) => { for (let i = 0; i < n && !f(); i++) { if (G.panel === 'minfo') G.endIntro(); go(1); } return f(); }; // prettier-ignore
      G.run.room = 99;
      G.redo();
      o.there = until(() => G.sim.enemies.some((e) => e.master) && G.mode === 'fight');
      o.met = L().met.reed;
      G.sim.p.hp = 0.1;
      G.sim.p.saved = 1;
      until(() => (G.sim.p.st === 'free' && G.sim.p.hp > 0 && (G.sim.p.hp = 0.1), G.sim.p.st === 'dead'), 1800);
      go(5);
      o.fell = L().fell.reed;
      return o;
    });
  ok('being beaten by somebody is counted', r.there && r.met >= 10 && r.fell === 6, r);
  const q = await p.evaluate(() => {
    const n = G.lard.notes,
      sim = { gt: 10, p: { mut: { eye: 1 } }, enemies: [] },
      e = { k: 'reed', id: 7, master: true, phase: 1 },
      L = () => G.store.get().led.lard;
    n.event({ k: 'spawn', e }, sim);
    sim.gt = 32.04;
    n.event({ k: 'kneel', e }, sim);
    const a = L().quick.reed;
    n.event({ k: 'spawn', e }, sim);
    sim.gt = 99;
    n.event({ k: 'kneel', e }, sim);
    n.event({ k: 'phase', e: { ...e, k: 'lamp', phase: 2 } }, sim);
    n.event({ k: 'clear' }, sim);
    return { a, b: L().quick.reed, ph: L().ph.lamp, grown: L().grown.eye, old: L().old };
  });
  ok('the quickest is the quickest, and what has been seen of somebody is remembered', q.a === 22 && q.b === 22 && q.ph === 2 && q.grown === 1 && q.old === 9, q); // prettier-ignore
  // a save with rubbish in it, and one from before
  for (const [n, lard] of [
    ['nothing', undefined],
    ['rubbish', 'x'],
    ['holes', { met: null, fell: [1], quick: 7, seen: 'no' }],
  ]) {
    const z = await start({ ...clone(MID), led: { ...clone(MID).led, lard } }),
      y = await z.evaluate(() => (larderText().length > 500 && (G.larder(), M.open('lardwho', { k: 'reed' }), go(4), document.getElementById('mn-b').textContent))); // prettier-ignore
    ok(`a save with ${n} where this ought to be`, y && /Watch every blow/.test(y) && !/NaN|undefined/.test(y));
  }
}
await done(b);
