// The coast on the page: the raft, what you pack, the map, each place as you arrive, being carried, and what the arts look like.
// The rules are in road.js, roadsim.js and roadarts.js; the words are in roadtalk.js. main.js makes one of these beside depths.
import * as THREE from 'three';
import { C, V, ink, part, Strands, clamp, lerp, lathe, TAU } from './gfx.js';
import * as R from './road.js';
import { FOLK, REST, isCoast } from './roaddata.js';
import * as T from './roadtalk.js';
import * as Talk from './shoretalk.js';
import { RoadMap, CSS } from './roadmap.js';
import { follow } from './roadlands.js';
import { MASTERS, TECHS, LESSONS, BLADES } from './data.js';
import { mutation } from './forge.js';
import { RIGS } from './rigs.js';
import { PAL } from './world.js';
import { Actor } from './shore.js';
import { batch } from './batch.js';
import * as D from './deeds.js';
import './roadrigs.js';
import { tune } from './roadscore.js';
import './roadscenes.js';
import './roadshore.js';
const $ = (id) => document.getElementById(id),
  { sin, cos, PI, min } = Math;
const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
// said once, the first time one of them is in front of you
const HINT = {
  hop: 'There are always several. One cut each',
  brolly: 'Nothing gets through from the front. Go round, or answer it',
  splice: 'Two of them, one rope. The rope can be cut',
  moor: 'If it lands you are tied up like a boat. Cut the chain',
  skim: 'Its stones land one after another. Move, or knock one back',
  bellow: 'It hardly hurts. You end up somewhere else',
  limp: 'Shut while you are close. It cannot hold its breath for ever',
  ditto: 'It does what you just did',
};
const LAW = {
  spit: 'Long and thin. Knock them off the side',
  ring: 'You can dash over the hole. You cannot stand in it',
  bank: 'It is an island. For now',
  back: 'It is alive. When it groans, it is about to lean',
  deck: 'Everything here goes the way the wind goes',
};
const CSS2 =
  CSS +
  `
body[data-panel=road] #hud,body[data-panel=pack] #hud{opacity:0}
#pack{align-items:center;justify-content:center;background:color-mix(in srgb,var(--ink) 66%,transparent)}
#pack .in{width:min(920px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:var(--cream);padding:22px 26px 24px;display:grid;gap:12px;box-shadow:inset 0 0 0 5px var(--cream),inset 0 0 0 8px var(--ink),8px 8px 0 var(--ink)}
#pack h2{font-size:clamp(28px,4vw,46px)}#pack h3{font:400 18px Dela,Impact}#pack .cs{display:flex;flex-wrap:wrap;gap:8px}
#pack .cs button{min-height:46px;padding:6px 14px 7px;font-weight:700;font-size:16px;background:#fff;box-shadow:inset 0 0 0 3px var(--ink)}#pack .cs button[aria-pressed=true]{background:var(--gold)}
#pack .de{font-size:15px;min-height:2.7em}#pack .row{margin-top:4px}
@media(max-height:480px){#pack{padding:8px 16px}#pack .in{padding:12px 18px;gap:6px}#pack h2{font-size:24px}#pack .cs button{min-height:44px;font-size:14px;padding:4px 10px}#pack .de{min-height:0;font-size:14px}#pack .cs{gap:6px}}
@media(max-width:760px){#pack{padding:12px}#pack .in{padding:18px 16px}}
.pick.door.road svg{stroke:#fff4dc}`;
const envelope = (() => {
  let g, m;
  return (own) => {
    g = g || {
      a: new THREE.BoxGeometry(0.72, 0.08, 0.5),
      b: (() => {
        const s = new THREE.Shape();
        s.moveTo(-0.36, 0.24);
        s.lineTo(0.36, 0.24);
        s.lineTo(0, -0.06);
        s.lineTo(-0.36, 0.24);
        const q = new THREE.ShapeGeometry(s);
        q.rotateX(-PI / 2);
        q.translate(0, 0.05, 0);
        return q;
      })(),
      c: new THREE.CircleGeometry(0.1, 12).rotateX(-PI / 2).translate(0, 0.062, 0.05),
      d: new THREE.CircleGeometry(0.62, 20).rotateX(-PI / 2).translate(0, -0.05, 0),
    };
    m = m || [0xfffaf0, 0xe8d8c0, 0xff3b2f, 0xffc400, 0x7de3ff, 0x1b0d2b].map((c) => new THREE.MeshBasicMaterial({ color: C(c), toneMapped: false })); // prettier-ignore
    const q = new THREE.Group(),
      o = new THREE.Mesh(g.a, m[5]);
    o.scale.set(1.16, 0.7, 1.24);
    o.position.y = -0.03;
    q.add(
      new THREE.Mesh(g.d, own ? m[4] : m[3]),
      o,
      new THREE.Mesh(g.a, m[0]),
      new THREE.Mesh(g.b, m[1]),
      new THREE.Mesh(g.c, m[2]),
    );
    q.children.forEach((e) => (e.frustumCulled = false));
    q.userData.ring = q.children[0];
    return q;
  };
})();
export class Coast {
  // c: what depths.js was given. x: the few things only this needs. See the call in main.js
  constructor(c, x) {
    this.c = c;
    this.x = x;
    const s = document.createElement('style');
    s.textContent = CSS2;
    document.head.append(s);
    const p = el('section', 'panel');
    p.id = 'pack';
    p.innerHTML = '<div class="in"><h2>What are you taking?</h2><div id="pk-l"></div><div class="row"><button class="btn" id="pk-go" data-first>Push off</button><button class="btn alt" id="pk-no">Not yet</button></div></div>'; // prettier-ignore
    document.body.insertBefore(p, $('maw'));
    this.map0 = new RoadMap({ path: (k) => x.path(k) });
    this.R = R;
    this.letters = [];
    this.hs = [];
    this.roll = 0;
    this.lineI = {};
  }
  get L() {
    return R.mendRoadLed(this.c.led().road);
  }
  set(p) {
    this.c.setLed({ road: { ...this.L, ...p } });
  }
  open() {
    return Object.keys(this.c.store.get().ends || {}).length > 0;
  }
  on() {
    return !!(this.c.run && this.c.run.road);
  }
  J() {
    return this.c.run.road;
  }
  name(run) {
    const q = R.node(run.road);
    return q.kind === 'start' ? 'The raft' : q.name;
  }
  // ------------------------------------------------------------ the shore: a raft, and later on the sea
  build(S) {
    if (!this.open()) return;
    this.S = S;
    const [x, z] = S.L.raft,
      M = S.M,
      a = S.tall ? 0.2 : -0.35;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = a;
    S.g.add(g);
    const put = (geo, m, X, Y, Z, o = {}) => S.put(geo, m, X, Y, Z, { to: g, dyn: 1, ...o });
    for (let i = 0; i < 6; i++) put(new THREE.CylinderGeometry(0.19, 0.2 + 0.03 * sin(i * 3), 2.7 + 0.3 * sin(i * 2.4), 8), i % 3 === 1 ? M.red : M.wood, -0.95 + i * 0.38, 0.14, 0, { r: [PI / 2, 0, 0.03 * sin(i * 5)] }); // prettier-ignore
    for (const k of [-0.85, 0.8])
      put(new THREE.BoxGeometry(2.5, 0.12, 0.2), M.cream, 0, 0.36, k, { r: [0, 0.05 * k, 0], sh: false });
    put(new THREE.CylinderGeometry(0.06, 0.08, 2.9, 7), M.wood, 0, 1.6, -0.3);
    const sail = part(new THREE.PlaneGeometry(1.5, 1.5, 6, 1), ink(0xfff1d8, { shade: 0xe0a0a8, side: THREE.DoubleSide }), { p: [0.02, 2.1, -0.2] }); // prettier-ignore
    g.add(sail);
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ color: C(0xff3b2f), toneMapped: false, side: THREE.DoubleSide })); // prettier-ignore
    patch.position.set(0.25, -0.2, 0.05);
    sail.add(patch);
    S.run.push((t) => {
      g.position.y = 0.05 * sin(t * 1.4);
      g.rotation.z = 0.03 * sin(t * 1.1);
      const P = sail.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) P.setZ(i, 0.22 * sin((P.getX(i) + 0.75) * 2.1) + 0.04 * sin(t * 5 + P.getX(i) * 4));
      P.needsUpdate = true;
      sail.geometry.computeVertexNormals();
    });
    const half = () => (this.c.store.get().run || {}).road;
    S.thing({
      id: 'raft', x: x * 0.94, z: z * 0.94, r: 0, reach: 2.7, h: 3.0, talk: 1,
      name: () => T.RAFT.name,
      desc: () => (half() ? T.RAFT.half : this.L.n ? T.RAFT.again : T.RAFT.first),
      verb: () => (half() ? 'Get back on' : 'Get on'),
      new: () => !this.L.asked,
      use: () => this.ask(),
    }); // prettier-ignore
    if (this.L.done) this.sea(S);
  }
  // twice a day, which is every other time you look
  sea(S) {
    const day = S.S.day,
      L = this.L,
      inn = day % 2 === 0,
      [x, z] = S.L.rest;
    if (inn) {
      const A = new Actor('rest', S.g, x, z, S.tall ? 0.6 : 0.5, null, S.tall ? 0.62 : 0.7);
      A.k = 'rest';
      A.y = -0.9;
      S.actors.push(A);
      A.act = (t) => {
        A.y = -0.75 + 0.18 * sin(t * 0.8);
        const p = this.c.sim.p;
        A.a = clamp(Math.atan2(p.x - A.x, p.z - A.z), -1.2, 1.4);
      };
      S.thing({
        id: 'rest', talk: 1, x: x * 0.8, z: z * 0.8, r: 0, reach: 2.6, h: 2.6,
        name: () => 'The Rest of You', desc: () => 'Is in', verb: () => 'Talk to',
        new: () => L.day !== day,
        use: () => {
          const q = this.L,
            V0 = T.VISITS,
            first = q.day !== day,
            say = first ? V0[q.sat % V0.length] : [T.VISITSMALL[day % T.VISITSMALL.length]];
          if (first) this.set({ sat: q.sat + 1, day });
          S.speak(S.parse(say, 'rest'), A, 'rest');
        },
      }); // prettier-ignore
    } else if (L.day !== day) {
      // and when it is out, it has left something
      const q = T.LEFT[(day >> 1) % T.LEFT.length],
        X = x * 0.72,
        Z = z * 0.74;
      const o = S.put(lathe([[0, 0], [0.3, 0.02], [0.34, 0.3], [0.2, 0.42], [0, 0.44]], 12), S.M.cream, X, 0, Z, { dyn: 1 }); // prettier-ignore
      S.put(new THREE.TorusGeometry(0.2, 0.05, 6, 14), S.M.teal, X, 0.46, Z, { dyn: 1, sh: false });
      S.thing({
        id: 'left', talk: 1, x: X, z: Z, r: 0.2, reach: 1.6, h: 1.2,
        name: () => q[0], desc: () => (this.L.day === day ? 'You have it' : 'It is still wet'), verb: () => (this.L.day === day ? '' : 'Pick up'),
        new: () => this.L.day !== day,
        use: () => {
          this.set({ day, gift: q[2] });
          o.visible = false;
          S.speak([{ w: null, t: q[1] }, { w: null, t: { heal: '+10 health for the next time you go anywhere.', charge: 'One more art charge for the next time you go anywhere.', whet: 'Your blade cuts 12% harder, the next time you go anywhere.' }[q[2]] }], { x: X, z: Z, top: () => 1, S: 1 }, null); // prettier-ignore
        },
      }); // prettier-ignore
    }
  }
  // what the sea left, taken with you wherever you go next
  carryGift(p) {
    const g = this.L.gift;
    if (!g) return;
    if (g === 'heal') ((p.max += 10), (p.hp += 10));
    if (g === 'charge') p.meter = min(p.meterMax, p.meter + 1);
    if (g === 'whet') p.whet = (p.whet || 0) + 1;
    this.set({ gift: null });
  }
  // ------------------------------------------------------------ what it changes on the stair
  // whoever you spared out here knows where you live now, and that you go up a stair
  stair(run) {
    if (!this.L.n || run.rush) return;
    const home = Talk.homes(this.x.shore().S, this.c.led());
    if (home.includes('horse')) run.cavalry = 1;
    if (home.includes('pen')) run.letters = 1;
    if (home.includes('house')) run.lodging = 1;
  }
  lodging() {
    return !!this.c.run.lodging && !this.on();
  }
  door(k) {
    return k === 'pool' && this.lodging() ? T.LODGING : null;
  }
  pool() {
    const { run } = this.c;
    if (run.lodging) return T.LODGED[run.floor % T.LODGED.length];
    if (!run.letters || run.wrote) return null;
    run.wrote = 1;
    this.c.sim.p.whet++;
    return [...T.POSTED[(this.x.shore().S.day || 0) % T.POSTED.length], 'Your blade cuts 12% harder.'];
  }
  // it always took you back. You had never thought of it as somebody
  dead() {
    if (!this.L.done) return;
    const p = $('dead').querySelector('p');
    p.firstChild.textContent = p.textContent.replace('It always does. You are mostly tide.', 'It is very careful about it now. It has put something over you, in case you are cold.'); // prettier-ignore
  }
  // ------------------------------------------------------------ setting out
  ask() {
    const { c } = this,
      run = c.store.get().run;
    if (!this.L.asked) {
      this.set({ asked: 1 });
      return this.S.speak(T.FIRST.map((t) => ({ w: null, t })), { x: this.S.L.raft[0], z: this.S.L.raft[1], top: () => 2.6, S: 1 }, null); // prettier-ignore
    }
    if (!run) return this.pack();
    const O = $('sa-o'),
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
      ...(run.road
        ? [
            opt('Carry on', `${this.name(run)}. The sea is where you left it.`, () => (c.show(null), this.x.up('cont')), 1),
            opt('Start again', 'A different way along, with nothing in you.', () => this.pack()),
          ]
        : [opt('Go along instead', 'Your hunt up the stair will be over.', () => this.pack())]),
      opt('Not yet', 'Stay a while.', back, !run.road),
    );
    this.x.shore().askBack = back;
    c.show('shask');
  }
  pack() {
    const { c } = this,
      led = c.led(),
      arts = R.arts(led),
      les = R.lessons(Talk.homes(this.x.shore().S, led)).filter((k) => k !== 'first');
    let art = arts[0] || null,
      lesson = les[0] || null;
    const L = $('pk-l'),
      group = (title, list, T0, get, set) => {
        if (!list.length) return [];
        const de = el('p', 'de'),
          row = el('div', 'cs'),
          tell = () => (de.textContent = T0[get()].desc);
        list.forEach((k) => {
          const b = el('button', '', T0[k].name);
          b.setAttribute('aria-pressed', k === get());
          b.onclick = () => {
            set(k);
            c.A.play('ui');
            [...row.children].forEach((q) => q.setAttribute('aria-pressed', q === b));
            tell();
          };
          row.append(b);
        });
        tell();
        return [el('h3', '', title), row, de];
      };
    L.replaceChildren(
      el('p', '', `${BLADES[led.blade].name}, because you would not go anywhere without it.${arts.length || les.length ? '' : ' There is nothing else.'}`), // prettier-ignore
      ...group(
        'One art, from somebody you ate',
        arts,
        TECHS,
        () => art,
        (k) => (art = k),
      ),
      ...group(
        'One lesson, from somebody at home',
        les,
        LESSONS,
        () => lesson,
        (k) => (lesson = k),
      ),
    );
    $('pk-go').onclick = () => {
      c.A.play('ok');
      c.show(null);
      this.pick0 = { art, lesson };
      this.x.up('road');
    };
    this.back = () => {
      c.show(null);
      this.x.shore().hold = 0.3;
    };
    $('pk-no').onclick = this.back;
    c.show('pack', '#pk-go');
  }
  // a run has been made; make it this kind
  began(run) {
    const led = this.c.led(),
      t = this.x.tide();
    R.begin(Math.random, run, led, t);
    run.floor = 0;
    run.kept = undefined;
    D.add(run.deeds, 'road');
  }
  loaded() {
    // straight after the first load() of a journey
    const P = this.pick0 || {},
      p = this.c.sim.p;
    R.pack(p, P.art, P.lesson);
    this.carryGift(p);
    const J = this.J();
    this.set({ n: this.L.n + 1, last: J.order.join() });
  }
  setOut() {
    const { c } = this;
    c.world.set(this.J().order[0], 0);
    c.sim.clearField();
    c.A.music('coast', 0);
    c.stage.start('along', { way: 'raft', first: 1, gap: 2 });
    const L = this.L;
    c.cards([L.n > 1 ? T.OFF[L.n % T.OFF.length] : T.OFF[0], ...(L.n > 1 ? [] : ['There is a map. Somebody has drawn it, and somebody else has corrected it.'])], () => this.map(true)); // prettier-ignore
  }
  // ------------------------------------------------------------ the map
  line() {
    const J = this.J(),
      g = R.gap(J),
      L = T.NEAR[T.nearness(g)],
      n = (J.step * 7 + J.seed) % L.length;
    return L[n];
  }
  map(first) {
    const { c } = this,
      J = this.J();
    c.cine(null);
    c.mode('reward');
    c.run.fell = J.fell;
    c.snap();
    this.x.quiet();
    c.stage.stop();
    c.show('road');
    this.map0.draw({
      R: J,
      line: this.line(),
      pick: (id) => this.go(id),
      wait: () => {
        c.A.play('dash');
        R.wait(J);
        c.snap();
        this.redraw();
      },
    });
    this.focus();
    c.A.music('coast', R.gap(J) < 1.8 ? 1 : 0);
    if (!first) return;
  }
  redraw() {
    const Q = this.map0.Q;
    Q.line = this.line();
    this.map0.draw(Q);
    this.focus();
    if (R.gap(this.J()) < 0.6) this.c.A.play('knock');
  }
  focus() {
    const b = this.map0.list.querySelector('[data-first]');
    if (b && this.c.device() !== 'touch') b.focus({ preventScroll: true });
  }
  go(id) {
    const { c } = this,
      J = this.J();
    if (this.x.panel() !== 'road') return;
    const q = R.travel(J, id);
    if (!q) return;
    c.A.play('ok');
    c.snap();
    if (J.done[id]) return this.redraw(); // straight through somewhere you have already been
    if (this.x.calm) return c.wipe(() => this.arrived());
    c.wipe(() => {
      c.wipeRigs();
      c.sim.clearField();
      c.show(null);
      c.world.set(q.to.region === 'open1' ? 'open1' : q.to.region, 0);
      c.mode('climb');
      c.stage.start('along', { way: q.way, gap: R.gap(J), T: this.seen(q.way) ? 1.9 : 3.0 });
    });
  }
  seen(k) {
    const w = this.L.met['w_' + k];
    if (!w) this.set({ met: { ...this.L.met, ['w_' + k]: 1 } });
    return w;
  }
  place() {
    const q = R.node(this.J());
    this.c.world.set(q.region, q.id, q.kind === 'master' ? q.who : null);
  }
  // you are there. What is there?
  arrived() {
    const { c } = this,
      J = this.J(),
      q = R.node(J);
    c.cine(null);
    c.stage.stop();
    c.wipeRigs();
    if (q.kind === 'start' || J.done[q.id]) return this.map();
    if (R.FIGHTS.includes(q.kind)) return this.level();
    this.place();
    c.sim.clearField();
    c.A.music(tune(q.region), 0);
    if (q.kind === 'pool') {
      R.restHere(c.sim, c.run);
      c.sim.p.x = -1;
      c.sim.p.z = 0.5 + this.front(q);
      c.cine({ k: 'beach' });
      c.mode('cards');
      return c.cards(T.QUIET[(J.seed + q.id) % T.QUIET.length], () => this.x.ripen(true, () => this.map()), q.name);
    }
    if (q.kind === 'flotsam') return this.washed(q);
    this.someone(q);
  }
  // where there is a hole in the middle, people sit in front of it
  front(q) {
    return q.region === 'ring' ? 4.2 : 0;
  }
  // and where somebody goes down on their knees
  seat(e) {
    if (!this.on() || !this.c.sim.A.id) return;
    if (this.c.sim.A.hole) Object.assign(e, { x: clamp(e.x, 0, 1.6), z: 4.5 });
    else if (this.c.sim.A.kind === 'bar') e.z = clamp(e.z, -1.2, 0.8);
  }
  washed(q) {
    const { c } = this,
      J = this.J(),
      m = R.giveBack(c.sim, c.run);
    J.done[q.id] = 1;
    const Z = this.front(q);
    c.sim.p.x = -1.2;
    c.sim.p.z = 1 + Z;
    c.sim.p.a = 1.2;
    this.parcel(1.2, 0.6 + Z);
    let L;
    if (m) L = T.WASHED.yours(m.name);
    else {
      const i = (J.seed + q.id) % 3;
      L = T.WASHED.none[i];
      if (i === 0) ((c.sim.p.max += 15), (c.sim.p.hp += 15), (L = [...L, '+15 maximum health.']));
      if (i === 1) ((c.sim.p.meter = min(c.sim.meterCap, c.sim.p.meter + 1)), (L = [...L, 'One art charge.']));
      if (i === 2) (c.sim.heal(45), (L = [...L, 'You feel looked after. Heal 45.']));
    }
    c.cine({ k: 'kneel', e: { x: 1.2, z: 0.6 + Z, k: 'npc' } });
    c.A.play('found');
    c.cards(L, () => (this.clean(), this.map()), q.name);
  }
  parcel(x, z) {
    const g = new THREE.Group();
    g.add(part(new THREE.BoxGeometry(1.3, 0.8, 0.95), ink(0xf0c890, { shade: 0xa8604a }), { p: [0, 0.4, 0], r: [0, 0.3, 0] }));
    for (const k of [0, PI / 2]) g.add(part(new THREE.BoxGeometry(k ? 0.98 : 1.33, 0.83, 0.12), ink(0x2f9a7a, { shade: 0x145a5a }), { p: [0, 0.4, 0], r: [0, 0.3 + k, 0], out: false, sh: false })); // prettier-ignore
    g.add(part(new THREE.TorusGeometry(0.2, 0.06, 6, 14), ink(0x2f9a7a), { p: [0.1, 0.94, 0], r: [0, 0.3, 0] }));
    g.position.set(x, 0, z);
    this.c.scene.add(g);
    this.props = g;
  }
  clean() {
    if (!this.props) return;
    this.c.scene.remove(this.props);
    this.props.traverse((o) => o.geometry && o.geometry.dispose());
    this.props = null;
  }
  someone(q) {
    const { c } = this,
      { run, sim } = c,
      led = c.led(),
      home = Talk.homes(this.x.shore().S, led),
      ctx = { is: (k) => home.includes(k), gone: Object.keys(MASTERS).filter((k) => k !== 'first' && k !== 'rest' && !isCoast(k) && Talk.isGone(this.x.shore().S, led, k)), n: this.L.done, road: this.J() }, // prettier-ignore
      m = (this.force && T.MEET.find((o) => o.id === this.force)) || T.someone(Math.random, run, ctx), // force: tests
      text = typeof m.text === 'function' ? m.text(ctx) : m.text;
    (run.met = run.met || []).push('r_' + m.id);
    const Z = this.front(q);
    Object.assign(sim.p, { x: -1.6, z: 1.2 + Z, a: PI / 2 - 0.5 });
    const big = { toad: 1.2, abbot: 1.2, cook: 1.1, thread: 1 }[m.k] || 1;
    c.npc(m.k && m.k !== 'elder' ? [{ k: m.k, x: 1.5 * big, z: 0.5, a: -PI / 2 + 0.75, d: MASTERS[m.k] || {}, ex: 3.6, ez: -0.6, ea: -1.2, master: MASTERS[m.k] ? 1 : 0, st: ['abbot', 'toad'].includes(m.k) ? 'kneel' : 'idle' }] : [], m); // prettier-ignore
    this.x.disarm(Z);
    if (m.k === 'elder') this.x.elder(Z);
    if (!m.k) this.picnic(1.6, 0.6 + Z);
    c.cine({ k: 'kneel', e: { x: 1.4 * big, z: 0.6 + Z, k: 'npc' }, far: m.k === 'toad' ? 1.2 : 1.05 });
    c.mode('choice');
    c.ask(m.name, text, m.opts, (o) => {
      c.A.play('ok');
      const J = this.J(),
        was = J.sea;
      o.fx(sim, run);
      J.done[q.id] = 1;
      if (J.sea < was) c.A.play('dash');
      this.x.fused(() => c.cards([o.then], () => (this.clean(), this.x.endMeet(), this.map()), m.name));
    });
  }
  picnic(x, z) {
    const g = new THREE.Group(),
      M = (a, b) => ink(a, { shade: b });
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2, 7, 5).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: C(0xfff1d8), toneMapped: false })); // prettier-ignore
    cloth.position.y = 0.02;
    g.add(cloth);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.44).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: C(0xff5a4a), toneMapped: false })); q.position.set(-1.2 + i * 0.4, 0.024, -0.88 + j * 0.44); g.add(q); } // prettier-ignore
    const cup = lathe([[0, 0], [0.12, 0], [0.2, 0.24], [0.17, 0.24], [0.1, 0.04], [0, 0.04]], 12); // prettier-ignore
    for (const k of [-0.7, 0.7]) g.add(part(cup, M(0xffffff, 0x9ab0e0), { p: [k, 0.02, 0.3], s: 1.3 }));
    g.add(part(lathe([[0, 0], [0.3, 0.02], [0.36, 0.26], [0.2, 0.46], [0.08, 0.5], [0.1, 0.58], [0, 0.6]], 14), M(0x3b57b0, 0x1d2a6b), { p: [0, 0.02, -0.4], s: 1.2 })); // prettier-ignore
    g.add(part(new THREE.BoxGeometry(0.5, 0.3, 0.04), M(0xfff4dc, 0xd9a8b8), { p: [0.75, 0.18, -0.35], r: [-0.3, -0.3, 0] }));
    g.position.set(x, 0, z);
    g.rotation.y = 0.25;
    this.c.scene.add(g);
    this.props = g;
  }
  // called for any fight, the first time and after
  level() {
    const { c } = this,
      { run, sim } = c,
      J = this.J(),
      q = R.node(J);
    if (!R.FIGHTS.includes(q.kind) || J.done[q.id]) return this.map();
    run.floor = min(3, q.leg);
    run.room = 0;
    c.cine(null);
    c.wipeRigs();
    this.place();
    c.snap();
    this.x.lit(sim);
    if (q.kind === 'master' || q.kind === 'end') {
      const e = R.meetMaster(sim, run),
        M = q.who === 'rest' ? REST : MASTERS[q.who];
      follow(sim.A, false, 9);
      e.spawnT = 0;
      e.a = q.who === 'horse' ? PI / 2 : 0;
      Object.assign(
        sim.p,
        q.who === 'horse' ? { x: -7, z: 0.4, a: PI / 2 } : q.who === 'pen' ? { x: 0, z: 4.7, a: PI } : { z: 4.2 },
      );
      if (q.who === 'horse') Object.assign(e, { x: 4.5, z: 0, a: -PI / 2 });
      if (q.who === 'pen') e.z = -4.8;
      if (e.gift) sim.heal(30);
      this.x.unhurt();
      c.A.music(q.who, 0);
      const k = q.who === 'horse' ? -0.5 : 0;
      e.a = k;
      return c.intro(e, M.name, M.epithet, T.hello(q.who, run, c.led(), R.owes(run)));
    }
    run.door = { hunt: 'hunt', elite: 'elite', deep: 'elite', whet: 'whet', shell: 'shell' }[q.kind];
    const met0 = J.met.slice(),
      a = R.arrive(sim, run, Math.random);
    follow(sim.A, a.wet, 9);
    if (q.region === 'spit') Object.assign(sim.p, { x: -6, z: 0.6, a: PI / 2 });
    if (q.region === 'ring') Object.assign(sim.p, { x: 0, z: 5, a: PI });
    c.mode('fight');
    c.show(null);
    c.A.music(tune(q.region), 1);
    this.x.pan();
    const fresh = J.met.filter((k) => !met0.includes(k) && !this.L.met[k]),
      M = this.L.met;
    if (a.wet) c.banner('It is here', 'It only wants to help. It is not good at it');
    else if (!M['r_' + q.region]) {
      c.banner(R.REGION[q.region].name, LAW[q.region]);
      this.set({ met: { ...M, ['r_' + q.region]: 1 } });
    } else c.banner(q.name, R.REGION[q.region].name);
    if (fresh.length) {
      const k = fresh.includes(a.W[0][0]) ? a.W[0][0] : fresh[0];
      c.later(() => c.fighting() && c.run === run && c.banner(FOLK[k].name, HINT[k]), 2700);
      this.set({ met: { ...this.L.met, [k]: 1 } });
    }
  }
  // a fight is won. main.js goes on to the choice of something to grow
  cleared() {
    R.cleared(this.c.sim, this.c.run);
  }
  grew(id) {
    if (this.on()) this.J().grown.push(id);
  }
  next() {
    const { c } = this;
    c.wipe(() => {
      c.wipeRigs();
      c.sim.clearField();
      this.map();
    });
  }
  // eaten or spared, and on
  after(k, eat) {
    const { c } = this,
      J = this.J();
    R.settle(c.run, k, eat);
    R.cleared(c.sim, c.run);
    this.next();
  }
  // ------------------------------------------------------------ it picks you up
  carried() {
    const { c } = this,
      { run, sim } = c,
      J = this.J(),
      m = R.carry(sim, run),
      L = T.CARRIED[(J.taken - 1) % T.CARRIED.length];
    c.snap();
    c.wipe(() => {
      c.load();
      c.sim.clearField();
      c.world.set('open1', 0);
      c.A.music('coast', 0);
      c.stage.start('carried', {});
      c.cards([...L, m ? T.KEEPS(mutation(m).name) : T.KEEPSNONE], () => this.next());
    });
  }
  // ------------------------------------------------------------ the end of the road
  kneel(e) {
    const { c } = this,
      { sim } = c;
    c.mode('wait');
    c.slow(0.25, 0.9);
    c.A.music('rest', 0);
    c.later(() => {
      Object.assign(e, { x: 1.9, z: -0.8, a: -0.45, mid: false });
      Object.assign(sim.p, { x: -1.9, z: 0.5, a: PI / 2 + 0.2, st: 'free' });
      c.world.hush(0x5a4ab8, 0.8, 0xfff4dc);
      c.cine({ k: 'kneel', e, far: 1.32, up: 0.7 });
      c.mode('choice');
      this.x.finDone();
      $('ch-n').textContent = T.END.name;
      $('ch-l').textContent = '';
      const E = $('ch-eat'),
        S = $('ch-sp'),
        was = [E.onclick, S.onclick],
        set = (went) => () => {
          if (this.x.panel() !== 'choice') return;
          [E.onclick, S.onclick] = was;
          E.firstChild.textContent = 'Eat';
          S.firstChild.textContent = 'Spare';
          c.A.play('ok');
          this.end(went);
        };
      this.unask = () => {
        [E.onclick, S.onclick] = was;
        E.firstChild.textContent = 'Eat';
        S.firstChild.textContent = 'Spare';
      };
      E.firstChild.textContent = T.END.go.t;
      $('ch-eat-d').textContent = T.END.go.d;
      S.firstChild.textContent = T.END.stay.t;
      $('ch-sp-d').textContent = T.END.stay.d;
      E.onclick = set(true);
      S.onclick = set(false);
      c.show('choice', '#ch-sp');
      this.x.say($('ch-l'), 'rest', `“${T.END.down}”`);
    }, 1700);
  }
  end(went) {
    const { c } = this,
      { run } = c,
      again = this.L.done,
      text = T.END.cards(went, again);
    c.mode('wait');
    c.show(null);
    D.add(run.deeds, 'end_tide');
    if (R.unlifted(run)) this.x.look();
    c.over(run, 'won');
    c.store.set({ run: null, ends: { ...(c.store.get().ends || {}), tide: 1 } });
    this.set({ done: again + 1 });
    c.endId('tide');
    c.shoreStir();
    const spared = Talk.homes(this.x.shore().S, c.led()).filter((k) => k !== 'first');
    c.A.sting('andback');
    c.wipe(() => {
      c.wipeRigs();
      c.sim.clearField();
      c.A.music('shore', 0);
      c.stage.start('andback', { went, spared });
      c.cards(text, () => {
        c.mode('end');
        const m = Math.floor(run.time / 60),
          J = run.road;
        $('en-t').textContent = T.END.title;
        $('en-s').textContent = `${run.eaten.length} eaten, ${run.spared.length} spared, picked up ${J.taken === 1 ? 'once' : J.taken === 2 ? 'twice' : J.taken + ' times'}, ${m}:${String(Math.floor(run.time % 60)).padStart(2, '0')}. ${T.END.after(again)}`; // prettier-ignore
        c.show('ending');
      });
    });
  }
  // ------------------------------------------------------------ every frame
  draw(dt, clock) {
    const { c } = this,
      { sim, rigs, fx } = c;
    if (this.x.panel() === 'road') this.map0.update(dt, this.x.still());
    if (sim.A.id) follow(sim.A, sim.T.flood, dt);
    // the ground leans, so the picture does
    const A = sim.A,
      want = A.tilt && this.on() && !this.x.still() ? (A.pull || 0) * sin(A.dir || 0) * -0.075 + (A.wait > 0 && A.lean ? 0.012 * sin(clock * 34) : 0) : 0; // prettier-ignore
    this.roll += (want - this.roll) * min(1, dt * 7);
    for (const e of sim.enemies) {
      const r = rigs.get(e.id);
      if (!r) continue;
      if (e.d.rope) r.mate = e.cut ? null : sim.enemies.find((o) => o.id === e.mate && !o.cut);
      if (e.k === 'house' && e.st !== 'dead' && Math.random() < 0.3) {
        const s = sin(e.a),
          k = cos(e.a);
        fx.p(e.x + 0.72 * k - 0.4 * s, 5.6, e.z - 0.72 * s - 0.4 * k, 0.4, 1.4, 0, 0xffffff, 0.2, 1.1, -0.8);
      }
      if ((e.k === 'horse' || e.k === 'rest') && e.st === 'pre' && e.atk && e.atk.s.gallop && e.mv > 4 && Math.random() < 0.7) fx.burst(e.x, 0.1, e.z, 3, e.a + PI, 1.2, 5, PAL[c.world.id].wave ?? 0xffffff, { up: 4, s: 0.14, T: 0.5 }); // prettier-ignore
      if (e.d.shut && e.held && e.air < 0.5 && Math.random() < 0.3) fx.p(e.x, 0.9, e.z, 0, 1.5, 0, 0xffffff, 0.1, 0.4, -1);
      if (e.d.front && e.blown > 0 && Math.random() < 0.1) fx.p(e.x, 2.2, e.z, 0, 1, 0, 0xffffff, 0.08, 0.4, -1);
    }
    // blown about
    if (A.wind && A.pull > 0.1 && this.on())
      for (let i = 0; i < 2; i++) fx.p(-A.dir / (PI / 2) * 13 + Math.random() * 4, 0.3 + Math.random() * 2.4, (Math.random() - 0.5) * 10, (A.dir / (PI / 2)) * (22 + Math.random() * 8), 0, 0, 0xfff4dc, 0.06, 0.8, 0); // prettier-ignore
    this.chain(sim.anchor, sim.p, clock);
    // letters of yours
    const M = sim.mail || [];
    while (this.letters.length < M.length) {
      const q = envelope(true);
      c.scene.add(q);
      this.letters.push(q);
    }
    this.letters.forEach((q, i) => {
      const m = M[i];
      q.visible = !!m;
      if (!m) return;
      this.pose(q, m, clock, m.st === 'back' ? 0xffc400 : 0x7de3ff);
      if (Math.random() < 0.5) fx.p(m.x, 1.05, m.z, 0, 0.4, 0, m.fire ? 0xff7a2f : 0xfff4dc, 0.09, 0.3, 0);
    });
    // a house, on a small scale
    const Rm = sim.room;
    if (Rm && !this.hut) {
      const g = new THREE.Group();
      g.scale.setScalar(0.92);
      c.scene.add(g);
      this.hut = {
        g,
        r: RIGS.house(g),
        o: { k: 'house', st: 'idle', t: 0, spawnT: 0, flash: 0, d: {}, a: 0.35, y: 0, phase: 2, master: 1 },
        t: 0,
      };
      this.hut.r.R = 1.7;
    }
    const H = this.hut;
    if (H) {
      H.t += dt;
      if (Rm) {
        H.x = Rm.x;
        H.z = Rm.z;
      } else H.gone = (H.gone || 0) + dt;
      const u = min(1, H.t / 0.28),
        y = H.gone ? H.gone * H.gone * 34 : (1 - u) * -3.2 + 0.25 * sin(u * PI);
      Object.assign(H.o, { x: H.x / 0.92, z: H.z / 0.92, y: y / 0.92, t: H.o.t + dt, a: 0.35 });
      H.r.update(H.o, dt, 0.34);
      if (H.gone > 0.7) {
        H.r.dispose();
        c.scene.remove(H.g);
        this.hut = null;
      }
    }
    // hooves, from a long way off
    for (const h of this.hs) {
      h.t += dt;
      const s = h.shape,
        u = (h.t - h.T) / 0.34 + 0.35,
        k = u * s.len,
        x = s.x + sin(s.a0) * k,
        z = s.z + cos(s.a0) * k;
      Object.assign(h.o, { x, z, a: s.a0, t: h.t, st: 'pre', atk: { s: { gallop: 1, shape: s, pre: 9 }, shape: s } });
      h.r.vis(u > -0.25 && u < 1.35);
      h.r.update(h.o, dt, 0.34);
      if (u > 0 && u < 1.2) fx.burst(x, 0.1, z, 2, s.a0 + PI, 1.5, 5, 0xffffff, { up: 4, s: 0.13, T: 0.4 });
      if (u > 1.4) ((h.dead = 1), h.r.dispose());
    }
    this.hs = this.hs.filter((h) => !h.dead);
  }
  pose(q, m, clock, col) {
    q.position.set(m.x, 1.05 + 0.08 * sin(clock * 9), m.z);
    q.rotation.set(0.35 + 0.2 * sin(clock * 7), m.a + PI, 0.5 * sin(clock * 11));
    q.scale.setScalar(1.15 + 0.12 * sin(clock * 24));
    q.userData.ring.material.color.set(col);
    q.userData.ring.scale.setScalar(1);
  }
  chain(m, p, clock) {
    if (!m) {
      if (this.ch) this.ch.g.visible = false;
      return;
    }
    if (!this.ch) {
      const g = new THREE.Group(),
        S = new Strands(1, 18, 5, ink(0xffc93d, { shade: 0xb5602b, gloss: 0.94 })),
        a = new THREE.Group(),
        ir = ink(0x34405f, { shade: 0x141a38, rim: 0x9fb8ff, gloss: 0.95 });
      a.add(part(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 7), ir, { p: [0, 0.55, 0] }), part(new THREE.TorusGeometry(0.17, 0.05, 6, 12), ink(0xffc93d), { p: [0, 1.3, 0] }), part(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6), ir, { p: [0, 1.0, 0], r: [0, 0, PI / 2] })); // prettier-ignore
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 56).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: C(0xffc400), transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); // prettier-ignore
      ring.position.y = 0.03;
      g.add(S.mesh, a, ring);
      this.c.scene.add(g);
      this.ch = { g, S, a, ring, b: batch({ g }) };
    }
    const q = this.ch,
      d = m.d || 0,
      sag = clamp(1 - d / m.r, 0, 1);
    q.g.visible = true;
    q.a.position.set(m.x, 0, m.z);
    q.a.rotation.set(0.12 * sin(clock * 8) * (d > m.r - 0.1 ? 1 : 0.1), 0.5, 0.14);
    q.ring.position.set(m.x, 0.03, m.z);
    q.ring.scale.setScalar(m.r + 0.45);
    q.S.bez(0, V(m.x, 1.3, m.z), V(lerp(m.x, p.x, 0.3), 1.0 - sag, lerp(m.z, p.z, 0.3)), V(lerp(m.x, p.x, 0.7), 0.6 - sag * 0.5, lerp(m.z, p.z, 0.7)), V(p.x, 0.55, p.z), 0.07, 0.07); // prettier-ignore
    q.S.done();
  }
  // called whenever a place is cleared away
  wipe() {
    this.hs.forEach((h) => h.r.dispose());
    this.hs = [];
    this.letters.forEach((q) => (q.visible = false));
    if (this.hut) {
      this.hut.r.dispose();
      this.c.scene.remove(this.hut.g);
      this.hut = null;
    }
    if (this.ch) this.ch.g.visible = false;
    this.clean();
  }
  // the horse who has just been told
  gallop(shape, T0, first) {
    const g = new THREE.Group(),
      s = first ? 0.92 : 0.72;
    g.scale.setScalar(s);
    this.c.scene.add(g);
    const r = RIGS.horse(g),
      S = { ...shape, x: shape.x / s, z: shape.z / s, len: shape.len / s };
    const h = { t: 0, T: T0, shape: S, r: { vis: (v) => r.vis(v), update: (...a) => r.update(...a), dispose: () => (r.dispose(), this.c.scene.remove(g)) }, o: { k: 'horse', y: 0, spawnT: 0, flash: 0, d: {}, phase: 1, mv: 20 } }; // prettier-ignore
    h.r.vis(false);
    this.hs.push(h);
  }
  event(v) {
    if (this.c.run && this.c.run.deeds && R.heed(this.c.run.deeds, v)) this.x.look();
    const { fx, A, float, sh, banner, sim } = this.c,
      e = v.e,
      p = sim.p,
      col = PAL[this.c.world.id] || {};
    switch (v.k) {
      case 'posted':
        A.play('shot');
        fx.star(e.x, 1.3, e.z, 0.8, 0xffc400, 0, 0, this.c.cam);
        break;
      case 'volley':
        A.play('parry', { n: v.n });
        fx.star(v.x, 1.1, v.z, 0.8 + v.n * 0.1, v.e ? 0xffc400 : 0x7de3ff, 0, 0, this.c.cam);
        fx.ring(v.x, v.z, 0.2, 1.4, 0.22, 0xffffff, 0.2, 1);
        if (!v.e && v.n > 1) float(['', '', 'fifteen', 'thirty', 'forty', 'deuce'][min(5, v.n)] || v.n, p.x, p.z, 'good');
        break;
      case 'delivered':
        A.play('heavy');
        sh(0.45);
        float(v.n > 1 ? 'delivered' : 'got it', e.x, e.z, 'good');
        for (let i = 0; i < 16; i++) fx.p(e.x + (Math.random() - 0.5) * 2, 2 + Math.random(), e.z + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 4, 3, (Math.random() - 0.5) * 4, i % 2 ? 0xffffff : 0xffd9e4, 0.16, 1.1, 3); // prettier-ignore
        break;
      case 'letter':
        A.play('hit', { k: 'moth' });
        fx.burst(v.x, 1.1, v.z, 6, 0, TAU, 5, 0xfffaf0, { up: 3, s: 0.11 });
        break;
      case 'caught':
        A.play('charge');
        float('returned', p.x, p.z, 'dim');
        break;
      case 'sank':
        A.play('boom');
        fx.burst(v.x, 0, v.z, 26, 0, TAU, 4, col.wave ?? 0xffffff, { up: 8, s: 0.16, T: 0.8 });
        fx.ring(v.x, v.z, v.r * 0.6, v.r * 1.5, 0.5, 0xffffff, 0.3);
        this.c.world.impact(v.x, v.z, 0.6);
        break;
      case 'trod':
        A.play('gong');
        sh(0.6);
        float('nothing there', v.x, v.z, 'good');
        fx.burst(v.x, 0, v.z, 34, 0, TAU, 5, col.wave ?? 0xffffff, { up: 10, s: 0.17, T: 0.9 });
        break;
      case 'flow':
        if (e.flowed) float('less of it', p.x, p.z, 'dim');
        else banner('The water is coming in', 'There is less of it for a while');
        e.flowed = 1;
        A.play('dash');
        break;
      case 'lean':
        if (v.on) {
          A.play('gong');
          float('it groans', p.x, p.z, 'dim');
        }
        break;
      case 'gust':
        if (v.on) {
          A.play('dash');
          float(v.a > 0 ? 'wind, from the left' : 'wind, from the right', p.x, p.z, 'dim');
        }
        break;
      case 'splash':
        A.play('burst');
        float('overboard', v.x, v.z, 'good');
        fx.burst(v.x, -0.4, v.z, 30, 0, TAU, 3.5, 0xffffff, { up: 11, s: 0.17, T: 0.9 });
        this.c.world.impact(v.x, v.z, 0.8);
        sh(0.3);
        break;
      case 'moored':
        A.play('reel');
        banner('Tied up', 'Cut the chain');
        sh(0.4);
        break;
      case 'clank':
      case 'fray':
        A.play('ward');
        fx.star(v.x, 0.9, v.z, 0.7, 0xffffff, 0.4, 0.5, this.c.cam);
        break;
      case 'loosed':
        A.play(v.cut ? 'break' : 'reel');
        if (v.cut) float('loose', p.x, p.z, 'good');
        fx.burst(v.x, 0.8, v.z, 14, 0, TAU, 5, 0xffc93d, { up: 5, s: 0.1 });
        break;
      case 'snapped':
        A.play('break');
        float('snap', (e.x + v.o.x) / 2, (e.z + v.o.z) / 2, 'good');
        fx.burst((e.x + v.o.x) / 2, 1, (e.z + v.o.z) / 2, 16, 0, TAU, 6, 0xf0b04e, { up: 4, s: 0.12 });
        break;
      case 'blown':
        A.play('burst');
        float('inside out', e.x, e.z, 'good');
        break;
      case 'backfire':
        A.play('dash');
        fx.ring(e.x, e.z, 0.4, 4, 0.4, 0xffffff, 0.4);
        break;
      case 'blownoff':
        A.play('dash');
        fx.burst(p.x, 0.8, p.z, 16, v.a, 0.8, 12, 0xffffff, { up: 2, s: 0.1, T: 0.4, g: 2 });
        break;
      case 'gasp':
        A.play('burst');
        float('gasp', e.x, e.z, 'good');
        break;
      case 'shut':
        A.play('ward');
        break;
      case 'aped':
        A.play('poised');
        break;
      case 'land':
        A.play('boom');
        sh(0.7);
        this.c.world.hush(PAL[v.id].fog, 1, PAL[v.id].sun);
        // no ink on the floor of a floor that has gone
        fx.m4.makeScale(0, 0, 0);
        for (let i = 0; i < fx.SN; i++) fx.sp.setMatrixAt(i, fx.m4);
        fx.sp.instanceMatrix.needsUpdate = true;
        banner(T.RESTPHASE[v.id === 'open2' ? 0 : 1], '');
        break;
      case 'bite':
        if (e.k === 'rest' && this.on()) {
          const m = R.giveBack(sim, this.c.run);
          if (m) {
            e.kept = (e.kept || []).slice(0, -1);
            banner(m.name, 'You take it back. It had been ironed');
            this.x.wear(m.id);
          }
        }
        break;
      case 'cue':
        if (v.c === 'helper' && v.who === 'cavalry') {
          const a = Math.random() < 0.5 ? PI / 2 : -PI / 2;
          this.gallop({ t: 'line', x: e.x - sin(a) * 12, z: e.z, a0: a, len: 25, w: 2.4 }, 0.12, true);
          banner('“AM I LATE?”', 'The Cavalry');
          A.play('walkon');
          sh(0.5);
        }
        break;
      case 'whistled':
        this.gallop(v.shape, v.T, v.first);
        A.play('charge');
        break;
      case 'mine':
        if (v.what === 'hooves') (A.play('heavy'), sh(0.4));
        if (['evict', 'lands', 'tread'].includes(v.what)) (A.play('slam'), sh(0.5), fx.ring(v.x, v.z, 0.4, v.shape.r * 1.1, 0.4, 0xffffff, 0.6)); // prettier-ignore
        break;
      case 'letin':
        A.play('slam');
        fx.ring(v.x, v.z, 0.4, 3, 0.4, 0x9fe0c8, 0.6);
        break;
      case 'letout':
        A.play('dash');
        fx.burst(v.x, 0.2, v.z, 20, 0, TAU, 5, 0xffffff, { up: 5, s: 0.13 });
        break;
      case 'tread':
        A.play('tread', { k: 'house' });
        fx.ring(v.x, v.z, 1.6, 3.2, 0.3, 0x9fe0c8, 0.4);
        if (this.hut) this.hut.r.kick(-3);
        break;
      case 'knocked':
        A.play('knock');
        float('nobody home', v.x, v.z, 'good');
        break;
      case 'here':
        A.play('dash');
        float('there', v.x, v.z, 'good');
        fx.burst(v.x, 0.4, v.z, 14, v.a + PI, 1, 8, 0xff6a70, { up: 3, s: 0.12 });
        break;
      case 'key':
        A.play('charge');
        banner('A door opens', 'She does not ask');
        fx.ring(v.x, v.z, 0.4, 5, 0.5, 0xffd23d, 0.6);
        break;
    }
  }
  letter() {
    return envelope(false);
  }
}
