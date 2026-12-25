// Setting out. How deep the water is, what is in your hand, who is with you: everything you chose last time is chosen already, so one press is enough.
// The same page does for the other ways out: arg.k is 'new' (the stair), 'rush' (five courses), 'road' (the coast) or 'short' (the short way up).
import { BLADES, DIFFS, TECHS, LESSONS, FLOORS } from './data.js';
import { WAYS } from './wants.js';
import { el } from './menu.js';
import { Water } from './frontset.js';
import { MAXTIDE, TIDES } from './tides.js';
import { homes } from './shoretalk.js';
import { mastery } from './forge.js';
import * as Grow from './growth.js';
import * as K from './kid.js';
import * as R from './road.js';
import { name as roadName } from './road.js';
const SKY = { tide: 'sea', swim: 'weir', abyss: 'night' },
  WORD = { new: 'Go up', rush: 'Ring for it', road: 'Push off', short: 'Go up' },
  NAME = { new: 'New hunt', rush: 'Five courses', road: 'Along the coast', short: 'The short way up' },
  SUB = {
    new: '',
    rush: 'One master after another, against the clock',
    road: 'A different sea every time',
    short: 'You start behind the chair',
  },
  FEEL = { tide: 'Slower, softer', swim: 'As it was made', abyss: 'Faster, harder, crueller' };
