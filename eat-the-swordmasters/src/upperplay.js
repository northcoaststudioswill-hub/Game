// The second half of the stair on the page: the dust, the chair, each room as you arrive, the last one, and the last page. The rules are in
// upper.js, uppersim.js and upperarts.js; the words are in uppertalk.js; the scenes in upperscenes.js. main.js makes one of these
// beside depths and coast, and calls it at a few named moments.
import * as THREE from 'three';
import { C, V, G, ink, part, clamp, lathe, ball, merge, TAU, QUAD } from './gfx.js';
import * as U from './upper.js';
import * as T from './uppertalk.js';
import { UPPER, UPFOLK, isUpper } from './upperdata.js';
import { rays, stands, RAYS } from './uppersim.js';
import { MASTERS, TECHS, LESSONS } from './data.js';
import * as Talk from './shoretalk.js';
import * as D from './deeds.js';
import { reached } from './tides.js';
import { arts, lessons, pack } from './road.js';
import { claim } from './run.js';
import { PAL } from './world.js';
import { RIGS } from './rigs.js';
import { batch, unbatch } from './batch.js';
import { THEMES, STINGS } from './score.js';
import { follow } from './upperlands.js';
import { made } from './uppershore.js';
import { heed } from './upperwants.js';
import { SOUND, make as sound } from './uppersound.js';
import './upperrigs.js';
import './upperfolk.js';
import './upperscenes.js';
const $ = (id) => document.getElementById(id),
  { sin, cos, PI, min, max, random } = Math,
  el = (t, c, s) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (s != null) e.textContent = s;
    return e;
  },
  names = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || T.PAGE.nobody);
// tunes until somebody writes better ones: whatever is already in the book under these names wins
const FALL = { wheel: ['house', 2, 104], glass: ['bank', 5, 84], boards: ['spit', -2, 126], clay: ['cook', -2, 0], clock: ['house', -3, 138], grower: ['toad', 3, 0], onion: ['moth', -2, 0], joiner: ['first', 2, 0] }; // prettier-ignore
for (const [id, [from, up, bpm]] of Object.entries(FALL))
  if (!THEMES[id]) THEMES[id] = { ...THEMES[from], root: THEMES[from].root + up, bpm: bpm || THEMES[from].bpm };
for (const [id, from] of Object.entries({ more: 'eater', landing: 'school', bottom: 'andback' })) if (!STINGS[id]) STINGS[id] = STINGS[from]; // prettier-ignore

