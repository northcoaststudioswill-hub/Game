// The rest of the pages: what to do about a hunt that was half way up (`shask`), how high the water is (`tides`), packing for the coast (`pack`), the coast's map
// (`road`, in menucoast.js), and the page after the very last floor of all (`upage`). Whoever knows what they say opens them (shore.js, depths.js, coast.js,
// upperplay.js); this knows how they look. Being Pell's pages are in pellplay.js, and the ring's in ringui.js. What they are made of is menulast.css.
import * as THREE from 'three';
import { el, $ } from './menu.js';
import { svg, face, mark, cap } from './menuheld.js';
import { floors, towerView } from './menustair.js';
import { tower, TALL } from './menutower.js';
import { Places } from './frontplaces.js';
import { roadScreen } from './menucoast.js';
import { C, damp } from './gfx.js';
import { Squid } from './rigs.js';
import { TIDES, MAXTIDE } from './tides.js';
import { BLADES, TECHS, LESSONS, MASTERS } from './data.js';
import CSS from './menulast.css';
const { sin, max, min, PI } = Math;
export class Last {
  // H: menuheld.js, which has everything of main.js's that these need
  constructor(menu, H) {
    Object.assign(this, { m: menu, H });
    document.body.append(el('style', '', CSS));
    this.places = new Places(menu, { still: H.x.still });
    menu.add('shask', this.half());
    menu.add('tides', this.tides());
    menu.add('pack', this.pack());
    menu.add('road', roadScreen(menu, H.x.coast));
    menu.add('upage', this.end());
  }
  // ------------------------------------------------------------ a hunt that is waiting. a: { at: 'stair' | 'raft', opts: [[words, what then, f, first]], back }
  half() {
    const m = this.m;
    return {
      name: 'You were half way up',
      leaf: 'slim',
      esc: 'Not yet',
      field: (t, a) => (a.at === 'raft' ? 'weir' : 'sea'),
      back: () => (m.top.arg.back(), true),
      out: () => this.places.out(),
      view: (k, t, a) => (a.at === 'raft' ? this.places.view('road') : towerView(this.H, 'shore')),
      body: (box, t, a) => {
        const W = m.words(...a.opts.map(([w, d, f, first], i) => m.word('o' + i, w, f, { small: d, first })));
        W.id = 'sa-o';
        W.classList.add('lastask');
        box.append(W);
      },
    };
  }
  // ------------------------------------------------------------ how high the water is. a: { T: the ledger, n: where it is set, go: are you on your way up, done(n, sword), back }
  tides() {
    const m = this.m,
      x = this.H.x;
    let n = 0,
      sword = true,
      now = null; // how high it stands, on its way to where it is set
    const high = (i) => (i ? 0.55 + (i - 1) * 2.9 : -0.5);
    // the stair, with the water where you have put it, and you in the water
    const view = () => ({
      key: 'tide', h: 9, wide: 9.8, low: 1.7, bare: 1, yaw: 0,
      make: (g, stand) => {
        const D0 = floors(x);
        now = now ?? high(n);
        const T = tower(g, D0.F, { home: D0.home, blade: 'drowned', level: () => now }),
          flat = (c, o) => new THREE.MeshBasicMaterial({ color: C(c), toneMapped: false, transparent: true, depthWrite: false, ...o }),
          sea = new THREE.Mesh(new THREE.CircleGeometry(46, 48).rotateX(-PI / 2), flat(0x17a2a0, { opacity: 0.8 })),
          R = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 64).rotateX(-PI / 2), flat(0xffffff))),
          you = new Squid(g, { size: 0.8 }),
          o = { x: 2.5, z: 4.3, y: 0, a: -0.25, st: 'free', t: 0, vx: 0, vz: 0 };
        sea.renderOrder = 1;
        g.add(sea, ...R);
        return {
          update(dt, t) {
            const still = x.still(), to = high(n);
            now = still ? to : damp(now, to, 3.4, dt);
            T.update(dt, t, still);
            R.forEach((r, i) => {
              const u = still ? i / 4 : (t * 0.09 + i / 4) % 1;
              r.position.y = 0.02;
              r.scale.setScalar(2.4 + 11 * u);
              r.material.opacity = 0.85 * (1 - u);
              r.renderOrder = 2;
            });
            stand.field(n > 8 ? 'night' : n > 5 ? 'dusk' : n > 2 ? 'weir' : 'sea');
            // it is let down as far as the sand, and no further
            o.y = max(now < 0 ? 0.5 : -0.5, -now) + (now < 0 || still ? 0 : 0.09 * sin(t * 1.7));
            you.sword.visible = sword;
            o.t += dt;
            you.update(o, dt);
            you.sword.visible = sword;
          },
          dispose: () => (T.dispose(), you.dispose(), sea.geometry.dispose(), R.forEach((r) => r.geometry.dispose())),
        };
      },
    }); // prettier-ignore
    let draw = () => {};
    return {
      name: 'How high is the water?',
      field: 'sea',
      esc: 'Not yet',
      backId: 'td-no',
      back: () => (m.top.arg.back(), true),
      out: () => (now = null),
      view,
      body: (box, tab, a) => {
        ((n = a.n), (sword = !a.T.bare));
        const G = el('div', 'lasttide'),
          L = el('div', 'lastrungs'),
          say = el('div', 'lastsay'),
          name = el('b'),
          desc = el('p'),
          also = el('p', 'mnote'),
          go = m.word('go', a.go ? 'Go up' : 'Leave it there', () => a.done(n, sword), { first: 1, id: 'td-go' }),
          s = a.T.below && m.btn('sword', '', () => ((sword = !sword), draw()), { id: 'td-s', c: 'setalt' });
        L.id = 'td-l';
        L.style.setProperty('--n', min(MAXTIDE, a.T.best + 1) + 1);
        say.setAttribute('aria-live', 'polite');
        L.append(
          ...Array.from({ length: min(MAXTIDE, a.T.best + 1) + 1 }, (_, i) => {
            const open = i <= a.T.best,
              b = el('button', open ? '' : 'no');
            b.append(el('i', '', i), el('span', '', open ? (i ? TIDES[i - 1].name : 'Slack water') : 'Not that high yet'));
            m.bind(b, 't_' + i, () => ((n = a.n = i), draw()), { no: !open });
            b.disabled = !open;
            return b;
          }),
        );
        draw = () => {
          const q = TIDES[n - 1];
          [...L.children].forEach((b, i) => {
            b.classList.toggle('on', i <= n && i > 0);
            b.classList.toggle('top', i === n);
            b.setAttribute('aria-pressed', i === n);
          });
          a.T.bare = sword ? 0 : 1;
          name.textContent = q ? q.name : 'Slack water';
          desc.textContent = q ? q.desc : 'The stair as you first met it.';
          also.textContent =
            (sword ? '' : 'No sword: an open arm hardly hurts, but every parry and every slip counts for nearly three. ') +
            (n > 1 ? `Also: ${TIDES.slice(0, n - 1).map((t) => t.name).join('. ')}.` : ''); // prettier-ignore
          if (s) {
            s.setAttribute('aria-pressed', !sword);
            s.textContent = sword ? 'Leave the sword here' : 'Nothing in your hands';
            s.title = 'Answering and slipping through blows opens people three times as fast. An empty arm hardly hurts';
          }
        };
        say.append(name, desc, m.line(go, s), also);
        G.append(L, say);
        box.append(G);
        draw();
      },
    };
  }
  // ------------------------------------------------------------ packing. a: { arts, les, blade, art, lesson, go(art, lesson), back }
  pack() {
    const m = this.m,
      x = this.H.x;
    let act = null;
    const get = (a, k) => (k && k[0] === 'a' && k[1] === '_' ? ['art', k.slice(2), TECHS] : k && k.startsWith('l_') ? ['lesson', k.slice(2), LESSONS] : null); // prettier-ignore
    return {
      name: 'What are you taking?',
      field: 'weir',
      esc: 'Not yet',
      backId: 'pk-no',
      back: () => m.stack.length < 2 && (m.top.arg.back(), true),
      out: () => this.places.out(),
      // you, on the raft. What you point at, you do; whoever taught it to you has come down to see you off
      view: (k, t, a) => {
        const v = this.places.view('road'),
          q = get(a, k),
          who = q && q[0] === 'lesson' && MASTERS[q[1]] ? q[1] : null;
        act = q ? (q[0] === 'art' ? 'cast' : 'guard') : null;
        v.set.with(who ? [[who, 2.5, -2.3, -0.7]] : [], m.stand.scene);
        return { ...v, wide: 6.2, yaw: 0.35, tick: (o, T, dt, rig) => (v.tick(o, T, dt, rig), (o.st = act || 'free'), act && T % 1.6 < 0.03 && (o.t = 0)) }; // prettier-ignore
      },
      body: (box, t, a) => {
        const group = (k, title, L, T, to) => {
          if (!L.length) return [];
          const de = el('p', 'lastde'),
            tell = () => (de.textContent = T[a[k]].desc),
            B = m.tiles(
              ...L.map((id) =>
                m.tile(to + id, T[id].name, x.glyph(id), (e, b) => {
                  a[k] = id;
                  [...B.children].forEach((q) => q.setAttribute('aria-pressed', q === b));
                  tell();
                }, { on: a[k] === id }),
              ),
            ); // prettier-ignore
          tell();
          return [m.h(title), B, de];
        };
        const L = el('div', 'lastpack');
        L.id = 'pk-l';
        L.append(
          el('p', 'lead', `${BLADES[a.blade].name}, because you would not go anywhere without it.${a.arts.length || a.les.length ? '' : ' There is nothing else.'}`), // prettier-ignore
          ...group('art', 'One art, from somebody you ate', a.arts, TECHS, 'a_'),
          ...group('lesson', 'One lesson, from somebody at home', a.les, LESSONS, 'l_'),
        );
        const W = m.words(m.word('go', 'Push off', () => a.go(a.art, a.lesson), { first: 1, id: 'pk-go' }));
        W.classList.add('heldbig', 'laststay');
        box.append(L, W);
      },
    };
  }
  // ------------------------------------------------------------ the end of all of it.
  // a: { id, name, sub, run, who: [[what you did, [ids]]], nobody, took, say, next, svg, go(again) }
  end() {
    const m = this.m,
      x = this.H.x;
    let strip = null;
    const said = el('p', 'lastcap'); // who that is, as you go by
    // the whole stair, from one end of it to the other, with whoever you met standing where you met them. Nothing waits for it
    const view = (k, t, a) => ({
      key: 'end' + a.id, h: 9.4, wide: 10, low: 3.4, bare: 1, yaw: 0, wait: 0,
      make: (g, stand) => {
        const D0 = floors(x),
          run = a.run,
          seats = [...(run.seats || []).slice(0, 5), ...run.upper.seats],
          from = run.upper.from === 'chair' ? 5 : 0,
          F = D0.F.filter((f) => f.key !== 9).map((f) => {
            const k = seats[f.key], met = f.key >= from && k;
            return { ...f, known: true, done: f.n, here: -1, seats: met ? [k] : [], who: met && !run.eaten.includes(k) ? [k] : [], fell: f.fell.map(() => 0) };
          }),
          top = F[F.length - 1],
          // down again to the first step, if that is where you went. Otherwise up
          way = F.map((f, i) => i).filter((i) => F[i].flat || F[i].key >= from),
          L = a.id === 'bottom' ? way.reverse() : way,
          T = tower(g, F, { home: D0.home, blade: x.sim().p.blade, you: a.id === 'bottom' ? null : `${top.key}.${top.n}`, level: () => y }),
          stars = new THREE.Group(),
          skies = ['sea', 'sea', 'sun', 'dusk', 'weir', 'night', 'dusk', 'rose', 'gold'];
        $('mn-win').append(said);
        let y = F[L[0]].y, at = -1, wait = 0, me = null, mt = 0;
        if (a.id === 'bottom') {
          me = new Squid(g, { size: 0.62 });
          me.setBlade(x.sim().p.blade);
        }
        const o = { x: 1.6, z: 3.3, y: 0, a: 0.1, st: 'free', t: 0, vx: 0, vz: 0 };
        for (let i = 0; i < 26; i++) {
          const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 + 0.05 * (i % 3)), new THREE.MeshBasicMaterial({ color: C(0xfff4dc), toneMapped: false }));
          s.position.set(((i * 5.3) % 22) - 11, ((i * 3.7) % 13) - 4, -9);
          stars.add(s);
        }
        g.add(stars);
        return {
          update(dt, t) {
            const still = x.still();
            if (still && at < 0) at = L.length - 2;
            if ((wait -= dt) <= 0 && at < L.length - 1) {
              at++;
              const f = F[L[at]];
              T.set(L[at]);
              wait = f.flat ? 1.2 : 1.9;
              stand.field(skies[L[at]] || 'gold');
              said.textContent = f.seats[0] ? `${MASTERS[f.seats[0]].name}. ${f.who.length ? 'Let go' : 'Eaten'}` : f.name;
              if (strip) strip.querySelectorAll('g').forEach((q, i) => q.classList.toggle('on', i === f.key));
            }
            y = still ? F[L[at]].y : damp(y, F[L[at]].y, 2.6, dt);
            stars.visible = skies[L[at]] === 'night' || skies[L[at]] === 'dusk';
            const w = T.who();
            // a bow, as you go by
            if (w && !still) w.st = w.t > 0.5 && w.t < 1.5 ? 'kneel' : 'idle';
            T.update(dt, t, still);
            if (me) {
              me.g.visible = at === L.length - 1;
              o.y = -y + (still ? 0 : 0.1 * Math.abs(sin((mt += dt) * 2.4)));
              o.t += dt;
              me.update(o, dt);
            }
          },
          dispose: () => (T.dispose(), me && me.dispose(), stars.children.forEach((s) => (s.geometry.dispose(), s.material.dispose()))),
        };
      },
    }); // prettier-ignore
    return {
      name: (a) => a.name,
      sub: (t, a) => a.sub,
      out: () => said.remove(),
      field: 'sea',
      hold: 1,
      esc: 'Go down',
      back: () => (m.top.arg.go(), true),
      view,
      body: (box, t, a) => {
        strip = el('div', 'laststrip');
        strip.id = 'up-g';
        strip.innerHTML = a.svg;
        const who = el('div', 'lastwho');
        for (const [w, L] of a.who) {
          const d = el('div');
          for (const k of L) {
            const c = el('span');
            c.append(face(k), MASTERS[k].name);
            d.append(c);
          }
          if (!L.length) d.append(a.nobody);
          who.append(el('b', '', w), d);
        }
        who.append(el('b', '', 'It took'), el('div', '', a.took));
        const W = m.words(
          m.word('down', 'Go down to the water', () => a.go(), { first: 1, id: 'up-go' }),
          m.word('again', 'Go up again, by the chair', () => a.go(true), { id: 'up-ag' }),
        );
        W.classList.add('heldbig', 'laststay');
        box.append(strip, who, el('p', 'lastsaid', a.say), el('p', 'lastnext', a.next), W);
      },
    };
  }
}
void [svg, mark, cap, TALL];
