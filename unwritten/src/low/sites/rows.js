// THE SLEEPING ROWS: the only whole jars there are. Thirteen long rows of them, standing as they were set down, on a
// slow rise south-west of the road; a low hum over them that he notices when it stops. No foe. (notes/low-rows.md)
//
//   rows/field.js    where everything stands, and the ground under it      rows/jars.js    the jars, near and far, and their light
//   rows/stone.js    sills, walk, posts, the plan, the cut stone           rows/song.js    the note, what stops it, the end of it
//   rows/keepers.js  the dividers and the whisks                           rows/voices.js  all of its sound
//   rows/dust.js     what goes up off their shoulders                      rows/notes.js   the journal's notes on the keepers
//   rows/ground.js   the swept sand, and his feet in it                    rows/left.js    what was put down there and left
//   rows/hours.js    first light, last light, and the middle of the night
//
// Kept in localStorage 'unwritten.low.rows'; when every row hums, FLAGS.rows.
//   site.hush  0 humming .. 1 silent    site.done   the field has answered    site.song / keepers / jars / rest

import * as THREE from 'three';
import { Site } from './site.js';
import { Rest } from '../rest.js';
import { FLAGS } from '../plan.js';
import { clamp01, smoothstep, damp } from '../../core/math.js';
import { PATCH, ROWS, NROWS, PLACES, SILENT, FAULTS, STAND, PLAN, THUMB, BASE, jarAt, rowDist, toField } from './rows/field.js';
import { Jars, Halos, farJars, N, NT } from './rows/jars.js';
import { buildStone, postAt } from './rows/stone.js';
import { Voices, jarRing } from './rows/voices.js';
import { Song } from './rows/song.js';
import { Keepers } from './rows/keepers.js';
import { Dust } from './rows/dust.js';
import { Ground } from './rows/ground.js';
import { leftThere } from './rows/left.js';
import { Hours } from './rows/hours.js';
import { registerNotes } from './rows/notes.js';

const STORE = 'unwritten.low.rows', LOUD = new Set(['attack', 'plunge', 'dodge', 'fire']);
const GAP = FAULTS.find((f) => f.kind === 'gap'), SAND = FAULTS.find((f) => f.kind === 'sand'), TURNS = FAULTS.filter((f) => f.kind === 'turn');
const COUNT = ['None', 'One', 'Two', 'Three'];

