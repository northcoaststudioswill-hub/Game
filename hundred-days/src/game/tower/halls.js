/**
 * The four floors of the Great Regulator, from the bottom. Each has one machine and one thing to learn from it:
 *
 *   weights    two of them on one rope: when the one goes up the other comes down. Ride the one, change to the other
 *   train      the great wheel, with steps that stay level; and whatever stopped in here with it. Then a bar to swing from
 *   pendulum   there and back in five seconds, and with every tick the pins of the escapement come out of the wall
 *   dial       behind the clock's face: the Jack who strikes the hour, and what the hour was waiting for
 *
 * A machine that has been wound runs for a while, and stays where it stops. It can always be wound again.
 */
import { Hall, PI, S, H, V, clamp, ease } from './hall.js';
import { F, tint } from '../city/kit.js';
import { FIXED_ID } from '../city/lens.js';
import { LAMP } from '../rooms/parts.js';
import { bar } from '../move/pieces.js';

const LEAD = tint(F.lead, '#7b828a', { r: 0.5, m: 0.4 }), ROPE = tint(F.cloth, '#8d7a58'), BRASS = F.oldbrass;
/** Two boards crosswise and an iron rim: what she stands on. The origin is its top. */
function plate(k, w, d) { k.use(tint(F.wood, '#8a6c4e')); const n = Math.round(w / 0.3); for (let i = 0; i < n; i++) k.rbox(((i + 0.5) / n - 0.5) * w, -0.04, 0, w / n - 0.012, 0.08, d - 0.08, 0.01, true); k.use(F.iron); for (const s of [-1, 1]) { k.rbox(0, -0.06, s * (d / 2 - 0.03), w, 0.13, 0.06, 0.012, true); k.rbox(s * (w / 2 - 0.03), -0.06, 0, 0.06, 0.13, d, 0.012, true); } }

export class Weights extends Hall {
  build(k) {
    this.lamp = [0, 7, -2.6]; this.heat = this.w(0, 5, -3); this.u = 0; this.to = 0; this.wait = 0;
    this.ledge(k, -S, -S, S, -4.35, 4.0, { rail: [[[-1.6, -4.4], [1.6, -4.4]]] }); // half way, along the back
    this.ledge(k, 4.25, -4.2, S, 3.2, 7.4); this.ladder(k, 5.72, 1.6, 7.4, H - 0.3, PI / 2);
    this.winder(k, 0, 0, 0.9, 0); this.winder(k, 0, 4.0, -5.1, 0);
    // the barrel they hang from, and the sheaves
    k.with({ prop: FIXED_ID }, () => { k.use(DRUM); k.at(-1.5, 10.6, -2.9, PI / 2, () => k.lathe([[0.7, 0], [0.7, 0.12], [0.56, 0.16], [0.56, 2.84], [0.7, 2.88], [0.7, 3.0], [0, 3.0]], 22), 0, 0); k.use(F.iron); for (const x of [-2.6, 2.6]) k.at(x, 11.2, -2.9, PI / 2, () => { k.ring(0.32, 0.07, 22, 7); k.rbox(0, 0.45, 0, 0.1, 0.9, 0.2, 0.02); }); });
    this.gears = [[-0.0, 8.4, -5.55, 1.25, 26, 1], [1.95, 7.9, -5.55, 0.72, 15, -26 / 15], [-1.75, 9.6, -5.55, 0.86, 18, -26 / 18]].map(([x, y, z, r, n, v]) => { const q = this.piece((g) => { g.use(BRASS); g.gear(r, n, 0.16, { spokes: 5 }); }, 0, 0, null, [r * 0.8, 0.1, 0.1]); this.move(q, x, y, z); return { q, x, y, z, v }; });
    const weight = () => this.piece((g) => { plate(g, 1.6, 1.6); g.use(LEAD); g.lathe([[0.02, -1.5], [0.5, -1.42], [0.62, -1.3], [0.62, -0.2], [0.5, -0.12], [0, -0.12]], 20); g.use(F.iron); for (const [x, z] of [[-0.74, -0.74], [0.74, -0.74], [-0.74, 0.74], [0.74, 0.74]]) g.tube([[x, 0, z], [0, 1.5, 0]], 0.022, 6); g.ring(0.1, 0.03, 12, 6); g.use(ROPE); g.tube([[0, 1.5, 0], [0, 13, 0]], 0.045, 7); }, 0.8, 0.8, null, [0.6, 1.3, 0.9]);
    this.a = weight(); this.b = weight(); this.a.bulk = this.b.bulk = [0.98, 1.5]; this.tick(0);
  }
  /** Where the two of them are, for how much rope is off. */
  _put() { const lo = 0.36, hi = 7.35, y = lo + (hi - lo) * this.u; this.move(this.a, -2.6, y, -2.9); this.move(this.b, 2.6, lo + hi - y, -2.9); }
  /** It gives her time to get on, and goes as soon as she has. */
  wind() { this.to = this.u > 0.5 ? 0 : 1; this.wait = this.G.player.pos.y > 3 ? 1.2 : 4.5; this.run = 1; this.gone = 0; }
  tick(dt) {
    if (this.wait > 0) { this.wait -= dt; if (this.on === (this.to ? this.a : this.b) && this.wait > 0.45) this.wait = 0.45; } else if (this.run) { const s = this.to - this.u, v = 0.128 * clamp(Math.min(Math.abs(s) * 9, 0.25 + (this.gone = (this.gone || 0) + dt) * 1.4), 0.12, 1); this.u += Math.sign(s) * Math.min(Math.abs(s), v * dt); if (this.u === this.to) { this.run = 0; this.gone = 0; } }
    const t = this.u * 9; for (const g of this.gears) g.q.g.rotation.z = t * g.v; this._put();
  }
  reset() { this.u = this.to = this.wait = this.gone = 0; super.reset(); }
  /** What to say she should do, and where. */
  get way() { const p = this.G.player.pos; return p.y > 6.5 ? this.w(5.4, 7.4, 1.6) : this.run ? (this.to ? this.a : this.b).g.position : p.y > 3 ? this.winders[1].pos : this.winders[0].pos; }
}
const DRUM = tint(F.wood, '#6d5138');

