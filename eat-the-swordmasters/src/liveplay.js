// Weather, hours, and everything that goes on without you, on the page. main.js makes one of these and calls it at a few named moments: began, room,
// event, draw, linger, chose, wipe, home, build, shoreStep, and light. The rules are in liverules.js, the shore's half of it in liveshore.js.
import * as THREE from 'three';
import { AIRS } from './world.js';
import * as R from './liverules.js';
import { splash, shine } from './livesky.js';
import { Places, N, spotOf } from './liveplaces.js';
import { Shoreside } from './liveshore.js';
import { JAR } from './livetalk.js';
import { lightFor } from './livesky.js';
const { hypot, atan2, sin, cos, max } = Math;
export class Live {
  constructor(c) {
    this.c = c;
    this.force = null; // for tests, and for pictures
    this.places = new Places({ fx: c.fx, play: (k, o) => c.A.play(k, o) });
    this.side = new Shoreside(this);
    this.key = '';
    this.tr = null;
    this.t = 0;
    AIRS.of = (id) => (['tide', 'under', 'jar'].includes(id) ? null : this.air());
  }
  // ------------------------------------------------------------ what is kept
  get L() {
    if (!this.l) {
      const o = this.c.led().live;
      this.l = o ? R.mend(o) : R.blank((Math.random() * 1e9) | 0);
    }
    return this.l;
  }
  save() {
    this.c.setLed({ live: this.L });
  }
  // the hour and the weather where you are, or null for the ordinary day everything was drawn on
  air() {
    if (this.force) return this.force;
    let r = this.c.run;
    if (r && r.pellrun && !r.ring) r = this.pellDay(r); // Pell walks through the same weather. It is only looked at: nothing below ever starts for them
    if (!r || r.ring || r.below || r.rush || r.kidL || !r.live || !r.live.q) return null;
    const q = R.airOf(r);
    return q.h === 'day' && q.w === 'clear' ? null : { ...q, a: R.hash(r.live.s, 'a') < 0.5 ? 1 : -1 };
  }
  pellDay(r) {
    const s = [...JSON.stringify([r.seats, r.way])].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 999983, 7);
    return { floor: r.floor, room: r.room, live: { q: 2, h: s % 4, s } };
  }
  // ------------------------------------------------------------ a hunt
  began(run) {
    const L = this.L;
    R.plan(run, Math.random, L, this.c.homes());
    // two of whatever the shore owes you. The rest will keep
    run.live.owe = L.owe.splice(0, 2).map((k) => (k === 'heal' ? 'hp' : k));
    if (run.live.q) L.h = run.live.h;
    this.save();
    R.outIn(run, this.c.led().deeds);
  }
  // at the door of the next room, whatever sort of room it is
  room() {
    const { c } = this,
      run = c.run,
      sim = c.sim();
    this.leaveJar = null;
    if (!run || !run.live || run.ring || run.rush || run.below) return void (sim.livewx = undefined);
    run.live.on = c.has('lair') ? 1 : 0;
    sim.livewx = R.wxFor(run);
    if (run.live.owe.length && !run.fell) {
      const got = R.pay(sim, run.live.owe);
      run.live.owe = [];
      if (got.length) c.later(() => c.run === run && c.float(got.join(', '), sim.p.x, sim.p.z, 'good'), 1500);
    }
  }
  // the first moment there is somebody in it
  entered(run, sim) {
    const { c } = this,
      W = c.world,
      id = W.id,
      v = W.v,
      air = this.force || R.airOf(run),
      key = id + v;
    this.tally = new R.Tally();
    this.board = null;
    this.tr = null;
    N.loud = 0;
    N.won = -1;
    if (run.ring || run.rush || run.below || run.kidL || !W.lives) return;
    if (run.pellrun) return ((this.tally = null), this.places.put(id, v, sim.A, null));
    const early = c.homes() < 1,
      odd = sim.A.id && sim.A.kind === 'bar',
      q = early || odd ? null : R.hidden(key, air, this.L.pins);
    if (!early) this.places.put(id, v, sim.A, q);
    const T = this.places.thing;
    if (T) this.tr = q ? new R.Try(q) : null;
    if (q && q.do === 'follow') this.tr.v = this.L.snail || 0;
    // what the weather does, said the first two times it does it
    if (run.live && run.live.on && !run.fell && !sim.goal) {
      const k = R.SAY[air.w] ? air.w : R.SAY[air.h] ? air.h : null,
        S = this.L.said;
      if (k && (S['air_' + k] || 0) < 2 && this.told !== run.live.s + ':' + k) {
        S['air_' + k] = (S['air_' + k] || 0) + 1;
        this.told = run.live.s + ':' + k;
        this.save();
        c.later(() => c.run === run && c.fighting() && c.banner(...R.SAY[k]), 5200);
      }
    }
    if (!sim.goal && !W.key.endsWith('m') && c.has('lslate') && run.door !== 'elite' && !run.road) this.hang(run, sim);
  }
  // ------------------------------------------------------------ a slate
  hang(run, sim) {
    const id = R.slateFor(run, this.L.slate, Math.random);
    if (!id || (run.live.hung || {}).off) return;
    const q = R.SLATE[id],
      W = this.c.world,
      g = new THREE.Group(),
      cv = document.createElement('canvas');
    cv.width = 320;
    cv.height = 200;
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.NoColorSpace;
    this.board = { q, g, cv, tx, st: '' };
    this.chalk('');
    const M = (geo, col) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false })),
      back = M(new THREE.PlaneGeometry(2.5, 1.66), 0x1b0d2b),
      face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.44), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    face.position.z = 0.02;
    g.add(back, face);
    for (const e of [-0.8, 0.8]) {
      const s = M(new THREE.PlaneGeometry(0.09, 1.2), 0x1b0d2b);
      s.position.set(e, -1.1, -0.02);
      g.add(s);
    }
    const s = spotOf(W.id, W.v, sim.A);
    g.position.set(-s[0], 1.55, s[1] - 0.9);
    g.rotation.x = -0.5;
    W.g.add(g);
    if (run.fell) return;
    this.c.later(() => this.c.run === run && this.c.fighting() && this.c.banner('A slate', q.say), 1500);
  }
  chalk(st) {
    const B = this.board,
      q = B.cv.getContext('2d');
    B.st = st;
    q.fillStyle = '#17324a';
    q.fillRect(0, 0, 320, 200);
    q.fillStyle = q.strokeStyle = st === 'gone' ? '#5f7a8e' : '#fff4dc';
    q.font = '700 42px Familjen,sans-serif';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    const L = [''];
    for (const w of B.q.say.split(' ')) (L[L.length - 1] + w).length > 14 ? L.push(w) : (L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + w); // prettier-ignore
    L.forEach((l, i) => q.fillText(l, 160, 100 + (i - (L.length - 1) / 2) * 48));
    q.lineWidth = 13;
    q.lineCap = 'round';
    q.beginPath();
    if (st === 'done') {
      q.strokeStyle = '#ffc93d';
      q.moveTo(60, 110);
      q.lineTo(130, 168);
      q.lineTo(270, 30);
    }
    q.stroke();
    B.tx.needsUpdate = true;
  }
  mark(over) {
    const B = this.board,
      { c } = this;
    if (!B || B.st) return;
    const r = R.judge(B.q, this.tally, over);
    if (!r) return;
    this.chalk(r);
    const run = c.run;
    if (run.live.hung) run.live.hung.off = 1;
    if (r === 'gone') return;
    c.A.play('lchalk');
    const L = this.L,
      first = !L.slate[B.q.id],
      n = Object.keys(L.slate).length;
    L.slate[B.q.id] = (L.slate[B.q.id] || 0) + 1;
    run.live.owe.push('charge');
    this.save();
    c.ring.set({ chalk: Object.keys(L.slate).length });
    // each of them is one end of something that is hanging by the ring
    const nx = R.SLATES.find((s) => !L.slate[s.id]);
    c.banner('Chalked', first && nx ? `On the back it says: ${nx.say.toLowerCase()}` : 'An art charge, next door');
    void n;
  }
  // ------------------------------------------------------------ everything that happens in a fight comes past here, afterwards
  event(v) {
    const { c } = this,
      sim = c.sim(),
      p = sim.p,
      loud = { break: 0.8, kill: 0.5, phase: 1, kneel: 1, boom: 0.8, dead: 1, bite: 0.6, tech: 0.4, lgust: 0.25 }[v.k] || (v.k === 'hit' && v.how === 'heavy' ? 0.35 : 0); // prettier-ignore
    if (loud) N.loud = max(N.loud, loud);
    if (v.k === 'kneel' || v.k === 'clear') N.won = 0;
    if (v.k === 'lgust') return this.gust(v);
    if (v.k === 'lsun') return c.fx.star(v.x, 1.6, v.z, 1.1, 0xffe27a, 0.3, 0, c.cam);
    if (this.tally) {
      this.tally.on(v, sim);
      if (this.board) this.mark(v.k === 'clear');
    }
    if (v.k === 'clear' && this.tally) this.built({ k: 'room', hurt: this.tally && this.tally.hurt });
    if (v.k === 'swing') this.swung = 1;
    const T = this.places.thing;
    if (v.k === 'swing' && T && !T.gone) {
      const d = hypot(T.x - p.x, T.z - p.z),
        a = atan2(T.x - p.x, T.z - p.z);
      if (d < 3.1 && (d < 1.4 || cos(a - p.a) > 0.35)) ((this.cutIt = 1), c.later(() => this.places.thing === T && this.places.poke(p.a), 90)); // prettier-ignore
    }
  }
  gust(v) {
    const { c } = this;
    c.A.play('lgust');
    if (v.warn) return;
    for (let i = 0; i < 16; i++) c.fx.p(-v.a * (9 + Math.random() * 5), 0.4 + Math.random() * 2.6, (Math.random() - 0.6) * 12, v.a * (15 + Math.random() * 9), 0.4, 0, 0xffffff, 0.07, 1, 0); // prettier-ignore
  }
  // ------------------------------------------------------------ something hidden, being tried
  look(dt, sim, mv) {
    const T = this.places.thing,
      p = sim.p;
    if (!T || T.gone) return;
    const d = hypot(T.x - p.x, T.z - p.z),
      into = d < 1.35 && !this.on1;
    this.on1 = d < (this.on1 ? 1.9 : 1.35);
    if (into && T.kind !== 'outline' && T.kind !== 'hole' && T.kind !== 'gap' && p.st !== 'hurt') {
      const how = atan2(T.x - p.x, T.z - p.z);
      T.q && T.q.do === 'stand' ? 0 : this.places.poke(how, 0.7);
    }
    const tap = p.guardT < (this.gT ?? 9) - 0.001 && p.guardT < 0.05;
    this.gT = p.guardT;
    if (!this.tr) return void (this.cutIt = 0);
    const was = this.tr.v,
      q = this.tr.q,
      r = q.do === 'room' || q.do === 'follow' ? (q.do === 'follow' && into ? this.followed(T) : null) : this.tr.step({ d, still: mv < 0.7 && ['free', 'guard'].includes(p.st), cut: this.cutIt, tap, bump: into, dt }); // prettier-ignore
    this.cutIt = 0;
    if (q.do === 'stand' && this.tr.v > 0.4 && was <= 0.4) this.places.poke(0, 0.15);
    if (r === 'on') {
      this.c.A.play('lnote', { f: R.pitch(R.TUNE[this.tr.v % R.TUNE.length][0]) });
      this.c.fx.ring(T.x, T.z, 0.3, 1.5, 0.35, 0xffffff, 0.2);
    }
    if (r === 'done') this.found(q);
  }
  followed(T) {
    const L = this.L;
    L.snail = (L.snail || 0) + 1;
    this.tr.v = L.snail;
    this.save();
    if (L.snail >= 3) return 'done';
    T.seen = 1;
    this.c.later(() => this.places.thing === T && this.places.leave('hop'), 5000);
    return 'on';
  }
  found(q) {
    const { c } = this,
      L = this.L,
      T = this.places.thing;
    if (L.pins[q.id]) return;
    L.pins[q.id] = c.homes() + 1;
    const run = c.run;
    (run && run.live ? run.live.owe : L.owe).push(q.gives);
    this.save();
    this.tr = null;
    this.chime();
    if (T && T.q === q) {
      const how = { frog: 'hop', sock: 'up', scale: 'up', snail: 'hop', boat: 'hop', halves: 'hop', bottle: 'in', shuttle: 'up' }[T.kind];
      if (how) this.places.leave(how);
      else this.places.poke(0, 1);
      c.fx.ring(T.x, T.z, 0.4, 2.6, 0.5, 0xffe27a, 0.4);
      c.fx.burst(T.x, 0.8, T.z, 18, 0, 6.3, 4, 0xffe27a, { up: 6, s: 0.09, T: 0.9 });
      if (q.id === 'ship') N.won = 0;
    }
    c.banner(q.name, q.say);
  } // prettier-ignore
  // the tune, as far as it goes
  chime(from = 0, to = 5) {
    let at = 0;
    for (let i = from; i < to; i++) {
      const [n, l] = R.TUNE[i];
      this.c.A.play('lnote', { f: R.pitch(n), at });
      at += l * 0.2;
    }
  }
  // the last of them is down. If you are in the middle of something, there is a moment for it
  linger(then) {
    const { c } = this,
      sim = c.sim(),
      T = this.places.thing,
      p = sim.p;
    if (!T || !this.tr || !c.run || sim.state !== 'clear') return then();
    const d = hypot(T.x - p.x, T.z - p.z);
    if (this.tr.q.do === 'room') return d < 2.9 ? this.jar(then) : then();
    if (!(d < 2.5 || this.tr.v > 0)) return then();
    this.wait = { then, t: 6, sim };
    c.mode('fight');
  }
  // ------------------------------------------------------------ the room nobody mentions
  jar(then) {
    const { c } = this,
      q = this.tr.q;
    this.tr = null;
    c.wipe(() => {
      const sim = c.sim();
      sim.clearField();
      this.places.clear();
      c.world.set('jar', 0);
      c.npc([{ k: 'pip', x: 1.5, z: 0.7, a: -0.9 }], { id: 'jar', k: 'pip' });
      Object.assign(sim.p, { x: -1.6, z: 1.2, a: 1.07 });
      c.cine({ k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } });
      c.mode('choice');
      c.ask(JAR.name, JAR.text, JAR.opts, (o) => {
        c.A.play('ok');
        c.cards([o.then, JAR.out], () => c.wipe(() => (c.endMeet(), c.cine(null), c.place(), this.found(q), then())), JAR.name);
      });
    });
  }
  // ------------------------------------------------------------ the light is being built, and this might be what it wanted
  built(e) {
    const run = this.c.run;
    if (!this.L.light || (run && !run.live)) return;
    const q = R.built(this.L, { air: run ? R.airOf(run) : {}, ...e });
    if (!q) return;
    this.save();
    this.c.later(() => this.c.banner('For the light', q.got.split('.')[0]), 2600);
  }
  chose(k, eat) {
    const r = this.c.run;
    this.built({ k: 'master', ate: eat, n: r ? r.eaten.length + r.spared.length + 1 : 1 });
  }
  wipe() {
    this.places.clear();
    this.key = '';
    this.wait = null;
    this.board = null;
    this.tr = null;
    N.loud = 0;
  }
  // ------------------------------------------------------------ the shore
  light(P, S) {
    const air = this.side.air(S);
    shine(air);
    return lightFor(P, air);
  }
  build(S) {
    S.calm = this.c.still();
    this.side.build(S);
  }
  shoreStep(E, dt) {
    this.side.step(E, dt);
  }
  // ------------------------------------------------------------ after every step of a fight. Everything that counts anything is in here, so that how often
  // the picture is drawn makes no difference
  tick(dt = 1 / 60) {
    const { c } = this,
      W = c.world,
      run = c.run,
      sim = c.sim(),
      p = sim.p;
    if (!run || run.kidL || !c.fighting()) return;
    const k = [run.floor, run.room, run.fell || 0, W.key].join();
    if (k !== this.key || this.sim !== sim) {
      this.key = k;
      this.sim = sim;
      this.px = this.pz = null;
      this.entered(run, sim);
    }
    const mv = hypot(p.x - (this.px ?? p.x), p.z - (this.pz ?? p.z)) / dt;
    N.still = mv < 0.4 ? N.still + dt : 0;
    if (this.tally) this.tally.t = sim.gt;
    this.look(dt, sim, mv);
    this.px = p.x;
    this.pz = p.z;
    const w = this.wait,
      T = this.places.thing;
    if (!w) return;
    w.t -= dt;
    if (w.sim !== sim) this.wait = null;
    else if (!this.tr || w.t <= 0 || !T || T.gone || (hypot(T.x - p.x, T.z - p.z) > 4.5 && !(this.tr.v >= 1))) {
      this.wait = null;
      c.mode('wait');
      c.later(() => c.sim() === sim && w.then(), this.tr ? 50 : 1500);
    }
  }
  // ------------------------------------------------------------ every frame
  draw(dt) {
    const { c } = this,
      W = c.world,
      p = c.sim().p,
      on = c.shore().on,
      f = c.fighting();
    if (on !== this.was) ((this.was = on), on || shine(W.air));
    if (on) return this.side.draw(dt);
    N.x = p.x;
    N.z = p.z;
    N.on = f;
    this.t += dt;
    this.places.update(this.t, dt);
    const wet = !!(W.air && W.air.w === 'rain');
    splash(c.scene, c.fx, dt, wet && f);
    if (wet && f && dt > 0 && (this.wetT = (this.wetT || 0) - dt) < 0)
      ((this.wetT = 2.2), c.A.play('lrain', { x: 5 * sin(this.t) }));
  }
}
