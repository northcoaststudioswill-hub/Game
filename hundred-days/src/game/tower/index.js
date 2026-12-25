/**
 * The Great Regulator (`G.action.tower`): a clock tower in the Stillness, to be climbed from the inside. The way in is a stair
 * by the barricade at the end of the north street, from the thirtieth day, once the grey has the tower. Four floors
 * (halls.js), each kept once it has been reached; a choice at the top; and a long line down to the plaza.
 *
 *   hall      the floor she is on, or null. No time passes outside meanwhile (game.js)
 *   S         { at: how far up she has been, woke, jack, done: null | 'struck' | 'kept', told, day }
 *
 *   struck    four days of wind, all at once, seen from the balcony: the grey goes back while she watches
 *   kept      G.loop.knows('pallet'): she lasts over half as long again in the grey (still/index.js), in every life from now on
 *
 * An action module (action.js). The rooms are built the first time she goes in.
 */
import * as THREE from 'three';
import { UNIFORMS } from '../still/glsl.js';
import { Kit, F, tint } from '../city/kit.js';
import { settle, drawRope } from '../move/routes.js';
import { Weights, Train, Pendulum, Dial } from './halls.js';
import { shaft } from './shaft.js';
import { WORDS as T_ } from './words.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const DOOR = V(1.55, 0, -44.55), TOWER = V(21, 0, -74), TURN = 0.25, TOP = 40.06, FROM = 30;
/** On the tower itself: across, along, height. */
const up = (lx, lz, y) => V(TOWER.x + Math.cos(TURN) * lx + Math.sin(TURN) * lz, y, TOWER.z - Math.sin(TURN) * lx + Math.cos(TURN) * lz);

const LINE = [up(0, 9.35, TOP + 2.0), V(-5, 2.35, -7.2)]; // the one way down that clears every roof (by a metre and a quarter)

export class Tower {
  constructor(G) {
    this.G = G; this.S = this._fresh(); this.hall = null; this.halls = null; this.quiet = 0; const at = DOOR.clone(), W = G.world;
    this.kiosk = { building: { pos: TOWER }, yaw: Math.PI, outside: V(at.x, 0, at.z + 0.95), stand: V(at.x, 0, at.z + 0.95), inside: V(at.x, 0, at.z), open: 0, want: 0, hold: 0 };
    W.regulator = this; this.fades = Array.from({ length: 8 }, () => W._prop([[0, -60, 0, 0, -59, 0, 0.5]])); // (hall.js, lend)
    W.obstacles.push({ x: at.x, z: at.z, r: 0.8 }); this._outside();
    // the balcony, under the great dial: only there when she is
    this.balcony = { id: 'regulator', pos: up(0, 6.55, TOP), half: { x: 2.4, y: 0, z: 2.5 }, yaw: TURN, taken: () => true, wake() {} }; W.routes.stopped.push(this.balcony);
    this.line = { id: 'regulator', a: LINE[0], b: LINE[1], sag: 0.6 }; settle({ climbs: [], ropes: [this.line] }, W.field, true);
  }
  _fresh() { return { at: 0, woke: false, jack: false, done: null, told: false, day: 0, said: {} }; }

  /* ------------------------------------------------------------ in the street, and up on the tower */

