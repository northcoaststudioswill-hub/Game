// The order things arrive in: node test/unfold.mjs. Made-up players in node, then the first rooms of a first hunt in the real page.
import { STEPS, blank, mend, has, next, beat } from '../src/unfold.js';
import { offers, room } from '../src/run.js';
import { launch, open, ok, done } from './lib.mjs';
// the pages of the story, in some order they could be waiting in (tale.js decides; test/tale.mjs walks it)
const PG = ['student', 'chair', 'water', 'raft', 'step', 'kid', 'night', 'door', 'after', 'after2'],
  waiting = (p, ended) => PG.find((k, i) => !has(p, 't_' + k) && p.homes > 1 && (i < 2 || ended));
// somebody plays: how far they get each hunt, and what opens when
function live(p, hunts, floors, won, found) {
  const log = [];
  let ended = false,
    wins = 0;
  for (let h = 0; h < hunts; h++) {
    const F = floors(h);
    for (let floor = 0; floor < F; floor++)
      for (let r = 0; r < 4; r++) {
        const c = { floor, room: r, muts: floor * 3 + r, arts: 1 + floor, ripe: floor > 0, hp: 0.6, ended };
        const say = (at) => {
          const id = next(p, at, c);
          if (id) log.push({ h, floor, r, id, b: beat(p) });
        };
        p.rooms++;
        say('room');
        say('grow');
        if (r < 2) say('door');
      }
    if (won(h)) ended = true;
    if (won(h)) wins++;
    p.homes++;
    const id = next(p, 'home', {
      ended,
      led: {
        deeds: { won: wins },
        pell: { n: h },
        tale: { top: wins > 9 ? 1 : 0, arc: { pell: { i: h > 12 ? 4 : 0 } } },
        live: { pins: found && h > 5 ? { frog: 1 } : {} },
      },
      tale: waiting(p, ended),
    });
    if (id) log.push({ h, home: 1, id, b: beat(p) });
  }
  return log;
}
{
  const p = blank(),
    L = live(
      p,
      26,
      () => 4,
      (h) => h > 1,
      true, // and looks about them
    ),
    by = (h) => L.filter((q) => q.h === h && q.id !== 't_sand').length; // one word in the sand is not something to learn
  ok('one new idea a beat, never two', new Set(L.map((q) => q.b)).size === L.length);
  ok('nothing new in the first room, and seven at most in the first hunt', !L.some((q) => q.b < 2) && by(0) <= 7, by(0));
  ok(
    'everything arrives in the end',
    STEPS.every((s) => has(p, s.id)),
    STEPS.filter((s) => !has(p, s.id)).map((s) => s.id),
  );
  ok('nothing arrives twice', new Set(L.map((q) => q.id)).size === L.length);
}
{
  const p = blank(),
    L = live(
      p,
      15,
      (h) => 1 + (h > 5) + (h > 9),
      () => false,
    ),
    most = Math.max(...Array.from({ length: 15 }, (_, h) => L.filter((q) => q.h === h).length));
  ok(
    'somebody who never gets far still meets things, a few at a time',
    L.length >= 9 && Math.max(...Array.from({ length: 14 }, (_, h) => L.filter((q) => q.h === h + 1).length)) <= 3 && most <= 7,
    `${L.length} in 15 hunts, at most ${most} in one`,
  );
  ok('and nothing from after the ending', !['special', 'tides', 'rush', 'clues'].some((k) => has(p, k)));
}
{
  const p = mend(null, { taught: 1, hunts: 12 }),
    old = STEPS.filter((s) => (s.since || 1) < 2);
  ok(
    'an old save has all it had',
    old.every((s) => has(p, s.id)),
  );
  ok(
    'and still does after a trip through a file',
    old.every((s) => has(mend(JSON.parse(JSON.stringify(p))), s.id)),
  );
  STEPS.forEach((s) => (p.open[s.id] ??= 0)); // whatever else is new this round has been and gone
  STEPS.push({ id: 'x1', at: 'home', since: 2, when: () => true }, { id: 'x2', at: 'home', since: 2, when: () => true });
  ok('but what is new to everybody is new to them', !has(p, 'x1') && !has(p, 'x2'));
  p.homes++;
  STEPS.forEach((q) => q.since === 3 && (p.open[q.id] = 1)); // somebody who has seen all that
  const a = next(p, 'home', {}),
    b = next(p, 'home', {});
  p.homes++;
  ok('one at a time', a === 'x1' && b === null && next(p, 'home', {}) === 'x2');
  STEPS.length -= 2;
  ok(
    'rubbish is a new player',
    [{ open: 7 }, { open: { a: 'x' }, rooms: NaN }].every((q) => beat(mend(q)) === 0) && beat(mend('no')) === 0,
  );
}
{
  const R = () => Math.random(),
    base = {
      floor: 1,
      room: 1,
      met: [],
      pooled: 0,
      metNow: 0,
      seats: ['reed', 'cook', 'thread', 'lamp', 'first'],
      eaten: ['reed'],
      hunt: { f: 1, n: 1 },
    };
  let bad = 0,
    first = 0;
  for (let i = 0; i < 400; i++) {
    const o = offers(R, { ...base, shy: ['elite', 'whet', 'stranger'], first: 'pool' });
    if (o.some((k) => ['elite', 'whet', 'stranger'].includes(k)) || new Set(o).size !== o.length) bad++;
    if (!o.includes('pool')) first++;
    if (offers(R, { ...base, shy: ['elite', 'whet', 'stranger', 'shell', 'pool', 'special'] }).join() !== 'hunt') bad++;
    if (room(R, { ...base, door: 'hunt', shy: ['pell', 'early'] }).some((w) => w[0][0] === '@')) bad++;
  }
  ok('the ways on keep to it, and show the new one the first time', !bad && !first, [bad, first]);
}
const b = await launch(),
  p = await open(b, {});