export class Train extends Hall {
  build(k) {
    this.lamp = [0, 4.6, -3.2]; this.heat = this.w(0, 4.6, -4); this.a = 0; this.v = 0; this.t = 0; const R = (this.R = 3.55), Y = (this.Y = 4.35), Z = (this.Z = -4.35);
    this.winder(k, 0, 0, -1.6, 0); this.ledge(k, -S, -S, -3.8, 2.6, 6.5); this.ledge(k, 1.35, 0.1, S, 3.5, 6.5); this.ladder(k, 5.72, 1.8, 6.5, H - 0.3, PI / 2);
    // the bar between them hangs from the joists
    const o = this.space.o; k.at(-o.x, 0, -o.z, 0, () => { const l = { bars: this.bars }; bar(k, l, this.w(-1.95, 8.5, 0.7), this.w(-1.95, 8.5, 3.0), 'hoist'); }); k.with({ prop: FIXED_ID }, () => { k.use(ROPE); for (const z of [0.7, 3.0]) k.tube([[-1.95, 8.5, z], [-1.95, H, z]], 0.03, 6); });
    k.with({ prop: FIXED_ID }, () => { k.use(F.iron); for (const s of [-1, 1]) k.tube([[s * 1.5, 0, Z - 1.1], [0, Y, Z - 1.1]], 0.12, 7); });
    this.wheel = this.piece((g) => { g.use(BRASS); g.at(0, 0, -0.75, 0, () => g.gear(R - 0.35, 60, 0.2, { spokes: 6, rimW: 0.42, hub: 0.6 })); g.use(F.iron); g.at(0, 0, -1.2, 0, () => g.lathe([[0.2, 0], [0.2, 1.1], [0, 1.1]], 14), PI / 2); for (let i = 0; i < 6; i++) { const a = i * PI / 3; g.at(Math.sin(a) * R, -Math.cos(a) * R, -0.8, 0, () => g.lathe([[0.07, 0], [0.07, 1.5], [0, 1.5]], 10), PI / 2); } });
    this.small = this.piece((g) => { g.use(F.brass); g.gear(1.1, 20, 0.16, { spokes: 5 }); }, 0, 0, null, [0.9, 0.1, 0.1]); this.move(this.wheel, 0, Y, Z); this.move(this.small, 4.25, 4.0, Z - 0.75);
    // nobody walks in under it, and while she's on the floor the lens stays out as well
    this.space.box(-4.5, -5.7, 4.5, -3.66); { const S0 = this.space, ray = S0.rayLimit.bind(S0); S0.rayLimit = (p, dx, dy, dz, max, m) => { const b = ray(p, dx, dy, dz, max, m), z = p.z - S0.o.z; return p.y < 2.3 && z > -3.1 && dz < -1e-4 ? Math.min(b, Math.max(0.5, (z + 3.3) / -dz)) : b; }; }
    this.steps = Array.from({ length: 6 }, () => this.piece((g) => { plate(g, 1.4, 1.15); g.use(F.iron); for (const s of [-1, 1]) g.tube([[-0.62, 0, s * 0.5], [0, 0.95, s * 0.5], [0.62, 0, s * 0.5]], 0.025, 6); }, 0.7, 0.575, null, [0.5, 0.05, 0.8])); this.tick(0);
  }
  wind() { this.t = 34; this.run = 1; }
  tick(dt) {
    this.t = Math.max(0, this.t - dt); const want = this.t > 0 ? 0.33 : 0; this.v += clamp(want - this.v, -dt * 0.35, dt * 0.25); if (!this.t && this.v < 0.004) { this.v = 0; this.run = 0; } this.a += this.v * dt;
    this.wheel.g.rotation.z = -this.a; this.small.g.rotation.z = this.a * 3; this.steps.forEach((q, i) => { const a = this.a + i * PI / 3; this.move(q, -Math.sin(a) * this.R, this.Y - Math.cos(a) * this.R - 0.95 + 0.62, this.Z); });
  }
  reset() { this.a = this.v = this.t = 0; super.reset(); }
  get way() { const p = this.G.player.pos; if (p.y > 5.8) return p.x - this.space.o.x > 0 ? this.w(5.4, 6.5, 1.8) : this.w(-1.95, 8.2, 1.8); return this.run ? this.w(-2.4, 1.2, this.Z) : this.winders[0].pos; }
}

