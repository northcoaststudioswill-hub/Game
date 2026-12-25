// Things that were wrong once. Each of these fails without what was done about it. PART=rules,said,asked,window,looks,sizes,words,files,coast
import { launch, open, ok, done, part, until } from './lib.mjs';
import { Sim } from '../src/sim.js';
const b = process.env.PART === 'rules' ? null : await launch();
const SAVE = { tutDone: 1, opt: { said: 0 }, led: { m: {}, deeds: { hunt: 4 } } };

if (part('rules')) {
  // the last of them has gone down, and something it threw is still on its way
  const S = new Sim({ seed: 3 });
  S.startWaves([['skit']], 0);
  S.enemies.forEach((e) => Object.assign(e, { hp: 0, st: 'dead', t: 0 }));
  for (let i = 0; i < 200 && S.state !== 'clear'; i++) S.step({ mx: 0, mz: 0, aim: null });
  S.p.hp = 1;
  S.p.inv = 0;
  S.strike(40, true, null, S.p.x + 1, S.p.z);
  S.damage(40, 0, false);
  ok('nobody is killed by a room that they have already won', S.state === 'clear' && S.p.st !== 'dead', [
    S.state,
    S.p.st,
    S.p.hp,
  ]);
}

if (part('said')) {
  const p = await open(b, { save: SAVE });
  const r = await p.evaluate(() => {
    const G = __ets,
      out = {};
    // Pell has been beaten and has something to say, and then you go home without finishing the room
    G.goto(1, 1);
    adv(30);
    G.sim.enemies.forEach((e) => Object.assign(e, { hp: 0, st: 'dead', t: 9 }));
    G.sim.waves = [['@pell'], ['skit']];
    for (let i = 0; i < 90 && G.panel !== 'minfo'; i++) adv(5);
    out.came = G.panel;
    G.endIntro();
    adv(20);
    G.sim.hurt(
      G.sim.enemies.find((q) => q.k === 'pell'),
      1e6,
      9,
      1,
      'cut',
    );
    adv(20);
    out.left = !G.sim.enemies.some((q) => q.k === 'pell' && q.st !== 'dead');
    G.home({ from: 'left' });
    for (let i = 0; i < 60 && G.mode !== 'shore'; i++) (adv(10), document.querySelector('#menu.on #b-on')?.click());
    // another hunt, and its first room, with nobody in it but who lives there
    G.goto(0, 0);
    adv(30);
    G.sim.waves = [];
    G.sim.enemies.forEach((q) => G.sim.hurt(q, 1e6, 9, 1, 'cut'));
    for (let i = 0; i < 80 && !G.panel; i++) adv(5);
    out.panel = G.panel;
    out.text = document.querySelector('#' + (G.panel || 'reward')).innerText.slice(0, 200);
    return out;
  });
  ok('what somebody was going to say does not come out in the next hunt', r.left && r.panel === 'reward' && !/scabbard|Click|\bit says|hops/i.test(r.text), r); // prettier-ignore
}

if (part('said')) {
  // one word is being cut in two, and before it has come apart you have gone back
  const p = await open(b, { save: { ...SAVE, ends: { school: 1 }, led: { ...SAVE.led, pellrun: { v: 1, n: 3, taught: 1, told: { weather: 1, wet: 1, excuse: 1, post: 1, three: 1 } } } } }); // prettier-ignore
  const r = await p.evaluate(() => {
    const G = __ets;
    G.home({ from: 'new' });
    adv(90);
    G.pell.enter('shore');
    for (let i = 0; i < 60 && G.at !== 'plcamp'; i++) (adv(8), G.panel === 'cards' && (key('Enter'), adv(2), key('Enter', 1)));
    adv(40);
    const at = G.at;
    G.menu.hand();
    document.querySelector('#mn-b [data-first]').click();
    adv(2);
    const cut = G.menu.cutting;
    key('Escape');
    adv(2);
    key('Escape', 1);
    adv(200);
    return { at, cut, mode: G.mode, on: G.pell.on, tut: !!G.pell.tut, run: !!G.run };
  });
  ok('a word that was picked does not happen to somebody who has gone back', r.at === 'plcamp' && r.cut && r.mode === 'shore' && !r.on && !r.run, r); // prettier-ignore
}

