// A pad, on the page: which one it is, the drawing that moves with it, the ready-made ways to hold it, being told where everything is (`padteach`), and what
// happens when it goes away in the middle of a fight (`padgone`). What a pad says is padread.js, what is asked of it input.js, the page all this is on menuopts.js.
import * as I from './input.js';
import * as O from './options.js';
import { WAYS, wayOf } from './padways.js';
import { Teach, ASK, sure } from './padread.js';
import { picture, live } from './menupads.js';
import { el, $ } from './menu.js';
const WHY =
  'This window is not allowed to look for a pad. Open the game in a window of its own, or use the downloaded copy, and it will find it.';
export const noPad = () => (I.padWhy() ? WHY : 'There is no pad. Plug one in, or press a button on it to wake it up.');
// what is known about the one in your hands, in a line or two
export function padIs() {
  const L = I.padsOf(),
    r = I.padNow();
  if (!L.length || !r) return noPad();
  const a = r.g.vibrationActuator,
    n = L.length - 1;
  return [
    `${I.padName(r.id)}.`,
    a ? 'It can shake.' : 'It cannot shake.',
    n ? `${n > 1 ? `There are ${n} more` : 'There is another'}: touch ${n > 1 ? 'one' : 'it'} and it is that one instead.` : '',
    sure(r.g, O.maps()) ? '' : 'It does not say where its buttons are. If the picture is wrong, show it.',
  ]
    .filter(Boolean)
    .join(' ');
}
// on the Controls page. q: Options. Returns what goes above the list of buttons and what goes below it
export function padPage(q) {
  const { m, o } = q,
    now = wayOf(I.binds.pad, o),
    is = el('p', 'mnote', padIs()),
    row = el('div', 'setrow'),
    g = el('div', 'setseg'),
    why = el('p', '', now ? now.say : 'Your own. Any of these would take its place.'),
    name = el('b', '', 'Ready made');
  is.id = 'cp-is';
  name.id = 'cp-n';
  g.id = 'cp-ways';
  why.id = 'cp-why';
  g.setAttribute('role', 'group');
  g.setAttribute('aria-labelledby', 'cp-n');
  for (const w of WAYS) {
    const b = m.btn('way_' + w.id, w.t, () => {
      // a finger has not been able to look at it first
      if (I.device === 'touch' && q.cpSeen !== w.id) return void (look(q, 'way_' + w.id), q.said(`${w.t}, in the picture. Press it again to have it.`));
      O.lay(w);
      q.msg = `${w.t} it is.`;
      m.draw();
      O.say(q.msg);
    }, { on: now === w }); // prettier-ignore
    b.className = '';
    g.append(b);
  }
  row.append(name, g, why);
  const r = I.padNow(),
    low = m.line(
      m.btn('teach', 'Show it which is which', () => (I.padsOf().length || !I.padWhy() ? m.open('padteach') : q.said(WHY)), { c: 'setalt', id: 'cp-teach' }), // prettier-ignore
      r && o.cpMaps && o.cpMaps[r.id]
        ? m.btn('forget', 'Forget what it was shown', () => {
            const M = { ...o.cpMaps };
            delete M[r.id];
            O.set('cpMaps', Object.keys(M).length ? M : null);
            m.draw();
          }, { c: 'setalt' }) // prettier-ignore
        : null,
    );
  q.cpSeen = null;
  return [is, row, low];
}
// one of the ready-made ones is picked: that is the one that is drawn, until it is not
export function look(q, k) {
  const w = k && k.startsWith('way_') && WAYS.find((x) => 'way_' + x.id === k),
    id = w ? w.id : null,
    art = document.querySelector('.setart');
  if (!art || q.dev !== 'pad' || q.cpSeen === id) return;
  q.cpSeen = id;
  art.replaceChildren(q.drawn(w || null));
  // no room for both of them: as much of the picture as there is, under the one you are on
  if (w && innerHeight < 481) document.querySelector(`[data-k="${k}"]`).scrollIntoView({ block: 'start' });
  const now = w || wayOf(I.binds.pad, q.o);
  $('cp-why').textContent = now ? now.say : 'Your own. Any of these would take its place.';
  if (w && innerHeight > 480) for (const e of [$('cp-why'), document.activeElement]) e.scrollIntoView({ block: 'nearest' });
}
export function tick(q) {
  const s = padIs(),
    e = $('cp-is');
  if (e && e.textContent !== s) e.textContent = s;
  live(document.querySelector('.setpad'), I.padNow(), I.feel);
  // whatever is picked is not to be behind the picture, which stays where it is when there is the height for it
  const a = document.querySelector('.cpart'),
    h = a && innerHeight > 480 ? a.getBoundingClientRect().height / (a.parentNode.currentCSSZoom || 1) : 0;
  if (Math.abs(h - (q.cpH || 0)) > 1) $('mn-b').style.setProperty('--cp', (q.cpH = h) + 6 + 'px');
}