export class Pendulum extends Hall {
  build(k) {
    this.lamp = [0, 5.4, 0]; this.heat = this.w(0, 6, 0); this.L = 7.7; this.top = 12.1; this.ph = 0; this.amp = 0; this.t = 0; const Z = (this.Z = -1.6);
    for (const [i, z] of [4.4, 2.65, 0.9, -0.85].entries()) this.ledge(k, -S, z - 0.78, -4.5, z + 0.78, 0.8 + i * 1.03); // up the side, a step at a time
    this.ledge(k, -S, -3.7, -4.25, -1.68, 4.92); this.ledge(k, 4.2, -3.2, S, 4.6, 5.0); this.winder(k, -5.3, 4.92, -3.1, PI / 2); this.winder(k, 5.4, 5.0, -2.5, -PI / 2);
    this.ledge(k, -S, 2.6, -2.55, S, 7.2); this.ladder(k, -5.72, 4.2, 7.2, H - 0.3, -PI / 2);
    // sailcloth, slung under the pins by somebody who had fallen off them: from it one gets back to the ledge
    this._stand(1.35, 3.95, 4.0, 4.3, 1.75); k.with({ prop: FIXED_ID, cast: false }, () => { const Y = (x, z) => 3.95 - 0.16 * Math.cos((x / 4.3) * PI / 2) * Math.cos((z / 1.75) * PI / 2), n = 10, m = 4; k.use(tint(F.cloth, '#b9a987')); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (a, b) => { const x = -4.3 + a / n * 8.6, z = -1.75 + b / m * 3.5; return [1.35 + x, Y(x, z), 4.0 + z]; }; k.quad(q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j)); k.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)); } k.use(ROPE); for (const [x, z] of [[-2.95, 2.25], [5.65, 2.25], [-2.95, 5.75], [5.65, 5.75]]) k.tube([[x, 3.95, z], [x + (x > 0 ? 0.2 : -0.3), 6.2, z + (z > 4 ? 0.2 : -0.1)]], 0.025, 5); k.tube([[-2.95, 3.95, 2.25], [5.65, 3.95, 2.25]], 0.035, 6); });
    this.bob = this.piece((g) => { plate(g, 1.9, 1.7); g.use(F.brass); g.at(0, -0.95, 0, 0, () => g.lathe([[0.02, -0.24], [0.6, -0.17], [0.85, 0], [0.6, 0.17], [0, 0.24]], 30), PI / 2); }, 0.95, 0.85);
    this.rod = this.piece((g) => { g.use(tint(F.wood, '#9a6f45', { r: 0.4 })); g.rbox(0, -this.L / 2, -0.72, 0.16, this.L, 0.08, 0.015); g.use(F.brass); g.at(0, 0, -0.72, 0, () => g.lathe([[0.2, 0], [0.2, 0.2], [0, 0.2]], 16), PI / 2); });
    this.anchor = this.piece((g) => { g.use(F.steel); g.extrude([[-0.95, -0.55], [-0.72, -0.3], [0, 0.18], [0.72, -0.3], [0.95, -0.55], [0.62, -0.42], [0, -0.06], [-0.62, -0.42]], -0.06, 0.06); }); this.scape = this.piece((g) => { g.use(BRASS); g.gear(1.05, 30, 0.12, { spokes: 5 }); }, 0, 0, null, [0.85, 0.1, 0.1]); this.move(this.scape, 0, 9.3, -5.6); this.move(this.anchor, 0, 10.7, -5.5);
    this.pins = [[2.85, 5.55], [0.8, 6.1], [-1.25, 6.65]].map(([x, y], i) => ({ x, y, i, o: 0, q: this.piece((g) => { plate(g, 1.5, 1.5); g.use(BRASS); g.rbox(0, -0.2, 0.6, 0.5, 0.26, 2.6, 0.03); }, 0.75, 0.75, () => this.pins[i].o > 0.45) }));
    k.with({ chunk: 's', cast: false }, () => { k.use(F.black); for (const p of this.pins ? [[2.85, 5.55], [0.8, 6.1], [-1.25, 6.65]] : []) k.box(p[0], p[1] - 0.1, S - 0.03, 1.7, 0.6, 0.03, 'k'); }); this.tick(0);
  }
  wind() { if (this.t <= 0 && this.amp < 0.05) this.ph = -PI / 2 + 0.01; this.t = 45; this.run = 1; }
  tick(dt) {
    this.t = Math.max(0, this.t - dt); this.amp += clamp((this.t > 0 ? 1 : 0) - this.amp, -dt * 0.12, dt * 0.5); if (!this.t && this.amp < 0.004) { this.amp = 0; this.run = 0; } const was = Math.sign(Math.cos(this.ph)); this.ph += dt * (2 * PI / 6.2) * (this.run ? 1 : 0); if (this.run && this.amp > 0.1 && Math.sign(Math.cos(this.ph)) !== was) this.G.sound.fx?.(was > 0 ? 'heartTick' : 'heartTock', { gain: 0.5 * this.amp, rate: 0.62 });
    const a = 0.43 * this.amp * Math.sin(this.ph); this.move(this.bob, Math.sin(a) * this.L, this.top - Math.cos(a) * this.L, this.Z); this.move(this.rod, 0, this.top + 0.0, this.Z, a); this.anchor.g.rotation.z = a * 0.35; this.scape.g.rotation.z = -Math.floor(this.ph / PI + 0.5) * 0.105;
    // in and out of the wall, turn about: the odd one with the tick, the even with the tock; each is out for longer than it's in
    for (const p of this.pins) { const out = !this.run && !this.still ? 0 : clamp(0.5 + 1.9 * (Math.sin(this.ph + (p.i % 2 ? PI : 0)) + (this.G.player.move.help === 'lots' ? 1.2 : this.G.player.move.help === 'off' ? 0.35 : 0.65)), 0, 1); if (this.run) p.o += clamp(out - p.o, -dt * 2.6, dt * 2.6); this.move(p.q, p.x, p.y, 3.95 + (1 - ease(p.o)) * 2.25); }
  }
  reset() { this.ph = this.amp = this.t = 0; for (const p of this.pins) p.o = 0; super.reset(); }
  get way() { const p = this.G.player.pos, x = p.x - this.space.o.x; if (p.y > 7) return this.w(-5.4, 7.2, 4.2); if (p.y > 4.7 && (x > 3.5 || p.z - this.space.o.z > 2.4)) return this.run ? this.pins[x > 3.5 ? 0 : x > 1.4 ? 1 : x > -1 ? 2 : 2].q.g.position : this.winders[1].pos; if (p.y < 0.4) return this.w(-5.2, 0.7, 4.4); return this.run && p.y > 4 ? this.bob.g.position : this.winders[0].pos; }
}

