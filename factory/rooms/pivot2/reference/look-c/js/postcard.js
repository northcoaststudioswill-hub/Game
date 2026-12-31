// postcard.js (sorensen): the POSTCARD frame. New hotel, shore furniture, post chain. All geometry, no backdrop.
import * as THREE from 'three';
import { EffectComposer } from '../addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../addons/postprocessing/RenderPass.js';
import { GTAOPass } from '../addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from '../addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '../addons/postprocessing/ShaderPass.js';
import { OutputPass } from '../addons/postprocessing/OutputPass.js';
import { Builder } from './models-rig.js';
import { material } from './batch.js';
import { groundAt } from './world-ground.js';
const WHITE = '#f5f2ea', CHROME = '#a9adac', GLASS = '#ff8a22', ORANGE = '#ff6a1f', TEAL = '#1a9ea0', DARK = '#1d2326';
let sd = 77; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
function put(scene, name, x, y, z, yaw, fn, rx = 0, rz = 0) { const B = new Builder(); B.jit = .015; fn(B); const g = B.geometry(false); g.computeBoundingSphere(); const m = new THREE.Mesh(g, material()); m.name = name; m.position.set(x, y, z); m.rotation.set(rx, yaw, rz, 'YXZ'); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }

function hotel(B) { // seventeen lens-shaped decks round a chrome core, each turned a little. A bite is gone from the top right.
  const N = 17, H = 3.7, S = 72, rad = f => 15.5 * (1 - .32 * Math.pow(f / N, 2)) , gone = (f, a) => f > 9 && Math.sin(a - .75) > 1.15 - (f - 9) * .15 + .12 * Math.sin(a * 9 + f * 3);
  B.paint(CHROME).xf(0, 0, 0).loft([[0, 4.2, 3.4], [N * H + 9, 3.2, 2.6]], 20);
  for (let f = 0; f < N; f++) { const tw = f * .035, r = rad(f), y = 4 + f * H, pt = (a, k, yy) => [Math.sin(a + tw) * r * k, y + yy, Math.cos(a + tw) * r * k * .62];
    for (let i = 0; i < S; i++) { const a = i / S * 6.2832, b = (i + 1) / S * 6.2832; if (gone(f, a)) continue; const ring = (k0, y0, k1, y1) => B.quad(pt(a, k0, y0), pt(b, k0, y0), pt(b, k1, y1), pt(a, k1, y1));
      B.paint(WHITE); ring(.93, -.55, 1.03, -.3); ring(1.03, -.3, 1.05, .25); ring(1.05, .25, 1.0, .62); ring(1.0, .62, .9, .66); B.quad(pt(a, .3, -.55), pt(b, .3, -.55), pt(b, .93, -.55), pt(a, .93, -.55)); B.quad(pt(a, .9, .66), pt(b, .9, .66), pt(b, .25, .66), pt(a, .25, .66)); B.quad(pt(b, .93, -.55), pt(a, .93, -.55), pt(a, .3, -.55), pt(b, .3, -.55));
      if (i % 6 === 0) { B.paint(CHROME); const q = a + .02; B.quad(pt(a, .93, .6), pt(q + .02, .93, .6), pt(q + .02, .93, H - .5), pt(a, .93, H - .5)); }
      if (R() > .13 + (f > 8 ? .2 : 0)) { B.paint(GLASS); B.quad(pt(a, .89, .6), pt(b, .89, .6), pt(b, .89, H - .5), pt(a, .89, H - .5)); } else { B.paint(DARK); B.quad(pt(a, .8, .6), pt(b, .8, .6), pt(b, .8, H - .5), pt(a, .8, H - .5)); } } }
  const top = 4 + N * H; B.paint(WHITE).xf(1.5, top + 4, 0, 9, 0, -14).loft([[-.8, 7, 4.6], [-.2, 10.5, 6.8], [.3, 10.7, 6.9], [.9, 8, 5.2], [1.6, 3, 2]], 36); B.paint(CHROME).xf(0, top, 0).strut([0, 0, 0], [0, 19, 0], .35, .06, 8); B.xf();
  for (let i = 0; i < 12; i++) { const a = .1 + R() * 1.5, y = 4 + (11 + i % 6) * H; B.paint(CHROME).strut([Math.sin(a) * 6, y, Math.cos(a) * 4], [Math.sin(a) * (10 + R() * 4), y - 1 - R() * 3, Math.cos(a) * (7 + R() * 2)], .13, .07, 5); }
}
function pod(B, broken) { // beach watch pod: an egg on three chrome legs, orange port, stair
  B.paint(CHROME); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; B.xf().strut([Math.sin(a) * 1.2, 3.1, Math.cos(a) * 1.2], [Math.sin(a) * 2.5, -.5, Math.cos(a) * 2.5], .1, .075, 9); B.xf(Math.sin(a) * 2.45, 0, Math.cos(a) * 2.45).loft([[-.2, .32, .32], [.08, .3, .3], [.14, .14, .14]], 12); }
  const E = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI; E.push([4.35 - Math.cos(t) * 1.65, Math.max(.02, Math.sin(t) * 2.25 * (1 - .12 * Math.cos(t))), Math.max(.02, Math.sin(t) * 2.05)]); }
  B.paint(WHITE).xf().loft(E.slice(0, 6), 24); B.paint(CHROME).loft([[4.02, 2.36, 2.16], [4.1, 2.4, 2.2], [4.18, 2.36, 2.16]], 24, { cap: 0 });
  B.paint(WHITE).loft(E.slice(5).map(e => [...e]), 24, { arc: broken ? .56 : .62, gap: 180, cap: 0 }); B.paint(GLASS).loft(E.slice(5, 12).map(e => [e[0], e[1] * .985, e[2] * .985]), 24, { arc: broken ? .2 : .38, gap: broken ? 325 : 0, cap: 0 });
  B.paint(DARK).xf(0, 3.9, 0).loft([[0, 2.0, 1.85], [.12, 2.0, 1.85]], 20); B.paint(ORANGE).xf(0, 4.1, -.7).box(1.5, .5, .7, .9, .7, .3); B.xf(0, 4.7, -1).box(1.5, .9, .2, .8, 1, .3);
  B.paint(ORANGE).xf().loft([[3.3, 2.08, 1.9], [3.45, 2.2, 2.02]], 24, { cap: 0 }); B.paint(CHROME); for (const s of [-1, 1]) { B.xf().strut([s * .4, 3.6, 2.1], [s * .4, -.2, 3.7], .045, .045, 7); } for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) B.strut([-.4, 3.4 - i * .45, 2.18 + i * .19], [.4, 3.4 - i * .45, 2.18 + i * .19], .035, .035, 6);
  B.strut([.3, 5.95, 0], [.5, 8.2, .1], .04, .02, 6);
}
function attendant(B) { // the friendly machine: towel-and-ice-cream robot, face port cracked, one arm still offering a tray
  const ball = (x, y, z, r, c, k = 1) => { const E = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; E.push([-Math.cos(t) * r * k, Math.max(.01, Math.sin(t) * r), Math.max(.01, Math.sin(t) * r)]); } B.paint(c).xf(x, y, z).loft(E, 20); };
  ball(0, 1.75, 0, 1.25, WHITE, .95); B.paint(ORANGE).xf(0, 1.55, 0).loft([[-.1, 1.27, 1.27], [.1, 1.27, 1.27]], 24, { cap: 0 }); B.paint(CHROME).xf(0, 2.86, 0).loft([[0, .5, .5], [.22, .42, .42]], 16); ball(0, 3.55, 0, .78, WHITE, .86);
  B.paint(CHROME).xf(0, 3.58, .5, 90).loft([[0, .56, .44], [.2, .53, .41], [.22, .46, .34]], 20, { cap: 0 }); B.paint(GLASS).loft([[.06, .5, .38], [.2, .42, .3], [.27, .2, .14], [.29, .01, .01]], 20); B.paint(DARK).xf(.17, 3.6, .78, 90).loft([[0, .09, .13], [.03, .08, .12]], 12); B.paint('#fff2d8', 1.6).xf(-.17, 3.62, .78, 90).loft([[0, .09, .13], [.03, .08, .12]], 12);
  for (const s of [-1, 1]) { ball(s * 1.2, 2.2, 0, .3, CHROME); ball(s * .62, 3.6, 0, .2, ORANGE); B.paint(CHROME).xf().strut([s * .7, 3.75, 0], [s * .95, 4.5, 0], .03, .02, 6); }
  B.paint(WHITE).strut([-1.25, 2.2, 0], [-1.75, 1.45, .7], .17, .14, 9); ball(-1.75, 1.45, .7, .2, CHROME); B.paint(WHITE).strut([-1.75, 1.45, .7], [-1.35, 1.75, 1.75], .14, .12, 9); B.paint(CHROME).xf(-1.25, 1.95, 2.05, 4, 0, 8).loft([[0, .55, .55], [.05, .6, .6]], 20);
  B.paint(DARK).xf().strut([1.25, 2.2, 0], [1.55, 1.7, .1], .06, .02, 6); B.paint(WHITE).xf(0, .35, 0).loft([[-.5, 1.25, 1.25], [.15, 1.05, 1.05], [.5, .6, .6]], 24); B.paint(TEAL).xf(0, 1.85, 1.08, 78).loft([[0, .42, .42], [.12, .38, .38]], 20);
}
function arc(B) { // promenade lamp: one chrome curve and an orange bulb
  let p = null; B.paint(CHROME); for (let i = 0; i <= 10; i++) { const t = i / 10, q = [Math.pow(t, 3) * 1.9, 5 * Math.sin(t * 1.5) , 0]; if (p) B.xf().strut(p, q, .09 - t * .03, .087 - t * .03, 9); p = q; } B.paint(WHITE).xf(p[0], p[1] - .02, 0).loft([[-.1, .5, .5], [.1, .36, .36], [.2, .06, .06]], 16); B.paint(GLASS).loft([[-.36, .02, .02], [-.3, .24, .24], [-.1, .38, .38]], 16);
}
function path(B, x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; for (let i = 0; i < L / 2.3; i++) for (let e = -1; e < 2; e++) { if (R() < .16) continue; const x = x0 + ux * i * 2.3 + uz * e * 2.3, z = z0 + uz * i * 2.3 - ux * e * 2.3, t = R() < .2 ? 7 : 1.4; B.paint((i + e) % 4 ? '#f3ece0' : '#ffb98c').as(7).xf(x, groundAt(x, z) + .03, z, (R() - .5) * t, Math.atan2(ux, uz) * 57.3, (R() - .5) * t).box(2.22, .22, 2.22, .985, .985, .05); } }