if (part('said')) {
  // the page is still up while the screen closes, and what was chosen on it, or is pressed on it now, has to be harmless
  const p = await open(b, { save: { ...SAVE, led: { ...SAVE.led, m: { reed: { ate: 1, spared: 0 } } } } });
  const r = await p.evaluate(() => {
    const G = __ets;
    G.toTitle();
    adv(90);
    G.menu.open('hunt');
    adv(30);
    document.querySelector('#fr-go').click();
    adv(2);
    G.menu.shut(null);
    adv(60);
    const out = { set: G.mode, run: !!G.run };
    for (let i = 0; i < 40 && G.mode !== 'fight'; i++) adv(5);
    adv(40);
    key('Escape');
    adv(30);
    key('Escape', 1);
    const again = document.querySelector('#b-again');
    out.held = G.at;
    leaveIt();
    adv(30);
    again.click();
    for (let i = 0; i < 60 && G.mode !== 'shore'; i++) (adv(10), document.querySelector('#menu.on #b-on')?.click());
    return { ...out, home: G.mode };
  });
  ok('a page that is on its way out does no harm', r.run && r.held === 'held' && r.home === 'shore', r);
}

if (part('asked')) {
  // three people ask something of their own when they go down on one knee. You stop, and leave without answering. The next one is asked nothing of the kind
  const p = await open(b, { save: { ...SAVE, ends: { school: 1, eater: 1 }, led: { ...SAVE.led, m: { reed: { ate: 1, spared: 1 } } } } }); // prettier-ignore
  const r = await p.evaluate(() => {
    const G = __ets,
      $ = (q) => document.querySelector(q),
      E = $('#ch-eat').onclick,
      S = $('#ch-sp').onclick,
      out = {},
      home = () => {
        for (let i = 0; i < 80 && !(G.mode === 'shore' && !G.panel); i++) (adv(10), $('#menu.on #b-on')?.click(), G.panel === 'talk' && G.shore.skip());
      };
    const ask = {
      coast() {
        G.shore.up('road', 1);
        for (let i = 0; i < 60 && !G.run?.road; i++) adv(5);
        adv(30);
        G.menu.on && G.menu.shut(null);
        G.sim.spawn('rest', 0, 0);
        G.coast.kneel(G.sim.enemies.find((q) => q.k === 'rest'));
      },
      below() {
        G.goto(0, 0);
        adv(10);
        G.sim.spawn('nobody', 0, 0);
        G.depths.kneel(G.sim.enemies.find((q) => q.k === 'nobody'));
      },
    };
    for (const k in ask) {
      G.home({ from: 'new' });
      home();
      ask[k]();
      for (let i = 0; i < 60 && G.panel !== 'choice'; i++) adv(5);
      adv(20);
      const asked = G.panel === 'choice' && $('#ch-eat').onclick !== E;
      key('Escape');
      adv(30);
      key('Escape', 1);
      const held = G.at;
      leaveIt();
      home();
      out[k] = [asked, held, $('#ch-eat').onclick === E && $('#ch-sp').onclick === S && $('#ch-eat').firstChild.textContent === 'Eat' && !$('#ch-3:not([hidden])')]; // prettier-ignore
    }
    return out;
  });
  ok('a question that nobody answered is not asked by the next one to kneel', Object.values(r).every(([a, h, k]) => a && h === 'held' && k), r); // prettier-ignore
} // prettier-ignore