export class Dial extends Hall {
  build(k) {
    this.lamp = [2.6, 4.4, 0]; this.heat = this.w(1, 3, 0); this.t = 0; const c = 5.3, R = 4.3;
    // the face, from behind: milk glass in an iron ring, and the numbers the wrong way round
    k.with({ chunk: 's', cast: false }, () => k.at(0, c, S - 0.12, PI, () => { k.with({ lit: 255, glow: LAMP }, () => { k.use(tint(F.paint, '#f3ead2')); const n = 40; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; k.quad([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos((a + b) / 2) * R, Math.sin((a + b) / 2) * R, 0], [Math.cos(b) * R, Math.sin(b) * R, 0]); } }); k.use(F.iron); k.at(0, 0, 0.04, 0, () => { k.ring(R, 0.16, 44, 7); k.ring(R * 0.74, 0.05, 40, 5); for (let i = 0; i < 12; i++) { const a = i * PI / 6; k.at(Math.sin(a) * R * 0.87, Math.cos(a) * R * 0.87, 0.02, 0, () => { for (let j = 0, m = [2, 1, 2, 3, 2, 1, 2, 3, 4, 2, 1, 2][i]; j < m; j++) k.box((j - (m - 1) / 2) * 0.16, 0, 0, 0.07, 0.62, 0.05, 'flr'); }, 0, -a); } for (let i = 0; i < 6; i++) k.tube([[0, 0, 0], [Math.sin(i * PI / 3) * R, Math.cos(i * PI / 3) * R, 0]], 0.045, 5); }); }));
    this.hands = [[3.0, 0.16, 0.09], [2.0, 0.24, 0.13]].map(([l, w, z]) => { const q = this.piece((g) => { g.use(F.gun); g.extrude([[-w / 2, -0.7], [w / 2, -0.7], [w * 0.7, l * 0.75], [0, l], [-w * 0.7, l * 0.75]], -0.03, 0.03); g.lathe([[0.2, 0], [0, 0.05]], 14); }); this.move(q, 0, c, S - 0.3 - z); return q; });
    // the movement, and the bell over it
    k.with({ prop: FIXED_ID }, () => { k.at(0, 0, 0, -PI / 2, () => { k.use(F.iron); for (const x of [-1.7, 1.7]) for (const z of [-5.2, -3.9]) k.rbox(x, 1.3, z, 0.16, 2.6, 0.16, 0.02); k.rbox(0, 2.62, -4.55, 3.7, 0.16, 1.6, 0.03, true); k.rbox(0, 0.42, -4.55, 3.5, 0.12, 1.4, 0.03, true); }); k.use(F.brass); k.at(0, 8.2, -1.2, 0, () => k.lathe([[1.5, 0], [1.56, 0.12], [1.3, 0.75], [1.02, 1.6], [0.86, 2.15], [0.4, 2.5], [0, 2.56]], 30)); k.use(F.iron); k.tube([[0, 10.7, -1.2], [0, H, -1.2]], 0.1, 8); });
    this.space.box(3.75, -1.9, 5.7, 1.9); this.space.inner = this.space.p(0, -2.7); this.space.inYaw = 0; // she comes up with the whole of the face before her
    this.gears = [[-0.75, 1.55, -4.1, 0.8, 22, 1], [0.62, 1.15, -4.1, 0.62, 17, -22 / 17], [0.7, 2.05, -4.35, 0.36, 10, 2.2], [-0.6, 1.5, -4.75, 0.7, 20, -1.1]].map(([x, y, z, r, n, v]) => { const q = this.piece((g) => { g.use(n % 2 ? F.brass : BRASS); g.gear(r, n, 0.09, { spokes: 5 }); }); this.move(q, -z, y, x); q.g.rotation.y = -PI / 2; return { q, v }; });
    this.space.waypoints([[0, 4.6], [0, 1], [-3.5, 2], [3, 3], [-3.5, -2.5], [3, -3]]); this.tick(0);
  }
  /** at: minutes past twelve on the face. */
  face(min) { this.hands[0].g.rotation.z = -(min / 60) * 2 * PI; this.hands[1].g.rotation.z = -(min / 720) * 2 * PI; }
  tick(dt) { if (this.run) this.t += dt; for (const g of this.gears) g.q.g.rotation.z = this.t * g.v * 0.8; this.face(this.run ? 720 + 7 * 60 + this.t * 4 : 7 * 60 - 0.6); }
  get way() { return this.w(3.4, 1.2, 0); }
}
