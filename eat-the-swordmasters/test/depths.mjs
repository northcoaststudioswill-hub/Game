// The page past the first ending: nothing shows before it, the knock can be answered with a key, a thumb and a pad's button, a bot goes
// all the way down and has supper, the shore remembers, tides are chosen, every special room and returning stranger opens and closes.
import { launch, open, ok, done, freeze, part } from './lib.mjs';
import { build } from 'esbuild';
const js = (
  await build({
    stdin: {
      contents: `import { bot, SKILL } from './bot.mjs'; let cur, b; window.__etsBot = s => { if (s !== cur || !b) { cur = s; b = bot(s, SKILL.good, Math.random); } return { atk: false, dash: false, tech: false, guardP: false, guard: false, ...b() }; };`,
      resolveDir: new URL('.', import.meta.url).pathname,
    },
    bundle: true,
    write: false,
    format: 'iife',
    define: { 'process.argv': '["","x"]' },
  })
).outputFiles[0].text;
const b = await launch(),
  M = { reed: { ate: 2, spared: 0 }, cook: { ate: 0, spared: 1 }, toad: { ate: 0, spared: 1 }, moth: { ate: 1, spared: 0 } };
const HELP = () => {
  window.$$ = (q) => document.querySelector(q);
  window.fwd = (n) => adv(n, null, false);
  window.step = (n = 1) => {
    // stands by the bottom step, and answers. n: how many knocks to answer
    const G = __ets,
      p = G.sim.p,
      L = G.shore.L.stair;
    Object.assign(p, { x: L[0] - 0.4, z: L[1] + 1.9, a: Math.PI });
    const K = () => G.depths.know;
    let got = 0,
      was = '';
    for (let i = 0; i < 1500 && got < n; i++) {
      const k = K();
      if (k.st === 'glint' && k.t > G.sim.glint - 0.09 && was !== 'hit') {
        key('KeyK');
        was = 'hit';
      }
      if (k.st === 'land') was = 'land';
      const c = k.n;
      fwd(1);
      key('KeyK', true);
      if (K().n > c || (G.store.get().led.tide || {}).open) got++;
    }
    return got;
  };
};
// ---- before the first ending there is nothing to see
if (part('before')) {
  const p = await open(b, { save: { tutDone: 1, led: { m: M } } });
  await p.evaluate(HELP);
  const r = await p.evaluate(() => {
    const G = __ets;
    G.home();
    fwd(60);
    const o = { things: G.shore.things.map((t) => t.id), knock: 0 };
    const play = G.audio.play;
    step(1);
    o.dead = G.depths.know.st;
    G.shore.leave('up');
    fwd(60);
    o.panel = G.panel;
    o.after = G.run && G.run.after;
    o.tide = G.run && G.run.tide;
    G.goto(1, 1);
    G.doors();
    o.doors = [...document.querySelectorAll('#dr .door')].map((e) => e.className);
    o.larder = larderText();
    return o;
  });
  ok(
    'before a first ending the stair is only a stair',
    !r.things.includes('understep') && r.dead === 'off' && r.panel !== 'tides' && !r.after && !r.tide,
    { ...r, larder: 0 },
  );
  ok(
    'and the larder does not give it away',
    !/Alone|the water|bottom step|Under the|Nobody eats/i.test(r.larder) &&
      !r.doors.some((c) => /hold|ward|stake|dark|chase|feast|shut/.test(c)),
  );
}
// ---- down, and back up
if (part('down')) {
  const p = await open(b, {
    save: {
      tutDone: 1,
      ends: { between: 1 },
      led: { m: M, tide: { best: 1, heard: { pool: 1, elder: 1 } } },
      run: {
        v: 2,
        floor: 2,
        room: 1,
        seats: ['reed', 'cook', 'thread', 'moth', 'first'],
        diff: 'swim',
        eaten: [],
        spared: [],
        p: null,
      },
    },
  });
  await p.evaluate(HELP);
  let r = await p.evaluate(() => {
    const G = __ets;
    G.home();
    fwd(60);
    const t = G.shore.things.find((q) => q.id === 'understep'),
      a = t && t.desc();
    step(1);
    const n = G.depths.know.n;
    // one more clue
    G.depths.clue('steps');
    G.shore.build();
    return [a, n, G.shore.things.find((q) => q.id === 'understep').desc()];
  });
  ok(
    'it sounds hollow, and then nobody is knocking',
    r[0] === 'It sounds hollow' && r[1] === 0 && r[2] === 'Nobody is knocking',
    r.join(' / '),
  );
  r = await p.evaluate(() => {
    const two = step(2),
      G = __ets;
    fwd(200); // two is not three
    const shut = G.store.get().led.tide.open;
    const three = step(3);
    fwd(120);
    return { two, shut, three, open: G.store.get().led.tide.open, mode: G.mode, below: G.run && G.run.below };
  });
  ok('three answered with a parry open it', r.two === 2 && !r.shut && r.open === 1 && r.below === 1 && r.mode === 'cards', r);
  await p.addScriptTag({ content: js });
  await p.evaluate(() => (__etsBot0 = __etsBot));
  const seen = [];
  let stuck = 0,
    lev = -1,
    end = null;
  for (let n = 0; n < 700 && !end; n++) {
    const s = await p.evaluate(() => {
      const G = __ets,
        click = (q) => ($$(q) ? ($$(q).click(), q) : null),
        labels = new Set(),
        // what is written over somebody on their knees is only there for a moment, so look often
        look = (n) => {
          for (; n > 0; n -= 4) (fwd(4), document.querySelectorAll('.eb.br em').forEach((q) => labels.add(q.textContent)));
        };
      look(20);
      if (G.mode === 'fight' && G.sim.p.hp < 40) G.sim.p.hp = 60; // the bot is here to see the place, not to win it: test/deep.mjs does that
      const c = { cards: '#card-b', meet: '#mt-o button', dead: '#b-retry' }[G.at];
      look(24);
      if (c) click(c);
      if (G.panel === 'choice') {
        if ($$('#ch-eat').disabled) {
          if ($$('#ch-sp').disabled) click('#ch-3');
          else click('#ch-sp');
        } else click('#ch-eat');
      }
      return {
        mode: G.mode,
        panel: G.at,
        lev: G.run && G.run.level,
        kept: !!G.store.get().run,
        bare: G.sim.bare,
        labels: [...labels],
        third: !$$('#ch-3').hidden,
        title: $$('#mn-t').textContent,
      };
    });
    if (s.lev !== lev) ((lev = s.lev), seen.push(s.lev));
    s.labels.forEach((q) => (seen[q] = 1));
    if (s.third) seen.third = 1;
    if (!s.kept) stuck = 'lost the hunt above';
    if (s.panel === 'ending') end = s;
  }
  ok('a bot goes all the way down', end && end.title === 'Nobody Eats Alone' && seen.join() === '0,1,2,3', {
    end,
    seen: seen.join(),
    stuck,
  });
  ok(
    'eating and sparing are both tried, and neither is it',
    seen.third && seen['LET GO'] && seen['TELL IT'],
    Object.keys(seen).join(),
  );
  ok('the hunt you left half way up is still there', !stuck, stuck || '');
  r = await p.evaluate(() => {
    const G = __ets;
    $$('#b-end').click();
    const went = pastResults();
    fwd(90);
    const T = G.store.get().led.tide,
      ids = G.shore.things.map((t) => t.id);
    const n = G.shore.things.find((t) => t.id === 'nobody');
    n.use();
    fwd(10);
    const said = $$('#talk-t').textContent;
    for (let i = 0; i < 6 && G.panel === 'talk'; i++) (G.shore.next(), fwd(40), G.shore.next(), fwd(5));
    G.shore.leave('up');
    fwd(5);
    const ask = G.panel;
    G.shore.askBack && G.panel === 'shask' && $$('#sa-o').children[1].click();
    fwd(5);
    return {
      mode: G.mode,
      ids,
      below: T.below,
      went,
      freed: T.freed,
      said,
      ask,
      panel: G.panel,
      ends: G.store.get().ends,
      sword: !$$('#td-s').hidden,
      bare: G.sim.bare,
    };
  });
  ok('one more at the water, and the places are less empty', r.ids.includes('nobody') && r.ids.includes('less_reed') && r.ids.includes('less_moth') && r.below === 1 && r.ends.supper === 1 && !r.bare, r); // prettier-ignore
  ok('the tide is asked, with a hunt half done or not', r.ask === 'shask' && r.panel === 'tides' && r.sword, r.panel);
  r = await p.evaluate(() => {
    const G = __ets;
    $$('#td-l').children[1].click();
    $$('#td-s').click();
    $$('#td-go').click();
    fwd(150);
    return { tide: G.run.tide, bare: G.sim.bare, run: !!G.store.get().run, mode: G.mode, rungs: $$('#td-l').children.length };
  });
  ok('up again, one tide higher, with nothing in your hands', r.tide === 1 && r.bare && r.mode === 'fight' && r.rungs === 3, r);
  // and it all survives being closed
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await freeze(p);
  await p.evaluate(HELP);
  r = await p.evaluate(() => {
    $$('#b-cont').click();
    fwd(120);
    const G = __ets;
    return { tide: G.run.tide, bare: G.sim.bare, after: G.run.after, mode: G.mode, below: G.store.get().led.tide.below };
  });
  ok('closed and opened again, it is the same hunt', r.tide === 1 && r.bare && r.after && r.below === 1, r);
}
// ---- the rooms and the people, in the page
if (part('rooms')) {
  const p = await open(b, {
    save: { tutDone: 1, ends: { eater: 1 }, led: { m: M, tide: { best: 11, done: 10 } } },
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.evaluate(HELP);
  await p.addScriptTag({ content: js });
  const r = await p.evaluate(() => {
    const G = __ets,
      w = [],
      seats = ['toad', 'cook', 'puppet', 'moth', 'first'],
      go = (f, rm, door, o) => {
        G.goto(f, rm, [], seats);
        Object.assign(G.run, {
          after: 1,
          spec: [],
          tide: 11,
          wet: f,
          red: [2, 2, 2, 2],
          lean: 'dash',
          owed: null,
          hunt: { f: 0, n: 3 },
          ...o,
          door,
        });
        G.redo();
        fwd(3);
      },
      until = (f, n = 9000) => {
        while (n-- > 0 && !f()) {
          if (G.mode === 'fight') G.sim.p.hp = Math.max(G.sim.p.hp, 60);
          if (G.panel === 'minfo') G.endIntro();
          if (G.panel === 'cards') $$('#card-b').click();
          adv(1, null, false);
        }
        return n > 0;
      };
    let f = 0;
    for (const d of ['hold', 'ward', 'stake', 'dark', 'chase', 'feast', 'hunt', 'whet', 'elite']) {
      go(f++ % 4, 1, d);
      const room = G.run.room; // before anything is answered: what comes of it does not stop you, so you may be on your way already
      if (G.panel === 'meet') {
        fwd(30);
        $$('#mt-o button:last-child').click();
        fwd(60);
      }
      if (!until(() => ['reward', 'doors', 'minfo'].includes(G.panel) && G.run.room + (G.panel === 'reward') > room))
        w.push(d + ' ' + G.mode + ' ' + G.panel);
    }
    // the masters of a full tide, with company
    for (let i = 0; i < 5; i++) {
      go(i, 3, 'hunt', { help: ['chick', 'hand', 'barnacle'], loaf: 1 });
      if (G.panel === 'meet') $$('#mt-o button').click();
      if (!until(() => G.panel === 'choice', 60 * 200)) w.push(seats[i] + ' ' + G.mode + ' ' + G.panel);
    }
    return w;
  });
  ok('every special room, and every master on the last tide, on a phone', !r.length, r.join(', '));
  const q = await p.evaluate(() => {
    const G = __ets,
      w = [];
    for (const id of [
      'hand',
      'baker',
      'sandals',
      'wave',
      'counter',
      'student',
      'collector',
      'grave',
      'gambler',
      'argument',
      'elder',
      'quitter',
    ])
      for (let n = 0; n < 3; n++) {
        G.goto(1, 1);
        G.run.after = 1;
        G.meet(id);
        fwd(40);
        const L = [...document.querySelectorAll('#mt-o button')];
        const had = G.store.get().led.tide.met?.[id]?.n || 0;
        if (G.panel !== 'meet' || L.length < 2) w.push(id + n);
        L[n % L.length].click();
        fwd(40);
        if (G.store.get().led.tide.met[id].n !== had + 1) w.push(id + n + ' forgotten');
        if (document.documentElement.scrollWidth > innerWidth) w.push(id + ' too wide');
      }
    return w;
  });
  ok('twelve strangers, three times each', !q.length, q.join(', '));
  const z = await p.evaluate(() => {
    const G = __ets;
    G.goto(0, 2);
    G.run.run = 1;
    const out = [];
    for (const id of ['tides']) {
      G.home();
      fwd(80);
      G.shore.leave('up');
      fwd(5);
      if (G.panel === 'shask') $$('#sa-o').children[1].click();
      const small = [...$$('#tides').querySelectorAll('button')].filter(
        (b) => !b.hidden && b.offsetParent && b.getBoundingClientRect().height < 43.5,
      ).length;
      out.push(G.panel, small, $$('#tides .in').getBoundingClientRect().right <= innerWidth);
    }
    return out;
  });
  ok('the tide panel fits a thumb', z[0] === 'tides' && !z[1] && z[2], z);
}
await done(b);