const q = await p.evaluate(async () => {
  const G = __ets,
    r = {},
    $ = (s) => document.querySelector(s),
    shown = (s) => !!$(s) && !$(s).hidden && !!$(s).offsetParent;
  adv(10);
  r.title = [...document.querySelectorAll('#title button')].filter((e) => e.offsetParent).map((e) => e.id);
  $('#b-new').click();
  adv(60);
  G.store.set({ tutDone: 1 });
  G.goto(0, 0);
  const clear = async () => {
    adv(30);
    for (let i = 0; i < 40 && G.panel !== 'reward'; i++) {
      G.sim.waves = [];
      G.sim.enemies.forEach((e) => ((e.hp = 1), (e.st = 'dead'), (e.t = 9)));
      G.sim.inv = 9;
      if (G.mode === 'fight' && i > 2) G.forge.reward();
      adv(10);
    }
    r.words = $('#reward').innerText.split(/\s+/).length;
    r.kin = !!$('#rw .kin, #rw .sty');
    $('#rw .pick').click();
    for (let i = 0; i < 60 && G.panel !== 'doors' && G.mode !== 'fight'; i++) adv(5);
  };
  await clear();
  r.after1 = [G.panel, G.mode, G.run.room];
  await clear();
  r.after2 = [G.panel, document.querySelectorAll('#dr .pick').length];
  r.pace = G.store.get().led.pace;
  // the third time you go down in the same room it offers to help
  G.redo();
  const die = () => {
    G.sim.p.hp = 0;
    G.sim.p.st = 'dead';
    G.sim.emit('dead', {});
    adv(120);
    return [G.at, shown('#dead-p'), shown('#b-easy')];
  };
  adv(60);
  r.d1 = die();
  for (let i = 0; i < 2; i++) ($('#b-retry').click(), adv(90), (r.d3 = die()));
  $('#b-easy').click();
  adv(60);
  r.diff = G.run.diff;
  G.home({ from: 'left' });
  r.went = pastResults();
  adv(90);
  r.shore = G.shore.things.filter((t) => !t.talk).map((t) => t.id);
  r.hint = $('#sh-s').textContent;
  return r;
});
ok('the first title asks one thing', q.title.filter((k) => k !== 'b-how').join() === 'b-new,b-opt,b-old,b-ver', q.title);
ok('after the first room there is nothing to choose but what to grow', q.after1[0] !== 'doors' && q.after1[2] === 1, q.after1);
ok('and the cards say only what they do', !q.kin && q.words < 75, q.words);
ok('after the second, two ways on', q.after2.join() === 'doors,2', q.after2);
ok('and a hunt says how it went before you are home', q.went);
ok('dying explains itself once', q.d1.join() === 'dead,true,false', q.d1);
ok('and offers a hand the third time', q.d3.join() === 'dead,true,true' && q.diff === 'tide', [q.d3, q.diff]);
ok('the first shore is only a shore', !q.shore.some((k) => /wants|pool|plank|gong|water|understep/.test(k)), q.shore);
await done(b);
