// The first two hours, and whoever finds the rest of them hard. One object that main.js makes once (first), and tells: started, rate, frame,
// step, event, won, fell, lesson. Four things live here:
//   the air     one message at a time. Everything that wants to put words over a fight asks for the air and waits its turn
//   the hand    more time for whoever keeps falling (firsthand.js). Nobody says so
//   the coach   notices what somebody has not understood and shows it once (firstcoach.js), holding the moment still until they do it
//   the lesson  six things, each taught by doing it
import { hand as padHand } from './padfeel.js';
import { learn, remember } from './firsthand.js';
import { word } from './hardhand.js';
import { Watch, blame } from './firstcoach.js';
import * as I from './input.js';
import { ENEMIES, DIFFS } from './data.js';
import { get as deed } from './deeds.js';
const $ = (id) => document.getElementById(id),
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  DAY = 864e5;
const CSS = `
#now{position:absolute;left:0;top:0;width:0;height:0;visibility:hidden;z-index:3}#now.on{visibility:visible}
#now b{position:absolute;left:0;bottom:0;transform:translateX(-50%);display:flex;white-space:nowrap;font:400 26px/1 Dela,Impact;filter:drop-shadow(4px 4px 0 var(--ink))}
#now i{font-style:normal;background:var(--ink);color:var(--gold);padding:9px 13px 12px}#now i:empty{display:none}#now u{text-decoration:none;background:var(--gold);color:var(--ink);padding:9px 14px 12px}
#now.red u{background:var(--red);color:var(--cream)}#now.no b{animation:nono .3s}@keyframes nono{25%{margin-left:-9px}75%{margin-left:9px}}
#now.on b{animation:nowin .16s cubic-bezier(.2,1.8,.4,1)}#now.on.no b{animation:nono .3s}@keyframes nowin{from{transform:translateX(-50%) scale(1.5)}}
body[data-now=atk] #t-atk,body[data-now=guard] #t-gd,body[data-now=dash] #t-da,body[data-now=tech] #t-te{background:var(--gold)!important;opacity:1!important;visibility:visible!important;animation:nowb .42s infinite alternate}
body[data-now=dash] #t-da,body[data-now=dash] #t-da.tb{background:var(--red)!important;color:var(--cream)}
body[data-tell=guard] #t-gd,body[data-tell=tech] #t-te{background:var(--gold)}
@keyframes nowb{to{box-shadow:0 0 0 9px color-mix(in srgb,var(--gold) 80%,transparent),0 0 0 14px var(--ink)}}
body[data-now] #ouch{opacity:0!important}
body[data-tut="4"] .eb i{scale:1.8;transform-origin:50% 100%}body[data-tut="4"] .eb u{scale:1.8 2.2;transform-origin:50% 0;animation:barw .5s infinite alternate}@keyframes barw{to{box-shadow:0 0 0 1.5px var(--gold)}}
/* the lesson has nothing on the screen that has not been met yet */
body[data-tut]:not([data-tut="6"]) :is(#vit,#prog),body[data-tut="6"] #prog,body[data-tut="6"] #skip{visibility:hidden}
body[data-tut="3"] #t-da{background:var(--red)!important;color:var(--cream)}
body[data-tut="2"] #tip b{background:var(--gold);color:var(--ink)}body[data-tut="3"] #tip b{background:var(--red);color:var(--cream)}
body[data-dev=touch]:is([data-tut="2"],[data-tut="3"]) #tip{border-left:14px solid var(--gold)}body[data-dev=touch][data-tut="3"] #tip{border-left-color:var(--red)}
#tip.done{background:#fff}#tip.done span::after{content:'';display:inline-block;width:8px;height:15px;margin:0 3px 1px 14px;border:solid var(--ink);border-width:0 4px 4px 0;transform:rotate(42deg)}#tip.done::after{background:var(--gold)}
@media(orientation:portrait){body[data-dev=touch] #tip{justify-content:center;text-align:center}body[data-dev=touch][data-tut] #skip{left:14px;right:auto}}
#tip b:empty{display:none}#tip{max-width:calc(94vw/var(--ts,1))}@media(orientation:portrait){body[data-dev=touch] #tip{width:calc(94vw/var(--ts,1))}}@media(orientation:landscape) and (max-height:480px){body[data-dev=touch] #tip{max-width:calc(56vw/var(--ts,1))}}#tip.told{background:var(--cream)}#tip.told::after{display:none}
body[data-dev=touch] #tip.told{top:auto;bottom:auto}
@media(orientation:portrait){body[data-dev=touch] #tip.told{top:150px}}@media(orientation:landscape) and (max-height:480px){body[data-dev=touch] #tip.told{bottom:14px}}
#ghost{position:absolute;left:24%;bottom:112px;width:0;height:0;visibility:hidden}body[data-hand=left] #ghost{left:76%}body[data-tut="0"][data-dev=touch] #ghost.on{visibility:visible}
#ghost::before{content:'';position:absolute;inset:-52px;border:5px dashed var(--ink);border-radius:50%;opacity:.5}#ghost i{position:absolute;inset:-27px;background:var(--gold);border:5px solid var(--ink);border-radius:50%;animation:ghost 1.7s infinite ease-in-out}
@keyframes ghost{0%,18%{transform:none}55%,82%{transform:translate(24px,-26px)}100%{transform:none}}
@media(orientation:landscape) and (max-height:480px){#ghost{left:15%;bottom:86px}body[data-hand=left] #ghost{left:85%}}
/* the pause sheet */
#pz-k{display:flex;flex-wrap:wrap;gap:6px 16px;border:0;padding:0 0 4px}#pz-k p{display:flex;align-items:center;gap:7px;font-weight:600;font-size:15px;opacity:1}#pz-k kbd{font:700 14px Familjen,sans-serif;background:var(--ink);color:var(--cream);padding:2px 8px}#pz-k .guard kbd{background:var(--gold);color:var(--ink)}#pz-k .dash kbd{background:var(--red)}
/* on a phone lying down the name of where you are goes beside your health, and not over whoever is there */
@media(max-height:480px){#ban,body[data-dev=touch] #ban{top:9px;left:calc(30vw + 38px);right:186px}#ban #ban-a{font-size:19px}#ban #ban-b{font-size:13px;padding:1px 10px}body[data-dev=touch] #ban.low{top:auto;bottom:12px}}
/* one thumb: the whole of the glass walks, and only the art keeps a button */
body[data-hand=one] #pad{width:100%;top:14%}body[data-hand=one] #free{display:none}body[data-hand=one]:not([data-place=shore]) :is(#t-atk,#t-gd,#t-da){display:none}body[data-hand=one] #t-te{bottom:28px;width:74px;height:74px}
body[data-hand=one] #ghost{left:50%}
body[data-still] :is(#now b,#ghost i,.tb){animation:none!important}
`;
// ------------------------------------------------------------ one voice
// put(kind, text key, seconds, on, off, pri). A higher pri cuts in; the rest wait, and what has waited too long is not worth saying any more
export class Air {
  constructor() {
    this.q = [];
    this.cur = null;
    this.shut = false; // something is being taught, and nothing speaks over it
    this.t = 0;
  }
  put(kind, key, T, on, off, pri = 0) {
    const m = { kind, key, T, on, off, pri, till: this.t + (kind === 'ban' ? 7 : 30) },
      c = this.cur;
    if (c && c.kind === kind && c.key === key) return void (c.left = T);
    if (this.q.some((o) => o.kind === kind && o.key === key)) return;
    if (c && pri > c.pri) {
      this.stop();
      this.gap = 0.05;
    }
    this.q.push(m);
    // the more important first, and otherwise in the order they came
    this.q.sort((a, b) => b.pri - a.pri);
    // when there is a crowd it is the names of things that can go unsaid
    const i = this.q.length > 4 ? this.q.findLastIndex((o) => o.kind === 'ban') : -1;
    if (i >= 0) this.q.splice(i, 1);
    this.tick(0);
  }
  stop() {
    const c = this.cur;
    this.cur = null;
    if (c) c.off();
  }
  // take back everything of one kind, or everything
  clear(kind) {
    this.q = kind ? this.q.filter((m) => m.kind !== kind) : [];
    if (this.cur && (!kind || this.cur.kind === kind)) this.stop();
  }
  // wait: a panel is open, and nothing new begins over it
  tick(dt, wait) {
    this.t += dt;
    if (this.cur) {
      if ((this.cur.left -= dt) > 0) return;
      this.stop();
      this.gap = 0.3; // it has to be gone before the next one comes
    }
    if (this.gap > 0) return void (this.gap -= dt);
    if (this.shut || wait) return;
    this.q = this.q.filter((m) => m.till > this.t);
    const m = this.q.shift();
    if (!m) return;
    m.left = m.T;
    this.cur = m;
    m.on();
  }
}
// about as long as it takes to read, while doing something else
export const reading = (s) => clamp(1.5 + String(s).split(/\s+/).length * 0.26, 2.2, 5);

