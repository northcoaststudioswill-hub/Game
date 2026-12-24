// The slimy thing that ate the sword, as somebody who has to stand in front of it sees it. It is made out of the player's own save: the
// sword they carry, who they ate, and how they fight. It glints and keeps to its marks like everybody else. Rules only, no DOM.
import { BLADES, ENEMIES } from './data.js';
import { FOES } from './below.js';
import { DRAWS } from './pelldata.js';
const arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w }),
  disc = (r) => ({ t: 'disc', r }),
  n0 = (v) => (Number.isFinite(v) ? Math.max(0, v) : 0),
  has = Object.hasOwn;
// what each art looks like from the wrong end. Anything not here is the leap
const ART = {
  reed: [{ pre: 0.55, shape: line(8.4, 1.4), charge: 1, red: 1, dmg: 17, rec: 0.9 }],
  abbot: [{ pre: 0.65, shape: disc(3.7), red: 1, dmg: 19, rec: 0.9 }],
  thread: [
    { pre: 0.36, shape: arc(3.2, 2.4), dmg: 11, lunge: 2.6, rec: 0.04 },
    { pre: 0.22, shape: arc(3.2, 2.4), dmg: 11, lunge: 2.2, flip: 1, rec: 0.7 },
  ],
  lamp: [{ pre: 0.5, proj: { n: 3, speed: 7.4, spread: 0.5 }, dmg: 10, rec: 0.8 }],
  cook: [{ pre: 0.6, ring: { v: 5.8, max: 9 }, dmg: 12, rec: 0.9 }],
  puppet: [{ pre: 0.6, shape: line(8, 1.1), pull: 1, dmg: 8, rec: 0.9, recHit: 0.15 }],
  toad: [{ pre: 0.75, shape: disc(3.1), leap: 4.4, red: 1, dmg: 20, rec: 1 }],
  moth: [{ pre: 0.5, shape: line(8, 1.3), charge: 1, dmg: 14, rec: 0.9 }],
  horse: [{ pre: 0.5, shape: line(9, 1.8), charge: 1, dmg: 15, rec: 1 }],
  pen: [{ pre: 0.5, proj: { n: 3, speed: 8, spread: 0.3 }, dmg: 10, rec: 0.8 }],
  house: [{ pre: 0.55, shape: arc(4.2, 3), dmg: 16, lunge: 1, rec: 0.9 }],
};
const LEAP = [{ pre: 0.55, shape: disc(2.8), leap: 1, red: 1, dmg: 17, rec: 0.9 }];
export const NAME = 'Somebody Damp';
// habits: { blade, parry, dash, cut, art: each a share of everything they do, arts: whose, ate: whose }
export function habits(led = {}, blade) {
  const d = led.deeds || {},
    cut = n0(d.cut) + n0(d.heavy),
    v = { parry: n0(d.parry) * 6, dash: n0(d.slip) * 9, cut: cut, art: n0(d.tech) * 5 },
    sum = v.parry + v.dash + v.cut + v.art || 1,
    m = led.m || {},
    ate = Object.keys(m).filter((k) => k !== 'first' && has(DRAWS, k) && n0((m[k] || {}).ate) > 0),
    arts = ate.slice().sort((a, b) => n0(d['tech_' + b]) - n0(d['tech_' + a])),
    // the last body they came home in is the one that it turns up in
    last = ((led.lastHunt || {}).eaten || []).filter((k) => k !== 'first' && has(DRAWS, k)),
    b = blade || led.blade,
    k = (x) => Math.round((v[x] / sum) * 100) / 100;
  return { blade: has(BLADES, b) && has(DRAWS, 'y_' + b) ? b : 'drowned', parry: k('parry'), dash: k('dash'), cut: k('cut'), art: k('art'), arts: arts.slice(0, 3), ate: last.length ? last : ate.slice(0, 4) };
} // prettier-ignore
export function mendHabits(o) {
  o = o && typeof o === 'object' ? o : {};
  const L = (x) => (Array.isArray(x) ? x.filter((k) => typeof k === 'string' && has(DRAWS, k)).slice(0, 8) : []),
    s = (x) => Math.min(1, n0(o[x]));
  return { blade: typeof o.blade === 'string' && has(DRAWS, 'y_' + o.blade) ? o.blade : 'drowned', parry: s('parry'), dash: s('dash'), cut: s('cut'), art: s('art'), arts: L(o.arts).slice(0, 3), ate: L(o.ate) }; // prettier-ignore
}
// the whole body of it, for the sim. last: at the top, with nothing kept back
export function slimeDef(h, last = false) {
  h = mendHabits(h);
  const B = BLADES[h.blade].combo,
    step = (c, i, n) => {
      const big = c.heavy,
        shape = c.thrust ? line(Math.min(7, c.r * 1.55), 0.95) : arc(Math.min(4.4, c.r + 0.55), Math.min(3.6, c.a));
      return { pre: i ? (big ? 0.36 : 0.17) : 0.4, shape, dmg: Math.round(Math.min(17, 9 + c.dmg * 0.28)), lunge: c.thrust ? 1.2 : 1.9, flip: c.flip, rec: i === n - 1 ? 0.95 : 0.05 }; // prettier-ignore
    },
    run = (L) => L.map((c, i) => step(c, i, L.length)),
    combo = run(B.slice(0, 4)),
    S = [
      { range: 5.6, w: 1.6 + h.cut, steps: combo },
      { range: 4.6, w: 0.8, steps: run(B.slice(0, 1)) },
      // it is hungry, and it is not always the sword
      { range: 6.4, w: 0.8, steps: [{ pre: 0.62, shape: arc(2.9, 2.2), red: 1, dmg: 17, lunge: 3.2, rec: 0.95, mouth: 1 }] },
      { range: 9, w: 0.5 + h.dash * 2.2, steps: [{ pre: 0.42, shape: line(6.6, 1.3), charge: 1, dmg: 13, rec: h.dash > 0.25 ? 0.12 : 0.8 }, ...(h.dash > 0.25 ? [{ pre: 0.26, shape: arc(3.2, 2.8), dmg: 12, lunge: 1.6, rec: 0.9 }] : [])] }, // prettier-ignore
    ];
  h.arts.forEach((k, i) => S.push({ range: 9, w: (0.45 + h.art * 1.6) * (i ? 0.7 : 1), art: k, steps: ART[k] || LEAP }));
  if (!h.arts.length) S.push({ range: 9, w: 0.5, steps: LEAP });
  if (last) {
    // everything it does with that sword, and then the one it always drops
    S.push({ p: 2, range: 6, w: 1.6, steps: [...run(B.slice(0, 2)).map((s) => ({ ...s, rec: 0.05 })), { pre: 0.5, shape: arc(4.3, 3.4), dmg: 18, lunge: 1.6, rec: 1.25, drop: 1 }] }); // prettier-ignore
    S.push({
      p: 2,
      range: 10,
      steps: [{ pre: 0.5, shape: disc(2.7), leap: 1, red: 1, dmg: 17, rec: 0.08 }, ...run(B.slice(0, 2))],
    });
    S.push({ p: 3, range: 12, w: 1.3, steps: [{ pre: 0.6, shape: line(9, 0.9), fan: { n: 5, gap: 0.42 }, dmg: 13, rec: 0.3 }, { pre: 0.34, shape: arc(3.6, 3), dmg: 14, lunge: 2, rec: 1 }] }); // prettier-ignore
  }
  return { name: NAME, epithet: 'Has the sword. Is holding it wrong', hp: 640, post: 200, speed: 4.4, r: 0.6, keep: 3.0, cd: last ? [0.35, 0.8] : [0.45, 0.95], three: last ? 1 : 0, wet: 1, h, strings: S }; // prettier-ignore
}
// it can be sent for by name, and it is in no list of anybody
Object.defineProperty(FOES, 'slimy', { value: slimeDef({}), enumerable: false, configurable: true });
void ENEMIES;