if (part('window')) {
  const p = await open(b, { save: SAVE });
  const r = await p.evaluate(() => {
    const G = __ets,
      out = {},
      blur = () => dispatchEvent(new Event('blur')),
      up = () => {
        G.goto(1, 1);
        adv(20);
        G.sim.clearField();
        G.doors();
        adv(30);
        document.querySelector('#dr .pick').click();
        adv(5);
      };
    up();
    out.mode = G.mode;
    blur();
    adv(90);
    out.stopped = G.at === 'held';
    document.querySelector('#b-res')?.click();
    adv(60);
    out.once = G.at !== 'held' && G.mode === 'fight';
    // and on the way out of a page, which has to be a page that can be got out of afterwards
    G.home({ from: 'new' });
    adv(90);
    G.toTitle();
    adv(90);
    G.menu.open('hunt');
    adv(30);
    document.querySelector('#fr-go').click();
    document.querySelector('#mn-ask:not([hidden]) .yes')?.click();
    for (let i = 0; i < 60 && !G.run; i++) adv(1);
    blur();
    adv(120);
    out.left = G.at;
    document.querySelector('#b-res')?.click();
    adv(30);
    out.left += ' ' + G.mode + ' ' + G.at;
    // gone and come back before the door was open: nothing to stop for
    up();
    blur();
    dispatchEvent(new Event('focus'));
    adv(90);
    out.back = G.mode === 'fight' && !G.panel;
    // stopped in the tenth of a second in which the picture is two inks
    adv(70);
    G.pay.press(0xffd24d, 0.08);
    out.inks = !G.world.g.visible;
    key('Escape');
    adv(4);
    key('Escape', 1);
    out.held = G.at === 'held';
    out.floor = G.world.g.visible;
    return out;
  });
  ok('somebody who has looked away while a door closes is not hit behind it', r.mode === 'wipe' && r.stopped && r.once && r.back && r.left === 'held fight null', r); // prettier-ignore
  ok('stopping in the middle of a heavy blow shows the room, and not only its shadow', r.inks && r.held && r.floor, r);
}

if (part('looks')) {
  // on the glass, when you have been hit hard: it runs in from the edges, whichever way up the screen is
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    const p = await open(b, { save: { ...SAVE, led: { m: { abbot: { ate: 1, spared: 0 } } } }, viewport: { width: w, height: h } });
    const r = await p.evaluate(() => {
      const G = __ets,
        L = document.getElementById('lick');
      G.goto(1, 1);
      adv(20);
      L.classList.add('on');
      const gone = [...L.querySelectorAll('svg')].map((q) => {
        q.style.animation = 'none';
        q.style.transform = 'rotate(var(--r))';
        const a = q.getBoundingClientRect(),
          to = q.style.getPropertyValue('--r');
        return to === '90deg' ? innerWidth - a.right : to === '-90deg' ? a.left : a.top;
      });
      L.classList.remove('on');
      // and with somebody who only wants to talk, the sword is behind you and not in them
      G.meet('quitter');
      adv(90);
      const s = G.you.sword,
        end = s.position.clone().set(0, 1, 0).applyQuaternion(s.quaternion);
      const talk = [G.panel, end.x];
      // an art that turns into something else by a pool: you, and not your forehead
      G.goto(1, 1);
      adv(10);
      G.sim.p.arts = { cut: 99 };
      G.run.door = 'pool';
      G.redo();
      for (let i = 0; i < 40 && G.panel !== 'reward'; i++) (key('Enter'), adv(3), key('Enter', 1), adv(9));
      adv(60);
      return { gone: gone.map(Math.round), talk, pool: [G.panel, G.cine && G.cine.k] };
    });
    ok(`${w}x${h}: what runs down the glass comes in from the edge of it`, r.gone.every((d) => d < 8 && d > -w * 0.4), r.gone);
    ok(`${w}x${h}: nobody is talked to with a sword in them`, r.talk[0] === 'meet' && r.talk[1] < 0, r.talk);
    ok(`${w}x${h}: you can be seen while an art of yours is changing`, r.pool.join() === 'reward,rest', r.pool);
  }
} // prettier-ignore