// ------------------------------------------------------------ what the coach says
const SAY = {
  gold: { k: 'guard', now: 'Parry' },
  red: { k: 'dash', now: 'Dash', red: 1 },
  eat: { k: 'atk', now: 'Eat' },
  early: { k: 'guard', t: 'Too soon. Press as the gold lands' },
  greed: { t: 'It was ready for that. Let it swing first, then cut' },
  far: { t: 'Too far away. Walk right up to it' },
  same: { t: 'It has noticed that you always do the same thing. Parry some, dash some' },
  art: { k: 'tech', t: 'You have eggs to spend. Each one is an art' },
  lost: { all: 1 },
};
const ACT = { atk: 'atk', guard: 'guardP', dash: 'dash', tech: 'tech' };

export class First {
  constructor(c) {
    this.c = c; // main.js: led, setLed, opt, sim, run, mode, panel, tut, you, proj, fx, A, say, still, busy
    this.air = new Air();
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.append(s);
    const n = document.createElement('div');
    n.id = 'now';
    n.innerHTML = '<b><i></i><u></u></b>';
    n.setAttribute('aria-hidden', 'true');
    $('floats').append(n);
    const g = document.createElement('div');
    g.id = 'ghost';
    g.append(document.createElement('i'));
    $('touch').append(g);
    this.hold = null;
    this.watch = null;
  }
  get led() {
    const f = this.c.led().first;
    return { carry: 0, seen: {}, ...(f && typeof f === 'object' ? f : {}) };
  }
  set(o) {
    this.c.setLed({ first: { ...this.led, ...o } });
  }
  // ---------------------------------------------------------- the hand
  get carry() {
    return +this.led.carry || 0;
  }
  // how many falls to this master are remembered from other days
  by(k) {
    return (k && +(this.led.by || {})[k]) || 0;
  }
  // how much of a name they have (hardhand.js), and whether this is a place where it counts for anything
  get name() {
    return +this.c.led().hardW || 0;
  }
  stair() {
    const r = this.c.run();
    return !!r && !r.road && !r.below && !r.rush && !r.kidL;
  }
  told(fell, took, k) {
    if (!this.stair()) return;
    const w = word(this.name, fell || 0, took, !!k, deed(this.c.led().deeds, 'hunt'), this.carry, this.c.run().deaths);
    if (w !== this.name) this.c.setLed({ hardW: w });
  }
  // k: which master it was, if it was one
  won(sim, fell, k) {
    const took = Math.max(0, sim.stats.hurt - (this.hardT || 0)) / sim.p.max;
    this.told(fell, took, k);
    const n = learn(this.carry, fell || 0, sim.p.hp / sim.p.max, !!k, took, sim.hardH || 0),
      m = k && remember(this.by(k), fell || 0, 'won', sim.p.hp / sim.p.max);
    if (n !== this.carry || (k && m !== this.by(k))) this.set({ carry: n, ...(k ? { by: { ...this.led.by, [k]: m } } : {}) });
  }
  // somebody has had enough of one of them, for today
  left(k, fell) {
    if (!fell) return;
    this.told(fell, 1, k);
    this.set({
      carry: learn(this.carry, fell, 0, !!k),
      ...(k ? { by: { ...this.led.by, [k]: remember(this.by(k), fell, 'left') } } : {}),
    });
  }
  // ---------------------------------------------------------- a fight begins
  began(sim) {
    this.end();
    this.hardT = sim.stats.hurt; // so that it can be told how much was taken from them by the end
    this.air.shut = false;
    if (!this.watch) {
      const L = this.led,
        d = this.c.led().deeds;
      this.watch = new Watch({ ...L.seen });
      // whoever has been at this a while does not need telling
      if (deed(d, 'parry') > 40) this.watch.ok.gold = this.watch.ok.early = 9;
      if (deed(d, 'slip') > 30) this.watch.ok.red = 9;
      if (deed(d, 'eat') > 10) this.watch.ok.eat = 9;
      if (deed(d, 'tech') > 10) this.watch.ok.art = 9;
    }
    Object.assign(this.watch, { was: { red: 0, gold: 0 }, want: null, quiet: 3, still: 0, full: 0, down: 0 });
    this.watch.greedy = 0;
    void sim;
    const t = Date.now(),
      L = this.led;
    // somebody who has not been here for days has forgotten which button is which
    if (L.day && t - L.day > 4 * DAY && !this.c.tut()) this.keys(2.6);
    if (!L.day || t - L.day > DAY / 12) this.set({ day: t });
  }
  // ---------------------------------------------------------- how fast time goes, just now
  rate() {
    const h = this.hold;
    return h ? (h.hard ? 0.02 : 0.09) : 1;
  }
  // every frame, before the fight has moved. i: what is being pressed. dt: real seconds
  frame(i, dt) {
    this.air.tick(dt, !!this.c.panel());
    const h = this.hold,
      sim = this.c.sim(),
      p = sim.p;
    if (this.c.mode() === 'fight' && !this.c.panel()) this.hands(i, sim, dt);
    if (!h) return;
    h.t += dt;
    if (this.c.panel() || this.c.mode() !== 'fight' || p.st === 'dead' || !this.fits(sim)) return this.end();
    const q = this.c.proj(p.x, 2.5, p.z),
      n = $('now'),
      half = Math.min(innerWidth / 2, (h.half ||= n.firstElementChild.offsetWidth / 2) + 12);
    n.style.transform = `translate(${clamp(q[0], half, innerWidth - half).toFixed(0)}px,${clamp(q[1] - 14, 60, innerHeight).toFixed(0)}px)`;
    if (i[ACT[h.k]]) {
      this.done = h.id;
      return this.end();
    }
    // the other button. Nothing happens, and it is seen to
    for (const k of ['atk', 'guardP', 'dash', 'tech'])
      if (i[k]) {
        // a dash out of a gold one is a perfectly good answer
        if (k === 'dash' && h.k === 'guard' && !h.hard) return this.end();
        i[k] = false;
        n.classList.remove('no');
        void n.offsetWidth;
        n.classList.add('no');
        this.c.A.play('empty');
      }
    if (h.t > (h.hard ? 12 : 1.7)) this.end();
  }
  // ---------------------------------------------------------- hands
  // Nobody with a thumb, a stick or only keys can point, so what they cut at is worked out here: whoever they are pushing towards, and if
  // that is nobody, whoever is near. Somebody lying on the floor comes first. It is only a direction, so a tape has it like any other
  hands(i, sim, dt) {
    const p = sim.p;
    if (i.smart) this.tapped(i, sim);
    if (this.wait && (this.wait.t -= dt * (this.hold ? 9 : 1)) <= 0) ((this.wait = null), (i.guardP = true));
    const help = this.c.opt().setAim ?? 1; // 0 none, 1 as made, 2 for whoever can point as well (options.js)
    // somebody with a pad can point, very nearly (padhand.js)
    if (I.device === 'pad') return void padHand.aim(i, sim, I.feel.stick, help);
    if ((i.aim != null && help < 2) || !(i.atk || i.tech)) return;
    const to = (e) => Math.atan2(e.x - p.x, e.z - p.z),
      dir = i.aim ?? (hyp(i.mx, i.mz) > 0.2 ? Math.atan2(i.mx, i.mz) : p.a),
      down =
        i.atk && sim.enemies.find((e) => e.st === 'broken' && !e.bit && sim.alive(e) && hyp(e.x - p.x, e.z - p.z) < 3.4 + e.r),
      T = down || (i.atk ? sim.target(3.6, dir) || sim.target(3.6) : sim.target(14, dir) || sim.target(14));
    if (!help) i.aim = down ? to(down) : dir;
    else if (T) i.aim = to(T);
  }
  // one thumb. A tap is a parry when something gold is about to land on you, and otherwise a cut
  tapped(i, sim) {
    const p = sim.p,
      win = sim.parryWin;
    i.smart = false;
    if (this.hold) return void (i[this.hold.k === 'guard' ? 'guardP' : 'atk'] = true);
    let left = 9;
    for (const e of sim.enemies)
      if (e.st === 'glint' && e.atk && !e.atk.s.red && e.atk.shape && sim.inShape(e.atk.shape, p.x, p.z, p.r + 0.4))
        left = Math.min(left, sim.glint - e.t);
    for (const q of sim.after) if (!q.red && sim.inShape(q.shape, p.x, p.z, p.r + 0.2)) left = Math.min(left, q.T - q.t);
    for (const s of sim.shots) if (!s.own) left = Math.min(left, (hyp(s.x - p.x, s.z - p.z) - p.r - s.r) / s.v);
    for (const r of sim.rings) {
      const d = hyp(p.x - r.x, p.z - r.z) - r.R;
      if (!r.red && d > 0) left = Math.min(left, d / r.v);
    }
    if (left > 0.42) return void (i.atk = true);
    // a little early is still an answer: the sword goes up in time
    const wait = left - win * 0.75;
    wait > 0 ? (this.wait = { t: wait }) : (i.guardP = true);
  }
  fits(sim) {
    const h = this.hold;
    if (!h.e) return true;
    if (h.k === 'atk') return h.e.st === 'broken' && !h.e.bit;
    return h.e.st === 'glint' && sim.enemies.includes(h.e);
  }
  begin(id, e, hard) {
    const s = SAY[id],
      L = I.LABEL[I.device],
      n = $('now');
    this.hold = { id, k: s.k, e, hard, t: 0 };
    this.paPress(s);
    n.className = 'on' + (s.red ? ' red' : '');
    document.body.dataset.now = s.k;
    this.air.stop();
    this.air.shut = true;
    this.c.A.play('poised');
    this.c.say(`${s.now} now. ${L[s.k]}`);
  }
  end() {
    if (!this.hold) return;
    this.hold = null;
    $('now').className = '';
    delete document.body.dataset.now;
    this.air.shut = !!this.c.tut();
  }
  // ---------------------------------------------------------- the coach
  event(v) {
    const sim = this.c.sim();
    if (this.c.tut()) return this.lessonEvent(v);
    if (!this.watch || !this.c.mine()) return;
    this.watch.event(v, sim);
    if (v.k === 'ward' && v.e && v.e.master) this.watch.greedy++;
  }
  // after every step of a fight
  step(sim, i) {
    if (this.c.tut()) return;
    const w = this.watch;
    if (!w || !this.c.mine() || this.hold) return;
    const s = w.step(sim, i);
    // three quarters of a minute of fighting, and never two thumbs at once: they are holding something else
    if (
      I.device === 'touch' &&
      !I.feel.one &&
      !I.thumbs.two &&
      !w.seen.one &&
      (this.alone = (this.alone || 0) + 1) > 60 * 45 &&
      !sim.enemies.some((e) => e.atk)
    ) {
      w.seen.one = 1;
      this.set({ seen: { ...w.seen } });
      this.tell('', 'Only one hand free? There is a way to play with one thumb, in Options', 6);
    }
    if (!s) return;
    this.set({ seen: { ...w.seen } });
    if (s.now) return this.begin(s.id, s.e || sim.enemies.find((e) => e.st === 'broken' && !e.bit));
    if (SAY[s.id].all) return this.keys(0);
    const q = SAY[s.id];
    this.tell(() => (q.k && I.device !== 'touch' ? I.LABEL[I.device][q.k] : ''), q.t, 0, q.k);
  }
  // k: the button it is about, which lights up on glass. key and text may be ways of finding out, because what is in somebody's hands can change
  tell(key, text, T, k) {
    const e = $('tip'),
      say = (t) => (typeof t === 'function' ? t() : t),
      put = () => (($('tip-k').textContent = say(key)), ($('tip-t').textContent = say(text)));
    this.air.put(
      'tip',
      say(text),
      T || reading(say(text)) + 0.8,
      () => {
        put();
        this.paTip = put;
        e.className = 'on told';
        if (k) document.body.dataset.tell = k;
        this.c.say([say(text), say(key)].filter(Boolean).join('. '));
      },
      () => ((e.className = ''), (this.paTip = null), delete document.body.dataset.tell),
      1,
    );
  }
  // somebody has put one thing down and picked another up, and this is still on the screen
  paAgain() {
    if (this.paTip) this.paTip();
    if (this.hold) this.paPress(SAY[this.hold.id]);
  }
  paPress(s) {
    const L = I.LABEL[I.device],
      n = $('now');
    n.querySelector('i').textContent = I.device === 'touch' ? '' : L[s.k];
    n.querySelector('u').textContent = I.device === 'touch' && I.feel.one ? L[s.k] : s.now;
  }
  // which button is which, all four, for a few seconds
  keys(wait) {
    const t = () => {
      const L = I.LABEL[I.device];
      return I.device === 'touch'
        ? 'Gold: parry as it lands. Red: dash'
        : `${L.atk} cuts. ${L.guard} parries gold. ${L.dash} dashes red`;
    };
    this.c.later(() => this.c.mode() === 'fight' && this.tell('', t, 5), wait * 1000);
  }
  // on the pause sheet, first of all: which button is which, for whoever has just forgotten
  // say: what the four of them do, for somebody who does other things with them
  keysRow(say = ['Cut', 'Parry gold', 'Dash red', 'Art']) {
    const L = I.LABEL[I.device],
      d = document.createElement('div');
    d.id = 'pz-k';
    // on glass the buttons already say what they are, so only when to press them
    for (const [k, t] of I.device === 'touch' && !I.feel.one
      ? [
          ['guard', 'as gold lands'],
          ['dash', 'out of red'],
        ]
      : [
          ['atk', say[0]],
          ['guard', say[1]],
          ['dash', say[2]],
          ['tech', say[3]],
        ]) {
      const p = document.createElement('p'),
        b = document.createElement('kbd');
      b.textContent = L[k];
      p.className = k;
      p.append(b, t);
      d.append(p);
    }
    return d;
  }
  why() {
    const k = blame(this.c.sim(), this.watch),
      L = () => I.LABEL[I.device];
    return !k
      ? ''
      : () =>
          ({
            gold: `Mostly gold ones. ${L().guard}, as it lands and not as it glints.`,
            red: `Mostly red ones. Red cannot be turned away. ${L().dash}, and be somewhere else.`,
            early: 'Your sword was up too soon. Wait for it to land.',
            greed: 'It hits back when you cut and it is ready. Let it swing, then cut.',
          })[k];
  }