  _outside() {
    const G = this.G, put = (fn) => { const k = new Kit(), g = new THREE.Group(); k.rng = { next: () => 0.5, range: (a, b) => (a + b) / 2, pick: (l) => l[0] }; k.chunk = 'x'; fn(k); k.flush(g, G.world.mat); g.matrixAutoUpdate = false; G.world.group.add(g); return g; };
    this.stair = put((k) => k.at(DOOR.x, 0, DOOR.z, 0, () => {
      k.use(tint(F.stone, '#a89b86')); k.rbox(0, 0.09, 0, 1.7, 0.18, 1.5, 0.03, true); for (const s of [-1, 1]) k.rbox(s * 0.66, 1.2, 0, 0.24, 2.2, 1.24, 0.03); k.rbox(0, 1.2, -0.52, 1.2, 2.2, 0.2, 0.03); k.rbox(0, 2.38, 0, 1.76, 0.2, 1.56, 0.05, true);
      k.use(F.verdigris); k.lathe([[0.95, 2.48], [0.7, 2.72], [0.22, 2.95], [0.1, 3.2], [0, 3.3]], 8); k.use(F.brass); k.ball(0, 3.34, 0, 0.08, 9);
      k.use(tint(F.wood, '#3f4f55', { r: 0.6 })); k.rbox(0, 1.18, 0.42, 1.06, 2.0, 0.07, 0.015); k.use(F.iron); for (const y of [0.55, 1.75]) k.rbox(0, y, 0.47, 1.0, 0.08, 0.03, 0.008); k.use(F.brass); k.ball(0.38, 1.15, 0.5, 0.045, 9);
      k.use(tint(F.paint, '#efe6d0')); k.at(0, 2.38, 0.79, 0, () => { k.lathe([[0.17, 0], [0.17, 0.02], [0, 0.02]], 20); }, Math.PI / 2); k.use(F.black); k.box(0, 2.43, 0.815, 0.016, 0.12, 0.008, 'f'); k.at(0.03, 2.36, 0.815, 0, () => k.box(0, 0, 0, 0.09, 0.018, 0.008, 'f'), 0, 0.5);
    }));
    this.wire = put((k) => { drawRope(k, { a: LINE[0], b: LINE[1], sag: 0.6, id: 'regulator' }); k.at(TOWER.x, 0, TOWER.z, TURN, () => { // the winders' staging: boards out over the drop, and a mast for the line
      for (let i = 0; i < 14; i++) { k.use(tint(F.wood, i % 3 ? '#8a6a4c' : '#7a5c42')); k.rbox((i - 6.5) * 0.35, TOP - 0.05, 7.2, 0.335, 0.1, 3.9, 0.012, true); } k.use(F.iron); for (const x of [-2.2, 2.2]) { k.rbox(x, TOP - 0.2, 7.2, 0.16, 0.2, 3.9, 0.02); k.tube([[x, TOP - 0.25, 8.9], [x, TOP - 3.2, 5.1]], 0.08, 7); }
      for (const x of [-2.42, 2.42]) { for (const h of [0.5, 1.0]) k.tube([[x, TOP + h, 5.4], [x, TOP + h, 9.05]], 0.03, 6); for (let z = 5.4; z < 9.2; z += 0.9) k.tube([[x, TOP, z], [x, TOP + 1.0, z]], 0.026, 6); } for (const s of [-1, 1]) { for (const h of [0.5, 1.0]) k.tube([[s * 0.75, TOP + h, 9.05], [s * 2.42, TOP + h, 9.05]], 0.03, 6); k.tube([[s * 0.75, TOP, 9.05], [s * 0.75, TOP + 1.0, 9.05]], 0.04, 7); }
    }); }); this.wire.visible = false;
  }
  /** Is there any going in today? */
  get open() { const G = this.G; return G.day >= FROM && G.day < 100 && G.hour < 21.5 && !this.S.done && !!G.still?.taken('regulator'); }
  _build() {
    if (this.halls) return; const G = this.G, W = G.world; this.halls = [[Weights, 'weights', 9], [Train, 'train', 17], [Pendulum, 'pendulum', 25], [Dial, 'dial', 33]].map(([C, id, high], n) => new C(this, { id: 'tower:' + id, name: 'the Great Regulator', n, up: high, windows: n < 3 }));
    for (const h of this.halls) { G.rooms.list.push(h); G.scene.add(h.group); W.rooms.push(h.space); h.space.field = shaft(h.space); settle({ climbs: h.climbs, ropes: [] }, h.space.field, true); for (const c of h.climbs) { c.foot.y = c.pts[0].y; c.open = false; } /* (it stands on a ledge, and not on the floor under that) */ W.routes.climbs.push(...h.climbs); W.routes.stopped.push(...h.ledges); W.routes.bars.push(...h.bars); }
  }

  /* ------------------------------------------------------------ going in, up, and out */

