// hull.js (tull): what turns a hut into a boat you can recognise at 200 m. Drums are part of the foundations (pieces.js); here are the
// mast with its coloured lamp and number board, one odd thing on the roof per plot, fenders along the rail, and every line anybody has out.
// Everything aboard is drawn through the house's rocking matrix (sea.rock), nothing here is solid.
import * as THREE from 'three';
import { G, W, on, clamp } from './state.js';
import { Builder } from './models-rig.js';
import { define, has, Item } from './batch.js';
import * as atlas from './atlas.js';
import { rock, shove } from './sea.js';
import { waterAt } from './seashape.js';
import { addGlow, removeGlow } from './sky.js';
import * as fx from './fx.js';
import { rigOf } from './models.js';

export const PLOT = { 14: '#ffcf4a', 3: '#ff6a4a', 7: '#46d0b8', 9: '#ff9a3c', 11: '#a98bff', 16: '#6fb6ff', 21: '#ff5f94', 28: '#b8e05a' };
const DK = '#1d2326', ST = '#7a858a', PALE = '#d8d2c2', HZ = '#e8b21c', RUST = '#8a4b30', col = p => PLOT[p] || PALE;
const TOP = { // the thing on the roof. Origin = roof top centre
  14(B) { B.paint(HZ).xf(.5, .7, -.3).loft([[-.7, .6, .6], [.55, .6, .6], [.7, .5, .5]], 12); B.paint(DK).xf(.5, .75, -.3).loft([[-.1, .62, .62], [.1, .62, .62]], 12, { cap: 0 }); B.paint(ST).xf().strut([.5, 0, -.3], [-.9, .1, .6], .06, .06, 6); },                                   // a yellow water tank
  3(B) { B.paint(ST).xf().strut([0, 0, 0], [0, 1.6, 0], .09, .07, 6); B.paint(PALE).xf(0, 1.7, .1, 58).loft([[0, .15, .15], [.18, .8, .8], [.42, 1.25, 1.25]], 14, { cap: 1 }); B.paint(HZ).xf().strut([0, 1.7, .1], [0, 2.1, 1], .04, .03, 5); },                                         // a dish
  7(B) { B.paint('#c9563f'); for (let i = 0; i < 8; i++) { const a = i * 45; B.paint(i % 2 ? PALE : '#3f9aa3').xf(0, 1.9, 0, 0, a, 0).quad([0, .5, 0], [-.62, 0, 1.5], [.62, 0, 1.5], [0, .5, 0]); B.quad([0, .5, 0], [.62, 0, 1.5], [-.62, 0, 1.5], [0, .5, 0]); } B.paint(ST).xf().strut([0, 0, 0], [0, 2.4, 0], .05, .05, 6); }, // a parasol
  9(B) { for (let i = 0; i < 6; i++) { B.paint(i % 2 ? RUST : ST).xf(-1 + (i % 3) * .95, .35 + (i > 2 ? .68 : 0), (i % 2) * .3 - .2, 0, i * 13, 0).box(.86, .66, .9, 1, 1, .06); } B.paint(HZ).xf(0, .7, 0).box(.12, 1.42, 1.3, 1, 1, 0); },                                               // a hoard under straps
  11(B) { B.paint(RUST).xf(-.4, .9, .2).loft([[-.9, .3, .3], [.9, .26, .26], [1, .42, .42], [1.12, .42, .42]], 10); B.paint(DK).xf(.7, .45, -.3).loft([[-.45, .24, .24], [.5, .2, .2]], 9); B.paint('#ff7a2c', 1.4).xf(-.4, 2.03, .2).loft([[0, .22, .22], [.02, .2, .2]], 9); },                          // a stove pipe, burning
  16(B) { B.paint(ST); for (const s of [-1, 1]) for (const z of [-1, 1]) B.xf().strut([s * .7, 0, z * .7], [s * .35, 2.2, z * .35], .06, .05, 5); B.paint(PALE).xf(0, 2.3, 0).box(1.2, .14, 1.2, 1, 1, .1); B.paint('#eaf4ff', 2.4).xf(0, 2.55, .4, -14).box(.7, .34, .2, 1, 1, .2); },                    // a watchtower with a floodlight
  21(B) { B.paint(DK).xf(0, .5, 0, 0, 0, 90).loft([[-.9, .5, .5], [.9, .5, .5]], 12); B.paint(HZ).xf(0, .5, 0, 0, 0, 90).loft([[-.3, .52, .52], [.3, .52, .52]], 12, { cap: 0 }); B.paint(ST).xf().strut([0, .9, .2], [0, 1.5, 1.7], .1, .05, 6); B.paint('#c9d0d2').strut([0, 1.5, 1.7], [0, 1.62, 2.1], .03, .005, 5); }, // a harpoon winch
  28(B) { B.paint('#1c3350'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) B.xf(s * .85, .6 + i * .02, -.7 + i * 1.3, 0, 0, s * 24).box(1.5, .06, 1.15, 1, 1, .02); B.paint(PALE).xf(0, .45, 0).box(.5, .9, .5, 1, 1, .1); },                                                               // solar wings
};
function kinds() {
  if (has('hu_mast')) return; let B = new Builder();
  B.paint(ST).xf().strut([0, 0, 0], [0, 6.4, 0], .075, .05, 7); B.strut([-.75, 5.2, 0], [.75, 5.2, 0], .035, .035, 5); B.paint(DK).xf(0, 6.45, 0).loft([[-.1, .16, .16], [0, .2, .2]], 9); for (const y of [1.2, 2.6]) B.xf(0, y, 0).box(.2, .12, .2, 1, 1, .1); B.paint(PALE); for (const s of [-1, 1]) B.xf().strut([0, 5.9, 0], [s * 1.5, .1, .2], .012, .012, 3); define('hu_mast', B.geometry(false), null, { keep: true, range: 260, lod: 60 });
  B = new Builder(); B.paint('#ffffff', 2.6).xf(0, .16, 0).loft([[-.16, .13, .13], [0, .2, .2], [.18, .15, .15], [.24, .04, .04]], 10); define('hu_lamp', B.geometry(false), null, { keep: true, range: 420, lod: 80, shadow: false });
  B = new Builder(); B.paint('#ffffff'); for (let i = 0; i < 6; i++) { const y = -.32 + .02 * i, a = Math.sin(i * 1.1) * .1; for (const s of [0, 1]) { const q = [[i * .32, y + .5 - i * .035, a], [i * .32 + .33, y + .48 - i * .035, Math.sin((i + 1) * 1.1) * .1], [i * .32 + .33, y - .1 + i * .035, Math.sin((i + 1) * 1.1) * .1], [i * .32, y - .12 + i * .035, a]]; B.xf(.06, 4.7, 0).quad(...(s ? q : q.reverse())); } } define('hu_flag', B.geometry(false), null, { keep: true, range: 200, lod: 60 });
  B = new Builder(); B.paint(PALE).xf(0, -.05, 0).loft([[-.42, .06, .06], [-.34, .16, .16], [.3, .16, .16], [.4, .06, .06]], 9); B.paint('#d8542e').loft([[-.12, .168, .168], [.1, .168, .168]], 9, { cap: 0 }); B.paint(ST).xf().strut([0, .3, 0], [0, .72, 0], .018, .018, 4); define('hu_tyre', B.geometry(false), null, { keep: true, range: 70, lod: 30 });
  B = new Builder(); B.paint(ST).xf(0, 0, .16, 90).loft([[-.3, .05, .05], [.1, .075, .075]], 8); B.paint(HZ).xf(0, 0, -.1).box(.14, .14, .16, 1, 1, .2); B.paint('#c9d0d2').xf(); for (const s of [0, 120, 240]) { const c = Math.cos(s * .01745), q = Math.sin(s * .01745); B.strut([0, 0, .3], [c * .24, q * .24, .12], .035, .028, 5); B.strut([c * .24, q * .24, .12], [c * .3, q * .3, -.08], .028, .008, 5); } define('hu_hook', B.geometry(false), null, { keep: true, range: 160, lod: 40 });
  for (const p in TOP) { const q = new Builder(); q.jit = .06; TOP[p](q); define('hu_top' + p, q.geometry(false), null, { keep: true, range: 260, lod: 70 }); }
  for (const p of [...Object.keys(PLOT)]) { const q = new Builder(); q.paint('#2b3236').xf(0, 0, 0).box(1.02, 1.5, .08, 1, 1, .02); const from = q.p.length / 3; q.paint('#ffffff').xf(0, 0, .055).box(.9, 1.38, .02, 1, 1, 0); const g = q.geometry(false); if (atlas.has(p)) atlas.dress(g, { z: p }, { from, to: q.p.length / 3 }); define('hu_no' + p, g, null, { keep: true, range: 160, lod: 60 }); }
}
const crew = new Map(); let ropes = null, mat = null;
function rig(h) {
  const s = rock(h), b = h._b || { x0: -1.5, x1: 1.5, z0: -1.5, z1: 1.5 }, p = h.plot, L = [], put = (k, x, y, z, yaw = 0, tint = null, sc = 1) => { const it = new Item(k, h.x, h.y, h.z, yaw, sc); it.pre = s; it.lx = x; it.ly = y; it.lz = z; if (tint) it.tint = new THREE.Color(tint); it.dirty = true; L.push(it); return it; };
  const mx = b.x0 + .12, mz = b.z0 + .12, roofs = Object.values(W.pieces).filter(q => q.plot === p && q.k === 'roof' && q.l), r = roofs[(p * 7) % (roofs.length || 1)];
  put('hu_mast', mx, .25, mz); put('hu_lamp', mx, 6.7, mz, 0, col(p)); const flag = put('hu_flag', mx, .5, mz, .6, col(p)); if (has('hu_no' + p)) { put('hu_no' + p, (b.x0 + b.x1) / 2, .55 + 3.55, b.z1 + .12); put('hu_no' + p, (b.x0 + b.x1) / 2, .55 + 3.55, b.z0 - .12, Math.PI); } if (r && has('hu_top' + p)) put('hu_top' + p, r.l.x, r.l.y + .28, r.l.z, (p % 4) * 1.57);
  for (let x = b.x0 + .8; x < b.x1; x += 1.7) for (const z of [b.z0 - .1, b.z1 + .1]) put('hu_tyre', x, -.02, z, Math.PI / 2); for (let z = b.z0 + .8; z < b.z1; z += 1.7) for (const x of [b.x0 - .1, b.x1 + .1]) put('hu_tyre', x, -.02, z, 0);
  const g = addGlow({ x: h.x, y: h.y + 2, z: h.z, i: 9, color: '#ffc684' }); return { L, flag, g, key: keyOf(h), h };
}
const keyOf = h => { const b = h._b; let n = 0; for (const id in W.pieces) { const q = W.pieces[id]; if (q.plot === h.plot && q.k === 'roof') n += 1 + q.l?.x * 3 + q.l?.z; } return b ? [b.x0, b.x1, b.z0, b.z1, n].join() : ''; };
const drop = c => { c.L.forEach(i => i.remove()); removeGlow(c.g); };

