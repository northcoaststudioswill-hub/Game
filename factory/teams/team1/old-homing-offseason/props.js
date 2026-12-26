// props.js (hollis): things people build, cut up or switch on. Origin at ground level, facing +z, spanning x. Prefab hull panels and dock hardware.
import * as THREE from 'three';
import { Builder } from './models-rig.js';
import { propMaterial, addGlow } from './world.js';

const HZ = ['#c8a21e', '#17191a'], PANEL = '#8d8b80', FRAME = '#3a4143', DARK = '#17191a', RUST = '#6d3f2a', geos = {};
let seed = 1; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const stripes = (B, x, y, z, w, h, n = 6) => { for (let i = 0; i < n; i++) B.paint(HZ[i % 2]).xf(x + (i + .5 - n / 2) * w / n, y, z).box(w / n, h, .03, 1, 1, .02); };
// wear: 0 whole, 1 dented, 2 torn open
const BUILD = {
  wall(B, wear) {
    B.paint(FRAME); for (const x of [-1.93, 0, 1.93]) B.xf(x, 1.5, 0).box(.16, 3, .26); for (const y of [.09, 2.94]) B.xf(0, y, 0).box(4, .18, .3);
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { if (wear > 1 && R() < .45) continue; const k = wear * (R() - .5) * 9; B.paint(R() < .3 ? '#6b7672' : R() < .5 ? RUST : PANEL).xf(s * .97, .6 + j * .9, 0, k, k * .5, k * .4).box(1.74, .84, .14, 1, 1, .04); B.paint(DARK); for (const q of [1, -1]) B.xf(s * .97, .6 + j * .9, q * .085, k, k * .5, k * .4).box(1.3, .05, .03); }
    stripes(B, 0, .3, .16, 3.6, .14, 14); B.paint('#a9a594'); for (const s of [-1, 1]) B.xf().strut([s * 1.7, 2.8, -.2], [s * 1.7, .05, -1], .05, .05, 5);
  },
  door(B) { B.paint(FRAME); for (const s of [-1, 1]) B.xf(s * 1.72, 1.5, 0).box(.56, 3, .46, .95, .95); B.xf(0, 2.86, 0).box(4, .3, .5); stripes(B, 0, 2.66, .22, 2.8, .12, 10); B.paint('#8ff0ea', 1.3).xf(1.72, 1.5, .25).box(.12, .2, .03); B.paint(DARK).xf(0, .04, 0).box(3, .08, .5); },
  leaf(B) { B.paint(RUST).xf(.68, 1.36, 0).box(1.36, 2.6, .16, 1, 1, .06); B.paint(DARK).xf(.68, 1.8, 0).box(.7, .3, .2); B.paint('#8ff0ea', .25).xf(.68, 1.8, 0).box(.6, .2, .22); B.paint(HZ[0]).xf(.06, 1.36, 0).box(.1, 2.6, .19); B.paint(FRAME); for (const y of [.5, 1.2, 2.4]) B.xf(.72, y, 0).box(1.2, .08, .22); },
  floor(B) { B.paint(FRAME).xf(0, .06, 0).box(4, .12, 4, 1, 1, .01); B.paint('#6b6a60'); for (let i = 0; i < 4; i++) B.xf(-1.5 + i, .13, 0).box(.92, .05, 3.86, 1, 1, .02); B.paint(DARK); for (let i = 0; i < 9; i++) B.xf(0, .158, -1.7 + i * .42).box(3.8, .012, .05); },
  roof(B, wear) { B.paint(FRAME); for (const x of [-1.9, 0, 1.9]) B.xf(x, 0, 0).box(.14, .2, 4); for (let i = 0; i < 4; i++) { if (wear > 1 && i === 2) continue; B.paint(i % 2 ? PANEL : '#6b7672').xf(0, .13, -1.5 + i, 4, 0, wear * (R() - .5) * 6).box(4.1, .08, 1.06, 1, 1, .02); } B.paint('#1c3350').xf(-.9, .24, .5, -6).box(1.5, .05, 1.8); B.paint('#a9a594').xf(1.3, .5, -1.2).loft([[-.3, .2, .2], [.1, .2, .2], [.12, .3, .3], [.2, .3, .3]], 10); },
  bench(B) { B.paint(FRAME).xf(0, .42, 0).box(1.8, .8, .75, 1, 1, .1); B.paint('#a9a594').xf(0, .86, 0).box(1.95, .1, .9); B.paint(DARK).xf(-.5, 1.35, -.25).box(.75, .85, .3, .9, .9); B.paint('#8ff0ea', 1.1).xf(-.5, 1.4, -.09).box(.58, .42, .02); B.paint(HZ[0]).xf(.55, 1.1, -.2).box(.2, .5, .2); B.xf().strut([.55, 1.35, -.2], [.5, 1.65, .1], .06, .05, 6); B.paint(DARK).strut([.5, 1.65, .1], [.5, 1.2, .16], .045, .02, 6); stripes(B, 0, .7, .39, 1.7, .1, 8); },
  spikes(B) { B.paint(FRAME).xf(0, .1, 0).box(2.2, .2, .7); for (let i = 0; i < 6; i++) { const x = -.95 + i * .38; B.paint('#7b7f7a').xf().strut([x, .1, -.1], [x + (i % 2 ? .1 : -.1), .85 + (i % 3) * .12, .75], .05, .008, 5); B.paint(HZ[i % 2]).strut([x, .1, -.1], [x + (i % 2 ? .03 : -.03), .34, .17], .062, .058, 5); } B.paint('#a8efff', 1.6).xf(0, .24, .1).box(1.9, .035, .035); },
  lantern(B) { B.paint(FRAME).xf(0, .05, 0).box(.5, .1, .5); B.xf().strut([0, 0, 0], [0, 2.1, 0], .05, .04, 6); B.paint(DARK).xf(0, 2.2, 0).box(.3, .34, .3, .9, .9); stripes(B, 0, .3, .07, .16, .3, 2); },
  hearth(B) { // heat core: a salvaged reactor vessel, orange because it is home
    B.paint(FRAME); for (let i = 0; i < 4; i++) { const a = i * 90 + 45, s = Math.sin(a / 57.3), c = Math.cos(a / 57.3); B.xf(s * .62, .08, c * .62, 0, a).box(.34, .16, .4); B.xf().strut([s * .62, .1, c * .62], [s * .42, .72, c * .42], .07, .06, 6); }
    B.paint('#b8b4a4').xf(0, .95, 0).loft([[-.62, .3, .3], [-.5, .5, .5], [-.34, .54, .54], [-.3, .5, .5]], 14); B.loft([[.28, .5, .5], [.32, .54, .54], [.5, .5, .5], [.66, .28, .28]], 14); B.paint(DARK).loft([[-.31, .36, .36], [.31, .36, .36]], 14); B.paint(FRAME); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; B.xf(Math.sin(a) * .49, .95, Math.cos(a) * .49, 0, a * 57.3).box(.07, .64, .07); }
    B.paint(DARK).xf(0, 1.72, 0).loft([[-.14, .2, .2], [.05, .16, .16], [.06, .26, .26], [.14, .26, .26]], 12); B.paint(RUST).xf().strut([.5, 1.2, 0], [.78, 1.1, .1], .06, .06, 6); B.strut([.78, 1.1, .1], [.8, 0, .16], .06, .06, 6); B.paint(HZ[0]).xf(0, .5, 0).loft([[-.03, .53, .53], [.03, .53, .53]], 14);
  },
  lamp(B) { B.paint(FRAME); for (let i = 0; i < 3; i++) { const a = i * 2.094; B.xf().strut([Math.sin(a) * .9, 0, Math.cos(a) * .9], [Math.sin(a) * .1, 4.6, Math.cos(a) * .1], .07, .05, 5); for (let k = 1; k < 4; k++) { const b = a + 2.094, q = .9 - .2 * k; B.strut([Math.sin(a) * q, k * 1.15, Math.cos(a) * q], [Math.sin(b) * q, k * 1.15, Math.cos(b) * q], .03, .03, 4); } } B.paint(DARK).xf(0, 4.75, 0).loft([[-.15, .3, .3], [0, .36, .36]], 10); B.loft([[.62, .36, .36], [.75, .2, .2]], 10); B.paint('#a9a594').xf(0, .75, .5, -14).box(.7, .5, .3); B.paint('#8ff0ea', 1).xf(0, .8, .66, -14).box(.4, .22, .02); stripes(B, 0, .52, .67, .66, .1, 6); },
  scrap(B) { B.paint(RUST).xf(-.2, .4, 0, 18, 30, 24).box(1.5, .1, 1.1, .8, .9, .2); B.paint('#6b7672').xf(.35, .32, .2, -24, -20, -16).box(1.2, .08, .9, 1, .7, .2); B.paint('#4d5654').xf(.1, .3, -.3, 0, 40, 74).loft([[-.8, .16, .16], [.7, .16, .16]], 9); B.paint(DARK).xf(-.55, .28, .4, 80, 0, 30).loft([[-.2, .3, .3], [.2, .3, .3]], 12); B.paint('#c8a21e').xf(.62, .5, -.1, 30, 10, 40).box(.4, .5, .3); B.paint('#8f8c80'); for (let i = 0; i < 7; i++) { const a = i * .9; B.xf().strut([Math.sin(a) * .3, .1, Math.cos(a) * .3], [Math.sin(a) * (.8 + i % 3 * .2), .5 + (i % 4) * .22, Math.cos(a) * .9], .035, .02, 5); } },
  cell(B) { B.paint(FRAME).xf(0, .35, 0, 0, 12, 7).box(1.3, .7, .7, 1, 1, .12); for (let i = 0; i < 3; i++) { B.paint('#8f8c80').xf(-.4 + i * .38, .82, 0, 0, 12, 7).loft([[-.24, .14, .14], [.24, .14, .14]], 10); B.paint('#63e6ff', 1.9).loft([[-.1, .148, .148], [.1, .148, .148]], 10); } B.paint(DARK).xf().strut([.6, .4, .2], [1.1, .02, .5], .04, .04, 5); stripes(B, 0, .3, .4, 1.1, .1, 8); },
};
const geo = (k, wear = 0) => geos[k + wear] ||= (() => { seed = 7 + k.length * 31 + wear * 13; const B = new Builder(); BUILD[k](B, wear); return B.geometry(false); })();
const mesh = (k, wear) => { const m = new THREE.Mesh(geo(k, wear), propMaterial()); m.castShadow = m.receiveShadow = true; return m; };
const ghostM = [new THREE.MeshBasicMaterial({ color: '#7fe8ff', transparent: true, opacity: .4, depthWrite: false }), new THREE.MeshBasicMaterial({ color: '#d8323c', transparent: true, opacity: .4, depthWrite: false })];
const LIT = new THREE.Color('#ff7a1c').multiplyScalar(2.6), OFF = new THREE.Color('#1c1612');
const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float v; varying vec3 n, e; void main(){ v = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'varying float v; varying vec3 n, e; void main(){ float f = pow(abs(dot(normalize(n.xz), normalize(e.xz))), 3.); gl_FragColor = vec4(vec3(1., .42, .1) * f * (1. - v) * (1. - v) * .55, 1.); }' });
const beamG = new THREE.CylinderGeometry(.9, .5, 95, 14, 1, true); beamG.translate(0, 49, 0);
/** adds an orange light source to root; returns the switch */
function lamp(root, y, r, h, power, beam) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), new THREE.MeshBasicMaterial({ color: OFF })); m.position.y = y; root.add(m); let b = null, lit = false; if (beam) { b = new THREE.Mesh(beamG, beamM); b.visible = false; b.frustumCulled = false; root.add(b); }
  const g = addGlow({ root, get x() { return root.position.x; }, get y() { return root.position.y + y + .5; }, get z() { return root.position.z + (beam ? .9 : 0); }, i: 0 });
  return on => { on = !!on; if (on === lit) return; lit = on; m.material.color.copy(on ? LIT : OFF); g.i = on ? power : 0; if (b) b.visible = on; };
}
export function makePiece(kind) { // damage 0..1 shows wear; ghost: null = solid, true = can place, false = cannot
  if (!BUILD[kind]) kind = 'wall'; const root = new THREE.Group(), body = mesh(kind); root.add(body); let leaves = null, setLit = () => {}, wear = 0;
  if (kind === 'door') { leaves = [1, -1].map(s => { const l = mesh('leaf'); l.rotation.y = s < 0 ? Math.PI : 0; root.add(l); return l; }); }
  if (kind === 'hearth') setLit = lamp(root, .95, .38, .58, 26, true); if (kind === 'lantern') setLit = lamp(root, 2.2, .17, .2, 14, false);
  return { root, setLit,
    setDamage(d) { const w = d > .66 ? 2 : d > .3 ? 1 : 0; if (w === wear) return; wear = w; if (kind === 'wall' || kind === 'roof') body.geometry = geo(kind, w); root.children[0].rotation.z = w * .02; },
    setGhost(ok) { const m = ok === null || ok === undefined ? propMaterial() : ghostM[ok ? 0 : 1]; for (const c of [body, ...(leaves || [])]) { c.material = m; c.castShadow = ok == null; } },
    setOpen(o) { if (leaves) { leaves[0].position.x = o ? 1.3 : 0; leaves[1].position.x = o ? -1.3 : 0; } } };
}
export function makeNode(kind) { // 'scrap' | 'cell'; setLeft 1 = untouched, 0 = stripped
  const root = new THREE.Group(), m = mesh(kind === 'cell' ? 'cell' : 'scrap'); root.add(m); m.scale.setScalar(1.15); return { root, setLeft(f) { m.scale.set(1.15 * (.6 + f * .4), 1.15 * (.18 + f * .82), 1.15 * (.6 + f * .4)); } };
}
export function makeLamp() { const root = new THREE.Group(); root.add(mesh('lamp')); return { root, setLit: lamp(root, 5.06, .27, .55, 30, false) }; } // beacon mast
