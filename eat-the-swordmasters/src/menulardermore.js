// People and how it is going with each of them; what has been found, and the tune it makes; and all the music heard so far, with somebody dancing to it.
import { MASTERS } from './data.js';
import { ink } from './gfx.js';
import { Squid, RIGS } from './rigs.js';
import { Kit } from './kit.js';
import { ALL } from './strangers.js';
import { ARCS, of, still as pending } from './talepeople.js';
import { RIVALS } from './widerivals.js';
import { KidRig } from './kidrig.js';
import { SWORDS as KIDSWORDS } from './kidtalk.js';
import { FINDS, WEAR, WANTS } from './wants.js';
import { findMesh, wear } from './keepsakes.js';
import { parts, opened } from './growth.js';
import { PINS, TUNE, pitch } from './liverules.js';
import { THINGS, SHAPE } from './liveplaces.js';
import { PAL } from './world.js';
import { THEMES, MAP } from './score.js';
import { el } from './menu.js';
import { few } from './menularder.js';
import { TUNES } from './menulardersay.js';
const { sin, PI, max } = Math;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function more(X) {
  const { c, menu, notes } = X,
    led = () => c.led(),
    // a body that is not in the table: made by hand, stood on the spot, and turned with a thumb like anybody else
    body = (key, make, o = {}) => ({
      key,
      yaw: 0.35,
      h: 2.5,
      ...o,
      make(g, st) {
        const r = make(st.scene),
          q = {
            x: 0,
            z: 0,
            y: 0,
            a: st.yaw,
            st: 'free',
            t: 0,
            low: 0,
            combo: 0,
            flash: 0,
            spawnT: 0,
            d: {},
            k: 'kid',
            hp: 1,
            max: 1,
          };
        return {
          update(dt, t) {
            q.t += dt;
            q.a = st.yaw + (c.still() ? 0 : 0.06 * sin(t * 0.7));
            if (o.act) o.act(q, t, r, dt);
            r.update(q, dt, 0.3);
          },
          dispose: () => r.dispose(),
        };
      },
    }),
    // a thing, on the floor
    thing = (key, make, o = {}) => ({
      key,
      yaw: 0.4,
      h: 1.5,
      wide: 2.2,
      ...o,
      make(g) {
        g.add(make());
        return { dispose: () => g.traverse((q) => q.geometry && q.geometry.dispose()) };
      },
    });
  X.stood = body;
  // ================================================================ people
  const met = () => ALL().filter((s) => notes.all('met_' + s.id)),
    t = () => c.story.t,
    arcs = () => Object.keys(ARCS).filter((k) => of(t(), k).i > 0 || of(t(), k).st),
    past = () => (led().kid || {}).past || [],
    rivals = () => ['pell', ...Object.keys(RIVALS)].filter((k) => notes.met(k)),
    beaten = (k) => (k === 'pell' ? led().pell || {} : ((led().wide || {}).riv || {})[k] || {}).n || 0,
    WENT = { seat: 'Has a seat on the stair', own: 'Went up by itself', road: 'Went to see what was over the hill', school: 'Teaches the small ones', garden: 'Grows tomatoes', eaten: 'You ate it' }, // prettier-ignore
    words = (L) => {
      const S = (L || []).filter((s) => typeof s === 'string' && s[0] !== '*');
      return S.find((s) => s.length > 26) || S[0];
    },
    // the last thing they told you, and whatever is still to be done about it
    standing = (k) => {
      const q = of(t(), k),
        P = ARCS[k],
        L = P[Math.min(q.i, P.length) - (q.st ? 0 : 1)] || P[0];
      if (q.st) return pending(k, t());
      return `“${words(L.back) || words(L.say)}”`;
    };
  X.part('people', {
    name: 'People',
    field: 'rose',
    on: () => met().length + arcs().length + rivals().length + past().length > 0,
    count: () => few(met().length + arcs().length + rivals().length + past().length, 'person', 'people'),
    sub: () => 'And how it is going',
    face: () => (rivals().length ? X.body(rivals()[0]) : met().length && met()[0].k ? X.body(met()[0].k) : 'you'),
    body(box, m) {
      const A = arcs(),
        S = past(),
        R = rivals(),
        M = met(),
        kid = led().kid;
      if (A.length)
        box.append(
          m.h('On the shore'),
          m.rows(
            ...A.map((k) => {
              const q = of(t(), k),
                n = ARCS[k].length,
                b = m.row('s_' + k, X.nameOf(k) || cap(k), standing(k), q.i >= n ? 'All of it' : `${q.i} of ${n}`, () => MASTERS[k] && notes.met(k) && m.open('lardwho', { k })); // prettier-ignore
              return b;
            }),
          ),
        );
      if (S.length || (kid && kid.st === 'here'))
        box.append(
          m.h('Students'),
          m.rows(
            ...S.map((q, i) => m.row('k_' + i, q.name || 'It never said', `${WENT[q.way] || ''}. ${(KIDSWORDS[q.sword] || {}).name || ''}.${q.cut ? ` “${q.cut}”` : ''}`, null, () => {})), // prettier-ignore
            kid && kid.st === 'here'
              ? m.row('k_now', c.kid.name || 'The small one', 'Is on the shore now.', null, () => {})
              : null,
          ),
        );
      if (R.length)
        box.append(
          m.h('Always turning up'),
          m.rows(...R.map((k) => m.row('r_' + k, X.nameOf(k), X.lineOf(k), beaten(k) ? `beaten ${beaten(k)}` : '', () => m.open('lardwho', { k })))), // prettier-ignore
        );
      if (M.length)
        box.append(
          m.h('Strangers'),
          m.rows(...M.map((s) => m.row('m_' + s.id, s.name, s.text[0], notes.all('met_' + s.id) > 1 ? few(notes.all('met_' + s.id), 'time') : '', () => {}))), // prettier-ignore
        );
    },
    view(k) {
      if (!k) return;
      const [w, id] = [k[0], k.slice(2)];
      if (w === 's') return RIGS[id] ? X.body(id) : 'you';
      if (w === 'r') return X.body(id);
      if (w === 'k')
        return body('kid' + id, (s) => new KidRig(s, c.kid.look(id === 'now' ? undefined : past()[+id])), { h: 2.1 });
      const s = ALL().find((q) => q.id === id);
      if (!s) return;
      if (s.k === 'elder') return body('elder', (sc) => new Squid(sc, { size: 1.5, c: { skin: 0xf3e6d2, deep: 0x9c7fb0, tip: 0xff2f4e, eye: 0xff2f4e, cloth: 0x1c0a26 }, rim: 0xffffff }), { h: 3.4, yaw: PI * 0.8 }); // prettier-ignore
      return s.k && RIGS[s.k] ? X.body(s.k) : null;
    },
  });
  // ================================================================ things found
  let M = null;
  const mats = () =>
      (M = M || Object.fromEntries(Object.entries({ wood: 0xb8643e, dark: 0x4a2430, red: 0xff3b2f, gold: 0xffc93d, cream: 0xfff1d8, stone: 0xf7a59b, ink: 0x2a1330, blue: 0x3b57b0, pink: 0xff7fb4, teal: 0x23c7c0, glow: 0xffd23d, ember: 0xff6a2f }).map(([k, v]) => [k, ink(v)]))), // prettier-ignore
    pins = () => PINS.filter((q) => ((led().live || {}).pins || {})[q.id]),
    grow = () => led().grow || {},
    finds = () => FINDS.filter((f) => (grow().finds || []).includes(f.id)),
    worn = () => (led().grow && grow().open ? parts(grow(), led()) : []);
  let turns = [];
  // what the tin plays, holes and all. Only the ones you have
  const tune = () => {
    const have = (led().live || {}).pins || {};
    let at = 0;
    turns.forEach(clearTimeout);
    turns = TUNE.map(([n, l], i) => {
      const id = setTimeout(() => {
        if (menu.on && menu.top.tab === 'found') c.A.play(PINS[i] && have[PINS[i].id] ? 'lnote' : 'lgap', { f: pitch(n) });
      }, at * 260);
      at += l;
      return id;
    });
  };
  X.part('found', {
    name: 'Things found',
    field: 'sun',
    on: () => finds().length + pins().length + worn().length > 0,
    count: () => few(finds().length + pins().length + worn().length, 'thing'),
    sub: () => 'By the sea, and by you',
    face: () => (finds().length ? find(finds()[0]) : 'you'),
    body(box, m) {
      const P = pins(),
        F = finds(),
        W = worn(),
        gave = (c.shore.S || {}).mem || {};
      if (P.length)
        box.append(
          m.h('Somebody hid these'),
          m.line(m.btn('tune', 'Play them in order', tune)),
          m.rows(...P.map((q) => m.row('p_' + q.id, q.name, q.say + '.', null, () => c.A.play('lnote', { f: pitch(TUNE[PINS.indexOf(q)][0]) }), { snd: 'none' }))), // prettier-ignore
        );
      if (F.length)
        box.append(
          m.h('What the tide brought'),
          m.rows(...F.map((f) => m.row('f_' + f.id, f.name, f.note, gave['gave_' + f.id] != null ? `given to ${MASTERS[f.to].name.replace(/^The /, 'the ')}` : null, () => {}))), // prettier-ignore
        );
      if (W.length)
        box.append(m.h('To wear'), m.rows(...W.map((k) => m.row('w_' + k, WEAR[k] ? WEAR[k].name : `Something of ${X.nameOf(k).replace(/^The /, 'the ')}’s`.replace('s’s', 's’'), WEAR[k] ? WEAR[k].desc : null, null, () => {})))); // prettier-ignore
      const H = WANTS.filter((w) => (grow().met || {})[w.id] != null);
      if (H.length) box.append(m.h('Wanted, and had'), m.rows(...H.map((w) => m.row('none', w.was || w.t, opened(w.open).name))));
      if (!P.length || !F.length) box.append(el('p', '', 'There is more of it about. Some comes in on the tide, and some was put where nobody would look.')); // prettier-ignore
    },
    view(k) {
      if (!k) return;
      const id = k.slice(2);
      if (k[0] === 'f' && k[1] === '_') return find(FINDS.find((f) => f.id === id));
      if (k[0] === 'w') return body('wear' + id, (s) => { const q = new Squid(s); wear(q, id, 0); return q; }, { yaw: 0.2 }); // prettier-ignore
      if (k[0] === 'p')
        return thing('pin' + id, () => {
          const kit = new Kit();
          (THINGS[SHAPE[id] || id] || THINGS.pad)(kit, PAL.reeds);
          return kit.mesh();
        });
    },
    out: () => turns.forEach(clearTimeout),
  });
  const find = (f) =>
    thing(
      'find' + f.id,
      () => {
        const g = findMesh(f.id, mats(), FINDS.indexOf(f));
        g.scale.setScalar(2.2);
        return g;
      },
      { h: 1.0, wide: 2.4 },
    );
  // ================================================================ music
  const heard = () => TUNES.filter(([id, , , when]) => THEMES[id] && (notes.L.tune[id] || knows(when))),
    // what a save from before anybody was counting must have heard. A place, somebody, a page, or a number of hunts
    knows = (w) =>
      w === 1 || (typeof w === 'number' ? notes.all('hunt') >= w : w[0] === '@' ? PLACE(w.slice(1)) : w[0] === '#' ? notes.told(w.slice(1)) : notes.met(w)), // prettier-ignore
    PLACE = (id) => X.been(id);
  let on = null,
    loud = 0,
    beat = 0;
  const play = (id) => {
    X.lull();
    on = id;
    beat = 0;
    // one of them is somebody else's name as well
    c.A.music(MAP[id] && MAP[id] !== id ? Object.keys(MAP).find((k) => MAP[k] === id) : id, loud ? 2 : 0);
    if (loud) c.A.heat(0.8);
    [...document.querySelectorAll('#mn-b [data-k^=t_]')].forEach((b) =>
      b.setAttribute('aria-current', String(b.dataset.k === 't_' + id)),
    );
    const n = document.getElementById('lardplay');
    if (n) n.replaceWith(playing());
  };
  const step = (d) => {
    const L = heard(),
      i = L.findIndex(([id]) => id === on);
    play(L[(i + d + L.length) % L.length][0]);
    menu.look(dancer(on));
  };
  const playing = () => {
    const q = TUNES.find(([id]) => id === on),
      d = el('div', 'lardplay');
    d.id = 'lardplay';
    d.append(
      el('h3', '', q ? q[1] : 'Nothing yet'),
      el('p', 'mnote', q ? q[2] : 'Press one of them.'),
      menu.line(
        menu.btn('prev', 'Before', () => step(-1)),
        menu.btn('play', on ? 'From the top' : 'Play', () => (on ? play(on) : step(1))),
        menu.btn('next', 'Next', () => step(1)),
        menu.btn('loud', loud ? 'As it is at rest' : 'As it is in a fight', () => ((loud = loud ? 0 : 1), on ? play(on) : menu.draw())), // prettier-ignore
      ),
    );
    return d;
  };
  // whoever it belongs to nods along, and you dance
  const dancer = (id) => {
    const q = TUNES.find((o) => o[0] === id),
      who = q && q[3] && RIGS[q[3]] && notes.met(q[3]) ? q[3] : null,
      T = THEMES[id] || THEMES.title;
    return {
      ...body(
        'dance' + (who || ''),
        (sc) => {
          const you = new Squid(sc),
            r = who ? RIGS[who](sc) : null,
            o = { k: who, x: 1.9, z: -0.9, y: 0, a: 0, st: 'idle', t: 0, d: MASTERS[who] || {}, r: 0.7, hp: 1, max: 1, phase: 1, spawnT: 0, flash: 0, master: 1 }; // prettier-ignore
          c.dress(you);
          return {
            you,
            r,
            o,
            update(q, dt) {
              you.update(q, dt);
              if (r) (Object.assign(o, { a: q.a * 0.3, t: o.t + dt }), r.update(o, dt, 0.3));
            },
            dispose: () => (you.dispose(), r && r.dispose()),
          };
        },
        {
          h: who ? max(3, X.body(who).h) : 2.7,
          wide: who ? 7.2 : 3.6,
          act(q, t, r, dt) {
            const bpm = (THEMES[on] || T).bpm;
            q.x = who ? -1.5 : 0;
            if (c.still() || !on) return;
            const was = Math.floor(beat);
            beat += (dt * bpm) / 60;
            const n = Math.floor(beat);
            if (n !== was) {
              r.you.kick(n % 2 ? 2.6 : -2.6);
              if (r.r && r.r.kick) r.r.kick(n % 2 ? 1.6 : -1.6);
            }
            // side to side on the beat, round once in a while, and a flourish at the end of every fourth bar
            const u = beat * PI,
              bar = n % 16;
            q.x += 0.42 * sin(u / 2);
            q.z = 0.16 * sin(u);
            q.a += 0.4 * sin(u / 4) + (bar >= 12 ? (Math.min(1, (beat % 16) - 12) || 0) * 2 * PI : 0);
            q.y = 0.16 * Math.abs(sin(u));
            if (bar === 15)
              (Object.assign(q, { st: 'atk', combo: 2, c: { pre: 0.12, act: 0.12, rec: 0.3, a: 2.8, r: 2.6 } }), (q.t = ((beat % 1) * 60) / bpm)); // prettier-ignore
            else q.st = 'free';
          },
        },
      ),
    };
  };
  X.part('music', {
    name: 'Music',
    field: 'dusk',
    count: () => few(heard().length, 'tune'),
    sub: () => 'All that you have heard',
    face: () => 'you',
    body(box, m) {
      const L = heard();
      box.append(
        playing(),
        m.rows(
          ...L.map(([id, name, of]) => {
            const b = m.row('t_' + id, name, of, null, () => (play(id), menu.look(dancer(id))), { snd: 'none', first: id === (on || L[0][0]) }); // prettier-ignore
            b.setAttribute('aria-current', String(id === on));
            return b;
          }),
        ),
      );
    },
    view: () => (on ? dancer(on) : dancer(heard()[0][0])),
    foot: () => [
      ['tech', 'Next', () => step(1)],
      ['swap', 'The one before', () => step(-1)],
    ],
    out: () => ((on = null), X.quiet()),
  });
  X.heard = heard;
}