export class Rows extends Site {
  static patches() { return [PATCH]; }
  constructor(low, spec) {
    super(low, spec);
    this.saved = {}; try { this.saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { /* none saved */ }
    this.offs = {}; for (const f of TURNS) this.offs[f.id] = this.saved[f.id] ? 0 : this.saved['o_' + f.id] ?? f.off;
    this.hush = 0; this.quiet = 9; this.heard = 0; this.done = false; this.rowOn = new Float32Array(NROWS); this.rowH = new Float32Array(NROWS); this.rowK = new Float32Array(NROWS); this._fm = 1; this.level = 0; this._night = 0; this._f = { R: 0, a: 0 }; this._p = new THREE.Vector3();
  }
  get S() { return this.game && this.game.sound; }
  get filled() { return this.done || !!this.saved.gap; }
  isGap(row, k) { return row === GAP.row && k === GAP.k; }
  save() { try { localStorage.setItem(STORE, JSON.stringify(this.saved)); } catch (e) { /* storage unavailable */ } }

  buildFar(g) { farJars(g); }

  *build(g) {
    const C = this.world.collision, shared = { uNight: { value: 0 }, uNoise: this.world.shared.uNoise, uMe: { value: new THREE.Vector3() } }; this.uMe = shared.uMe;
    this.uNight = shared.uNight; this.stone = yield* buildStone(this); yield;
    this.jars = new Jars(g, shared); yield; yield* this.jars.build(); yield;
    for (const p of PLACES) { if (p.fault && p.fault.kind === 'gap') continue; const J = this.jars, i = p.id; C.addCylinder({ x: p.x, z: p.z, r: 0.44, y0: J.y[i] - 0.2, y1: J.y[i] + J.h[i], walkable: true, climbable: false, blocksCamera: false, tag: 'rows' }); if (i % 100 === 99) yield; }
    this.halos = new Halos(g); yield; this.dust = new Dust(g, this.jars); yield;
    this.ground = new Ground(); yield* this.ground.build(this, g); yield; this.left = yield* leftThere(this, this.jars, C); g.add(this.left); yield; this.hours = new Hours(this);
    this.voices = new Voices(); this.song = new Song(this); this.keepers = new Keepers(this); yield;
    // the worn ring where no jar stands: it takes the light when the note is waiting beside it, and keeps some after
    const gp = this.gapAt = jarAt(GAP.row, GAP.k);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.33, 40, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#ffd08a') } },
      vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uA; uniform vec3 uC; varying vec2 vP; void main() { float r = (length(vP) - 0.235) / 0.075; gl_FragColor = vec4(uC * uA * exp(-r * r * 2.2), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.ring.position.set(gp.x, gp.top + 0.012, gp.z); this.ring.name = 'rows-ring'; g.add(this.ring);
    this.posts = []; for (let i = 0; i < NROWS; i++) { const p = postAt(i); this.posts.push(new THREE.Vector3(p.x, this.y(p.x, p.z) + p.h + 0.1, p.z)); }
    const at = { x: PLAN.x - Math.cos(PLAN.a) * PLAN.d * 0.36, y: BASE + PLAN.lo + 0.07, z: PLAN.z - Math.sin(PLAN.a) * PLAN.d * 0.36 };
    this.rest = new Rest(this.low, {
      id: 'rows', at, respawn: { x: STAND.x, y: BASE, z: STAND.z, yaw: STAND.yaw }, prompt: 'Kneel and listen', again: 'Rest', radius: 1.9,
      first: ['Where the rows begin', 'A sloped stone at the head of the field, with every jar on it as a small glazed dot, thirteen lines of them. The front edge is worn hollow where people leaned to look. You knelt and kept still, and the whole field hummed.<br><small>Come apart in the Low Country and you are drawn again here.</small>'],
      rested: ['Rested', 'The rows hum.'], woke: ['Where the rows begin', 'You come apart, and the lines draw you again by the sloped stone, with all the jars standing round.'],
      sound: (S, p, first) => { for (const [k, r] of [[0, 9], [1, 7], [2, 4]]) setTimeout(() => jarRing(S, p, r, first ? 0.7 : 0.45, 1.6), k * 260); },
    });
  }

  register(I, game) {
    this.game = game; this.rowInfo = ROWS; registerNotes(game.lives); this.done = this.has(FLAGS.rows);
    if (this.done) { for (const f of FAULTS) this.saved[f.id] = 1; for (const i of SILENT) this.saved['row' + i] = 1; for (const f of TURNS) this.offs[f.id] = 0; }
    this.rest.register(I, game);
    const J = this.jars, V = (j, dy = 1) => new THREE.Vector3(j.x, j.y + dy, j.z), use = (o) => I.add(o), hands = (j, y, s, fn) => game.controller.startInteract(V(j, y), s, fn);
    // the first jar of every row
    this.first = ROWS.map((r) => { const j = jarAt(r.i, 0); return use({ id: 'rows-first-' + r.i, position: V(j), radius: 1.3, prompt: 'Lay a hand on the jar', onInteract: () => hands(j, 1.1, 1.3, () => this.song.start(r.i)) }); });
    const sj = jarAt(SAND.row, SAND.k); this.sandItem = use({ id: 'rows-sand', position: V(sj), radius: 1.3, prompt: 'Scoop out the sand', enabled: !this.saved.sand, onInteract: () => hands(sj, J.h[sj.id], 1.7, () => { this.song.scoop(SAND); this._sand(); }) });
    this.turnItems = TURNS.map((f) => { const j = jarAt(f.row, f.k); return use({ id: 'rows-' + f.id, position: V(j), radius: 1.25, prompt: 'Turn the jar', enabled: false, onInteract: () => { this.song.take(f); this._once('turnhow', 'Turned on its foot', '<small>Left and right to turn it. Interact, or step back, to let go.</small>', 7); } }); });
    const tp = THUMB[6]; this.thumbItem = use({ id: 'rows-thumb', position: new THREE.Vector3(tp.x, J.y[N + 6] + 0.8, tp.z), radius: 1.5, prompt: 'Set it on its foot', enabled: !this.saved.thumb, onInteract: () => game.controller.startInteract(new THREE.Vector3(tp.x, J.y[N + 6] + 0.15, tp.z), 1.9, () => { this._flip = 0.001; }) });
    use({ id: 'rows-tablet', position: this.stone.tablet, radius: 1.7, prompt: 'Read the Makers\u2019 writing', onInteract: () => game.controller.startInteract(this.stone.tablet, 1.2, () => this.toast('Cut in the stone', 'Sound the first of a row with your hand, never with a stick. Walk beside the note. It goes no further than it is heard. Where it stops, see why, and put it right.', 11)) });
    // as it was left
    for (const f of TURNS) { const j = jarAt(f.row, f.k); J.yaw[j.id] += this.offs[f.id]; J.place(j.id, true); }
    if (this.saved.thumb) J.turnOver(N + 6, 0); if (this.done) for (let i = 0; i < J.count; i++) J.dyn[i * 4 + 1] = J.dust0[i] * 0.14;
    this.pile = { row: SAND.row, k: SAND.k, s: 0 }; this.keepers.pile = this.pile; this._sand(); J.sort(1e6, 0, true); this._sx = 1e9;
    for (let i = 0; i < NROWS; i++) this.rowOn[i] = this.song.sound(i) ? 1 : 0;
    this.keepers.onNote = (id, x, z, r) => { if (game.lives) game.lives.note(id, x, z, r); };
    const G = this.song;
    G.onStop = (f) => {
      if (f.kind === 'sand') this._once('s_sand', 'The note stops', 'The next jar is full of sand, up to the rim. It gives nothing.', 6);
      else if (f.kind === 'turn') this._once('s_' + f.id, 'The note stops', f.id === 'turn1' ? 'The next jar gives a note too, not quite the same one, and the two throb against each other. Its stamp does not face the way the others do.' : 'Another one, turned the other way.', 8);
      else this._once('s_gap', 'The note stops', 'There is no next jar. There is its block, and a ring worn in the block by its foot, and then the row goes on.', 8);
    };
    G.onThrough = () => { setTimeout(() => this.toast('In its place', 'You stood where the jar stood, and kept still, and the note went through you and on.', 7), 900); };
    G.onRow = (row) => { const left = SILENT.filter((i) => !this.saved['row' + i]).length; if (left) this.toast('To the end of the row', `It hums now with the rest. ${COUNT[left]} of the rows ${left === 1 ? 'is' : 'are'} still silent.`, 6); };
    G.onDone = () => this.toast('The Sleeping Rows', 'Every one of them took it up, out to the last row and back, and the dust went up off their shoulders. Then they were quiet again. None of them woke.', 11);
  }
  _once(k, t, s, n) { if (this.saved[k]) return; this.saved[k] = 1; this.save(); this.toast(t, s, n); }

  /** The sand: in the jar's mouth, less of it after a scoop; then in a heap at its foot, until a whisk has been. */
  _sand() {
    const m = this.stone.sand, j = jarAt(SAND.row, SAND.k), J = this.jars, r = ROWS[SAND.row], s = this.pile.s;
    if (!this.saved.sand) { m.visible = true; m.position.set(J.x[j.id], J.y[j.id] + J.h[j.id] * (this.saved.scoop ? 0.93 : 0.985), J.z[j.id]); m.scale.set(0.93, this.saved.scoop ? 0.4 : 1, 0.93); }
    else if (s > 0.02) { const a = j.a, R = r.R - 0.86; m.visible = true; m.position.set(601 + Math.cos(a) * R, 0, 71 + Math.sin(a) * R); m.position.y = this.y(m.position.x, m.position.z) - 0.01; m.scale.set(2.3 * Math.sqrt(s), 2.6 * s, 1.9 * Math.sqrt(s)); }
    else m.visible = false;
    if (this.sandItem) this.sandItem.enabled = !this.saved.sand;
  }
  pileFrom(s) { this.pile.s = s; this._sand(); }
  puff(j, r) { this.dust.puff(j.x, j.top + 0.05, j.z, r); }
  /** Every row hums: kept at once, whatever he does next. */
  finish() { this.done = true; this.saved.done = 1; this.save(); this.flag(FLAGS.rows); if (this.game.input && this.game.input.rumble) this.game.input.rumble(0.2, 0.3, 500); }

  update(dt, ctx) {
    const g = this.game, J = this.jars, p = ctx.pos, c = ctx.c, song = this.song, V = this.voices, fin = song.fin; this._night = ctx.night; this.uNight.value = ctx.night;
    const q = toField(p.x, p.z, this._f); let near = 99; const D = this._dist || (this._dist = new Float32Array(NROWS)); for (let i = 0; i < NROWS; i++) { D[i] = rowDist(ROWS[i], q.R, q.a); if (D[i] < near) near = D[i]; }
    // ---- a noise near them, and they stop
    let loud = false; if (near < 15 && !song.turning && !(fin && !fin.short)) { if (c.speed > 5.6 && (c.state === 'ground' || c.state === 'air')) loud = true; for (const e of c.events) if (LOUD.has(e.type) || (e.type === 'land' && e.impact > 9)) loud = true; }
    this.quiet = loud ? 0 : this.quiet + dt * (c.speed < 3 ? 1.35 : 1);
    if (loud && this.hush < 0.3 && this.level > 0.25) { if (this.heard > 4) this._once('hush', 'The hum', 'It was there all the while, under the wind. You hear it now that it has stopped.', 7); }
    this.hush = damp(this.hush, this.quiet < 2.6 ? 1 : 0, this.quiet < 2.6 ? 12 : 1.5, dt);
    const soft = c.speed > 3.4 ? 0.55 : 1; this.soft = damp(this.soft ?? 1, soft, 2, dt);
    const big = fin && !fin.short; this._fm = big ? damp(this._fm, fin.t < 20 ? 0 : 1, fin.t < 20 ? 5 : 0.35, dt) : Math.min(1, this._fm + dt * 0.3);   // (the finale has the field to itself)
    let lv = 0; const t = ctx.time;
    for (let i = 0; i < NROWS; i++) {
      // back again from the far rows in
      const on = this.quiet > 2.6 + (NROWS - 1 - i) * 0.3; this.rowH[i] = damp(this.rowH[i], on ? 1 : 0, on ? 1.1 : 11, dt);
      const s = song.sound(i) ? 1 : 0; this.rowOn[i] = damp(this.rowOn[i], s, 0.7, dt);
      const k = this.rowK[i] = this.rowOn[i] * this.rowH[i] * this._fm;
      const d = D[i], a = k * smoothstep(34, 3, d) / (1 + d * d / 150); V.hum(i, a * this.soft * (this.done ? 1.15 : 0.85)); lv += a;
    }
    this.level = damp(this.level, Math.min(1, lv), 3, dt); if (this.level > 0.35) this.heard += dt;
    V.update(dt, ctx.sound);
    // ---- the song
    song.update(dt, ctx);
    const n = song.n; for (let i = 0; i < 2; i++) { const f = TURNS[i]; this.turnItems[i].enabled = !this.saved[f.id] && !!n && n.f === f && n.st === 'stop' && !song.turning; }
    const free = !(fin && !fin.short); for (let i = 0; i < NROWS; i++) this.first[i].enabled = free;
    // ---- light: every jar's, from its row's and its own
    this.hours.update(dt, ctx, near); this._light(dt, ctx, t); this.ground.update(dt, ctx, this);
    if (this._flip) { this._flip = Math.min(1, this._flip + dt / 0.75); const e = this._flip * this._flip * (3 - 2 * this._flip); J.turnOver(N + 6, Math.PI * (1 - e)); if (this._flip >= 1) { this._flip = 0; this.saved.thumb = 1; this.save(); this.thumbItem.enabled = false; song.env[N + 6] = 1; this._ping = 0.001; this.toast('A small row', 'Nine of them, a hand high, pressed out with a thumb and set in the same curve behind the last row. One had been put back upside down.', 9); } }
    if (this._ping) { const a = Math.floor(this._ping / 0.13), b = Math.floor((this._ping += dt) / 0.13); if (b > a && b <= NT) { const i = N + b - 1; song.env[i] = 1; if (this.S && this.S.ready) { const o = this.S._out(this._p.set(J.x[i], J.y[i], J.z[i]), 0.5); if (o) this.S._tone(o, { freq: 1174.7 * Math.pow(2, [0, 3, 5, 7, 10, 12, 15, 17, 19][b - 1] / 12), dur: 0.7, gain: 0.05, attack: 0.004 }); } } if (b > NT) this._ping = 0; }
    // ---- the rest
    this.keepers.update(dt, ctx, fin && !fin.short ? 1 : this.hush, this.quiet); if (this.pile.s > 0 && Math.abs(this.pile.s - (this._ps || 0)) > 0.02) { this._ps = this.pile.s; this._sand(); }
    this.dust.update(dt, song.lift, ctx.night); this.rest.update(dt, ctx);
    const U = this.stone.plan.U; U.uT.value = t; U.uNight.value = ctx.night; for (let i = 0; i < NROWS; i++) U.uLit.value[i] = fin && !fin.short ? Math.max(this.rowK[i], this._rowMax[i]) : this.rowK[i] * 0.9; U.uNote.value.set(n ? n.row : -1, n ? n.k : 0, n && n.st !== 'down' ? 0.7 + 0.3 * Math.sin(t * 4) : 0.15);
    // dusk, once the field has answered: one light goes over it, front to back
    const nt = ctx.night; if (this.done && this._pn !== undefined && this._pn < 0.35 && nt >= 0.35 && near < 40) song.wave(); this._pn = nt;
  }

  _light(dt, ctx, t) {
    const J = this.jars, song = this.song, D = J.dyn, H = this.halos, night = ctx.night, base = (this.done ? 0.2 : 0.11) * (0.55 + 0.75 * night), env = song.env, wm = song.wm, p = ctx.pos, RM = this._rowMax || (this._rowMax = new Float32Array(NROWS));
    H.begin(); H.mat.uniforms.uNight.value = night;
    for (let i = 0; i < NROWS; i++) {
      const r = ROWS[i], k = this.rowK[i], b0 = base * k; let mx = 0;
      for (let q = 0, id = r.first; q < r.n; q++, id++) {
        // the hum seen: a slow light that goes along the row in the mouths
        const e = env[id], b = b0 * (0.55 + 0.45 * Math.sin(t * 0.9 - i * 0.7 - q * 0.16)) + this.hours.add(i, q, id, p), g = e > b ? e : b, o = id * 4, w = e > b ? wm[id] : this.done ? 0.45 : 0.08; D[o] = g; D[o + 2] = w; if (g > mx) mx = g;
        if (this.hours.mist > 0.02 && !J.off[id]) this.hours.breath(H, i, q, id, p, t);
        if (g > 0.03 && !J.off[id]) { const f = J.h[id] - 0.02; H.add(J.x[id], J.y[id] + f, J.z[id], 0.66 + 1.3 * e, g * (0.5 + 1.1 * night + 0.3 * e), w); }
      }
      RM[i] = mx; const l = this.posts[i], a = Math.max(k * 0.16, mx * 0.4) * (0.4 + 0.6 * night); if (a > 0.02) H.add(l.x, l.y, l.z, 0.42, a, this.done ? 0.45 : 0.1);
    }
    for (let k = 0; k < NT; k++) { const i = N + k, g = env[i]; D[i * 4] = g; D[i * 4 + 2] = 0.8; if (g > 0.02) H.add(J.x[i], J.y[i] + J.h[i], J.z[i], 0.3, g * 0.6, 0.8); }
    H.end(); J.sort(p.x, p.z); J.touch(); J.flush();
    // the empty place
    const n = song.n, wait = n && n.f && n.f.kind === 'gap' && n.st === 'stop', gi = this.gapAt.id, e = env[gi], u = this.ring.material.uniforms.uA; const want = wait ? 0.35 + 0.2 * Math.sin(t * 2.1) + song.thru * 1.6 : this.filled ? (0.22 + 0.06 * Math.sin(t * 0.9)) * this.rowK[GAP.row] + e : 0; u.value = damp(u.value, want, 5, dt); this.ring.visible = u.value > 0.01;
  }

  away() {
    const s = this.song; if (!s) return; this.voices.stop(); s.n = null; s.turning = null; s.thru = 0;
    if (s.fin && !s.fin.short) for (let i = 0; i < N + NT; i++) this.jars.dyn[i * 4 + 1] = this.jars.dust0[i] * 0.14; s.fin = null;
    for (const f of TURNS) if (!this.saved[f.id]) this.saved['o_' + f.id] = Math.round(this.offs[f.id] * 1000) / 1000; this.save(); this._pn = undefined;
  }
  reset() { if (this.song) { this.song.n = null; this.song.turning = null; this.song.thru = 0; this.voices.grind(0); } }
}
