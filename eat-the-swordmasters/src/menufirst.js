// Three small things before the very first game: what is in your hands, how loud it is, and how it is to be read. Each can be gone past at once, and it is never asked again
// (frontFirst in the save says so). The one on the stand does whatever you press.
import { BLADES } from './data.js';
import { el } from './menu.js';
import { Round } from './frontset.js';
const { sin, cos, max, min, hypot, atan2 } = Math;
const ACTS = [
  ['move', 'Walk', ''],
  ['atk', 'Cut', 'It is the only one you know.'],
  ['guard', 'Parry', 'What glints gold, as it lands.'],
  ['dash', 'Dash', 'Out of the way of anything red.'],
  ['tech', 'Art', 'You have not eaten anybody yet. It will come.'],
];
export function firstScreen(F) {
  const { c, menu } = F,
    { I, A } = c;
  let set = null,
    lit = {},
    doing = null,
    at = [0, 0],
    n = 0,
    said = 0;
  const step = () => (menu.top && menu.top.arg && menu.top.arg.n) || 0,
    full = () => ACTS.every(([a]) => lit[a]);
  const go = (d = 1) => {
    const s = step() + d;
    if (s > 2) return done();
    menu.top.arg = { n: s };
    menu.top.k = null;
    menu.turnTo();
  };
  const done = () => {
    c.store.set({ frontFirst: 1 });
    F.leave(() => c.begin());
  };
  // ---- somebody pressed something. It lights, and they do it
  const press = (a) => {
    if (!menu.on || menu.d.id !== 'first' || step()) return;
    const was = lit[a];
    lit[a] = 1;
    const r = document.querySelector(`[data-act=${a}]`);
    if (r) {
      r.classList.add('lit');
      r.classList.remove('now');
      void r.offsetWidth;
      r.classList.add('now');
    }
    if (a !== 'move') act(a);
    if (!was && full()) {
      A.play('ok');
      const p = document.getElementById('fr-all');
      if (p) p.textContent = 'That is all of it.';
      c.say('That is all of it.');
    }
  };
  const act = (a) => {
    doing = { a, t: 0, fresh: 1 };
    A.play(
      { atk: 'swing', guard: 'parry', dash: 'dash', tech: 'charge' }[a],
      a === 'atk' ? { w: 'drowned', n: n % 3 } : { n: 1 },
    );
  };
  const tick = (o, t, dt, rig) => {
    const k = set.kata;
    k.sm.update(dt, 1);
    k.fx.update(dt);
    const [mx, mz] = at,
      l = hypot(mx, mz),
      still = c.still();
    o.x = max(-1.5, min(1.5, (o.x || 0) + mx * dt * 5));
    o.z = max(-1.2, min(1.2, (o.z || 0) + mz * dt * 5));
    if (l < 0.1 && !still) ((o.x *= Math.exp(-dt * 0.8)), (o.z *= Math.exp(-dt * 0.8)));
    if (l > 0.1) tick.a = atan2(mx, mz);
    else if (!doing) tick.a = (tick.a || 0) + (menu.stand.yaw - (tick.a || 0)) * min(1, dt * 3);
    o.a = tick.a ?? menu.stand.yaw;
    o.st = 'free';
    if (!doing) return;
    doing.t += dt;
    const T = BLADES.drowned.combo;
    if (doing.a === 'atk') {
      const b = T[n % 3];
      if (doing.fresh) k.i = n % 3;
      if (doing.fresh) k.swing(o, b, rig);
      doing.fresh = 0;
      if (doing.t > b.pre + b.act + b.rec) return void ((doing = null), n++);
      Object.assign(o, { st: 'atk', c: b, combo: n % 3, t: doing.t });
    } else if (doing.a === 'guard') {
      if (doing.fresh) k.fx.ring(o.x, o.z, 0.3, 1.7, 0.35, 0xffc400, 0.25);
      doing.fresh = 0;
      if (doing.t > 0.5) return void (doing = null);
      Object.assign(o, { st: 'guard', t: doing.t });
    } else if (doing.a === 'dash') {
      if (doing.t > 0.22) return void (doing = null);
      o.x = max(-1.8, min(1.8, o.x + sin(o.a) * dt * 13));
      o.z = max(-1.4, min(1.4, o.z + cos(o.a) * dt * 13));
      Object.assign(o, { st: 'dash', t: doing.t });
    } else {
      if (doing.fresh) k.fx.burst(o.x, 1.4, o.z, 14, 0, 6.28, 4, 0xff5fa8, { up: 5, s: 0.1 });
      doing.fresh = 0;
      if (doing.t > 0.4) return void (doing = null);
      Object.assign(o, { st: 'cast', t: doing.t });
    }
  };
  // ---- the three pages
  const hands = (box) => {
    const dev = I.device,
      L = I.LABEL[dev],
      g = el('div', 'fra');
    for (const [a, name, why] of ACTS) {
      const r = el('div', 'fre' + (lit[a] ? ' lit' : ''));
      r.dataset.act = a;
      if (dev === 'touch') {
        const b = el('button', 'frt ' + a, a === 'move' ? '' : name);
        b.setAttribute('aria-label', name);
        b.tabIndex = -1;
        if (a === 'move') stick(b);
        else b.addEventListener('pointerdown', (e) => (e.preventDefault(), A.start(), press(a)));
        r.append(b);
      } else r.append(el('kbd', '', L[a] || ''));
      const t = el('div');
      t.append(el('b', '', name), el('span', '', why || (dev === 'touch' ? L.move : '')));
      r.append(t);
      g.append(r);
    }
    box.append(
      el('p', '', dev === 'touch' ? 'Try them.' : 'Try them. Nobody is looking.'),
      g,
      Object.assign(el('p', 'mnote', full() ? 'That is all of it.' : ''), { id: 'fr-all' }),
    );
  };
  // the thumb that walks
  const stick = (b) => {
    const i = el('i');
    let o = null;
    b.append(i);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      A.start();
      o = [e.clientX, e.clientY];
      I.holdOn(b, e.pointerId);
    });
    b.addEventListener('pointermove', (e) => {
      if (!o) return;
      const x = e.clientX - o[0],
        y = e.clientY - o[1],
        l = hypot(x, y) || 1,
        m = min(1, l / 34);
      tick.thumb = [(x / l) * m, (y / l) * m];
      i.style.transform = `translate(${(x / l) * m * 20}px,${(y / l) * m * 20}px)`;
      if (m > 0.5) press('move');
    });
    const up = () => ((o = null), (tick.thumb = null), (i.style.transform = ''));
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  };
  const loud = (box) => {
    const row = (k, name, why, hear) => {
      const r = el('label', 'frl'),
        i = Object.assign(el('input'), { type: 'range', min: 0, max: 1, step: 0.1, value: c.opt[k] }),
        o = el('output', '', Math.round(c.opt[k] * 100) + '%');
      i.dataset.k = 'v_' + k;
      i.oninput = () => {
        c.opt[k] = +i.value;
        o.textContent = Math.round(c.opt[k] * 100) + '%';
        c.saveOpt();
        A.start();
        hear();
      };
      r.append(el('b', '', name), i, o, el('span', '', why));
      return r;
    };
    const ln = el('p', 'frh');
    box.append(
      row('music', 'Music', 'You can hear it now.', () => {}),
      row('sfx', 'Blows', 'It cuts every time you move this.', () => act('atk')),
      row('voice', 'People', 'Somebody will say something.', () => {
        const T = ['Is that loud enough for you?', 'I can go up. I can go down.', 'People tell me to speak up.'];
        c.tale.tell([{ el: ln, who: 'toad', text: T[said++ % 3] }], () => 0);
      }),
      ln,
    );
  };
  const looks = (box) => {
    const row = (t, k, L, why) => {
      const g = el('div', 'frc');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', t);
      for (const [v, name] of L) g.append(menu.bind(el('button', 'frk', name), k + '_' + v, () => ((c.opt[k] = v), c.saveOpt(), menu.draw()), { on: k === 'still' ? +c.still() === v : c.opt[k] === v })); // prettier-ignore
      box.append(menu.h(t), g, el('p', 'mnote', why));
    };
    row('Letters', 'text', [[1, 'As they are'], [1.18, 'Bigger'], [1.36, 'Biggest']], 'You are reading them now.'); // prettier-ignore
    row('Movement', 'still', [[0, 'All of it'], [1, 'Less']], 'Less: nothing shakes, slides or flickers.'); // prettier-ignore
    if (I.device === 'touch')
      row('Your thumbs', 'hand', [['right', 'Fight with the right'], ['left', 'With the left'], ['one', 'One thumb']], 'One thumb: tap to cut or parry, flick to dash.'); // prettier-ignore
    box.append(el('p', 'mnote', 'There is a good deal more of this in Options.'));
  };
  return {
    press,
    name: () => ['In your hands', 'How loud', 'How it looks'][step()],
    sub: () => `${step() + 1} of 3`,
    field: () => ['sea', 'rose', 'sun'][step()],
    back() {
      if (!step()) return false;
      go(-1);
      return true;
    },
    out() {
      lit = {};
      doing = null;
      at = [0, 0];
    },
    view() {
      set = set || new Round();
      set.tick = () => 0;
      return { who: 'you', blade: 'drowned', key: 'first', h: 2.8, wide: 3.6, yaw: 0.4, set, tick };
    },
    body(box) {
      const s = step(),
        dev = I.device,
        ready = s
          ? ''
          : dev === 'kb'
            ? 'Enter, when you are ready'
            : dev === 'pad'
              ? `${I.LABEL.pad.pause} when you are ready`
              : '';
      const top = el('div', 'frgo');
      top.append(menu.word('next', s === 2 ? 'Into the water' : 'Go on', () => go(1), { small: ready, first: 1, id: 'fr-next' }));
      box.append(top);
      [hands, loud, looks][s](box);
      box.append(menu.line(menu.btn('skip', 'Skip all of this', done, { c: 'alt', id: 'fr-skip' })));
    },
    // every frame, before the menu has seen it. While the page is about buttons, they are only buttons
    frame(i) {
      const dev = I.device;
      if (this.dev && this.dev !== dev) menu.draw();
      this.dev = dev;
      if (step()) return void (at = [0, 0]);
      at = dev === 'touch' ? tick.thumb || [0, 0] : [i.mx, i.mz];
      const all = full();
      if (dev !== 'touch' && (hypot(...at) > 0.4 || i.nav)) press('move');
      if (i.atk) press('atk');
      if (i.guardP) press('guard');
      if (i.dash) press('dash');
      if (i.tech) press('tech');
      if (dev === 'pad' && i.pause && !i.back) {
        i.pause = false;
        return go(1);
      }
      if (dev === 'pad' && !all) i.back = i.pause = false;
      if (!all) ((i.nav = null), (i.ok = false));
      i.tab = 0;
      i.key = null;
    },
    // a mouse is hands as well
    mouse(e) {
      if (e.pointerType !== 'mouse' || e.target.id !== 'mn-win') return;
      for (const a of ['atk', 'guard', 'dash', 'tech']) if (I.binds.kb[a].includes('Mouse' + e.button)) press(a);
    },
  };
}
