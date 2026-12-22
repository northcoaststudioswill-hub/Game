// Two people at one machine. pair.js has the rules; this has the hands, the scores and the shouting.
import { Pair } from './pair.js';
import { BLADES } from './data.js';
import { el } from './ringui.js';
import { Squid } from './rigs.js';
void Squid;
const FIRST = 3;
// who has which keys. Everybody gets four fingers of their own
const HANDS = {
  left: { name: 'W A S D, and F G H', up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', atk: 'KeyF', guard: 'KeyG', dash: 'KeyH', say: ['F cuts', 'G parries', 'H dashes'] },
  right: { name: 'The arrows, and K L ;', up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', atk: 'KeyK', guard: 'KeyL', dash: 'Semicolon', say: ['K cuts', 'L parries', '; dashes'] },
}; // prettier-ignore
const pads = () => {
  try {
    return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((g) => g && g.connected && g.buttons.length > 9);
  } catch (e) {
    return [];
  }
};
export class Duo {
  constructor(R) {
    this.R = R;
    this.keys = new Set();
    this.hit = [{}, {}];
    this.with = [null, null]; // 'left', 'right', or the number of a pad
    this.blade = [null, null];
    this.prev = {};
    addEventListener('keydown', (e) => {
      if (!this.live || e.repeat) return;
      this.keys.add(e.code);
      this.with.forEach((w, i) => {
        const H = HANDS[w];
        if (H) for (const a of ['atk', 'guard', 'dash']) if (H[a] === e.code) this.hit[i][a] = 1;
      });
      if (Object.values(HANDS).some((H) => Object.values(H).includes(e.code))) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
  }
  get c() {
    return this.R.c;
  }
  // ---- before
  options() {
    const P = pads(),
      touch = this.c.device() === 'touch' && !P.length;
    return { P, touch, L: [...(touch ? [] : [['left', HANDS.left.name], ['right', HANDS.right.name]]), ...P.map((g, i) => [g.index, P.length > 1 ? `Pad ${i + 1}` : 'The pad'])] }; // prettier-ignore
  }
  setup(B, foot, ui) {
    const { P, touch, L } = this.options(),
      F = this.R.found().blades,
      ids = L.map((q) => q[0]);
    if (touch || L.length < 2) {
      B.replaceChildren(el('p', 'note', 'This one needs two pairs of hands: a keyboard to share, a keyboard and a pad, or two pads. Plug something in and press a button on it, and it will turn up here.')); // prettier-ignore
      foot.replaceChildren(el('p', '', ''), ui.btn('btn', 'Look again', () => ui.ring()));
      return;
    }
    if (!ids.includes(this.with[0])) this.with[0] = P.length > 1 ? P[0].index : 'left';
    if (!ids.includes(this.with[1]) || this.with[1] === this.with[0]) this.with[1] = P.length > 1 ? P[1].index : P.length ? P[0].index : 'right';
    const duo = el('div', 'duo2');
    [0, 1].forEach((i) => {
      if (!F.includes(this.blade[i])) this.blade[i] = i ? F[F.length - 1] : F[0];
      const d = el('div');
      d.append(
        ui.sec(i ? 'The green one, on the right' : 'The purple one, on the left', ui.chips(L.map(([k, n]) => [k, n]), (k) => this.with[i] === k, (k) => {
          if (this.with[1 - i] === k) this.with[1 - i] = this.with[i];
          this.with[i] = k;
        })),
        ui.sec('With', ui.chips(F.map((k) => [k, BLADES[k].name.replace(/^The /, '')]), (k) => this.blade[i] === k, (k) => (this.blade[i] = k))),
        el('p', 'note', HANDS[this.with[i]] ? HANDS[this.with[i]].say.join(', ') + '.' : 'X cuts, RB parries, A dashes.'),
      );
      duo.append(d);
    });
    B.replaceChildren(duo, el('p', 'note', 'Swords only. Every cut takes a breath before it lands, so watch the arm. Parry, and they are the one off balance. Fill the gold bar and they fall over: cut up close to take a bite.'));
    foot.replaceChildren(el('p', '', `First to ${FIRST}.`), ui.btn('btn', 'Step in', () => this.c.wipe(() => this.start()), { snd: 'ok' }));
  } // prettier-ignore
  // ---- during
  start() {
    const c = this.c,
      R = this.R;
    R.close();
    c.leaveShore();
    this.P = new Pair({ seed: (Math.random() * 1e6) | 0, blades: this.blade });
    R.on = { k: 'two', name: 'Two people', s: { k: 'r', foes: [], diff: 'swim' }, hunt: { on() {}, tick() {} } };
    const [a, b] = this.P.S;
    b.ev = [];
    c.stand(a, { ring: 'two', rush: 1, picks: 0, deeds: {}, time: 0, deaths: 0, fell: 0, floor: 0, room: 0, diff: 'swim', eaten: [], spared: [], met: [], seats: [], hunt: {}, came: {}, terms: {} }); // prettier-ignore
    c.world.set('tide', 0, null);
    c.A.music('pell', 2);
    this.live = true;
    this.hold = 1;
    this.hud();
    c.go('fight');
    this.shout('Round 1');
  }
  shout(a, b) {
    this.c.later(() => this.live && this.c.banner(a, b || ''), 120);
  }
  hud() {
    if (this.box) this.box.remove();
    const b = (this.box = el('div'));
    b.id = 'duo';
    this.bars = [0, 1].map((i) => {
      const d = el('div', 'dh' + i),
        h = el('i'),
        s = el('u'),
        w = el('span');
      d.append(h, s, w);
      b.append(d);
      return { h, s, w };
    });
    document.body.append(b);
    document.body.dataset.two = 1;
  }
  read(i) {
    const w = this.with[i],
      H = HANDS[w],
      k = this.keys,
      o = { mx: 0, mz: 0, aim: null, guard: false, atkH: false },
      h = this.hit[i];
    if (H) {
      o.mx = (k.has(H.right) ? 1 : 0) - (k.has(H.left) ? 1 : 0);
      o.mz = (k.has(H.down) ? 1 : 0) - (k.has(H.up) ? 1 : 0);
      o.guard = k.has(H.guard);
    } else {
      const g = pads().find((q) => q.index === w);
      if (g) {
        const b = g.buttons.map((q) => q.pressed || q.value > 0.4),
          p = this.prev[w] || [],
          e = (...L) => L.some((j) => b[j] && !p[j]),
          l = Math.hypot(g.axes[0] || 0, g.axes[1] || 0),
          m = l < 0.2 ? 0 : Math.min(1, (l - 0.2) / 0.7) / l;
        o.mx = (g.axes[0] || 0) * m + (b[15] ? 1 : 0) - (b[14] ? 1 : 0);
        o.mz = (g.axes[1] || 0) * m + (b[13] ? 1 : 0) - (b[12] ? 1 : 0);
        if (e(2, 7)) h.atk = 1;
        if (e(5, 1, 4)) h.guard = 1;
        if (e(0)) h.dash = 1;
        o.guard = b[5] || b[1] || b[4];
        this.prev[w] = b;
      }
    }
    o.atk = !!h.atk;
    o.guardP = !!h.guard;
    o.dash = !!h.dash;
    this.hit[i] = {};
    return o;
  }
  // main.js steps the left one. The right one goes just before or just after, turn about
  next() {
    const I = [this.read(0), this.read(1)],
      still = this.hold > 0 || this.P.over;
    if (this.hold > 0) this.hold -= 1 / 60;
    if (still) I.forEach((i) => Object.assign(i, { mx: 0, mz: 0, atk: false, dash: false, guardP: false, guard: false }));
    this.P.before(I);
    return I[0];
  }
  tick() {
    const P = this.P,
      s = P.S[1];
    P.after();
    const E = s.ev,
      rig = this.c.rig(P.S[0].e);
    s.ev = [];
    // the same sparks and noises, as if the green one were you. What one side has already made a noise about, the other need not
    if (rig) this.c.as(s, rig.q, () => E.filter((v) => !['spawn', 'clear'].includes(v.k)).forEach((v) => this.c.event(v)));
    this.bars.forEach((b, i) => {
      const q = P.S[i];
      b.h.style.setProperty('--v', Math.max(0, q.p.hp / q.p.max));
      b.s.style.setProperty('--v', Math.min(1, q.post / 100));
      if (b.n !== P.wins[i]) {
        b.n = P.wins[i];
        b.w.replaceChildren(...Array.from({ length: FIRST }, (_, j) => el('em', j < b.n ? 'on' : '')));
      }
    });
    if (P.over && !this.done) this.fell();
  }
  fell() {
    const P = this.P,
      c = this.c,
      won = Math.max(...P.wins) >= FIRST;
    this.done = 1;
    c.slow(0.3, 0.8);
    c.A.sting(won ? 'win' : 'break');
    const live = this.R.on;
    c.later(() => {
      if (this.R.on !== live) return;
      if (won) return this.end();
      this.done = 0;
      this.hold = 0.9;
      c.wipeRigs();
      P.round();
      P.S[0].ev = [];
      P.S[1].ev = [];
      this.shout(`Round ${P.n}`, P.wins[0] === P.wins[1] ? (P.wins[0] ? 'Level' : '') : '');
    }, 1500);
  }
  end() {
    const w = this.P.wins[0] > this.P.wins[1] ? 0 : 1,
      c = this.c;
    this.live = false;
    c.go('end');
    this.R.on.sat = { t: 0 };
    this.R.ui.two({
      head: w ? 'The green one' : 'The purple one',
      line: ['You are, it turns out, quite good at being hit by yourself.', 'Somebody should say well done. It might as well be you.', 'Shake hands. All of them.'][this.P.wins[1 - w] % 3], // prettier-ignore
      score: `${this.P.wins[w]} to ${this.P.wins[1 - w]}.`,
      again: () => c.wipe(() => this.start()),
    });
  }
  shut() {
    this.live = false;
    this.done = 0;
    this.keys.clear();
    if (this.box) this.box.remove();
    this.box = null;
    delete document.body.dataset.two;
  }
}