export function start(G, r, scene, cam) {
  const at = (n, x, z, yaw, f, dy = 0, rx = 0, rz = 0) => put(scene, n, x, groundAt(x, z) + dy, z, yaw, f, rx, rz);
  put(scene, 'pc-hotel', 55, groundAt(55, -120) - 1, -166, .1, hotel).scale.setScalar(1.08);
  const [px, pz] = [-20, 90]; at('pc-pod', px - 9.5, pz - 8, .7, B => pod(B, true), -.3, 0, .07); at('pc-bot', px + 6.4, pz - 9.5, -.35, attendant, -.75, .1, -.2); at('pc-pod2', px + 26, pz - 34, 2.4, B => pod(B, false), -.2);
  put(scene, 'pc-path', 0, 0, 0, 0, B => { path(B, px + 1.5, pz + 5, px + 17, pz - 46); }); for (let i = 1; i < 5; i++) at('pc-lamp', px + 7.4 + i * 4.3, pz - 4 - i * 14, i === 1 ? 2.4 : Math.PI + .3, arc, -.1, i === 1 ? .5 : 0, i === 2 ? -.12 : .04);
  const size = new THREE.Vector2(); r.getSize(size); const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(r, rt); comp.setSize(size.x, size.y);
  comp.addPass(new RenderPass(scene, cam)); const ao = new GTAOPass(scene, cam, size.x, size.y); ao.updateGtaoMaterial({ radius: .7, distanceExponent: 1.4, thickness: 1, scale: 1.15, samples: 12, screenSpaceRadius: false }); const hide = ao.overrideVisibility.bind(ao); ao.overrideVisibility = () => { hide(); scene.traverse(o => { if (o.material?.isShaderMaterial || o.material?.transparent) o.visible = false; }); }; comp.addPass(ao);
  comp.addPass(new UnrealBloomPass(size.clone().multiplyScalar(.5), .16, .7, 1.6));
  const heat = new ShaderPass({ uniforms: { tDiffuse: { value: null }, dep: { value: null }, t: { value: 0 }, hz: { value: .6 }, nf: { value: new THREE.Vector2(cam.near, cam.far) } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse, dep; uniform float t, hz; uniform vec2 nf;
float d(vec2 q){ float z = texture2D(dep, q).x; return nf.x * nf.y / (nf.y - z * (nf.y - nf.x)); }
void main(){ float k = smoothstep(22., 110., d(u)) * exp(-pow((u.y - hz) * 13., 2.)); vec2 o = vec2(sin(u.y * 420. + t * 7.) + sin(u.y * 173. - t * 4.3 + u.x * 30.), .8 * sin(u.x * 160. + u.y * 300. + t * 5.)) * .00085 * k; if (d(u + o) < 18.) o *= 0.; vec3 c = texture2D(tDiffuse, u + o).rgb;
float l = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0.), mix(vec3(l), c, 1.2)); c *= mix(vec3(.93, 1.0, 1.05), vec3(1.05, 1., .94), smoothstep(.02, .7, l)); vec2 v = u - .5; c *= 1. - dot(v, v) * .38; gl_FragColor = vec4(c, 1.); }` }); heat.uniforms.dep.value = ao.depthTexture; heat.material.uniforms.dep.value = ao.depthTexture; comp.addPass(heat); comp.addPass(new OutputPass());
  const h = new THREE.Vector3(); let T = 0;
  window.__pc = { comp, ao, render(dt) { r.getSize(size); if (comp._width !== size.x || comp._height !== size.y) { comp.setSize(size.x, size.y); } T += dt; cam.getWorldDirection(h); h.y = 0; h.normalize().multiplyScalar(500).add(cam.position); h.project(cam); heat.material.uniforms.hz.value = h.y * .5 + .5; heat.material.uniforms.t.value = T; r.info.autoReset = false; r.info.reset(); comp.render(dt); window.__cost = { calls: r.info.render.calls, tris: r.info.render.triangles }; } };
}
