/**
 * What there is to do in the Low Water.
 *
 *   the lock     four gear stands. Nothing opens against a load: level the water first, then the gate, then shut it
 *                behind the boat. Once a day a barge goes through, down one day and up the next
 *   the lift     a cage on a rope from the Fish Quay to Wash Lane: the short way, once it has been mended
 *   the round    Nettle's soup, four doors, while it is hot
 *   the engine   the tide wheel: cleared at low water, given a new pin, started; and then somebody has to decide who
 *                the wind is for
 *   finds        what the canal has washed up, and whose it was
 *
 * State is `S`, plain data. Whatever the story should know goes into the campaign's flags (`flag`).
 */
import * as THREE from 'three';
import { iconSprite } from '../ui/icons.js';
import { makeRng } from '../../core/rng.js';
import { LOW, HIGH } from './plan.js';

const fresh = () => ({ lock: 0, trips: 0, lockDay: 0, side: 0, lift: 0, rope: false, soupDay: 0, soups: 0, best: 0, engine: 0, clear: 0, finds: {}, at: [], findDay: 0 });
const first = (c) => c.name.split(' ')[0], P2 = (u, z) => new THREE.Vector3(-u, 0, z), clockAt = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${h % 1 < 0.5 ? '00' : '30'}`;
const STANDS = { uppergate: 58.9, upperpaddle: 61.6, lowerpaddle: 65.6, lowergate: 68.4 }, STAND_Z = 7.55;
const BERTH = [[51.5, 11.8], [63.4, 11.8], [74.0, 11.8]]; // the barge: in the canal, in the chamber, in the basin
const LIFT = { u: 85.6, z: -9.0, low: [85.6, -7.55], high: [85.6, -10.75] };
const WHEEL = [[80.1, 16.75], [82.4, 16.75], [84.6, 16.75]]; // where one can reach what has jammed it
const DOORS = [['the tollhouse step', 63.1, -1.8, 'jory'], ['the furnace', 99.2, 8.2, 'osric'], ['the chapel', 94.4, -14.3, 'mina'], ['the red boat', 79.4, -0.35, 'dob'], ['the lock beams', 60.6, 6.4, 'marrow'], ['the far lockside', 60.6, 17.4, null], ['the washtubs', 71.4, -13.7, null], ['the engine house', 83.0, 18.6, null], ['the top of the Washers’ Stair', 60.0, -15.6, null]];
/** [id, what it is, picking it up, whose, what they say]. No one for a find that is simply kept. */
const FINDS = [
  ['weight', 'a brass weight', 'A brass weight, for a scale. It says ONE OUNCE. It’s been filed. It’s an ounce and a bit.', 'odile', 'That’s my mother’s. That’s the one she — it’s heavy on purpose. She used to give people a bit extra and tell them they’d been overcharged. I thought I’d thrown that away. I did throw it away. …Give it here.'],
  ['shoe', 'a dancing shoe', 'One dancing shoe, left. There’s a hole in the toe from being trodden on.', 'dmitri', 'That’s his! That’s his left! He threw it at me, off the west bridge, in the year of — no. It couldn’t have been the bridge. Yes it could. We used to dance on the bridge. I’d completely forgotten there was a bridge.'],
  ['boat', 'a toy boat', 'A little wooden boat, very well made, with C.V. AGED 8 burnt into the bottom.', 'casimir', 'It went under the bridge. I ran across to see it come out at the other side, and it didn’t. I was told that it had gone to sea. …I notice that I remember running across.'],
  ['plan', 'a drawing in a bottle', 'A bottle, with a drawing in it. Three rings, in wax crayon. The third one’s been crossed out.', 'brann', 'I was fourteen. I couldn’t say it so I drew it. I went down to the canal and chucked it in so’s somebody else would have to know. …Forty-one years. It’s only gone sixty yards.'],
  ['bell', 'a small cracked bell', 'A hand bell with a crack in it. It doesn’t ring. It coughs.', 'ione', 'First one I ever cast. I was seventeen. It cracked, so I walked to the bridge and dropped it off. I heard it all the way down. Listen to that! It’s dreadful. It’s in tune, though.'],
  ['glasses', 'half a pair of spectacles', 'Half a pair of spectacles. Somebody’s bent the wire back into a hook.', 'mina', 'Those are Hal’s. He took them off to read, and then he couldn’t find them, and he said, “I’ll only be ten minutes, I shan’t need them.” …Thank you. I’ll give them a rub.'],
  ['mirror', 'a piece of mirror', 'A piece of mirror, about the size of a hand. When you tip it a square of light goes running up the wall.', 'jory', 'That’s my SPARE! I dropped it out of the window in the spring! I’d been signalling so hard my elbow went!'],
  ['ladle', 'a soup ladle', 'A soup ladle. It’s a good one. It’s got NOT YOURS scratched on the handle.', 'nettle', 'Jory. It was Jory, wasn’t it? “A big fish took it.” I KNEW it wasn’t a big fish. I’ve been serving with a jug.'],
  ['pin', 'a clutch', 'A lump of iron with teeth on one side. You’ve seen one of these. You’ve carried one of these.', 'osric', 'That’s the twin! I cast two! You always cast two. I’ve been holding the door open with a brick since the winter, and I thought, that’s not the thing I used to use.'],
  ['key', 'a windlass key', 'A key as long as your forearm, black with weed. The label says WEST BR. — SPARE.', 'marrow', 'Ah. …I threw that in. The second year. I’d got as far as the windlass. I thought, if I’ve got it I’ll use it, and they’ll only put it up again. So I made it so I couldn’t. I’d not told anybody that.'],
  ['button', 'a button', 'A button. It’s off a courier’s coat. An old one: the Post hasn’t used that pattern for forty years. You sew it on that evening. It’s the only one that matches.', null, ''],
  ['label', 'a parcel label', 'A parcel label. The ink’s gone, all but the end: “…OR BY HAND, IF THE BRIDGE IS DOWN.” It’s Anselm’s K.', null, ''],
];

const SHORT = {
  marrow: 'Hold still. …There. Don’t say thank you, it holds up the queue.', jory: 'ME? You’re asking ME? Yes! Hang on! I’ve got LOADS! …Was that enough? You can have the rest!', nettle: 'Good girl. Come here. …That’s it. You said that ever so nicely.',
  osric: 'WHAT? …I heard. I only wanted to hear you say it again. Give us your key.', mina: 'Of course you are, dear. You’ve been running about. …There. I shan’t be needing it before Thursday.', dob: 'Here. Watch your fingers. …Funny, isn’t it? It’s only a quarter turn. It feels like being handed a coat.',
};

export class Works {
  constructor(G, Q) {
    this.G = G; this.Q = Q; this.S = fresh(); this.group = new THREE.Group(); G.scene.add(this.group); this.sprites = new Map(); this.busyT = 0;
    this.gate = { upper: 0, lower: 0 }; this.want = { upper: 0, lower: 0 }; this.paddle = { upper: 0, lower: 0 }; this.level = 0.5; this._pointed = null; Q.gates = this.gate; Q.level = this.level;
    this.soup = new SoupRound(this); G.action.modules.soup = this.soup;
  }
  flag(o) { const C = this.G.campaign; C._set({ id: 'low' }, o); }
  key(c) { return this.G.campaign.key(c); }
  who(key) { return this.G.campaign.c(key); }

  /* ------------------------------------------------------------ everyday */

  newDay(day) {
    const S = this.S; this.cancel(); if (!this.G.low?.open) return;
    if (S.findDay !== day) { // what the night brought: never the same place twice running
      S.findDay = day; const r = makeRng(day * 911 + 5), left = FINDS.map(([id]) => id).filter((id) => !S.finds[id]), spots = [[71.6, 0.3], [86.7, 2.4], [86.7, 11], [78.2, 16.9], [84.8, 0.3], [91.6, 19.4], [69.0, 5.5], [63.9, 14.9], [75.2, 0.3], [87.0, 15.4], [100.9, 11.6], [70.7, -4.0]];
      S.at = left.slice(0, 40).sort(() => r.next() - 0.5).slice(0, 2).map((id) => [id, ...spots.splice(r.int(0, spots.length - 1), 1)[0]]);
    }
    this._boat();
  }
  _boat() { const b = this.Q.parts.boats.cargo, S = this.S; this.at = S.side; this.to = null; this.inChamber = false; this.s = 0; this.level = S.side ? 0 : 1; this.gate.upper = this.gate.lower = this.want.upper = this.want.lower = this.paddle.upper = this.paddle.lower = 0; [b.u, b.z] = BERTH[this.at === 1 ? 2 : 0]; b.level = undefined; }
  sync() { this._boat(); }
  /** The line and the pointer for what she has in hand; null gives the story its own back. */
  _point(line, pos, short) { const k = line ? `${line}|${pos.x.toFixed(1)},${pos.z.toFixed(1)}` : null; if (k === this._pointed) return; this._pointed = k; this.G.objective(line, line ? pos : null, 'now', { short: short || line }); }
  cancel() { this.lockOn = false; this._point(null); this.soup.cancel(); if (this.ride) { this.G.player.lift = undefined; this.ride = null; } this.job = null; this.Q.cage = undefined; this.Q.shove = 0; }
  load(s) { this.S = { ...fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; this._boat(); }

  /** A few seconds with her hands on something. */
  _work(u, z, yaw, secs, clip, then, each) {
    const G = this.G, P = G.player; P.state = 'chat'; P.moving = 0; P.body.yaw = yaw; P.body.play(clip, { fade: 0.25 }); this.job = { t: 0, secs, then, each, tick: 0 };
  }
  _hear(name, u, z, o) { this.G.sound.at?.(name, -u, z, o); }

  update(dt, ctx) {
    const G = this.G, P = G.player, j = this.job; this.ctx = ctx;
    if (j) {
      if (P.state !== 'chat') this.job = null; else {
        j.t += dt; if ((j.tick -= dt) < 0) { j.tick = 0.42; G.sound.click(); G.rumble(0.2, 0.15, 90); } j.each?.(Math.min(1, j.t / j.secs), dt);
        if (j.t >= j.secs) { this.job = null; P.body.play('idle', { fade: 0.3 }); if (P.state === 'chat' && !G.dialog) P.state = 'free'; j.then?.(); }
      }
    }
    this._lock(dt); this._cage(dt); this._marks();
    const L = this.soup.run; if (!L) { this._lockHud(); const n = this._lockNext(); this._point(n && n[0], n && n[1], n && n[2]); }
  }

  /* ------------------------------------------------------------ the lock */

  get lockDone() { return this.S.lockDay === this.G.day; }
  _lock(dt) {
    const Q = this.Q, g = this.gate, w = this.want, p = this.paddle, b = Q.parts.boats.cargo;
    for (const k of ['upper', 'lower']) { const was = g[k]; g[k] += Math.sign(w[k] - g[k]) * Math.min(Math.abs(w[k] - g[k]), dt / 2.8); if (was !== g[k] && (g[k] === 0 || g[k] === 1)) { this._hear('doorShut', k === 'upper' ? 57.6 : 69.3, 11.8, { gain: 0.8, ref: 7, rate: 0.6 }); this.G.rumble(0.35, 0.1, 200); } }
    const flow = (p.upper - p.lower) * (g.lower > 0 && p.upper ? 0 : 1); if (p.upper) this.level = Math.min(1, this.level + dt * 0.17); if (p.lower) this.level = Math.max(0, this.level - dt * 0.17);
    if (p.upper && this.level >= 1 || p.lower && this.level <= 0) { p.upper = p.lower = 0; this.G.sound.click(); }
    Q.level = this.level; Q.pour = Math.abs(flow) && (p.upper || p.lower) ? 1 : 0;
    for (const [key, k] of [['uppergate', g.upper], ['lowergate', g.lower], ['upperpaddle', p.upper], ['lowerpaddle', p.lower]]) { const G1 = Q.parts.stands[key].G1; G1.goal = k * (key.includes('gate') ? 2.6 : 3.4); G1.angle += (G1.goal - G1.angle) * Math.min(1, dt * 2.2); }
    // the barge knows its own mind: in when the way is open, and on when the other one is
    if (!this.to && this.S.lock && !this.lockDone) {
      const down = this.S.side === 0, at = this.at; // 0 canal, 1 chamber (while going through), 2 basin
      if (this.inChamber) { if (down ? g.lower === 1 : g.upper === 1) this.to = { a: BERTH[1], b: down ? BERTH[2] : BERTH[0], end: true }; } else if (down ? g.upper === 1 && at === 0 : g.lower === 1) this.to = { a: [b.u, b.z], b: BERTH[1] };
      if (this.to) { this.s = 0; this.G.sound.voice(700, 2, 0.05); }
    }
    if (this.to) {
      this.s = Math.min(1, this.s + dt / 7); const e = this.s * this.s * (3 - 2 * this.s), { a, b: c } = this.to; b.u = a[0] + (c[0] - a[0]) * e; b.z = a[1] + (c[1] - a[1]) * e;
      if (this.s >= 1) { const end = this.to.end; this.to = null; if (end) this._through(); else { this.inChamber = true; this.G.toast('She slides in and stops, a hand’s breadth from either wall. Now shut the gates behind her.'); } }
    }
    const y = Q.levels; if (y) b.level = b.u < 57.4 ? y.canal : b.u < 69.3 ? y.lock : y.basin;
  }
  _through() {
    const S = this.S, G = this.G, down = S.side === 0; this.inChamber = this.lockOn = false; S.side = down ? 1 : 0; S.lockDay = G.day; S.trips++; this.at = S.side;
    G.bond(this.who('marrow'), 2, 'lock'); G.bond(this.who('dob'), 1.5, 'lock'); if (S.trips === 1) this.flag({ cargo: 'yes' }); G.rumble(0.5, 0.4, 400); G.save();
    G.toast(S.trips === 1 ? 'She’s down. Coke for the furnace, and eleven crates of somebody else’s idea of what’s useful. Marrow Tench raises one finger off a beam, about an inch. It’s applause.' : down ? 'She’s down, and dry, and nobody shouted. Coke and flour for the quay.' : 'She’s up, with eels for the plaza. They’ll be told it’s something else.');
  }
  _turn(key) {
    const G = this.G, upper = key.startsWith('upper'), gate = key.endsWith('gate'), k = upper ? 'upper' : 'lower', other = upper ? 'lower' : 'upper', say = (t) => { G.toast(t); G.rumble(0.3, 0, 160); this._hear('latch', STANDS[key], 8.5, { gain: 0.7 }); };
    let why = null; const open = this.want[k] === 1;
    if (this.to) why = 'Not while she’s moving. She’s got no brakes, and nor has anybody else.';
    else if (gate && !open) {
      if (Math.abs(this.level - (upper ? 1 : 0)) > 0.03) why = upper ? 'The wheel won’t shift. There’s a yard and a half of canal leaning on the other side of that gate. Fill the lock first.' : 'It doesn’t move. It’s got a lockful of water sitting against it. Let the water down first.';
      else if (this.gate[other] > 0) why = `The ${other} gates are open. If you had both open at once, the canal would go home to the basin, and take the lock with it.`;
    } else if (!gate && (this.gate.upper > 0 || this.gate.lower > 0)) why = `You can hear it running straight ${this.gate.lower > 0 ? (upper ? 'through and out at the bottom' : 'out of the bottom gates') : 'back into the canal'}. The gates want to be shut before you move the water.`;
    else if (!gate && this.level === (upper ? 1 : 0)) why = upper ? 'It’s full. It’s level with the canal.' : 'It’s empty. It’s level with the basin.';
    this.lockOn = true; G.player.body.pos.set(-STANDS[key], 0, STAND_Z);
    this._work(STANDS[key], STAND_Z, 0, why ? 0.7 : 1.7, 'work', () => {
      if (why) return say(why);
      if (gate) { this.want[k] = open ? 0 : 1; this._hear('creak', STANDS[key], 11, { gain: 0.8, ref: 7, rate: 0.55 }); } else { this.paddle[k] = 1; this.paddle[other] = 0; }
    });
  }
  /**
   * What to do at the lock next, and which stand does it: [line, place], or null when there's nothing to say. She is
   * reminded from the moment she takes it on, anywhere on this side, and always while she is standing beside it.
   */
  _lockNext() {
    const S = this.S, P = this.G.player.pos; if (!S.lock || this.lockDone || P.x > -46 || P.x < -500) return null;
    const near = P.x < -55 && P.x > -72 && P.z > 3.5 && P.z < 19.5; if (!near && !this.lockOn) return null;
    const down = S.side === 0, [a, b] = down ? ['upper', 'lower'] : ['lower', 'upper'], full = (k) => (k === 'upper' ? 1 : 0), at = (id) => new THREE.Vector3(-STANDS[id], 0, STAND_Z + 0.1), go = (line, id, short) => [line, at(id), short];
    const water = (k) => (this.paddle[k] ? go(k === 'upper' ? 'The lock is filling. The gates are next' : 'The lock is emptying. The gates are next', k + 'gate', k === 'upper' ? 'The lock is filling' : 'The lock is emptying') : go(k === 'upper' ? 'Let the canal in, at the blue plate: fill the lock' : 'Let the water out, at the blue plate: empty the lock', k + 'paddle', k === 'upper' ? 'Fill the lock' : 'Empty the lock'));
    const level = (k) => Math.abs(this.level - full(k)) <= 0.03, shut = (k) => (this.want[k] ? go(`Shut the ${k} gates`, k + 'gate') : go(`The ${k} gates are closing`, k + 'gate'));
    if (!this.inChamber) { // bring her in by gate a
      if (this.to) return go(`Here she comes. Wait by the ${a} gates`, a + 'gate', `Wait by the ${a} gates`);
      if (this.want[b] || this.gate[b] > 0) return shut(b); if (this.want[a]) return go(`The ${a} gates are opening`, a + 'gate'); if (this.gate[a] > 0) return shut(a);
      return level(a) ? go(`Open the ${a} gates for the barge`, a + 'gate') : water(a);
    }
    if (this.to) return go('Out she goes', b + 'gate'); if (this.want[a] || this.gate[a] > 0) return this.want[a] ? go(`She’s in. Shut the ${a} gates behind her`, a + 'gate', `Shut the ${a} gates`) : shut(a);
    if (this.want[b]) return go(`The ${b} gates are opening`, b + 'gate'); return level(b) ? go(`Open the ${b} gates, and let her out`, b + 'gate', `Open the ${b} gates`) : water(b);
  }
  _lockHud() {
    const G = this.G, P = G.player, near = this.S.lock && !this.lockDone && P.pos.x < -55 && P.pos.x > -72 && P.pos.z > 3.5 && P.pos.z < 19.5 && !G.dialog; if (!near) { if (this.hud) { this.hud = false; G.action.hud('low', null); } return; }
    this.hud = G.action.hud('low', { title: this.S.side ? 'Bring the barge up to the canal' : 'Take the barge down to the basin', frac: this.level, text: `${this.paddle.upper ? 'filling' : this.paddle.lower ? 'emptying' : this.level > 0.97 ? 'full, level with the canal' : this.level < 0.03 ? 'empty, level with the basin' : 'half full'} · upper gates ${this.gate.upper ? 'open' : 'shut'} · lower gates ${this.gate.lower ? 'open' : 'shut'}` });
  }

  /* ------------------------------------------------------------ the rope lift */

  _cage(dt) {
    const r = this.ride, P = this.G.player; this.Q.riding = !!r; if (!r) { this.Q.cage = (this.S.up ? HIGH : LOW) + 0.06; return; }
    r.t += dt; const T = 3.6, a = r.up ? LIFT.low : LIFT.high, b = r.up ? LIFT.high : LIFT.low, step = (p, q, k) => { P.body.pos.x = -(p[0] + (q[0] - p[0]) * k); P.body.pos.z = p[1] + (q[1] - p[1]) * k; }, mid = [LIFT.u, LIFT.z];
    const y0 = (r.up ? LOW : HIGH) + 0.06, y1 = (r.up ? HIGH : LOW) + 0.06;
    if (r.t < 0.8) { step(a, mid, r.t / 0.8); P.lift = y0; this.Q.cage = y0; } else if (r.t < 0.8 + T) { const k = (r.t - 0.8) / T, e = k * k * (3 - 2 * k); step(mid, mid, 0); P.lift = this.Q.cage = y0 + (y1 - y0) * e; if ((r.tick = (r.tick || 0) - dt) < 0) { r.tick = 0.3; this._hear('ratchet', LIFT.u, LIFT.z, { gain: 0.5 }); this.G.rumble(0.15, 0.1, 80); } if (P.body.anim.base.name !== 'idle') P.body.play('idle', { fade: 0.2 }); } else if (r.t < 1.6 + T) { step(mid, b, (r.t - 0.8 - T) / 0.8); P.lift = this.Q.cage = y1; if (P.body.anim.base.name !== 'walk') P.body.play('walk', { fade: 0.2 }); } else { P.lift = undefined; this.ride = null; this.S.up = r.up; P.body.play('idle', { fade: 0.25 }); P.state = 'free'; }
  }
  _ride(up) { const P = this.G.player; if (this.S.up === up) this.Q.cage = undefined; this.S.up = !up; this.ride = { up, t: 0 }; P.state = 'door'; P.moving = 0; P.body.yaw = up ? Math.PI : 0; P.body.play('walk', { fade: 0.2 }); }

  /* ------------------------------------------------------------ the tide engine */

  get slack() { return this.Q.levels && this.Q.levels.basin < LOW - 0.98; }
  nextLow() { const h = this.G.hour; for (let t = h; t < h + 24; t += 0.5) if (Math.sin(((t % 24) - 3) / 12.4 * Math.PI * 2) < -0.45) return t; return h; }
  _start() {
    const G = this.G, done = () => {
      const S = this.S; S.engine = 4; this.Q.shove = 0; this.Q.spin = this.Q.spin || 0; this.Q.running = true; G.rumble(1, 0.8, 1200); G.sound.bell(2); G.bond(this.who('osric'), 5, 'story'); G.save();
      G.toast('There’s a groan, and a long wait, and a clank you feel in your teeth. And then, very slowly, as if it had only been thinking, the wheel goes round.');
      const o = this.who('osric'); if (o?.awake && o.pos.distanceTo(G.player.pos) < 30) o.body.overlay('laugh', 0.4), G.later(4000, () => o.body.overlay(null, 0.6));
    };
    if (!G.action.enabled) { this._work(83, 18.6, Math.PI, 3, 'work', done, (k) => { this.Q.shove = k * 0.4; }); return; }
    G.player.body.yaw = Math.PI; G.action.rhythm.play({ title: 'The tide engine', hint: 'Osric’s stamping the time on the flags. Haul when a ring closes on the still one.', bpm: 58, beats: 12, seed: 411, onHit: () => { this.Q.shove = 0.35; this._hear('mend', 81, 19, { gain: 0.6, rate: 0.6 }); G.later(700, () => { if (this.S.engine < 4) this.Q.shove = 0.05; }); } }, (score, r) => { if (score < 0.3) { this.Q.shove = 0; G.toast('It rocks, and settles back. “AGAIN,” says Osric. “You’re pulling when you ought to be waiting.”'); return; } done(); });
  }
  _valve() {
    const G = this.G, give = (to) => () => {
      G.closeDialog(); this.flag({ engine: to }); this.S.engine = 5; this.Q.engine = to; G.rumble(0.6, 0.5, 600);
      this._work(77.9, 17.6, Math.PI, 2.2, 'work', () => {
        if (to === 'heart') { G.quest.bonus += 3; G.events.boostUntil = G.hour + 0.5; G.bond(this.who('osric'), 2, 'scene'); for (const k of ['kesh', 'ulric', 'brann']) G.bond(this.who(k), 1.5, 'scene'); G.toast('You feel it go, under your boots: down, and under the canal, and up. On the plaza, a long way off, somebody shouts. The needle has moved three days, the wrong way.', { now: true }); }
        else { for (const c of G.low.people) G.bond(c, 2, 'scene'); G.toast('It takes a minute to come up the pipes. Then the lamp by the steps lights, by itself, in broad daylight; and the next one; and somebody up on Wash Lane starts banging a saucepan.', { now: true }); }
        G.save();
      }, (k) => { this.Q.turned = k * 7; });
    };
    G.panel('The valve', 'On the south quay', '<p>There’s one wheel, and one pipe with a fork in it. It isn’t very much wind. It’s about what a tide can spare.</p><p><b>One way</b> it goes under the canal and into the Heartwell: three more days for everybody, on both sides.</p><p><b>The other way</b> it stays here. Every lamp on the quay, every night till the end, and nobody in the Low Water running down for want of a turn.</p><p>Osric has turned his back, and is reading a wall.</p>', [['Send it to the Heartwell', give('heart')], ['Keep it in the Low Water', give('low')], ['Ask me tomorrow', () => G.closeDialog()]]);
  }

  /* ------------------------------------------------------------ what there is to press */

  interactables(offer, score) {
    const G = this.G, S = this.S, at = (u, z, r = 1.6) => score(P2(u, z), r); if (this.soup.run || this.ride || this.job) return;
    if (S.lock && !this.lockDone) for (const [key, u] of Object.entries(STANDS)) { const gate = key.endsWith('gate'), k = key.startsWith('upper') ? 'upper' : 'lower'; offer(at(u, STAND_Z, 1.35) + 0.4, { label: gate ? `${this.want[k] ? 'Shut' : 'Open'} the ${k} gates` : k === 'upper' ? 'Let the canal in: fill the lock' : 'Let the water out: empty the lock', act: () => this._turn(key) }); }
    // the lift, from either end
    for (const up of [true, false]) { const [u, z] = up ? LIFT.low : LIFT.high; if (Math.abs(G.player.pos.y - (up ? LOW : HIGH)) > 1) continue;
      if (S.lift >= 2) offer(at(u, z, 1.5) + 0.35, { label: up ? 'Ride the rope lift up to Wash Lane' : 'Ride the rope lift down to the Fish Quay', act: () => this._ride(up) });
      else if (S.rope && up) offer(at(u, z, 1.5) + 0.5, { label: 'Mend the rope lift', act: () => this._work(u, z, Math.PI, 3, 'work', () => { S.lift = 2; S.rope = false; G.bond(this.who('dob'), 1, 'rope'); G.toast('It’s a good splice. You give it a pull. The counterweight comes down past you like somebody late for work. Wash Lane is four seconds away.'); G.save(); }) });
      else offer(at(u, z, 1.5) + 0.2, { label: 'Pull the rope', act: () => { S.lift = Math.max(S.lift, 1); G.sound.click(); G.rumble(0.3, 0, 200); G.toast('The cage lifts an inch, and thinks better of it. The rope’s more knot than rope. Somebody round here must have a better one.'); } }); }
    // the engine
    if (S.engine === 1) WHEEL.forEach(([u, z], i) => { if (!(S.clear & (1 << i))) offer(at(u, z, 1.4) + 0.45, { label: ['Pull out the driftwood', 'Pull out the chain', 'Pull out the — is that a door?'][i], act: () => { if (!this.slack) { G.toast(`It’s jammed well under the water. The tide will be out at about ${clockAt(this.nextLow())}.`); return; } this._work(u, z, Math.PI, 2.6, 'repair', () => { S.clear |= 1 << i; this.Q.spin = (this.Q.spin || 0) + 0.06; G.rumble(0.5, 0.2, 260); if (S.clear === 7) { S.engine = 2; G.toast('That’s the last of it. The wheel gives a sort of sigh, and moves as far as the length of a hand, and stops. Something’s missing. Osric will know what.'); } else G.toast(['A whole tree, and a birdcage in it.', 'Eleven yards of chain, and somebody’s anchor.', 'It’s a door. It’s got a letterbox. You look, out of habit.'][i]); }); } }); });
    if (S.engine === 3) offer(at(83.0, 18.6, 1.7) + 0.5, { label: 'Start the tide engine', act: () => this._start() });
    if (S.engine === 4) offer(at(77.9, 17.7, 1.6) + 0.5, { label: 'Turn the valve', act: () => this._valve() });
    for (const f of S.at) offer(at(f[1], f[2], 1.4) + 0.3, { label: 'See what the water’s left', act: () => this._find(f) });
  }
  _find(f) { const G = this.G, S = this.S, F = FINDS.find((q) => q[0] === f[0]); S.at = S.at.filter((x) => x !== f); S.finds[f[0]] = F[3] ? 'have' : 'kept'; G.player.body.play('exchange', { fade: 0.2 }); G.later(900, () => { if (G.player.state === 'free') G.player.body.play('idle', { fade: 0.3 }); }); G.sound.click(); G.toast(F[2] + (F[3] ? '' : '')); if (!G.campaign.S.found) this.flag({ found: 'yes' }); }

  /* ------------------------------------------------------------ what there is to say */

  options(c, ui) {
    const G = this.G, S = this.S, k = this.key(c), out = [], C = G.campaign, say = (t) => { ui.say(c, t); ui.refresh(); };
    for (const [id, what, , who, line] of FINDS) if (S.finds[id] === 'have' && who === k) out.push([`Is this yours? (${what})`, () => { S.finds[id] = 'given'; G.bond(c, 3.5, 'found'); G.dialog.giving = { t: 0 }; G.player.body.play('exchange', { fade: 0.25 }); G.remember(c, { kind: 'got', who: null, item: what }); say(line); }]);
    // the law of the place, for whoever has read it: and later on the plaza too, if they took it up
    const P = G.player, cap = P.cap(G.reserveNow()); if (C.S.tally && (c.low || C.S.low === 'asking') && P.energy < Math.min(0.45, cap - 0.1) && S.askDay !== G.day) out.push(['I’m short', () => { S.askDay = G.day; P.energy = Math.min(cap, P.energy + 0.25); G.rumble(0.2, 0.4, 500); G.sound.click(); G.dialog.giving = { t: 0 }; P.body.play('exchange', { fade: 0.25 }); say(SHORT[k] || 'Oh! …Yes. Of course. Hold still. …I’d been wondering how one did that. You just say it.'); G.toast('A quarter turn, passed along. Nobody writes it down.'); }]);
    if (!C.S.done.crossing && !C.S.missed.crossing) return out;
    if (k === 'marrow') {
      if (!S.lock) out.push(['Could I work the lock?', () => { S.lock = 1; this.lockOn = true; say('Could you? I don’t know. Three things. Nothing opens with water leaning on it, so make it level first. Shut the one behind before you touch the one in front. And don’t run. There’s a barge wants to come down; she’ll move when she sees her way. The blue plates are water, the red are gates.'); ui.toast('The four gear stands on the lockside: red plates for the gates, blue for the water.'); }]);
      else if (!this.lockDone && S.trips < 2) out.push(['Remind me how the lock goes', () => say(S.side === 0 ? 'Fill her up. Open the top. In comes the boat. Shut the top. Let the water out. Open the bottom. It’s only stairs, for boats.' : 'Going up it’s the same, backwards. Empty her. Open the bottom. In she comes. Shut the bottom. Fill her. Open the top. And breathe.')]);
    }
    if (k === 'dob' && S.lift >= 1 && S.lift < 2 && !S.rope) out.push(['Have you any rope that’s still a rope?', () => { S.rope = true; say('Rope? I’ve got a mile of it. None of it’s joined on. …Here. That’s bell rope, off my dad’s last cargo. It’s never been pulled. It’ll be pleased.'); ui.toast('A coil of bell rope, for the lift on the Fish Quay.'); }]);
    if (k === 'nettle' && G.action.enabled && S.soupDay !== G.day && G.hour >= 8 && G.hour < 19.5 && !this.soup.run) out.push([S.soups ? 'Is there a round to do?' : 'That’s a lot of soup', () => { ui.say(c, S.soups ? 'There’s always a round. Four bowls, hot. If it’s cold when it gets there it’s only wet.' : 'It’s for them that can’t get down the steps. Four doors. By the time I’ve been round, it’s cold, and they say “Lovely, Nettle”, and I could weep. You’ve got legs. Have you got ten minutes?'); G.dialogChoice([['Give me the tray', () => { ui.close(); this.soup.begin(); }], ['Not just now', () => say('It’ll be here. It’s always here.')]]); }]);
    if (k === 'osric') {
      if (S.engine === 0) out.push(['Is that wheel really finished?', () => { ui.say(c, 'WHAT? …Yes. Finished. I said so. Forty years back. There was a noise. …I’ve never been down to look. You could look. If you were passing. At low water.'); G.dialogChoice([['I’ll go and look', () => { S.engine = 1; say(`It’ll be jammed. EVERYTHING ends up in that wheel. You’ll want the tide out. About ${clockAt(this.nextLow())}, by the feel of my knees.`); ui.toast('Clear the tide wheel, from the south quay, at low water.'); }], ['Another time', () => say('No, no. Quite right. It’s finished.')]]); }]);
      if (S.engine === 2) out.push(['It moved. Something’s missing', () => { if (!S.trips) { this.lockOn = !!S.lock; say('It MOVED? …That’ll be the pin. The big pin, on the crown gear. I’ve got the mould. I’ve got the mould RIGHT THERE. What I’ve not got is coke. There’s a barge of it sat above that lock, been sat there since — ask Tench. Get me that barge.'); ui.toast('Bring the coke barge down through the lock, and Osric can cast the pin.'); } else { S.engine = 3; say('It moved? With your HANDS? …Give me a minute. No, I’ve got coke. Stand back. Further. …There. Four pounds, and it’s got your thumbprint in it, I’m sorry, I slipped. Go on. By the engine-house door. I’ll beat the time with my feet.'); ui.toast('The pin is cast. Start the engine, by the engine house on the south quay.'); } }]);
      if (S.engine === 4) out.push(['It’s turning. Who’s it for?', () => say('That’s not a metal question. There’s a valve. I’m going to go and look at a wall.')]);
    }
    return out;
  }
  journal() {
    const S = this.S, out = [], have = FINDS.filter(([id, , , who]) => S.finds[id] === 'have');
    if (S.lock && !this.lockDone) out.push(`The lock: ${S.side ? 'bring the barge up from the basin to the canal' : 'take the barge down from the canal to the basin'}. Level the water, open the gate, shut it behind the boat.`);
    if (S.lift === 1) out.push(S.rope ? 'The rope lift: mend it, from the Fish Quay.' : 'The rope lift wants a new rope. Dob Farrow has everything.');
    if (S.engine === 1) out.push(`The tide engine: clear the wheel from the south quay, at low water (about ${clockAt(this.nextLow())}).`);
    if (S.engine === 2) out.push(S.trips ? 'The tide engine: tell Osric Thole that it moved.' : 'The tide engine: Osric can cast a new pin, once the coke barge has come down through the lock.');
    if (S.engine === 3) out.push('The tide engine: start it, by the engine-house door on the south quay.');
    if (S.engine === 4) out.push('The tide engine is turning. Decide who the wind is for, at the valve on the south quay.');
    if (S.at.length && this.G.player.pos.x < -56) out.push('The canal has left something along the quays.');
    for (const [, what, , who] of have) { const c = this.who(who); if (c && !c.stopped) out.push(`Washed up: ${what}. It might be ${first(c)}’s.`); }
    return out;
  }
  carried() { const S = this.S; return FINDS.filter(([id]) => S.finds[id] === 'have').map(([, what]) => `<li><b>${what}</b><small>washed up</small></li>`).join('') + (S.rope ? '<li><b>a coil of bell rope</b> for the lift<small>the Fish Quay</small></li>' : ''); }

  _sprite(id, make, x, y, z) { let s = this.sprites.get(id); if (!s) { s = make(); this.group.add(s); this.sprites.set(id, s); } s.position.set(x, y, z); return s; }
  _marks() {
    const G = this.G, S = this.S, keep = new Set(), t = performance.now() / 1000, W = G.world, near = G.player.pos.x < -50;
    if (near) for (const [id, u, z] of S.at) { keep.add('f' + id); const s = this._sprite('f' + id, () => new THREE.Sprite(new THREE.SpriteMaterial({ map: G.errands.tex.glint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), -u, W.floor(-u, z) + 0.12, z), k = 0.5 + 0.5 * Math.sin(t * 5 + u); s.scale.setScalar(0.2 + 0.13 * k); s.material.opacity = 0.5 + 0.5 * k; s.visible = G.player.pos.distanceTo(s.position) < 14; }
    const icon = (id, kind, u, z, h = 2.1) => { keep.add(id); this._sprite(id, () => iconSprite(kind, 0.8), -u, W.floor(-u, z) + h + Math.sin(t * 2 + u) * 0.03, z); };
    if (near && !this.soup.run) { if (S.engine === 1 && this.slack) WHEEL.forEach(([u, z], i) => { if (!(S.clear & (1 << i))) icon('w' + i, 'goal', u, z, 1.9); }); if (S.engine === 3) icon('start', 'goal', 83.0, 18.6); if (S.engine === 4) icon('valve', 'goal', 77.9, 18.4); }
    for (const [id, s] of this.sprites) if (!keep.has(id)) { this.group.remove(s); this.sprites.delete(id); }
  }
}

/* ------------------------------------------------------------------ the soup round */

/** Four bowls and a clock: an action moment (see action.js for the contract). Running spills nothing, but stairs take time; the lift doesn't. */
class SoupRound {
  constructor(W) { this.W = W; this.G = W.G; this.run = null; }
  get busy() { return false; }
  /** Metres by the paths, the long way: whoever has mended the lift beats the clock easily. */
  _len(pts) { let d = 0; const World = this.G.world; for (let i = 1; i < pts.length; i++) { let a = pts[i - 1]; for (const p of World.path(a, pts[i])) { d += Math.hypot(p.x - a.x, p.z - a.z); a = p; } } return d; }
  begin() {
    const G = this.G, W = this.W, r = makeRng(G.day * 331 + 9), all = DOORS.slice(), pick = []; while (pick.length < 4) pick.push(all.splice(r.int(0, all.length - 1), 1)[0]);
    const V = (d) => new THREE.Vector3(-d[1], G.world.floor(-d[1], d[2]), d[2]), from = G.player.pos.clone(); let best = null; const perm = (left, seq) => { if (!left.length) { const L = this._len([from, ...seq.map(V)]); if (!best || L < best.L) best = { L, seq }; return; } if (seq.length > 1 && best && this._len([from, ...seq.map(V)]) > best.L) return; for (const d of left) perm(left.filter((x) => x !== d), [...seq, d]); }; perm(pick, []);
    const limit = Math.round(best.L / G.player.runSpeed * 1.35 + 9); this.run = { drops: best.seq.map((d) => ({ d, at: V(d), done: false })), left: limit, limit, hot: 0 }; W.S.soupDay = G.day; G.rumble(0.3, 0.3, 200);
    G.toast('Four bowls on a tray. They’re hot. They won’t stay hot. Go!', { now: true }); G.sound.click();
  }
  update(dt) {
    const R = this.run, G = this.G; if (!R) return; if (G.dialog) return;
    // the next door in the order that takes least walking, unless she's at another one already
    R.left -= dt; const n = R.drops.filter((d) => !d.done), near = n.find((d) => G.player.pos.distanceTo(d.at) < 5) || n[0]; this.W._point(`Take the soup to ${near.d[0]}${R.left > 0 ? ', while it’s hot' : ''}`, near.at, `Take the soup to ${near.d[0]}`);
    for (const d of n) G.arrows.put('soup' + d.d[0], 'goal', d.at.clone().setY(d.at.y + 2), d.d[0]);
    G.action.hud('soup', { title: `${n.length} bowl${n.length === 1 ? '' : 's'} left`, text: `${R.left > R.limit * 0.35 ? 'hot' : R.left > 0 ? 'cooling' : 'cold'} · next, ${near.d[0]}`, frac: Math.max(0, R.left / R.limit), tone: R.left < R.limit * 0.3 ? 'warn' : null });
    if (R.left < -40 || G.player.pos.x > -46) { this._end(); G.toast('You take the tray back. Nettle looks at it, and warms it up again, and doesn’t say anything, which is worse.'); }
  }
  interactables(offer, score) { const R = this.run; if (!R) return; for (const d of R.drops) if (!d.done) offer(score(d.at, 1.9) + 1.2, { label: `Hand in a bowl at ${d.d[0]}`, act: () => this._drop(d) }); }
  _drop(d) {
    const R = this.run, G = this.G, hot = R.left > 0; d.done = true; if (hot) R.hot++; G.player.body.overlay('wave', 0.2); G.later(700, () => G.player.body.overlay(null, 0.4)); G.sound.click(); G.rumble(0.15, 0.3, 140);
    const c = d.d[3] && this.W.who(d.d[3]); if (c && hot) G.bond(c, 1, 'soup'); if (R.drops.some((x) => !x.done)) return;
    const n = R.hot, S = this.W.S; this._end(); S.soups++; S.best = Math.max(S.best, n); G.player.energy = Math.min(G.player.cap(G.reserveNow()), G.player.energy + 0.12); G.bond(this.W.who('nettle'), 1 + n * 0.5, 'soup'); if (n === 4) this.W.flag({ soup: 'yes' });
    G.toast(n === 4 ? 'Four, and all of them hot. At the last door somebody burns their tongue, and is delighted.' : n ? `${n} hot, and ${4 - n} lukewarm. “Lovely,” they all say. Two of them mean it.` : 'Cold, all four. “Lovely,” they say. You know now what Nettle means.');
  }
  _end() { this.run = null; this.G.action.hud('soup', null); this.W._point(null); }
  cancel() { if (this.run) this._end(); }
  carried() { const R = this.run; return R ? `<li><b>${R.drops.filter((d) => !d.done).length} bowls of soup</b><small>hot, for now</small></li>` : ''; }
}

/* ------------------------------------------------------------------ two personal stories (stories.js) */

const by = (id) => (G) => G.citizens.find((c) => c.dna.id === id);
export const LOW_CHAINS = [
  {
    id: 'jory', title: 'Not the sea', owner: by('c200291'), day: 25, trust: 3,
    keepsake: 'a soup ladle, with a piece of mirror tied to it',
    ending: 'Jory Tench had touched the Heartwell, first with a glove on.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'You’ve still not been to see it', line: 'I go to the end of the bridge. Then I think, what if it’s small? I’ve had it in the window my whole life. It’s the biggest thing there is. What if I get there and it’s just a big clock? …Would you come? You needn’t hold my hand. You could just be next to it.', journal: 'Walk Jory Tench over the bridge to the Heartwell. They’ll follow you.' },
      { type: 'follow', test: (p) => Math.hypot(p.x, p.z) < 7, line: '…Oh. …It’s not small. It’s warm. It goes right up your arm. HELLO. It’s me. I’m the light. I’ll find my own way back. I want to walk backwards.', journal: 'Walk Jory Tench over the bridge to the Heartwell. They’ll follow you.' },
    ],
  },
  {
    id: 'pour', title: 'The last pour', owner: by('c200618'), day: 32, trust: 4,
    keepsake: 'a drip of bell metal, the shape of a tear or a pear',
    ending: 'There was a new bell on the Fish Quay, a little thick, with a great many people’s door-knockers in it.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'What’s the mould for?', line: 'THAT? That’s a bell. That’s been a bell for eleven years, all but the metal. I’m four pieces short. It wants to be old brass, that’s been handled. Knockers. Hinges. You can’t cast a voice out of new stuff. People won’t give it to me. I shout.', journal: 'Ask four people who trust you for a bit of old brass, for Osric’s bell.' },
      { type: 'collect', n: 4, label: 'Have you any old brass you could spare?', who: (G, c, owner) => c !== owner && c.trust >= 2, line: (c) => ['The door-knocker. Go on. Nobody knocks.', 'It’s a thimble. My mother’s. It’s got her finger in it, sort of. Will it hear?', 'That’s off a coffin. It’s a spare. Don’t look like that, it’s good brass.', 'Half a hinge. The other half’s still holding the door on. Take it before I think.', 'It’s a medal. It’s for “Attendance”. I’d like it to do something.', 'My good doorknob. I’ll use the bad one. I’ll think of it going “bong”.'][(c.dna.seed || 0) % 6], journal: (s) => `Ask people you know for a bit of old brass, for Osric’s bell (${s.got.length} of 4).` },
      { type: 'talk', who: 'owner', label: 'Four pieces, all handled', line: 'A thimble! …Stand behind me. No, BEHIND. There she goes. Look at that. Like honey with a temper. …Now it’s got to cool, and I’ve got to not touch it. Go and fetch Gearing. Tell Ione Gearing there’s a bell, and I’ll thank them to come over here and say it’s flat to my face.', journal: 'Bring the brass to Osric Thole, at the foundry.' },
      { type: 'talk', who: (G) => G.citizens.find((c) => c.dna.id === 'c11919'), label: 'Osric Thole has cast a bell', line: 'Have they, the old — have they, now? What in? THIMBLES? …Hold my hammer. No. Give it back, I’ll need it. …I’ve gone and hit it, courier. You’ll have heard. They’ll have heard on the Hill. It’s thick. It’s a thick, ugly, beautiful note, and I told them it was flat, and I’ve never seen anybody so happy.', journal: 'Tell Ione Gearing that there’s a bell to be rude about.',
        gone: { label: 'Ione stopped before the bell was cool', line: 'Ah. …AH. Then nobody’s going to tell me it’s flat. Forty-one years I’ve been waiting for — well. I’ll hang it anyway. I’ll tell myself. IT’S FLAT, THOLE. …No. It’s not the same.', journal: 'Ione Gearing has stopped. Tell Osric.' } },
    ],
  },
];