// said once, the first time one of them is in front of you
const HINT = {
  top: 'It comes off the edge of the room, and goes on',
  tock: 'They are all waiting for it. Then they all land at once',
  daub: 'Wet clay. You will not stop where you meant to',
  pod: 'Cut it down and there are two. Eat it and there are none',
  snip: 'Two blades, crossed on you. There is room in the corners',
  nod: 'It turns slowly. Go round',
  plumb: 'It lands where you have just been. Do not go back',
  draft: 'You cannot cut a drawing. It has to be there to hit you',
  hinge: 'It is waiting for you to jump',
};
export const CAM = {
  bg: { clay: 1.3, clock: 1.65, grower: 1.45, onion: 1.35, joiner: 1.75 },
  hh: { clay: 1.5, clock: 2.35, grower: 1.9, onion: 1.75, joiner: 2.35 },
  far: { clock: 1.12, grower: 1.1, joiner: 1.16 },
};
const CSS = `#upage{align-items:center;justify-content:center;background:color-mix(in srgb,var(--ink) 72%,transparent)}
#upage .in{width:min(860px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:var(--cream);color:var(--ink);padding:22px 34px 22px;box-shadow:inset 0 0 0 5px var(--cream),inset 0 0 0 8px var(--ink),8px 8px 0 var(--ink);display:grid;gap:12px}
#upage small{font-size:15px;font-weight:700}#upage h2{font-size:clamp(32px,5vw,54px);line-height:1}#upage svg{width:100%;height:auto;max-height:19vh;display:block}#upage .row{position:sticky;bottom:-26px;background:var(--cream);padding:10px 0 12px;margin-bottom:-12px}
#upage dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 16px;font-size:17px;margin:0}#upage dt{font-weight:700}#upage dd{margin:0}
#upage p{font-size:16px;margin:0}#upage .nx{background:var(--ink);color:var(--cream);padding:10px 16px 12px;font-size:16px}
#upage .row{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px}
body[data-panel=upage] #hud{opacity:0}
@media(max-width:760px){#upage{padding:12px}#upage .in{padding:20px 18px;gap:10px}#upage dl{grid-template-columns:minmax(0,1fr);gap:0 0;font-size:16px}#upage dd{margin-bottom:6px}#upage .btn{flex:1 1 100%}}
@media(max-height:480px){#upage{padding:8px 16px}#upage .in{padding:14px 20px;gap:7px}#upage h2{font-size:30px}#upage dl,#upage p{font-size:14px}#upage .btn{padding:8px 14px}}`;
export class Upper {
  // c: what depths.js was given. x: the few things only this needs. See the call in main.js
  constructor(c, x) {
    this.c = c;
    this.x = x;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.append(s);
    const p = el('section', 'panel');
    p.id = 'upage';
    p.innerHTML = '<div class="in"><small id="up-h"></small><h2 id="up-t"></h2><div id="up-g"></div><dl id="up-l"></dl><div id="up-p"></div><p class="nx" id="up-n"></p><div class="row"><button class="btn" id="up-go" data-first>Go down to the water</button><button class="btn alt" id="up-ag">Go up again, by the chair</button></div></div>'; // prettier-ignore
    document.body.insertBefore(p, $('maw'));
    $('up-go').onclick = () => (c.A.play('ok'), this.shut());
    $('up-ag').onclick = () => (c.A.play('ok'), this.shut(true));
    this.stem = new Map();
    this.pot = new Map();
    this.mud = [];
    this.spr = new Map();
    this.bobs = [];
    this.coats = [];
  }
  get L() {
    return U.mendUpLed(this.c.led().upper);
  }
  set(p) {
    this.c.setLed({ upper: { ...this.L, ...p } });
  }
  on() {
    return !!(this.c.run && this.c.run.upper);
  }
  open() {
    return this.c.has('upper');
  }
  F() {
    const run = this.c.run;
    return { id: U.UPFLOORS[run.upper.f].id, name: U.nameOf(run), master: U.master(run) };
  }
  name(run) {
    return U.nameOf(run);
  }
  offers() {
    return U.offers(random, this.c.run);
  }
  phaseName(e) {
    const L = T.PHASE[e.k];
    return L ? L[Math.min(L.length, e.phase - 1) - 1] || L[0] : null;
  }
  // ------------------------------------------------------------ the shore: something has come down the stair by itself
  build(S) {
    const { c } = this,
      L = this.L,
      M = S.M,
      [x, z] = S.L.stair,
      home = Talk.homes(S.S, c.led());
    if (!this.open()) return;
    this.S = S;
    const n = min(3, 1 + (L.up ? 2 : S.S.day - (L.told || S.S.day) > 2 ? 1 : 0)),
      X = x - 1.35,
      Z = z + 1.55,
      saw = ink(0xffdc96, { shade: 0xd98a5a, rim: 0xffffff });
    if (!L.told) this.set({ told: S.S.day || 1 });
    if (!Object.keys(L.ends).length) {
      S.put(new THREE.ConeGeometry(0.34 + 0.1 * n, 0.24 + 0.07 * n, 16), saw, X, 0.12 + 0.03 * n, Z);
      for (let i = 0; i < 7; i++)
        S.put(ball(0.05, 6, 5), saw, X + 0.6 * sin(i * 2.4), 0.03, Z + 0.45 * cos(i * 2.4), { sh: false });
      // and some of it is still on its way
      for (let i = 1; i < 5; i++) S.put(new THREE.ConeGeometry(0.16, 0.09, 10), saw, x - 0.9 + 0.3 * sin(i * 3), 0.36 + i * 0.56, z - 0.1 - i * 1.02, { sh: false }); // prettier-ignore
      if (S.fx)
        S.run.push(
          (t) => random() < 0.05 && S.fx.p(X + (random() - 0.5) * 0.6, 2.2, Z - 0.8, 0, -0.3, 0.7, 0xffdc96, 0.05, 1.8, 1) && t,
        );
      S.thing({
        id: 'updust',
        talk: 1,
        x: X,
        z: Z,
        r: 0,
        reach: 1.3,
        h: 0.9,
        name: () => T.DUST.name,
        desc: () => T.DUST.desc[n - 1],
        verb: () => 'Look at',
        new: () => !this.L.dust,
        use: () => {
          const q = this.L,
            say = q.up ? T.DUST.known : q.dust ? T.DUST.again : T.DUST.first;
          this.set({ dust: q.dust + 1 });
          c.A.play('knock');
          S.speak(say.map((t) => ({ w: null, t })), { x: X, z: Z, top: () => 0.9, S: 1 }, null); // prettier-ignore
        },
      }); // prettier-ignore
    } else {
      // the back stairs. He put a door on them
      const dx = x + 3.3,
        dz = z - 0.2;
      S.put(new THREE.BoxGeometry(1.05, 1.9, 0.14), ink(0x2fa8b8, { shade: 0x13507a }), dx, 0.95, dz, { r: [0, 0.22, 0] });
      for (const k of [-0.6, 0.6]) S.put(new THREE.BoxGeometry(0.15, 2.1, 0.22), M.cream, dx + k * cos(0.22), 1.05, dz - k * sin(0.22), { r: [0, 0.22, 0] }); // prettier-ignore
      S.put(new THREE.BoxGeometry(1.5, 0.18, 0.26), M.cream, dx, 2.12, dz, { r: [0, 0.22, 0] });
      S.put(ball(0.08, 9, 7), M.gold, dx + 0.36, 0.95, dz + 0.04, { sh: false });
      S.thing({
        id: 'backstair',
        talk: 1,
        x: dx,
        z: dz + 0.2,
        r: 0.4,
        reach: 1.5,
        h: 2.3,
        name: () => 'The back stairs',
        desc: () => 'They come out behind the chair',
        verb: () => 'Go up by',
        new: () => !this.L.short,
        use: () => this.ask(),
      });
    }
    if (home.includes('joiner')) {
      if (L.day !== S.S.day) this.set({ day: S.S.day, made: L.made + 1 });
      made(S, this.L.made, T.MADE);
    }
  }
  ask() {
    const { c } = this,
      run = c.store.get().run,
      O = $('sa-o'),
      opt = (t, d, f, first) => {
        const b = el('button', 'opt');
        if (first) b.dataset.first = 1;
        b.append(el('b', '', t), el('span', '', d));
        b.onclick = f;
        return b;
      },
      back = () => {
        c.show(null);
        this.x.shore().hold = 0.3;
      };
    O.replaceChildren(
      opt(T.SHORT.t, run ? 'The hunt you are on will be over. ' + T.SHORT.d : T.SHORT.d, () => (c.A.play('ok'), c.show(null), this.x.up('short')), 1), // prettier-ignore
      opt('Not yet', 'Stay a while.', back),
    );
    this.x.shore().askBack = back;
    c.show('shask');
  }
  // a run has been made; it starts behind the chair
  beganShort(run) {
    U.begin(random, run, this.c.led(), 'chair');
    run.upper.picks = 7;
    run.after = 1;
    D.add(run.deeds, 'upper');
  }
  loadedShort() {
    const { sim } = this.c,
      led = this.c.led(),
      p = sim.p,
      pick = (L, n) => L.map((k) => [random(), k]).sort((a, b) => a[0] - b[0]).slice(0, n).map((q) => q[1]), // prettier-ignore
      A = pick(arts(led), 2),
      H = pick(
        lessons(Talk.homes(this.x.shore().S, led)).filter((k) => k !== 'first'),
        2,
      );
    A.forEach((k) => pack(p, k, null));
    H.forEach((k) => pack(p, null, k));
    // nobody who has been up there once is quite as breakable
    p.max += 30;
    p.hp = p.max;
    p.whet = (p.whet || 0) + 2;
    p.meter = 2;
    const L = this.L;
    this.set({ short: L.short + 1, up: L.up + 1 });
  }
  setOutShort() {
    const { c } = this;
    c.world.set('stair', 0, 'first');
    c.sim.clearField();
    c.A.music('stair', 0);
    c.stage.start('chairs', {});
    c.cards(T.SHORT.say, () => c.wipe(() => {
      c.stage.stop();
      this.place();
      c.sim.clearField();
      c.mode('reward');
      this.x.grow();
    })); // prettier-ignore
  }
  // ------------------------------------------------------------ the chair. Returns true if there is a question
  chair(eat) {
    const { c } = this,
      { run, sim } = c;
    if (!this.open() || run.rush || run.road || run.below || run.upper) return false;
    const o = T.CHAIR;
    // kept, so that somebody who goes to bed now is asked again tomorrow
    run.chair = eat ? 'ate' : 'spared';
    c.snap();
    c.wipeRigs();
    sim.clearField();
    Object.assign(sim.p, { x: -2.1, z: -3.2, a: PI - 0.9, st: 'free' });
    c.cine({ k: 'kneel', e: { x: 0.6, z: -3.4, k: 'npc' }, up: 0.9 });
    c.mode('choice');
    c.world.hush(0xff8a80, 0.6, 0xfff4dc);
    c.A.music('stair', 0);
    c.ask(o.name, o.text[eat ? 'ate' : 'spared'], [o.move, o.sit], (q) => {
      c.A.play('ok');
      if (q === o.sit) return this.x.ending(eat);
      this.up();
    });
    return true;
  }
  up() {
    const { c } = this,
      { run, sim } = c,
      L = this.L,
      T0 = this.x.depths().T,
      first = !L.up;
    // that was the whole of the stair, as far as anybody down there knows. It counts
    this.x.depths().set({ best: reached(T0, run.tide || 0), done: max(T0.done, run.tide || 0) });
    if (!c.led().best || run.time < c.led().best) c.setLed({ best: run.time });
    U.begin(random, run, c.led());
    D.add(run.deeds, 'upper');
    this.set({ up: L.up + 1, top: max(1, L.top) });
    sim.p.hp = sim.p.max;
    sim.p.saved = 0;
    sim.mercy = 1;
    c.snap();
    c.show(null);
    c.wipe(() => {
      c.wipeRigs();
      sim.clearField();
      c.stage.start('chairs', { first });
      c.cards(first ? T.CHAIR.then : T.CHAIR.more, () => this.x.climb('stair', 'wheel'));
    });
  }
  place() {
    const { c } = this,
      f = this.F();
    c.world.set(f.id, c.run.room, c.run.room >= U.UPROOMS ? f.master : null);
  }
  // you are at the foot of a floor, or back in the middle of one
  arrived() {
    const { c } = this,
      { run } = c,
      X = run.upper;
    if (!X) {
      c.wipeRigs();
      c.sim.clearField();
      c.world.set('stair', 0, 'first');
      return this.chair(run.chair === 'ate') || this.x.ending(run.chair === 'ate');
    }
    if (X.end) return this.finale(X.end, true);
    if (X.picks > 0) {
      c.cine(null);
      this.place();
      c.wipeRigs();
      c.sim.clearField();
      c.mode('reward');
      return this.x.grow();
    }
    if (run.room === 0 && !run.fell) {
      c.A.sting('floor');
      run.door = 'hunt';
      run.pooled = run.metNow = 0;
    }
    this.level();
  }
  // called for any room, the first time and after
  level() {
    const { c } = this,
      { run } = c,
      X = run.upper,
      f = this.F();
    c.cine(null);
    if (!run.fell) this.x.tick();
    c.wipeRigs();
    this.place();
    c.snap();
    if (run.room >= U.UPROOMS) return X.won ? this.standing() : this.master();
    if (run.door === 'pool') return this.pool();
    if (run.door === 'stranger') return this.someone();
    const { sim } = c,
      a = U.enterRoom(sim, run, random),
      M = this.L.met;
    follow(sim.A, 9);
    this.x.lit(sim);
    c.mode('fight');
    c.show(null);
    c.A.music(f.id, 1);
    this.x.pan();
    if (!M['r_' + f.id]) {
      c.banner(f.name, U.LAW[f.id]);
      this.met('r_' + f.id);
    } else if (run.room === 0) c.banner(f.name, `Floor ${X.f + 6}`);
    const fresh = a.fresh.filter((k) => !M[k]);
    if (fresh.length) {
      c.later(() => c.fighting() && c.run === run && c.banner(UPFOLK[fresh[0]].name, HINT[fresh[0]]), run.room || M['r_' + f.id] ? 900 : 3000); // prettier-ignore
      this.met(...fresh);
    }
    this.set({ top: max(this.L.top, X.f + 1) });
  }
  met(...L) {
    this.set({ met: { ...this.L.met, ...Object.fromEntries(L.map((k) => [k, 1])) } });
  }
  next() {
    const { c } = this,
      { run, sim } = c,
      X = run.upper;
    if (X.picks > 0) {
      X.picks--;
      c.snap();
      if (X.picks > 0) return this.x.grow();
      c.show(null);
      return this.x.climb('stair', 'wheel');
    }
    run.room++;
    run.door = 'hunt';
    run.fell = 0;
    sim.mercy = 1;
    if (run.room < U.UPROOMS) this.x.doors();
    else c.wipe(() => this.level());
  }
  // the last two things you grow on the short way up are deep ones
  deep() {
    const X = this.c.run && this.c.run.upper;
    return !!X && X.picks > 0 && X.picks < 3;
  }
  pool() {
    const { c } = this,
      { run, sim } = c;
    sim.clearField();
    sim.p.x = -1;
    c.cine({ k: 'beach' });
    run.pooled = 1;
    c.A.music(this.F().id, 0);
    claim(sim, 'pool');
    const i = ((run.time * 7) | 0) % T.QUIETUP.length;
    c.mode('cards');
    c.cards(T.QUIETUP[i], () => this.x.ripen(true, () => this.next()), 'Somewhere to sit');
  }
  someone() {
    const { c } = this,
      { run, sim } = c,
      led = c.led(),
      home = Talk.homes(this.x.shore().S, led),
      o = U.reckon(run, led, home),
      ctx = { is: (k) => o.home.includes(k), ate: (k) => o.gone.includes(k), first: run.eaten.includes('first') ? 'ate' : run.spared.includes('first') ? 'spared' : null, pell: o.pell, run }, // prettier-ignore
      m = (this.force && T.MEETUP.find((q) => q.id === this.force)) || T.someone(random, run, ctx); // force: tests
    run.metNow = 1;
    (run.met = run.met || []).push('u_' + m.id);
    sim.clearField();
    Object.assign(sim.p, { x: -1.6, z: 1.2, a: PI / 2 - 0.5 });
    c.npc(
      m.k ? [{ k: m.k, x: 1.6, z: 0.5, a: -PI / 2 + 0.8, d: MASTERS[m.k] || {}, ex: 60, master: MASTERS[m.k] ? 1 : 0, st: m.k === 'first' ? 'kneel' : 'idle' }, ...(m.id === 'step' ? [{ k: 'shell', x: 4.0, z: -0.6, a: -PI / 2 + 0.2 }] : [])] : [], // prettier-ignore
      m,
    );
    this.x.disarm(0);
    if (!m.k) this.cups(1.5, 0.6);
    if (m.id === 'chairman') this.seat(3.1, -0.5);
    c.cine({ k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } });
    c.mode('choice');
    c.A.music(this.F().id, 0);
    c.ask(m.name, m.text, m.opts, (q) => {
      c.A.play('ok');
      q.fx(sim, run);
      this.x.fused(() => c.cards([q.then], () => (this.clean(), this.x.endMeet(), this.next()), m.name));
    });
  }
  cups(x, z) {
    const g = new THREE.Group(),
      p = lathe([[0, 0], [0.3, 0], [0.34, 0.1], [0.48, 0.5], [0.44, 0.52], [0.3, 0.16], [0, 0.12]], 18); // prettier-ignore
    [0, 1].forEach((i) => {
      g.add(part(p, ink(i ? 0xb8b0c8 : 0x6f9cff, { shade: i ? 0x6a5f88 : 0x2a3a9a }), { p: [i * 1.15, 0, i * -0.2] }));
      g.add(part(new THREE.TorusGeometry(0.17, 0.05, 7, 14, PI * 1.2), ink(i ? 0xb8b0c8 : 0x6f9cff), { p: [i * 1.15 - 0.43, 0.28, i * -0.2], r: [0, 0, PI * 0.4] })); // prettier-ignore
      g.add(part(new THREE.CircleGeometry(0.38, 18).rotateX(-PI / 2), ink(i ? 0x8a8098 : 0x7a3a2a, { glow: 1 }), { p: [i * 1.15, 0.36, i * -0.2], out: false, sh: false })); // prettier-ignore
    });
    g.position.set(x, 0, z);
    this.c.scene.add(g);
    this.props = g;
    this.hot = [x, z];
  }
  seat(x, z) {
    const g = new THREE.Group(),
      m = ink(0xc21d3a, { shade: 0x6a0f34 }),
      b = (w, h, d, X, Y, Z) => g.add(part(new THREE.BoxGeometry(w, h, d), m, { p: [X, Y, Z] }));
    b(1.2, 0.16, 1.1, 0, 0.78, 0);
    b(1.2, 2.2, 0.15, 0, 1.9, -0.5);
    for (const X of [-0.5, 0.5]) for (const Z of [-0.45, 0.45]) b(0.14, 0.7, 0.14, X, 0.36, Z);
    g.position.set(x, 0, z);
    g.rotation.y = -0.5;
    this.c.scene.add(g);
    this.props = g;
  }
  clean() {
    this.hot = null;
    if (!this.props) return;
    this.c.scene.remove(this.props);
    this.props.traverse((o) => o.geometry && o.geometry.dispose());
    this.props = null;
  }
  master() {
    const { c } = this,
      { run, sim } = c,
      k = U.master(run),
      M = UPPER[k];
    this.x.unhurt();
    const e = U.enterMaster(sim, run);
    follow(sim.A, 9);
    this.x.lit(sim);
    e.spawnT = 0;
    e.a = 0;
    sim.p.z = 3.9;
    c.A.music(k, 0);
    c.intro(e, M.name, M.epithet, this.x.depths().heard(T.hello(k, run, c.led(), U.fate(run))));
  }
  // eaten or spared, and on
  after(k, eat) {
    const { c } = this,
      { run, sim } = c,
      from = this.F().id;
    U.settle(run, k, eat);
    U.onward(run);
    sim.mercy = 1;
    this.set({ top: max(this.L.top, run.upper.f + 1) });
    c.snap();
    this.x.climb(from, this.F().id);
  }
  // ------------------------------------------------------------ the last one
  kneel(e) {
    const { c } = this,
      { run } = c;
    c.mode('wait');
    c.slow(0.25, 0.9);
    c.A.music('joiner', 0);
    run.upper.won = 1;
    c.snap();
    c.later(() => this.choice(e), 1900);
  }
  // left in the middle of deciding, and picked up again: he is still sitting there
  standing() {
    const { c } = this,
      { sim, run } = c,
      e = U.enterMaster(sim, run);
    follow(sim.A, 9);
    sim.enemies.length = 1;
    Object.assign(e, { st: 'kneel', t: 2, hp: 0, spawnT: 0, phase: 3 });
    sim.state = 'choice';
    sim.ev = [];
    c.mode('wait');
    c.show(null);
    c.A.music('joiner', 0);
    this.choice(e);
  }
  choice(e) {
    const { c } = this,
      { sim, run } = c,
      led = c.led(),
      can = U.choices(run, led),
      o = T.LAST,
      box = $('choice').querySelector('.in'),
      E = $('ch-eat'),
      S = $('ch-sp'),
      b3 = $('ch-3'),
      was = [E.onclick, S.onclick],
      see = $('ch-see');
    if (sim.A.lo != null) Object.assign(sim.A, { lo: -12, hi: 12, going: 0, next: 1e9 });
    Object.assign(e, { x: 1.6, z: -1.2, a: -0.5, y: 0, uGo: null });
    Object.assign(sim.p, { x: -1.7, z: 0.2, a: PI / 2 + 0.3, st: 'free' });
    c.world.hush(0xffc98a, 0.8, 0xff5a4a);
    c.cine({ k: 'kneel', e, far: 1.2, up: 0.5 });
    c.mode('choice');
    this.x.finDone();
    if (see) see.hidden = true;
    $('ch-n').textContent = o.name;
    $('ch-l').textContent = '';
    const label = (b, q) => ((b.firstChild.textContent = q.t), (b.children[1].textContent = q.d));
    const reset = () => {
      [E.onclick, S.onclick] = was;
      E.firstChild.textContent = 'Eat';
      S.firstChild.textContent = 'Spare';
      b3.hidden = true;
      b3.disabled = false;
      box.classList.remove('three');
      this.unask = null;
    };
    this.unask = reset;
    const set = (id) => () => {
      if (this.x.panel() !== 'choice') return;
      reset();
      c.A.play('ok');
      this.end(id);
    };
    box.classList.add('three');
    b3.hidden = false;
    label(E, o.more);
    label(S, o.landing);
    label(b3, can.bottom ? o.bottom : o.shut);
    b3.disabled = !can.bottom;
    E.onclick = set('more');
    S.onclick = set('landing');
    b3.onclick = set('bottom');
    c.show('choice', '#ch-sp');
    this.x.say($('ch-l'), 'joiner', `“${o.down}”`);
  }
  end(id) {
    const { c } = this,
      { run } = c,
      X = run.upper;
    X.won = 1;
    X.end = id;
    // written down before anything is shown, so that closing the page in the middle loses nothing
    this.x.decide('joiner', id === 'more');
    (id === 'more' ? run.eaten : run.spared).push('joiner');
    U.settle(run, 'joiner', id === 'more');
    D.add(run.deeds, 'end_' + id);
    if ((run.deaths || 0) === (X.d0 || 0)) D.add(run.deeds, 'feat_unfallen');
    D.add(run.deeds, 'floor', 8);
    const L = this.L;
    this.set({ top: 3, ends: { ...L.ends, [id]: (L.ends[id] || 0) + 1 } });
    c.over(run, 'won');
    c.snap();
    c.shoreStir();
    c.mode('wait');
    c.show(null);
    this.finale(id);
  }
  kid() {
    const k = this.x.kid(),
      K = k.k,
      last = K.past && K.past[K.past.length - 1];
    if (K.st === 'here') return { name: k.name, how: 'here' };
    return last && last.name && last.n ? { name: last.name, how: 'done' } : null;
  }
  finale(id, again) {
    const { c } = this,
      { run } = c,
      led = c.led(),
      K = U.reckon(run, led, Talk.homes(this.x.shore().S, led), { kid: this.kid() }),
      B = T.finale(id, K);
    c.endId(id);
    c.mode('wait');
    if (!again) c.A.sting(id);
    const go = () => {
      c.wipeRigs();
      c.sim.clearField();
      c.A.music(id === 'more' ? 'boards' : 'shore', 0);
      c.stage.start('upend', { id, B, K });
      c.cards(B.map((b) => b.t), () => this.page(id, K)); // prettier-ignore
    };
    again ? go() : c.wipe(go);
  }
  // the last page
  page(id, K) {
    const { c } = this,
      { run } = c,
      E = T.ENDTEXT[id],
      P = T.PAGE,
      nm = (L) => names(L.map((k) => MASTERS[k].name)),
      seen = U.ENDS.filter((k) => this.L.ends[k]),
      m = Math.floor(run.time / 60),
      ate = run.eaten.filter((k) => MASTERS[k]),
      sp = run.spared.filter((k) => MASTERS[k]);
    c.mode('end');
    $('up-h').textContent = P.head;
    $('up-t').textContent = E.title;
    $('up-g').innerHTML = this.stairs(run, id);
    const row = (a, b) => [el('dt', '', a), el('dd', '', b)];
    $('up-l').replaceChildren(
      ...row(P.ate, ate.length ? nm(ate) : P.nobody),
      ...row(P.spared, sp.length ? nm(sp) : P.nobody),
      ...row('It took', `${m} ${m === 1 ? 'minute' : 'minutes'} of fighting, and ${id === 'bottom' ? P.steps2.toLowerCase().replace('.', '') : P.steps.toLowerCase().replace('.', '')}`), // prettier-ignore
    );
    const L = [P.fell(run.deaths)];
    if (K.kid) L.push(P.kid(K.kid));
    if (K.pell) L.push(P.pell(K.pell));
    if (K.under) L.push(P.met);
    if (K.sea) L.push(P.sea);
    const tide = run.upper.from !== 'chair' && run.after ? this.x.depths().after2(run) : '';
    if (tide) L.push(tide);
    $('up-p').replaceChildren(el('p', '', L.join(' ')));
    const left = U.ENDS.filter((k) => !seen.includes(k));
    $('up-n').textContent =
      P.next[id] +
      ' ' +
      (!left.length ? P.left.none : left.length === 1 ? P.left.left2[left[0]] : id === 'more' ? P.left.more : K.under ? P.left.left1[0] : P.left.left1[1]); // prettier-ignore
    c.show('upage', '#up-go');
  }
  // eight steps, in the ink of each floor, and whoever you met on it: filled in if you ate them
  stairs(run, id) {
    const F = ['reeds', 'abbey', 'weir', 'deep', 'stair', 'wheel', 'glass', 'boards'],
      seats = [...(run.seats || []).slice(0, 5), ...run.upper.seats],
      hex = (h) => '#' + C(h).getHexString(),
      from = run.upper.from === 'chair' ? 5 : 0,
      w = 92,
      h = 21;
    let s = '';
    F.forEach((f, i) => {
      const x = 12 + i * w,
        y = 176 - i * h,
        off = i < from;
      s += `<path d="M${x} ${y}h${w}V204H${x}z" fill="${hex(PAL[f].floor)}" stroke="#1b0d2b" stroke-width="4"${off ? ' opacity=".35"' : ''}/><path d="M${x} ${y}h${w}v9h-${w}z" fill="${hex(PAL[f].edge)}"${off ? ' opacity=".35"' : ''}/>`; // prettier-ignore
      if (off) return;
      const k = seats[i],
        eat = run.eaten.includes(k);
      s += `<circle cx="${x + w / 2}" cy="${y - 13}" r="9" fill="${eat ? '#1b0d2b' : '#ffc400'}" stroke="#1b0d2b" stroke-width="4"/>`;
    });
    if (id === 'bottom') s += '<path d="M-6 192h18v12H-6z" fill="#ffdc96" stroke="#1b0d2b" stroke-width="4"/>';
    if (id === 'more') s += '<path d="M748 16h40" stroke="#1b0d2b" stroke-width="4" stroke-dasharray="7 6" fill="none"/>';
    return `<svg viewBox="-10 -14 800 222" role="img" aria-label="Eight steps">${s}</svg>`;
  }
  shut(again) {
    const { c } = this;
    c.store.set({ run: null });
    if (!again) return this.x.home();
    c.show(null);
    c.setRun(null);
    this.x.short();
  }
  // what the ledger says
  larder() {
    const L = this.L;
    if (!L.up) return [];
    return U.ENDS.map((k) => (L.ends[k] ? [T.ENDTEXT[k].title, 'found', 1] : ['The top of the stair', 'not found', 0]));
  }
  // for whoever shows people what to do next (goals): where this player is with all of this
  state() {
    const L = this.L;
    return { open: this.open(), looked: L.dust > 0, up: L.up, top: L.top, ends: Object.keys(L.ends), under: (this.c.led().tide || {}).below > 0 }; // prettier-ignore
  }

  // ------------------------------------------------------------ every frame
  draw(dt, clock) {
    const { c } = this,
      { sim, fx } = c,
      X = sim.up;
    if (sim.A.up) follow(sim.A, dt, !this.x.still());
    if (this.hot && random() < 0.2) fx.p(this.hot[0] + (random() - 0.5) * 0.3, 0.5, this.hot[1], 0, 0.9, 0, 0xffffff, 0.12, 1.2, -0.4); // prettier-ignore
    if (!X) return;
    this.stemsDraw(X, dt, clock);
    this.potsDraw(X, clock);
    this.mudDraw(X, clock);
    this.sprayDraw(X);
    this.coatDraw(X, sim.p, clock);
    for (const b of this.bobs) {
      b.t += dt;
      const u = clamp(b.t / b.T, 0, 1);
      b.m.position.set(b.x, 8 * (1 - u ** 3), b.z);
      b.m.scale.setScalar(b.t > b.T ? max(0.01, 1 - (b.t - b.T) / 0.3) : 1);
      if (b.t > b.T && !b.hit) {
        b.hit = 1;
        fx.burst(b.x, 0.1, b.z, 6, 0, TAU, 3, 0xffc93d, { up: 4, s: 0.08, T: 0.4 });
      }
    }
    this.bobs = this.bobs.filter((b) => (b.t < b.T + 0.3 ? true : (c.scene.remove(b.m), false)));
    const p = sim.p;
    if (X.spin && random() < 0.9) {
      const a = random() * TAU,
        r = X.spin.r * (0.4 + 0.6 * random()),
        v = 8 + 10 * (X.spin.t / X.spin.T);
      fx.p(p.x + sin(a) * r, 0.3 + random(), p.z + cos(a) * r, cos(a) * v, 1, -sin(a) * v, X.spin.fired ? 0xff7a2f : random() < 0.5 ? 0xe8774c : 0xffffff, 0.12, 0.35, 0); // prettier-ignore
    }
    if (X.hold && random() < 0.4) {
      const a = random() * TAU;
      fx.p(p.x + sin(a) * 5 * random(), 0.4 + 2.4 * random(), p.z + cos(a) * 4 * random(), 0, 0, 0, 0xfff4dc, 0.07, 0.9, 0);
    }
    for (const e of sim.enemies) {
      if (e.k === 'joiner' && e.st === 'act' && random() < 0.5) fx.p(e.x + (random() - 0.5), 1, e.z + (random() - 0.5), 0, 2, 0, 0xffdc96, 0.09, 0.6, 6); // prettier-ignore
      if (e.k === 'clay' && e.st !== 'dead' && random() < 0.12) fx.p(e.x + (random() - 0.5) * 2.4, 1.2, e.z + (random() - 0.5), 0, 0, 0, 0xe8774c, 0.1, 0.6, 9, 1); // prettier-ignore
      if ((e.k === 'top' || e.uGo) && (e.st === 'act' || e.uGo) && random() < 0.8) fx.p(e.x, 0.15, e.z, (random() - 0.5) * 5, 2.4, (random() - 0.5) * 5, 0xffc93d, 0.08, 0.35, 9); // prettier-ignore
    }
  }
  stemsDraw(X, dt, clock) {
    const { c } = this;
    for (const q of X.stems) {
      let m = this.stem.get(q);
      if (!m) this.stem.set(q, (m = sprout(c.scene, q)));
      const u = clamp(q.t / 0.8, 0, 1),
        g = u * u * (3 - 2 * u) * (1 + 0.14 * sin(u * PI));
      m.g.position.set(q.x, 0, q.z);
      m.jig = max(0, (m.jig || 0) - dt * 3);
      if (q.hp < (m.hp ?? q.hp)) m.jig = 1;
      m.hp = q.hp;
      if (q.fell) {
        const f = clamp(q.ft / 0.26, 0, 1),
          a = f * f * 1.5 + (q.ft > 0.26 ? -0.06 * sin(q.ft * 30) * max(0, 0.6 - q.ft) : 0);
        m.g.rotation.set(0, 0, 0);
        m.g.quaternion.setFromAxisAngle(AX.set(cos(q.a), 0, -sin(q.a)), a);
        m.g.scale.set(g, g * (q.ft > 0.6 ? max(0.01, 1 - (q.ft - 0.6) * 3.3) : 1), g);
      } else {
        m.g.rotation.set(
          0.05 * sin(clock * 1.7 + q.seed) + 0.16 * m.jig * sin(clock * 40),
          q.seed,
          0.05 * cos(clock * 1.4 + q.seed),
        );
        m.g.scale.set(0.3 + 0.7 * g, max(0.01, g), 0.3 + 0.7 * g);
      }
    }
    this.stem.forEach((m, q) => X.stems.includes(q) || (m.free(), this.stem.delete(q)));
  }
  potsDraw(X, clock) {
    const { c } = this;
    for (const q of X.pots) {
      let m = this.pot.get(q);
      if (!m) this.pot.set(q, (m = jar(c.scene, q)));
      const u = clamp(q.t / 0.45, 0, 1),
        fly = q.st === 'ride' && u < 1;
      if (fly) m.g.position.set(q.x0 + (q.x - q.x0) * u, 1.6 * (1 - u) + 1.8 * sin(u * PI), q.z0 + (q.z - q.z0) * u);
      else m.g.position.set(q.x, 0, q.z);
      const hot = q.st === 'glint';
      m.g.rotation.set(fly ? u * 6 : 0.1 * sin(clock * 6 + q.seed), clock * (hot ? 14 : 2.2), hot ? 0.16 * sin(clock * 50) : 0.09 * cos(clock * 5 + q.seed)); // prettier-ignore
      m.g.scale.setScalar(hot ? 1.05 + 0.35 * min(1, q.t / 0.4) : 1);
      m.in.material.uniforms.uCol.value.set(hot ? 0xffc400 : 0x5a1838);
    }
    this.pot.forEach((m, q) => X.pots.includes(q) || (m.free(), this.pot.delete(q)));
  }
  mudDraw(X, clock) {
    const { c } = this;
    while (this.mud.length < X.clay.length) {
      const m = new THREE.Mesh(MUDG, MUDM);
      m.frustumCulled = false;
      m.renderOrder = 0.6;
      const h = new THREE.Mesh(MUDG, MUDH);
      h.frustumCulled = false;
      h.renderOrder = 0.7;
      h.scale.set(0.42, 1, 0.3);
      h.position.set(-0.28, 0.004, -0.3);
      m.add(h);
      c.scene.add(m);
      this.mud.push(m);
    }
    this.mud.forEach((m, i) => {
      const q = X.clay[i];
      m.visible = !!q;
      if (!q) return;
      const k = min(1, q.t * 6) * min(1, (q.T - q.t) * 1.4);
      m.position.set(q.x, 0.014 + i * 0.001, q.z);
      m.scale.set(q.r * 1.12 * max(0.01, k), 1, q.r * 1.0 * max(0.01, k));
      m.rotation.y = q.seed + (c.sim.A.turn || 0);
      void clock;
    });
  }
  sprayDraw(X) {
    const { c } = this;
    // from the wind-up on, so that there is time to get behind something. What it says is what will happen
    const e = c.sim.enemies.find((o) => o.atk && o.atk.s.uSpray && o.st === 'pre'),
      L = X.sprays.slice();
    if (e && !L.length) {
      const q = this.guess && this.guess.e === e ? this.guess : (this.guess = { e, t: 0, T: 1, pre: 1 });
      Object.assign(q, { x: e.x, z: e.z, L: rays(c.sim, e.x, e.z), t: 0 });
      L.push(q);
    } else this.guess = null;
    for (const q of L) {
      let m = this.spr.get(q);
      if (!m) {
        m = new THREE.Mesh(new THREE.BufferGeometry(), sprayM());
        m.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RAYS * 6 + 1) * 3), 3));
        const I = [];
        for (let i = 0; i < RAYS * 6; i++) I.push(0, 1 + i, 1 + ((i + 1) % (RAYS * 6)));
        m.geometry.setIndex(I);
        m.frustumCulled = false;
        m.renderOrder = 2.6;
        c.scene.add(m);
        this.spr.set(q, m);
      }
      const P = m.geometry.attributes.position;
      for (let i = 0; i < RAYS * 6; i++) {
        const a = ((i - 2.5) / (RAYS * 6)) * TAU,
          l = min(26, q.L[Math.floor(i / 6)]);
        P.setXYZ(i + 1, sin(a) * l, 0, cos(a) * l);
      }
      P.needsUpdate = true;
      m.position.set(q.x, 0.033, q.z);
      m.material.uniforms.uP.value = q.pre ? 0 : clamp(q.t / q.T, 0, 1);
      m.material.uniforms.uA.value = q.pre ? 0.3 : 1;
    }
    this.spr.forEach((m, q) => {
      if (L.includes(q)) return;
      m.geometry.dispose();
      m.material.dispose();
      c.scene.remove(m);
      this.spr.delete(q);
    });
  }
  coatDraw(X, p, clock) {
    const n = p.st === 'dead' ? 0 : X.coats, // there is not much of you to put one on, in the middle of a dash
      flat = ['dash', 'reed'].includes(p.st);
    while (this.coats.length < n) {
      const i = this.coats.length,
        g = new THREE.Group(),
        m = ink([0xf4a63c, 0xe2508c, 0xffd487][i % 3], { shade: 0x9a3a4a, side: THREE.DoubleSide, rim: 0xfff0c0 });
      const k = lathe([[0.66, 1.05], [0.86, 0.72], [1.02, 0.36], [1.06, 0.26]], 22); // prettier-ignore
      const P = k.attributes.position;
      for (let j = 0; j < P.count; j++) {
        const a = Math.atan2(P.getX(j), P.getZ(j)),
          f = 1 + 0.06 * sin(a * 7) * (1.1 - P.getY(j));
        P.setX(j, P.getX(j) * f);
        P.setZ(j, P.getZ(j) * f);
      }
      k.computeVertexNormals();
      g.add(part(k, m, { sh: false }));
      this.c.scene.add(g);
      this.coats.push(g);
    }
    this.coats.forEach((g, i) => {
      g.visible = i < n && !flat;
      if (!g.visible) return;
      g.position.set(p.x, 0.1 + i * 0.17 + (p.y || 0) + 0.02 * sin(clock * 3 + i), p.z);
      g.rotation.y = p.a + i * 0.7;
      g.scale.set(1 - i * 0.07, 0.9, 1 - i * 0.07);
    });
  }
  // called whenever a place is cleared away
  wipe() {
    this.stem.forEach((m) => m.free());
    this.stem.clear();
    this.pot.forEach((m) => m.free());
    this.pot.clear();
    this.mud.forEach((m) => (m.visible = false));
    this.spr.forEach((m) => (m.geometry.dispose(), m.material.dispose(), this.c.scene.remove(m)));
    this.spr.clear();
    this.coats.forEach((g) => (g.visible = false));
    this.bobs.forEach((b) => this.c.scene.remove(b.m));
    this.bobs = [];
    this.guess = null;
    this.clean();
    if (this.unask) this.unask();
  }
  event(v) {
    const { fx, A, float, sh, banner, sim, cam } = this.c,
      p = sim.p,
      e = v.e;
    if (this.c.run && this.c.run.deeds && !this.c.run.kidL && heed(this.c.run.deeds, D.add, v, sim)) this.x.look();
    switch (v.k) {
      case 'glint':
        if (e.atk && e.atk.s.uTrail) {
          const L = [[e.atk.shape, sim.glint], ...sim.after.filter((q) => q.e === e && q.t === 0).map((q) => [q.shape, q.T])];
          L.forEach(([s, T0]) => this.bob(s.x, s.z, T0));
        }
        break;
      case 'upturn':
        sound(A, 'upturn');
        float('the other way', p.x, p.z, 'dim');
        break;
      case 'upnail':
        sound(A, 'upnail');
        fx.burst(v.x, 0.1, 0, 10, 0, TAU, 4, 0xffdc96, { up: 5, s: 0.1, T: 0.6 });
        fx.mark({ t: 'line', x: v.from, z: -v.z, a0: 0, len: v.z * 2, w: 2 }, true, v.T, 'z');
        break;
      case 'upgone':
        sound(A, 'upgone');
        for (let i = 0; i < 12; i++) fx.p(v.x + (random() - 0.5) * 2, 0, (random() - 0.5) * 9, 0, 3, 0, 0xffdc96, 0.11, 0.7, 12);
        break;
      case 'upsprout':
        sound(A, 'upsprout');
        fx.burst(v.x, 0.1, v.z, 9, 0, TAU, 3, 0x6a2f3a, { up: 5, s: 0.1, T: 0.5 });
        break;
      case 'upchop':
        sound(A, 'upchop');
        fx.burst(v.x, 1, v.z, 8, v.a, 2, 6, 0x8fdc4a, { up: 4, s: 0.1 });
        fx.star(v.x, 1.1, v.z, 0.7, 0xffffff, 0.4, 0.6, cam);
        break;
      case 'upfell':
        sound(A, 'upfell');
        if (!this.told) ((this.told = 1), float('timber', v.x, v.z, 'good'));
        break;
      case 'upthud':
        sound(A, 'upthud');
        sh(0.4);
        this.c.world.impact(v.x, v.z, 0.6);
        fx.burst(v.x, 0.2, v.z, 24, 0, TAU, 6, 0x8fdc4a, { up: 6, s: 0.13, T: 0.7 });
        break;
      case 'upshelf':
        A.play('swing', { n: 0, k: 'clay' });
        break;
      case 'uppot':
        sound(A, 'uppot');
        fx.star(v.x, 1.0, v.z, 0.9, 0xffc400, 0, 0, cam);
        break;
      case 'upcrack':
        sound(A, v.cut ? 'upsmash' : 'upcrack');
        fx.burst(v.x, 0.5, v.z, v.hot ? 20 : 12, 0, TAU, 6, 0xf39a6a, { up: 5, s: 0.12, T: 0.6 });
        if (v.cut) float('smash', v.x, v.z, 'good');
        break;
      case 'updaub':
        sound(A, 'updaub');
        fx.burst(v.x, 0.2, v.z, 18, 0, TAU, 5, 0xe8774c, { up: 5, s: 0.15, spl: 1 });
        break;
      case 'upsoak':
        sound(A, 'upsoak');
        sh(0.5);
        for (let i = 0; i < 70; i++) {
          const a = random() * TAU,
            l = v.q.L[Math.floor((a / TAU) * RAYS) % RAYS] * (0.15 + 0.8 * random());
          fx.p(v.x + sin(a) * min(13, l), 0.4, v.z + cos(a) * min(13, l), sin(a) * 7, 3, cos(a) * 7, random() < 0.5 ? 0x7fd8ff : 0xffffff, 0.12, 0.5, 9); // prettier-ignore
        }
        break;
      case 'updry':
        sound(A, 'updry');
        float('dry', v.x, v.z, 'good');
        break;
      case 'uptear':
        sound(A, 'uptear');
        float('he cannot help it', e.x, e.z, 'dim');
        break;
      case 'uptick':
        sound(A, 'uptick');
        fx.ring(e.x, e.z, 0.3, 3.2, 0.35, 0xff3f5f, 0.2);
        break;
      case 'updoor':
        sound(A, 'updoor');
        break;
      case 'upspin':
        sound(A, 'upspin');
        fx.ring(v.x, v.z, v.r, 1, 0.9, 0xe8774c, 0.4);
        break;
      case 'upspun':
        sound(A, 'upspun');
        sh(0.45);
        fx.ring(v.x, v.z, 0.6, v.r * 1.3, 0.35, 0xffffff, 0.6);
        break;
      case 'uphold':
        sound(A, 'uphold');
        A.breath && A.breath(v.T * 0.8);
        this.c.world.hush(0xfff4dc, 0.7, 0xffc93d);
        fx.ring(v.x, v.z, 0.4, 14, 0.7, 0xffc93d, 0.5);
        break;
      case 'upsave':
        A.play('hit', { k: 'clock' });
        fx.star(e.x, 1.2, e.z, 0.6, 0xffc93d, random() * 3, 0.5, cam);
        break;
      case 'upgo':
        this.c.world.hush(0, 0);
        sound(A, 'upgo');
        if (v.n) float(`${v.n} at once`, v.x, v.z, 'good');
        break;
      case 'upagain':
        fx.slash(e.x, 1.1, e.z, v.a, 2.2, 2.4, random() < 0.5 ? 1 : -1, 0xffc93d, { T: 0.2 });
        break;
      case 'upstrike':
        sound(A, 'upstrike');
        fx.ring(v.x, v.z, 0.4, 4.8, 0.3, 0xffc93d, 0.3);
        break;
      case 'updress':
        sound(A, 'updress');
        fx.ring(v.x, v.z, 2, 0.6, 0.35, 0xf4a63c, 0.5);
        break;
      case 'upcoat':
        sound(A, 'upcoat');
        float(v.n ? `${v.n} left` : 'that was the last one', v.x, v.z, 'good');
        fx.burst(v.x, 0.9, v.z, 26, 0, TAU, 8, 0xf4a63c, { up: 5, s: 0.15, T: 0.7 });
        sh(0.35);
        break;
      case 'uponce':
        sound(A, 'uponce');
        float('one more', p.x, p.z, 'good');
        break;
      case 'upcup':
        sound(A, 'upcup');
        break;
      case 'mine':
        if (v.what === 'uphammer') {
          sound(A, 'uphammer');
          sh(0.5);
          fx.ring(v.x, v.z, 0.4, v.shape.r * 1.1, 0.35, 0xffd84a, 0.6);
          fx.burst(v.x, 0.2, v.z, 22, 0, TAU, 6, 0xffdc96, { up: 6, s: 0.13 });
        }
        break;
      case 'strike':
        // whatever it is made of, on top of the ordinary swing
        if (e && UPFOLK[e.k]) sound(A, e.k);
        break;
      case 'kill':
        if (e && e.d.splits) sound(A, 'split');
        break;
      case 'cue':
        if (v.c === 'helper' && v.who === 'chair') {
          this.c.friend(RIGS.first(this.c.scene), e.x - 2.4 - e.r, e.z + 0.8, 2.6, 'first', PI / 2);
          banner('“Excuse me”', 'It has brought the chair');
          A.play('walkon');
          sh(0.5);
        }
        break;
      case 'phase':
        if (e.k === 'joiner' && sim.A.lo != null) this.c.later(() => sim.state === 'fight' && A.play('knock'), 500);
        break;
      case 'hit':
        // a drawing does not mind
        if (e.d.drawn && !v.dmg && !e.uTold) ((e.uTold = 1), float('there is nobody there yet', e.x, e.z, 'dim'));
        if (e.d.face && Math.abs(((v.a + PI - e.uA + 3 * PI) % TAU) - PI) > 1.9 && !e.uBack) ((e.uBack = 1), float('from behind', e.x, e.z, 'good')); // prettier-ignore
        break;
    }
  }
  // for the tests
  get sounds() {
    return { SOUND, make: sound };
  }
  bob(x, z, T0) {
    const m = part(BOBG, BOBM, {});
    m.position.set(x, 9, z);
    this.c.scene.add(m);
    this.bobs.push({ m, x, z, T: T0, t: 0 });
  }
}
// ---------------------------------------------------------------- what grows, what rolls, and what is wet
const AX = V(),
  once = {},
  made1 = (k, f) => once[k] || (once[k] = f());
