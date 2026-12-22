// The screens for what lasts: coming home, what you want, what you wear, and the moment something you wanted happens.
// The rules are in growth.js, the words in wants.js and longtalk.js, the shapes in keepsakes.js. main.js calls in at a dozen places,
// all of them named here: ready, arm, event, tick, gate, look, over, back, arrived, pause, larder.
import * as Grow from './growth.js';
import * as Keep from './keepsakes.js';
import * as D from './deeds.js';
import { WAYS, WANTS, FINDS, PLACES } from './wants.js';
import { PELL } from './longtalk.js';
import { MASTERS, TECHS, LESSONS } from './data.js';
import { INKCOL } from './rigs.js';
import { context } from './shoretalk.js';
const $ = (id) => document.getElementById(id);
const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
const LEADS = {
  way: 'Leads to a new way to set out',
  mut: 'Leads to something new that can grow in you',
  stranger: 'Leads to somebody new on the stair',
  shore: 'Leads to something new on the shore',
  wear: 'Leads to something to wear',
};
const hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');

export class Home {
  // d: store, led, setLed, show, panel, shore (a function), sim, you, undress (a fresh body), audio, fx, float, say, still
  constructor(d) {
    Object.assign(this, d);
    this.hunt = null;
    this.queue = [];
    $('cm-go').onclick = () => this.skip();
    $('came').addEventListener('click', (e) => e.target.id !== 'cm-go' && this.skip());
    $('wt-b').onclick = $('wr-b').onclick = () => this.shut();
    $('wr-all').onclick = () => this.setWorn(this.parts().slice());
    $('wr-none').onclick = () => this.setWorn([]);
    $('wr-auto').onclick = () => this.setWorn(null);
  }
  // ------------------------------------------------------------ the record
  get g() {
    if (!this._g) {
      const led = this.led(),
        s = this.store.get();
      this._g = led.grow || Grow.begin(led, { shore: this.shore().S, ends: s.ends || {} });
      if (s.led) this.save(); // somebody who has not done anything yet has nothing to keep
    }
    return this._g;
  }
  save() {
    this.setLed({ grow: this._g });
  }
  c(run = this.run) {
    return Grow.context(this.g, this.led(), {
      run,
      sim: this.sim(),
      shore: this.shore().S,
      ends: this.store.get().ends || {},
    });
  }
  // ------------------------------------------------------------ during a hunt
  // a new one, before anything has read it
  ready(run) {
    Grow.ready(run, this.g, this.led(), this.shore().S);
  }
  // every time there is a new Sim to play it in
  arm(run, first) {
    this.run = run;
    if (first) Grow.outfit(this.sim(), run);
    this.hunt = new Grow.Hunt(run, this.sim());
    this.life = this.led().deeds || {};
    this.c0 = null;
    document.body.dataset.way = run.way || 'plain';
    if (run.way === 'shrimp') Keep.wear(this.you(), 'shrimp');
  }
  // what the banner says as you set out
  intro() {
    const r = this.run;
    if (!r || !r.way || r.way === 'plain') return null;
    return [
      WAYS[r.way].name,
      r.way === 'meal' ? `You still have ${TECHS[r.meal].name}` : r.way === 'walked' ? `${MASTERS[r.walk].name} came as far as the step` : WAYS[r.way].note,
    ];
  } // prettier-ignore
  event(v) {
    const H = this.hunt;
    if (!H) return;
    H.on(v);
    const p = this.sim().p;
    if (v.k === 'friend') {
      this.audio.play('ward');
      this.audio.play('pop');
      this.fx.burst(p.x, 1.5, p.z, 16, v.a, 3, 7, 0xff9f86, { up: 7, s: 0.11 });
      this.float('it got that one', p.x, p.z, 'good');
    } else if (v.k === 'paid') this.float(`paid ${v.n}`, v.e.x, v.e.z, 'good');
    else if (v.k === 'roar') {
      this.audio.play('gong');
      this.fx.ring(p.x, p.z, 0.4, 5.6, 0.45, 0xff5fa8, 0.7);
    } else if (v.k === 'hatch') {
      this.audio.play('heal');
      this.float('it hatched', p.x, p.z, 'good');
    } else if (v.k === 'bite' && p.mut.crowd) this.fx.ring(p.x, p.z, 0.4, 4.4, 0.35, 0xffc400, 0.6);
    if (WATCH.has(v.k)) this.look();
  }
  tick(dt) {
    const H = this.hunt;
    if (!H) return;
    H.tick();
    const y = this.you();
    if (y.shrimp) y.shrimp.visible = !H.F.friend || H.over;
    void dt;
  }
  gate(i) {
    const p = this.sim().p,
      no = this.run && Grow.gate(this.run, i);
    if (!no) return;
    this.audio.play('empty');
    this.float(no === 'dash' ? 'planted' : 'nothing to parry with', p.x, p.z, 'dim');
  }
  // has anything you wanted just happened?
  look() {
    if (!this.has('wants')) return;
    const out = Grow.check(this.g, this.c());
    if (!out.length) return;
    this.save();
    this.queue.push(...out);
    this.nudge();
  }
  nudge() {
    if (this.busy || !this.queue.length) return;
    const m = this.queue.shift(),
      e = $('fed');
    this.busy = 1;
    e.querySelector('b').textContent = m.text;
    e.querySelector('span').textContent = `${m.open.head}: ${m.open.name}`;
    e.className = '';
    void e.offsetWidth;
    e.className = 'on';
    this.audio.sting('spare');
    const p = this.sim().p;
    this.fx.ring(p.x, p.z, 0.3, 2.6, 0.5, 0xffc400, 0.7);
    this.say(`You wanted that. ${m.text}. ${m.open.head}.`);
    clearTimeout(this.tm);
    this.tm = setTimeout(() => {
      e.className = '';
      this.tm = setTimeout(() => {
        this.busy = 0;
        this.nudge();
      }, 350);
    }, 3600);
  }
  quiet() {
    clearTimeout(this.tm);
    this.queue = [];
    this.busy = 0;
    $('fed').className = '';
  }
  chose(k, eat) {
    Grow.chose(this.g, k, eat);
    this.save();
    this.look();
  }
  // a hunt is over for good; its deeds are about to go into the lifetime record
  over(r, how) {
    this.life = this.led().deeds || {};
    Grow.finished(r, how);
  }
  // ------------------------------------------------------------ coming home
  // before the shore is built. o.from: 'left' | 'end' | 'new'. Gives back what to show, or nothing if there is nothing to tell
  back(r, o) {
    this.quiet();
    this.hunt = null;
    delete document.body.dataset.way;
    const g = this.g;
    if (!Grow.worth(r) || (r.home && D.get(r.deeds, 'kill') === r.home)) return null;
    const t = Grow.arrive(g, this.led(), r, {
      shore: this.shore().S,
      ends: this.store.get().ends || {},
      life: this.life,
      shy: !this.has('wants'),
      sea: this.has('finds'),
      left: o.from !== 'end',
    });
    // a hunt you can still go back to remembers that it has been home
    r.home = D.get(r.deeds, 'kill') || 1;
    const run = this.store.get().run;
    if (run && !r.over) this.store.set({ run: { ...run, home: r.home, fed: r.fed, deeds: r.deeds, by: r.by, fell: r.fell } });
    this.run = null;
    this.save();
    return t;
  }
  // and once it is there, and you are standing in it
  arrived(t) {
    const sh = this.shore(),
      p = this.sim().p;
    const box = $('cm-l'),
      side = $('cm-r');
    // up out of the wet, looking at what you have got
    p.x = 1.3;
    p.z = sh.tall ? 8.6 : 4.5;
    p.a = 0;
    this.lay(sh, t, p);
    const L = [],
      R = [],
      plate = (to, c, ...kids) => {
        const e = el('div', 'pl ' + c);
        e.append(...kids);
        to.push(e);
        return e;
      };
    // what happened, one thing about it, and one thing on the other side: the best of what you got, or what you are after next
    const M = t.met.filter((m) => !m.old),
      O = t.met.filter((m) => m.old);
    [...t.what.slice(0, 1), ...t.well.slice(0, 1)].forEach((s, i) => plate(L, i ? 'say w2' : 'say', el('p', '', s)));
    if (M.length) {
      const m = M[0];
      plate(
        R,
        'met',
        el('small', '', m.odd ? 'You had not known you wanted this' : 'You wanted this'),
        el('p', '', m.text),
        el('small', 'nu', m.open.head),
        el('b', '', m.open.name),
        el('p', 'ds', m.open.desc),
      );
      if (M.length > 1)
        plate(
          R,
          'say',
          el('p', '', `And ${M.length === 2 ? 'one more thing' : M.length - 1 + ' more things'} you wanted. Have a look round.`),
        );
    } else if (O.length)
      plate(R, 'met', el('small', '', 'Before you thought to count'), el('p', '', `You had already done ${O.length} ${O.length === 1 ? 'thing' : 'things'} worth wanting. Have a look round.`)); // prettier-ignore
    else if (t.find)
      plate(R, 'find', el('small', '', 'The sea brought something in'), el('b', '', t.find.name), el('p', '', t.find.note));
    else if (t.want.length && this.has('wants')) {
      const w = t.want[0],
        e = plate(R, 'want', el('small', '', 'What you want next'), el('b', '', w.text));
      if (w.n[1] > 1) e.append(this.pips(w.n));
    } else if (t.best) plate(R, 'best', el('p', '', t.best));
    $('cm-t').textContent = t.title;
    box.replaceChildren(...L);
    side.replaceChildren(...R);
    $('came').className = 'panel';
    [...L, ...R].forEach((e, i) => (e.style.animationDelay = (0.35 + i * 0.32).toFixed(2) + 's'));
    this.left = this.still() ? 0 : 0.35 + (L.length + R.length) * 0.32;
    this.shown = performance.now();
    $('sh-name').className = ''; // the place can say its name once you have looked up
    sh.nameT = 0;
    this.show('came');
    this.trim();
    this.say([t.title, ...t.what, ...t.well].join(' '));
    sh.close = p;
  }
  // a big hunt on a small screen: say the least important things least
  trim() {
    const all = (q) => [...$('came').querySelectorAll(q)],
      over = () => {
        const a = $('cm-t').offsetTop,
          go = $('cm-go'),
          low = Math.max(...all('.pl').map((e) => e.offsetTop + e.offsetHeight));
        return a < 4 || go.offsetTop + go.offsetHeight > innerHeight - 6 || low > innerHeight - 6;
      };
    for (const q of [
      '.ds',
      '.w2',
      '.find p',
      '.met:nth-of-type(n+2) .nu,.met:nth-of-type(n+2) b',
      '.best',
      '#cm-l .say:nth-of-type(n+2)',
      '.met:nth-of-type(n+2)',
    ]) {
      if (!over()) return;
      all(q).forEach((e) => (e.style.display = 'none'));
    }
  }
  // everybody you ate and everybody you did not, set down on the sand one at a time
  lay(sh, t, p) {
    const L = t.who.map((q) => [q.k, q.how]);
    if (t.find) L.push([t.find.id, 'find']);
    const n = L.length;
    L.forEach(([k, how], i) => {
      const g = how === 'find' ? Keep.findMesh(k, sh.M) : Keep.token(sh, k, how),
        a = (i - (n - 1) / 2) * (sh.tall ? 0.5 : 0.46),
        d = sh.tall ? 1.7 : 1.9;
      const x = p.x + Math.sin(a) * d * 1.15,
        z = p.z + Math.cos(a) * d * 0.72;
      g.position.set(x, 9, z);
      g.scale.setScalar(how === 'find' ? 1.35 : 1);
      sh.g.add(g);
      let v = 0,
        w = 0.35 + i * 0.22,
        down = false;
      sh.run.push((_, dt) => {
        if (down || (w -= dt) > 0) return;
        v += 44 * dt;
        g.position.y -= v * dt;
        if (g.position.y > 0) return;
        g.position.y = 0;
        down = true;
        this.audio.play(how === 'ate' ? 'block' : 'ui');
        this.fx.burst(x, 0.1, z, 7, 0, Math.PI * 2, 2, sh.P.line, { up: 2.4, s: 0.09, T: 0.45 });
      });
    });
  }
  skip() {
    if (this.panel() !== 'came') return;
    const c = $('came'),
      done = performance.now() - this.shown > this.left * 1000 + 300;
    if (performance.now() - this.shown < 250) return;
    if (!done && !c.classList.contains('all')) {
      c.classList.add('all');
      return;
    }
    this.audio.play('ui');
    this.shut();
  }
  shut() {
    const sh = this.shore();
    if (this.redraw) {
      this.redraw = 0;
      sh.build(); // different charms on the string
    }
    if (this.panel() === 'came') {
      $('sh-name').className = 'on';
      sh.nameT = 3;
    }
    this.show(null);
    sh.close = null;
    sh.hold = 0.3;
    if (this.worn) {
      this.worn = 0;
      sh.fresh();
    }
    // somebody who turned the phone while they were reading
    if (sh.on && sh.tall !== sh.cam.aspect < 0.95) sh.build();
  }
  pips([a, b]) {
    const e = el('i', 'pips');
    if (b <= 12) for (let i = 0; i < b; i++) e.append(el('u', i < a ? 'on' : ''));
    else {
      const u = el('u', 'bar');
      u.style.setProperty('--v', a / b);
      e.append(u);
    }
    e.append(el('span', '', `${a} of ${b}`));
    return e;
  }
  // ------------------------------------------------------------ what you want
  wants(c = this.c(this.run)) {
    return this.g.want.map((w) => ({
      id: w.id,
      text: Grow.textOf(w),
      n: Grow.progress(c, w),
      who: Grow.asker(c, w),
      voice: Grow.voice(c, w),
      lead: LEADS[Grow.WANT[w.id].open.split(':')[0]],
    }));
  }
  showWants(at) {
    const c = this.c(null),
      n = Object.keys(this.g.met).length;
    $('wt-n').textContent = n ? `${n} of ${WANTS.length} so far` : '';
    $('wt-l').replaceChildren(
      ...this.wants(c).map((q, i) => {
        const e = el('div', 'wn');
        e.style.setProperty('--w', hex(q.who ? INKCOL[q.who] : 0x7a3bd0));
        const b = el('button', 'later', 'Not now');
        b.setAttribute('aria-label', `Not now: ${q.text}`);
        b.onclick = () => {
          const got = Grow.letGo(this.g, this.c(null), q.id);
          this.audio.play('ui');
          this.save();
          this.redraw = 1;
          this.showWants(i);
          void got;
        };
        e.append(el('small', '', q.who ? MASTERS[q.who].name + ' asked' : 'You'), el('b', '', q.text));
        if (q.n[1] > 1 && q.n[0]) e.append(this.pips(q.n));
        e.append(el('p', '', q.voice), el('em', '', q.lead), b);
        return e;
      }),
    );
    if (!this.g.want.length)
      $('wt-l').replaceChildren(el('p', 'wn', 'Nothing. You look for it, out of habit, and it is not there. You feel tall.'));
    this.show('wants', at == null ? '#wt-b' : `.wn:nth-child(${at + 1}) .later`);
  }
  // ------------------------------------------------------------ setting out
  ways() {
    const L = Grow.waysOf(this.g);
    return L.length > 1 ? L : ['plain'];
  }
  wayDesc(k) {
    const led = this.led();
    if (k === 'meal') return `${TECHS[Grow.lastMeal(this.g, led)].name}, three charges, and only 70 health.`;
    if (k === 'walked') {
      const w = Grow.walker(this.shore().S, led);
      return w ? `With ${MASTERS[w].name.replace(/^The /, 'the ')}, as far as the step. You start with ${LESSONS[w].name}, but can only hold one charge.` : 'There is nobody here to walk with you.'; // prettier-ignore
    }
    return WAYS[k].desc;
  }
  setWay(k) {
    if (k === 'walked' && !Grow.walker(this.shore().S, this.led())) {
      this.audio.play('empty');
      return false;
    }
    this.g.way = k;
    this.save();
    return true;
  }
  // ------------------------------------------------------------ what you wear
  parts() {
    return Grow.parts(this.g, this.led());
  }
  // eaten: whoever went into you on the hunt you have come back from
  dress(eaten) {
    this.eaten = eaten;
    const y = this.you();
    for (const k of Grow.wearing(this.g, this.led(), eaten)) Keep.wear(y, k, this.g.turn[k] || 0);
  }
  setWorn(L) {
    this.g.worn = L;
    this.changed();
  }
  changed() {
    this.g.looked = this.parts().some((k) => MASTERS[k]) ? 1 : this.g.looked;
    this.undress();
    this.dress(this.eaten);
    this.you().kick(3);
    this.audio.play('ui');
    this.save();
    this.showWear();
  }
  showWear() {
    const g = this.g,
      P = this.parts(),
      on = Grow.wearing(g, this.led(), this.eaten),
      sh = this.shore(),
      p = this.sim().p;
    if (this.panel() !== 'wear') {
      this.worn = 1;
      const q = sh.things.find((t) => t.id === 'pool');
      if (q) ((p.x = q.x + 0.1), (p.z = q.z + 1.75));
      p.a = 0;
      p.vx = p.vz = 0;
      sh.close = p;
      if (P.some((k) => MASTERS[k])) g.looked = 1;
      const m = Grow.check(g, this.c(null));
      this.save();
      if (m.length) {
        this.queue.push(...m);
        this.nudge();
      }
    }
    const was = document.activeElement && document.activeElement.dataset.k;
    $('wr-l').replaceChildren(
      ...P.map((k) => {
        const w = on.includes(k),
          d = el('div', 'wr'),
          b = el('button', 'put', Grow.partName(k)),
          t = el('button', 'turn', ['‹', '·', '›'][(g.turn[k] || 0) + 1]);
        b.setAttribute('aria-pressed', w);
        b.dataset.k = k;
        b.onclick = () => this.setWorn(w ? on.filter((q) => q !== k) : [...on, k]);
        d.append(b);
        if (Keep.TURNS(k)) {
          t.disabled = !w;
          t.dataset.k = 't_' + k;
          t.setAttribute('aria-label', `Turn ${Grow.partName(k)}`);
          t.onclick = () => {
            g.turn[k] = (((g.turn[k] || 0) + 2) % 3) - 1;
            g.worn = on;
            this.changed();
          };
          d.append(t);
        }
        return d;
      }),
    );
    $('wr-d').textContent = P.length
      ? g.worn
        ? 'This is how you look at home, and on the way in.'
        : 'You are wearing whoever you ate last.'
      : 'Two eyes, eight arms, and a scarf that was somebody else’s.';
    [$('wr-all'), $('wr-none'), $('wr-auto')].forEach((b) => (b.hidden = !P.length));
    if (this.panel() !== 'wear') this.show('wear', P.length ? '.put' : '#wr-b');
    else {
      const b = was && $('wr-l').querySelector(`[data-k="${was}"]`);
      if (b && !b.disabled) b.focus({ preventScroll: true });
    }
  }
  // looking at yourself: where the camera points, so that the words have somewhere to be
  frame(f, tall) {
    const p = this.sim().p,
      w = this.panel();
    if (tall) f.set(p.x * 0.7, 0.4, p.z + (w === 'came' ? 13 : 4.4));
    else f.set(p.x + (w === 'wear' ? 2.6 : 0), 0.7, p.z + (w === 'came' ? 0.2 : 0));
  }
  // ------------------------------------------------------------ the rest of the shore
  plank() {
    return Grow.plank(this.g, this.shore().S);
  }
  voices() {
    return Grow.voices(this.g, this.c(null));
  }
  build(sh) {
    Keep.dress(sh, this);
  }
  pellNew() {
    const S = this.shore().S;
    return S.pell !== S.day && (S.pells || 0) < PELL.length;
  }
  pellSays() {
    const S = this.shore().S,
      i = S.pells || 0;
    if (S.pell === S.day) return ['*You sit. Neither of you brings anything up.*'];
    S.pell = S.day;
    S.pells = i + 1;
    return PELL[i % PELL.length];
  }
  // the one line under the name of the place, when nobody new has come
  hint() {
    if (!this.has('wants')) return '';
    const w = this.wants(this.c(null))[0];
    return w ? w.text : '';
  }
  // ------------------------------------------------------------ in other people's screens
  pause(to) {
    const L = this.wants(),
      r = this.run,
      d = el('div', 'pzw');
    if (r && r.way && r.way !== 'plain') d.append(el('b', '', WAYS[r.way].name), el('span', '', WAYS[r.way].desc));
    if (!this.has('wants')) L.length = 0;
    if (L.length) d.append(el('h3', '', 'You want'));
    L.forEach((q) => {
      const p = el('p', '', q.text);
      if (q.n[1] > 1) p.append(' ', el('u', '', `${q.n[0]} of ${q.n[1]}`));
      d.append(p);
    });
    to.prepend(d);
  }
  larder(sec) {
    const g = this.g,
      M = WANTS.filter((w) => g.met[w.id] != null);
    sec(`Wanted, and had (${M.length} of ${WANTS.length})`, M.length ? M.map((w) => [w.was || w.t, Grow.opened(w.open).name, 1]) : [['Nothing yet', 'it is early', 0]]); // prettier-ignore
    const S = this.shore().S;
    sec(
      `From the sea (${g.finds.length} of ${FINDS.length})`,
      g.finds.length
        ? FINDS.filter((f) => g.finds.includes(f.id)).map((f) => [f.name, S.mem['gave_' + f.id] != null ? `You gave it to ${MASTERS[f.to].name.replace(/^The /, 'the ')}.` : f.note, 1])
        : [['Nothing yet', 'the sea is thinking', 0]],
    ); // prettier-ignore
    void PLACES;
    void context;
  }
}
const WATCH = new Set([
  'parry',
  'slip',
  'bite',
  'break',
  'kill',
  'clear',
  'kneel',
  'left',
  'tongue',
  'told',
  'gift',
  'cue',
  'dead',
  'tech',
]);
