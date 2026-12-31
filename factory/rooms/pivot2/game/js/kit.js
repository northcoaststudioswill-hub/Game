// kit.js: how a giant's world is glued together. One builder, one material, all paint from atlas.js. Owner: abara.
// Scale: 1 unit = 16 m. A storey is .19, a street lamp .3, a person .11, a giant 1.8.
import * as THREE from 'three';
import { Builder } from './models-rig.js';
import * as atlas from './atlas.js';
import { G } from './state.js';

let sd = 1; export const seedKit = n => { sd = (n * 7919 + 13) % 2147483647 || 1; }; export const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = l => l[Math.floor(R() * l.length)];
export const STOREY = .19, BAY = .19;
export const TINT = ['#ffffff', '#f1e2d2', '#dfe9e6', '#fff0d2', '#f6d8cc', '#d9e6ee'];

/** Hollis's builder, plus quads and boxes that carry a cell of the painted sheet. */
export class Kit extends Builder {
  constructor() { super(); this.AU = []; this.jit = .04; }
  /** corners as seen from the front: bottom left, bottom right, top right, top left. lit > 0 switches the windows on. crop = [u0, v0, u1, v1] of the cell */
  pq(name, a, b, c, d, tint = '#ffffff', lit = 0, crop = null) { this.paint(tint, 0); this.glow = [lit, lit, lit]; this.AU.push([this.p.length / 3, name, crop]); const n = this.p.length; this.quad(a, b, c, d); if (this.p.length - n !== 18) this.AU.pop(); this.glow = [0, 0, 0]; }
  /** box centred on x, y, z. cells {z front and back, x sides, y top and bottom} or one name; n = [across, up, deep] repeats */
  pbox(w, h, d, cells, o = {}) {
    const { x = 0, y = 0, z = 0, tint = '#ffffff', n = [1, 1, 1], lit = 0, skip = '' } = o, C = typeof cells === 'string' ? { x: cells, y: cells, z: cells } : cells, X = w / 2, Y = h / 2, Z = d / 2, L = () => (lit && R() < lit ? .75 : 0);
    const face = (name, nu, nv, f) => { if (!name) return; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = -1 + 2 * i / nu, b = -1 + 2 * (i + 1) / nu, c = -1 + 2 * j / nv, e = -1 + 2 * (j + 1) / nv; this.pq(name, f(a, c), f(b, c), f(b, e), f(a, e), tint, L()); } };
    const P = (a, b, c) => [x + a * X, y + b * Y, z + c * Z];
    if (!skip.includes('f')) face(C.z, n[0], n[1], (u, v) => P(u, v, 1)); if (!skip.includes('b')) face(C.b || C.z, n[0], n[1], (u, v) => P(-u, v, -1)); if (!skip.includes('r')) face(C.x, n[2], n[1], (u, v) => P(1, v, -u)); if (!skip.includes('l')) face(C.x, n[2], n[1], (u, v) => P(-1, v, u));
    if (!skip.includes('t')) face(C.y, n[0], n[2], (u, v) => P(u, 1, -v)); if (!skip.includes('u')) face(C.u || C.y, n[0], n[2], (u, v) => P(u, -1, v));
  }
  /** square lattice girder from A to B, s wide */
  girder(A, B, s, col = '#c98a2a', bays = 3) {
    const a = new THREE.Vector3(...A), d = new THREE.Vector3(...B).sub(a), L = d.length(), m = this.m.clone(), t = s * .13, h = s / 2; d.normalize();
    this.m = m.clone().multiply(new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(1, 1, 1))); this.paint(col);
    for (const x of [-h, h]) for (const z of [-h, h]) this.strut([x, 0, z], [x, L, z], t, t, 4);
    for (let i = 0; i < bays; i++) { const y0 = i * L / bays, y1 = (i + 1) * L / bays, f = i % 2 ? 1 : -1; this.strut([-h * f, y0, h], [h * f, y1, h], t * .7, t * .7, 3); this.strut([-h * f, y0, -h], [h * f, y1, -h], t * .7, t * .7, 3); this.strut([h, y0, -h * f], [h, y1, h * f], t * .7, t * .7, 3); this.strut([-h, y0, -h * f], [-h, y1, h * f], t * .7, t * .7, 3); }
    this.m = m; return this;
  }
  piston(A, B, r) { const m = [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * .55); this.paint('#2b3236').strut(A, m, r, r, 7); this.paint('#c9d0d2').strut(m, B, r * .55, r * .55, 6); return this; }
  /** short drum on an axis: 'x', 'y' or 'z' */
  drum(r, l, x, y, z, axis = 'x', col = '#3b4448', n = 10) { const a = axis === 'x' ? [l / 2, 0, 0] : axis === 'y' ? [0, l / 2, 0] : [0, 0, l / 2]; return this.paint(col).strut([x - a[0], y - a[1], z - a[2]], [x + a[0], y + a[1], z + a[2]], r, r, n); }
  geometry(skinned = true) {
    const g = super.geometry(skinned), o = new Float32Array(g.attributes.position.count * 2);
    for (const [i, name, crop] of this.AU) { let [a, b, c, d] = atlas.uv(name); if (crop) [a, b, c, d] = [a + (c - a) * crop[0], b + (d - b) * crop[1], a + (c - a) * crop[2], b + (d - b) * crop[3]]; o.set([a, b, c, b, c, d, a, b, c, d, a, d], i * 2); }
    g.setAttribute('auv', new THREE.BufferAttribute(o, 2)); return g;
  }
}

/** The one material: paint, depth and lit windows from the atlas; bare parts are oiled steel. flash and shed belong to one giant. */
export function kitMaterial(actor = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .52, metalness: .35 }); m.userData.own = true; m.userData.u = { uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color('#ffe6bd') }, uDim: { value: 1 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow; varying vec3 vGl; varying float vHt;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 kP = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nkP = instanceMatrix * kP;\n#endif\nvHt = (modelMatrix * kP).y;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl = glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGl; varying float vHt; uniform float uFlash, uDim; uniform vec3 uFlashCol;')
      .replace('#include <color_fragment>', '#include <color_fragment>').replace('#include <opaque_fragment>', 'outgoingLight += max(vGl, 0.);\noutgoingLight = mix(outgoingLight, uFlashCol * 1.6, uFlash);\n#include <opaque_fragment>');
    atlas.patch(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', 'float kWet = smoothstep(.16, .02, vHt); diffuseColor.rgb *= 1. - .55 * kWet; roughnessFactor = mix(roughnessFactor, .12, kWet); totalEmissiveRadiance *= uDim;\n#include <lights_physical_fragment>'); // everything stands in the sea: wet to the ankle
  };
  m.customProgramCacheKey = () => 'kit3'; return m;
}