if (part('coast')) {
  // the first way along that is open may be the third on the page, and on a short screen that was under the edge of it
  const p = await open(b, { save: { ...SAVE, ends: { eater: 1 }, led: { ...SAVE.led, road: { n: 2, done: 1, asked: 1 } } }, viewport: { width: 740, height: 360 } }); // prettier-ignore
  const r = await p.evaluate(() => {
    const G = __ets,
      out = [];
    let third = 0;
    G.home({ from: 'new' });
    for (let i = 0; i < 80 && G.mode !== 'shore'; i++) adv(5, null, false);
    G.coast.pick0 = {};
    G.shore.up('road', 1);
    for (let i = 0; i < 200 && G.at !== 'road'; i++) (G.panel === 'cards' && (G.tale.finish(), document.querySelector('#card-b').click()), adv(5, null, false)); // prettier-ignore
    // the page is drawn again with each of them in turn as the first that is open
    const d = G.menu.S.road,
      was = d.body;
    for (let n = 0; n < 4; n++) {
      let f = null;
      d.body = (box, ...a) => {
        was.call(d, box, ...a);
        const L = [...box.querySelectorAll('.way')];
        L.forEach((q, i) =>
          i === n ? ((f = q), (q.dataset.first = 1)) : (q.classList.add('no'), (q.disabled = true), delete q.dataset.first),
        );
      };
      G.menu.top.y = 0;
      G.menu.top.k = null;
      G.menu.draw(true); // as if it had just been opened
      if (!f) break;
      third = n;
      const q = f.getBoundingClientRect();
      if (q.bottom > document.querySelector('#mn-f').getBoundingClientRect().top + 1) out.push([n, Math.round(q.bottom)]);
    }
    d.body = was;
    return { at: G.at, third, out };
  });
  ok('the first way along that is open is on the screen', r.at === 'road' && r.third > 0 && !r.out.length, r);
}

