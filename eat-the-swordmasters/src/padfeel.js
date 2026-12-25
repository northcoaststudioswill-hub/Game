// Gives what is in padshapes.js to a pad. main.js tells it what happens (event), where things have got to (frame), and once a step where the
// marks are (warned). A pad can only be given one thing at a time, and the next takes the place of the last. So a shape is sent as a row of short
// ones, thirty times a second at the most, only while there is something to feel, each a little longer than the time until the next.
//   Chrome and Safari: vibrationActuator.playEffect. Firefox: hapticActuators[0].pulse, which is one number. A pad with neither is left alone
import { SHAPES, ARTS, Mixer, cut, long } from './padshapes.js';
import { padsOf, pfPad, device, feel, inp } from './input.js';
import { profile, MAT, onSound } from './audio.js';
import { who, hardness } from './hitdata.js';
import { marks } from './access.js';
import { DUEL } from './hitclash.js';
import { PadHand } from './padhand.js';
// what the thumbs meant (padhand.js)
export const hand = new PadHand();
export const pf = { trig: 1, marks: 0, menu: 1 }; // from the options. How hard is feel.buzz
const GAP = 32, // thousandths of a second between one and the next
  HEART = [1.15, 7], // one beat to the next, and then a rest
  hands = new Map(); // a mixer for each pad, because there can be two people