export class PadUI {
  // c: A, opt, held, ring, mode, panel, stoppable, pause
  constructor(menu, c) {
    Object.assign(this, { m: menu, c, told: 0 });
    menu.add('padgone', this.gone());
    menu.add('padteach', this.teach());
  }
  // every frame, before the fight is worked out
  frame(i) {
    const { m, c } = this,
      two = this.two();
    if (i.you) this.you(i);
    if (!I.lost.gone) {
      if (this.told) (($('sh-s').textContent = this.told), (this.told = 0));
      return;
    }
    if (c.mode() === 'fight' && !c.panel() && c.stoppable() && !(c.ring.on && c.ring.on.k === 'watch')) {
      c.pause();
      m.open('padgone');
    } else if (c.mode() === 'shore' && !this.told) {
      // nothing here is in a hurry. It is said where the place says what it has to say
      const e = $('sh-s'),
        s = 'The pad has gone. Wake it up, or use the keys.';
      this.told = e.textContent || ' ';
      e.textContent = s;
      O.say(s);
    }
  }
  two() {
    const R = this.c.ring;
    return R.on && R.on.k === 'two' ? R.duo : null;
  }
  // the button to the left of the middle: on the shore the stair, on the stair you. Again, and it goes away
  you(i) {
    const { m, c } = this,
      at = m.on && m.top.id;
    i.you = false;
    if (at === 'heldyou' && c.held.on) this.on();
    else if (at === 'stairmap') m.back();
    else if (m.on) return;
    else if (c.mode() === 'shore' && !c.panel()) m.open('stairmap');
    else if (c.stoppable()) {
      c.pause();
      if (c.held.on && !this.two()) m.open('heldyou');
    }
  }
  // everything goes on
  on() {
    const { m, c } = this;
    I.found();
    if (c.held.on && c.held.at !== 'menu') return c.held.resume();
    this.off = true; // or going back from it would be going on, for ever
    m.back();
    this.off = false;
    if (c.held.on || (m.on && c.ring.on && c.ring.on.k === 'drill')) m.back(); // and the page it was stopped with
  }
  gone() {
    const { m } = this;
    let t = 0,
      s = '';
    const words = () => {
      const D = this.two(),
        n = D ? D.missing() : I.lost.gone && !I.padNow() ? 0 : -1;
      if (n < 0) return ['There it is.', 'Press anything on it, and you go on from here.'];
      if (D) return [`The ${n ? 'green' : 'purple'} one has nothing in their hands.`, 'Wake the pad up, or plug it in again. The other one of you is to be nice about it.']; // prettier-ignore
      return ['Everything has stopped, and it waits.', 'It may have gone to sleep, or its battery is flat. Press a button on it. Or use another one, or the keys.']; // prettier-ignore
    };
    return {
      name: 'The pad has gone',
      sub: () => I.lost.name,
      world: true,
      leaf: 'half',
      body: (box) => {
        const [a, b] = words(),
          D = this.two(),
          n = D ? D.missing() : -1,
          k = n >= 0 && D.spare();
        s = a;
        box.append(
          el('p', 'lead', a),
          el('p', '', b),
          m.words(
            k ? m.word('keys', 'Use the keys', () => (D.take(n, k), this.on()), { small: D.keysOf(k), first: 1 }) : n < 0 ? m.word('go', 'Go on', () => this.on(), { first: 1, id: 'cp-go', bare: 1 }) : null, // prettier-ignore
          ),
        );
      },
      // anything at all from the pad is as good as pressing Go on
      back: () =>
        !this.off && I.device === 'pad' && !I.lost.gone && !(this.two() && this.two().missing() >= 0) && (this.on(), true),
      every: (dt, i) => {
        const D = this.two(),
          miss = D && D.missing() >= 0;
        if ((t += dt) > 0.3 && !miss && ((I.device === 'pad' && !I.lost.gone && i.any) || (!D && i.key))) this.on();
        else if (words()[0] !== s) m.draw();
      },
      out: () => (t = 0),
    };
  }
  // ------------------------------------------------------------ show it which is which
  teach() {
    const { m, c } = this;
    let T = null,
      at = -1,
      bad = '';
    const start = () => {
        T = new Teach();
        at = -1;
        I.teaching((L, now) => T && T.step(L, now));
      },
      end = () => {
        const M = T.map,
          id = T.g && T.g.id;
        if (!id || M[0] == null || !(M.lx || M[12] != null)) {
          bad = 'That is not enough to play with. From the beginning, then.';
          start();
          return m.draw();
        }
        O.set('cpMaps', { ...c.opt.cpMaps, [id]: M });
        c.A.play('ok');
        m.back();
      };
    return {
      name: 'Which is which',
      sub: () => (T && T.g ? I.padName(T.g.id) : 'Whichever pad you press first'),
      field: 'sea',
      body: (box) => {
        if (!T) start();
        const art = el('div', 'setart'),
          [k, t] = ASK[Math.min(T.i, ASK.length - 1)],
          skip = m.btn('skip', 'It has not got one', () => (T.skip(performance.now()), 0), { first: 1, id: 'cp-skip' });
        art.append(picture('pad', { I, opt: c.opt, press() {}, w: { b: {}, ask: k } }));
        box.append(
          el('p', 'lead', t + '.'),
          art,
          el('p', '', T.i ? `${T.i + 1} of ${ASK.length}. If it has not got one, wait, and the next one comes.` : bad || 'Press it and let go. One after another, and then it knows.'), // prettier-ignore
          m.line(
            T.i ? skip : null,
            T.i ? m.btn('again', 'From the beginning', () => (start(), m.draw()), { c: 'setalt' }) : null,
          ),
        );
        at = T.i;
        O.say(t);
      },
      every: () => {
        const now = performance.now();
        if (!T) return;
        if (T.i && !T.got && !T.done && now - T.since > 9000) T.skip(now);
        if (T.done) return end();
        if (T.i !== at) ((bad = ''), c.A.play('ui'), m.draw());
        else if (!T.i && T.since && now - T.since > 25000) m.back(); // nobody there
      },
      out: () => {
        T = null;
        I.teaching(null);
      },
    };
  }
}