if (part('sizes')) {
  // a big window makes the words bigger, but there has to be room for all of them. And somebody with a name is not to be behind it
  for (const [w, h] of [[1920, 1080], [2560, 1440], [768, 1024]]) {
    const p = await open(b, { save: { ...SAVE, led: { ...SAVE.led, m: { reed: { ate: 1, spared: 1 }, abbot: { ate: 1, spared: 0 }, lamp: { ate: 1, spared: 0 } }, deeds: { hunt: 9 } } }, viewport: { width: w, height: h } });
    const r = await p.evaluate(() => {
      const G = __ets,
        box = document.getElementById('mn-b'),
        look = () => ({ over: box.scrollHeight - box.clientHeight, tall: Math.max(...[...box.querySelectorAll('.word')].map((q) => q.getBoundingClientRect().height / parseFloat(getComputedStyle(q).fontSize) / (q.currentCSSZoom || 1))) }); // prettier-ignore
      G.home({ from: 'new' });
      adv(90);
      G.menu.open('larder');
      adv(5);
      const lard = look();
      G.menu.shut(null);
      G.held.shore();
      adv(5);
      const shore = look();
      G.goto(1, 9, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
      adv(60);
      const n = document.querySelector('#minfo .in').getBoundingClientRect(),
        e = G.sim.enemies.find((q) => q.master),
        v = e && G.cam.position.clone().set(e.x - 0.8, 1.2, e.z).project(G.cam),
        at = v && [(v.x * 0.5 + 0.5) * innerWidth, (0.5 - v.y * 0.5) * innerHeight];
      return { lard, shore, hid: !at || (at[0] > n.left && at[0] < n.right && at[1] > n.top && at[1] < n.bottom), at };
    });
    ok(`${w}x${h}: all of the larder and all of the shore fit, a line each`, r.lard.over < 6 && r.shore.over < 12 && r.lard.tall < 1.7 && r.shore.tall < 1.7, r); // prettier-ignore
    ok(`${w}x${h}: nobody stands behind their own name`, !r.hid, r.at);
  }
} // prettier-ignore

if (part('words')) {
  // the note in the corner of the shore goes under the name of the place, however big either of them is; and a choice is as wide as the glass
  for (const [w, h, text] of [[1920, 1080, 1], [390, 844, 1.4], [1280, 720, 1.4]]) {
    const p = await open(b, { save: { ...SAVE, opt: { ...SAVE.opt, text }, led: { ...SAVE.led, m: Object.fromEntries(['reed', 'abbot', 'cook', 'lamp'].map((k) => [k, { ate: 0, spared: 2 }])), tale: { v: 1, open: { bite: 0, student: 1 }, shut: {} }, pace: { v: 1, rooms: 40, homes: 6, all: 3, last: -1, open: { t_sand: 1 } } } }, viewport: { width: w, height: h } });
    const r = await p.evaluate(() => {
      const G = __ets,
        q = (id) => document.getElementById(id).getBoundingClientRect();
      G.home({ from: 'new' });
      for (let i = 0; i < 40 && G.mode !== 'shore'; i++) adv(5);
      document.getElementById('sh-s').textContent = 'Somebody has laid a rope in a circle on the sand';
      document.getElementById('sh-name').className = 'on';
      document.getElementById('sh-sand').style.transition = 'none';
      adv(4);
      const a = q('sh-name'),
        n = q('sh-sand'),
        out = { note: n.height > 20, gap: Math.round(n.top - a.bottom) };
      // and whoever is talking is heard from where they are, and all of it is on the screen
      out.off = [];
      for (const t of G.shore.things.filter((t) => ['reed', 'cook', 'lamp', 'abbot'].includes(t.id))) {
        if (G.panel === 'talk') G.shore.skip();
        Object.assign(G.sim.p, { x: t.x * 0.8, z: t.z * 0.8 });
        adv(40);
        t.use();
        adv(20);
        const B = q('talk-b'),
          at = G.shore.proj(t.x, 1, t.z)[0];
        if (G.panel !== 'talk' || B.left < 0 || B.top < 0 || B.right > innerWidth + 1 || B.bottom > innerHeight + 1 || at < B.left - 60 || at > B.right + 60) out.off.push([t.id, G.panel, ...[at, B.left, B.top, B.right, B.bottom].map(Math.round)]); // prettier-ignore
      }
      G.goto(1, 1);
      adv(10);
      G.meet('gambler');
      adv(40);
      out.wide = Math.round(q('mt-o').width);
      return out;
    });
    ok(`${w}x${h}, words ${text}: the note is under the name and not over it, and there is no gap beside a choice`, r.note && r.gap >= 0 && r.gap < 40 && r.wide >= w - 1, r); // prettier-ignore
    ok(`${w}x${h}, words ${text}: what people say is over them, and on the screen`, !r.off.length, r.off);
  }
} // prettier-ignore

if (part('files')) {
  // a page that does favours for the page inside it, or does not
  const go = async (use) => {
    const p = await open(b, { save: SAVE, init: `window.claude = { use: (n) => { (window.asked = window.asked || []).push(n); return ${use}; } }; HTMLAnchorElement.prototype.click = function () { window.old = this.download; }` }); // prettier-ignore
    await p.evaluate(() => __ets.menu.open('saves'));
    await p.evaluate(() => (adv(20), document.querySelector('#menu [data-k]')?.click(), adv(10)));
    await p.evaluate(() => {
      const w = [...document.querySelectorAll('#mn-b button')].find((q) => q.textContent.startsWith('Copy it out'));
      w && w.click();
      adv(10);
    });
    await until(p, () => document.querySelector('#mn-b textarea')?.value.length > 20);
    const press = async () => {
      await p.evaluate(() => [...document.querySelectorAll('#mn-b button')].find((q) => q.textContent === 'Save a file').click());
      await p.waitForTimeout(60);
      return p.evaluate(() => ({ asked: window.asked, got: window.got, old: window.old, says: document.querySelector('#mn-b [role=status]').textContent })); // prettier-ignore
    };
    return [p, press];
  };
  const never = 'new Promise(() => {})',
    no = 'Promise.resolve(null)',
    yes = `Promise.resolve({ save: async (q) => ((window.got = q), { status: 'saved' }) })`,
    say = (code) => `Promise.resolve({ save: async () => { throw { code: '${code}' }; } })`,
    r = {};
  for (const [k, u] of Object.entries({ never, no, yes, declined: say('declined'), gone: say('unavailable') })) {
    const [, press] = await go(u);
    r[k] = await press();
    if (k === 'gone') r.after = await press();
  }
  ok('a file is given by whoever is able to give one', r.yes.got && /^eat-the-swordmasters-1\.txt$/.test(r.yes.got.filename) && /^EATS1/.test(r.yes.got.data) && !r.yes.old && /You have it/.test(r.yes.says), r.yes.says); // prettier-ignore
  ok('nobody is waited for, and without them it is as it was', [r.never, r.no].every((q) => /\.txt$/.test(q.old) && !q.got && q.asked.join() === 'downloads')); // prettier-ignore
  ok('told no, it says so, and what else there is', !r.declined.old && /copy it/.test(r.declined.says) && /copy it/.test(r.gone.says) && /\.txt$/.test(r.after.old), [r.declined.says, r.gone.says]); // prettier-ignore
}
await done(b);
