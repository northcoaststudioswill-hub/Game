// People passing through, on the page (the rules and the words are in pacefolk.js), and things said on the way instead of on a page of their
// own. One object, made once in main.js. It is told: began, seat, event, guest, left, fell, pool, nail, build, tell, late.
import * as Pc from './pacefolk.js';
import { MASTERS } from './data.js';
import { RIGS } from './rigs.js';
import { put } from './wideground.js';
import { DOORS } from './run.js';
import { known } from './strangers.js';
const $ = (id) => document.getElementById(id);
// a house, a little way out. What it says is by how many days running you have looked at it
const HOUSE = [
  [
    'It is a house, and it is standing in the water.',
    'The light is on upstairs. While you are looking, somebody draws the curtain.',
  ],
  [
    'It has moved. It stopped when you turned round.',
    'There is a card in the window. It is too far off to read, and it has been turned over.',
  ],
  ['It is nearer than it was. You count its legs, and it stands up straight.'],
];
const WATER = [
  'Somebody very round has been here with a watering can. He nods at you as if you had come up quite well.',
  'He has gone when you look again. There are two leaves by the pool.',
];

export class Passing {
  // c: see the call in main.js
  constructor(c) {
    this.c = c;
    this.said = [];
    this.far = [];
  }
  get L() {
    return Pc.mend(this.c.led().pacemet);
  }
  mark(k, id, n = 1) {
    const L = this.L;
    if (n === 1 && L[k][id]) return;
    L[k][id] = (L[k][id] || 0) + 1;
    this.c.setLed({ pacemet: L });
  }
  // ------------------------------------------------------------ who is on the stair
  began(run) {
    run.paceq = Pc.plan(Math.random, this.c.led(), this.c.homes());
    this.said = [];
  }
  // ways on you have never taken, and people on the stair you have never met. They go first (run.js, widerun.js, strangers.js)
  unseen(run) {
    const d = this.c.led().deeds || {},
      no = (k) => !d[k] && !(run.deeds || {})[k];
    return [
      ...Object.keys(DOORS).filter((k) => no('door_' + k)),
      ...known({ ...run, met: [] })
        .map((s) => 'met_' + s.id)
        .filter(no),
    ];
  }
  // somebody is in the master’s place who ought not to be. True: that is what this fight is, for now
  seat() {
    const { c } = this,
      { run, sim } = c,
      s = c.has('pacefolk') && Pc.seatOf(run);
    if (!s) return false;
    sim.T = {};
    put(sim, null);
    sim.p.z = 4.4;
    sim.startWaves([['@' + s.k]], run.floor, null);
    c.mode('fight');
    c.show(null);
    return true;
  }
  // one of them has walked in. Fallen to them already: they say it as you get up, and do not stop you
  guest(e, lines) {
    if (!Pc.isPassing(e.k)) return false;
    this.mark('met', e.k, 2);
    if (e.k === 'horse') this.c.halt(); // there is only one of her
    if (!this.c.run.paceq || !this.c.run.paceq.fell) return false;
    this.c.banner(e.d.name, `“${lines[0]}”`);
    this.c.on();
    return true;
  }
  event(v) {
    if (v.k !== 'paceride' || this.rode === this.c.sim) return;
    this.rode = this.c.sim;
    this.c.A.play('bugle');
    this.c.banner('“I CAME AS SOON AS I HEARD”', 'Somebody, from a long way off', 1);
  }
  fell(sim, run) {
    if (run.paceq && sim.enemies.some((e) => e.guest && Pc.isPassing(e.k))) run.paceq.fell = (run.paceq.fell || 0) + 1;
  }
  words(run, e) {
    return Pc.isPassing(e.k) ? Pc.words(run, e.k, (run.paceq || {}).fell) : null;
  }
  // and has gone home again
  left(e) {
    const { run, sim } = this.c;
    if (!Pc.isPassing(e.k) || !run.paceq) return;
    const seat = (run.paceq.seat || {}).k === e.k && run.room >= this.c.rooms(run);
    Pc.gone(sim, run, e.k);
    run.paceq.fell = 0;
    this.mark('beat', e.k);
    return seat ? 'seat' : 'room';
  }
  // ------------------------------------------------------------ what is said on the way
  // carried to the next page there is, and read there, above whatever it is asking. Nothing stops for it
  carry(L, title = '') {
    this.title = title;
    this.said = [...this.said, ...L.filter(Boolean)].slice(-3);
  }
  tell(id) {
    const box = $(id).querySelector('.in'),
      s = $('rw-s');
    let p = box.querySelector('.pacesaid');
    if (!p) {
      p = document.createElement('p');
      p.className = 'pacesaid';
      box.querySelector('h2').after(p);
    }
    this.loud = false;
    if (id === 'reward' && s && !s.hidden) return void (p.hidden = true); // that page has something of its own to say
    p.hidden = !this.said.length;
    this.loud = !p.hidden; // and on a phone there is less room to stand in, so the camera steps back (main.js)
    p.textContent = this.said.join(' ');
    if (this.said.length) this.c.say(p.textContent);
    this.said = [];
  }
  // what they say: the first of it standing there, and the second when it has begun. (A third is something else again, and is not left till then)
  brief(L) {
    this.next = L.length > 1 ? ['', `“${L[1]}”`] : null;
    return L.filter((_, i) => i !== 1);
  }
  go() {
    const n = this.next;
    this.next = null;
    if (n) this.c.banner(...n);
  }
  // there was no such page: over the start of the next room, then
  late(title = this.title) {
    if (this.said.length) this.c.banner(title, this.said.join(' '));
    this.quiet();
  }
  // nothing left over, for whoever uses those pages next
  quiet() {
    this.said = [];
    this.next = null;
    document.querySelectorAll('.pacesaid').forEach((p) => (p.hidden = true));
  }
  // ------------------------------------------------------------ and people who are only seen
  body(k, o, T = 1e9) {
    const e = { k, y: 0, a: 0, st: 'idle', t: 0, spawnT: 0, flash: 0, r: 0.8, d: MASTERS[k], phase: 1, ...o };
    this.c.friend(RIGS[k](this.c.scene), e, T);
    this.mark('saw', k);
    return e;
  }
  // by a pool: what to say about it, or nothing if nobody is there
  pool() {
    const { run } = this.c;
    if (
      !this.c.has('pacefolk') ||
      run.floor < 1 ||
      run.road ||
      this.L.saw.grower ||
      Pc.been(this.c.led(), 'grower') ||
      !this.c.homes()
    )
      return null;
    this.body('grower', innerWidth < innerHeight ? { x: 1.5, z: -4.4, a: -0.4 } : { x: 3.4, z: -2.2, a: -0.7 });
    return WATER;
  }
  // where the stair stops, the last time that it does
  nail(L) {
    if (this.c.run.floor !== 3) return L;
    const e = this.body('joiner', { x: 2, z: -4.4, a: 2.5 });
    this.c.cine({ k: 'kneel', e });
    Object.assign(this.c.sim.p, { x: -1.6, z: -2.6, a: 1.7 });
    return [`${L[0]} There is somebody on it, with his back to you and nails in his mouth.`, `“Mmf,” he says. ${L[1]}`];
  }
  // on the shore: a good way out, and only until you have met
  build(S) {
    this.quiet();
    const led = this.c.led(),
      day = S.S.day;
    if (
      !this.c.has('pacefolk') ||
      this.L.met.house ||
      (led.road || {}).n ||
      (led.m || {}).house ||
      S.things.some((t) => t.id === 'raft')
    )
      return;
    this.mark('saw', 'house');
    const a = 2.2 + ((day * 0.7) % 1.1),
      [x, z] = S.rim(a, 1),
      l = Math.hypot(x, z) || 1,
      X = x + (x / l) * 3.8,
      Z = z + (z / l) * 3.8;
    S.actor('house', X, Z, Math.atan2(-X, -Z));
    const [tx, tz] = S.rim(a, 0.93);
    S.thing({
      id: 'pacehouse',
      x: tx,
      z: tz,
      r: 0.2,
      reach: 2.2,
      h: 2.2,
      name: () => 'A house',
      desc: () => 'It was not there yesterday',
      verb: () => 'Look at',
      use: () =>
        S.speak(
          HOUSE[Math.min(HOUSE.length - 1, (this.look = (this.look ?? -1) + 1))].map((t) => ({ w: null, t })),
          { x: tx, z: tz, S: 1, q: {}, top: () => 1.1 },
          null,
        ),
    });
  }
}