  enter() { this._build(); this.S.told = true; const G = this.G, h = this.halls[Math.min(this.S.at, 3)]; for (const q of this.halls) q.reset(); this.fight = 0; G.rooms.go(h, true); this._arrive(h, 700); if (!this.S.day) this.S.day = G.day; }
  _arrive(h, wait) {
    const G = this.G, S = this.S; S.at = Math.max(S.at, h.n); this.since = 0; if (S.said['h' + h.n]) return; S.said['h' + h.n] = 1; const [name, line] = T_.halls[h.n]; G.later(wait, () => G.toast(`<b>${name}.</b> ${line}`));
    if (h.n === 0 && G.loop.knows('pallet')) G.later(wait + 5000, () => G.toast(T_.again)); if (h.n) G.player.energy = Math.min(1, G.player.energy + 0.1);
  }
  /** Out of the dark for a moment, and somewhere else. */
  _cut(fn) { const G = this.G, P = G.player, hold = () => {}; if (G.fadeTo) return; this.cutting = true; G.fadeTo = hold; G.rooms.veil.style.opacity = 1; G.later(300, () => { P.state = 'free'; P.move.reset(); fn(); P.body.play('idle', { fade: 0 }); G.cam.cur = null; G.cam.curDist = undefined; G.cam.idle = 9; if (G.fadeTo === hold) G.fadeTo = null; this.cutting = false; setTimeout(() => (G.rooms.veil.style.opacity = 0), 60); }); }
  _up() { const h = this.halls[this.hall.n + 1]; if (!h || this.cutting) return; this.G.sound.fx?.('latch', { gain: 0.5 }); this._cut(() => { h.reset(); this.G.rooms.put(h); this._arrive(h, 500); this.G.save(); }); }
  leave() { const G = this.G, h = this.hall; if (!h) return; G.rooms.go(h, false); this._spent(1); G.later(900, () => G.toast(T_.out)); }
  _spent(hours) { const G = this.G; if (G.hour < 21) G.hour = Math.min(21, G.hour + hours); }
  /** Beaten: she comes round on the same floor, with less of the day left, and may go at it again, or go home. */
  _thrown() { const G = this.G, h = this.hall; this._cut(() => { h.reset(); G.rooms.put(h); G.player.energy = Math.max(Math.min(0.8, G.player.cap(G.reserveNow())), G.player.energy); this.since = -5; this._spent(1); G.toast(T_.thrown); }); }

  /** What the top line says meanwhile, and where its mark is (ui/hud.js). */
  get goal() { const h = this.hall; if (!h) return null; const n = h.n === 3 && this.S.jack ? 4 : h.n, g = (this._goals ||= T_.goals.map((short, i) => ({ line: 'tower' + i, short, pos: i === 3 ? null : () => this.hall?.way || this.G.player.pos })))[n]; return g; }

  /* ------------------------------------------------------------ what she can do in here */

