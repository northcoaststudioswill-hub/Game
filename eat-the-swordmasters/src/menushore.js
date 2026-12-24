// The menu on the shore (`shoremenu`), and what is in it that belongs to the shore: where everybody is (`heldgo`), what you want (`heldwants`), what you wear (`heldwear`).
// firstshore.js knows what there is to walk to, homecoming.js what you want and what you have on. This only shows them.
import { el } from './menu.js';
import { MASTERS } from './data.js';
import { WANTS, WEAR } from './wants.js';
import { INKCOL, RIGS } from './rigs.js';
import { homes, placeName } from './shoretalk.js';
import * as Grow from './growth.js';
import * as Keep from './keepsakes.js';
import { rim, N } from './firstplots.js';
import { svg, hex, few, cap, face, them } from './menuheld.js';
import { towerView } from './menustair.js';
const { hypot, PI, sin, cos } = Math;
const WG = {
  hat: 'M4 34q20 8 40 0-8-4-10-6-2-14-10-14t-10 14q-2 2-10 6z',
  any: 'M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13L6 19l13-1z',
};
export function shoreScreens(H) {
  const m = H.menu,
    x = H.x,
    S = () => x.shore,
    mine = () => ({ who: 'you', shore: 1, yaw: 0.35, key: worn() }), // you, as you stand on the sand
    worn = () => {
      const g = x.grow.g;
      return Grow.wearing(g, x.led(), x.grow.eaten).map((k) => k + ((g.turn || {})[k] || 0)).join() + x.led().blade; // prettier-ignore
    },
    pose = (act, spin) => ({ ...mine(), tick: (o, t, dt) => ((o.st = act || 'free'), spin && m.stand.turn(dt * 2.2), void t) });
  // ------------------------------------------------------------ where everybody is
  let dots = {};
  const body = (t) => t.talk && (INKCOL[t.id] != null || RIGS[t.id] || ['student', 'kid'].includes(t.id));
  const map = () => {
    const s = S(),
      L = s.L,
      P = [],
      tall = s.tall;
    for (let i = 0; i <= 60; i++) P.push(rim(L, (i / 60) * PI * 2).map((v) => v.toFixed(1)));
    const x0 = L.cx - L.rx - 1.6,
      z0 = L.cz - L.rz - 3.4,
      w = L.rx * 2 + 3.2,
      h = L.rz * 2 + 5;
    let q = `<path class="wet" d="M${P.join('L')}z"/><path class="sand" d="M${P.join('L')}z"/>`;
    // the stair, going up out of the back of it
    const [sx, sz] = L.stair;
    for (let i = 0; i < 5; i++) q += `<path class="st" d="M${sx - 1.5 + i * 0.16} ${sz - 0.2 - i * 0.62}h${3 - i * 0.32}v0.5h${-(3 - i * 0.32)}z"/>`; // prettier-ignore
    const main = s.about.main;
    dots = {};
    const put = (t, k) => {
      const who = body(t),
        c = who && hex(INKCOL[t.id] ?? 0xffecd2);
      q += `<g data-dot="${k}" transform="translate(${t.x.toFixed(1)} ${t.z.toFixed(1)})">${t.id === main ? '<circle class="ring" r="1.25"/>' : ''}${who ? `<path class="who" fill="${c}" d="M-.62 .7q.2-1.2 0-1.8 0-.9 .62-.9t.62.9q-.2.6 0 1.8z"/>` : '<circle class="it" r=".34"/>'}</g>`; // prettier-ignore
      dots[k] = t;
    };
    s.about.rows().forEach(([, L2]) => L2.forEach(({ t }) => !body(t) && put(t, t.id)));
    s.about.rows().forEach(([, L2]) => L2.forEach(({ t }) => body(t) && put(t, t.id)));
    const p = x.sim().p;
    q += `<g transform="translate(${p.x.toFixed(1)} ${p.z.toFixed(1)})"><path class="me" d="M0 0l-.9-1.7h1.8z"/></g>`;
    const e = svg(`${x0.toFixed(1)} ${z0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`, q, 'heldmap' + (tall ? ' tall' : ''));
    // pressing the map picks whoever is nearest. It does not set off: a thumb is wider than a person
    e.addEventListener('click', (v) => {
      const b = e.getBoundingClientRect(),
        k = Math.max(w / b.width, h / b.height),
        px = x0 + w / 2 + (v.clientX - b.x - b.width / 2) * k,
        pz = z0 + h / 2 + (v.clientY - b.y - b.height / 2) * k,
        n = Object.entries(dots).sort((a, c) => hypot(a[1].x - px, a[1].z - pz) - hypot(c[1].x - px, c[1].z - pz))[0];
      const o = n && document.querySelector(`#mn-b button[data-k="${n[0]}"]`);
      if (o) (o.focus({ preventScroll: true }), o.scrollIntoView({ block: 'nearest' }), m.seen(o));
    });
    return e;
  };
  void N;
  const go = {
    name: 'Go to',
    sub: 'Pick somebody, and you walk there',
    field: 'sun',
    view: (k) => {
      document.querySelectorAll('.heldmap g').forEach((g) => g.classList.toggle('on', g.dataset.dot === k));
      if (!k) return;
      if (k === 'stair') return towerView(H, 'shore');
      return RIGS[k] ? them(k) : mine();
    },
    body: (box) => {
      const A = S().about,
        s = S();
      while (s.late.length) s.tardy(); // everybody, by the time there is a list of them
      const main = A.main,
        off = (t) => () => {
          x.A.play('ok');
          m.shut(null);
          A.walk(t);
        },
        list = el('div', 'heldlistgo');
      A.rows().forEach(([name, L], i) => {
        const g = el('div', 'gl');
        if (!i) g.append(m.btn('stair', 'Up the stair', off({ id: 'stair', ...A.stair() }), { c: 'gob', first: 1 }));
        g.append(...L.map(({ t, name, nu }) => {
          const b = m.btn(t.id, name, off(t), { c: 'gob' + (t.id === main ? ' main' : '') + (nu ? ' nu' : '') });
          if (body(t)) b.prepend(face(t.id));
          return b;
        })); // prettier-ignore
        const q = el('div');
        q.append(m.h(name), g);
        list.append(q);
      });
      const G = el('div', 'heldgo');
      G.append(map(), list);
      box.append(G);
    },
  };
  // ------------------------------------------------------------ what you want
  const wants = {
    name: 'What you want',
    sub: () => {
      const n = Object.keys(x.grow.g.met).length;
      return n ? `${n} of ${WANTS.length} so far` : '';
    },
    field: 'rose',
    out: () => x.grow.shut2(),
    view: (k) => {
      const q = x.grow.wants(x.grow.c(null)).find((w) => k && k.endsWith(w.id));
      return q && q.who ? them(q.who) : mine();
    },
    body: (box) => {
      const L = x.grow.wants(x.grow.c(null));
      if (!L.length)
        return box.append(el('p', 'lead', 'Nothing. You look for it, out of habit, and it is not there. You feel tall.'));
      L.forEach((q, i) => {
        const e = el('div', 'wn'),
          t = el('div');
        e.style.setProperty('--w', hex(q.who ? INKCOL[q.who] : 0x7a3bd0));
        t.append(el('small', '', q.who ? `${MASTERS[q.who].name} asked` : 'You'), el('b', '', q.text), el('p', '', q.voice));
        if (q.n[1] > 1) {
          const r = el('div', 'heldwant');
          r.append(m.bar(q.n[0] / q.n[1]), el('small', '', `${Math.min(q.n[0], q.n[1])} of ${q.n[1]}`));
          t.append(r);
        }
        t.append(el('em', '', q.lead + '.'));
        const b = m.btn('no_' + q.id, 'Not now', () => {
          x.grow.notNow(q.id);
          m.draw();
          const o = document.querySelectorAll('.wn .later')[i];
          if (o && x.I.device !== 'touch') o.focus({ preventScroll: true });
          m.seen(o);
        }, { c: 'later' }); // prettier-ignore
        b.setAttribute('aria-label', `Not now: ${q.text}`);
        e.append(t, b);
        e.addEventListener('pointerover', () => m.seen(b));
        box.append(e);
      });
    },
  };
  // ------------------------------------------------------------ the still pool, which is the only mirror there is
  const wear = {
    name: 'The still pool',
    sub: () => (x.grow.parts().length ? (x.grow.g.worn ? 'This is how you look at home, and on the way in' : 'You are wearing whoever you ate last') : ''), // prettier-ignore
    field: 'weir',
    out: () => x.grow.shut2(),
    view: () => ({ ...mine(), pool: 1 }),
    body: (box) => {
      const G = x.grow,
        g = G.g,
        P = G.parts(),
        on = Grow.wearing(g, x.led(), G.eaten);
      if (!P.length) {
        box.append(el('p', 'lead', 'Two eyes, eight arms, and a scarf that was somebody else’s.'), el('p', '', 'Anybody you eat leaves something behind. It will be here.')); // prettier-ignore
        return;
      }
      const set = (L) => {
        G.setWorn(L);
        m.draw();
        m.seen(document.activeElement);
        const r = m.stand.r;
        if (r && r.kick) r.kick(3);
      };
      box.append(
        m.tiles(
          ...P.map((k) => {
            const w = on.includes(k),
              d = el('div', 'wr'),
              b = m.tile(k, Grow.partName(k), MASTERS[k] ? face(k) : svg('0 0 48 48', `<path d="${k === 'hat' ? WG.hat : WG.any}"/>`), () => set(w ? on.filter((q) => q !== k) : [...on, k]), { on: w }); // prettier-ignore
            b.classList.add('put');
            b.append(el('small', w ? '' : 'off', w ? 'On' : 'Off'));
            d.append(b);
            if (Keep.TURNS(k)) {
              const n = (g.turn || {})[k] || 0,
                t = m.btn('turn_' + k, ['‹ To the left', 'Straight on', 'To the right ›'][n + 1], () => {
                  g.turn[k] = ((n + 2) % 3) - 1;
                  set(on);
                }, { c: 'turn' }); // prettier-ignore
              t.disabled = !w;
              t.setAttribute('aria-label', `Turn ${Grow.partName(k)}`);
              d.append(t);
            }
            return d;
          }),
        ),
        m.line(
          m.btn('all', 'All of it', () => set(P.slice())),
          m.btn('none', 'None of it', () => set([])),
          m.btn('auto', 'Whoever I ate last', () => set(null)),
        ),
      );
      void WEAR;
    },
  };
  // ------------------------------------------------------------ the first page
  const menu = {
    name: 'No hurry',
    sub: () => {
      const n = homes(S().S, x.led()).length;
      return n ? `${cap(few(n, 'person', 'people'))} ${n === 1 ? 'lives' : 'live'} here` : 'Nobody lives here yet';
    },
    field: 'sun',
    foot: () => [],
    view: (k) => {
      if (k === 'stair') return towerView(H, 'shore');
      if (k === 'want') {
        const q = x.grow.wants(x.grow.c(null)).find((w) => w.who);
        if (q) return them(q.who);
      }
      if (k === 'larder') {
        const L = Object.keys(x.led().m).filter((w) => RIGS[w] && x.led().m[w].ate);
        if (L.length) return them(L[L.length - 1]);
      }
      if (k === 'go') {
        const w = S().about.main;
        if (w && RIGS[w]) return them(w);
      }
      return pose(k === 'blade' ? 'wind' : null, k === 'wear');
    },
    body: (box) => {
      const has = x.has,
        B = m.S,
        w = (k, t, f, o = {}) => m.word(k, t, f, o),
        sand = has('t_sand') ? H.sand() : null;
      if (sand) {
        const d = el('div', 'heldsays');
        d.append(el('small', '', sand.head), ...sand.lines.map((t) => el('p', '', t)));
        box.append(d);
      }
      const W = m.words(
        S().about.useful && w('go', 'Go to', () => m.open('heldgo'), { id: 'sm-go', first: 1 }),
        w('stair', 'The stair', () => m.open('stairmap'), { id: 'sm-st' }),
        has('wants') && w('want', 'What you want', () => m.open('heldwants'), { id: 'sm-wa' }),
        has('wear') && w('wear', 'What you wear', () => x.grow.showWear(), { id: 'sm-we' }),
        x.led().blades.length > 1 && w('blade', 'Swords', () => (B.swords ? m.open('swords') : x.pick()), { id: 'sm-bl' }),
        w('larder', 'Larder', () => m.open('larder'), { id: 'sm-la' }),
      );
      W.classList.add('heldwords');
      const b = (k, t, f, id) => m.btn(k, t, f, { id });
      const L = m.line(
        has('marks') && b('marks', 'Marks', () => (B.marks ? m.open('marks') : x.ship.marks()), 'sm-ma'),
        B.records && b('records', 'Records', () => m.open('records')),
        b('options', 'Options', () => H.options(), 'sm-op'),
        B.how && b('how', 'How to play', () => m.open('how')),
        b('lesson', 'First lesson', () => x.lesson(), 'sm-le'),
        b('title', 'Title', () => x.toTitle(), 'sm-ti'),
      );
      L.classList.add('heldless');
      box.append(W, L);
    },
  };
  void placeName;
  void sin;
  void cos;
  return { shoremenu: menu, heldgo: go, heldwants: wants, heldwear: wear };
}
