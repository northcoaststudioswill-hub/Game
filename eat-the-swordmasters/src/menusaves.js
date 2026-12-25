// Three places to keep a game, and three of you standing in them: each as they were when they last came home. Whichever you are looking at comes to the front.
// What a save is, and everything that can go wrong with one, is shipsaves.js. This only shows it.
import { gist, fromText, SLOTS } from './shipsaves.js';
import { WHICH, span, ago } from './ship.js';
import { FLOORS } from './data.js';
import { mendLedger } from './save.js';
import { el } from './menu.js';
import { give } from './files.js';
import { Round, kit } from './frontset.js';
import { Squid } from './rigs.js';
import { orb } from './kit.js';
import { damp } from './gfx.js';
const { sin, cos, PI, atan2 } = Math,
  few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`,
  P = () => window.__ship;
// ------------------------------------------------------------ the three of them, on a thing that turns
class Three extends Round {
  constructor(c, stand) {
    super();
    Object.assign(this, { c, stand, at: 0, yaw: null, L: [] });
    this.rings = [0, 1, 2].map(() => {
      // where somebody could stand
      const m = kit((k) => { for (let i = 0; i < 16; i++) k.add(orb(6, 4), 0x1b0d2b, { p: [0.95 * sin(i * PI / 8), 0.02, 0.95 * cos(i * PI / 8)], s: [0.09, 0.03, 0.09], glow: 1 }); }); // prettier-ignore
      this.g.add(m);
      return m;
    });
  }
  // S: shipsaves.js. Dresses whoever is there
  fill(S) {
    this.empty();
    this.L = [0, 1, 2].map((n) => {
      const s = S.read(n);
      if (!gist(s)) return null;
      const r = new Squid(this.stand.scene);
      this.c.dressAs(r, mendLedger(s.led), this.c.mendRun(s.run));
      return { r, o: { x: 0, z: 0, y: 0, a: 0, st: 'free', t: 0, combo: 0, flash: 0, low: 0 } };
    });
  }
  empty() {
    this.L.forEach((q) => q && q.r.dispose());
    this.L = [];
  }
  out() {
    this.empty();
  }
  tick(dt, t) {
    const T = PI * 2,
      want = (-this.at * T) / 3;
    if (this.yaw == null) this.yaw = want;
    this.yaw += atan2(sin(want - this.yaw), cos(want - this.yaw)) * (this.c.still() ? 1 : 1 - Math.exp(-7 * dt));
    for (let n = 0; n < 3; n++) {
      const a = this.yaw + (n * T) / 3,
        x = sin(a) * 2.5,
        z = cos(a) * 2.5 - 1.1,
        q = this.L[n];
      this.rings[n].position.set(x, 0.01, z);
      this.rings[n].visible = !q;
      if (!q) continue;
      const o = q.o,
        me = n === this.at;
      Object.assign(o, { x, z, a: (me ? this.stand.yaw : x * -0.16) + (this.c.still() ? 0 : 0.06 * sin(t * 0.8 + n)) });
      o.t += dt;
      // whoever is not being looked at sits down and waits
      o.low = damp(o.low, me ? 0 : 0.42, 5, dt);
      q.r.update(o, dt, 0.3);
    }
  }
}
export function savesScreen(F) {
  const { c, menu } = F,
    S = P().saves;
  let set = null,
    sel = 0;
  const moved = (n) => {
    c.A.play('ok');
    if (n === S.slot) return again();
    if (set) set.fill(S);
    sel = n;
    menu.draw();
  };
  const again = () => {
    menu.going = 1;
    c.ship.again();
  };
  const play = (n) => {
    if (n === S.slot) return menu.shut('title');
    S.choose(n);
    again();
  };
  const open = (mode, n) => menu.open('saves', { mode, n });
  const says = (g) => [
    g.run ? (g.run.road ? 'Along the coast' : `In the middle of ${(FLOORS[g.run.floor] || FLOORS[0]).name.replace(/^The /, 'the ')}`) : 'At home on the shore', // prettier-ignore
    [few(g.ate, 'master') + ' eaten', `${g.spared} spared`, g.ends ? few(g.ends, 'ending') : '', g.marks ? few(g.marks, 'mark') : ''].filter(Boolean).join(', '), // prettier-ignore
    [g.t >= 60 ? `${span(g.t)} played` : '', g.at ? `last here ${ago(g.at)}` : ''].filter(Boolean).join(', ') ||
      'Older than the clock',
  ];
  // ---- the list of them, and what can be done with whichever is open
  const list = (box) => {
    const L = el('div', 'frv');
    for (let n = 0; n < SLOTS; n++) {
      const g = S.gist(n),
        b = el('button', 'slot'),
        h = el('div'),
        me = n === S.slot,
        on = n === sel;
      h.append(el('b', '', g ? `Hunt ${Math.max(1, g.hunts)}` : 'Nobody yet'), el('em', '', me ? 'You are here' : WHICH[n]));
      b.append(h);
      if (g) says(g).forEach((t) => b.append(el('span', '', t)));
      else b.append(el('span', '', 'Somewhere to begin again, or for somebody else.'));
      menu.bind(b, 's' + n, () => (on && !me ? play(n) : ((sel = n), b.focus({ preventScroll: true }), menu.draw())), { on, first: on }); // prettier-ignore
      L.append(b);
      if (on) L.append(acts(n, g, me));
    }
    box.append(L);
  };
  const acts = (n, g, here) => {
    const bak = S.back(n),
      go = menu.btn('go', here ? (g ? 'Carry on as this one' : 'Begin here') : g ? 'Play this one' : 'Begin here', () => play(n), { id: 'sv-go', snd: 'ok' }), // prettier-ignore
      A = [go];
    if (g) A.push(menu.btn('out', 'Copy it out', () => open('out', n), { id: 'sv-out', c: 'alt' }));
    A.push(menu.btn('in', 'Bring one in', () => open('in', n), { id: 'sv-in', c: 'alt' }));
    // only when it is not simply the same thing
    if (bak) {
      const t = !g ? 'Fetch it back' : bak.gone ? 'Put back what was here' : `Back to ${ago(bak.at)}`;
      A.push(menu.btn('bak', t, () => menu.ask(t + '?', g ? 'What is here now goes where that was, so you can change your mind.' : 'It is still where it was put.', t, 'Leave it', () => (S.restore(n, bak.which), moved(n))), { id: 'sv-bak', c: 'alt' })); // prettier-ignore
    }
    if (g) A.push(menu.btn('no', 'Empty it', () => menu.ask(`Empty ${WHICH[n].toLowerCase()}?`, `${says(g)[1]}. A copy is kept until something else is copied there.`, 'Empty it', 'Keep it', () => (S.clear(n), moved(n))), { id: 'sv-no', c: 'alt' })); // prettier-ignore
    return Object.assign(menu.line(...A), { id: 'sv-a' });
  };
  // ---- out, as one long word
  const out = async (box, n) => {
    const t = el('textarea'),
      ms = el('p', '', 'This is all of it, as one long word. Keep it in a note, or send it to yourself.'),
      cp = menu.btn('cp', 'Copy', async () => {
        const ok = await P().copy(t.value, t);
        ms.textContent = ok
          ? 'Copied. On the other machine: Saves, then Bring one in.'
          : 'This window will not copy by itself. It is all selected: copy it the way you usually would.';
        if (!ok) t.select();
        c.say(ms.textContent);
      }, { id: 'sv-cp', snd: 'ok', first: 1 }), // prettier-ignore
      fl = menu.btn('file', 'Save a file', async () => {
        const name = `eat-the-swordmasters-${n + 1}.txt`,
          r = await give(name, t.value, 'The text above is the same thing: copy it, and keep it in a note.');
        if (r !== null) return c.say((ms.textContent = r || 'You have it. Put it somewhere you will find it.'));
        // some windows quietly refuse to hand over files, and do not say so
        const a = el('a');
        a.href = URL.createObjectURL(new Blob([t.value], { type: 'text/plain' }));
        a.download = name;
        document.body.append(a);
        a.click();
        setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 4000);
        ms.textContent = 'If a file did not arrive, this window is not allowed to give you one. The text above is the same thing.';
      }, { c: 'alt' }); // prettier-ignore
    t.readOnly = true;
    t.setAttribute('aria-label', 'Your save, as text');
    t.onfocus = () => t.select();
    ms.setAttribute('role', 'status');
    box.append(t, ms, menu.line(cp, fl), el('p', '', 'Fights you kept are in it. Pictures on the line are not: they are too big. Neither are the options, which belong to this machine.')); // prettier-ignore
    t.value = await S.text(n);
  };
  // ---- and in again
  const into = (box, n) => {
    const t = el('textarea'),
      ms = el(
        'p',
        '',
        `It will go in ${WHICH[n].toLowerCase()} place.${S.gist(n) ? ' What is there now can be fetched back afterwards.' : ''}`,
      ),
      file = Object.assign(el('input'), { type: 'file', accept: '.txt,text/plain,application/json' });
    let got = null;
    const look = async () => {
      const v = t.value,
        o = await fromText(v);
      if (t.value !== v) return;
      const g = !o.err && gist(o.save);
      got = g ? o : null;
      go.disabled = !got;
      ms.textContent = g
        ? `That is hunt ${Math.max(1, g.hunts)}. ${few(g.ate, 'master')} eaten, ${g.spared} spared, ${few(g.ends, 'ending')}${g.t >= 60 ? `, ${span(g.t)}` : ''}${o.at ? `, copied out ${ago(o.at)}` : ''}.`
        : o.err
          ? P().why[o.err]
          : 'That one has nothing in it.';
      c.say(ms.textContent);
    };
    const go = menu.btn('put', 'Put it here', () => {
      if (!got) return look();
      S.bring(n, got);
      menu.stack.pop(); // and not back to this
      if (!menu.stack.length) menu.stack.push({ id: 'saves', arg: undefined, tab: null });
      moved(n);
    }, { id: 'sv-put', snd: 'ok' }); // prettier-ignore
    go.disabled = true;
    t.placeholder =
      c.I.device === 'pad'
        ? 'Press this to paste it, or to spell it. It starts with EATS1.'
        : 'Paste it here. It starts with EATS1.';
    t.setAttribute('aria-label', 'A save, as text');
    t.setAttribute('autocapitalize', 'off');
    t.spellcheck = false;
    t.oninput = look;
    t.dataset.first = 1;
    ms.setAttribute('role', 'status');
    file.tabIndex = -1;
    file.setAttribute('aria-label', 'A save, as a file');
    file.onchange = async () => {
      if (file.files[0]) ((t.value = await file.files[0].text()), look());
    };
    box.append(
      t,
      ms,
      menu.line(
        go,
        menu.btn('choose', 'Choose a file', () => (c.I.device === 'pad' ? (ms.textContent = 'Files belong to the browser, and it only opens them for a mouse or a key. Press this with one of those.') : file.click()), { c: 'alt' }), // prettier-ignore
        file,
      ),
    );
  };
  return {
    name: (a) => (a && a.mode === 'out' ? 'Copy it out' : a && a.mode === 'in' ? 'Bring one in' : 'Three of you'),
    sub: (tab, a) => (a && a.mode ? WHICH[a.n ?? S.slot] : ''),
    field: () => ['sea', 'rose', 'dusk'][sel],
    out(a) {
      if (a && a.mode) return; // the list is still underneath
      if (set) set.out();
      sel = S.slot;
    },
    view(k) {
      set = set || new Three(c, menu.stand);
      if (!set.L.length) set.fill(S);
      if (/^s\d$/.test(k || '')) set.at = +k[1];
      else set.at = sel;
      menu.stand.field(['sea', 'rose', 'dusk'][set.at]);
      return { who: null, key: 'three', h: 2.7, wide: 4.2, set };
    },
    body(box, tab, a) {
      c.ship.flush();
      const m = a && a.mode;
      if (m) sel = a.n ?? S.slot;
      else if (!set || !set.L.length) sel = S.slot;
      if (!S.ok || S.full)
        box.append(
          el('p', 'frn', S.ok ? 'There is no room left on this machine. Copy out anything you would mind losing.' : 'This window will not keep anything once it is closed. Text you copy out will still be good tomorrow.'), // prettier-ignore
        );
      const x = el('div', 'frx');
      x.id = m ? 'sv-x' : 'sv-l';
      box.append(x);
      m === 'out' ? out(x, sel) : m === 'in' ? into(x, sel) : list(x);
    },
  };
}