const BOBG = lathe([[0, 0], [0.18, 0.36], [0.24, 0.56], [0.14, 0.68], [0.08, 0.8], [0, 0.82]], 14), // prettier-ignore
  BOBM = ink(0xffc93d, { shade: 0x9a4a2a, gloss: 0.92 }),
  MUDG = (() => {
    const g = new THREE.CircleGeometry(1, 36),
      p = g.attributes.position;
    for (let i = 1; i < p.count; i++) {
      const a = Math.atan2(p.getY(i), p.getX(i)),
        k = 0.9 + 0.09 * sin(a * 4 + 1) + 0.06 * sin(a * 7);
      p.setXY(i, p.getX(i) * k, p.getY(i) * k);
    }
    return g.rotateX(-PI / 2);
  })(),
  MUDM = new THREE.MeshBasicMaterial({ color: C(0xe8774c), transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false }), // prettier-ignore
  MUDH = new THREE.MeshBasicMaterial({
    color: C(0xffc9a0),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    toneMapped: false,
  });
const sprayM = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uP: { value: 0 }, uA: { value: 1 }, uSafe: G.uSafe },
    vertexShader: `varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float uP,uA,uSafe;void main(){float r=length(v)/14.,st=step(.5,fract((v.x+v.y)*1.6)),f=step(r,uP);vec3 c=vec3(1.,.12,.24);float a=mix(.4+st*.26,.84,f);if(uSafe>.5){c=mix(vec3(.3,.02,.1),vec3(1.),st*.8);a=.7;}gl_FragColor=vec4(c,a*uA);}`,
  });
