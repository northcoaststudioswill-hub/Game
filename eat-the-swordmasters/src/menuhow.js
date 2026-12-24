// How to play: a page for each idea, one sentence on it, the buttons that are in your hands, and the thing itself being done over and over by whoever does it
// in the game. To add one: a line in PAGES. has: only once it has been met. yard: how the yard is laid out for it (menuyard.js)
import { bout } from './menubout.js';
import { GOLD, RED, NEAR } from './menuopts.js';
import { RIGS } from './rigs.js';
import { wear } from './growths.js';
import { dress } from './grow.js';
import { Squid } from './rigs.js';
import { MASTERS, TECHS } from './data.js';
import { TAU } from './gfx.js';
import { el } from './menu.js';
const { sin, cos, atan2 } = Math,
  dummy = { foe: 'skit', steps: [], ...NEAR };
const PAGES = [
  {
    id: 'cut', name: 'Cut', field: 'sea',
    say: 'Walk up to somebody, and cut. Do not stop: the last of a row is the heavy one.',
    keys: [['move', 'Walk'], ['atk', 'Cut']],
    yard: { who: 'skit', still: 1 },
    show: (c) => ({ ...dummy, body: { blade: c.led().blade }, hand: (i, b) => b.n % 110 < 74 && b.n % 13 === 0 && ((i.atk = true), b.say('atk', 'Cut')) }),
  },
  {
    id: 'gold', name: 'Gold', field: 'gold',
    say: 'It glints, and then it lands where the ground is gold. Parry as it lands, and not as it glints.',
    keys: [['guard', 'Parry']],
    yard: { who: 'skit', str: 0, speed: 0.75 },
    show: () => ({ foe: 'skit', steps: GOLD, ...NEAR, rate: 0.72, hand: (i, b) => b.left < 0.07 && ((i.guardP = true), b.say('guard', 'Parry')) }),
  },
  {
    id: 'red', name: 'Red', field: 'ink',
    say: 'Nothing stops red. Get out of it.',
    keys: [['dash', 'Dash']],
    yard: { who: 'skit', str: 0, speed: 0.75, red: 1 },
    show: () => ({ foe: 'skit', steps: RED, ...NEAR, rate: 0.72, hand: (i, b) => b.left < 0.16 && b.red && ((i.dash = true), (i.dashTo = b.side = b.side === 2.2 ? -2.2 : 2.2), b.say('dash', 'Dash')) }),
  },
  {
    id: 'eat', name: 'Eat', field: 'rose',
    say: 'Cuts and parries fill the gold bar. When it is full they fall over, and then you can eat them. It does you good.',
    keys: [['atk', 'Cut, and then eat']],
    yard: { who: 'skit', str: -1 },
    show: () => ({
      foe: 'skit', steps: GOLD, cd: [1.4, 1.8], ...NEAR, drill: 0, bars: 1, e: { hp: 90, max: 90, postMax: 46 },
      hand: (i, b) => {
        const e = b.sim.enemies[0];
        if (!e || e.bit || e.st === 'dead') return;
        if (e.st === 'broken') return e.t > 0.55 && ((i.atk = true), b.say('atk', 'Eat', 0.9));
        if (b.left < 0.08) i.guardP = true;
        else if (b.n % 24 === 0 && !e.atk) i.atk = true;
      },
    }),
  },
  {
    id: 'arts', name: 'Arts', field: 'weir', has: (c) => c.taught(),
    say: 'A blue egg is an art, and parrying lays them. You learn another from everybody with a name that you eat.',
    keys: [['tech', 'Art'], ['swap', 'The next one']],
    yard: { who: 'skit', still: 1 },
    show: (c) => {
      const m = c.led().m || {},
        T = ['cut', ...Object.keys(TECHS).filter((k) => k !== 'cut' && m[k] && m[k].ate)].slice(0, 4);
      return {
        ...dummy, them: [0, -2.2], body: { blade: c.led().blade, techs: T, tech: T[0] },
        hand: (i, b) => {
          if (b.n % 120 !== 40) return;
          b.sim.p.tech = T[Math.floor(b.n / 120) % T.length];
          b.sim.p.meter = 1;
          i.tech = true;
          i.aim = Math.PI;
          b.say('tech', TECHS[b.sim.p.tech].name, 1);
        },
      };
    },
  },
  {
    id: 'lasts', name: 'What lasts', field: 'dusk', has: (c) => c.homes() > 0,
    say: 'What you grow is for one hunt. Then the tide has it back.',
    more: [['Goes back', 'What you have grown, your arts, and your eggs'], ['Stays', 'Your swords and what they have taught you, whoever lives on the shore, and anything you were given']],
    show: () => ({ ...dummy, alone: 1, you: [0, 0], dress: 0, v: { wide: 3.4, yaw: 0.35, up: 0.4 }, start: grown }),
  },
  {
    id: 'shore', name: 'The shore', field: 'sun', has: (c) => c.homes() > 0,
    say: 'Everybody you spare comes to live at the bottom of the stair. What is written in the sand is what is worth doing next.',
    keys: [['move', 'Walk'], ['atk', 'Talk to somebody']],
    show: (c) => ({ ...dummy, alone: 1, you: [0.9, 0.7], v: { wide: 6, h: 3.4, up: 1, yaw: 0.35 }, start: folk(c) }),
  },
]; // prettier-ignore
export class How {
  // c: { I, led, yard, able(), taught(), homes() }
  constructor(menu, c) {
    Object.assign(this, { m: menu, c });
    menu.add('how', {
      name: 'How to play',
      field: (t) => (PAGES.find((q) => q.id === t) || PAGES[0]).field,
      leaf: () => (innerWidth / innerHeight < 0.9 ? 'half' : 'slim'),
      tabs: () => this.pages().map(({ id, name }) => ({ id, name })),
      body: (box, tab) => this.page(box, tab),
      foot: (tab) => {
        const L = this.pages(),
          i = L.findIndex((q) => q.id === tab),
          y = L[i] && L[i].yard;
        return [
          ...(y && c.able() ? [['tech', 'Try it', () => c.yard.show(y)]] : []),
          ...(L[i + 1] ? [['swap', `Next: ${L[i + 1].name.toLowerCase()}`, () => menu.to(L[i + 1].id, true)]] : []),
        ];
      },
      view: (k, tab) => bout(menu, 'how' + tab, PAGES.find((q) => q.id === tab).show(c)),
    });
  }
  pages() {
    return PAGES.filter((q) => !q.has || q.has(this.c));
  }
  page(box, tab) {
    const { m, c } = this,
      L = this.pages(),
      n = L.findIndex((q) => q.id === tab),
      P = L[n],
      next = L[n + 1],
      I = c.I,
      B = I.LABEL[I.device],
      able = c.able();
    box.append(el('p', 'sethow', P.say));
    if (P.keys) {
      const k = el('div', 'setkey');
      for (const [a, t] of P.keys) {
        const p = el('p', a);
        if (!B[a]) continue;
        p.append(el('kbd', '', B[a]));
        if (B[a] !== t) p.append(t);
        k.append(p);
      }
      box.append(k);
    }
    if (P.more) box.append(m.rows(...P.more.map(([a, b]) => m.row(null, a, b))));
    box.append(
      m.words(
        P.yard ? m.word('try', 'Try it', () => c.yard.show(P.yard), { id: 'how-try', no: !able, first: able, small: able ? null : 'Not from here. The yard is open when you are home' }) : null, // prettier-ignore
        next ? m.word('next', next.name, () => m.to(next.id, true), { id: 'how-next', small: 'The next page', first: !P.yard || !able }) : m.word('done', 'That is all of it', () => m.back(), { id: 'how-next' }), // prettier-ignore
      ),
    );
  }
}
// ---- somebody who has grown a great deal, and then has not
function grown(b) {
  const plain = b.you;
  plain.setBlade('drowned');
  const big = new Squid(b.scene);
  dress(big, ['long', 'barbs', 'stomach', 'hearts', 'hot']);
  wear(big, 'root');
  let on = 1;
  const keep = { x: 0, z: 0 };
  b.you = big;
  plain.vis(false);
  b.more = [plain, big];
  b.o.frame = () => {
    const want = b.t % 7 < 3.6 ? 1 : 0;
    b.sim.p.a = -0.35 + 0.5 * sin(b.t * 0.6);
    if (want === on) return;
    on = want;
    b.you.vis(false);
    b.you = on ? big : plain;
    b.you.vis(true);
    b.you.kick(9);
    b.fx.burst(keep.x, 1.2, keep.z, 40, 0, TAU, 6, on ? 0xff6fd0 : 0x7de3ff, { up: 5, s: 0.15, T: 0.9 });
    b.fx.ring(0, 0, 0.3, 3, 0.5, on ? 0xff6fd0 : 0x7de3ff, 0.5);
    if (!on) b.float('back to the tide', 0, 2.7, 0);
  };
}
// ---- the first few who came to live there, or somebody small if nobody has yet
const folk = (c) => (b) => {
  const m = c.led().m || {},
    L = Object.keys(MASTERS).filter((k) => k !== 'first' && RIGS[k] && m[k] && m[k].spared).slice(0, 2), // prettier-ignore
    who = L.length ? L : ['skit'],
    at = [[-1.5, -0.4], [0.5, -2]]; // prettier-ignore
  const Q = who.map((k, i) => ({
    r: RIGS[k](b.scene),
    o: { k, x: at[i][0], z: at[i][1], y: 0, a: 0, st: 'idle', t: i, spawnT: 0, flash: 0, d: MASTERS[k] || {}, r: 0.7, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0, master: 1 }, // prettier-ignore
  }));
  b.more = Q.map((q) => q.r);
  b.o.frame = (_, dt) => {
    const p = b.sim.p,
      near = Q[Math.floor(b.t / 3.2) % Q.length].o;
    p.a += sin(atan2(near.x - p.x, near.z - p.z) - p.a) * 0.08;
    Q.forEach(({ r, o }) => {
      o.t += dt;
      o.a = atan2(p.x - o.x, p.z - o.z) + 0.1 * cos(b.t);
      r.update(o, dt, 0.28);
      if (o === near && Math.random() < 0.06 && r.kick) r.kick(0.8);
    });
  };
};
