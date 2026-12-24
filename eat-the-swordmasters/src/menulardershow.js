// What is done to the one made of straw, and in what order: a chain of cuts, a cut out of a dash, the five last blows, an art. Each is a list of presses, given
// to the real rules one sixtieth of a second at a time. Press the button for it, or press on the straw, and the next one is yours.
import * as Fg from './forge.js';
import { TECHS } from './data.js';
const { PI, hypot, max } = Math;
export const STRAW = 'lardstraw';
function* wait(n) {
  while (n-- > 0) yield null;
}
function* until(f, most = 240) {
  while (!f() && most-- > 0) yield null;
}
// how far off the straw you would want to be
const reach = (c) => (c.near ? c.near + 0.75 : c.hook ? 2.7 : c.thrust ? 2.7 : 1.55) + 0.55;
// everybody where they start, and whole
function* begin(Y, far, pause = 22) {
  const S = Y.sim;
  if (!Y.e || Y.e.st === 'dead' || !S.enemies.includes(Y.e)) Y.enter(STRAW);
  Y.gap = far ?? reach(Fg.combo(S.p)[0]);
  Y.sweep();
  Y.home();
  Object.assign(Y.e, { hp: Y.e.max, post: 0, st: 'idle', d: { ...Y.e.d, turn: 1 } });
  Object.assign(S.p, { hp: S.p.max, dash: 1, combo: -1, comboT: 0, st: 'free', t: 0, streak: 0, dashEnd: -9, parryAt: -9, cutEnd: -9, meter: 3, self: 0, boil: 0, lamps: 0, decoy: null, lastArt: null }); // prettier-ignore
  S.state = 'fight';
  S.waves = [];
  Y.odd = 0;
  Y.edge = 0;
  Y.st.floor.position.z = 0;
  Y.loops++;
  yield* wait(pause);
}
const cutting = (p) => p.st === 'atk' && p.t < p.c.pre + p.c.act + p.c.rec * (p.form ? 0.9 : 0.55);
function* cuts(Y, n, slow) {
  const p = Y.sim.p;
  for (let i = 0; i < n; i++) {
    yield { atk: 1 };
    yield* until(() => !cutting(p));
    if (slow) yield* wait(15);
  }
}
// all of it, one after another
export function* chain(Y) {
  const p = Y.sim.p,
    L = Fg.combo(p);
  yield* begin(Y);
  yield* cuts(Y, L.length + (p.blade === 'pair' && p.form ? 1 : 0), p.form && p.blade === 'drowned');
  yield* until(() => p.st === 'free');
  yield* wait(p.blade === 'after' ? 60 : 42);
}
// one of the things it has taught you. m: from MAST
export function* lesson(Y, m) {
  const S = Y.sim,
    p = S.p;
  if (m.on === 'dash') {
    yield* begin(Y, m.c.path ? 2.4 : 5.6, 26); // one of them cuts the way you came, so the way you came goes through them
    yield { dash: 1, dashTo: PI };
    yield* until(() => p.st !== 'dash');
    yield { atk: 1 };
  } else if (m.on === 'parry') {
    yield* begin(Y, 3.0, 26);
    // something to turn aside
    const e = Y.e;
    S.shots.push({ x: 0, z: e.z + 0.9, a: 0, v: 5.5, dmg: 1, own: 0, e, t: 0, r: 0.32 });
    yield* until(() => !S.shots.length || hypot(S.shots[0].x - p.x, S.shots[0].z - p.z) < p.r + 0.32 + 0.4);
    yield { guardP: 1, guard: 1 };
    yield* until(() => p.streak > 0, 20);
    yield* wait(5);
    yield { atk: 1 };
  } else {
    yield* begin(Y, m.c.far > 2 ? 5.4 : 2.4, 26);
    yield { atk: 1, atkH: 1 };
    for (let i = 0; i < 74; i++) yield { atkH: 1 };
    yield { atkH: 0 };
  }
  yield* wait(4);
  yield* until(() => p.st === 'free');
  yield* wait(48);
}
// the last blow of a fight, for each of the reasons there are (hitdata.js, reason)
export function* last(Y, why) {
  const S = Y.sim,
    p = S.p,
    L = Fg.combo(p);
  yield* begin(Y);
  const e = Y.e;
  if (why === 'edge') ((Y.st.floor.position.z = e.z + 8.74 - 1.5), (Y.edge = 1));
  if (why === 'back') e.d.turn = 1e-9;
  yield* cuts(Y, L.length - 1, p.form && p.blade === 'drowned');
  if (why === 'back') e.a = p.a;
  Y.odd = why !== 'last'; // as if there were somebody else
  if (why === 'parry') Y.hits.lastParry = S.t + 0.3;
  if (why !== 'edge') Y.edge = 0;
  e.hp = 1;
  e.d.sit = 0;
  yield { atk: 1 };
  // some of them turn people round, and go over their heads. Nobody was behind anybody, all the same
  yield* until(() => (why === 'plain' && (e.a = p.a + PI), e.st === 'dead'), 150);
  yield* wait(126);
}
// an art, or two that know each other. fork: which of its two ways it has gone
export function* art(Y, id, fork, second) {
  const S = Y.sim,
    p = S.p;
  p.fork = fork ? { [id]: fork } : {};
  p.techs = Object.keys(TECHS);
  yield* begin(Y, ['reed', 'cut', 'toad', 'lamp', 'puppet'].includes(id) ? 4.6 : 2.7, 30);
  p.tech = id;
  yield { tech: 1 };
  yield* until(() => p.st === 'free', 90);
  yield* wait(second ? 34 : 6);
  if (second) {
    p.tech = second;
    yield { tech: 1 };
  }
  const long = { thread: 200, cook: 150, lamp: 150, moth: 260 };
  yield* wait(max(long[id] || 0, long[second] || 0, 100));
}
// something you have grown. It is looked at first, and then it does whatever it is for. m: from the tables. fus: it is two of them
export function* grown(Y, m, fus) {
  const S = Y.sim,
    p = S.p,
    st = m.style;
  p.mut = {};
  p.fus = {};
  yield* begin(Y, st === 'dash' ? 5 : 2.7, 0);
  (fus ? m.of : [m.id]).forEach((id) => Fg.take(p, id));
  if (st === 'blood') p.hp = p.max * 0.3;
  p.techs = ['cut'];
  p.tech = 'cut';
  // turned to whoever is looking
  for (let i = 0; i < 130; i++) {
    p.a = (Y.eye ?? 2.4) - 0.35;
    yield null;
  }
  p.a = PI;
  if (st === 'parry')
    for (let i = 0; i < 3; i++) {
      S.shots.push({ x: 0, z: Y.e.z + 0.9, a: 0, v: 5.5, dmg: 1, own: 0, e: Y.e, t: 0, r: 0.32 });
      yield* until(() => !S.shots.some((s) => !s.own && hypot(s.x - p.x, s.z - p.z) > p.r + 0.72), 90);
      yield { guardP: 1, guard: 1 };
      yield* wait(22);
    }
  if (st === 'still') yield* wait(80);
  if (st === 'dash')
    for (const a of [PI, 0.9]) {
      yield { dash: 1, dashTo: a };
      yield* until(() => p.st !== 'dash');
      yield { atk: 1 };
      yield* wait(20);
    }
  if (st === 'art') {
    yield { tech: 1 };
    yield* wait(40);
  }
  if (st === 'brood') yield* wait(60);
  yield* cuts(Y, Fg.combo(p).length);
  yield* until(() => p.st === 'free');
  yield* wait(80);
}
// what it does over and over, until it is your turn. make: () => one of the lists above
export function play(Y, make) {
  let it = null;
  Y.redo = () => ((it = null), (Y.mine = 0));
  Y.mine = 0;
  Y.press = 0;
  Y.loops = 0;
  Y.drive = () => {
    const S = Y.sim,
      p = S.p;
    if (Y.press) {
      Y.press = Y.odd = 0;
      if (Y.mine <= 0) {
        // yours now
        it = null;
        S.state = 'fight';
        S.waves = [];
        Y.edge = 0;
        Y.st.floor.position.z = 0;
        if (Y.e && Y.e.st !== 'dead') Y.e.hp = Math.min(Y.e.hp, 170);
        S.shots.length = 0;
      }
      Y.mine = 150;
      Y.loops = 0;
      if (!Y.e || !S.enemies.includes(Y.e)) return null;
      return { mx: 0, mz: 0, aim: Math.atan2(Y.e.x - p.x, Y.e.z - p.z), atk: 1 };
    }
    if (Y.mine > 0) {
      Y.mine--;
      if (Y.e && Y.e.st === 'dead' && Y.e.t > 0.85) (Y.enter(STRAW), (Y.e.hp = 170), (Y.e.spawnT = 0.5), Object.assign(p, { x: 0, z: Y.pz })); // prettier-ignore
      return null;
    }
    if (!it) it = make();
    const q = it.next();
    if (q.done) it = null;
    return q.value ? { mx: 0, mz: 0, aim: PI, ...q.value } : null;
  };
}