  prompt(P) {
    const h = this.hall, p = P.pos; if (!h || this.cutting || this.G.dialog || P.move.mode) return null; const S = this.S;
    for (const w of h.winders) if (flat(w.pos, p) < 1.45 && Math.abs(w.pos.y - p.y) < 0.8) return h.run && h.n ? { label: 'Give it another turn', act: () => this.wind(w) } : { label: h.run ? 'Turn it back' : 'Wind it', act: () => this.wind(w) };
    if (h.n === 3 && S.jack && !S.done && flat(h.w(3.3, 0, 0), p) < 1.8) return { label: T_.look, act: () => this._choose() };
    if (p.y < 0.6 && flat(h.space.sill, p) < 1.5) return { label: 'Go down to the street', act: () => this.leave() };
    return null;
  }
  wind(w) {
    const G = this.G, P = G.player, h = this.hall, S = this.S; P.energy = Math.max(0.06, P.energy - 0.03); P.body.yaw = Math.atan2(w.pos.x - P.pos.x, w.pos.z - P.pos.z); P.body.overlay('work', 0.12); G.later(620, () => { if (P.body.anim.overlay?.name === 'work') P.body.overlay(null, 0.25); });
    for (const t of [0, 0.17, 0.34]) G.sound.fx?.('ratchet', { gain: 0.4, t: (G.sound.ctx?.currentTime || 0) + t }); G.rumble(0.3, 0.55, 420, 'city', 'act'); h.wind(w); this.since = 0; if (!S.said['w' + h.n] && T_.wound[h.n]) { S.said['w' + h.n] = 1; G.toast(T_.wound[h.n]); }
    if (h.n === 1 && !S.woke) this.fight = 1.5;
  }
  /** Whoever has been beaten stays beaten: at the second try only the rest of them are there. */
  _fight(foes, words, won) {
    const G = this.G, h = this.hall, was = this.S, down = (was.down ||= {}); foes = foes.filter((f) => !down[f.kind]); this.fight = 0; if (!foes.length) return won(); const at = h.w(0, 0, 1.6);
    G.fight.start({ foes, place: at, can: { flee: false, yield: false }, words }).then((how) => { if (this.S !== was) return; if (['won', 'spared', 'stilled'].includes(how)) { won(); G.save(); } else if (this.hall) { for (const f of G.fight.last?.gone || []) down[f] = 1; this._thrown(); } });
  }
  _choose() {
    const G = this.G, C = T_.choice, go = (k) => () => { G.closeDialog(); this._end(k); }; G.panel(C.title, C.sub, C.html + (G.loop.knows('pallet') ? C.known : ''), [[C.strike[0], go('struck'), C.strike[1]], [C.keep[0], go('kept'), C.keep[1]], ['Not yet', () => G.closeDialog()]].map(([l, f, more]) => (more ? [l, f, more] : [l, f])));
  }
  _end(how) {
    const G = this.G, S = this.S, h = this.hall; S.done = how; G.campaign.S.tower = how; h.run = 1; G.rumble(0.7, 0.4, 700); if (how === 'struck') G.sound.fx?.('ratchet', { gain: 0.6, rate: 0.6 }); else h.run = 0;
    G.loop.turn?.('tower', how === 'struck' ? 'The Great Regulator struck seven.' : 'You left the Regulator with its hour in your pocket.');
    G.later(how === 'struck' ? 2600 : 1200, () => this._cut(() => {
      this._stand(); G.cam.pitch = 0.16; this._spent(1.5); this._ropes(); this.over = 0.01; G.save();
      G.later(1300, () => { if (how === 'struck') { G.quest.bonus += 4; G.sound.bell?.(7); G.rumble(1, 0.5, 1400); G.world.flare = 1.6; G.later(1500, () => G.toast(T_.struck[0])); } else { G.loop.learn('pallet', T_.pallet, true); G.toast(T_.kept[0]); } G.later(6500, () => G.toast(T_.rope)); });
    }));
  }
  _stand() { const G = this.G, P = G.player, at = up(0, 7.6, TOP); P.body.pos.copy(at); P.body.yaw = TURN; P.move.aloft = true; G.cam.yaw = TURN + Math.PI; }
  /** The camera, up there: not back into the stone. */
  ray(p, dx, dz, best) { const nx = Math.sin(TURN), nz = Math.cos(TURN), z = (p.x - TOWER.x) * nx + (p.z - TOWER.z) * nz, v = dx * nx + dz * nz; return v < -1e-4 ? Math.min(best, Math.max(0.4, (z - 5.75) / -v)) : best; }
  /** The line down is there once the top has been reached. */
  _ropes() { const R = this.G.world.routes.ropes, on = !!this.S.done, i = R.indexOf(this.line); if (on && i < 0) R.push(this.line); if (!on && i >= 0) R.splice(i, 1); this.wire.visible = on; }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx) {
    const G = this.G, P = G.player, p = P.pos, S = this.S, r = p.x > 500 ? G.rooms.of(p) : null, h = r?.hall ? r : null; void ctx; this.hall = h;
    if (!h) { this._street(dt); return; }
    for (const q of h.pieces) q.d.set(0, 0, 0); h.tick(dt); h.carry(); h.lend(); this.since = (this.since || 0) + dt;
    if (h.climbs.length && p.y > 10.3 && P.move.mode === 'climb') this._up();
    if (this.fight > 0 && P.state === 'free' && p.y < 0.5 && !G.fadeTo) { this.fight -= dt; if (this.fight <= 0) this._fight([{ kind: 'door' }, { kind: 'toller' }], T_.woke, () => { S.woke = true; G.toast(T_.after); }); }
    if (h.n === 3 && !S.jack && !this.cutting && P.state === 'free' && !G.fadeTo && !G.dialog && this.since > 2.4) this._fight([{ kind: 'jack', level: 1 }], null, () => { S.jack = true; G.toast(T_.jack); });
    if (h.run && (this._hum = (this._hum || 0) - dt) < 0) { this._hum = 0.42; G.sound.fx?.('ratchet', { gain: 0.05, rate: 0.7 }); }
  }
  /** Colour: round her, and round whatever runs. Asked for by the Stillness (still/index.js), so in a fight as well: she is never without it. */
  paint(dt) { const h = this.hall, a = UNIFORMS.uStillHall.value, b = UNIFORMS.uStillWarm.value, p = this.G.player.pos; if (!h) { a.w = b.w = 0; return; } const on = h.run || (h.n === 3 && this.S.done === 'struck') ? 1 : 0; h.warm += (on - h.warm) * Math.min(1, dt * (on ? 1.1 : 0.7)); a.x = p.x; a.y = p.y + 1; a.z = p.z; a.w = 2.9; b.x = h.heat.x; b.y = h.heat.y; b.z = h.heat.z; b.w = h.warm < 0.02 ? 0 : h.warm * 11; }
  _street(dt) {
    const G = this.G, P = G.player, p = P.pos, S = this.S; this.kiosk.open = 0;
    if (this.over) { // on the balcony, and on the way down from it
      if (P.move.mode === 'rope') this.over = 2; else if (p.y < 3 && this.over === 2) { this.over = 0; } else if (p.y < TOP - 4 && this.over !== 2 && !this.cutting) this._cut(() => this._stand());
      if (p.y > TOP - 1 && !P.move.mode) G.arrows.put('tower', 'key', (this._w ||= V()).copy(this.line.a), ''); }
    if (S.done) this._talk(dt); if (!this.open) return; if ((this.quiet += dt) > 4 && !S.told && G.hour > 8.6 && !G.dialog && !G.fadeTo && P.state === 'free' && !G.room) { S.told = true; G.toast(T_.told); }
    if (!G.room && p.y < 2) G.arrows.put('tower', 'key', (this._w ||= V()).copy(DOOR).setY(2.6), T_.door, { main: S.told && flat(p, DOOR) < 34 });
  }
  /** What people say of it: three of them, in passing, that day and the days after. */
  _talk(dt) {
    const G = this.G, P = G.player, S = this.S, n = S.said.talk || 0, L = S.done === 'struck' ? T_.heard : T_.missed; if (n >= L.length || (S.said.on === G.day && n) || G.dialog || G.fadeTo || G.room || P.state !== 'free' || P.move.owns || (this.quiet += dt) < 14) return;
    const c = G.citizens.find((q) => q.awake && !q.busy && !q.stopped && q.trust && flat(q.pos, P.pos) < 3.2); if (!c) return; S.said.talk = n + 1; S.said.on = G.day; this.quiet = 0; G.toast(`<b>${c.name.split(' ')[0]}:</b> ${L[n]}`);
  }
  interactables(offer, score) { if (this.open && !this.hall) offer(score(this.kiosk.stand, 1.7) + 0.3, { label: this.S.at ? 'Go back up the winders’ stair' : 'Go up the winders’ stair', act: () => this.enter() }); }
  journal() { return this.open ? [T_.journal] : []; }

  /* ------------------------------------------------------------ the rest of the game */

  newDay() { this.quiet = 0; }
  cancel() { this.fight = 0; if (this.hall && !this.G.rooms.trans && this.G.player.state === 'free' && !this.G.fadeTo) { const o = this.kiosk.outside; this.G.player.move.reset(); this.G.player.body.pos.set(o.x, 0, o.z + 0.9); } this.over = 0; }
  reset() { this.S = this._fresh(); this.over = this.fight = 0; this._ropes(); }
  save() { return this.S; }
  load(s) { this.S = { ...this._fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; this.over = 0; this._ropes(); }
}
