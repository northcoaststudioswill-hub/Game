/**
 * What was falling when the Stillness came, and is still in the air: a burst sack of post, a cart in the middle of
 * tipping over, somebody's washing, birds, the water out of the pump. They bear her, for a second or so each.
 *
 *   flights    (flights.js) each starts within a step of the ground and climbs away from the plaza, to a roof or over water
 *   a thing    { id, pos (the top of it, now), half, taken(), wake() }: `world.routes.stopped`, for the mover (pieces.js).
 *              held → woken by her (it sinks, then goes) → down → put back, when her time has left it alone a while:
 *              the grey has only the one moment, and it puts it back
 *
 * Whatever she wakes had a second or two left in it, and she has it now (still.inT): over the things she can go a good
 * deal further in than on foot. Everything is one plain mesh a flight, drawn only while the edge has passed it; where
 * each thing has got to is a texture, two texels a thing. Which of them are there is asked of the same map as the
 * Stillness itself, so they come and go with it, however far in it is.
 */
import * as THREE from 'three';
import { makeRng } from '../../core/rng.js';
import { UNIFORMS } from '../still/glsl.js';
import { DITHER } from '../city/surfaces.js';
import { FLIGHTS, HALF, onStreet } from './flights.js';
import { SHAPES } from './still-shapes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (t) => t * t * (3 - 2 * t);
/** Seconds it bears her once she's on it, for each amount of help; how far it sinks meanwhile; what it lends her. */
const BEARS = { off: 1.3, some: 1.7, lots: 2.7 }, SINK = 0.42, LENT = 1.7;

