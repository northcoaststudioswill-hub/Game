// world-build.js (hollis): the static material, wrecks, the Homing Mast and the sea doors. The yard, arena and scatter are in world-props.js.
import * as THREE from 'three';
import { POI } from './state.js';
import { Builder } from './models-rig.js';
import { heightAt, smooth, angTo, inBase } from './world-ground.js';

export function staticMaterial() { // vertex colour + painted glow + rust streaks and salt on top faces
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow; varying vec3 vGl, vP, vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl = glow;\n#ifdef USE_INSTANCING\nvP = (instanceMatrix * vec4(position, 1.)).xyz; vNo = mat3(instanceMatrix) * normal;\n#else\nvP = (modelMatrix * vec4(position, 1.)).xyz; vNo = mat3(modelMatrix) * normal;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGl, vP, vNo; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float hz = vP.x + vP.z; float st = n2(vec2(hz * 1.3, vP.y * .12)) * .6 + n2(vec2(hz * 5., vP.y * .5)) * .4; diffuseColor.rgb *= .55 + .75 * st; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.23, .105, .06) * (.6 + st), smoothstep(.5, .72, n2(vec2(hz * .35 + 7., vP.y * .3)) * .7 + st * .3) * .7 * step(-.5, vGl.x));
float up = smoothstep(.35, .85, normalize(vNo).y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .49, .43), up * smoothstep(.42, .6, n2(vP.xz * .9)) * .7);`)
      .replace('#include <opaque_fragment>', 'outgoingLight += max(vGl, 0.);\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'static1'; return m;
}

let sd = 77; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, D = Math.PI / 180;
export const place = (B, x, y, z, yaw = 0, roll = 0, pitch = 0) => { B.m.makeRotationFromEuler(new THREE.Euler(pitch * D, yaw * D, roll * D, 'YXZ')); B.m.setPosition(x, y, z); return B; };

/** a hull L long, W wide, H deep, keel along z, broken open; drawn in B's own transform */
function hull(B, L, W, H, { holes = .07, broken = 0 } = {}) {
  const n = Math.round(L / 3.4), prof = [[0, 0], [.34, .03], [.72, .13], [.93, .34], [1, .64], [.98, 1]];
  const wd = t => (t < .74 ? .82 + .18 * smooth(0, .22, t) : 1 - Math.pow((t - .74) / .26, 1.9)) * W / 2 + .05, kl = t => t > .82 ? Math.pow((t - .82) / .18, 2) * H * .42 : t < .1 ? (1 - t / .1) * H * .3 : 0, top = t => H * (1 + .22 * smooth(.7, 1, t) + .05 * Math.pow(1 - t, 3));
  const pt = (i, j, s) => { const t = i / n, [px, py] = prof[j], y0 = kl(t); return [s * px * wd(t) * (t > .8 ? 1 - (t - .8) * 2 * (1 - py) : 1), y0 + py * (top(t) - y0), (t - .5) * L]; };
  const cut = i => broken && i / n < broken;
  for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) {
    const edge = broken && Math.abs(i / n - broken) < .1; if (cut(i) ? R() < .86 : R() < (edge ? .5 : j > 1 ? holes : holes * .4)) continue;
    const a = pt(i, j, s), b = pt(i + 1, j, s), c = pt(i + 1, j + 1, s), d = pt(i, j + 1, s); B.paint(j < 2 ? '#4a2a20' : j === 2 ? '#3a2b26' : '#262e31'); if (s > 0) B.quad(a, d, c, b); else B.quad(a, b, c, d); B.paint('#15191a'); if (s > 0) B.quad(b, c, d, a); else B.quad(d, c, b, a);
  }
  B.paint('#3b332c'); for (let i = 0; i <= n; i++) for (const s of [1, -1]) for (let j = 0; j < 5; j++) { if (cut(i) && j > 2 && R() < .4) break; const a = pt(i, j, s), b = pt(i, j + 1, s); B.strut([a[0] * .965, a[1] + .1, a[2]], [b[0] * .965, b[1], b[2]], .17, .15, 4); }
  B.paint('#2a2320').strut([0, .1, -L * .5], [0, .1, L * .32], .4, .4, 5);
  for (let i = 2; i < n - 1; i++) if (!cut(i) && R() > .2) { const a = pt(i, 5, 1), b = pt(i + 1, 5, 1), q = [[-a[0], a[1] - .5, a[2]], [-b[0], b[1] - .5, b[2]], [b[0], b[1] - .5, b[2]], [a[0], a[1] - .5, a[2]]]; B.paint('#4f4a40').quad(...q); B.quad(...q.reverse()); }
  if (!broken) { const m = B.m.clone(), hz = -L * .33, sub = (x, y, z, w, h, d) => { B.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)); B.box(w, h, d, .94, .94, .05); }; B.paint('#6e6a5e'); sub(0, H + H * .22, hz, W * .72, H * .5, L * .14); sub(0, H + H * .58, hz + .5, W * .6, H * .26, L * .1); B.paint('#14191a'); for (let i = -3; i < 4; i++) sub(i * W * .078, H + H * .6, hz + L * .05 + .55, W * .055, H * .1, .3); B.paint('#4a2a20'); sub(0, H * 1.95, hz - 1.2, W * .2, H * .5, W * .26); B.m = m; }
}

// [x, z, length, width, depth, yaw, roll, pitch, sink, broken]
export const WRECKS = [[-86, 104, 100, 20, 14, 14, 74, 2, 4.2, 0], [92, 152, 62, 14, 10, 66, -70, -2, 3, .3], [122, 66, 104, 22, 16, 4, -66, 3, 5, 0], [62, -28, 70, 15, 11, 118, 80, 0, 3.2, .36], [-128, 6, 100, 20, 14, -20, -78, -3, 5, .22], [48, -128, 82, 17, 12, 62, 72, 3, 4, 0], [-150, -84, 80, 17, 12, 30, 66, 5, 4, .3], [150, -110, 120, 24, 17, -36, 70, 4, 6, 0], [-14, 74, 34, 8, 5.5, 100, 64, 0, 1.8, .45], [20, -66, 30, 8, 5, 20, -72, 0, 1.6, .5]];
export function buildWorld(scene, addSolid) {
  const mat = staticMaterial(), add = (B, cast = true) => { const m = new THREE.Mesh(B.geometry(false), mat); m.castShadow = cast; m.receiveShadow = true; m.geometry.computeBoundingSphere(); scene.add(m); return m; };
  for (const [x, z, L, w, h, yaw, roll, pitch, sink, br] of WRECKS) { const B = new Builder(), sg = Math.sign(roll); place(B, x + sg * h * .45 * Math.cos(yaw * D), heightAt(x, z) + w * .5 * Math.abs(Math.sin(roll * D)) - sink, z - sg * h * .45 * Math.sin(yaw * D), yaw, roll, pitch); hull(B, L, w, h, { broken: br }); add(B); const off = L * br / 2; addSolid({ x: x + Math.sin(yaw * D) * off, z: z + Math.cos(yaw * D) * off, hx: h * .5, hz: L * (1 - br) * .47, yaw: yaw * D }); }
  for (const [x, z, L, yaw, roll] of [[-250, 160, 180, 40, 20], [210, 250, 160, 120, -30], [240, -260, 220, -50, 14]]) { const B = new Builder(); place(B, x, 24, z, yaw, roll, 6); hull(B, L, L * .17, L * .12); add(B, false); } // far silhouettes on the shelf
  return { mat, add, mast: makeMast(scene, mat, add, addSolid), gate: makeGate(scene, mat, addSolid) };
}

function makeMast(scene, mat, add, addSolid) {
  const B = new Builder(), y = heightAt(0, 0), con = '#67675f', dk = '#2b3335', sec = (h0, h1, w0, w1, c) => { B.paint(c); for (let i = 0; i < 3; i++) place(B, 0, y + (h0 + h1) / 2, 0, i * 60).box(w0, h1 - h0, w0 * .34, w1 / w0, w1 / w0, .1); };
  B.paint('#57564e'); place(B, 0, y + .4, 0).loft([[-3, 17, 17], [.4, 16.4, 16.4], [.41, 14.8, 14.8], [2.2, 14.2, 14.2], [2.21, 12.6, 12.6], [4.4, 12, 12]], 12);
  sec(0, 120, 21, 14, con); sec(110, 330, 14, 9.5, con); sec(320, 520, 9, 5.5, dk); sec(510, 588, 4.4, 2.2, dk);
  for (const [h, r, t] of [[34, 13, 5], [96, 11.5, 8], [188, 11, 6], [300, 12.5, 11], [420, 8.5, 6], [516, 8, 8]]) { B.paint(dk); place(B, 0, y + h, 0).loft([[0, r * .72, r * .72], [t * .25, r, r], [t, r, r], [t + 1, r * .8, r * .8]], 12); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 6.283; B.paint('#8a8578'); place(B, Math.sin(a) * r * .985, y + h + t * .6, Math.cos(a) * r * .985, a / D).box(r * .3, t * .5, .5); if (i % 3 === 0) { B.paint('#dff4ff', 1.8); place(B, Math.sin(a) * r, y + h + t * .3, Math.cos(a) * r, a / D).box(r * .16, t * .1, .6); } } }
  B.paint('#0d1112'); for (let i = 0; i < 6; i++) for (let k = 0; k < 14; k++) { const a = i * 60, h = 14 + k * 19; place(B, Math.sin(a * D) * (9.9 - h * .0135), y + h, Math.cos(a * D) * (9.9 - h * .0135), a).box(1.1, 8, 1.4); }
  for (const [h, a, r] of [[140, 40, 7], [214, 200, 9], [250, 330, 6], [355, 110, 6]]) { const X = Math.sin(a * D), Z = Math.cos(a * D); B.xf().paint(dk).strut([X * 3, y + h, Z * 3], [X * 13, y + h + 3, Z * 13], .8, .5, 5); B.paint('#a9a594'); place(B, X * 14, y + h + 4, Z * 14, a, 0, 65).loft([[0, r * .12, r * .12], [r * .12, r * .6, r * .6], [r * .34, r, r]], 14, { cap: 1 }); B.paint('#4d5654').loft([[r * .335, r * .97, r * .97], [r * .336, .1, .1]], 14); } // dishes
  B.paint(dk); place(B, 0, y + 9, 12.2).box(6.5, 11, 3, .8, 1, .1); B.paint('#0a0d0e'); place(B, 0, y + 8, 13.6).box(3.4, 7.5, .6); B.paint('#c8a21e'); place(B, 0, y + 12.4, 13.8).box(4, .4, .3); B.paint('#57564e'); for (let i = 0; i < 8; i++) place(B, 0, y + 4 - i * .55, 13.4 + i * .8).box(7 + i * .4, .55, 1.2);
  // stays: six cables down to anchor blocks that stand on the playfield
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 38) * D, r = 116 + (i % 2) * 44, X = Math.sin(a) * r, Z = Math.cos(a) * r, g = heightAt(X, Z); if (inBase(X, Z, 8) || Math.hypot(X - POI.yard.x, Z - POI.yard.z) < 40 || Math.hypot(X - POI.arena.x, Z - POI.arena.z) < 40) continue; B.xf().paint('#22282a').strut([X * .985, g + 9, Z * .985], [Math.sin(a) * 6, y + (i % 2 ? 515 : 305), Math.cos(a) * 6], .5, .42, 5); B.paint(con); place(B, X, g + 4, Z, a / D).box(11, 14, 15, .62, .5, .08); B.paint(dk); place(B, X * .97, g + 8, Z * .97, a / D, 0, 30).box(4, 6, 4); addSolid({ x: X, z: Z, hx: 5.6, hz: 7.6, yaw: a }); }
  B.xf(); const m = add(B, false); m.frustumCulled = false; addSolid({ x: 0, z: 0, r: POI.mast.r });
  // crown: the light that turns to your heat core
  const crown = new THREE.Group(); crown.position.set(0, y + 592, 0); crown.rotation.order = 'YXZ'; scene.add(crown); const C = new Builder(); C.paint(dk).xf().loft([[-9, 5, 5], [-6, 8, 8], [7, 7, 7], [10, 3, 3], [34, .3, .3]], 10); C.paint('#ff7a20', 3).xf(0, 0, 7, 90).loft([[0, 5, 5], [1.5, 4.2, 4.2]], 12); const cm = new THREE.Mesh(C.geometry(false), mat); cm.frustumCulled = false; crown.add(cm);
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 1 } }, vertexShader: 'varying float v; varying vec3 n, e; void main(){ v = position.z; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float k; varying float v; varying vec3 n, e; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 2.2); gl_FragColor = vec4(vec3(1., .46, .13) * f * k * (.10 + .5 * pow(1. - abs(v), 5.)), 1.); }' });
  const bg = new THREE.CylinderGeometry(11, 4, 1, 20, 1, true); bg.translate(0, .5, 0); bg.rotateX(Math.PI / 2); const beam = new THREE.Mesh(bg, beamM); beam.frustumCulled = false; crown.add(beam);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ff7a28', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); halo.scale.setScalar(95); halo.position.set(0, 0, 8); crown.add(halo);
  return { crown, beam, halo, mat: beamM, height: y + 592 };
}
let gt; export function glowTex() { if (gt) return gt; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.5)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return gt = new THREE.CanvasTexture(c); }

function makeGate(scene, mat, addSolid) { // hydraulic sea doors in the ridge
  const g = POI.gate, A = POI.arena, yaw = Math.atan2(g.x - A.x, g.z - A.z), y = heightAt(g.x, g.z), grp = new THREE.Group(); grp.position.set(g.x, y, g.z); grp.rotation.y = yaw; scene.add(grp);
  const F = new Builder(); for (const s of [1, -1]) { F.paint('#4d5250').xf(s * 7.6, 6, 0).box(4.6, 14, 5, .8, .8, .1); F.paint('#33393a').xf(s * 7.6, 13.4, 0).box(5.4, 1.4, 6); F.paint('#a9a594').xf(s * 5.6, 0, 1.9).strut([0, 1, 0], [0, 10, 0], .22, .16, 7); } F.paint('#33393a').xf(0, 12.6, 0).box(13, 2.6, 3.6, .96, .9, .1); for (let i = 0; i < 9; i++) F.paint(i % 2 ? '#1b1f20' : '#c8a21e').xf(-4.8 + i * 1.2, 11.6, 1.85, 0, 0, 30).box(.7, 1.1, .1); const f = new THREE.Mesh(F.geometry(false), mat); f.castShadow = f.receiveShadow = true; grp.add(f);
  const doors = [1, -1].map(s => { const B = new Builder(); B.paint('#5d3527').xf(s * 2.7, 5.6, 0).box(5.5, 11.2, 1.1, 1, 1, .1); B.paint('#33393a'); for (let i = 0; i < 4; i++) for (const q of [1, -1]) B.xf(s * 2.7, 1.6 + i * 2.7, q * .6).box(5.2, .5, .35); for (const q of [1, -1]) B.xf(s * .9, 5.6, q * .62).box(.5, 10.8, .4); B.paint('#c8a21e'); for (const q of [1, -1]) B.xf(s * 2.9, 5.8, q * .7).box(3, .5, .1); const m = new THREE.Mesh(B.geometry(false), mat); m.castShadow = m.receiveShadow = true; grp.add(m); return m; });
  for (const s of [1, -1]) addSolid({ x: g.x + Math.cos(yaw) * 7.6 * s, z: g.z - Math.sin(yaw) * 7.6 * s, hx: 2.5, hz: 2.7, yaw }); const seal = { x: g.x, z: g.z, hx: 5.6, hz: .8, yaw };
  for (let i = 0; i < 22; i++) { const a = yaw + (i + .5) / 22 * Math.PI * 2; if (angTo(a, yaw) < .3) continue; addSolid({ x: A.x + Math.sin(a) * 35, z: A.z + Math.cos(a) * 35, r: 5.4 }); }
  return { doors, seal, open: 0, want: 0 };
}
