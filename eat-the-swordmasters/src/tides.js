// Tides: climbing again, with one more thing to think about each time. They stack: on the sixth tide the first five are still true.
// None of them is a bigger number. Each is a promise about how somebody will behave, and every blow still glints before it lands.
// Also the one place that sets up a room, so the page and the bots walk into exactly the same thing.
import { MASTERS, SEATS, HUNTER } from './data.js';
import { HAZ, TRAITS, room as baseRoom } from './run.js';
import { goalFor } from './goals.js';
import { isPiece, groundFor, hazFor } from './widerun.js';
import { put } from './wideground.js';
import { enterPiece } from './wideset.js';
export const TIDES = [
  { id: 'heard', name: 'They have heard about you', desc: 'Masters know what you lean on, and have practised against it.' },
  { id: 'crown', name: 'Crowns', desc: 'One in every room has found a crown. Its blows burn, or come twice, or make rings.' },
  { id: 'shut', name: 'Shut doors', desc: 'Two of the three ways are shut. What is behind a shut door is worth a little more.' },
  { id: 'post', name: 'Pell has brought the post', desc: 'Two hunters. The post was very good.' },
  { id: 'red', name: 'Nothing gold', desc: 'One room on every floor where nothing glints gold. You will have to move.' },
  { id: 'flood', name: 'The water is up', desc: 'One floor is flooded. You slide further, and heavy blows make waves.' },
  { id: 'landing', name: 'No landings', desc: 'Beating a master no longer mends you. You climb on with the wounds you have.' },
  { id: 'feint', name: 'Matinée', desc: 'The small ones have been to the theatre. They have learned to pretend.' },
  { id: 'rise', name: 'Nothing stays down', desc: 'Whatever you do not eat gets up again, once.' },
  {
    id: 'both',
    name: 'Both of them',
    desc: 'The other master of each floor comes in at the second lesson. Nobody up there waits their turn now.',
  },
  {
    id: 'last',
    name: 'It waited up',
    desc: 'The one at the top has been watching. It fights like everyone you met on the way, and it has put the crown on.',
  },
];
// said as you arrive, the first time each tide is climbed
export const TIDESAY = {
  heard: 'Word has gone up the stair ahead of you.',
  crown: 'Somebody left a box of crowns on the first landing.',
  shut: 'Somebody has been round closing doors.',
  post: 'You can hear hopping. Two sets.',
  red: 'Somewhere up there, all the gold has been put away.',
  flood: 'The stair is wet a long way up.',
  landing: 'Somebody has taken the benches off the landings.',
  feint: 'The reedlings have been practising in front of a mirror.',
  rise: 'Nothing up there is lying quite still.',
  both: 'They have stopped taking turns.',
  last: 'There is a light on at the top.',
};
export const MAXTIDE = TIDES.length;
export const has = (run, id) => (run.tide || 0) > TIDES.findIndex((t) => t.id === id);
// a new hunt at tide n. life: led.deeds, for what they have heard before you have done anything
export function newTide(rnd, run, n, life = {}) {
  run.tide = Math.max(0, Math.min(MAXTIDE, n | 0));
  run.red = [0, 1, 2, 3].map(() => 1 + ((rnd() * 2) | 0));
  run.wet = (rnd() * 4) | 0;
  run.lean = lean(life);
  return run;
}
// what somebody watching you would say you do
export function lean(D) {
  const g = (k) => D[k] || 0,
    s = { parry: g('parry') * 38, dash: g('slip') * 34, cut: (g('cut') + g('heavy')) * 5, art: g('tech') * 60 };
  return Object.keys(s).reduce((a, b) => (s[b] > s[a] ? b : a));
}
export const habit = (run) => {
  const d = run.deeds || {};
  return (d.parry || 0) + (d.slip || 0) + (d.cut || 0) > 30 ? lean(d) : run.lean || 'cut';
};
export const HEARDYOU = {
  parry: 'They say you knock everything away.',
  dash: 'They say you are never where the blow is.',
  cut: 'They say you stand very close.',
  art: 'They say you do tricks. I have waxed everything.',
};
// the rules for the room or master about to start. Plain flags, read by the sim
export function rulesFor(run, master) {
  const f = run.floor,
    T = {};
  if (!run.tide || f > 4) return T;
  T.eased = true;
  T.feint = has(run, 'feint');
  T.turns = has(run, 'both');
  T.rise = has(run, 'rise') && !master;
  T.flood = has(run, 'flood') && run.wet === f;
  T.red = has(run, 'red') && !master && (run.red || [])[f] === run.room && run.door !== 'elite' && !SPEC(run.door);
  if (master && f < 4) {
    if (has(run, 'heard')) T.learned = habit(run);
    if (has(run, 'both')) T.other = (SEATS[f] || []).find((k) => k !== (run.seats || [])[f]);
  }
  if (master && f === 4 && has(run, 'last')) T.crowd = (run.seats || []).slice(0, 4);
  return T;
}
const SPEC = (d) => ['hold', 'ward', 'stake', 'dark', 'chase', 'feast'].includes(d);
const CROWNLESS = ['nurse', 'huff', 'jelly', 'bell', 'post'];
const NOSHOT = { jelly: 'skit', bell: 'spear', nurse: 'skit', angler: 'spear' };
// walks into the room you are standing at the door of
export function enter(sim, run, rnd) {
  const T = rulesFor(run, false);
  if (run.wide) sim.wriv = run.wide.mem;
  if (isPiece(run.door)) {
    if (run.p && run.p.perk && run.p.perk.sandals) sim.p.perk = run.p.perk;
    return enterPiece(sim, run, rnd, T);
  }
  let W = baseRoom(rnd, run);
  if (T.red) W = W.map((w) => w.map((k) => NOSHOT[k] || k));
  // a crown without the size that usually goes with one: only the manners
  if (has(run, 'crown') && run.door !== 'elite') {
    const L = W[W.length - 1],
      i = L.findIndex((k) => k[0] !== '@' && !CROWNLESS.includes(k));
    if (i >= 0) L[i] += '^' + Object.keys(TRAITS)[(rnd() * 3) | 0];
  }
  const g = goalFor(run, rnd, W);
  if (g) W = g.waves;
  else if (has(run, 'post')) W = W.map((w) => (w[0] === '@pell' ? ['@pell', 'post'] : w));
  if (run.p && run.p.perk && run.p.perk.sandals) sim.p.perk = run.p.perk;
  sim.hunter = run.hunt;
  sim.T = T;
  const gr = g ? null : groundFor(run, rnd);
  put(sim, gr);
  sim.startWaves(W, run.floor, g ? null : hazFor(gr, HAZ[run.floor]), g && g.goal);
  return { T, goal: g && g.goal };
}
export function enterMaster(sim, run, B) {
  sim.T = rulesFor(run, true);
  const f = run.floor;
  // promises made on the way up are kept at the next master's door, and kept again if you have to come back to it
  if (!run.owed || run.owed.f !== f) run.owed = { f, help: (run.help || []).slice(0, 3), loaf: run.loaf || 0, tip: run.tip || 0 };
  run.help = [];
  run.loaf = run.tip = 0;
  sim.helpers = run.owed.help;
  // she heard that there was a stair. She has been looking for the bottom of it since Tuesday
  if (run.cavalry && f === 2) sim.helpers = [...sim.helpers, 'cavalry'];
  const e = sim.startMaster((run.seats || [])[f], f, B);
  if (run.owed.loaf) e.hp = e.max = e.max * (e.k === 'abbot' ? 0.75 : 0.88);
  if (run.owed.tip) e.tell = Math.max(e.tell || 0, 2);
  return e;
}
// a master who has been told about you, or who remembers everyone
export function school(d, T) {
  if (T.learned)
    d = {
      ...d,
      strings: d.strings.concat(
        HUNTER.strings
          .filter((s) => s.c === T.learned)
          .map((s) => ({
            ...s,
            range: Math.max(s.range, d.speed ? 0 : 12),
            w: 3.4,
            steps: s.steps.map((q) => (d.speed ? q : { ...q, lunge: 0 })),
          })),
      ),
    };
  if (T.crowd) {
    const no = ['up', 'lift', 'roll', 'dust', 'light', 'both', 'dig', 'open', 'need', 'pull', 'echo', 'feint'];
    d = {
      ...d,
      strings: d.strings.concat(
        T.crowd
          .map((k) =>
            MASTERS[k].strings.filter((s) => !s.greed && !s.opener && s.steps.every((q) => !no.some((n) => q[n]))).pop(),
          )
          .filter(Boolean)
          .map((s) => ({ ...s, p: 1, w: 1.2, from: 1 })),
      ),
    };
  }
  return d;
}
export const redden = (d) => ({
  ...d,
  strings: d.strings.map((s) => ({ ...s, steps: s.steps.map((q) => (q.feint ? q : { ...q, red: 1 })) })),
});
// does the landing after a master mend you? (true: it does not)
export const landing = (run) => has(run, 'landing');
// a hunt finished at tide n opens the next one
export const reached = (T, n) => Math.max(T.best || 0, Math.min(MAXTIDE, n + 1));
// the led.tide record: best = how high the water may be set, done = highest finished, heard = clues, met = strangers, open/below = the step
export const blankTide = () => ({ best: 0, done: 0, heard: {}, met: {}, freed: {}, open: 0, below: 0, at: 0 });
export function mendTide(t) {
  const o = t && typeof t === 'object' && !Array.isArray(t) ? t : typeof t === 'number' ? { best: t } : {},
    B = blankTide(),
    ob = (k) => (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}),
    n = (k, m) => (Number.isFinite(o[k]) ? Math.max(0, Math.min(m, o[k] | 0)) : 0);
  const met = Object.fromEntries(Object.entries(ob('met')).filter(([, v]) => v && Array.isArray(v.fx) && Number.isFinite(v.n)));
  return {
    ...o,
    ...B,
    best: n('best', MAXTIDE),
    done: n('done', MAXTIDE),
    heard: { ...ob('heard') },
    met,
    freed: { ...ob('freed') },
    open: n('open', 1),
    below: n('below', 1e6),
    at: n('at', 3),
    day: Number.isFinite(o.day) ? o.day : 0,
    sit: n('sit', 1e6),
    set: n('set', MAXTIDE),
    bare: n('bare', 1),
    asked: n('asked', MAXTIDE),
  };
}