const HEAD = /* glsl */`attribute vec3 aAt; attribute vec2 aI; uniform sampler2D uStillMap, uFall; uniform vec4 uStill;
vec4 fA, fB; mat3 fR; varying float vLens;
void fall() { fA = texelFetch(uFall, ivec2(int(aI.x + 0.5), 0), 0); fB = texelFetch(uFall, ivec2(int(aI.x + 0.5), 1), 0);
  float c = cos(fA.w), s = sin(fA.w), a = aI.x * 2.4, x = cos(a), z = sin(a), k = 1.0 - c; fR = mat3(x * x * k + c, z * s, x * z * k, -z * s, c, x * s, x * z * k, -x * s, z * z * k + c); }
bool there() { return uStill.w > 0.5 && textureLod(uStillMap, aAt.xz * uStill.y + 0.5, 0.0).r > uStill.x + 0.2; }`;
const PLACE = /* glsl */`{ vec3 q = transformed - aAt; q.y += abs(aI.y) * sin(fB.x); transformed = there() ? aAt + fA.xyz + fR * q : vec3(0.0, -60.0, 0.0); vLens = smoothstep(1.3, 3.1, distance(cameraPosition, aAt + fA.xyz)); }`;
function hang(m, tex, depth) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, UNIFORMS, { uFall: { value: tex } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <begin_vertex>', `${depth ? 'fall();' : ''}\n#include <begin_vertex>\n${PLACE}`);
    if (!depth) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLens;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n if (vLens < 0.995 && ${DITHER} >= vLens) discard;`); // gives way to the lens
    if (!depth) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n fall(); objectNormal = fR * objectNormal;');
  };
  m.customProgramCacheKey = () => (depth ? 'hangD' : 'hang'); return m;
}

export class StillPath {
  constructor(still) {
    this.still = still; const G = (this.G = still.G), W = (this.W = G.world); this.group = new THREE.Group(); this.group.name = 'stopped things'; W.group.add(this.group); this.far = new THREE.Group(); this.far.name = 'stopped things: low'; W.quarter.group.add(this.far); // (each bank is drawn only from where it can be seen)
    this.things = []; this.flights = FLIGHTS.map((f) => ({ ...f, list: [] }));
    for (const f of this.flights) f.things.forEach(([a, b, y, kind, o = {}], i) => {
      const [x, z] = f.low ? [-a, b] : onStreet(f.street, a, b), h = o.half || HALF[kind], t = { id: `${f.id}${i}`, f, i, n: this.things.length, kind, r: h, half: { x: h, y: 0, z: h }, at: V(x, y, z), pos: V(x, y, z), st: 0, t: 0, away: 0, yaw: 0, turn: o.yaw ?? (i * 2.1) % 6.28, m: still.field.metres(x, z), lent: false, spin: 0, flap: 0, o };
      t.taken = () => t.m > still.e + 0.2 && (t.st === 0 || (t.st === 1 && t.t < this.bears)); t.wake = () => this._wake(t); f.list.push(t); this.things.push(t);
    });
    W.routes.stopped.push(...this.things); for (const f of this.flights) f.m = Math.max(...f.list.map((t) => t.m));
    const n = this.things.length; this.data = new Float32Array(n * 8); this.tex = new THREE.DataTexture(this.data, n, 2, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    const mat = hang(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), this.tex), dep = hang(new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), this.tex, true);
    for (const f of this.flights) { const m = (f.mesh = new THREE.Mesh(this._geometry(f), mat)); m.name = 'flight:' + f.id; m.customDepthMaterial = dep; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; (f.low ? this.far : this.group).add(m); }
    this.live = new Set(); this.told = 0; this.near = null;
  }
  get bears() { return BEARS[this.G.player?.move?.help] || BEARS.some; }
  /** What she has found out there, this life. */
  get S() { return (this.still.people.S.finds ||= {}); }

  _geometry(f) {
    const pos = [], nrm = [], col = [], at = [], ix = [], c = new THREE.Color(), v = V(), s3 = V(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    for (const t of f.list) {
      const r = makeRng(700 + t.n * 17), turn = new THREE.Matrix4().makeRotationY(t.turn);
      SHAPES[t.kind]((g, colour, { p = [0, 0, 0], r: rot = [0, 0, 0], s = 1, flap = 0 } = {}) => {
        const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, R = q.attributes.normal; M.compose(v.set(...p), Q.setFromEuler(E.set(rot[0], rot[1], rot[2], 'YXZ')), Array.isArray(s) ? s3.set(...s) : s3.setScalar(s)).premultiply(turn); N.getNormalMatrix(M); c.set(colour);
        for (let i = 0; i < P.count; i++) { const side = flap * P.getX(i); v.fromBufferAttribute(P, i).applyMatrix4(M).add(t.at); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(R, i).applyMatrix3(N).normalize(); nrm.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); at.push(t.at.x, t.at.y, t.at.z); ix.push(t.n, side); }
      }, r, t.r, t.o);
    }
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nrm, 3], ['color', col, 3], ['aAt', at, 3], ['aI', ix, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.computeBoundingSphere(); g.boundingSphere.radius += 3; return g;
  }

  /* ------------------------------------------------------------ waking them */

  _wake(t) {
    if (t.st !== 0) return; const G = this.G, S = this.still; t.st = 1; t.t = 0; t.y0 = t.pos.y; this.live.add(t);
    if (S.inT > 0 && !t.lent) { t.lent = true; S.inT = Math.max(0.01, S.inT - LENT); if (S.inT < S.limit * 0.5) S._warned = false; }
    const s = SOUND[t.kind] || SOUND.any; G.sound.at?.(s[0], t.pos.x, t.pos.z, { gain: s[1], rate: s[2] }); G.rumble?.(0.05, 0.22, 90, 'steps');
    if (!this.told && !G.dialog) { this.told = 1; G.toast('It was falling, and now it’s falling again. It had <b>a second or two</b> left in it, and they’re yours.'); }
  }
  _rest() { for (const t of this.live) { t.st = 0; t.t = 0; t.pos.copy(t.at); t.spin = t.flap = 0; this._put(t); } this.live.clear(); for (const t of this.things) t.lent = false; }
  _put(t) { const D = this.data, i = t.n * 4, j = (this.things.length + t.n) * 4; D[i] = t.pos.x - t.at.x; D[i + 1] = t.pos.y - t.at.y; D[i + 2] = t.pos.z - t.at.z; D[i + 3] = t.spin; D[j] = t.flap; this.dirty = true; }
  _step(t, dt, near) {
    const bird = t.kind === 'birds'; t.t += dt; const B = this.bears;
    if (t.st === 1) { // sinking under her
      const u = clamp(t.t / B, 0, 1); t.pos.y = t.y0 - SINK * u * u - 0.04 * Math.sin(Math.min(1, t.t * 5) * Math.PI); t.spin = 0.07 * u * (t.n % 2 ? 1 : -1); if (bird) t.flap += dt * (5 + 16 * u);
      if (t.t >= B) { t.st = 2; t.t = 0; t.vy = bird ? 1.4 : -0.5; const a = t.n * 1.7; t.vx = Math.cos(a) * (bird ? 2.6 : 0.25); t.vz = Math.sin(a) * (bird ? 2.6 : 0.25); t.g = this.W.fieldAt(t.at.x).over(t.at.x, t.at.z); }
    } else if (t.st === 2) { // on its way: down, or, if it has wings, off
      t.pos.x += t.vx * dt; t.pos.z += t.vz * dt;
      if (bird) { t.flap += dt * 21; t.vy = Math.min(4.4, t.vy + dt * 3); t.pos.y += t.vy * dt; if (t.t > 2.6) { t.st = 3; t.t = 0; } } else {
        t.vy -= dt * 4.2; t.pos.y += t.vy * dt; t.spin += dt * 1.1 * (t.n % 2 ? 1 : -1); if (t.pos.y < t.g + 0.24) { t.pos.y = t.g + 0.24; t.st = 3; t.t = 0; const s = SOUND[t.kind] || SOUND.any; this.G.sound.at?.(s[3] || s[0], t.pos.x, t.pos.z, { gain: s[1] * 1.3, rate: s[2] * 0.85 }); }
      }
    } else if (t.st === 3) { // where it fell. Once her time has gone from it, back it goes
      t.away = near < 4.2 ? 0 : t.away + dt; if (t.away > 1.1) { t.st = 4; t.t = 0; t.away = 0; t.from = t.pos.clone(); t.s0 = t.spin; }
    } else { const u = Math.min(1, t.t / 1.5), k = ease(u); t.pos.lerpVectors(t.from, t.at, k); t.spin = t.s0 * (1 - k); if (bird) t.flap *= 1 - Math.min(1, dt * 4); if (u >= 1) { t.st = 0; t.t = 0; t.pos.copy(t.at); t.spin = t.flap = 0; this._put(t); this.live.delete(t); return; } }
    this._put(t);
  }

  update(dt) {
    const S = this.still, G = this.G, P = G.player, p = P.pos, e = S.e, title = G.ui.menu.title, out = !G.room, cx = G.camera.position.x;
    for (const f of this.flights) f.mesh.visible = out && !title && f.m > e && (f.low ? cx < -44 : cx > -70);
    if (dt <= 0) return;
    if (!out || (S.inT <= 0 && !this.live.size)) { if (this.any) { this.any = false; this._rest(); this.tex.needsUpdate = true; } return; }
    this.any = true; const M = P.move, r = Math.max(1, S.me);
    for (const t of this.things) {
      const d = Math.hypot(t.pos.x - p.x, t.pos.z - p.z); if (t.st) { this._step(t, dt, d); continue; }
      if (t.m <= e || (d > 6 && !t.spin)) continue; const dy = p.y - t.pos.y;
      if (!t.i && !M.aloft && !M.mode && P.state === 'free' && d < t.r + 0.12 && dy > -0.42 && t.pos.y - this.W.floor(t.at.x, t.at.z) < 0.42 && !this.G.dialog) M.aloft = true; // the first of them she only steps up on to
      if (d < t.r + 0.1 && dy > -0.2 && dy < 0.35 && M.mode !== 'air') { this._wake(t); continue; } // her boots are on it, or as good as
      const k = clamp(1 - (d + Math.abs(dy) * 0.5 - t.r) / r, 0, 1); if (k > 0 || t.spin) { t.t += dt; t.spin = 0.035 * k * Math.sin(t.t * 9 + t.n); if (t.kind === 'birds') t.flap = 0.5 * k * Math.sin(t.t * 7); this._put(t); } // it feels her coming
    }
    if (this.dirty) { this.dirty = false; this.tex.needsUpdate = true; }
  }

  /* ------------------------------------------------------------ what is at the far end */

  /** Where a flight's find is: on one of its things, or on the roof it leads to. */
  where(f) { return (f.spot ||= (() => { const q = f.find; if (!q.roof) return f.list.at(q.on ?? -1).at; const [x, z] = f.low ? [-q.roof[0], q.roof[1]] : onStreet(f.street, ...q.roof); return V(x, this.W.fieldAt(x).floor(x, z, 60), z); })()); }
  /** What there is to take from where she stands (high.js asks when she is up; index.js when she isn't). */
  prompt(p) {
    if (this.G.room) return null;
    for (const f of this.flights) { const q = f.find; if (!q || this.S[f.id] || f.m <= this.still.e) continue; const at = this.where(f); if (Math.hypot(at.x - p.x, at.z - p.z) < 1.9 && Math.abs(at.y - p.y) < 1.7) return { label: q.label, act: () => this._take(f, q) }; }
    return null;
  }
  _take(f, q) { const G = this.G; this.S[f.id] = G.day; G.sound.fx?.('paper', { gain: 0.5 }); G.rumble?.(0.2, 0.4, 160); const more = q.gain?.(G) || ''; G.openPanel(q.name, q.sub || 'It had been in the air since the grey came', `<p>${q.text}</p>${more ? `<p>${more}</p>` : ''}`); G.save(); }
  reset() { this._rest(); this.told = 0; this.tex.needsUpdate = true; }
}
/** As it wakes: name, how loud, how fast; and what it says when it lands. */
const SOUND = { birds: ['wings', 0.5, 1], letters: ['paper', 0.45, 1], parcel: ['cloth', 0.4, 1.1, 'latch'], sack: ['cloth', 0.6, 0.8], sheet: ['awning', 0.4, 1.2, 'cloth'], tray: ['mug', 0.4, 1], cart: ['creak', 0.6, 0.9, 'uiWood'], cask: ['uiWood', 0.5, 0.8], crate: ['uiWood', 0.45, 1], spray: ['stepWet', 0.5, 1.3], bucket: ['mug', 0.4, 0.7], umbrella: ['awning', 0.4, 1.5], net: ['cloth', 0.5, 0.7], chair: ['uiWood', 0.4, 1.2], lantern: ['paper', 0.4, 0.8], any: ['cloth', 0.4, 1] };
