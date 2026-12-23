// The keeper of the gates: what stands in the court when the lake has gone.
//
// What it is: every sluice wants a thing to lift its gate. This is the Makers' lifting frame: two posts and a beam,
// and between the posts, in grooves, a gate of its own, a slab as wide as a doorway, hung on a toothed bar that a
// wheel on the beam winds up a tooth at a time and a pawl holds. They walked it from gate to gate about the town the way a
// heavy ladder is walked, one foot and then the other. It keeps the water where it is meant to be. The lake has been
// let out, and there he stands in the bottom of it.
//
// How it fights (numbers in keeperConfig.js; the game's combat through foe.js). It has no face: its front is the slab,
// thick, where blows count for little; its back is the wheel's lever and the box of stones that weights it.
//  - The drop: the slab goes up, tick, tick, tick, and the toothed bar rises out of the top of the beam; it stops; the
//    pawl cracks; the slab comes down where he stood, with the whole frame thrown after it. Step aside or dodge it. Or
//    go forward: while the slab is up he can run through under it and be at its back. Down, it is wedged a while: open.
//    Dropped on one of the four blocks in the floor, it is wedged longer.
//  - The swing: it leans onto one foot, and the other comes off the floor; then it goes round. Dodge it, or be right
//    in against the foot it stands on, or strike the post as it comes round to him: it is thrown back on its heels.
//  - The surge: from far off it sets the slab in the water and shoves, and a bank of water comes across the court.
//    Jump it, or be up on a block, or have a block between.
//  - The gate: worn to half, it goes to the works and shuts the gate there with a blow, and the court fills to his
//    thighs: he wades, and it does not. The blocks are the dry places. By the works' mouth a stop holds the gate down:
//    knocked out, the gate lifts, the water goes all at once, and the keeper is dragged down the court with it and
//    stands there anyhow, open. Left alone the stop gives by itself in the end, and nothing is dragged.
//  - It never leaves the court, and both stairs and the wall's edge are always open to him. Up on the street, he is
//    left alone: it goes back to its place and mends a little. Set back whole when he rests or comes apart.
//  - Beaten, it walks to the works' mouth, sets its feet in the two holes there, winds its own slab up as far as it
//    goes and lets the pawl down on it. The water runs out past it. It stays there (kept: FLAGS.town).

import * as THREE from 'three';
import { angleDiff, clamp, clamp01, lerp, makeRng, smoothstep, TAU } from '../../../core/math.js';
import { PLUNGE } from '../../../animation/motions.js';
import { KEEPER as K } from './keeperConfig.js';
import { C, COURT, COURT_R, ARENA_R, WORKS, at, yawAt, polar } from './shape.js';
import { Blocks } from './mason.js';
import * as S from './voices.js';

const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
export const BLOCKS = [20, 110, -160, -70].map((a) => { const [x, z] = at(a, 8.4); return { a, x, z, yaw: yawAt(a) }; });
const HOME = (() => { const [x, z] = at(-60, 3.2); return { x, z, yaw: Math.atan2(C.x - 14 - x, C.z - 6 - z) }; })();
const MOUTH = (() => { const [x, z] = at(WORKS.a, 13.75); return { x, z, yaw: yawAt(WORKS.a) + Math.PI }; })();      // (its face to the works)
const GATE_AT = (() => { const [x, z] = at(WORKS.a, 11.6); return { x, z }; })();
const AIR = { air: 1, climb: 1, held: 1, wave: 1 };
const COL = { post: '#7d543d', post2: '#8f6247', dark: '#4a3024', slab: '#b7a488', slab2: '#a08c70', shoe: '#d6c8a8', teal: '#2f9088', stone: '#8d7a62', weed: '#3c5138', wheel: '#a2714e' };

/** The four blocks on the court's floor, two steps high: he can stand on them; they stop a surge. */
export function courtBlocks(B, box) {
  for (const [i, q] of BLOCKS.entries()) {
    B.box(q.x, q.z, 1.22, 1.22, q.yaw, COURT - 0.1, COURT + 0.44, { h: 91 + i * 1.7, ch: 0.09, m: 0.25 }); B.box(q.x, q.z, 0.8, 0.8, q.yaw + 0.02 * (i - 1.5), COURT + 0.42, COURT + 0.9, { h: 94 + i * 1.3, ch: 0.08, m: 0.35 });
    for (const s of [-1, 1]) { const c = Math.cos(q.yaw), n = Math.sin(q.yaw); B.box(q.x + c * s * 0.34, q.z - n * s * 0.34, 0.1, 0.42, q.yaw, COURT + 0.895, COURT + 0.93, { h: 98.2, ch: 0.02 }); }
    box({ x: q.x, z: q.z, hx: 1.22, hz: 1.22, yaw: q.yaw, y0: COURT - 1, y1: COURT + 0.44, blocksCamera: false }); box({ x: q.x, z: q.z, hx: 0.8, hz: 0.8, yaw: q.yaw, y0: COURT - 1, y1: COURT + 0.92, blocksCamera: false });
  }
  // the two holes by the mouth it stands in at the last
  for (const s of [-1, 1]) { const [x, z] = at(WORKS.a, 13.75, s * K.W); B.box(x, z, 0.62, 0.72, WORKS.yaw, COURT - 0.1, COURT + 0.05, { h: 97, ch: 0.04, m: 0.3 }); }
}

export class Keeper {
  constructor(site, link) {
    this.site = site; this.link = link; this.F = new V3(HOME.x, COURT, HOME.z); this.yaw = HOME.yaw; this.state = 'idle'; this.t = 0; this.hp = K.hp; this.awake = false; this.settled = false; this.woke = false;
    this.lift = 0.12; this.rk = { p: 0, v: 0, s: 1, up: 0, q: 0, sv: 0 }; this.pitch = 0; this.pitchV = 0; this.pitchTo = 0; this.roll = 0; this.rollTo = 0; this.rise = 0; this.wheelA = 0; this.flash = 0; this.jolt = 0; this.stepS = null; this.cd = 0.8; this.surgeCd = 2; this.last = ''; this.told = false; this.toldAt = -9; this.sw = null; this.wave = null; this.away = 0;
    this.gate = { state: 'open', t: 0, cd: 0, k: 0 }; this.rng = makeRng(771); this.force = null; this.onWon = null; this.onToast = null; this.tooth = 0; this.idleT = 3; this.k = 1;
    this.stats = { drops: 0, dropHits: 0, swings: 0, swingHits: 0, turned: 0, surges: 0, surgeHits: 0, floods: 0, drags: 0, hits: 0 };
    this._p = new V3(); this._q = new V3(); this._foeW = { x: 0, z: 0, k: 0 };
  }