  // ---------------------------------------------------------- the lesson
  // Each step: k the button, t the words, n how much is done of how much, on what happens as it starts, late what it says to somebody who
  // is still there after a while. The first of each blow stops in the air until it is answered; the second is slow; after that they are not
  get steps() {
    const c = this.c,
      foe = () => c.sim().enemies.find((e) => e.st !== 'dead'),
      gap = () => (foe() ? hyp(foe().x - c.sim().p.x, foe().z - c.sim().p.z) : 9),
      str = ENEMIES.skit.strings[0].steps[0];
    return (this.ST ||= [
      {
        k: 'move',
        t: 'Walk over to it',
        touch: 'Slide your thumb to walk over to it',
        late: { kb: 'Hold them down, and walk over to it', touch: 'Slide it, and keep it there' },
        n: (t) => [clamp((t.far - gap()) / Math.max(0.1, t.far - 2.6), 0, 1), 1],
        on: (t) => (this.dummy(null), (t.far = gap())),
      },
      {
        k: 'atk',
        t: 'Cut it. Keep cutting',
        one: 'Tap to cut. Keep tapping',
        late: { all: 'Get right up to it, and cut' },
        n: (t) => [t.hits, 4],
        on: () => {},
      },
      {
        k: 'guard',
        t: 'Gold: parry as it lands',
        one: 'Gold: tap as it lands',
        n: (t) => [t.par, 3],
        on: () => ((c.sim().diff = { ...DIFFS[c.run().diff], glint: 1.7, parry: 1.6 }), this.dummy([{ ...str }])),
      },
      {
        k: 'dash',
        t: 'Red: nothing stops it. Dash',
        one: 'Red: flick, and be out of it',
        n: (t) => [t.dod, 2],
        on: () => this.dummy([{ pre: 0.5, shape: { t: 'disc', r: 2.7 }, red: 1, dmg: 10, rec: 1 }]),
      },
      {
        k: 'atk',
        t: 'Fill the gold bar over it',
        n: () => (foe() ? [foe().st === 'broken' ? 1 : foe().post, foe().st === 'broken' ? 1 : foe().postMax] : [1, 1]),
        on: () => {
          c.sim().diff = DIFFS[c.run().diff];
          const e = this.dummy([{ ...str }], 1.6);
          e.postMax = 56;
        },
      },
      {
        k: 'atk',
        t: 'It has fallen over. Eat it',
        one: 'It has fallen over. Tap to eat it',
        n: (t) => [t.ate ? 1 : 0, 1],
        on: () => {
          const e = c.sim().enemies.find((q) => q.st === 'broken') || this.dummy(null);
          e.hp = e.max = 60;
          e.d = { ...e.d, strings: [{ range: 0, steps: [] }] };
          if (e.st !== 'broken') c.sim().brk(e);
        },
      },
      {
        k: 'tech',
        t: 'A blue egg is an art. Let one out',
        n: (t) => [t.tech ? 1 : 0, 1],
        on: () => {
          const s = c.sim();
          s.p.meter = 2;
          s.spawn('skit', -3, -3);
          s.spawn('skit', 3, -3);
          s.enemies.forEach((e) => e.st !== 'dead' && Object.assign(e, { hp: Math.min(e.hp, 28), dmgK: 0.4 }));
        },
      },
    ]);
  }
  dummy(steps, cool) {
    const sim = this.c.sim();
    let e = sim.enemies.find((q) => q.st !== 'dead');
    if (!e) {
      e = sim.spawn('skit', 3.4, -2.4);
      e.hp = e.max = 1e5;
    }
    e.d = { ...ENEMIES.skit, strings: steps ? [{ range: 5, steps }] : [{ range: 0, steps: [] }], cd: [0.7, 1.1], speed: steps ? 3.9 : 0 };
    e.dmgK = 0.4;
    e.cool = cool || 0.7;
    e.post = 0;
    e.postMax = 1e9;
    return e;
  } // prettier-ignore
  start() {
    const t = { i: -1, hits: 0, par: 0, dod: 0, t: 0 };
    this.ST = null;
    this.air.clear();
    return t;
  }
  next() {
    const t = this.c.tut(),
      S = this.steps[++t.i];
    t.t = t.ok = t.miss = 0;
    this.air.shut = true;
    $('tip').className = '';
    document.body.dataset.tut = t.i;
    $('ghost').className = t.i ? '' : 'on';
    if (!S) return false;
    S.on(t);
    this.c.A.play(t.i ? 'charge' : 'ui');
    return true;
  }
  lessonEvent(v) {
    const t = this.c.tut(),
      p = this.c.sim().p;
    if (v.k === 'hit') t.hits++;
    if (v.k === 'parry') t.par++;
    if (v.k === 'bite') t.ate = 1;
    if (v.k === 'tech') t.tech = 1;
    if (v.k === 'dash') t.dashT = this.c.sim().t;
    if ((v.k === 'hurt' || v.k === 'block') && (t.i === 2 || t.i === 3)) t.miss++;
    if (v.k === 'strike' && t.i === 3 && v.shape)
      this.c.later(() => {
        const u = this.c.tut();
        if (u && u.i === 3 && u.dashT && this.c.sim().t - u.dashT < 1.4 && p.st !== 'hurt') ((u.dod++), (u.dashT = 0));
      }, 160);
  } // prettier-ignore
  // every step of the lesson. Gives back true when there is no more of it
  tick(DT) {
    const c = this.c,
      t = c.tut(),
      S = this.steps[t.i],
      sim = c.sim(),
      p = sim.p,
      e = sim.enemies.find((q) => q.st !== 'dead'),
      B = I.LABEL[I.device];
    t.t += DT;
    if (p.hp < 40) p.hp = 40;
    if (t.i === 0 && e && (t.ring = (t.ring || 0) - DT) < 0) {
      t.ring = 0.9;
      c.fx.ring(e.x, e.z, 2.1, 0.5, 0.7, 0xffc400, 0.35);
    }
    if (t.i === 4 && e && e.st !== 'broken' && e.postT < 0.4) e.postT = 0.4; // it does not run out while somebody is finding the button
    if (t.i === 5 && e && e.st === 'broken') e.t = Math.min(e.t, 0.5);
    if (t.i === 6 && p.meter < 1 && !t.tech) p.meter = 1;
    // whatever this step is about has died some other way: here is another, for as long as it takes
    if (!e && !t.ok && ((t.i === 5 && !t.ate) || (t.i === 6 && !t.tech)) && (t.gone = (t.gone || 0) + DT) > 0.7)
      ((t.gone = 0), S.on(t));
    // the moment to do it in
    if (!this.hold && e && !t.ok && e.st === 'glint' && e.atk && e.atk.shape && sim.inShape(e.atk.shape, p.x, p.z, p.r)) {
      const left = sim.glint - e.t,
        red = !!e.atk.s.red,
        done = red ? t.dod : t.par,
        right = red ? t.i === 3 && left < 0.17 && p.dash > 0 : (t.i === 2 || t.i === 4) && left < 0.12;
      if (right && p.st !== 'dash' && !(p.st === 'guard' && p.t < p.win) && p.inv <= 0 && (!done || t.miss > 1) && t.i !== 4) {
        this.begin(red ? 'red' : 'gold', e, 1);
        t.miss = 0;
      }
    }
    const [a, b] = S.n(t),
      full = a >= b,
      tip = $('tip');
    tip.style.setProperty('--n', full ? 1 : clamp(a / b, 0, 1));
    if (full && t.t > 0.35) {
      if (!t.ok) {
        t.ok = sim.t;
        tip.classList.add('done');
        c.A.play('ok');
        if (I.rumble) I.rumble(0.2, 0.3, 40);
      } else if (sim.t - t.ok > (t.i === 4 ? 0.2 : 0.5) && (t.i < 6 || !sim.enemies.length)) return !this.next();
    }
    const late = t.t > 9 && !full && S.late && (S.late[I.device] || S.late.all),
      T = late || (I.device === 'touch' && ((I.feel.one && S.one) || S.touch)) || S.t,
      key = I.device === 'touch' ? '' : B[S.k]; // on glass the button itself is lit
    if ($('tip-t').textContent !== T || !tip.classList.contains('on')) c.say(`${T}. ${B[S.k]}`);
    $('tip-k').textContent = key;
    $('tip-t').textContent = T;
    tip.classList.add('on');
    return false;
  }
  stop() {
    this.end();
    this.air.shut = false;
    this.air.clear();
    $('tip').className = '';
    $('ghost').className = '';
    delete document.body.dataset.tut;
  }
}