// a stem as thick as you are, some leaves, and something on the end of it
function sprout(scene, q) {
  const n = q.seed % 3,
    m = made1('sp', () => ({
      s: ink(0x3fae5a, { shade: 0x14584a, rim: 0xc8ffb0, gloss: 0.95 }),
      l: ink(0x2a8a50, { shade: 0x0d4a40, rim: 0x9ff0a0 }),
      b: [0xff7a2f, 0xffd23d, 0xffffff].map((c) => ink(c, { shade: C(c).lerp(C(0x9a2a5a), 0.55).getHex(), rim: 0xffffff, gloss: 0.94 })), // prettier-ignore
      e: ink(0x7a2246),
    })),
    G1 = made1('sg', () => {
      const st = lathe([[0.44, 0], [0.3, 0.2], [0.25, 0.9], [0.27, 1.6], [0.2, 2.2], [0, 2.24]], 14), // prettier-ignore
        lf = merge([0, 1, 2, 3, 4].map((i) => ball(0.42, 11, 7).scale(0.6, 0.16, 1.15).translate(0, 0, 0.5).rotateX(-0.42).translate(0, 0.24 + (i % 2) * 0.5, 0.1).rotateY((i / 5) * TAU))), // prettier-ignore
        pt = [0, 1, 2, 3, 4, 5, 6].map((i) => ball(0.4, 11, 8).scale(0.62, 0.26, 1).translate(0, 0, 0.42).rotateX(-0.55).rotateY((i / 7) * TAU)); // prettier-ignore
      return { st, lf, fl: merge(pt).translate(0, 2.32, 0), md: ball(0.25, 14, 10).translate(0, 2.42, 0), bd: ball(0.52, 18, 13).scale(1, 1.15, 1).translate(0, 2.55, 0), cp: merge([0, 1, 2, 3, 4].map((i) => new THREE.ConeGeometry(0.14, 0.5, 5).scale(1, 1, 0.35).translate(0, 0.2, 0).rotateX(0.75).translate(0, 2.0, 0.24).rotateY((i / 5) * TAU))) }; // prettier-ignore
    }),
    g = new THREE.Group();
  g.add(part(G1.st, m.s, {}), part(G1.lf, m.l, {}));
  if (n === 2) g.add(part(G1.bd, m.b[0], {}), part(G1.cp, m.l, { sh: false }));
  else g.add(part(G1.fl, m.b[n ? 1 : 0], {}), part(G1.md, n ? m.e : m.b[2], { sh: false }));
  scene.add(g);
  const b = { g };
  batch(b);
  return { g, free: () => (unbatch(b), scene.remove(g)) };
}
function jar(scene, q) {
  const G1 = made1('jg', () => lathe([[0, 0], [0.3, 0], [0.5, 0.26], [0.52, 0.52], [0.34, 0.82], [0.32, 0.92], [0.42, 1.02], [0.38, 1.03], [0.28, 0.9]], 20)), // prettier-ignore
    g = new THREE.Group(),
    m = made1('jm', () => [0xf39a6a, 0x6f9cff, 0xffe0b0].map((c) => ink(c, { shade: C(c).lerp(C(0x5a1a5a), 0.6).getHex(), rim: 0xffffff, gloss: 0.93, side: THREE.DoubleSide }))), // prettier-ignore
    r = made1('jr', () => new THREE.TorusGeometry(0.5, 0.05, 6, 22).rotateX(PI / 2)),
    i = part(new THREE.CircleGeometry(0.3, 18).rotateX(-PI / 2), ink(0x5a1838, { glow: 1 }), {
      p: [0, 0.86, 0],
      out: false,
      sh: false,
    });
  g.add(part(G1, m[q.seed % 3], {}), part(r, made1('jb', () => ink(0x2f5fe0)), { p: [0, 0.44, 0], out: false, sh: false }), i); // prettier-ignore
  scene.add(g);
  return { g, in: i, free: () => (i.geometry.dispose(), i.material.dispose(), scene.remove(g)) };
}
void QUAD;
void stands;
void TECHS;
void LESSONS;
void isUpper;