  // ------------------------------------------------------------------ body
  *build(group, col) {
    const part = () => { const B = new Blocks(), spans = []; return { B, add(c, f) { const a = B.pos.length / 3; f(B); spans.push([a, B.pos.length / 3, new THREE.Color(c)]); return this; }, build() {
      const n = B.pos.length / 3, c = new Float32Array(n * 3), sed = B.sed, pos = B.pos; for (const [a, b, q] of spans) for (let i = a; i < b; i++) { const k = 0.62 + 0.5 * sed[i * 3 + 1] + 0.05 * Math.sin(pos[i * 3 + 1] * 23 + pos[i * 3] * 9); c[i * 3] = q.r * k; c[i * 3 + 1] = q.g * k; c[i * 3 + 2] = q.b * k; }
      const g = B.build(); g.deleteAttribute('aSed'); { const h = new Float32Array(n), H = B.hang || []; for (const [a, b, y, l] of H) for (let i = a; i < b; i++) h[i] = clamp01((y - pos[i * 3 + 1]) / l); g.setAttribute('aHang', new THREE.BufferAttribute(h, 1)); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; } }; };
    const mat = this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, emissive: '#ffe2bc', emissiveIntensity: 0, side: THREE.DoubleSide });
    this.hang = { value: new V3() }; mat.onBeforeCompile = (sh) => { sh.uniforms.uHang = this.hang; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHang; uniform vec3 uHang;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float hk = aHang * aHang, hp = position.x * 5.0; transformed += (uHang * (0.8 + 0.4 * sin(hp)) + vec3(0.02 * sin(hp * 2.1), 0.0, 0.0)) * hk; }');
      // (its posts are not to fill the view when it stands between: thinned right before the eye)
      sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { float nk = smoothstep(1.0, 2.6, length(vViewPosition)); vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float b = (mod(q.x * 2.0 + q.y * 3.0 + floor(q.x * 0.5) + floor(q.y * 0.5) * 2.0, 4.0) * 4.0 + mod(q.x + q.y * 2.0, 4.0) + 0.5) / 16.0; if (b > nk + 0.02) discard; }`); };
    const M = (p, name, parent) => { const m = new THREE.Mesh(p.build(), mat); m.name = 'low-town-keeper-' + name; m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(); root.name = 'low-town-keeper'; root.add(body); group.add(root);
    { const p = part(), W = K.W; const r = makeRng(12);
      for (const s of [-1, 1]) {
        // a post: a foot shod in pale stone, five drums of fired clay one on another, a groove down its inner side
        p.add(COL.shoe, (B) => B.box(s * W, 0, 0.4, 0.62, 0, 0, 0.16, { ch: 0.05, bottom: true })); p.add(COL.post, (B) => { B.box(s * W, 0, 0.33, 0.52, 0, 0.16, 0.44, { ch: 0.07, taper: 0.86 }); });
        for (let i = 0; i < 5; i++) { const y = 0.44 + i * 0.56, q = r.range(-0.012, 0.012); p.add(i & 1 ? COL.post : COL.post2, (B) => B.box(s * W + q, q, 0.235, 0.29 - i * 0.006, q, y, y + 0.55, { ch: 0.03, k: 0.72 + r() * 0.12 })); if (i) p.add(COL.dark, (B) => B.box(s * W, 0, 0.215, 0.265, 0, y - 0.03, y + 0.02, { ch: 0 })); }
        p.add(COL.teal, (B) => B.box(s * W, 0.29, 0.16, 0.02, 0, 1.72, 1.79, { ch: 0, bottom: true })); p.add(COL.dark, (B) => B.box(s * (W - 0.225), 0.12, 0.03, 0.11, 0, 0.2, 3.2, { ch: 0 }));
        // braces back from the posts to the box of stones
        for (let i = 0; i < 3; i++) p.add(COL.post2, (B) => B.box(s * (W - 0.05), -0.36 - i * 0.17, 0.09, 0.12, 0, 0.92 + i * 0.36 - 0.36, 1.16 + i * 0.36 - 0.36, { ch: 0.02, bottom: true }));
      }
      // the beam, stepped like everything they built; a slot through it for the toothed bar
      for (const s of [-1, 1]) { p.add(COL.post2, (B) => B.box(s * 0.82, 0, 0.66, 0.33, 0, 3.24, 3.56, { ch: 0.05, bottom: true })); p.add(COL.post, (B) => B.box(s * 0.66, 0, 0.42, 0.27, 0, 3.56, 3.74, { ch: 0.04 })); p.add(COL.slab, (B) => B.box(s * 1.42, 0, 0.09, 0.36, 0, 3.2, 3.6, { ch: 0.03, bottom: true })); }
      p.add(COL.post, (B) => { B.box(0, 0.27, 0.2, 0.06, 0, 3.24, 3.56, { ch: 0.02, bottom: true }); B.box(0, -0.27, 0.2, 0.06, 0, 3.24, 3.56, { ch: 0.02, bottom: true }); });
      // its back: the box of stones at the height of his chest, and the long lever down from the pawl
      p.add(COL.post, (B) => { B.box(0, -0.86, 0.98, 0.05, 0, 0.72, 1.12, { ch: 0.02, bottom: true }); B.box(0, -0.4, 0.98, 0.05, 0, 0.72, 1.12, { ch: 0.02, bottom: true }); B.box(0, -0.63, 0.98, 0.24, 0, 0.66, 0.76, { ch: 0.02, bottom: true }); for (const s of [-1, 1]) B.box(s * 0.98, -0.63, 0.05, 0.27, 0, 0.68, 1.16, { ch: 0.02, bottom: true }); });
      for (let i = 0; i < 9; i++) p.add(i % 3 ? COL.stone : COL.slab2, (B) => B.box(-0.78 + (i % 5) * 0.38 + (i > 4 ? 0.2 : 0), -0.63 + r.range(-0.08, 0.08), 0.15 + r() * 0.05, 0.13, r() * 3, 0.86, 1.18 + (i > 4 ? 0.2 : 0) + r() * 0.08, { ch: 0.07 }));
      p.add(COL.wheel, (B) => { B.box(0.46, -0.44, 0.045, 0.045, 0, 1.42, 3.4, { ch: 0.01, bottom: true }); B.box(0.46, -0.44, 0.12, 0.06, 0, 1.3, 1.44, { ch: 0.03, bottom: true }); });
      // what has grown on it hangs in strings from the beam
      const str = (x, y, z, l, w, c, n = 3) => p.add(c, (B) => { const a = B.pos.length / 3; for (let j = 0; j < n; j++) { const y0 = y - l * j / n, y1 = y - l * (j + 1) / n, w0 = w * (1 - 0.6 * j / n), w1 = w * (1 - 0.6 * (j + 1) / n); B.quad([x - w0, y0, z], [x + w0, y0, z], [x + w1, y1, z], [x - w1, y1, z], [0, 0, Math.sign(z) || 1], 0, 0, 0, 0, 0.7); } (B.hang || (B.hang = [])).push([a, B.pos.length / 3, y, 1.0]); });
      for (let i = 0; i < 26; i++) { const x = -1.42 + i * 0.114, l = 0.22 + r() * (i % 3 ? 0.5 : 1.0), z = i % 2 ? 0.335 : -0.335; if (Math.abs(x) < 0.12) continue; str(x, 3.26, z, l, 0.034, COL.weed); }
      // and two ends of the ropes it was hauled about by, knotted, off its corners
      for (const s of [-1, 1]) { str(s * 1.5, 3.3, 0.12 * s, 1.35, 0.03, '#a58a5e', 5); str(s * 1.47, 3.3, -0.1 * s, 0.95, 0.03, '#a58a5e', 4); }
      this.frame = M(p, 'frame', body); } yield;
    { // the slab, its foot shod, ribbed; and the toothed bar it hangs on
      const p = part(), w = K.W - 0.24; for (let i = 0; i < 4; i++) p.add(i & 1 ? COL.slab : COL.slab2, (B) => B.box(0, 0.12, w, 0.12, 0, 0.16 + i * 0.4, 0.55 + i * 0.4, { ch: 0.018, k: 0.76 })); p.add(COL.shoe, (B) => B.box(0, 0.12, w + 0.01, 0.15, 0, 0, 0.17, { ch: 0.045, bottom: true }));
      p.add(COL.dark, (B) => B.box(0, 0.12, w - 0.01, 0.105, 0, 0.15, 1.75, { ch: 0 })); p.add(COL.teal, (B) => B.box(0, 0.245, w * 0.8, 0.012, 0, 1.1, 1.17, { ch: 0, bottom: true })); for (const s of [-1, 1]) p.add(COL.post, (B) => B.box(s * 0.5, 0.26, 0.075, 0.035, 0, 0.2, 1.72, { ch: 0.02, bottom: true }));
      p.add(COL.wheel, (B) => { B.box(0, 0.06, 0.3, 0.16, 0, 1.72, 1.92, { ch: 0.04 }); B.box(0, 0.06, 0.07, 0.06, 0, 1.9, 4.05, { ch: 0.02 }); for (let i = 0; i < 15; i++) B.box(0, -0.02, 0.07, 0.055, 0, 2.0 + i * 0.135, 2.065 + i * 0.135, { ch: 0.012, bottom: true }); });
      this.slab = M(p, 'slab', body); } yield;
    { // the wheel on the beam that winds it
      const p = part(), n = 12; p.add(COL.wheel, (B) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, q = (t, r2, x) => [x, Math.cos(t) * r2, Math.sin(t) * r2]; B.quad(q(a, 0.27, -0.6), q(a, 0.27, 0.6), q(b, 0.27, 0.6), q(b, 0.27, -0.6), [0, Math.cos(m), Math.sin(m)], 0, 0, 0, 0, 0.5 + 0.35 * (i & 1)); for (const s of [-1, 1]) B.quad([s * 0.6, 0, 0], [s * 0.6, 0, 0], q(a, 0.27, s * 0.6), q(b, 0.27, s * 0.6), [s, 0, 0], 0, 0, 0, 0, 0.7); } });
      // (arms at both its ends, to be walked round by hand: square bars with a pale knob at the end of each)
      for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + (sg > 0 ? 0.4 : 0), c = Math.cos(a), s = Math.sin(a), bar = (B, r0, r1, w, h) => { const x = sg * 0.74, V = (r2, o, d) => [x + d, c * r2 - s * o, s * r2 + c * o]; for (const d of [-h, h]) B.quad(V(r0, -w, d), V(r0, w, d), V(r1, w, d), V(r1, -w, d), [Math.sign(d), 0, 0], 0, 0, 0, 0, 0.75); for (const o of [-w, w]) B.quad(V(r0, o, -h), V(r0, o, h), V(r1, o, h), V(r1, o, -h), [0, -s * Math.sign(o), c * Math.sign(o)], 0, 0, 0, 0, 0.6); B.quad(V(r1, -w, -h), V(r1, w, -h), V(r1, w, h), V(r1, -w, h), [0, c, s], 0, 0, 0, 0, 0.9); };
        p.add(COL.wheel, (B) => bar(B, 0, 0.56, 0.05, 0.05)); p.add(i ? COL.shoe : COL.teal, (B) => bar(B, 0.54, 0.68, 0.075, 0.075)); }
      this.wheel = M(p, 'wheel', body); this.wheel.position.set(0, 3.86, -0.16); }
    { // what shows on it as it is worn: cracks across the slab and the posts, a set at a time
      const p = part(), r = makeRng(90), T = this.crackN = [0]; for (let k = 0; k < 3; k++) { for (let i = 0; i < 6; i++) { const onSlab = i < 4; let x = onSlab ? r.range(-0.75, 0.75) : (i & 1 ? 1 : -1) * K.W, y = onSlab ? r.range(0.3, 1.5) : r.range(0.8, 2.8); const z = onSlab ? 0.262 : 0.3; for (let j = 0; j < 3; j++) { const x2 = x + r.range(-0.16, 0.16), y2 = y - r.range(0.08, 0.2); p.add('#1b120d', (B) => B.quad([x - 0.012, y, z], [x + 0.012, y, z], [x2 + 0.01, y2, z], [x2 - 0.01, y2, z], [0, 0, 1], 0, 0, 0, 0, 0.7)); x = x2; y = y2; } } T.push(p.B.idx.length); }
      this.cracks = M(p, 'cracks', this.slab); this.cracks.castShadow = false; this.cracks.visible = false; }
    yield;
    // the bank of water it shoves: a long low curl, foam at its head
    { const nu = 26, nv = 7, pos = [], colr = [], idx = [], prof = [[-2.6, 0, 0.0], [-1.7, 0.11, 0.0], [-0.9, 0.31, 0.05], [-0.4, 0.5, 0.2], [-0.06, 0.6, 1], [0.12, 0.52, 0.9], [0.17, 0.3, 0.1], [0.24, 0.1, 0.15], [0.5, 0, 0.8]], A = new THREE.Color('#33594f'), F = new THREE.Color('#d3dccb'), c = new THREE.Color(); void nv;
      for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, e = Math.sqrt(Math.max(0, 1 - u * u * u * u)); for (const [z, y, f] of prof) { const q = 0.5 + 0.5 * Math.sin(i * 2.4 + z * 5) * Math.cos(i * 1.3); pos.push(u * K.surge.half, y * e * (0.94 + 0.08 * Math.sin(i * 1.1) + (y > 0.4 ? 0.06 * Math.sin(i * 2.9 + z * 7) : 0)), z - 0.7 * u * u); c.copy(A).lerp(F, clamp01(f * (0.55 + 0.55 * q))); colr.push(c.r, c.g, c.b); } }
      const w = prof.length; for (let i = 0; i < nu; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = this.waveMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, transparent: true, opacity: 0.88, side: THREE.DoubleSide })); m.name = 'low-town-surge'; m.visible = false; m.renderOrder = 6; group.add(m); }
    yield;
    // the stop by the works' mouth: a wedge that drives in over the gate when it is shut
    { const p = part(); p.add(COL.post, (B) => { B.box(0, 0, 0.3, 0.16, 0, -0.5, 0.95, { ch: 0.05 }); B.box(0, 0.02, 0.38, 0.22, 0, 0.92, 1.12, { ch: 0.05, bottom: true }); }); p.add(COL.teal, (B) => B.box(0, 0.165, 0.2, 0.012, 0, 0.55, 0.62, { ch: 0, bottom: true })); const [x, z] = at(WORKS.a, COURT_R - 1.05, WORKS.mouthW + 0.95), g = new THREE.Mesh(p.build(), mat); g.name = 'low-town-stop'; g.position.set(x, COURT, z); g.rotation.y = WORKS.yaw; g.castShadow = true; group.add(g);
      const w = part(); w.add(COL.shoe, (B) => B.box(0, 0, 0.62, 0.09, 0, -0.1, 0.1, { ch: 0.03, bottom: true })); w.add(COL.teal, (B) => B.box(0.4, 0.095, 0.05, 0.01, 0, -0.1, 0.1, { ch: 0, bottom: true })); this.stopMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: '#7fe0cc', emissiveIntensity: 0 }); this.wedge = new THREE.Mesh(w.build(), this.stopMat); this.wedge.name = 'low-town-wedge'; this.wedge.position.set(0.15, 1.24, 0); g.add(this.wedge); this.stopAt = new V3(x, COURT + 1.1, z);
      col.addBox({ x, z, hx: 0.3, hz: 0.16, yaw: WORKS.yaw, y0: COURT - 1, y1: COURT + 1.1, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); }
    // solid: its two posts, and the slab while it is low enough to be in the way
    const cyl = (r) => col.addCylinder({ x: this.F.x, z: this.F.z, r, y0: COURT, y1: COURT + K.H, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town-keeper' });
    this.shapes = [cyl(0.36), cyl(0.36), cyl(0.27), cyl(0.27), cyl(0.27)]; this._pose(0);
  }
  register(I, game) {
    this.stop = I.add({ id: 'low-town-stop', position: this.stopAt, radius: 1.9, prompt: 'Knock out the stop', enabled: false, onInteract: () => game.controller.startInteract(this.stopAt, 0.5, () => this.release(true)) });
  }

  // ------------------------------------------------------------------ what the game asks of it
  get alive() { return !this.settled && this.state !== 'settle' && this.site.lake.state === 'low'; }
  get open() { return this.state === 'stuck' ? K.drop.open : this.state === 'reel' ? K.swing.open : this.state === 'dragged' ? K.flood.open : 1; }
  get cx() { return this.F.x; } get cz() { return this.F.z; } get y0() { return COURT; } get top() { return COURT + 2.5; }
  get worn() { return this.hp < K.hp * K.low; }
  get threat() { return this.told; }
  struck(p, dx, dz, power, ray = false) {
    if (!this.alive) return false;
    const rx = p.x - this.F.x, rz = p.z - this.F.z, c = Math.cos(this.yaw), s = Math.sin(this.yaw), lx = rx * c - rz * s, lz = rx * s + rz * c;
    if (!ray) { if (p.y < COURT - 0.3 || p.y > COURT + K.H + 0.4) return false; if (Math.abs(lx) > K.W + 0.55 || lz > 0.62 || lz < -1.05) return false; }
    const P = this.link.controller ? this.link.controller.pos : p, hx = P.x - this.F.x, hz = P.z - this.F.z, from = angleDiff(this.yaw, Math.atan2(hx, hz)), back = Math.abs(from) > 1.75, front = Math.abs(from) < 1.05;
    let k = this.open > 1 ? this.open * (back ? 1.15 : 1) : back ? K.backK : front ? K.frontK : 1; const ct = this.link.controller; if (this.open > 1 && ct && ct.state === 'attack' && ct.attackIndex === PLUNGE) k *= 1.2;
    this.hp -= (ray ? 1.6 * power / 2.2 : power) * k; this.flash = 1; this.jolt = Math.min(1, this.jolt + 0.25 * power); this.stats.hits++; this._rock(lx, back, power); S.knock(this._snd(), p, back ? 1.25 : front ? 0.85 : 1); this._cracks();
    if (!this.awake) this.wake();
    if (this.hp <= 0.05) { this.hp = 0; this.link.felled(); this._beaten(); return true; }
    // the post met as it is about to come round
    if (!ray && this.state === 'swing' && !this.sw.hit && this.link.blowFresh && this.link.blowAt >= this.toldAt - 0.05) { this._turned(); return true; }
    return true;
  }
  /** Struck (drawn only): rocked away from it on to its far foot, the near one lifting and coming down, the slab rattling up in its grooves. */
  _rock(lx, back, power) {
    const q = Math.min(2, 0.55 + 0.45 * power), sd = Math.abs(lx) > 0.2 ? Math.sign(lx) : (this.stats.hits & 1) ? 1 : -1, k = this.stepS || this.sw ? 0.45 : 1, J = this.rk; J.v += sd * 0.95 * q * k; J.s = sd; J.up = 1; J.sv += 0.85 * q; this.pitchV += (back ? 0.75 : -0.75) * q * k; }
  _cracks() { const f = this.hp / K.hp, n = f < 0.22 ? 3 : f < 0.5 ? 2 : f < 0.76 ? 1 : 0; this.cracks.visible = n > 0; this.cracks.geometry.setDrawRange(0, this.crackN[n]); }
  _snd() { return this.link.game && this.link.game.sound; }
  _splash(x, z, k = 1) { const G = this.link.game, w = this.site.lake; if (G && G.rings) G.rings.spawn(this._q.set(x, Math.max(COURT + 0.03, w.level + 0.02), z), UP, 0.9 * k); this._foeW.x = x; this._foeW.z = z; this._foeW.k = Math.min(1, this._foeW.k + 0.8 * k); }

  wake() {
    if (this.awake || !this.alive) return; this.awake = true; this.cd = 0.5; this.surgeCd = 1.5; this.enter('notice'); S.grind(this._snd(), this.F); if (!this.woke) { this.woke = true; if (this.onToast) this.onToast('wake'); }
  }
  enter(s) { this.state = s; this.t = 0; this.told = false; this.stepS = null; }
  /** The tower's bell: it lifts its slab and sets it down again. */
  answer() { if (this.alive && !this.awake && this.state === 'idle') { this.enter('answer'); } }
  reset() {
    if (this.settled) return; if (this.state === 'settle') { this._finish(); return; }
    this.hp = K.hp; this.awake = false; this.sw = null; this._endWave(); this.F.set(HOME.x, COURT, HOME.z); this.yaw = HOME.yaw; this.lift = 0.12; this.pitch = this.pitchV = this.pitchTo = this.roll = this.rollTo = 0; this.gate.state = 'open'; this.gate.k = 0; this.gate.cd = 0; this.site.works.shut = 0; this.site.lake.flood = 0; if (this.stop) this.stop.enabled = false; this._cracks(); this.enter('idle'); this._pose(0);
  }

  // ------------------------------------------------------------------ per frame
  update(dt, ctx) {
    const P = ctx.pos, c = ctx.c, L = this.site.lake; this.ctx = ctx; this.flash = Math.max(0, this.flash - dt * 4); this.jolt = Math.max(0, this.jolt - dt * 2.2); this._foeW.k *= Math.exp(-dt * 1.6);
    if (this.settled) { if (this.flash > 0) this._pose(dt); return; }
    if (L.state !== 'low') { this.lift = 0.12; return; }
    const pr = polar(P.x, P.z).r, inCourt = pr < COURT_R - 0.6 && P.y < COURT + 1.9; this.k = this.worn ? K.fast : 1; this.t += dt; this.cd -= dt; this.surgeCd -= dt;
    this._water(dt, c, inCourt); this._waveGo(dt, P, c);
    if (this.state === 'settle') { this._settle(dt); this._pose(dt); return; }
    if (!this.awake && inCourt && L.after > 1 && (!c || c.state !== 'air')) this.wake();
    if (this.awake) { this.away = pr > K.leave || P.y > COURT + 3.2 ? this.away + dt : 0; if (this.away > 1.2 && this.state !== 'dragged') { this.awake = false; this.sw = null; this.enter('home'); if (this.gate.state !== 'open') this.release(false); } }
    if (!this.awake && this.hp < K.hp && !inCourt) { this.hp = Math.min(K.hp, this.hp + dt * K.mendPerS); this._cracks(); }
    switch (this.state) {
      case 'idle': this._idle(dt); break;
      case 'answer': this._answer(dt); break;
      case 'home': if (this._walk(dt, HOME.x, HOME.z, 0.9, 0.75) || this.t > 30) this.enter('idle'); this._slab(0.12, dt, 1.5); break;
      case 'notice': this._slab(0.5, dt, 2); if (this._turn(dt, P, 1.8) < 0.2 && this.t > 0.7) this.enter('hunt'); if (this.t > 2) this.enter('hunt'); break;
      case 'hunt': this._hunt(dt, P); break;
      case 'dropWind': this._dropWind(dt, P); break;
      case 'drop': this._drop(dt, P); break;
      case 'stuck': this._stuck(dt); break;
      case 'swingWind': this._swingWind(dt); break;
      case 'swing': this._swing(dt, P); break;
      case 'reel': this.pitchTo = -0.2 * (1 - this.t / K.swing.reel) + 0.02 * Math.sin(this.t * 9); this._teeter(dt); this._slab(0.12, dt, 3); if (this.t > K.swing.reel) this._next(0.2); break;
      case 'surgeWind': this._surgeWind(dt, P); break;
      case 'gateGo': this._slab(0.7, dt, 1); if (this._walk(dt, GATE_AT.x, GATE_AT.z, 0.8, 1.15) || this.t > 9) this.enter('gateShut'); break;
      case 'gateShut': this._gateShut(dt); break;
      case 'dragged': this._dragged(dt); break;
      case 'recover': this.pitchTo = 0.05 * Math.exp(-this.t * 4) * Math.sin(this.t * 13); this.rollTo = 0; this._slab(0.12, dt, 1.6); if (this.t > this.rec) this._next(K.pause * this.k); break;
    }
    this._pose(dt);
  }
  _next(cd) { this.pitchTo = 0; this.rollTo = 0; this.enter(this.awake ? 'hunt' : 'home'); this.cd = cd; }

  // ---- moving
  /** Walks a foot at a time toward (x, z); true when within `stop`. */
  _walk(dt, x, z, stop, speed = 1) {
    const F = this.F, Q = this.stepS;
    if (!Q) {
      const dx = x - F.x, dz = z - F.z, d = Math.hypot(dx, dz); if (d < stop) return true;
      const H = Math.atan2(dx, dz), e = angleDiff(this.yaw, H), s = e >= 0 ? 1 : -1, turn = K.step.turn * clamp(d / 1.2, 0.35, 1), to = clamp(e + s * turn, -K.step.most, K.step.most);
      this.stepS = { s, a0: this.yaw, da: to, t: -K.step.rest, T: K.step.t * (0.7 + 0.3 * Math.abs(to) / 0.8) / speed * (this.awake ? this.k : 1.35), px: F.x + s * K.W * Math.cos(this.yaw), pz: F.z - s * K.W * Math.sin(this.yaw) }; return false;
    }
    Q.t += dt; if (Q.t < 0) return false; const u = clamp01(Q.t / Q.T), e = u * u * (3 - 2 * u); this.yaw = Q.a0 + Q.da * e; F.x = Q.px - Q.s * K.W * Math.cos(this.yaw); F.z = Q.pz + Q.s * K.W * Math.sin(this.yaw); this._keep();
    this.rollTo = -Q.s * 0.085 * Math.sin(Math.PI * u); this.pitchTo = 0.05 * Math.sin(Math.PI * u);
    if (u >= 1) { this.stepS = null; const fx = F.x - Q.s * K.W * Math.cos(this.yaw), fz = F.z + Q.s * K.W * Math.sin(this.yaw); S.foot(this._snd(), this._p.set(fx, COURT, fz)); this._splash(fx, fz, 0.8); this.rollTo = Q.s * 0.022; this.pitchV += 0.45; const G = this.link.game, P = this.ctx.pos; if (G && G.cam && Math.hypot(P.x - F.x, P.z - F.z) < 7) G.cam.shake = Math.max(G.cam.shake, 0.012); }
    return false;
  }
  _keep() {
    const F = this.F, dx = F.x - C.x, dz = F.z - C.z, r = Math.hypot(dx, dz), m = ARENA_R - 1.5; if (r > m) { F.x = C.x + dx / r * m; F.z = C.z + dz / r * m; }
    for (const b of BLOCKS) { const ex = F.x - b.x, ez = F.z - b.z, d = Math.hypot(ex, ez) || 1; if (d < 1.75) { F.x = b.x + ex / d * 1.75; F.z = b.z + ez / d * 1.75; } }
  }
  _turn(dt, P, rate) { const a = Math.atan2(P.x - this.F.x, P.z - this.F.z), e = angleDiff(this.yaw, a); this.yaw += clamp(e, -rate * dt, rate * dt); return Math.abs(e); }
  _slab(to, dt, v) { this.lift += clamp(to - this.lift, -v * dt * 2, v * dt); }

  // ---- its work, before he comes
  _idle(dt) {
    this.pitchTo = this.rollTo = 0; this.idleT -= dt; if (this.idleT <= 0) { this.idleT = 9 + this.rng() * 7; this.enter('answer'); } void dt;
  }
  _answer(dt) {
    const u = this.t; if (u < 1.6) { this.lift = 0.12 + 0.75 * clamp01(u / 1.4); this._ticks(); } else if (this.lift > 0.13) { this.lift = Math.max(0.12, this.lift - dt * 7); if (this.lift <= 0.13) { S.slam(this._snd(), this.F, 0.6); this._splash(this.F.x, this.F.z, 1); this.pitchV += 0.5; } } else if (u > 2.6) this.enter('idle');
  }
  _ticks() { const q = Math.floor(this.lift / 0.24); if (q > this.tooth) S.click(this._snd(), this.F, clamp01(this.lift / 2)); this.tooth = q; }

  // ---- what to do next
  _hunt(dt, P) {
    const F = this.F, dx = P.x - F.x, dz = P.z - F.z, d = Math.hypot(dx, dz), off = angleDiff(this.yaw, Math.atan2(dx, dz)), G = this.gate; this._slab(0.3, dt, 1);
    if (!this.stepS && this.cd <= 0) {
      const f = this.force; this.force = null; if (f) { this._start(f, P); return; }
      if (this.worn && G.state === 'open' && G.cd <= 0) { this.enter('gateGo'); return; }
      if (Math.abs(off) > 1.25 && d < K.swing.near) { this._start('swing', P); return; }
      if (Math.abs(off) < 0.6 && d < K.drop.near) { this._start(this.last === 'drop' && this.rng() < 0.55 ? 'swing' : 'drop', P); return; }
      if (d > K.surge.far && this.surgeCd <= 0) { this._start('surge', P); return; }
      if (d < K.swing.near && this.t > 1.6) { this._start('swing', P); return; }
    }
    if (d > 2.1 || Math.abs(off) > 0.7 || this.stepS) this._walk(dt, P.x, P.z, 1.7, 1); else this._turn(dt, P, 0.8);
  }
  _start(kind, P) {
    this.last = kind; this.tooth = 0; if (kind === 'drop') { this.stats.drops++; this.enter('dropWind'); }
    else if (kind === 'surge') { this.stats.surges++; this.surgeCd = K.surge.every * (0.8 + this.rng() * 0.5); this.enter('surgeWind'); S.grind(this._snd(), this.F); }
    else { // on the foot nearer to him, so that the far one has the longest way round to come
      this.stats.swings++; const c = Math.cos(this.yaw), s = Math.sin(this.yaw), lx = (P.x - this.F.x) * c - (P.z - this.F.z) * s, foot = lx > 0 ? -1 : 1, lz = (P.x - this.F.x) * s + (P.z - this.F.z) * c;
      this.enter('swingWind'); this.sw = { s: foot, dir: lz > 0 ? foot : -foot, a0: this.yaw, px: this.F.x + foot * K.W * c, pz: this.F.z - foot * K.W * s, hit: false }; S.grind(this._snd(), this.F); }
  }

  // ---- the drop
  _dropWind(dt, P) {
    const W = K.drop.wind * this.k, D = K.drop; { const u = clamp01(this.t / (W - D.tell)); this.pitchTo = this.told ? -0.19 : -0.13 * u * u; }
    if (this.t < W - D.tell) { this._turn(dt, P, 1.5); this.lift = Math.max(this.lift, lerp(0.3, 1.98, Math.ceil(this.t / (W - D.tell) * 7) / 7)); this._ticks(); }
    else if (!this.told) { this.told = true; this.toldAt = this.link.clock; this.lift = 1.98; this.flash = 0.7; S.letgo(this._snd(), this.F); }
    if (this.t >= W) { const o = this.toldAt; this.enter('drop'); this.told = true; this.toldAt = o; this.hitD = false; this.x0 = this.F.x; this.z0 = this.F.z; }
  }
  _drop(dt, P) {
    const D = K.drop, u = clamp01(this.t / D.fall), fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); this.lift = 1.98 * (1 - u * u); this.pitchTo = 0.34; this.pitch = Math.max(this.pitch, 0.34 * u); this.F.x = this.x0 + fx * D.lunge * u; this.F.z = this.z0 + fz * D.lunge * u; this._keep();
    if (u < 1) return;
    this.lift = 0; const rx = P.x - this.x0, rz = P.z - this.z0, lz = rx * fx + rz * fz, lx = rx * fz - rz * fx, up = P.y - COURT;
    if (lz > 0.25 && lz < D.reach + 0.3 && Math.abs(lx) < D.half + 0.2 && up < 2.2) { const r = this.link.hurt(this._p.set(this.F.x, COURT + 1, this.F.z), D.dmg, D.push, null); if (r === 'hit') { this.stats.dropHits++; } }
    const ix = this.x0 + fx * 1.5, iz = this.z0 + fz * 1.5, jam = BLOCKS.some((b) => Math.hypot(b.x - ix, b.z - iz) < 1.5); S.slam(this._snd(), this._p.set(ix, COURT, iz)); this._splash(ix, iz, 1.8); const G = this.link.game; if (G && G.cam && Math.hypot(P.x - ix, P.z - iz) < 12) G.cam.shake = Math.max(G.cam.shake, 0.09); if (G && G.input) G.input.rumble(0.5, 0.3, 140);
    this.pitchV -= 3.4; this.jolt = 1; this.bounce = 1; this._splash(ix + fz * 0.9, iz - fx * 0.9, 1.1); this._splash(ix - fz * 0.9, iz + fx * 0.9, 1.1); this.stuckFor = jam ? D.jam : D.stuck * this.k; this.enter('stuck'); if (jam && this.onToast) this.onToast('jam');
  }
  /** Turned, it goes from foot to foot, a little less each time, until it stands. */
  _teeter() {
    const R = K.swing.reel, u = this.t / R, w = 4.9, g = 0.12 * (1 - 0.55 * u) * Math.min(1, this.t * 3) * clamp01((R - this.t) / 0.25), n = Math.floor(this.t * w / Math.PI); this.rollTo = g * Math.sin(this.t * w);
    if (n !== this.teeterN) { this.teeterN = n; if (n > 0 && u < 0.95) { const q = (n & 1) ? 1 : -1; this._p.set(this.F.x + q * K.W * Math.cos(this.yaw), COURT, this.F.z - q * K.W * Math.sin(this.yaw)); S.foot(this._snd(), this._p, 0.7); this._splash(this._p.x, this._p.z, 0.7); } }
  }
  _stuck(dt) {
    // the slab is down in the floor: it leans on it, then heaves back at it, three times, and at the last it comes
    const T = this.stuckFor, u = this.t / T, hv = u > 0.24 && u < 0.72 ? Math.max(0, Math.sin((u - 0.24) / 0.48 * Math.PI * 6 - 0.6)) : 0; this.pitchTo = u < 0.72 ? 0.3 - 0.2 * hv : 0; this.heave = hv; this.rollTo = hv * 0.055 * (Math.floor((u - 0.24) / 0.16) & 1 ? 1 : -1); if (u > 0.72) this._slab(0.12, dt, 1.2);
    if (this.t > T) { if (this.worn && this.rng() < 0.45) { this.enter('hunt'); this._start('swing', this.ctx.pos); } else this._next(K.pause * this.k); }
  }

  // ---- the swing
  _swingWind(dt) {
    const Q = this.sw, W = K.swing.wind * this.k; this._slab(0.12, dt, 2); this.rollTo = -Q.s * (this.told ? 0.38 : 0.3 * clamp01(this.t / (W * 0.6)) ** 2);
    // (it draws back a little the other way before it goes)
    this.yaw = Q.a0 - Q.dir * 0.28 * smoothstep(0, W * 0.8, this.t); this._pivot(Q);
    if (!this.told && this.t > W - K.swing.tell) { this.told = true; this.toldAt = this.link.clock; this.flash = 0.6; S.letgo(this._snd(), this.F, 0.6); }
    if (this.t >= W) { const o = this.toldAt; this.enter('swing'); this.told = true; this.toldAt = o; Q.a1 = this.yaw; S.surge(this._snd(), this.F, 0.45); }
  }
  _pivot(Q) { this.F.x = Q.px - Q.s * K.W * Math.cos(this.yaw); this.F.z = Q.pz + Q.s * K.W * Math.sin(this.yaw); }
  _swing(dt, P) {
    const Q = this.sw, N = K.swing, u0 = clamp01((this.t - dt) / (N.go * this.k)), u = clamp01(this.t / (N.go * this.k)), E = (v) => v * v * (3 - 2 * v), was = this.yaw; this.yaw = Q.a1 + Q.dir * N.arc * E(u); this._pivot(Q); this.rollTo = -Q.s * 0.36 * (u < 0.85 ? 1 : (1 - u) / 0.15); void u0;
    // the far post, sweeping: does it pass him?
    if (!Q.hit) {
      const hx = P.x - Q.px, hz = P.z - Q.pz, d = Math.hypot(hx, hz), way = (y) => Math.atan2(-Q.s * Math.cos(y), Q.s * Math.sin(y)), b = Math.atan2(hx, hz), e0 = angleDiff(way(was), b) * Q.dir, e1 = angleDiff(way(this.yaw), b) * Q.dir;
      if (e0 > -0.16 && e1 < 0.2 && e0 < 1.2 && d > N.r0 && d < N.r1 && P.y - COURT < N.h) {
        Q.hit = true; const at = this._p.set(P.x - Math.cos(b) * Q.dir * 0.9, COURT + 1, P.z + Math.sin(b) * Q.dir * 0.9), r = this.link.hurt(at, N.dmg, N.push, at.clone(), this.toldAt); if (r === 'hit') this.stats.swingHits++; else if (r === 'parried') { this._turned(); return; }
      }
    }
    if (u >= 1) { this.F.y = COURT; const fx = Q.px - 2 * Q.s * K.W * Math.cos(this.yaw), fz = Q.pz + 2 * Q.s * K.W * Math.sin(this.yaw); S.foot(this._snd(), this._p.set(fx, COURT, fz), 1.4); this._splash(fx, fz, 1.4); this.roll = -Q.s * 0.05; this.pitchV += 1.1; this.jolt = 0.7; this.sw = null; this._keep(); this.rec = N.rec * this.k; this.enter('recover'); }
  }
  _turned() { this.stats.turned++; this.link.parryFeel(this._p.set(this.F.x, COURT + 1.2, this.F.z)); if (this.stats.turned === 1 && this.onToast) this.onToast('turned'); this.sw = null; this._keep(); this.enter('reel'); this.pitchV -= 2.2; this.jolt = 1; }

  // ---- the surge
  _surgeWind(dt, P) {
    const N = K.surge, W = N.wind * this.k; this._slab(0, dt, 2.5);
    if (this.t < W - N.tell) { this._turn(dt, P, 1.4); this.pitchTo = -0.2 * clamp01(this.t / (W - N.tell)); } else if (!this.told) { this.told = true; this.toldAt = this.link.clock; this.flash = 0.6; S.letgo(this._snd(), this.F, 0.7); }
    if (this.t >= W) { const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); this.pitchTo = 0.3; this.pitchV += 3; this.wave = { x: this.F.x + fx * 0.6, z: this.F.z + fz * 0.6, fx, fz, s: 0, hit: false, stop: this._cover(this.F.x + fx * 0.6, this.F.z + fz * 0.6, fx, fz) }; S.surge(this._snd(), this.F); this._splash(this.F.x + fx, this.F.z + fz, 1.6); this.rec = N.rec * this.k; this.enter('recover'); }
  }
  /** How the blocks shadow a surge: for each, how far along it and how far to its side. */
  _cover(x, z, fx, fz) { return BLOCKS.map((b) => ({ al: (b.x - x) * fx + (b.z - z) * fz, ac: (b.x - x) * fz - (b.z - z) * fx })).filter((q) => q.al > 0.5); }
  _waveGo(dt, P, c) {
    const Q = this.wave; if (!Q) return; const N = K.surge, L = this.site.lake, was = Q.s; Q.s += N.speed * dt; const u = Q.s / N.reach, k = smoothstep(0, 0.08, u) * (1 - smoothstep(0.8, 1, u)), x = Q.x + Q.fx * Q.s, z = Q.z + Q.fz * Q.s;
    const m = this.waveMesh; m.visible = true; m.position.set(x, L.level - 0.03, z); m.rotation.y = Math.atan2(Q.fx, Q.fz); m.scale.set(1, Math.max(0.02, k * (1 + 0.06 * Math.sin(Q.s * 6))), 1); L.surge(Q.x, Q.z, Q.fx, Q.fz, Q.s, N.half, k * 0.8);
    const rx = P.x - Q.x, rz = P.z - Q.z, al = rx * Q.fx + rz * Q.fz, ac = rx * Q.fz - rz * Q.fx;
    if (!Q.hit && k > 0.3 && al > was - 0.3 && al < Q.s + 0.35 && Math.abs(ac) < N.half * 0.92) {
      Q.hit = true; const covered = Q.stop.some((q) => q.al < al && al - q.al < 4 && Math.abs(q.ac - ac) < 1.15), clear = P.y > L.level + 0.1 || (c && AIR[c.state] && P.y > L.level - 0.05);
      if (!covered && !clear) { const r = this.link.hurt(this._p.set(x, COURT + 0.5, z), N.dmg, N.push, null); if (r === 'hit') this.stats.surgeHits++; }
    }
    if (u >= 1 || Math.hypot(x - C.x, z - C.z) > COURT_R - 0.9) { if (Math.hypot(x - C.x, z - C.z) > COURT_R - 1.4) { this._splash(x, z, 1.5); S.pour(this._snd(), this._p.set(x, COURT, z)); } this._endWave(); }
  }
  _endWave() { this.wave = null; if (this.waveMesh) this.waveMesh.visible = false; this.site.lake.surge(0, 0, 0, 1, 0, 1, 0); }

  // ---- the gate
  _gateShut(dt) {
    const a = Math.atan2(WORKS.x - this.F.x, WORKS.z - this.F.z); this.yaw += clamp(angleDiff(this.yaw, a), -2.6 * dt, 2.6 * dt);
    if (this.t < 0.95) { this.lift = Math.max(this.lift, 0.3 + 1.6 * clamp01(this.t / 0.9)); this._ticks(); this.pitchTo = -0.12; }
    else if (this.gate.state === 'open') { this.lift = 0; this.pitchTo = 0.34; this.pitchV += 2.5; this.gate.state = 'shut'; this.gate.t = 0; this.stats.floods++; S.slam(this._snd(), this.F); S.gate(this._snd(), this.F, 0.7); this._splash(this.F.x, this.F.z, 1.8); const G = this.link.game; if (G && G.cam) G.cam.shake = Math.max(G.cam.shake, 0.09); if (this.stop) this.stop.enabled = true; if (this.onToast) this.onToast('flood'); }
    if (this.t > 1.9) this._next(0.5);
  }
  /** The stop is out: by his hand (the keeper goes with the water) or by itself. */
  release(his) {
    const G = this.gate; if (G.state === 'open' || G.state === 'draining') return; G.state = 'draining'; G.t = 0; if (this.stop) this.stop.enabled = false; S.peg(this._snd(), this.stopAt); S.gate(this._snd(), this.stopAt, 0.8); const g = this.link.game; if (g && g.cam) g.cam.shake = Math.max(g.cam.shake, 0.06);
    if (his && this.awake && this.state !== 'settle') { this.stats.drags++; this.sw = null; this._endWave(); this.enter('dragged'); this.jolt = 1; S.grind(this._snd(), this.F); if (this.stats.drags === 1 && this.onToast) this.onToast('dragged'); }
  }
  _dragged(dt) {
    const u = this.t / K.flood.drag, dx = GATE_AT.x - this.F.x, dz = GATE_AT.z - this.F.z, d = Math.hypot(dx, dz), v = Math.min(d / Math.max(dt, 1e-3), 6.5 * Math.exp(-this.t * 0.9) * smoothstep(0, 0.4, this.t)); if (d > 0.6) { this.F.x += dx / d * v * dt; this.F.z += dz / d * v * dt; this._keep(); this.yaw += dt * 1.1 * Math.exp(-this.t * 1.6) * 2; if (((this.t * 7) | 0) !== this._dr) { this._dr = (this.t * 7) | 0; this._splash(this.F.x, this.F.z, 1.2); } }
    this.lift = Math.max(0, this.lift - dt * 3); this.pitchTo = 0.22 + 0.03 * Math.sin(this.t * 8); this.rollTo = 0.13 * Math.sin(this.t * 2.3) * (1 - u); if (u >= 1) this._next(0.3);
  }
  /** The water in the court, by the gate. */
  _water(dt, c, inCourt) {
    const G = this.gate, L = this.site.lake, N = K.flood; G.t += dt; if (G.state === 'open') G.cd -= dt;
    if (G.state === 'shut') { G.k = Math.min(1, G.k + dt / N.rise); this.site.works.shut = Math.min(1, this.site.works.shut + dt * 5); if (G.t > N.hold) this.release(false); }
    else if (G.state === 'draining') { G.k = Math.max(0, G.k - dt / N.fall); this.site.works.shut = Math.max(0, this.site.works.shut - dt * 3); L.U.uPull.value.z = Math.max(L.U.uPull.value.z, smoothstep(0, 0.4, G.t) * G.k * 1.4); if (c && inCourt && c.state === 'ground' && G.k > 0.1) { const dx = GATE_AT.x - c.pos.x, dz = GATE_AT.z - c.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 1.5) { this._q.set(c.pos.x + dx / d * 1.3 * dt, c.pos.y, c.pos.z + dz / d * 1.3 * dt); this.site.world.collision.resolve(this._q, 0.33, 1.72, 0.2); c.pos.x = this._q.x; c.pos.z = this._q.z; } } if (G.k <= 0) { G.state = 'open'; G.cd = N.every; } }
    L.flood = G.k * (2 - G.k); const on = G.state === 'shut'; this.wedge.position.y += ((on ? 0.98 : 1.24) - this.wedge.position.y) * Math.min(1, dt * 14); this.wedge.rotation.z += ((on ? 0 : 0.22) - this.wedge.rotation.z) * Math.min(1, dt * 10); this.stopMat.emissiveIntensity = on ? 0.35 + 0.3 * Math.sin(G.t * 4) : 0;
  }

  // ---- beaten
  _beaten() { this.awake = false; this.sw = null; this._endWave(); this.release(false); this.enter('settle'); this.ph = 0; this.pitchTo = 0.2; }
  _settle(dt) {
    if (this.ph === 0) { this.rollTo = 0; this.pitchTo = 0.16 * (1 - clamp01(this.t / 1.6)); this._slab(0.12, dt, 0.8); if (this.t > 2) { this.ph = 1; this.t = 0; this.stepS = null; } }
    else if (this.ph === 1) { if (this._walk(dt, MOUTH.x, MOUTH.z, 0.7, 0.8) || this.t > 26) { this.ph = 2; this.t = 0; this.stepS = null; this.x0 = this.F.x; this.z0 = this.F.z; this.a0 = this.yaw; } }
    else if (this.ph === 2) { const u = clamp01(this.t / 1.6), e = u * u * (3 - 2 * u); this.F.x = lerp(this.x0, MOUTH.x, e); this.F.z = lerp(this.z0, MOUTH.z, e); this.yaw = this.a0 + angleDiff(this.a0, MOUTH.yaw) * e; this.rollTo = 0.08 * Math.sin(u * TAU); if (u >= 1) { this.ph = 3; this.t = 0; this.tooth = 0; S.foot(this._snd(), this.F, 1.4); this._splash(this.F.x, this.F.z, 1.6); } }
    else if (this.ph === 3) { this.rollTo = 0; const q = Math.min(1.98, 0.12 + Math.floor(this.t / 0.34) * 0.24); this.lift += (q - this.lift) * Math.min(1, dt * 16); this._ticks(); if (this.t > 3.6) { S.rest(this._snd(), this.F); this._finish(); } }
  }
  _finish() { this.place(); this.gate.state = 'open'; this.gate.k = 0; this.site.lake.flood = 0; this.site.works.shut = 0; if (this.onWon) this.onWon(); }
  /** Where it stands for good. */
  place() { this.settled = true; this.state = 'settled'; this.awake = false; this.hp = 0; this.F.set(MOUTH.x, COURT + 0.03, MOUTH.z); this.yaw = MOUTH.yaw; this.lift = 1.98; this.pitch = this.pitchV = this.pitchTo = this.roll = this.rollTo = this.flash = this.jolt = 0; this._cracks(); this.wedge.position.y = 1.24; this.stopMat.emissiveIntensity = 0; this._pose(0); }

  // ------------------------------------------------------------------ pose
  _pose(dt) {
    // (its lean is a weight on a spring: it goes past, and comes back)
    if (dt > 0) { this.pitchV += ((this.pitchTo - this.pitch) * 130 - this.pitchV * 13) * dt; this.pitch += this.pitchV * dt; this.roll += (this.rollTo - this.roll) * Math.min(1, dt * 11); }
    // what hangs on it comes after: the beam's own movement, felt late
    { const V = this.hv || (this.hv = { x: 0, z: 0, vx: 0, vz: 0, px: null, pz: 0, bx: 0, bz: 0 }), c = Math.cos(this.yaw), s = Math.sin(this.yaw), bx = this.F.x + s * Math.sin(this.pitch) * 3.3 - c * Math.sin(this.roll) * 3.3 - c * this.rk.p * 3.3, bz = this.F.z + c * Math.sin(this.pitch) * 3.3 + s * Math.sin(this.roll) * 3.3 + s * this.rk.p * 3.3;
      if (dt > 0) { if (V.px === null) { V.px = bx; V.pz = bz; } const mx = clamp((bx - V.px) / dt, -9, 9), mz = clamp((bz - V.pz) / dt, -9, 9); V.px = bx; V.pz = bz; V.vx += (-mx * 0.16 - V.x) * 60 * dt - V.vx * 3.2 * dt; V.vz += (-mz * 0.16 - V.z) * 60 * dt - V.vz * 3.2 * dt; V.x = clamp(V.x + V.vx * dt, -0.9, 0.9); V.z = clamp(V.z + V.vz * dt, -0.9, 0.9); }
      const lx = V.x * c - V.z * s, lz = V.x * s + V.z * c; if (this.hang) this.hang.value.set(lx - Math.sin(this.roll) * -0.9, 0.35 * Math.hypot(lx, lz), lz - Math.sin(this.pitch) * 0.9); }
    this._marks();
    const RK = this.rk; if (dt > 0) { const h = Math.min(dt, 1 / 30); RK.v += (-RK.p * 90 - RK.v * 4.6) * h; RK.p = clamp(RK.p + RK.v * h, -0.2, 0.2); RK.sv += (-RK.q * 260 - RK.sv * 9) * h; RK.q += RK.sv * h; if (RK.up && RK.p * RK.s <= 0 && RK.v * RK.s < 0) { RK.up = 0; const w = -RK.s * K.W; this._splash(this.F.x - w * Math.cos(this.yaw), this.F.z + w * Math.sin(this.yaw), 0.4); } }
    const roll = this.roll + RK.p, F = this.F, j = this.jolt * 0.03 * Math.sin((this.ctx ? this.ctx.time || 0 : 0) * 61), W = K.W, b = this.body, r = this.root; r.position.set(F.x, COURT, F.z); r.rotation.y = this.yaw;
    // leaning, it turns on the foot (or the toes) it leans over
    const zp = this.pitch > 0 ? 0.55 : -0.55, xp = roll > 0 ? -W - 0.3 : W + 0.3, sr = Math.sin(roll), cr = Math.cos(roll), sp = Math.sin(this.pitch), cp = Math.cos(this.pitch); b.rotation.set(this.pitch, 0, roll + j, 'XYZ'); b.position.set(xp - xp * cr, -xp * sr + zp * sp, zp - zp * cp);
    if (dt > 0) this.bounce = (this.bounce || 0) * Math.exp(-dt * 7);
    this.slab.position.y = this.lift + (this.state === 'stuck' ? -0.05 + 0.13 * this.bounce * Math.abs(Math.sin(this.t * 21)) : (this.state === 'dropWind' && this.told ? 0.05 * Math.sin(this.t * 55) * clamp01((W0(this) - this.t) * 6) : 0)); this.slab.position.y += Math.abs(RK.q) + (this.state === 'stuck' ? 0.05 * (this.heave || 0) : 0); this.wheel.rotation.x = -this.lift * 3.6 - RK.q * 5 - (this.state === 'stuck' ? 0.3 * (this.heave || 0) : 0); this.mat.emissiveIntensity = this.flash * 0.22 + 0.05 * (this.ctx ? this.ctx.night || 0 : 0);
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), X = this.shapes, put = (q, lx, lz, y0) => { const x = F.x + lx * c + lz * s, z = F.z - lx * s + lz * c; if (q.x !== x) q.x = x; if (q.z !== z) q.z = z; q.y0 = y0; };
    put(X[0], -W, 0, COURT); put(X[1], W, 0, COURT); const y = COURT + (this.lift > 1.7 ? 2.4 : this.lift); put(X[2], -0.55, 0.1, y); put(X[3], 0, 0.1, y); put(X[4], 0.55, 0.1, y);
  }
  /** Where the stroke it is winding up will land, shown in the water on the floor (lake.js mark). */
  _marks() {
    const L = this.site.lake; if (!L.U) return; const s = this.state, go = this.told ? 1 + clamp01((this.link.clock - this.toldAt) * 5) : 0; let k = 0;
    if (s === 'dropWind' || s === 'drop') { const D = K.drop; k = this.told ? go : clamp01(this.t / (D.wind * this.k - D.tell)) * 0.85; const x = s === 'drop' ? this.x0 : this.F.x, z = s === 'drop' ? this.z0 : this.F.z; L.mark(x, z, this.yaw, k, 0, D.half + 0.2, 0.55, D.reach + 0.3); }
    else if ((s === 'swingWind' || s === 'swing') && this.sw) { const Q = this.sw, N = K.swing, far = Math.atan2(-Q.s * Math.cos(this.yaw), Q.s * Math.sin(this.yaw)), left = s === 'swing' ? N.arc * (1 - smoothstep(0, 1, this.t / (N.go * this.k))) : N.arc; k = this.told ? go : clamp01(this.t / (N.wind * this.k - N.tell)) * 0.85; L.mark(Q.px, Q.pz, far, k, Q.dir, N.r0, N.r1, left); }
    else if (s === 'surgeWind') { const N = K.surge; k = this.told ? go : clamp01(this.t / (N.wind * this.k - N.tell)) * 0.7; L.mark(this.F.x, this.F.z, this.yaw, k, 0, N.half * 0.92, 0.8, Math.min(N.reach, 1.5 + 9 * clamp01(this.t / (N.wind * this.k)))); }
    else if (L.U.uMark.value.w > 0) L.U.uMark.value.w = 0;
  }
  /** For the lake: the rings round its feet. */
  get ripple() { return this._foeW; }
  probe() { return { state: this.state, hp: +this.hp.toFixed(2), awake: this.awake, settled: this.settled, told: this.told, x: this.F.x, z: this.F.z, yaw: this.yaw, lift: this.lift, gate: this.gate.state, k: this.gate.k, stats: { ...this.stats } }; }
}
/** How long it winds up a drop, now. */
const W0 = (q) => K.drop.wind * q.k;