// a hero, a level of water, and whoever lives at that depth
const WET = {
  tide: 'M4 56H92 M20 56q3-6 7-6t7 6 M66 56q-2-5 3-7h8q5 2 3 7 M66 49l-4-4 M82 49l4-4 M70 49v-3 M78 49v-3',
  swim: 'M4 42q7-6 14 0t14 0 14 0 14 0 14 0 14 0 M64 38Q68 24 80 20q-4 9 0 18 M4 54q7-5 14 0t14 0 14 0 14 0 14 0 14 0',
  abyss:
    'M4 18q7-6 14 0t14 0 14 0 14 0 14 0 14 0 M58 60q2-22 18-22t18 22 M66 50l3 6 3-6 3 6 3-6 3 6 M70 45h1 M82 45h1 M76 38q0-10-9-9',
};
const YOU = { tide: 42, swim: 40, abyss: 40 };
function water(k) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 96 64');
  s.innerHTML = `<path class="me" d="M40 ${YOU[k] - 20}q9 5 8 17 1 5 5 3-1 6-7 4-1 5-6 5t-6-5q-6 2-7-4 4 2 5-3-1-12 8-17z"/><path d="${WET[k]}"/>`;
  s.setAttribute('aria-hidden', 'true');
  return s;
}
// how it feels in the hand, out of one. Worked out from its blows, so it is always true
export function feel(k) {
  const L = BLADES[k].combo,
    T = L.reduce((a, c) => a + c.pre + c.act + c.rec, 0),
    u = (v, a, b) => Math.max(0.08, Math.min(1, (v - a) / (b - a)));
  return [
    ['Reach', u(Math.max(...L.map((c) => c.r)), 1.6, 4.6)],
    ['Weight', u(Math.max(...L.map((c) => c.dmg * (c.post || 1))), 6, 32)],
    ['Speed', u(L.length / T, 1.2, 4.2)],
  ];
}
export function huntScreen(F) {
  const { c, menu } = F;
  let set = null,
    H = {}, // what is chosen, for this visit
    seen = null; // what is only being looked at
  const Q = () => (set = set || new Water()),
    tides = () => c.depths.after() && c.unfold.has('tides'),
    kidOk = () => K.willing(c.kid.k) === 'yes',
    walker = () => Grow.walker(c.shore.S, c.led()),
    ways = () => c.grow.ways().filter((k) => k !== 'walked' || walker()),
    front = () => c.led().front || {},
    run = () => c.mendRun(c.store.get().run && structuredClone(c.store.get().run)),
    blade = () => (seen && seen.b) || c.led().blade,
    deep = () => (seen && seen.d) || c.opt.diff;
  const begin = (arg) => {
    const L = c.led(),
      arts = R.arts(L),
      les = R.lessons(homes(c.shore.S, L)).filter((k) => k !== 'first'),
      f = front();
    H = { k: (arg && arg.k) || 'new', arts, les, art: arts.includes(f.art) ? f.art : arts[0] || null, les1: les.includes(f.les) ? f.les : les[0] || null, kid: f.kid && kidOk() ? 1 : 0 }; // prettier-ignore
    seen = null;
  };
  const line = () => {
    const w = c.grow.ways().length > 1 && H.k === 'new' && c.grow.g.way !== 'plain' ? `. ${WAYS[c.grow.g.way].name}` : '';
    return `${DIFFS[c.opt.diff].name}, with ${bare() ? 'nothing in your hands' : BLADES[c.led().blade].name.replace(/^The /, 'the ')}${H.kid && H.k === 'new' ? ` and ${K.nameOf(c.kid.k)}` : ''}${w}`;
  };
  const bare = () => H.k === 'new' && tides() && !!c.depths.T.below && !!c.depths.T.bare;
  // ---- off you go
  const go = () => {
    const r = run();
    if (!r) return up();
    menu.ask(
      'You are half way up',
      r.road ? `Along the coast, ${roadName(r)}. This leaves it for good.` : `${r.upper ? c.upper.name(r) : FLOORS[r.floor].name}. This leaves that hunt for good.`, // prettier-ignore
      'Leave it, and start again',
      'Keep it',
      up,
    );
  };
  const up = () => {
    c.setLed({ front: { ...front(), kid: H.k === 'new' && kidOk() ? H.kid : front().kid, art: H.art, les: H.les1 } });
    if (H.k === 'new') {
      if (tides()) c.depths.set({ asked: c.depths.T.best }); // it has just been in front of you
      c.kid.going = H.kid && kidOk() ? 1 : 0;
      if (c.kid.going) K.answered(c.kid.k, true);
    }
    if (H.k === 'road') c.coast.pick0 = { art: H.art, lesson: H.les1 };
    const k = H.k; // the page forgets what was chosen on it as soon as it is gone
    F.leave(() => c.shore.up(k, 2));
  };
  // ---- the parts of it
  const again = () => menu.draw();
  const waters = () => {
    const g = el('div', 'frw');
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', 'How deep');
    for (const k of ['tide', 'swim', 'abyss']) {
      const b = el('button', 'mtile ' + k);
      b.append(water(k), el('b', '', DIFFS[k].name), el('span', '', FEEL[k]));
      b.dataset.diff = k;
      g.append(menu.bind(b, 'd_' + k, () => (F.deep(k), (seen = null), again()), { on: c.opt.diff === k }));
    }
    return g;
  };
  const swords = () => {
    const L = c.led(),
      g = el('div', 'frs');
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', 'Which sword');
    for (const k of Object.keys(BLADES).filter((q) => c.wide.shows(q))) {
      const got = L.blades.includes(k),
        b = el('button', 'mtile');
      b.append(c.glyph('b_' + k));
      b.setAttribute('aria-label', got ? BLADES[k].name : 'Not found yet');
      g.append(
        menu.bind(
          b,
          (got ? 'b_' : 'n_') + k,
          () => {
            c.setLed({ blade: k });
            if (H.k === 'new' && c.depths.T.bare) c.depths.set({ bare: 0 });
            seen = null;
            again();
          },
          { no: !got, on: got && L.blade === k && !bare() },
        ),
      );
    }
    if (H.k === 'new' && tides() && c.depths.T.below) {
      const b = el('button', 'mtile', 'None');
      g.append(menu.bind(b, 'none', () => (c.depths.set({ bare: 1 }), (seen = null), again()), { on: bare() }));
    }
    return g;
  };
  const about = () => {
    const d = el('div', 'frd');
    d.id = 'frd';
    tell(d);
    return d;
  };
  const tell = (d = document.getElementById('frd')) => {
    if (!d) return;
    const k = blade(),
      L = c.led(),
      no = seen && seen.n;
    if (no) return void d.replaceChildren(el('b', '', 'Not found yet'), el('p', '', BLADES[no].how || `Beat the master of ${FLOORS[['reed', 'abbot', 'thread', 'lamp'].indexOf(BLADES[no].from)]?.name || 'a floor'}.`)); // prettier-ignore
    if (!seen && bare()) return void d.replaceChildren(el('b', '', 'Nothing in your hands'), el('p', '', 'An open arm hardly hurts anybody, but every parry and every slip counts for nearly three.')); // prettier-ignore
    const B = el('div', 'frb');
    for (const [n, v] of feel(k)) {
      const r = menu.bar(v);
      r.setAttribute('role', 'img');
      r.setAttribute('aria-label', `${n}, ${Math.round(v * 10)} out of 10`);
      B.append(el('span', '', n), r);
    }
    const q = mastery(L.mast, k),
      t = el('div');
    t.append(el('b', '', BLADES[k].name), el('p', '', BLADES[k].desc));
    if (q && q.second && !seen)
      t.append(
        menu.btn('form', q.form ? `${q.second.name}. Go back to the first form` : `Try the second form, ${q.second.name}`, () => {
          const m = structuredClone(c.led().mast);
          m[k].form = q.form ? 0 : 1;
          c.setLed({ mast: m });
          again();
        }),
      );
    d.replaceChildren(t, B);
  };
  // a line of small choices with a sentence under it. L: [[key, name]]
  const chips = (id, L, on, f, desc) => {
    const g = el('div', 'frc'),
      p = el('p', 'mnote', desc(on));
    for (const [k, n] of L) {
      const b = el('button', 'frk', n);
      if (id === 't') b.setAttribute('aria-label', k ? TIDES[k - 1].name : 'Slack water');
      g.append(menu.bind(b, `${id}_${k}`, () => (f(k), again()), { on: k === on }));
    }
    return [g, p];
  };
  return {
    name: (arg) => NAME[(arg && arg.k) || 'new'],
    sub: (tab, arg) => SUB[(arg && arg.k) || 'new'],
    field: () => SKY[deep()],
    leaf: () => 'half',
    out() {
      if (set) set.out();
      H = {};
      seen = null;
      if (c.shore.on && !menu.going) F.stir = 1; // back on the shore, where some of it is lying about
    },
    view(k) {
      const s = (k || '').split('_'),
        was = JSON.stringify(seen);
      seen = s[0] === 'd' ? { d: s[1] } : s[0] === 'b' ? { b: s[1] } : s[0] === 'n' ? { n: s[1] } : null;
      if (was !== JSON.stringify(seen)) tell();
      menu.stand.field(SKY[deep()]);
      const w = Q();
      w.go(deep());
      const mates = [];
      if (H.k === 'new') {
        if (s[0] === 'k' ? +s[1] : H.kid) mates.push(['kid', 1.75, 0.5]);
        if ((s[0] === 'w' ? s[1] : c.grow.g.way) === 'walked' && walker()) mates.push([walker(), -2.3, -3]);
      }
      w.with(mates, menu.stand.scene);
      const nude = !seen && bare();
      return {
        who: 'you',
        blade: seen && seen.n ? null : blade(),
        key: nude ? 'bare' : '',
        h: 2.8,
        wide: mates.length ? 4.6 : 3.4,
        yaw: 0.45,
        set: w,
        tick: (o, t, dt, rig) => {
          rig.sword.visible = !nude;
          w.kata.step(o, dt, rig, c.still() || nude);
          w.kata.tick(o, dt);
        },
      };
    },
    body(box, tab, arg) {
      if (!H.k || H.k !== ((arg && arg.k) || 'new')) begin(arg);
      const up1 = menu.word('go', WORD[H.k], go, { small: line(), first: 1, id: 'fr-go' }),
        top = el('div', 'frgo');
      top.append(up1);
      box.append(
        top,
        menu.h('How deep'),
        waters(),
        menu.h(H.k === 'new' ? 'What is in your hand' : 'Which sword'),
        swords(),
        about(),
      );
      if (H.k === 'new') {
        if (tides()) {
          const n = Math.min(c.depths.top(), c.depths.T.set || 0),
            best = Math.min(MAXTIDE, c.depths.top());
          box.append(
            menu.h('How high the tide is'),
            ...chips('t', Array.from({ length: best + 1 }, (_, i) => [i, String(i)]), n, (i) => c.depths.set({ set: i }), (i) => i ? `${TIDES[i - 1].name}. ${TIDES[i - 1].desc}${i > 1 ? ` And everything below ${i}.` : ''}` : 'Slack water. The stair as you first met it.'), // prettier-ignore
          );
        }
        const W = ways();
        if (W.length > 1) {
          if (!W.includes(c.grow.g.way)) c.grow.setWay('plain');
          box.append(menu.h('How you set out'), ...chips('w', W.map((k) => [k, WAYS[k].name]), c.grow.g.way, (k) => c.grow.setWay(k), (k) => c.grow.wayDesc(k))); // prettier-ignore
        }
        if (kidOk()) {
          const n = K.nameOf(c.kid.k);
          box.append(menu.h('Who is with you'), ...chips('k', [[0, 'Nobody'], [1, n]], H.kid, (v) => (H.kid = v), (v) => v ? `${n} has its stick. It will do what it can.` : `${n} will mind the shore.`)); // prettier-ignore
        }
        if (c.mode() !== 'shore') box.append(menu.line(menu.btn('shore', 'Walk down to the shore first', () => F.home())));
      }
      if (H.k === 'road') {
        const pick = (id, t, L, T0, on, f) => L.length && box.append(menu.h(t), ...chips(id, L.map((k) => [k, T0[k].name]), on, f, (k) => T0[k].desc)); // prettier-ignore
        pick('a', 'One art, from somebody you ate', H.arts, TECHS, H.art, (k) => (H.art = k));
        pick('l', 'One lesson, from somebody at home', H.les, LESSONS, H.les1, (k) => (H.les1 = k));
      }
    },
  };
}