// ---------- lines: one ribbon mesh for all of them, each a hanging curve that goes straight as it tightens and hums when it is about to go
const SEG = 26, MAXL = 14, hooks = [];
function ropeMesh() {
  const n = MAXL * (SEG + 1) * 2, g = new THREE.BufferGeometry(), ix = []; for (let l = 0; l < MAXL; l++) for (let i = 0; i < SEG; i++) { const a = (l * (SEG + 1) + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('c', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setIndex(ix);
  // a steel core laid in yellow braid. Slack it is rope; tight it thins, goes bright, blurs with its own hum and runs with light
  mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'attribute vec4 c; varying vec4 v; varying float d; void main(){ v = c; vec4 m = viewMatrix * vec4(position, 1.); d = -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec4 v; varying float d; uniform float t; void main(){ float y = abs(v.y * 2. - 1.), T = v.z, core = mix(.36, .20, T), tw = .62 + .38 * smoothstep(.2, .5, abs(fract(v.x * 6. + v.y * 3.) - .5)); float r = clamp(1. - y / core, 0., 1.); vec3 rope = mix(vec3(.80, .47, .03), vec3(1., .80, .42), T) * (.30 + .85 * sqrt(r)) * mix(tw, .8 + .2 * tw, T);
rope += vec3(1., .97, .88) * pow(r, 3.) * T * T * 1.6; float run = smoothstep(.93, 1., fract(v.x * .07 - t * 1.6)); rope += vec3(1., .9, .7) * run * T * 2.4 * step(.02, r); rope = mix(rope, vec3(1.6, .34, .08), smoothstep(.82, 1., T) * .55);
float blur = T * T * (1. - y) * (1. - y) * (.30 + .25 * sin(t * 190. + v.x * 3.)), a = max(smoothstep(core, core * .78, y), blur); if (a < .02) discard; vec3 c = mix(vec3(1., .78, .42) * .9, rope, smoothstep(core, core * .8, y)); gl_FragColor = vec4(c, a * v.w);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  ropes = new THREE.Mesh(g, mat); ropes.frustumCulled = false; ropes.renderOrder = 6; ropes.name = 'lines'; G.scene.add(ropes);
}
const A = new THREE.Vector3(), D = new THREE.Vector3(), V = new THREE.Vector3(), S = new THREE.Vector3();
function drawLines(lines, dt) {
  const p = ropes.geometry.attributes.position, c = ropes.geometry.attributes.c, eye = G.camera.position; let n = 0; hooks.forEach(h => { h.on = false; });
  for (const l of lines) {
    if (n >= MAXL) break; const d = Math.hypot(l.b.x - l.a.x, l.b.y - l.a.y, l.b.z - l.a.z), taut = clamp(l.taut || 0, 0, 1), over = clamp((l.len || d) - d, 0, 12), sag = l.state === 'fly' ? .03 * d : (1 - taut) * (.25 + Math.sqrt(over * Math.max(d, 1)) * .42), hum = taut > .2 ? Math.sin(G.t * 90 + n) * .05 * taut : 0; let len = 0;
    A.set(l.a.x, l.a.y, l.a.z); const gun = l.by?.weapon === 'line' && rigOf(l.by); if (gun?.tipWorld && gun.group?.visible) { gun.tipWorld(S); if (S.distanceTo(A) < 2.2) A.copy(S); }   // out of the mouth of the gun, not out of a sleeve
    D.set(l.b.x - A.x, l.b.y - A.y, l.b.z - A.z);
    for (let i = 0; i <= SEG; i++) { const k = i / SEG, b = k * (1 - k) * 4, x = A.x + D.x * k, z = A.z + D.z * k; let y = A.y + D.y * k - sag * b + hum * Math.sin(k * 12.6); if (l.state !== 'fly') { const w = waterAt(x, z); if (y < w + .02 && k > .02 && k < .98) y = Math.max(y, w - .12); }
      V.set(x - eye.x, y - eye.y, z - eye.z); const q = V.length(), wd = (.034 + q * .0013) * 2.7; S.crossVectors(D, V).normalize().multiplyScalar(wd); const j = (n * (SEG + 1) + i) * 2; p.setXYZ(j, x + S.x, y + S.y, z + S.z); p.setXYZ(j + 1, x - S.x, y - S.y, z - S.z); len = k * d; c.setXYZW(j, len, 0, taut, 1); c.setXYZW(j + 1, len, 1, taut, 1); }
    const h = hooks[n] ||= new Item('hu_hook', 0, -50, 0); h.on = true; h.move(l.b.x, l.b.y, l.b.z, Math.atan2(D.x, D.z)); h.rx = -Math.atan2(D.y, Math.hypot(D.x, D.z)); if (taut > .7 && Math.random() < dt * 14) fx.burst(l.b.x, l.b.y, l.b.z, { n: 3, color: 0xffd08a, speed: 3, life: .3, dust: false }); if (taut > .4 && Math.random() < dt * 22) { const k = Math.random(); fx.burst(A.x + D.x * k, A.y + D.y * k - sag * k * (1 - k) * 4, A.z + D.z * k, { n: 2, color: '#c4ced0', speed: 1.2, life: .4, size: .05, dust: true }); }
    n++;
  }
  ropes.geometry.setDrawRange(0, n * SEG * 6); p.needsUpdate = c.needsUpdate = true;
}
let L = []; import('./line.js').then(m => { L = m.lines; }).catch(() => {});
export function init() { kinds(); ropeMesh(); on('lifted', ({ h }) => { const s = rock(h); s.vp += (Math.random() - .5) * .5; s.vr += .5; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fx.burst(h.x + x * (h.w || 6) / 2, h.y, h.z + z * (h.d || 6) / 2, { n: 12, color: '#c4ced0', speed: 5, life: .9, size: .22, dust: true }); }); on('landed', ({ h }) => { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fx.saltKick(h.x + x * (h.w || 6) / 2, h.z + z * (h.d || 6) / 2, x, z, 6, .5, 2.5); }); }
let scan = 0;
export function update(dt) {
  if (!ropes) return; const H = W.houses || {}; scan -= dt; const look = scan < 0; if (look) scan = .5;
  for (const id in H) { const h = H[id]; let c = crew.get(id); if (!c || c.h !== h || (look && c.key !== keyOf(h))) { if (!h._b) continue; if (c) drop(c); crew.set(id, c = rig(h)); }
    c.flag.yaw = .5 + Math.sin(G.t * 1.7 + h.plot) * .25 + Math.sin(G.t * 5.1) * .08; c.flag.dirty = true; for (const i of c.L) { i.x = h.x; i.y = h.y; i.z = h.z; } c.g.x = h.x; c.g.y = h.y + 2.2; c.g.z = h.z + (h.d || 6) / 2 + 1.2; c.g.i = 7 + 7 * (G.night || 0); }
  for (const [id, c] of crew) if (!H[id]) { drop(c); crew.delete(id); } mat.uniforms.t.value = G.t % 1000; drawLines(L, dt);
}