const now = () => (device === 'pad' ? pfPad() : -1);
function of(i) {
  if (!hands.has(i)) hands.set(i, { m: new Mixer(), since: 1e3, was: 0, bad: 0, sore: 0 });
  return hands.get(i);
}
// what a pad can do. 0 nothing, 1 one motor, 2 both, 3 the triggers as well
export function able(g) {
  const a = g && g.vibrationActuator;
  if (a && a.playEffect) {
    const L = a.effects;
    return (L && L.includes ? L.includes('trigger-rumble') : a.canPlayEffectType && a.canPlayEffectType('trigger-rumble'))
      ? 3
      : 2;
  }
  return g && g.hapticActuators && g.hapticActuators[0] && g.hapticActuators[0].pulse ? 1 : 0;
}
const phone = (b) => {
  if (b && navigator.vibrate) navigator.vibrate([b].flat().map((q, i) => (i % 2 ? q : Math.round(q * feel.buzz))));
};
// S: a name in SHAPES, or a shape. k: how hard. pad: whose, if it is not the one in your hands
export function hum(S, k = 1, stretch = 1, one, pad = now()) {
  if (!feel.buzz || pad < -1) return;
  S = SHAPES[S] || S;
  if (pad === -1) return device === 'touch' ? phone(S.b) : undefined;
  listenIn();
  return of(pad).m.play(S, k, stretch, one);
}
// as it was asked for before there was any of this: how hard for each motor, how long, and what a phone does
export const raw = (s, w, ms, beat) => hum({ p: 2, s: [[0, ms, s, s]], w: [[0, ms, w, w]], b: beat || Math.min(60, ms * 0.4) });
function send(i, h, L, ms) {
  const g = padsOf().find((q) => q.index === i),
    n = h.sore > 0 ? 0 : Math.min(able(g), h.dual || !pf.trig ? 2 : 3);
  if (!n) return;
  const [s, w, l, r] = L.map((v) => Math.round(Math.min(1, v * feel.buzz) * 100) / 100),
    no = () => {
      // it said that it could. Without the triggers, then; and after a few of those, not for a while
      if (n === 3) h.dual = 1;
      else if (++h.bad > 4) ((h.bad = 0), (h.sore = 1e4));
    };
  try {
    const q =
      n === 1
        ? g.hapticActuators[0].pulse(Math.max(s, w * 0.8), ms)
        : g.vibrationActuator.playEffect(n === 3 ? 'trigger-rumble' : 'dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: s, weakMagnitude: w, ...(n === 3 && { leftTrigger: l, rightTrigger: r }) }); // prettier-ignore
    if (q && q.catch) q.catch(no);
  } catch (e) {
    no();
  } // prettier-ignore
}
// all of it stops, here and now
export function hush(who) {
  for (const [i, h] of hands) {
    if (who >= 0 && who !== i) continue;
    h.m.stop();
    if (h.was) ((h.was = 0), send(i, h, [0, 0, 0, 0], 1));
  }
}
let ears = 0;
function listenIn() {
  if (ears++) return;
  addEventListener('blur', hush);
  document.addEventListener('visibilitychange', hush);
}
// two things that are only ever a sound: thunder, and somebody (a lesson, a door, a student) being satisfied with you
onSound((k, o, x) => {
  if (k === 'lthunder') hum('thunder', 1 - Math.min(0.5, Math.abs(x) / 20));
  if (k === 'ok' && pf.menu && device === 'pad') hum('pick');
});
// ---- a step of the fight
const inn = new WeakSet(),
  told = new WeakSet();
// how long before it lands the tick comes. As soon as an answer pressed then would do: a parry has to be still up when it lands (parryWin), and
// a dash not yet over when it has finished landing, which takes 0.07 of its 0.27. So whoever presses when they feel it is in time, and
// has as long to do it in as there is. test/feel.mjs plays with its eyes shut
export const lead = (sim, red) => (red ? 0.175 : Math.min(0.25, sim.parryWin - 0.03));
export function warned(sim) {
  if (!pf.marks || !feel.buzz) return;
  marks(sim, (red) => lead(sim, red), (key, left, red, inside) => {
    const L = lead(sim, red);
    if (inside && left > L + 0.13 && !inn.has(key)) (inn.add(key), hum(red ? 'inD' : 'inP'));
    if (left <= L && !told.has(key)) {
      told.add(key);
      if (inside) hum(red ? 'goD' : 'goP');
    }
  }); // prettier-ignore
}
// ---- what the rules say has happened. two: the pads of two people at one machine, if that is what this is
let lock = null, // the two that last as long as something does
  draw = null;
export function event(v, sim, pad) {
  if (!feel.buzz) return;
  const p = sim.p,
    e = v.e,
    say = (S, k, stretch, one) => hum(S, k, stretch, one, pad),
    pell = !!sim.pellrun;
  switch (v.k) {
    case 'swing':
      if (v.c.heavy) say('haul', 1, (v.c.pre * 1000) / 160);
      break;
    case 'hit': {
      if (!e || v.how === 'ink' || v.how === 'self') break;
      const big = v.how !== 'cut',
        S = v.how === 'tech' ? (pell ? profile('drowned') : { w: 0.6, l: 0.3, e: 0.4 }) : profile(pell ? 'question' : p.blade);
      say(cut(S, who(e.k, e.d, MAT[e.k]).m, hardness(v, p.c), big), 1, 1, 'cut'); // however many it goes through, it is one cut
      break;
    }
    case 'parry':
      if (pell) say('catch');
      // pressed sooner than it need have been, or in time, or as it landed (neat, in hitplay.js, which is when it sparkles)
      else say(p.t > p.win * 0.55 && p.t <= p.win ? 'early' : 'parry', p.t < 0.075 ? 1 : 0.85);
      break;
    case 'hurt': {
      const k = v.d / p.max;
      say('hurt', Math.min(1, 0.55 + 1.8 * k), Math.min(1.7, 0.75 + 3 * k));
      break;
    }
    case 'draw':
      draw = say('draw');
      break;
    case 'hitlock':
      lock = say('lock', 1, DUEL.at / 0.44);
      break;
    case 'hitdone':
      if (v.won) say('clash');
      break;
    case 'tech':
      say(ARTS[v.id] || 'wave', v.free ? 0.6 : 1);
      break;
    case 'bite':
      say(pell ? 'undo' : 'bite');
      break;
    case 'plclick':
      if (v.clean) say('click');
      break;
    case 'kid':
      if (KID[v.w]) say(KID[v.w], v.w === 'both' ? 1 : 0.7);
      break;
    default:
      if (DO[v.k]) say(...[DO[v.k]].flat());
  }
}
const DO = { block: 'block', ward: 'ward', kill: 'fell', dash: 'dash', slip: 'slip', break: 'break', charge: 'charge', drawn: 'charge', empty: 'empty', slam: 'slam', phase: 'phase', kneel: 'last', dead: 'dead', guest: ['arrive', 0.7], hearts: 'burst', wavelet: 'burst', wbox: 'burst', plfirst: 'first' }; // prettier-ignore
// and the student: what the two of you do together is as good as anything
const KID = { both: 'clash', parry: 'early', saved: 'early', now: 'charge', throw: 'charge', thrown: 'thrust', down: 'fell', out: 'fell' }; // prettier-ignore
// ---- a frame. q: { sim, mode, paused, panel, two: people, low: there is not much of you left }
let was = {},
  pad0 = -1,
  beat = 0,
  beats = 0;
export function frame(dt, q) {
  const ms = dt * 1000,
    i = now();
  if ((q.paused && !was.paused) || (q.mode !== was.mode && ['title', 'shore', 'wipe'].includes(q.mode))) hush();
  if (i !== pad0) {
    // somebody has picked up another one, or gone to the keys. If there are two people, both are still in use
    if (!q.two && pad0 >= 0) hush(pad0);
    for (const h of hands.values()) h.bad = h.sore = h.dual = 0;
    pad0 = i;
  }
  if (i >= 0) {
    // menus, and anything else that is chosen from: whatever has the light on it has changed, or something was
    const a = document.activeElement,
      k = a && a.value;
    if (pf.menu && (was.panel || q.panel)) {
      if (inp.ok || inp.back) hum('pick');
      else if ((inp.nav || inp.tab) && (a !== was.a || k !== was.v)) hum('tick');
    }
    Object.assign(was, { a, v: k });
    // the heart: a few beats, and a long rest, and two more. Never on top of anything
    if (!q.low || q.paused || q.panel || q.two) beat = beats = 0;
    else if ((beat -= dt) <= 0 && !of(i).m.on) {
      hum('heart');
      beat = HEART[+(++beats > 3 && beats % 2 === 0)];
    }
  }
  // the squeeze goes by the fight and not by the clock, and lets go when it does
  const D = q.sim.hitduel;
  if (lock) D && D.t < DUEL.at ? (lock.t = D.t * 1000) : (hands.forEach((h) => h.m.stop(SHAPES.lock)), (lock = null));
  if (draw && q.sim.p.st !== 'wind') (hands.forEach((h) => h.m.stop(SHAPES.draw)), (draw = null));
  Object.assign(was, { paused: q.paused, mode: q.mode, panel: q.panel });
  for (const [n, h] of hands) {
    h.since += ms;
    h.sore -= ms;
    const urgent = h.m.v.some((o) => !o.t && o.S.p > 2);
    if (h.since < (urgent ? 14 : GAP)) continue;
    if (!h.m.on) {
      h.m.rest(h.since);
      h.since = GAP;
      h.was = 0;
      continue;
    }
    const w = Math.min(60, Math.max(GAP, ms * Math.ceil(GAP / ms))), // until the next one
      L = h.m.step(w),
      on = Math.max(...L) > 0.015;
    h.since = 0;
    if (on || h.was) send(n, h, L, Math.round(h.m.on ? w * 2.5 : w));
    h.was = on;
  }
}
export { long, SHAPES };
